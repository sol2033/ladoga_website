@echo off
chcp 65001 >nul
cd /d "%~dp0"
title Ладога 7.2 — сервер сайта

where node >nul 2>nul
if errorlevel 1 (
  echo [!] Не найден Node.js. Установите LTS-версию с https://nodejs.org и запустите файл снова.
  pause
  exit /b 1
)

if not exist node_modules (
  echo [1/3] Установка зависимостей...
  call npm install || goto :fail
)

echo [2/3] Сборка сайта...
call npm run build || goto :fail

echo.
echo [3/3] Сайт запущен. Откройте на этом компьютере: http://localhost:3000
echo.
echo Чтобы остановить сервер, закройте это окно.
echo.
call npm run serve
goto :eof

:fail
echo [!] Что-то пошло не так, смотрите сообщения выше.
pause
exit /b 1
