#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKEND_DIR="$ROOT_DIR/backend"
FRONTEND_DIR="$ROOT_DIR/frontend"

echo "=== 1. Configurando Backend (FastAPI + Alembic) ==="
cd "$BACKEND_DIR"

if [ ! -d ".venv" ]; then
  echo "Creando entorno virtual en backend/.venv..."
  if command -v python3 >/dev/null 2>&1; then
    python3 -m venv .venv
  elif command -v python >/dev/null 2>&1; then
    python -m venv .venv
  else
    py -3.12 -m venv .venv
  fi
fi

if [ -f ".venv/Scripts/activate" ]; then
  # Git Bash en Windows
  source .venv/Scripts/activate
else
  # Linux / macOS / WSL
  source .venv/bin/activate
fi

pip install -r requirements.txt

# Genera la migración inicial solo si todavía no existe ninguna en alembic/versions
if ! ls alembic/versions/*.py >/dev/null 2>&1; then
  echo "Generando primera migración con Alembic..."
  alembic revision --autogenerate -m "tablas iniciales"
fi

echo "Aplicando migraciones en PostgreSQL..."
alembic upgrade head

echo "Cargando perfumes árabes iniciales (si la tabla está vacía)..."
python seed.py

echo "=== 2. Configurando Frontend (React + Vite) ==="
cd "$FRONTEND_DIR"
if [ ! -d "node_modules" ]; then
  echo "Instalando dependencias de frontend..."
  npm install
fi

echo "=== 3. Levantando Backend y Frontend ==="
cleanup() {
  echo ""
  echo "Deteniendo servidores..."
  kill "${BACKEND_PID:-}" "${FRONTEND_PID:-}" 2>/dev/null || true
}
trap cleanup EXIT INT TERM

cd "$BACKEND_DIR"
uvicorn main:app --reload --host 127.0.0.1 --port 8000 &
BACKEND_PID=$!

cd "$FRONTEND_DIR"
npm run dev &
FRONTEND_PID=$!

echo "Backend FastAPI: http://127.0.0.1:8000/docs"
echo "Frontend React:  http://localhost:5173"
echo "Presioná Ctrl+C para detener ambos servicios."

wait
