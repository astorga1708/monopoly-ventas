@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js no esta instalado.
  echo Instala Node.js LTS desde https://nodejs.org/ y vuelve a ejecutar este archivo.
  pause
  exit /b 1
)
echo Instalando componentes necesarios...
call npm install
if errorlevel 1 (
  echo No se pudieron instalar los componentes.
  pause
  exit /b 1
)
echo Construyendo Monopoly de Ventas para Windows...
call npm run dist
if errorlevel 1 (
  echo No se pudo construir el EXE.
  pause
  exit /b 1
)
echo.
echo LISTO. Busca los archivos EXE dentro de la carpeta dist.
pause
