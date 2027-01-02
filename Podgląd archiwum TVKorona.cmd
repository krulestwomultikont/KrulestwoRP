@echo off
chcp 65001 >nul
title Archiwum TVKorona
cd /d "%~dp0"
node narzedzia\archiwum.mjs --podglad --otworz
pause
