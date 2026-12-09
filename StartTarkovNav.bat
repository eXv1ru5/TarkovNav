@echo off
title TarkovNav - Interactive Maps, Live-GPS ^& Quest Sync
cd /d "%~dp0"

echo ==================================================
echo   TarkovNav - Tactical Maps, Live-GPS ^& Quest Sync
echo ==================================================
echo.

set "PY_CMD="
py -3 -c "import sys" >nul 2>&1
if not errorlevel 1 (
    set "PY_CMD=py -3"
    goto :CHECK_DEPS
)
python -c "import sys" >nul 2>&1
if not errorlevel 1 (
    set "PY_CMD=python"
    goto :CHECK_DEPS
)

echo [!] Python was not found on this PC.
echo     Python is required to run the local map server and data updater.
echo.
set /p "ASK=Download and install Python 3.12 automatically now? (Y/N): "
if /i not "%ASK%"=="Y" (
    echo.
    echo Aborted: Please install Python 3 from https://python.org and run StartTarkovNav.bat again.
    pause
    exit /b 1
)

echo.
echo [*] Installing Python via winget...
winget install -e --id Python.Python.3.12 --accept-package-agreements --accept-source-agreements >nul 2>&1
if not errorlevel 1 goto :RELOAD_PATH

echo [*] Downloading official Python installer from python.org...
set "PY_SETUP=%TEMP%\python-3.12.8-amd64.exe"
powershell -NoProfile -ExecutionPolicy Bypass -Command "$u=('https'+':'+'//www.python.'+'org/ftp/python/3.12.8/python-3.12.8-amd64.exe'); Invoke-WebRequest -Uri $u -OutFile '%PY_SETUP%'"
if not exist "%PY_SETUP%" (
    echo [X] Download failed. Please install Python manually from https://python.org.
    pause
    exit /b 1
)

echo [*] Installing Python (please wait)...
start /wait "" "%PY_SETUP%" /quiet InstallAllUsers=0 PrependPath=1 Include_test=0
del "%PY_SETUP%" >nul 2>&1

:RELOAD_PATH
for /f "tokens=2*" %%A in ('reg query "HKCU\Environment" /v Path 2^>nul') do set "USER_PATH=%%B"
set "PATH=%USER_PATH%;%LOCALAPPDATA%\Programs\Python\Python312;%LOCALAPPDATA%\Programs\Python\Python312\Scripts;%PATH%"

py -3 -c "import sys" >nul 2>&1
if not errorlevel 1 (
    set "PY_CMD=py -3"
    goto :CHECK_DEPS
)
python -c "import sys" >nul 2>&1
if not errorlevel 1 (
    set "PY_CMD=python"
    goto :CHECK_DEPS
)

echo.
echo [!] Python was installed, please close this window and double-click StartTarkovNav.bat again!
pause
exit /b 0

:CHECK_DEPS
echo [1/4] Python found: %PY_CMD%
if exist "self_update.py" (
    %PY_CMD% self_update.py
    if errorlevel 2 (
        call "%~f0"
        exit /b 0
    )
)
echo [2/4] Checking required Python packages...
%PY_CMD% -c "import bs4, curl_cffi" >nul 2>&1
if errorlevel 1 (
    echo [*] Installing required packages from requirements.txt...
    %PY_CMD% -m pip install -r requirements.txt
)

if not exist "Tarkov_Map_Daten\tarkov_master_maps_pve.json" (
    echo [3/4] First launch detected - downloading maps ^& quest data...
    %PY_CMD% update_all_data.py --init
    goto :START_SERVER
)

%PY_CMD% -c "import os, json, re; w=json.load(open('tarkov_wiki_quests.json',encoding='utf-8')) if os.path.exists('tarkov_wiki_quests.json') else []; c=json.load(open('.wiki_checked_links.json',encoding='utf-8')) if os.path.exists('.wiki_checked_links.json') else {}; noimg=set(c.get('no_images',[])) if isinstance(c,dict) else set(); d='Tarkov_Quest_Bilder'; ex={f.lower() for f in os.listdir(d) if os.path.isdir(os.path.join(d,f)) and any(x.lower().endswith(('.png','.jpg','.jpeg','.webp')) for x in os.listdir(os.path.join(d,f)))} if os.path.isdir(d) else set(); safe=lambda s: re.sub(r'[\\/*?:""<>|]','',str(s)).strip().rstrip('. ').lower(); miss=[q['Name'] for q in w if isinstance(q,dict) and q.get('Name') and q['Name'] not in noimg and safe(q['Name']) not in ex and (safe(q['Name'])+' (quest)') not in ex]; exit(1 if miss else 0)" >nul 2>&1
if errorlevel 1 (
    echo [3/4] Incomplete quest spot images detected - resuming download...
    %PY_CMD% update_all_data.py --resume-images
    goto :START_SERVER
)

echo [3/4] All maps ^& quest images verified.
echo.
for /f %%A in ('echo prompt $E^| cmd') do set "ESC=%%A"
echo %ESC%[1;91m==============================================================%ESC%[0m
echo.
echo %ESC%[1;91m==============================================================%ESC%[0m%ESC%[2A
choice /c SU /n /t 3 /d S /m "%ESC%[1;91m  [U] Press [U] within 3s for Patch/Wipe Update (or wait)...%ESC%[0m"
if errorlevel 2 (
    echo.
    echo.
    echo [*] Starting TarkovNav Patch/Wipe Updater...
    %PY_CMD% update_all_data.py
) else (
    echo.
    echo.
)

:START_SERVER
echo [4/4] Starting TarkovNav server on http://localhost:8000 ...
start "" /b %PY_CMD% -c "import urllib.request,time,webbrowser; exec('for _ in range(120):\n try:\n  urllib.request.urlopen(\"http://127.0.0\",timeout=0.3).read();break\n except:time.sleep(0.25)\nwebbrowser.open(\"http://127.0.0.1:8000\")')"
%PY_CMD% tarkov_server.py
pause