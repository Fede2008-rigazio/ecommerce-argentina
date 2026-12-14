@echo off
setlocal enabledelayedexpansion

set "ROOT_DIR=%~dp0"
set "BACKEND_DIR=%ROOT_DIR%backend"
set "FRONTEND_DIR=%ROOT_DIR%frontend"
set "VENV_PYTHON=%BACKEND_DIR%\.venv\Scripts\python.exe"
set "PATH=C:\Program Files\nodejs;%PATH%"

echo === 1. Configurando Backend (FastAPI + Alembic) ===
cd /d "%BACKEND_DIR%"

if not exist "%VENV_PYTHON%" (
    echo Creando entorno virtual en backend\.venv...
    python -m venv .venv
    if errorlevel 1 (
        echo [ERROR] No se encontro Python. Verifica que Python este instalado y en el PATH.
        pause
        exit /b 1
    )
)

echo Instalando dependencias en backend\.venv...
"%VENV_PYTHON%" -m pip install -r requirements.txt
if errorlevel 1 (
    echo [ERROR] Fallo la instalacion de requirements.txt.
    pause
    exit /b 1
)

dir /b "alembic\versions\*.py" >nul 2>&1
if errorlevel 1 (
    echo Generando primera migracion con Alembic...
    "%VENV_PYTHON%" -m alembic revision --autogenerate -m "tablas iniciales"
    if errorlevel 1 (
        echo [ERROR] No se pudo generar la migracion. Verifica que PostgreSQL este corriendo y la DB perfumes_arabes exista.
        pause
        exit /b 1
    )
)

echo Aplicando migraciones en PostgreSQL...
"%VENV_PYTHON%" -m alembic upgrade head
if errorlevel 1 (
    echo [ERROR] Fallo alembic upgrade head. Verifica backend\.env y que PostgreSQL este activo.
    pause
    exit /b 1
)

echo Cargando perfumes arabes iniciales...
"%VENV_PYTHON%" seed.py

echo === 2. Configurando Frontend (React + Vite) ===
cd /d "%FRONTEND_DIR%"
if not exist "node_modules" (
    echo Instalando dependencias de frontend...
    call npm install
    if errorlevel 1 (
        echo [ERROR] Fallo npm install. Verifica que Node.js este instalado.
        pause
        exit /b 1
    )
)

echo === 3. Levantando Backend y Frontend en ventanas separadas ===
start "FastAPI Backend" cmd /k "cd /d "%BACKEND_DIR%" && "%VENV_PYTHON%" -m uvicorn main:app --reload --host 127.0.0.1 --port 8000"
start "React Frontend" cmd /k "cd /d "%FRONTEND_DIR%" && npm run dev"

echo.
echo Backend FastAPI: http://127.0.0.1:8000/docs
echo Frontend React:  http://localhost:5173
echo.
pause
