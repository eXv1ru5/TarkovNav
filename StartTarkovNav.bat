@echo off
if not exist "%~dp0TarkovNav.vbs" powershell -NoProfile -ExecutionPolicy Bypass -Command "Invoke-WebRequest -Uri 'https://raw.githubusercontent.com/eXv1ru5/TarkovNav/main/TarkovNav.vbs' -OutFile '%~dp0TarkovNav.vbs'"
start "" wscript.exe "%~dp0TarkovNav.vbs"
