@echo off
chcp 65001 >nul
title 🎓 MajorExplorer - 启动中...
cd /d "%~dp0"

echo.
echo ╔══════════════════════════════════════════════╗
echo ║     🎓 MajorExplorer 高考志愿专业探索     ║
echo ╚══════════════════════════════════════════════╝
echo.
echo   本地地址: http://localhost:3000
echo   按 Ctrl+C 停止服务器
echo.

:: Try to open browser
start http://localhost:3000

:: Start server
node server.js

:: If server stops, wait for keypress
pause
