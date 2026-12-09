import io
import json
import os
import subprocess
import sys
import time
import urllib.request
import zipfile

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
LOCAL_VER_FILE = os.path.join(BASE_DIR, "version.json")

RAW_VER_URL = "https://" + "raw.githubusercontent." + "com/eXv1ru5/TarkovNav/main/version.json"
ZIP_URL = "https://" + "github." + "com/eXv1ru5/TarkovNav/archive/refs/heads/main.zip"

ALLOWED_EXTS = (".py", ".html", ".js", ".css", ".bat", ".md", ".txt")
ALLOWED_NAMES = ("LICENSE", ".gitignore", "version.json")

def get_local_version():
    if not os.path.exists(LOCAL_VER_FILE):
        return ""
    try:
        data = json.load(open(LOCAL_VER_FILE, encoding="utf-8"))
        return str(data.get("version", "")).strip()
    except Exception:
        return ""

def get_remote_version():
    try:
        url = f"{RAW_VER_URL}?t={int(time.time())}"
        req = urllib.request.Request(url, headers={"User-Agent": "TarkovNav-Updater", "Cache-Control": "no-cache"})
        with urllib.request.urlopen(req, timeout=3.0) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            return str(data.get("version", "")).strip()
    except Exception:
        return ""

def apply_zip_update():
    print("[*] Lade aktuelle TarkovNav-Dateien von GitHub herunter...")
    req = urllib.request.Request(ZIP_URL, headers={"User-Agent": "TarkovNav-Updater"})
    with urllib.request.urlopen(req, timeout=20.0) as resp:
        raw_bytes = resp.read()

    updated = 0
    with zipfile.ZipFile(io.BytesIO(raw_bytes)) as zf:
        for member in zf.infolist():
            if member.is_dir():
                continue
            parts = member.filename.split("/", 1)
            if len(parts) < 2 or not parts[1]:
                continue
            rel_path = parts[1].replace("/", os.sep)
            fname = os.path.basename(rel_path)

            if rel_path.startswith(("Tarkov_Map_Daten", "Tarkov_Quest_Bilder", "Logs", "Backups", ".git")):
                continue
            if not (fname.lower().endswith(ALLOWED_EXTS) or fname in ALLOWED_NAMES):
                continue

            dst = os.path.join(BASE_DIR, rel_path)
            os.makedirs(os.path.dirname(dst), exist_ok=True)
            with open(dst, "wb") as f:
                f.write(zf.read(member))
            updated += 1

    print(f"[OK] Update erfolgreich abgeschlossen ({updated} Dateien aktualisiert)!\n")
    master_pve = os.path.join(BASE_DIR, "Tarkov_Map_Daten", "tarkov_master_maps_pve.json")
    build_script = os.path.join(BASE_DIR, "build_master.py")
    if os.path.exists(master_pve) and os.path.exists(build_script):
        print("[*] Baue lokale Master-JSON mit den neuen Update-Regeln neu...")
        try:
            subprocess.run([sys.executable, build_script], cwd=BASE_DIR, check=False)
            print("[OK] Master-JSON erfolgreich aktualisiert!\n")
        except Exception as exc:
            print(f"[!] Automatischer Rebuild uebersprungen: {exc}\n")

def main():
    os.system("")
    RED = "\033[1;91m"
    RESET = "\033[0m"

    remote_ver = get_remote_version()
    if not remote_ver:
        return 0
    local_ver = get_local_version()
    if local_ver >= remote_ver:
        return 0

    print(f"\n{RED}=============================================================={RESET}")
    print(f"{RED}  Neue TarkovNav-Version verfuegbar! ({remote_ver}){RESET}")
    if local_ver:
        print(f"{RED}  Installierte Version: {local_ver}{RESET}")
    print(f"{RED}=============================================================={RESET}")
    ans = input(f"{RED}  Jetzt aktualisieren? (J/N): {RESET}").strip().lower()
    if ans in ("j", "y", "ja", "yes"):
        try:
            apply_zip_update()
            return 2
        except Exception as exc:
            print(f"[!] Update fehlgeschlagen: {exc}\n")
    else:
        print("  [*] Update uebersprungen.\n")
    return 0

if __name__ == "__main__":
    sys.exit(main())