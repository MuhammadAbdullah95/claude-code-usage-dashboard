# Contributing to Claude Code Dashboard

Thanks for wanting to contribute! Here's how to get started.

## Development Setup

1. Fork the repo and clone your fork
2. Follow the [Quick Start](README.md#quick-start) to install dependencies
3. Run both backend and frontend in development mode (hot-reload enabled)

## Project Structure

```
claude-code-dashboard/
  backend/
    app/
      main.py          # FastAPI app, routes, WebSocket
      parsers.py        # Data file parsers
      config.py         # Paths, pricing, plan definitions
      watcher.py        # File change watcher
  frontend/
    src/
      api.js            # API client
      App.jsx           # Main app with tab routing
      hooks/            # useDashboard, useLiveUpdates
      components/       # All UI components
      utils/            # Formatters
  screenshots/          # README screenshots
```

## How to Contribute

### Bug Reports
Open an issue with:
- What you expected
- What happened
- Your OS and Claude Code version

### Feature Requests
Open an issue describing the feature and why it's useful.

### Pull Requests
1. Create a branch from `main`
2. Make your changes
3. Test both backend (`uv run python -c "from app.main import app"`) and frontend (`npm run build`)
4. Submit a PR with a clear description

## Code Style

- **Python**: Follow existing patterns in `parsers.py`. No extra dependencies without discussion.
- **React**: Functional components, hooks. No CSS frameworks -- use the existing CSS variables.
- **General**: Keep it simple. This is a local tool, not an enterprise platform.

## Adding a New Data Source

1. Add the path to `backend/app/config.py`
2. Write a parser in `backend/app/parsers.py`
3. Add an endpoint in `backend/app/main.py`
4. Add to `TOPIC_FETCHERS` dict for live updates
5. Add watch path in `backend/app/watcher.py`
6. Add API call in `frontend/src/api.js`
7. Fetch in `frontend/src/hooks/useDashboard.js`
8. Build the UI component

## License

By contributing, you agree that your contributions will be licensed under the MIT License.
