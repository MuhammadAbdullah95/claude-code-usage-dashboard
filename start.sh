#!/bin/bash
# Claude Code Dashboard - Start Script
# Starts both backend (FastAPI) and frontend (Vite) servers

echo "Starting Claude Code Dashboard..."
echo ""

# Start backend
echo "[Backend] Starting FastAPI on http://localhost:8000"
cd "$(dirname "$0")/backend"
uv run uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload &
BACKEND_PID=$!

# Start frontend
echo "[Frontend] Starting Vite on http://localhost:5173"
cd "$(dirname "$0")/frontend"
npm run dev &
FRONTEND_PID=$!

echo ""
echo "Dashboard: http://localhost:5173"
echo "API Docs:  http://localhost:8000/docs"
echo ""
echo "Press Ctrl+C to stop both servers"

trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null" EXIT
wait
