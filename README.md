<div align="center">

# Claude Code Usage Dashboard

### Track Claude Code Sessions, Tokens, Costs & Usage in Real-Time

The **open-source analytics dashboard** for [Claude Code](https://docs.anthropic.com/en/docs/claude-code) -- monitor your AI coding assistant usage, token consumption, API costs, plugins, agents, skills, and more. Works with **Free, Pro, Max, and API** accounts.

![Claude Code Usage Dashboard - Overview](screenshots/overview.png)

[![GitHub stars](https://img.shields.io/github/stars/MuhammadAbdullah95/claude-code-dashboard?style=social)](https://github.com/MuhammadAbdullah95/claude-code-dashboard/stargazers)
[![MIT License](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Python 3.12+](https://img.shields.io/badge/Python-3.12+-3776AB.svg)](https://python.org)
[![React 19](https://img.shields.io/badge/React-19-61DAFB.svg)](https://react.dev)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.135-009688.svg)](https://fastapi.tiangolo.com)

**If you find this useful, please [give it a star](https://github.com/MuhammadAbdullah95/claude-code-dashboard/stargazers) -- it helps others discover the project!**

[Features](#-features) | [Quick Start](#-quick-start) | [Screenshots](#-screenshots) | [How It Works](#-how-it-works) | [Roadmap](#-roadmap) | [Contributing](#-contributing)

</div>

---

## The Problem

You use Claude Code every day, but you have **zero visibility** into:
- How many tokens you've consumed across sessions
- What your usage would cost on API pricing
- Which models are burning through your quota
- How your daily usage patterns look
- What plugins, agents, and skills you have installed
- Whether prompt caching is actually saving you money

**Claude Code Usage Dashboard** solves all of this by reading your local Claude Code data and visualizing everything -- with **live WebSocket updates** as you work.

---

## Key Features

### Analytics & Monitoring
- **Session Tracking** -- Total sessions, messages per session, longest session duration
- **Token Usage** -- Input, output, cache read, cache write tokens across all Claude models
- **Cost Estimation** -- Real-time API cost equivalent for Claude Opus 4.6, Opus 4.5, Sonnet 4.5, Haiku 4.5
- **Model Breakdown** -- Per-model usage table with visual bars and cost attribution
- **Cache Efficiency** -- Prompt caching hit rate (see how much caching saves you)

### Visualizations
- **Daily Activity Charts** -- Message volume, tool calls, and token trends over time
- **Hourly Heatmap** -- Discover when you're most productive with Claude Code
- **Cost Over Time** -- Cumulative cost curve from first session to today
- **Token Distribution** -- Visual breakdown of cache reads vs writes vs input vs output

### Extensions & System
- **Plugin Manager** -- All installed plugins with versions, scopes (user/project), update times
- **Custom Agents** -- Your agent definitions with model type (Opus/Sonnet), descriptions
- **Custom Skills** -- Skill inventory with slash command names and invocable status
- **System Info** -- Platform, Node.js version, Claude Code version, terminal type
- **Configuration** -- Thinking mode, effort level, auto-memory, enabled plugins list

### Account & Plans
- **Subscription Details** -- Plan name, monthly price, rate limit tier, features
- **API Scopes** -- All authorized permissions for your account
- **Usage Summary** -- Lifetime totals with "Included in plan" label for subscribers
- **Supports All Plans** -- Free, Pro, Max 5x ($100/mo), Max 20x ($200/mo), and API pay-per-use

### Real-Time Updates
- **WebSocket Live Feed** -- Dashboard auto-updates when Claude Code data changes
- **File Watcher** -- Monitors `~/.claude/` for file changes using `watchfiles`
- **No Page Refresh** -- Data merges into React state seamlessly
- **Live Indicator** -- Green pulsing dot shows connection status

---

## Quick Start

### Prerequisites

- [Python 3.12+](https://python.org) with [uv](https://docs.astral.sh/uv/) package manager
- [Node.js 18+](https://nodejs.org)
- [Claude Code](https://docs.anthropic.com/en/docs/claude-code) installed and used at least once

### Install & Run

```bash
# Clone the repo
git clone https://github.com/MuhammadAbdullah95/claude-code-dashboard.git
cd claude-code-dashboard

# Install backend
cd backend
uv sync

# Install frontend
cd ../frontend
npm install

# Start both (in separate terminals)

# Terminal 1 - Backend
cd backend
uv run uvicorn app.main:app --port 8000 --reload

# Terminal 2 - Frontend
cd frontend
npm run dev
```

Open **http://localhost:5173** and you're done.

### One-liner (Unix/Mac/Git Bash)

```bash
bash start.sh
```

---

## Screenshots

### Overview -- Sessions, tokens, cost, and activity at a glance
![Claude Code Dashboard Overview - Sessions Tokens Cost](screenshots/overview.png)

### Tokens & Cost -- Detailed token breakdown and API cost tracking
![Claude Code Token Usage and Cost Tracking](screenshots/tokens-cost.png)

### Sessions & Projects -- Project-level analytics with daily activity
![Claude Code Sessions and Projects Analytics](screenshots/sessions-projects.png)

### Extensions -- Installed plugins, custom agents, and skills
![Claude Code Plugins Agents Skills Dashboard](screenshots/extensions.png)

### System -- Environment, configuration, and local data stats
![Claude Code System Configuration Dashboard](screenshots/system.png)

### Account -- Subscription plan, usage summary, and API scopes
![Claude Code Account and Subscription Dashboard](screenshots/account.png)

---

## How It Works

Claude Code stores all its usage data locally in `~/.claude/`. This dashboard parses those files directly -- **your data never leaves your machine**. 

```
~/.claude/
  projects/*/          --> Session JSONL files with per-message token usage
  projects/*/sessions-index.json --> Session metadata, message counts, dates
  .credentials.json    --> Account type, plan, rate limit tier
  settings.json        --> Configuration (thinking, effort, plugins)
  plugins/             --> Installed plugin metadata
  agents/              --> Custom agent definitions (.md files)
  skills/              --> Custom skill definitions (.md files)
  sessions/            --> Active session PIDs
  file-history/        --> File version tracking
  todos/               --> Task tracking data
  telemetry/           --> Environment info
```

### Architecture

```
  Browser (React 19 + Recharts + Lucide Icons)
      |
      |--- REST API (initial data load)
      |--- WebSocket (live push updates)
      |
  FastAPI Backend (Python 3.12)
      |
      |--- Live JSONL Parser (reads every session file for tokens/usage)
      |--- File Watcher (watchfiles library, monitors ~/.claude/)
      |--- WebSocket Hub (broadcasts changes to all connected clients)
      |--- 5-second cache (avoids re-parsing on rapid requests)
```

### Privacy First

- Everything runs **100% locally** on your machine
- **Zero external API calls** -- no telemetry, no analytics, no tracking
- Credentials are only read for plan/tier info -- **tokens are never exposed**
- Open source -- audit the code yourself

---

## Supported Claude Code Plans

| Plan | Monthly Price | What the Dashboard Shows |
|------|:------------:|--------------------------|
| **Free** | $0 | Token usage, sessions, cost equivalent |
| **Pro** | $20 | Same + "Included in plan" label |
| **Max 5x** | $100 | Same + rate limit tier |
| **Max 20x** | $200 | Same + rate limit tier |
| **API** | Pay-per-use | Actual cost calculations per model |

---

## Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Backend** | Python 3.12, FastAPI, uvicorn | REST API + WebSocket server |
| **Live Updates** | watchfiles, WebSockets | Real-time file monitoring |
| **Frontend** | React 19, Vite, Recharts | Interactive dashboard UI |
| **Icons** | Lucide React | Modern icon set |
| **Data** | JSON, JSONL, Markdown parsing | Read Claude Code local files |

---

## Roadmap

Planned features and improvements:

- [ ] Dark/light theme toggle
- [ ] Export usage data as CSV/JSON
- [ ] Date range filters on all charts
- [ ] Session detail view with conversation replay
- [ ] MCP server usage tracking
- [ ] Docker containerization for easy deployment
- [ ] Electron/Tauri desktop app wrapper
- [ ] Multi-user support (different Claude Code installs)
- [ ] Cost alerts and budget tracking
- [ ] Usage comparison (week over week, month over month)

Have an idea? [Open an issue](https://github.com/MuhammadAbdullah95/claude-code-dashboard/issues) or submit a PR!

---

## Contributing

Contributions are welcome! See [CONTRIBUTING.md](CONTRIBUTING.md) for setup instructions and guidelines.

Whether it's a bug fix, new feature, UI improvement, or documentation update -- all contributions are appreciated.

---

## FAQ

<details>
<summary><strong>Does this work with Claude Code on Mac/Linux/Windows?</strong></summary>

Yes! Claude Code stores data in `~/.claude/` on all platforms. The dashboard reads from the same location regardless of OS.
</details>

<details>
<summary><strong>Is my data sent anywhere?</strong></summary>

No. Everything runs locally. The backend reads files from your disk and serves them to your browser on localhost. Zero external connections.
</details>

<details>
<summary><strong>Why do token counts differ from what I see in Claude.ai?</strong></summary>

The dashboard reads token usage directly from session JSONL files, which contain per-message `usage` data from the API. This is the most accurate source available locally.
</details>

<details>
<summary><strong>Can I use this with the Anthropic API (not Claude Code)?</strong></summary>

This dashboard is specifically built for Claude Code's local data format. For API usage tracking, check Anthropic's usage dashboard at console.anthropic.com.
</details>

<details>
<summary><strong>How do I update the dashboard?</strong></summary>

```bash
cd claude-code-dashboard
git pull
cd backend && uv sync
cd ../frontend && npm install
```
</details>

---

## Star History

If this project saved you time or helped you understand your Claude Code usage, please consider:

1. **Starring this repo** -- it helps others find it
2. **Following [@MuhammadAbdullah95](https://github.com/MuhammadAbdullah95)** on GitHub for more open-source tools
3. **Sharing it** on LinkedIn, Twitter/X, or your developer community

---

## License

MIT -- see [LICENSE](LICENSE). Use it, modify it, share it.

---

<div align="center">

### Built for the Claude Code community

**[Star this repo](https://github.com/MuhammadAbdullah95/claude-code-dashboard/stargazers)** | **[Follow @MuhammadAbdullah95](https://github.com/MuhammadAbdullah95)** | **[Report Issues](https://github.com/MuhammadAbdullah95/claude-code-dashboard/issues)**

<sub>Built with Claude Code -- tracking itself since day one.</sub>

</div>
