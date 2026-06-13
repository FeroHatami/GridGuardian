#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"

cat <<'EOF'
GridGuardian local development

Backend:
  cd gridguardian/backend
  python3 -m venv .venv
  source .venv/bin/activate
  pip install -r requirements.txt
  uvicorn main:app --reload --port 8000

Frontend:
  cd gridguardian/frontend
  npm install
  npm run dev

Expected URLs:
  Backend:  http://localhost:8000
  Frontend: http://localhost:3000

EOF

if [[ "${1:-}" == "--run" ]]; then
  echo "Starting backend and frontend. Stop with Ctrl+C."
  (cd "$ROOT_DIR/backend" && source .venv/bin/activate && uvicorn main:app --reload --port 8000) &
  BACKEND_PID=$!
  (cd "$ROOT_DIR/frontend" && npm run dev) &
  FRONTEND_PID=$!
  trap 'kill "$BACKEND_PID" "$FRONTEND_PID" 2>/dev/null || true' EXIT
  wait
fi

