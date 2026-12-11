@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo ==========================================
echo   MINHA GARAGEM - PREPARACAO ANDROID
echo ==========================================
echo.
where node >nul 2>nul || (echo ERRO: Instale Node.js LTS primeiro. & pause & exit /b 1)
where npm >nul 2>nul || (echo ERRO: npm nao encontrado. & pause & exit /b 1)
if not exist node_modules (
  echo Instalando dependencias do Capacitor...
  call npm install
  if errorlevel 1 (echo Falha ao instalar dependencias. Verifique a internet. & pause & exit /b 1)
)
if not exist android (
  echo Criando projeto Android nativo...
  call npx cap add android
  if errorlevel 1 (echo Falha ao criar projeto Android. & pause & exit /b 1)
)
echo Sincronizando arquivos do aplicativo...
call npx cap sync android
if errorlevel 1 (echo Falha na sincronizacao. & pause & exit /b 1)
echo.
echo Projeto preparado. Abrindo Android Studio...
call npx cap open android
pause
