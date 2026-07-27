@echo off
setlocal

set ROOT_DIR=%~dp0
set FRONTEND_DIR=%ROOT_DIR%frontend
set BACKEND_DIR=%ROOT_DIR%backend
set STAGING_DIR=%ROOT_DIR%databricks_deploy

where npm >nul 2>nul
if errorlevel 1 (
    echo [ERRO] Node.js/npm nao encontrado. Instale o Node.js 18+ antes de continuar.
    pause
    exit /b 1
)

echo Compilando o frontend...
pushd "%FRONTEND_DIR%"
if not exist node_modules (
    call npm install
)
call npm run build
popd
if not exist "%FRONTEND_DIR%\dist\index.html" (
    echo [ERRO] Build do frontend nao gerou frontend\dist\index.html.
    pause
    exit /b 1
)

echo Montando pasta de deploy em databricks_deploy\ ...
if exist "%STAGING_DIR%" rmdir /S /Q "%STAGING_DIR%"
mkdir "%STAGING_DIR%"
mkdir "%STAGING_DIR%\backend"
mkdir "%STAGING_DIR%\frontend"

xcopy "%BACKEND_DIR%\app" "%STAGING_DIR%\backend\app\" /E /I /Y >nul
xcopy "%BACKEND_DIR%\alembic" "%STAGING_DIR%\backend\alembic\" /E /I /Y >nul
copy "%BACKEND_DIR%\alembic.ini" "%STAGING_DIR%\backend\alembic.ini" >nul
copy "%BACKEND_DIR%\requirements.txt" "%STAGING_DIR%\backend\requirements.txt" >nul
xcopy "%FRONTEND_DIR%\dist" "%STAGING_DIR%\frontend\dist\" /E /I /Y >nul
copy "%ROOT_DIR%app.yaml" "%STAGING_DIR%\app.yaml" >nul
copy "%ROOT_DIR%requirements.txt" "%STAGING_DIR%\requirements.txt" >nul

for /d /r "%STAGING_DIR%" %%d in (__pycache__) do (
    if exist "%%d" rmdir /S /Q "%%d"
)

echo.
echo Pasta pronta em: %STAGING_DIR%
echo.
echo Proximos passos (ajuste o caminho do workspace e o nome do app):
echo   databricks sync "%STAGING_DIR%" /Workspace/Users/SEU_EMAIL/req-modeler
echo   databricks apps deploy req-modeler --source-code-path /Workspace/Users/SEU_EMAIL/req-modeler
echo.
pause
endlocal
