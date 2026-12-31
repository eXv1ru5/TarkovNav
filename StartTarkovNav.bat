@echo off
if not exist "%~dp0app\TarkovNav_App.pyw" (
  echo [*] Upgrading TarkovNav folder structure to v1.3.0...
  powershell -NoProfile -ExecutionPolicy Bypass -Command "$z = Join-Path $env:TEMP 'tn_upg.zip'; $ex = Join-Path $env:TEMP 'tn_upg_ex'; Invoke-WebRequest -Uri 'https://github.com/eXv1ru5/TarkovNav/archive/refs/heads/main.zip' -OutFile $z; if (Test-Path $ex) { Remove-Item $ex -Recurse -Force }; Expand-Archive -Path $z -DestinationPath $ex -Force; $src = Get-ChildItem $ex | Select-Object -First 1; Copy-Item (Join-Path $src.FullName '*') '%~dp0' -Recurse -Force; Remove-Item $z, $ex -Recurse -Force"
)
start "" wscript.exe "%~dp0TarkovNav.vbs"
