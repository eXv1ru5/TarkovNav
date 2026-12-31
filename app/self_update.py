import io
import json
import os
import shutil
import subprocess
import sys
import time
import urllib.request
import zipfile

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
ROOT_DIR = os.path.dirname(BASE_DIR) if os.path.basename(BASE_DIR).lower() == "app" else BASE_DIR
APP_DIR = os.path.join(ROOT_DIR, "app")
LOCAL_VER_FILE = os.path.join(APP_DIR, "version.json") if os.path.exists(os.path.join(APP_DIR, "version.json")) else os.path.join(BASE_DIR, "version.json")

RAW_VER_URL = "https://" + "raw.githubusercontent." + "com/eXv1ru5/TarkovNav/main/app/version.json"
ZIP_URL = "https://" + "github." + "com/eXv1ru5/TarkovNav/archive/refs/heads/main.zip"

ALLOWED_EXTS = (".py", ".pyw", ".vbs", ".ico", ".html", ".js", ".css", ".json", ".md", ".txt")
ALLOWED_NAMES = ("LICENSE", ".gitignore", "version.json", "manifest.json")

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
    print("[*] Downloading latest TarkovNav files from GitHub...")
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

            check_rel = rel_path[4:] if rel_path.startswith("app" + os.sep) else rel_path
            if check_rel.startswith(("Tarkov_Map_Daten", "Tarkov_Quest_Bilder", "Logs", "Backups", ".git")):
                continue
            if not (fname.lower().endswith(ALLOWED_EXTS) or fname in ALLOWED_NAMES):
                continue

            dst = os.path.join(ROOT_DIR, rel_path) if (rel_path.startswith("app" + os.sep) or os.path.basename(rel_path) in ("TarkovNav.vbs", "README.md", "README.de.md", "LICENSE")) else os.path.join(APP_DIR, rel_path)
            os.makedirs(os.path.dirname(dst), exist_ok=True)
            with open(dst, "wb") as f:
                f.write(zf.read(member))
            updated += 1

    migrate_legacy_layout()
    print(f"[OK] Update completed successfully ({updated} files updated)!\n")
    master_pve = os.path.join(BASE_DIR, "Tarkov_Map_Daten", "tarkov_master_maps_pve.json")
    build_script = os.path.join(BASE_DIR, "build_master.py")
    if os.path.exists(master_pve) and os.path.exists(build_script):
        print("[*] Rebuilding local Master JSON with updated rules...")
        try:
            subprocess.run([sys.executable, build_script], cwd=BASE_DIR, check=False)
            print("[OK] Master JSON successfully updated!\n")
        except Exception as exc:
            print(f"[!] Automatic rebuild skipped: {exc}\n")

def migrate_legacy_layout():
    if not os.path.isdir(APP_DIR) or os.path.normcase(ROOT_DIR) == os.path.normcase(APP_DIR):
        return
    # 1. Alte Daten-Ordner & lokale Config aus ROOT_DIR nach app/ retten (ohne vorhandene Daten zu ueberschreiben)
    for folder_name in ("Tarkov_Map_Daten", "Tarkov_Quest_Bilder"):
        old_dir = os.path.join(ROOT_DIR, folder_name)
        new_dir = os.path.join(APP_DIR, folder_name)
        if os.path.isdir(old_dir):
            os.makedirs(new_dir, exist_ok=True)
            for cur_root, _, files in os.walk(old_dir):
                rel_sub = os.path.relpath(cur_root, old_dir)
                tgt_sub = os.path.join(new_dir, rel_sub) if rel_sub != "." else new_dir
                os.makedirs(tgt_sub, exist_ok=True)
                for fn in files:
                    src_f = os.path.join(cur_root, fn)
                    dst_f = os.path.join(tgt_sub, fn)
                    if not os.path.exists(dst_f):
                        shutil.move(src_f, dst_f)
            shutil.rmtree(old_dir, ignore_errors=True)

    old_cfg = os.path.join(ROOT_DIR, ".live_sync_config.json")
    new_cfg = os.path.join(APP_DIR, ".live_sync_config.json")
    if os.path.exists(old_cfg):
        if not os.path.exists(new_cfg):
            shutil.move(old_cfg, new_cfg)
        else:
            os.remove(old_cfg)

    # 2. Veraltete v1.2.1-Dateien im Hauptordner sauber entfernen (Backups/ & Logs/ bleiben im ROOT_DIR)
    legacy_root_files = (
        "StartTarkovNav.bat", "index.html", "style.css", "app.js", "quest_dossier.js",
        "nav_logger.py", "tarkov_server.py", "update_all_data.py", "build_master.py",
        "build_sat_maps.py", "link_bp_images.py", "sync_bp_descriptions.py",
        "self_update.py", "requirements.txt", "version.json", "tarkovnav.ico"
    )
    for fn in legacy_root_files:
        old_f = os.path.join(ROOT_DIR, fn)
        if os.path.isfile(old_f):
            try:
                os.remove(old_f)
            except Exception:
                pass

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

    if "--check-only" in sys.argv:
        print(f"UPDATE_AVAILABLE|{local_ver}|{remote_ver}")
        return 10

    if "--auto-yes" in sys.argv:
        try:
            apply_zip_update()
            return 2
        except Exception as exc:
            print(f"[!] Update failed: {exc}\n")
            return 1

    print(f"\n{RED}=============================================================={RESET}")
    print(f"{RED}  New TarkovNav version available! ({remote_ver}){RESET}")
    if local_ver:
        print(f"{RED}  Installed version: {local_ver}{RESET}")
    print(f"{RED}=============================================================={RESET}")
    ans = input(f"{RED}  Update now? (Y/N): {RESET}").strip().lower()
    if ans in ("j", "y", "ja", "yes"):
        try:
            apply_zip_update()
            return 2
        except Exception as exc:
            print(f"[!] Update failed: {exc}\n")
    else:
        print("  [*] Update skipped.\n")
    return 0

if __name__ == "__main__":
    sys.exit(main())