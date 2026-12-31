import os
import sys
import json
import time
import threading
import subprocess
import ctypes
import urllib.request
import webview

try:
    ctypes.windll.shell32.SetCurrentProcessExplicitAppUserModelID("eXv1ru5.TarkovNav.DesktopApp")
except Exception:
    pass

APP_DIR = os.path.dirname(os.path.abspath(__file__))
ROOT_DIR = os.path.dirname(APP_DIR) if os.path.basename(APP_DIR).lower() == "app" else APP_DIR
os.chdir(APP_DIR)
try:
    import self_update
    self_update.migrate_legacy_layout()
except Exception:
    pass

ICO_PATH = os.path.join(APP_DIR, "tarkovnav.ico")
MASTER_PVE = os.path.join(APP_DIR, "Tarkov_Map_Daten", "tarkov_master_maps_pve.json")
PORT = 47820

LOADER_HTML = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<style>
  * { box-sizing: border-box; font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif; }
  body { margin: 0; background: radial-gradient(circle at top, #1d0a0d 0%, #070709 65%); color: #f4f4f6; height: 100vh; display: flex; align-items: center; justify-content: center; }
  .box { width: 510px; background: #101014; border: 1px solid #262630; border-top: 2px solid #ef4444; border-radius: 16px; padding: 28px 30px; box-shadow: 0 24px 60px rgba(0,0,0,0.85); }
  h1 { margin: 0 0 6px; font-size: 1.65rem; display: flex; align-items: center; gap: 10px; }
  h1 span { color: #ef4444; }
  .sub { color: #a1a1aa; font-size: 0.9rem; margin: 0 0 20px; }
  .row { margin-bottom: 14px; }
  label { display: block; font-size: 0.82rem; font-weight: 700; color: #cbd5e1; margin-bottom: 5px; }
  select { width: 100%; background: #16161d; color: #f4f4f6; border: 1px solid #2e2e3a; border-radius: 8px; padding: 9px 12px; font-size: 0.88rem; }
  .sat-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 7px; background: #16161d; border: 1px solid #2e2e3a; border-radius: 8px; padding: 10px; }
  .sat-item { display: flex; align-items: center; gap: 7px; font-size: 0.82rem; color: #e2e8f0; cursor: pointer; margin: 0; font-weight: 500; }
  .sat-item input { accent-color: #ef4444; width: 15px; height: 15px; cursor: pointer; }
  .link-mini { background: none; border: none; color: #ef4444; font-size: 0.76rem; font-weight: 700; cursor: pointer; padding: 0; }
  .hint { font-size: 0.76rem; color: #fbbf24; margin-top: 6px; display: none; line-height: 1.4; }
  .chk { display: flex; align-items: center; gap: 9px; font-size: 0.86rem; color: #e2e8f0; cursor: pointer; margin: 14px 0 20px; }
  .chk input { accent-color: #ef4444; width: 16px; height: 16px; }
  .btn { width: 100%; padding: 12px; border: none; border-radius: 10px; background: linear-gradient(135deg, #ef4444, #b91c1c); color: #fff; font-weight: 700; font-size: 0.98rem; cursor: pointer; box-shadow: 0 8px 22px rgba(239,68,68,0.28); }
  .btn:hover { filter: brightness(1.08); }
  .prog-wrap { display: none; }
  .bar-bg { width: 100%; height: 10px; background: #1b1b24; border-radius: 99px; overflow: hidden; margin: 14px 0 10px; border: 1px solid #2a2a36; }
  .bar-fill { width: 12%; height: 100%; background: linear-gradient(90deg, #ef4444, #f87171); transition: width 0.35s ease; }
  .status { font-size: 0.86rem; color: #cbd5e1; min-height: 22px; }
  .log { display: none; margin-top: 10px; background: #09090c; border: 1px solid #1f1f28; border-radius: 8px; padding: 8px 10px; font-family: Consolas, monospace; font-size: 0.74rem; color: #94a3b8; height: 135px; overflow-y: auto; white-space: pre-wrap; }
</style>
</head>
<body>
  <div class="box">
    <h1 style="display:block;letter-spacing:0;">Tarkov<span>Nav</span></h1>
    <p class="sub" id="subTxt">100% Free &amp; Open-Source Escape from Tarkov Companion</p>

    <div id="setupForm">
      <div class="row">
        <label for="selLang" id="lblLang">Language</label>
        <select id="selLang" onchange="applySetupLang()">
          <option value="en">English (EN)</option>
          <option value="de">Deutsch (DE)</option>
        </select>
      </div>
      <div class="row">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:5px;">
          <label style="margin:0;" id="lblSat">Satellite Map Quality</label>
          <button type="button" class="link-mini" id="btnAllSat" onclick="toggleAllSat()">Select All</button>
        </div>
        <div class="sat-grid">
          <label class="sat-item"><input type="checkbox" class="init-sat-chk" value="1" onchange="toggleZoomHint()"> <span id="lblZ3">Zoom 3 (~30s)</span></label>
          <label class="sat-item"><input type="checkbox" class="init-sat-chk" value="2" checked onchange="toggleZoomHint()"> <span id="lblZ4">Zoom 4 – HD (~1-2m)</span></label>
          <label class="sat-item"><input type="checkbox" class="init-sat-chk" value="3" onchange="toggleZoomHint()"> Zoom 5 – Ultra-HD</label>
          <label class="sat-item"><input type="checkbox" class="init-sat-chk" value="4" id="initSat6" onchange="toggleZoomHint()"> Zoom 6 – Max</label>
        </div>
        <div class="hint" id="zoom6Hint"></div>
      </div>
      <label class="chk">
        <input type="checkbox" id="chkShortcut" checked>
        <span id="lblShortcut">Create Desktop Shortcut</span>
      </label>
      <button class="btn" id="btnStartSetup" onclick="startInstall()">Start &amp; Download Maps</button>
    </div>

    <div id="ghUpdateBox" style="display:none;">
      <div style="background:#16161d;border:1px solid #2e2e3a;border-left:3px solid #ef4444;border-radius:10px;padding:14px 16px;margin-bottom:18px;">
        <div style="font-weight:700;font-size:1rem;color:#f8fafc;margin-bottom:4px;" id="ghTitle">🚀 New TarkovNav Update Available!</div>
        <div style="font-size:0.84rem;color:#cbd5e1;" id="ghVerTxt"></div>
      </div>
      <div style="display:flex;gap:10px;">
        <button class="btn" style="flex:1;background:#1e293b;box-shadow:none;" onclick="skipGhUpdate()" id="ghSkipBtn">Later</button>
        <button class="btn" style="flex:2;" onclick="acceptGhUpdate()" id="ghNowBtn">Update Now</button>
      </div>
    </div>

    <div class="prog-wrap" id="progBox">
      <div class="status" id="statusTxt" style="font-weight:700;font-size:0.95rem;">Starting TarkovNav...</div>
      <div class="bar-bg"><div class="bar-fill" id="barFill"></div></div>
      <div id="subDetailTxt" style="font-size:0.78rem;color:#94a3b8;min-height:18px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;"></div>
      <button type="button" id="btnToggleSetupLog" onclick="toggleSetupLog()" style="display:none;background:none;border:none;color:#64748b;font-size:0.74rem;cursor:pointer;padding:6px 0 0 0;">▸ Show technical details</button>
      <div class="log" id="logBox"></div>
    </div>
  </div>

<script>
  function showGhUpdatePrompt(localVer, remoteVer, isDe) {
    document.getElementById("setupForm").style.display = "none";
    document.getElementById("progBox").style.display = "none";
    document.getElementById("ghUpdateBox").style.display = "block";
    document.getElementById("ghTitle").textContent = isDe ? "🚀 Neue TarkovNav-Version verfügbar!" : "🚀 New TarkovNav Version Available!";
    document.getElementById("ghVerTxt").textContent = isDe
      ? ("Installiert: " + (localVer || "ältere Version") + "  →  Neu auf GitHub: " + remoteVer)
      : ("Installed: " + (localVer || "older version") + "  →  New on GitHub: " + remoteVer);
    document.getElementById("ghSkipBtn").textContent = isDe ? "Später" : "Later";
    document.getElementById("ghNowBtn").textContent = isDe ? "Jetzt aktualisieren" : "Update Now";
  }
  function acceptGhUpdate() {
    document.getElementById("ghUpdateBox").style.display = "none";
    showProgress("Updating TarkovNav from GitHub...", 35);
    window.pywebview.api.confirm_github_update(true);
  }
  function skipGhUpdate() {
    document.getElementById("ghUpdateBox").style.display = "none";
    showProgress("Starting TarkovNav...", 70);
    window.pywebview.api.confirm_github_update(false);
  }
  function toggleAllSat() {
    const chks = [...document.querySelectorAll(".init-sat-chk")];
    const allOn = chks.every(c => c.checked);
    chks.forEach(c => { c.checked = !allOn; });
    toggleZoomHint();
  }
  function applySetupLang() {
    const isDe = document.getElementById("selLang").value === "de";
    document.getElementById("subTxt").textContent = isDe ? "100% Kostenloser & Open-Source Escape from Tarkov Begleiter" : "100% Free & Open-Source Escape from Tarkov Companion";
    document.getElementById("lblLang").textContent = isDe ? "Sprache" : "Language";
    document.getElementById("lblSat").textContent = isDe ? "Satellitenkarten-Auflösung(en)" : "Satellite Map Quality";
    document.getElementById("btnAllSat").textContent = isDe ? "Alle wählen" : "Select All";
    document.getElementById("lblZ3").textContent = isDe ? "Zoom 3 (~30 Sek.)" : "Zoom 3 (~30s)";
    document.getElementById("lblZ4").textContent = isDe ? "Zoom 4 – HD (~1-2 Min.)" : "Zoom 4 – HD (~1-2m)";
    document.getElementById("lblShortcut").textContent = isDe ? "Desktop-Verknüpfung erstellen" : "Create Desktop Shortcut";
    document.getElementById("btnStartSetup").textContent = isDe ? "Starten & Karten herunterladen" : "Start & Download Maps";
    toggleZoomHint();
  }
  function toggleZoomHint() {
    const z6 = document.getElementById("initSat6").checked;
    const isDe = document.getElementById("selLang").value === "de";
    const h = document.getElementById("zoom6Hint");
    if (z6) {
      h.style.display = "block";
      h.textContent = isDe
        ? "⚠️ Hinweis: Zoom 6 besteht aus über 30.000 einzelnen Kartenkacheln. Aufgrund der Server-Drosselung von tarkov.dev dauert dieser einmalige Download trotz schneller Leitung mehrere Stunden."
        : "⚠️ Note: Zoom 6 consists of 30,000+ individual map tiles. Due to tarkov.dev server rate-limiting, this one-time download takes several hours regardless of internet speed.";
    } else {
      h.style.display = "none";
    }
  }
  function showProgress(msg, pct) {
    document.getElementById("setupForm").style.display = "none";
    document.getElementById("progBox").style.display = "block";
    if (msg) document.getElementById("statusTxt").textContent = msg;
    if (pct !== undefined) document.getElementById("barFill").style.width = pct + "%";
  }
  function toggleSetupLog() {
    const lb = document.getElementById("logBox");
    const btn = document.getElementById("btnToggleSetupLog");
    const open = lb.style.display === "block";
    lb.style.display = open ? "none" : "block";
    btn.textContent = open ? "▸ Show technical details" : "▾ Hide technical details";
  }
  function appendLog(line) {
    const lb = document.getElementById("logBox");
    const btn = document.getElementById("btnToggleSetupLog");
    if (btn) btn.style.display = "inline-block";
    lb.textContent += line + "\\n";
    lb.scrollTop = lb.scrollHeight;
  }
  function setSubDetail(txt) {
    const el = document.getElementById("subDetailTxt");
    if (el) el.textContent = txt || "";
  }
  function startInstall() {
    const lang = document.getElementById("selLang").value;
    const picked = [...document.querySelectorAll(".init-sat-chk:checked")].map(c => c.value);
    const satChoice = picked.length ? picked.join(",") : "2";
    const shortcut = document.getElementById("chkShortcut").checked;
    showProgress(lang === "de" ? "Initialisiere Download..." : "Initializing download...", 8);
    window.pywebview.api.run_first_setup(lang, satChoice, shortcut);
  }
</script>
</body>
</html>"""
SAT_CHOICE_TO_ZOOM = {"1": "3", "2": "4", "3": "5", "4": "6"}
_WIN_REF = None
_SRV_PROC = None
_ACTIVE_PORT = PORT

def create_desktop_shortcut():
    vbs_target = os.path.join(ROOT_DIR, "TarkovNav.vbs")
    if not os.path.exists(vbs_target):
        return False
    ps_cmd = (
        "$ws = New-Object -ComObject WScript.Shell; "
        "$desk = [Environment]::GetFolderPath('Desktop'); "
        "$sc = $ws.CreateShortcut((Join-Path $desk 'TarkovNav.lnk')); "
        f"$sc.TargetPath = '{vbs_target}'; "
        f"$sc.WorkingDirectory = '{ROOT_DIR}'; "
        f"$sc.IconLocation = '{ICO_PATH},0'; "
        "$sc.Description = 'TarkovNav - Escape from Tarkov Map & Quest Companion'; "
        "$sc.Save()"
    )
    subprocess.run(
        ["powershell", "-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", ps_cmd],
        creationflags=0x08000000,
        check=False,
    )
    return True

def find_running_port(only_primary=False):
    ports = [PORT] if only_primary else range(PORT, PORT + 11)
    for p in ports:
        try:
            with urllib.request.urlopen(f"http://127.0.0.1:{p}/api/lan-info", timeout=0.05) as r:
                if r.status == 200:
                    return p
        except Exception:
            continue
    return None

def ui_status(msg, pct):
    if _WIN_REF:
        try:
            _WIN_REF.evaluate_js(f"showProgress({json.dumps(msg)}, {int(pct)})")
        except Exception:
            pass

def ui_log(line):
    if _WIN_REF:
        try:
            _WIN_REF.evaluate_js(f"appendLog({json.dumps(line)})")
        except Exception:
            pass

def run_updater_subproc(lang, mode, sat_choice):
    env = os.environ.copy()
    env["PYTHONUTF8"] = "1"
    env["PYTHONUNBUFFERED"] = "1"
    env["TARKOVNAV_LANG"] = lang
    env["TARKOVNAV_UPDATE_MODE"] = str(mode)
    env["TARKOVNAV_SAT_CHOICE"] = str(sat_choice)

    py_cli = os.path.join(os.path.dirname(sys.executable), "python.exe")
    if not os.path.exists(py_cli):
        py_cli = sys.executable
    proc = subprocess.Popen(
        [py_cli, "-u", os.path.join(APP_DIR, "update_all_data.py")],
        cwd=APP_DIR,
        env=env,
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        text=True,
        encoding="utf-8",
        errors="replace",
        creationflags=0x08000000,
    )
    import re
    ansi_re = re.compile(r"\x1b\[[0-9;]*[A-Za-z]")
    pct_re = re.compile(r"(\d+(?:\.\d+)?)%")
    is_de = (lang == "de")
    step = 1
    pct = 16
    sat_done_units = 0
    sat_total_units = max(1, 13 * len([x for x in str(sat_choice).split(",") if x.strip()]))
    for raw_line in proc.stdout:
        clean = ansi_re.sub("", raw_line).replace("\r", "").strip()
        if not clean:
            continue
        if not (clean.startswith("[") and ("█" in clean or "░" in clean)):
            ui_log(clean)
        if "=== [A]" in clean:
            step, pct = 1, max(pct, 16)
            ui_status("1/5 • Lade Karten- & API-Daten..." if is_de else "1/5 • Downloading Map & API Data...", pct)
        elif "=== [B]" in clean:
            step, pct = 2, max(pct, 30)
            ui_status("2/5 • Prüfe Wiki-Quests & Spot-Bilder..." if is_de else "2/5 • Checking Wiki Quests & Spot Images...", pct)
        elif "Satellite Map Generator" in clean:
            step, pct = 3, max(pct, 42)
            ui_status("3/5 • Erstelle Satellitenkarten..." if is_de else "3/5 • Building Satellite Maps...", pct)
        elif "Building Master JSON" in clean:
            step, pct = 4, max(pct, 76)
            ui_status("4/5 • Verknüpfe Koordinaten, Exits & Bosse..." if is_de else "4/5 • Linking Coordinates, Extracts & Bosses...", pct)
        elif "=== [C]" in clean or "=== [E]" in clean or "=== [F]" in clean:
            step, pct = 5, max(pct, 90)
            ui_status("5/5 • Aktualisiere Gunsmith & Übersetzungen..." if is_de else "5/5 • Updating Gunsmith & Translations...", pct)

        if step == 3 and (clean.startswith("OK '") or clean.startswith("-> Saved:")):
            sat_done_units = min(sat_total_units, sat_done_units + 1)
            pct = max(pct, min(75, int(42 + (sat_done_units / sat_total_units) * 33)))
            ui_status(None, pct)

        m_pct = pct_re.search(clean)
        if m_pct:
            sub_p = float(m_pct.group(1))
            if step == 3:
                unit_frac = (sat_done_units + (sub_p / 100.0)) / sat_total_units
                cand_pct = int(42 + min(1.0, unit_frac) * 33)
            else:
                base = {1: 16, 2: 30, 4: 76, 5: 90}.get(step, 20)
                span = {1: 13, 2: 11, 4: 13, 5: 8}.get(step, 10)
                cand_pct = int(base + (sub_p / 100.0) * span)
            pct = max(pct, min(98, cand_pct))
            ui_status(None, pct)
            nice_d = re.sub(r"^\[[█░\s]+\]\s*\d+(?:\.\d+)?%\s*", "", clean)
            if _WIN_REF:
                _WIN_REF.evaluate_js(f"setSubDetail({json.dumps(nice_d[:65])})")
        elif not clean.startswith("===") and _WIN_REF:
            _WIN_REF.evaluate_js(f"setSubDetail({json.dumps(clean[:65])})")
    proc.wait()

def launch_main_app(is_de=False):
    global _SRV_PROC, _ACTIVE_PORT
    ui_status("Starte lokalen TarkovNav-Server..." if is_de else "Starting local TarkovNav server...", 92)
    running_p = find_running_port(only_primary=True)
    if running_p is None:
        env = os.environ.copy()
        env["PYTHONUTF8"] = "1"
        env["TARKOVNAV_PORT"] = str(PORT)
        env["TARKOVNAV_PARENT_PID"] = str(os.getpid())
        py_cli = os.path.join(os.path.dirname(sys.executable), "python.exe")
        if not os.path.exists(py_cli):
            py_cli = sys.executable
        _SRV_PROC = subprocess.Popen(
            [py_cli, os.path.join(APP_DIR, "tarkov_server.py")],
            cwd=APP_DIR,
            env=env,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
            creationflags=0x08000000,
        )
        for i in range(60):
            running_p = find_running_port(only_primary=(i < 15))
            if running_p is not None:
                break
            time.sleep(0.08)

    _ACTIVE_PORT = running_p or PORT
    ui_status("Öffne Karte..." if is_de else "Opening map...", 100)
    if _WIN_REF:
        _WIN_REF.load_url(f"http://127.0.0.1:{_ACTIVE_PORT}/index.html")

def do_setup_and_launch(lang, sat_choice, make_shortcut):
    is_de = (lang == "de")
    if make_shortcut:
        ui_status("Erstelle Desktop-Verknüpfung..." if is_de else "Creating Desktop shortcut...", 12)
        create_desktop_shortcut()
    ui_status("Lade Karten, Quests & Bilder herunter (einmalig)..." if is_de else "Downloading maps, quests & images (first-time setup)...", 16)
    run_updater_subproc(lang, "2", sat_choice)

    backup_dir = os.path.join(ROOT_DIR, "Backups")
    os.makedirs(backup_dir, exist_ok=True)
    state_file = os.path.join(backup_dir, "TarkovNav_State.json")
    if not os.path.exists(state_file):
        picked_zooms = [SAT_CHOICE_TO_ZOOM[k.strip()] for k in str(sat_choice).split(",") if k.strip() in SAT_CHOICE_TO_ZOOM]
        best_zoom = max(picked_zooms) if picked_zooms else "4"
        with open(state_file, "w", encoding="utf-8") as f:
            json.dump({"version": 5, "lang": lang, "satZoom": best_zoom, "uiTheme": "blackred"}, f, indent=2)
    launch_main_app(is_de)

def do_in_app_update(mode, sat_choice, lang):
    is_de = (lang == "de")
    time.sleep(0.35)
    ui_status("Starte Patch/Wipe-Updater..." if is_de else "Starting Patch/Wipe updater...", 12)
    run_updater_subproc(lang, mode, sat_choice)
    launch_main_app(is_de)

def _get_saved_lang_is_de():
    state_file = os.path.join(ROOT_DIR, "Backups", "TarkovNav_State.json")
    if os.path.exists(state_file):
        try:
            return json.load(open(state_file, encoding="utf-8")).get("lang") == "de"
        except Exception:
            pass
    return False

def _maybe_auto_sync_quests_bg(is_de):
    time.sleep(12.0)
    wst = load_win_state()
    last_ts = float(wst.get("last_data_sync") or 0)
    now_ts = time.time()
    if (now_ts - last_ts) < 86400:
        return
    try:
        urllib.request.urlopen(
            urllib.request.Request(
                f"http://127.0.0.1:{_ACTIVE_PORT}/api/update/start",
                data=json.dumps({"mode": "1", "satChoice": "2", "lang": "de" if is_de else "en", "force": False}).encode("utf-8"),
                headers={"Content-Type": "application/json"},
                method="POST",
            ),
            timeout=3,
        )
        wst["last_data_sync"] = now_ts
        os.makedirs(os.path.dirname(WIN_STATE_FILE), exist_ok=True)
        with open(WIN_STATE_FILE, "w", encoding="utf-8") as f:
            json.dump(wst, f, indent=2)
    except Exception:
        pass

def boot_existing():
    is_de = _get_saved_lang_is_de()
    if "--test-github-update" in sys.argv:
        if _WIN_REF:
            _WIN_REF.evaluate_js(f"showGhUpdatePrompt('2026.12.26-1800', '2026.12.27-1430', {'true' if is_de else 'false'})")
        return

    ui_status("Prüfe auf Programm-Updates..." if is_de else "Checking for app updates...", 25)
    upd_script = os.path.join(APP_DIR, "self_update.py")
    if os.path.exists(upd_script):
        try:
            py_cli = os.path.join(os.path.dirname(sys.executable), "python.exe")
            if not os.path.exists(py_cli):
                py_cli = sys.executable
            res = subprocess.run([py_cli, upd_script, "--check-only"], cwd=APP_DIR, capture_output=True, text=True, timeout=8, creationflags=0x08000000, check=False)
            for line in (res.stdout or "").splitlines():
                if line.startswith("UPDATE_AVAILABLE|"):
                    _, l_ver, r_ver = (line.split("|") + ["", ""])[:3]
                    if _WIN_REF:
                        _WIN_REF.evaluate_js(f"showGhUpdatePrompt({json.dumps(l_ver)}, {json.dumps(r_ver)}, {'true' if is_de else 'false'})")
                    return
        except Exception:
            pass
    launch_main_app(is_de)
    threading.Thread(target=_maybe_auto_sync_quests_bg, args=(is_de,), daemon=True).start()

def _finish_github_update(do_update):
    is_de = _get_saved_lang_is_de()
    if do_update and "--test-github-update" not in sys.argv:
        upd_script = os.path.join(APP_DIR, "self_update.py")
        py_cli = os.path.join(os.path.dirname(sys.executable), "python.exe")
        if not os.path.exists(py_cli):
            py_cli = sys.executable
        ui_status("Lade Update von GitHub..." if is_de else "Downloading update from GitHub...", 45)
        proc = subprocess.Popen([py_cli, "-u", upd_script, "--auto-yes"], cwd=APP_DIR, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, encoding="utf-8", errors="replace", creationflags=0x08000000)
        for line in proc.stdout:
            if line.strip():
                ui_log(line.strip())
        proc.wait()
    elif do_update and "--test-github-update" in sys.argv:
        ui_log("[TEST-MODUS] Simuliere GitHub-Download & Entpacken...")
        time.sleep(1.5)
        ui_log("[OK] Simulation abgeschlossen (keine Dateien ueberschrieben).")
        time.sleep(0.8)
    launch_main_app(is_de)
    threading.Thread(target=_maybe_auto_sync_quests_bg, args=(is_de,), daemon=True).start()

class JsBridge:
    def run_first_setup(self, lang, sat_choice, make_shortcut):
        if "--test-first-run" in sys.argv:
            def _sim_first():
                ui_log(f"[TEST-MODUS] Gewaehlte Sprache: {lang} | Satelliten-Stufen: {sat_choice} | Desktop-Icon: {make_shortcut}")
                ui_status("Simuliere Erst-Download (keine echten Daten ueberschrieben)...", 55)
                time.sleep(1.8)
                launch_main_app(lang == "de")
            threading.Thread(target=_sim_first, daemon=True).start()
            return
        threading.Thread(target=do_setup_and_launch, args=(lang, sat_choice, bool(make_shortcut)), daemon=True).start()

    def confirm_github_update(self, do_update):
        threading.Thread(target=_finish_github_update, args=(bool(do_update),), daemon=True).start()

    def trigger_in_app_update(self, mode="1", sat_choice="2", lang="en"):
        if _WIN_REF:
            _WIN_REF.load_html(LOADER_HTML)
        threading.Thread(target=do_in_app_update, args=(str(mode), str(sat_choice), str(lang)), daemon=True).start()

WIN_STATE_FILE = os.path.join(ROOT_DIR, "Backups", "window_state.json")

def load_win_state():
    if os.path.exists(WIN_STATE_FILE):
        try:
            d = json.load(open(WIN_STATE_FILE, encoding="utf-8"))
            if isinstance(d, dict):
                return d
        except Exception:
            pass
    return {"x": None, "y": None, "width": 1440, "height": 900, "maximized": False}

def save_win_state(hwnd):
    if not hwnd:
        return
    try:
        class RECT(ctypes.Structure):
            _fields_ = [("left", ctypes.c_long), ("top", ctypes.c_long), ("right", ctypes.c_long), ("bottom", ctypes.c_long)]
        class WINDOWPLACEMENT(ctypes.Structure):
            _fields_ = [
                ("length", ctypes.c_uint), ("flags", ctypes.c_uint), ("showCmd", ctypes.c_uint),
                ("ptMinPosition", ctypes.c_long * 2), ("ptMaxPosition", ctypes.c_long * 2),
                ("rcNormalPosition", RECT),
            ]
        wp = WINDOWPLACEMENT()
        wp.length = ctypes.sizeof(WINDOWPLACEMENT)
        if ctypes.windll.user32.GetWindowPlacement(hwnd, ctypes.byref(wp)):
            is_max = (wp.showCmd == 3)
            r = wp.rcNormalPosition
            w = max(960, int(r.right - r.left))
            h = max(640, int(r.bottom - r.top))
            os.makedirs(os.path.dirname(WIN_STATE_FILE), exist_ok=True)
            with open(WIN_STATE_FILE, "w", encoding="utf-8") as f:
                json.dump({"x": int(r.left), "y": int(r.top), "width": w, "height": h, "maximized": is_max}, f, indent=2)
    except Exception:
        pass

def main():
    global _WIN_REF
    needs_setup = (not os.path.exists(MASTER_PVE)) or ("--test-first-run" in sys.argv)
    wst = load_win_state()
    win_kwargs = {
        "html": LOADER_HTML,
        "width": int(wst.get("width") or 1440),
        "height": int(wst.get("height") or 900),
        "min_size": (960, 640),
        "background_color": "#070709",
        "js_api": JsBridge(),
    }
    if wst.get("x") is not None and wst.get("y") is not None:
        win_kwargs["x"] = int(wst["x"])
        win_kwargs["y"] = int(wst["y"])

    _WIN_REF = webview.create_window("TarkovNav", **win_kwargs)
    _hwnd_holder = {"hwnd": 0}

    def on_loaded():
        if not needs_setup and "127.0.0.1" not in (_WIN_REF.get_current_url() or ""):
            threading.Thread(target=boot_existing, daemon=True).start()

    def on_closing():
        save_win_state(_hwnd_holder["hwnd"])

    def _apply_win_icon_and_placement():
        for _ in range(30):
            hwnd = ctypes.windll.user32.FindWindowW(None, "TarkovNav")
            if hwnd:
                _hwnd_holder["hwnd"] = hwnd
                if os.path.exists(ICO_PATH):
                    hicon_big = ctypes.windll.user32.LoadImageW(0, ICO_PATH, 1, 64, 64, 0x0010)
                    hicon_sm = ctypes.windll.user32.LoadImageW(0, ICO_PATH, 1, 32, 32, 0x0010)
                    if hicon_big:
                        ctypes.windll.user32.SendMessageW(hwnd, 0x0080, 1, hicon_big)
                    if hicon_sm:
                        ctypes.windll.user32.SendMessageW(hwnd, 0x0080, 0, hicon_sm)
                if wst.get("maximized"):
                    ctypes.windll.user32.ShowWindow(hwnd, 3)
                break
            time.sleep(0.15)

    threading.Thread(target=_apply_win_icon_and_placement, daemon=True).start()
    _WIN_REF.events.loaded += on_loaded
    _WIN_REF.events.closing += on_closing
    try:
        webview.start(icon=ICO_PATH if os.path.exists(ICO_PATH) else None)
    finally:
        save_win_state(_hwnd_holder["hwnd"])
        if _SRV_PROC and _SRV_PROC.poll() is None:
            try:
                _SRV_PROC.terminate()
                _SRV_PROC.wait(timeout=3)
            except Exception:
                _SRV_PROC.kill()

if __name__ == "__main__":
    main()