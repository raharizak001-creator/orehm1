#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"

cleanup() {
  if [[ -n "${BACKEND_PID:-}" ]]; then
    kill "$BACKEND_PID" 2>/dev/null || true
  fi
  if [[ -n "${FRONTEND_PID:-}" ]]; then
    kill "$FRONTEND_PID" 2>/dev/null || true
  fi
}

trap cleanup EXIT INT TERM

echo "Demarrage du backend Node/SQLite sur http://localhost:${BACKEND_PORT:-3001}"
npm run backend &
BACKEND_PID=$!

sleep 1

echo "Demarrage du frontend React/Vite sur http://localhost:5173"
npm run dev &
FRONTEND_PID=$!

wait -n "$BACKEND_PID" "$FRONTEND_PID"
