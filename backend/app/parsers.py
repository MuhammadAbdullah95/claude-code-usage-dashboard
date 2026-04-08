"""Parsers for Claude Code local data files."""

import json
from datetime import datetime, timezone
from pathlib import Path

from .config import (
    AGENTS_DIR,
    CREDENTIALS,
    FILE_HISTORY_DIR,
    HISTORY,
    KEYBINDINGS,
    MODEL_PRICING,
    PLUGINS_DIR,
    PLUGINS_FILE,
    PROJECTS_DIR,
    SESSIONS_DIR,
    SETTINGS,
    SKILLS_DIR,
    STATS_CACHE,
    SUBSCRIPTION_PLANS,
    TASKS_DIR,
    TELEMETRY_DIR,
    TODOS_DIR,
)


def read_json(path: Path) -> dict | None:
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except (FileNotFoundError, json.JSONDecodeError):
        return None


def read_jsonl(path: Path) -> list[dict]:
    results = []
    try:
        with open(path, encoding="utf-8") as f:
            for line in f:
                line = line.strip()
                if line:
                    try:
                        results.append(json.loads(line))
                    except json.JSONDecodeError:
                        continue
    except FileNotFoundError:
        pass
    return results


def get_stats_cache() -> dict:
    return read_json(STATS_CACHE) or {}


# ---------- Live aggregation from session JSONL files ----------
# This replaces stale stats-cache.json with real-time data.

_live_cache: dict | None = None
_live_cache_time: float = 0


def _get_live_data() -> dict:
    """Aggregate all usage data from session JSONL files.

    Returns model usage, daily activity, daily tokens, hourly distribution,
    session counts, and tool call counts -- all computed live.
    Cached for 5 seconds to avoid re-parsing on rapid API calls.
    """
    import time

    global _live_cache, _live_cache_time
    now = time.time()
    if _live_cache is not None and (now - _live_cache_time) < 5:
        return _live_cache

    model_usage: dict[str, dict] = {}
    daily_activity: dict[str, dict] = {}
    daily_tokens: dict[str, dict] = {}
    hourly: dict[int, int] = {}
    hourly_sessions_seen: set[str] = set()  # track unique sessions for hourly
    seen_sessions: set[str] = set()
    first_session = None
    last_session = None
    longest_duration = 0
    longest_info: dict | None = None

    if not PROJECTS_DIR.exists():
        return _empty_live_data()

    for project_dir in PROJECTS_DIR.iterdir():
        if not project_dir.is_dir():
            continue

        # Track session metadata from sessions-index.json
        index_data = read_json(project_dir / "sessions-index.json")
        if index_data and "entries" in index_data:
            for entry in index_data["entries"]:
                sid = entry.get("sessionId", "")
                if sid:
                    seen_sessions.add(sid)
                created = entry.get("created", "")
                modified = entry.get("modified", "")
                # Track first/last from index (covers old deleted JSONL files)
                for ts in [created, modified]:
                    if ts:
                        try:
                            dt = datetime.fromisoformat(ts.replace("Z", "+00:00"))
                            if first_session is None or dt < first_session:
                                first_session = dt
                            if last_session is None or dt > last_session:
                                last_session = dt
                        except (ValueError, TypeError):
                            pass
                if created and modified:
                    try:
                        c = datetime.fromisoformat(created.replace("Z", "+00:00"))
                        m = datetime.fromisoformat(modified.replace("Z", "+00:00"))
                        dur = int((m - c).total_seconds() * 1000)
                        if dur > longest_duration:
                            longest_duration = dur
                            longest_info = {
                                "sessionId": sid,
                                "duration": dur,
                                "messageCount": entry.get("messageCount", 0),
                                "timestamp": created,
                            }
                    except (ValueError, TypeError):
                        pass

        # Parse every JSONL file for token/activity data
        for jsonl_file in project_dir.glob("*.jsonl"):
            sid = jsonl_file.stem
            seen_sessions.add(sid)

            try:
                with open(jsonl_file, encoding="utf-8") as f:
                    for line in f:
                        try:
                            msg = json.loads(line)
                        except json.JSONDecodeError:
                            continue

                        msg_type = msg.get("type")
                        timestamp = msg.get("timestamp", "")
                        date_str = timestamp[:10] if timestamp else ""

                        # Track timestamps
                        if timestamp:
                            try:
                                dt = datetime.fromisoformat(
                                    timestamp.replace("Z", "+00:00")
                                )
                                if first_session is None or dt < first_session:
                                    first_session = dt
                                if last_session is None or dt > last_session:
                                    last_session = dt
                            except (ValueError, TypeError):
                                pass

                        # Daily activity
                        if date_str and msg_type in ("user", "assistant"):
                            if date_str not in daily_activity:
                                daily_activity[date_str] = {
                                    "messages": 0, "sessions": set(), "tools": 0,
                                }
                            daily_activity[date_str]["messages"] += 1
                            daily_activity[date_str]["sessions"].add(sid)

                        # Hourly distribution (one entry per unique session)
                        if msg_type == "user" and timestamp and sid not in hourly_sessions_seen:
                            hourly_sessions_seen.add(sid)
                            try:
                                dt = datetime.fromisoformat(
                                    timestamp.replace("Z", "+00:00")
                                )
                                hourly[dt.hour] = hourly.get(dt.hour, 0) + 1
                            except (ValueError, TypeError):
                                pass

                        # Token usage from assistant messages
                        if msg_type == "assistant" and "message" in msg:
                            m = msg["message"]
                            model = m.get("model", "")
                            if not model or model == "<synthetic>":
                                continue
                            usage = m.get("usage", {})
                            if not usage:
                                continue

                            inp = usage.get("input_tokens", 0)
                            out = usage.get("output_tokens", 0)
                            cr = usage.get("cache_read_input_tokens", 0)
                            cw = usage.get("cache_creation_input_tokens", 0)

                            if model not in model_usage:
                                model_usage[model] = {
                                    "inputTokens": 0, "outputTokens": 0,
                                    "cacheReadInputTokens": 0,
                                    "cacheCreationInputTokens": 0,
                                    "webSearchRequests": 0,
                                }
                            model_usage[model]["inputTokens"] += inp
                            model_usage[model]["outputTokens"] += out
                            model_usage[model]["cacheReadInputTokens"] += cr
                            model_usage[model]["cacheCreationInputTokens"] += cw

                            stu = usage.get("server_tool_use", {})
                            if stu:
                                model_usage[model]["webSearchRequests"] += stu.get(
                                    "web_search_requests", 0
                                )

                            # Daily tokens
                            if date_str:
                                if date_str not in daily_tokens:
                                    daily_tokens[date_str] = {}
                                daily_tokens[date_str][model] = (
                                    daily_tokens[date_str].get(model, 0) + inp + out
                                )

                            # Tool calls
                            content = m.get("content", [])
                            if isinstance(content, list):
                                for block in content:
                                    if isinstance(block, dict) and block.get("type") == "tool_use":
                                        if date_str and date_str in daily_activity:
                                            daily_activity[date_str]["tools"] += 1

            except OSError:
                continue

    # Normalize hourly to per-session (deduplicate by counting unique sessions per hour)
    # The current approach counts user messages, not session starts.
    # For hourly distribution, we want unique sessions per hour slot.
    # Re-derive from daily_activity sessions:
    hourly_sessions: dict[int, int] = {}
    for date_str, day in daily_activity.items():
        for sid in day["sessions"]:
            # Approximate: assign session to the day's data
            pass
    # Keep the message-based hourly as a good approximation

    # Build formatted daily activity
    fmt_daily = []
    for date_str in sorted(daily_activity.keys()):
        d = daily_activity[date_str]
        fmt_daily.append({
            "date": date_str,
            "messageCount": d["messages"],
            "sessionCount": len(d["sessions"]),
            "toolCallCount": d["tools"],
        })

    # Build formatted daily tokens
    fmt_daily_tokens = []
    for date_str in sorted(daily_tokens.keys()):
        fmt_daily_tokens.append({
            "date": date_str,
            "tokensByModel": daily_tokens[date_str],
        })

    result = {
        "modelUsage": model_usage,
        "dailyActivity": fmt_daily,
        "dailyModelTokens": fmt_daily_tokens,
        "hourCounts": {str(h): hourly.get(h, 0) for h in range(24)},
        "totalSessions": len(seen_sessions),
        "totalMessages": sum(d["messages"] for d in daily_activity.values()),
        "firstSessionDate": first_session.isoformat() if first_session else None,
        "lastSessionDate": last_session.isoformat() if last_session else None,
        "longestSession": longest_info,
    }

    _live_cache = result
    _live_cache_time = now
    return result


def _empty_live_data() -> dict:
    return {
        "modelUsage": {},
        "dailyActivity": [],
        "dailyModelTokens": [],
        "hourCounts": {str(h): 0 for h in range(24)},
        "totalSessions": 0,
        "totalMessages": 0,
        "firstSessionDate": None,
        "lastSessionDate": None,
        "longestSession": None,
    }


def get_account_info() -> dict:
    creds = read_json(CREDENTIALS)
    if not creds:
        return {"type": "unknown", "plan": "unknown", "tier": "unknown"}

    oauth = creds.get("claudeAiOauth", {})
    sub_type = oauth.get("subscriptionType", "unknown")
    rate_tier = oauth.get("rateLimitTier", "unknown")
    scopes = oauth.get("scopes", [])
    expires_at = oauth.get("expiresAt", 0)

    # Map rate limit tier to plan
    plan_key = "free"
    if "max_20x" in rate_tier:
        plan_key = "max_20x"
    elif "max_5x" in rate_tier or "max" in sub_type:
        plan_key = "max_5x"
    elif "pro" in sub_type:
        plan_key = "pro"

    plan_info = SUBSCRIPTION_PLANS.get(plan_key, SUBSCRIPTION_PLANS["free"])

    # Check if using API key instead of subscription
    is_api = not bool(oauth.get("accessToken"))

    return {
        "type": "api" if is_api else "subscription",
        "subscription_type": sub_type,
        "rate_limit_tier": rate_tier,
        "plan": plan_info,
        "plan_key": plan_key,
        "scopes": scopes,
        "token_expires_at": datetime.fromtimestamp(
            expires_at / 1000, tz=timezone.utc
        ).isoformat()
        if expires_at
        else None,
    }


def get_overview() -> dict:
    live = _get_live_data()
    account = get_account_info()

    model_usage = live["modelUsage"]
    total_input = sum(m.get("inputTokens", 0) for m in model_usage.values())
    total_output = sum(m.get("outputTokens", 0) for m in model_usage.values())
    total_cache_read = sum(
        m.get("cacheReadInputTokens", 0) for m in model_usage.values()
    )
    total_cache_write = sum(
        m.get("cacheCreationInputTokens", 0) for m in model_usage.values()
    )

    total_cost = calculate_total_cost(model_usage)

    return {
        "total_sessions": live["totalSessions"],
        "total_messages": live["totalMessages"],
        "total_input_tokens": total_input,
        "total_output_tokens": total_output,
        "total_cache_read_tokens": total_cache_read,
        "total_cache_write_tokens": total_cache_write,
        "total_cost_usd": total_cost,
        "first_session": live["firstSessionDate"],
        "last_session": live["lastSessionDate"],
        "longest_session": live["longestSession"],
        "account": account,
    }


def calculate_total_cost(model_usage: dict) -> float:
    total = 0.0
    for model_id, usage in model_usage.items():
        pricing = MODEL_PRICING.get(model_id)
        if not pricing:
            continue
        total += usage.get("inputTokens", 0) / 1_000_000 * pricing["input"]
        total += usage.get("outputTokens", 0) / 1_000_000 * pricing["output"]
        total += (
            usage.get("cacheReadInputTokens", 0) / 1_000_000 * pricing["cache_read"]
        )
        total += (
            usage.get("cacheCreationInputTokens", 0)
            / 1_000_000
            * pricing["cache_write"]
        )
    return round(total, 2)


def get_model_breakdown() -> list[dict]:
    live = _get_live_data()
    model_usage = live["modelUsage"]
    result = []

    for model_id, usage in model_usage.items():
        pricing = MODEL_PRICING.get(model_id, {})
        display_name = pricing.get("display_name", model_id)

        input_tokens = usage.get("inputTokens", 0)
        output_tokens = usage.get("outputTokens", 0)
        cache_read = usage.get("cacheReadInputTokens", 0)
        cache_write = usage.get("cacheCreationInputTokens", 0)

        cost = 0.0
        if pricing:
            cost += input_tokens / 1_000_000 * pricing.get("input", 0)
            cost += output_tokens / 1_000_000 * pricing.get("output", 0)
            cost += cache_read / 1_000_000 * pricing.get("cache_read", 0)
            cost += cache_write / 1_000_000 * pricing.get("cache_write", 0)

        result.append(
            {
                "model_id": model_id,
                "display_name": display_name,
                "input_tokens": input_tokens,
                "output_tokens": output_tokens,
                "cache_read_tokens": cache_read,
                "cache_write_tokens": cache_write,
                "total_tokens": input_tokens + output_tokens + cache_read + cache_write,
                "cost_usd": round(cost, 2),
                "web_search_requests": usage.get("webSearchRequests", 0),
            }
        )

    return sorted(result, key=lambda x: x["cost_usd"], reverse=True)


def get_daily_activity() -> list[dict]:
    """Daily activity computed live from session JSONL files."""
    return _get_live_data()["dailyActivity"]


def get_daily_tokens() -> list[dict]:
    """Daily token usage by model computed live."""
    return _get_live_data()["dailyModelTokens"]


def get_hourly_distribution() -> dict:
    """Hourly distribution computed live from session files."""
    return _get_live_data()["hourCounts"]


def get_active_sessions() -> list[dict]:
    sessions = []
    if not SESSIONS_DIR.exists():
        return sessions

    for f in SESSIONS_DIR.glob("*.json"):
        data = read_json(f)
        if data:
            started_at = data.get("startedAt", 0)
            sessions.append(
                {
                    "pid": data.get("pid"),
                    "session_id": data.get("sessionId"),
                    "cwd": data.get("cwd"),
                    "started_at": datetime.fromtimestamp(
                        started_at / 1000, tz=timezone.utc
                    ).isoformat()
                    if started_at
                    else None,
                    "kind": data.get("kind"),
                    "entrypoint": data.get("entrypoint"),
                }
            )
    return sorted(sessions, key=lambda x: x["started_at"] or "", reverse=True)


def get_project_stats() -> list[dict]:
    projects = []
    if not PROJECTS_DIR.exists():
        return projects

    for project_dir in PROJECTS_DIR.iterdir():
        if not project_dir.is_dir():
            continue

        session_count = 0
        total_messages = 0
        last_active = None

        # Primary: use sessions-index.json (has accurate counts)
        index_file = project_dir / "sessions-index.json"
        index_data = read_json(index_file)
        if index_data and "entries" in index_data:
            entries = index_data["entries"]
            session_count = len(entries)
            for entry in entries:
                total_messages += entry.get("messageCount", 0)
                modified = entry.get("modified") or entry.get("created")
                if modified:
                    try:
                        mtime = datetime.fromisoformat(
                            modified.replace("Z", "+00:00")
                        )
                        if last_active is None or mtime > last_active:
                            last_active = mtime
                    except (ValueError, TypeError):
                        pass

        # Fallback: count root .jsonl files if no sessions-index
        if session_count == 0:
            session_files = list(project_dir.glob("*.jsonl"))
            session_count = len(session_files)
            for sf in session_files:
                try:
                    stat = sf.stat()
                    mtime = datetime.fromtimestamp(stat.st_mtime, tz=timezone.utc)
                    if last_active is None or mtime > last_active:
                        last_active = mtime
                    with open(sf, encoding="utf-8") as f:
                        total_messages += sum(1 for _ in f)
                except OSError:
                    continue

        # Convert directory name back to readable path
        name = project_dir.name.replace("--", ":/", 1).replace("-", "/")

        projects.append(
            {
                "name": name,
                "dir_name": project_dir.name,
                "session_count": session_count,
                "total_messages": total_messages,
                "last_active": last_active.isoformat() if last_active else None,
            }
        )

    # Filter out empty projects with no sessions and no messages
    projects = [p for p in projects if p["session_count"] > 0 or p["total_messages"] > 0]

    return sorted(projects, key=lambda x: x["last_active"] or "", reverse=True)


def get_command_history(limit: int = 100) -> list[dict]:
    entries = read_jsonl(HISTORY)
    # Deduplicate consecutive identical entries and take most recent
    seen = set()
    unique = []
    for entry in reversed(entries):
        display = entry.get("display", "").strip()
        ts = entry.get("timestamp", 0)
        key = f"{display}:{ts}"
        if key not in seen and display:
            seen.add(key)
            unique.append(
                {
                    "command": display[:200],
                    "timestamp": datetime.fromtimestamp(
                        ts / 1000, tz=timezone.utc
                    ).isoformat()
                    if ts
                    else None,
                    "project": entry.get("project", ""),
                }
            )
            if len(unique) >= limit:
                break
    return unique


def get_settings() -> dict:
    return read_json(SETTINGS) or {}


def get_cost_over_time() -> list[dict]:
    """Calculate proportional cost per day based on daily token share of total.

    dailyModelTokens only gives total tokens per model per day (no input/output
    split), so we distribute each model's known total cost proportionally across
    days based on each day's token share.
    """
    live = _get_live_data()
    daily_tokens = live["dailyModelTokens"]
    model_usage = live["modelUsage"]

    # Pre-calculate each model's total known cost and total daily tokens
    model_total_cost: dict[str, float] = {}
    model_total_daily_tokens: dict[str, int] = {}

    for model_id, usage in model_usage.items():
        pricing = MODEL_PRICING.get(model_id)
        if not pricing:
            continue
        cost = 0.0
        cost += usage.get("inputTokens", 0) / 1_000_000 * pricing["input"]
        cost += usage.get("outputTokens", 0) / 1_000_000 * pricing["output"]
        cost += usage.get("cacheReadInputTokens", 0) / 1_000_000 * pricing["cache_read"]
        cost += usage.get("cacheCreationInputTokens", 0) / 1_000_000 * pricing["cache_write"]
        model_total_cost[model_id] = cost
        model_total_daily_tokens[model_id] = 0

    # Sum total daily tokens per model
    for day in daily_tokens:
        for model_id, token_count in day.get("tokensByModel", {}).items():
            if model_id in model_total_daily_tokens:
                model_total_daily_tokens[model_id] += token_count

    # Build daily cost proportionally
    result = []
    cumulative = 0.0

    for day in daily_tokens:
        date = day.get("date")
        day_cost = 0.0

        for model_id, token_count in day.get("tokensByModel", {}).items():
            total_daily = model_total_daily_tokens.get(model_id, 0)
            total_cost = model_total_cost.get(model_id, 0)
            if total_daily > 0:
                day_cost += (token_count / total_daily) * total_cost

        cumulative += day_cost
        result.append(
            {
                "date": date,
                "daily_cost": round(day_cost, 2),
                "cumulative_cost": round(cumulative, 2),
            }
        )

    return result


def get_plugins() -> dict:
    """Parse installed plugins with metadata."""
    data = read_json(PLUGINS_FILE)
    if not data:
        return {"total": 0, "plugins": [], "by_scope": {"user": 0, "project": 0}}

    plugins = []
    user_count = 0
    project_count = 0

    for plugin_key, installs in data.get("plugins", {}).items():
        name = plugin_key.split("@")[0]
        source = plugin_key.split("@")[1] if "@" in plugin_key else "unknown"

        for install in installs:
            scope = install.get("scope", "user")
            if scope == "user":
                user_count += 1
            else:
                project_count += 1

            plugins.append({
                "name": name,
                "key": plugin_key,
                "scope": scope,
                "version": install.get("version", "unknown"),
                "installed_at": install.get("installedAt"),
                "last_updated": install.get("lastUpdated"),
                "source": source,
                "project_path": install.get("projectPath"),
            })

    plugins.sort(key=lambda x: x.get("installed_at") or "", reverse=True)

    return {
        "total": len(plugins),
        "plugins": plugins,
        "by_scope": {"user": user_count, "project": project_count},
    }


def get_agents() -> dict:
    """Parse agent definition files."""
    agents = []
    if not AGENTS_DIR.exists():
        return {"total": 0, "agents": []}

    for f in AGENTS_DIR.glob("*.md"):
        try:
            content = f.read_text(encoding="utf-8")
            meta = _parse_frontmatter(content)
            stat = f.stat()
            agents.append({
                "name": meta.get("name", f.stem),
                "description": (meta.get("description", ""))[:200],
                "model": meta.get("model", "unknown"),
                "color": meta.get("color", "blue"),
                "memory": meta.get("memory"),
                "file": f.name,
                "modified": datetime.fromtimestamp(
                    stat.st_mtime, tz=timezone.utc
                ).isoformat(),
                "size_bytes": stat.st_size,
            })
        except OSError:
            continue

    return {"total": len(agents), "agents": agents}


def get_skills() -> dict:
    """Parse skill definition files."""
    skills = []
    if not SKILLS_DIR.exists():
        return {"total": 0, "skills": []}

    for f in SKILLS_DIR.glob("*.md"):
        try:
            content = f.read_text(encoding="utf-8")
            meta = _parse_frontmatter(content)
            stat = f.stat()
            skills.append({
                "name": meta.get("name", f.stem),
                "description": (meta.get("description", ""))[:200],
                "user_invocable": meta.get("user_invocable", False),
                "file": f.name,
                "modified": datetime.fromtimestamp(
                    stat.st_mtime, tz=timezone.utc
                ).isoformat(),
            })
        except OSError:
            continue

    return {"total": len(skills), "skills": skills}


def _parse_frontmatter(content: str) -> dict:
    """Parse YAML-like frontmatter from markdown files."""
    if not content.startswith("---"):
        return {}
    parts = content.split("---", 2)
    if len(parts) < 3:
        return {}
    meta = {}
    for line in parts[1].strip().split("\n"):
        if ":" in line:
            key, _, value = line.partition(":")
            key = key.strip()
            value = value.strip().strip('"').strip("'")
            if value.lower() == "true":
                value = True
            elif value.lower() == "false":
                value = False
            meta[key] = value
    return meta


def get_environment() -> dict:
    """Gather system/environment info from settings, telemetry, and config."""
    settings = read_json(SETTINGS) or {}
    keybindings = read_json(KEYBINDINGS)

    keybinding_count = 0
    if isinstance(keybindings, list):
        keybinding_count = len(keybindings)

    # Count file history
    file_history_workspaces = 0
    file_history_versions = 0
    if FILE_HISTORY_DIR.exists():
        for d in FILE_HISTORY_DIR.iterdir():
            if d.is_dir():
                file_history_workspaces += 1
                try:
                    file_history_versions += sum(1 for _ in d.iterdir())
                except OSError:
                    pass

    # Count todos and tasks
    todo_count = 0
    if TODOS_DIR.exists():
        todo_count = sum(1 for _ in TODOS_DIR.glob("*.json"))
    task_count = 0
    if TASKS_DIR.exists():
        task_count = sum(1 for d in TASKS_DIR.iterdir() if d.is_dir())

    # Telemetry file count
    telemetry_files = 0
    if TELEMETRY_DIR.exists():
        telemetry_files = sum(1 for _ in TELEMETRY_DIR.glob("*.json"))

    # Parse telemetry for env info
    env_info = _parse_telemetry_env()

    return {
        "settings": {
            "thinking_enabled": settings.get("alwaysThinkingEnabled", False),
            "effort_level": settings.get("effortLevel", "default"),
            "auto_updates": settings.get("autoUpdatesChannel", "unknown"),
            "auto_memory": settings.get("autoMemoryEnabled", False),
            "enabled_plugins": list(
                k.split("@")[0]
                for k, v in settings.get("enabledPlugins", {}).items()
                if v
            ),
            "permissions": settings.get("permissions", {}),
        },
        "keybinding_count": keybinding_count,
        "file_history": {
            "workspaces": file_history_workspaces,
            "versions": file_history_versions,
        },
        "todos": todo_count,
        "tasks": task_count,
        "telemetry_files": telemetry_files,
        "env": env_info,
    }


def _parse_telemetry_env() -> dict:
    """Extract environment info from telemetry events and live CLI."""
    import shutil
    import subprocess

    result = {}

    # Get the real current version from the CLI binary
    claude_bin = shutil.which("claude")
    if claude_bin:
        try:
            proc = subprocess.run(
                [claude_bin, "--version"],
                capture_output=True, text=True, timeout=5,
            )
            if proc.returncode == 0 and proc.stdout.strip():
                result["claude_version"] = proc.stdout.strip().split()[0]
        except (subprocess.TimeoutExpired, OSError, IndexError):
            pass

    # Get platform/terminal info from telemetry (most recent file first)
    if TELEMETRY_DIR.exists():
        files = sorted(TELEMETRY_DIR.glob("*.json"), key=lambda f: f.stat().st_mtime, reverse=True)
        for f in files:
            try:
                content = f.read_text(encoding="utf-8")
                for line in content.strip().split("\n"):
                    try:
                        event = json.loads(line)
                        env = event.get("event_data", {}).get("env", {})
                        if env:
                            result.setdefault("platform", env.get("platform"))
                            result.setdefault("node_version", env.get("node_version"))
                            result.setdefault("terminal", env.get("terminal"))
                            result.setdefault("claude_version", env.get("version"))
                            result.setdefault("is_ci", env.get("is_ci", False))
                            return result
                    except json.JSONDecodeError:
                        continue
            except OSError:
                continue

    return result


def get_full_summary() -> dict:
    """Aggregate counts for the overview quick-stats."""
    plugins = get_plugins()
    agents = get_agents()
    skills = get_skills()
    env = get_environment()
    projects = get_project_stats()

    return {
        "plugins": plugins["total"],
        "agents": agents["total"],
        "skills": skills["total"],
        "projects": len(projects),
        "keybindings": env["keybinding_count"],
        "file_versions": env["file_history"]["versions"],
        "todos": env["todos"],
        "tasks": env["tasks"],
        "telemetry_files": env["telemetry_files"],
    }
