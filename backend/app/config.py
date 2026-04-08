import os
from pathlib import Path

# Claude Code data directory
CLAUDE_HOME = Path(os.environ.get("CLAUDE_HOME", Path.home() / ".claude"))

STATS_CACHE = CLAUDE_HOME / "stats-cache.json"
CREDENTIALS = CLAUDE_HOME / ".credentials.json"
HISTORY = CLAUDE_HOME / "history.jsonl"
SESSIONS_DIR = CLAUDE_HOME / "sessions"
PROJECTS_DIR = CLAUDE_HOME / "projects"
SETTINGS = CLAUDE_HOME / "settings.json"
BACKUPS_DIR = CLAUDE_HOME / "backups"
PLUGINS_FILE = CLAUDE_HOME / "plugins" / "installed_plugins.json"
PLUGINS_DIR = CLAUDE_HOME / "plugins"
AGENTS_DIR = CLAUDE_HOME / "agents"
SKILLS_DIR = CLAUDE_HOME / "skills"
TODOS_DIR = CLAUDE_HOME / "todos"
TASKS_DIR = CLAUDE_HOME / "tasks"
TELEMETRY_DIR = CLAUDE_HOME / "telemetry"
FILE_HISTORY_DIR = CLAUDE_HOME / "file-history"
KEYBINDINGS = CLAUDE_HOME / "keybindings.json"

# Claude API pricing (per million tokens, USD)
# https://docs.anthropic.com/en/docs/about-claude/models#model-comparison-table
MODEL_PRICING = {
    "claude-opus-4-6": {
        "display_name": "Claude Opus 4.6",
        "input": 15.00,
        "output": 75.00,
        "cache_read": 1.50,
        "cache_write": 18.75,
    },
    "claude-opus-4-5-20251101": {
        "display_name": "Claude Opus 4.5",
        "input": 15.00,
        "output": 75.00,
        "cache_read": 1.50,
        "cache_write": 18.75,
    },
    "claude-sonnet-4-5-20250929": {
        "display_name": "Claude Sonnet 4.5",
        "input": 3.00,
        "output": 15.00,
        "cache_read": 0.30,
        "cache_write": 3.75,
    },
    "claude-sonnet-4-5-20250514": {
        "display_name": "Claude Sonnet 4.5",
        "input": 3.00,
        "output": 15.00,
        "cache_read": 0.30,
        "cache_write": 3.75,
    },
    "claude-haiku-4-5-20251001": {
        "display_name": "Claude Haiku 4.5",
        "input": 0.80,
        "output": 4.00,
        "cache_read": 0.08,
        "cache_write": 1.00,
    },
}

# Subscription plan details
SUBSCRIPTION_PLANS = {
    "free": {
        "name": "Free",
        "price_monthly": 0,
        "token_limit": "Limited",
        "features": ["Basic access", "Standard models"],
    },
    "pro": {
        "name": "Pro",
        "price_monthly": 20,
        "token_limit": "Higher limits",
        "features": ["Extended usage", "Priority access", "All models"],
    },
    "max_5x": {
        "name": "Max (5x)",
        "price_monthly": 100,
        "token_limit": "5x Pro limits",
        "features": ["5x usage", "Priority access", "All models", "Extended thinking"],
    },
    "max_20x": {
        "name": "Max (20x)",
        "price_monthly": 200,
        "token_limit": "20x Pro limits",
        "features": ["20x usage", "Highest priority", "All models", "Extended thinking"],
    },
}
