Set sh = CreateObject("WScript.Shell")
Set fso = CreateObject("Scripting.FileSystemObject")
rootDir = fso.GetParentFolderName(WScript.ScriptFullName)
appDir = rootDir & "\app"
sh.CurrentDirectory = appDir

hasPy = (sh.Run("cmd /c py -3 -c ""import sys"" >nul 2>&1", 0, True) = 0)
pyCmd = "py -3"
If Not hasPy Then
    hasPy = (sh.Run("cmd /c python -c ""import sys"" >nul 2>&1", 0, True) = 0)
    pyCmd = "python"
End If

If Not hasPy Then
    ans = MsgBox("Python 3 is required to run TarkovNav (only needed once)." & vbCrLf & vbCrLf & "Install Python 3.12 automatically now?", vbYesNo + vbQuestion, "TarkovNav Setup")
    If ans <> vbYes Then WScript.Quit 0
    sh.Run "cmd /c winget install -e --id Python.Python.3.12 --accept-package-agreements --accept-source-agreements || powershell -NoProfile -ExecutionPolicy Bypass -Command ""$u=('https'+':'+'//www.python.'+'org/ftp/python/3.12.8/python-3.12.8-amd64.exe'); $f=$env:TEMP+'\py312.exe'; Invoke-WebRequest -Uri $u -OutFile $f; Start-Process $f -ArgumentList '/quiet InstallAllUsers=0 PrependPath=1 Include_test=0' -Wait; Remove-Item $f -Force""", 0, True
    MsgBox "Python has been installed! Please double-click TarkovNav.vbs again to launch.", vbInformation, "TarkovNav"
    WScript.Quit 0
End If

depsFlag = appDir & "\.deps_ok"
If Not fso.FileExists(depsFlag) Then
    needDeps = (sh.Run("cmd /c " & pyCmd & " -c ""import bs4, curl_cffi, webview"" >nul 2>&1", 0, True) <> 0)
    If needDeps Then
        sh.Run "cmd /c " & pyCmd & " -m pip install -r requirements.txt >nul 2>&1", 0, True
        needDeps = (sh.Run("cmd /c " & pyCmd & " -c ""import bs4, curl_cffi, webview"" >nul 2>&1", 0, True) <> 0)
    End If
    If Not needDeps Then fso.CreateTextFile(depsFlag, True).Close
End If

' Exakten Pfad zur pythonw.exe ermitteln (funktioniert immer ohne Terminal!)
Set execObj = sh.Exec("cmd /c " & pyCmd & " -c ""import sys, os; pw=os.path.join(os.path.dirname(sys.executable), 'pythonw.exe'); print(pw if os.path.exists(pw) else sys.executable)""")
pywExe = Trim(Replace(Replace(execObj.StdOut.ReadAll, vbCr, ""), vbLf, ""))
If pywExe = "" Then pywExe = "pyw"

sh.Run """" & pywExe & """ """ & appDir & "\TarkovNav_App.pyw""", 1, False