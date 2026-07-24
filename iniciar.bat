@echo off
setlocal

set ROOT_DIR=%~dp0
set BACKEND_DIR=%ROOT_DIR%backend
set FRONTEND_DIR=%ROOT_DIR%frontend
set VENV_DIR=%BACKEND_DIR%\.venv

where python >nul 2>nul
if errorlevel 1 (
    echo [ERRO] Python nao encontrado. Instale o Python 3.12+ antes de continuar.
    pause
    exit /b 1
)

if not exist "%VENV_DIR%" (
    echo Criando ambiente virtual Python em backend\.venv ...
    python -m venv "%VENV_DIR%"
)

call "%VENV_DIR%\Scripts\activate.bat"

echo Instalando dependencias do backend...
pip install -q -r "%BACKEND_DIR%\requirements.txt"
if errorlevel 1 (
    echo [ERRO] Falha ao instalar dependencias do backend.
    pause
    exit /b 1
)

if not exist "%FRONTEND_DIR%\dist" (
    where npm >nul 2>nul
    if errorlevel 1 (
        echo [ERRO] Node.js/npm nao encontrado. Instale o Node.js 18+ antes de continuar.
        pause
        exit /b 1
    )
    echo Compilando o frontend, isso pode levar um minuto...
    pushd "%FRONTEND_DIR%"
    call npm install
    call npm run build
    popd
)

echo.
echo Abrindo o navegador em http://127.0.0.1:8000 ...
start "" cmd /c "timeout /t 3 >nul && start http://127.0.0.1:8000"

echo Iniciando o servidor - feche esta janela para encerrar.
cd /d "%BACKEND_DIR%"
uvicorn app.main:app --host 127.0.0.1 --port 8000

endlocal
