"""Claude Code Dashboard - FastAPI Backend with live file watching."""

import asyncio
import json
import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware

from . import parsers
from .watcher import watcher

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Topic -> fetcher mapping for selective refresh
TOPIC_FETCHERS = {
    "overview": parsers.get_overview,
    "models": parsers.get_model_breakdown,
    "daily_activity": parsers.get_daily_activity,
    "daily_tokens": parsers.get_daily_tokens,
    "hourly": parsers.get_hourly_distribution,
    "cost_over_time": parsers.get_cost_over_time,
    "sessions": parsers.get_active_sessions,
    "projects": parsers.get_project_stats,
    "account": parsers.get_account_info,
    "history": lambda: parsers.get_command_history(limit=100),
    "plugins": parsers.get_plugins,
    "agents": parsers.get_agents,
    "skills": parsers.get_skills,
    "environment": parsers.get_environment,
    "summary": parsers.get_full_summary,
}


@asynccontextmanager
async def lifespan(app: FastAPI):
    watcher.start()
    logger.info("Dashboard watcher started - monitoring Claude Code data files")
    yield
    watcher.stop()
    logger.info("Dashboard watcher stopped")


app = FastAPI(title="Claude Code Usage Dashboard", version="1.1.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.websocket("/ws")
async def websocket_endpoint(ws: WebSocket):
    await ws.accept()
    queue = watcher.subscribe()
    logger.info("WebSocket client connected")

    try:
        while True:
            # Wait for a change notification from the file watcher
            message = await queue.get()

            # Fetch fresh data only for the affected topics
            topics = message.get("topics", [])
            fresh_data = {}
            for topic in topics:
                fetcher = TOPIC_FETCHERS.get(topic)
                if fetcher:
                    try:
                        fresh_data[topic] = fetcher()
                    except Exception as e:
                        logger.error("Error fetching %s: %s", topic, e)

            # Send the change notification with fresh data attached
            payload = {
                "type": "data_changed",
                "topics": topics,
                "data": fresh_data,
                "changed_files": message.get("changed_files", []),
                "timestamp": message.get("timestamp"),
            }
            await ws.send_text(json.dumps(payload, default=str))

    except WebSocketDisconnect:
        logger.info("WebSocket client disconnected")
    except Exception as e:
        logger.error("WebSocket error: %s", e)
    finally:
        watcher.unsubscribe(queue)


# --- REST endpoints (unchanged, for initial load) ---

@app.get("/api/overview")
def overview():
    return parsers.get_overview()


@app.get("/api/account")
def account():
    return parsers.get_account_info()


@app.get("/api/models")
def models():
    return parsers.get_model_breakdown()


@app.get("/api/daily-activity")
def daily_activity():
    return parsers.get_daily_activity()


@app.get("/api/daily-tokens")
def daily_tokens():
    return parsers.get_daily_tokens()


@app.get("/api/hourly-distribution")
def hourly_distribution():
    return parsers.get_hourly_distribution()


@app.get("/api/sessions")
def sessions():
    return parsers.get_active_sessions()


@app.get("/api/projects")
def projects():
    return parsers.get_project_stats()


@app.get("/api/history")
def history(limit: int = 100):
    return parsers.get_command_history(limit=limit)


@app.get("/api/settings")
def settings():
    return parsers.get_settings()


@app.get("/api/cost-over-time")
def cost_over_time():
    return parsers.get_cost_over_time()


@app.get("/api/plugins")
def plugins():
    return parsers.get_plugins()


@app.get("/api/agents")
def agents():
    return parsers.get_agents()


@app.get("/api/skills")
def skills():
    return parsers.get_skills()


@app.get("/api/environment")
def environment():
    return parsers.get_environment()


@app.get("/api/summary")
def summary():
    return parsers.get_full_summary()
