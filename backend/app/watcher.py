"""File watcher that monitors Claude Code data sources for changes."""

import asyncio
import logging
import time
from pathlib import Path

from watchfiles import awatch, Change

from .config import (
    CLAUDE_HOME, STATS_CACHE, HISTORY, SESSIONS_DIR, PROJECTS_DIR,
    CREDENTIALS, PLUGINS_FILE, AGENTS_DIR, SKILLS_DIR, SETTINGS,
)

logger = logging.getLogger(__name__)

# Paths to watch and what data they affect
WATCH_PATHS = {
    STATS_CACHE: ["overview", "models", "daily_activity", "daily_tokens", "hourly", "cost_over_time", "summary"],
    HISTORY: ["history"],
    CREDENTIALS: ["account", "overview"],
    PLUGINS_FILE: ["plugins", "summary"],
    SETTINGS: ["environment", "summary"],
}

# Directories to watch (any file change inside triggers the mapped topics)
WATCH_DIRS = {
    SESSIONS_DIR: ["sessions"],
    PROJECTS_DIR: ["projects", "summary"],
    AGENTS_DIR: ["agents", "summary"],
    SKILLS_DIR: ["skills", "summary"],
}


class DashboardWatcher:
    """Watches Claude Code data files and notifies connected WebSocket clients."""

    def __init__(self):
        self._subscribers: set[asyncio.Queue] = set()
        self._running = False
        self._task: asyncio.Task | None = None
        self._debounce_delay = 0.5  # seconds - batch rapid changes

    def subscribe(self) -> asyncio.Queue:
        queue: asyncio.Queue = asyncio.Queue()
        self._subscribers.add(queue)
        logger.info("Client subscribed. Total: %d", len(self._subscribers))
        return queue

    def unsubscribe(self, queue: asyncio.Queue):
        self._subscribers.discard(queue)
        logger.info("Client unsubscribed. Total: %d", len(self._subscribers))

    async def _broadcast(self, message: dict):
        dead = []
        for queue in self._subscribers:
            try:
                queue.put_nowait(message)
            except asyncio.QueueFull:
                dead.append(queue)
        for q in dead:
            self._subscribers.discard(q)

    def _resolve_topics(self, changed_path: Path) -> set[str]:
        """Determine which data topics are affected by a file change."""
        topics = set()

        # Check exact file matches
        for watch_path, path_topics in WATCH_PATHS.items():
            try:
                if changed_path.resolve() == watch_path.resolve():
                    topics.update(path_topics)
            except OSError:
                continue

        # Check directory matches
        for watch_dir, dir_topics in WATCH_DIRS.items():
            try:
                if watch_dir.exists() and changed_path.resolve().is_relative_to(watch_dir.resolve()):
                    topics.update(dir_topics)
            except (OSError, ValueError):
                continue

        return topics

    async def _watch_loop(self):
        """Main watch loop using watchfiles."""
        watch_targets = []

        # Add individual files
        for p in WATCH_PATHS:
            if p.exists():
                watch_targets.append(p)

        # Add directories
        for d in WATCH_DIRS:
            if d.exists():
                watch_targets.append(d)

        if not watch_targets:
            logger.warning("No Claude Code data files found to watch")
            return

        logger.info("Watching %d paths for changes", len(watch_targets))

        try:
            async for changes in awatch(*watch_targets, debounce=500, step=250):
                all_topics = set()
                changed_files = []

                for change_type, path_str in changes:
                    changed_path = Path(path_str)
                    topics = self._resolve_topics(changed_path)
                    all_topics.update(topics)
                    change_name = {
                        Change.added: "added",
                        Change.modified: "modified",
                        Change.deleted: "deleted",
                    }.get(change_type, "unknown")
                    changed_files.append({
                        "path": changed_path.name,
                        "change": change_name,
                    })

                if all_topics:
                    # Small debounce for rapid successive writes
                    await asyncio.sleep(self._debounce_delay)

                    message = {
                        "type": "data_changed",
                        "topics": sorted(all_topics),
                        "changed_files": changed_files,
                        "timestamp": time.time(),
                    }
                    logger.info("Data changed: topics=%s files=%s", all_topics, [f["path"] for f in changed_files])
                    await self._broadcast(message)

        except Exception as e:
            logger.error("Watch loop error: %s", e)
            # Retry after a delay
            await asyncio.sleep(5)
            if self._running:
                self._task = asyncio.create_task(self._watch_loop())

    def start(self):
        if self._running:
            return
        self._running = True
        self._task = asyncio.create_task(self._watch_loop())
        logger.info("File watcher started")

    def stop(self):
        self._running = False
        if self._task:
            self._task.cancel()
            self._task = None
        logger.info("File watcher stopped")


# Singleton instance
watcher = DashboardWatcher()
