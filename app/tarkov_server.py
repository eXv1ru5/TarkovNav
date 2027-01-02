import atexit
import os
import re
import glob
import json
import math
import time
import string
import winreg
import socket
import subprocess
import sys
from datetime import datetime
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from nav_logger import get_logger, log_system_header
log = get_logger("server")
log_system_header(log)

PORT = int(os.environ.get("TARKOVNAV_PORT") or 47820)
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
ROOT_DIR = os.path.dirname(BASE_DIR) if os.path.basename(BASE_DIR).lower() == "app" else BASE_DIR
DATA_FILE = os.path.join(BASE_DIR, "Tarkov_Map_Daten", "tarkov_master_maps_pve.json")
CONFIG_FILE = os.path.join(BASE_DIR, ".live_sync_config.json")
BACKUP_DIR = os.path.join(ROOT_DIR, "Backups")
LOGS_OUT_DIR = os.path.join(ROOT_DIR, "Logs")
LIVE_LOG_FILE = os.path.join(LOGS_OUT_DIR, "tarkovnav_live.log")
_LAST_LOGGED_STATE = {}

def write_live_log(msg):
    os.makedirs(LOGS_OUT_DIR, exist_ok=True)
    line = f"[{datetime.now().strftime('%Y-%m-%d %H:%M:%S')}] {msg}"
    print(line)
    try:
        with open(LIVE_LOG_FILE, "a", encoding="utf-8") as f:
            f.write(line + "\n")
        log.info(msg)
    except Exception:
        pass

MAP_CODE_TO_KEY = {
    "factory4_day": "factory",
    "factory4_night": "factory",
    "factory": "factory",
    "bigmap": "customs",
    "woods": "woods",
    "shoreline": "shoreline",
    "interchange": "interchange",
    "rezervbase": "reserve",
    "rezerv_base": "reserve",
    "lighthouse": "lighthouse",
    "tarkovstreets": "streets-of-tarkov",
    "streets": "streets-of-tarkov",
    "sandbox": "ground-zero",
    "sandbox_high": "ground-zero",
    "groundzero": "ground-zero",
    "laboratory": "the-lab",
    "labyrinth": "the-labyrinth",
    "terminal": "terminal",
    "icebreaker": "icebreaker",
    "end_of_line": "end-of-the-line",
    "endoftheline": "end-of-the-line"
}

def load_sync_config():
    if os.path.exists(CONFIG_FILE):
        try:
            return json.load(open(CONFIG_FILE, encoding="utf-8"))
        except Exception:
            pass
    return {}

def save_sync_config(cfg):
    with open(CONFIG_FILE, "w", encoding="utf-8") as f:
        json.dump(cfg, f, ensure_ascii=False, indent=2)
def detect_eft_screenshots_dir():
    cfg = load_sync_config()
    custom = (cfg.get("screenshotsDir") or "").strip()
    if custom and os.path.isdir(custom):
        if "_Test_Sandbox" in custom:
            logs_sb = custom.replace("Screenshots", "Logs")
            if os.path.isdir(logs_sb) and os.listdir(logs_sb):
                return custom
        else:
            return custom
    cands = []
    for reg_sub in (
        r"Software\Microsoft\Windows\CurrentVersion\Explorer\User Shell Folders",
        r"Software\Microsoft\Windows\CurrentVersion\Explorer\Shell Folders",
    ):
        try:
            with winreg.OpenKey(winreg.HKEY_CURRENT_USER, reg_sub) as k:
                docs, _ = winreg.QueryValueEx(k, "Personal")
                if docs:
                    docs = os.path.expandvars(docs)
                    cands.append(os.path.join(docs, "Escape from Tarkov", "Screenshots"))
        except Exception:
            pass
    up = os.path.expanduser("~")
    cands.extend([
        os.path.join(up, "Documents", "Escape from Tarkov", "Screenshots"),
        os.path.join(up, "Dokumente", "Escape from Tarkov", "Screenshots"),
        os.path.join(up, "OneDrive", "Documents", "Escape from Tarkov", "Screenshots"),
        os.path.join(up, "OneDrive", "Dokumente", "Escape from Tarkov", "Screenshots"),
    ])
    for drive in string.ascii_uppercase:
        cands.append(f"{drive}:\\Documents\\Escape from Tarkov\\Screenshots")
        cands.append(f"{drive}:\\Dokumente\\Escape from Tarkov\\Screenshots")
    for c in cands:
        if os.path.isdir(c):
            return c
    return ""

def detect_eft_logs_dir():
    cfg = load_sync_config()
    custom = (cfg.get("logsDir") or "").strip()
    if custom and os.path.isdir(custom):
        if "_Test_Sandbox" in custom:
            subs = [os.path.join(custom, d) for d in os.listdir(custom) if os.path.isdir(os.path.join(custom, d))]
            if subs:
                return custom, True
        else:
            return custom, True

    reg_paths = [
        (winreg.HKEY_LOCAL_MACHINE, r"SOFTWARE\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall\EscapeFromTarkov"),
        (winreg.HKEY_LOCAL_MACHINE, r"SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall\EscapeFromTarkov"),
        (winreg.HKEY_CURRENT_USER, r"SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall\EscapeFromTarkov"),
    ]
    for hive, subkey in reg_paths:
        try:
            with winreg.OpenKey(hive, subkey) as k:
                inst, _ = winreg.QueryValueEx(k, "InstallLocation")
                if inst:
                    cand = os.path.join(inst, "Logs")
                    if os.path.isdir(cand):
                        return cand, False
        except Exception:
            pass

    for drive in string.ascii_uppercase:
        root = f"{drive}:\\"
        if not os.path.isdir(root):
            continue
        for rel in (
            r"Battlestate Games\Escape from Tarkov\Logs",
            r"Battlestate Games\EFT\Logs",
            r"Games\Escape from Tarkov\Logs",
            r"Games\Battlestate Games\Escape from Tarkov\Logs",
            r"Program Files (x86)\Steam\steamapps\common\Escape from Tarkov\Logs",
            r"Program Files\Steam\steamapps\common\Escape from Tarkov\Logs",
            r"Steam\steamapps\common\Escape from Tarkov\Logs",
            r"SteamLibrary\steamapps\common\Escape from Tarkov\Logs",
            r"Escape from Tarkov\Logs",
            r"EFT\Logs"
        ):
            cand = os.path.join(root, rel)
            if os.path.isdir(cand):
                return cand, False
    return "", False
_GPS_CALIBRATION = {}

def _fit_affine_2d(pts):
    if len(pts) < 3:
        return None
    s_xx = sum(p[0]*p[0] for p in pts)
    s_xz = sum(p[0]*p[1] for p in pts)
    s_x  = sum(p[0] for p in pts)
    s_zz = sum(p[1]*p[1] for p in pts)
    s_z  = sum(p[1] for p in pts)
    n    = float(len(pts))
    M = [[s_xx, s_xz, s_x], [s_xz, s_zz, s_z], [s_x, s_z, n]]
    def solve(rhs):
        A = [row[:] + [rhs[i]] for i, row in enumerate(M)]
        for col in range(3):
            piv = max(range(col, 3), key=lambda r: abs(A[r][col]))
            A[col], A[piv] = A[piv], A[col]
            if abs(A[col][col]) < 1e-9:
                return None
            for r in range(col + 1, 3):
                f = A[r][col] / A[col][col]
                for c in range(col, 4):
                    A[r][c] -= f * A[col][c]
        x = [0.0, 0.0, 0.0]
        for i in range(2, -1, -1):
            x[i] = (A[i][3] - sum(A[i][j]*x[j] for j in range(i + 1, 3))) / A[i][i]
        return x
    cx = solve([sum(p[0]*p[2] for p in pts), sum(p[1]*p[2] for p in pts), sum(p[2] for p in pts)])
    cy = solve([sum(p[0]*p[3] for p in pts), sum(p[1]*p[3] for p in pts), sum(p[3] for p in pts)])
    return (cx, cy) if (cx and cy) else None

CALIB_FILE = os.path.join(BASE_DIR, "Tarkov_Map_Daten", "tarkov_dev_maps_calib.json")

def _tarkov_dev_project(x, z, cfg, viewbox_str, is_sat=False):
    rot = float(cfg.get("coordinateRotation") or 0)
    rad = math.radians(rot)
    rx = x * math.cos(rad) - z * math.sin(rad)
    rz = x * math.sin(rad) + z * math.cos(rad)

    tr = cfg.get("transform") or [1.0, 0.0, 1.0, 0.0]
    lx = rx * tr[0] + tr[1]
    ly = rz * (-tr[2]) + tr[3]

    if is_sat:
        return lx, ly

    if rot == 270:
        return lx, ly
    if cfg.get("key") == "icebreaker":
        return lx, ly

    b = cfg.get("svgBounds") or cfg.get("bounds")
    if not b or len(b) < 2:
        return None, None
    bx1, bz1 = float(b[0][0]), float(b[0][1])
    bx2, bz2 = float(b[1][0]), float(b[1][1])
    lbx1 = (bx1 * math.cos(rad) - bz1 * math.sin(rad)) * tr[0] + tr[1]
    lby1 = (bx1 * math.sin(rad) + bz1 * math.cos(rad)) * (-tr[2]) + tr[3]
    lbx2 = (bx2 * math.cos(rad) - bz2 * math.sin(rad)) * tr[0] + tr[1]
    lby2 = (bx2 * math.sin(rad) + bz2 * math.cos(rad)) * (-tr[2]) + tr[3]
    if abs(lbx2 - lbx1) < 1e-9 or abs(lby2 - lby1) < 1e-9:
        return None, None

    norm_x = (lx - lbx1) / (lbx2 - lbx1)
    norm_y = (ly - lby1) / (lby2 - lby1)
    if int(rot) == 90:
        norm_x = 1.0 - norm_x

    vb = [float(v) for v in re.split(r'[\s,]+', (viewbox_str or "0 0 1000 1000").strip()) if v]
    vb_x = vb[0] if len(vb) > 0 else 0.0
    vb_y = vb[1] if len(vb) > 1 else 0.0
    vb_w = vb[2] if len(vb) > 2 else 1000.0
    vb_h = vb[3] if len(vb) > 3 else 1000.0

    bounds_w = abs(lbx2 - lbx1)
    bounds_h = abs(lby2 - lby1)
    if bounds_w > 0 and bounds_h > 0 and vb_w > 0 and vb_h > 0:
        scale_fit = min(bounds_w / vb_w, bounds_h / vb_h)
        drawn_w = vb_w * scale_fit
        drawn_h = vb_h * scale_fit
        pad_x = (bounds_w - drawn_w) * 0.5
        pad_y = (bounds_h - drawn_h) * 0.5
        px = vb_x + ((norm_x * bounds_w - pad_x) / drawn_w) * vb_w
        py = vb_y + ((norm_y * bounds_h - pad_y) / drawn_h) * vb_h
    else:
        px = vb_x + norm_x * vb_w
        py = vb_y + norm_y * vb_h
    return px, py

def init_gps_calibration():
    if not os.path.exists(DATA_FILE):
        return
    try:
        maps = json.load(open(DATA_FILE, encoding="utf-8"))
        calib_raw = json.load(open(CALIB_FILE, encoding="utf-8")) if os.path.exists(CALIB_FILE) else []
        calib_by_norm = {}
        for entry in calib_raw:
            nn = entry.get("normalizedName")
            if not nn:
                continue
            inter = next((m for m in (entry.get("maps") or []) if m.get("projection") == "interactive"), None)
            if inter:
                calib_by_norm[nn] = inter

        for mkey, mobj in maps.items():
            if mkey in ("no-map", "story-chapters") or not isinstance(mobj, dict):
                continue
            pts_abs, pts_sat, floor_ys = [], [], {}
            for b in mobj.get("bosses") or []:
                locs = b.get("spawnLocations") or []
                res_locs = b.get("resolvedLocations") or []
                by_key = {(rl.get("spawnKey") or rl.get("name") or "").lower(): rl for rl in res_locs}
                for sl in locs:
                    sk = (sl.get("spawnKey") or sl.get("name") or "").lower()
                    rl = by_key.get(sk)
                    pos_list = sl.get("positions") or []
                    if not rl or not pos_list:
                        continue
                    avg_x = sum(p.get("x", 0) for p in pos_list) / len(pos_list)
                    avg_y = sum(p.get("y", 0) for p in pos_list) / len(pos_list)
                    avg_z = sum(p.get("z", 0) for p in pos_list) / len(pos_list)
                    if rl.get("px") is not None and rl.get("py") is not None:
                        pts_abs.append((avg_x, avg_z, float(rl["px"]), float(rl["py"])))
                    if rl.get("sat_px") is not None and rl.get("sat_py") is not None:
                        pts_sat.append((avg_x, avg_z, float(rl["sat_px"]), float(rl["sat_py"])))
                    fl = rl.get("floor") or ""
                    if fl:
                        floor_ys.setdefault(fl, []).append(avg_y)
            for col_name in ("extracts", "spawns", "questObjectives"):
                for item in mobj.get(col_name) or []:
                    pos = item.get("position") or (item.get("positions")[0] if item.get("positions") else None)
                    if not isinstance(pos, dict) or pos.get("x") is None or pos.get("z") is None:
                        continue
                    ix, iy, iz = float(pos["x"]), float(pos.get("y", 0)), float(pos["z"])
                    if item.get("px") is not None and item.get("py") is not None:
                        pts_abs.append((ix, iz, float(item["px"]), float(item["py"])))
                    if item.get("sat_px") is not None and item.get("sat_py") is not None:
                        pts_sat.append((ix, iz, float(item["sat_px"]), float(item["sat_py"])))
                    fl = item.get("floor") or ""
                    if fl:
                        floor_ys.setdefault(fl, []).append(iy)
            aff_abs = _fit_affine_2d(pts_abs)
            aff_sat = _fit_affine_2d(pts_sat)
            floor_avg = {fl: sum(ys)/len(ys) for fl, ys in floor_ys.items() if ys}
            dev_cfg = calib_by_norm.get(mkey)
            if aff_abs or aff_sat or dev_cfg:
                _GPS_CALIBRATION[mkey] = {
                    "abs": aff_abs,
                    "sat": aff_sat,
                    "floors": floor_avg,
                    "devCfg": dev_cfg,
                    "viewBox": mobj.get("viewBox") or "0 0 1000 1000",
                    "satViewBox": mobj.get("satViewBox") or "0 0 1000 1000",
                }
    except Exception as e:
        write_live_log(f"GPS calibration warning: {e}")

SCREENSHOT_GPS_RE = re.compile(
    r'_(-?\d+(?:\.\d+)?)[,\s]+(-?\d+(?:\.\d+)?)[,\s]+(-?\d+(?:\.\d+)?)_'
    r'(-?\d+(?:\.\d+)?)[,\s]+(-?\d+(?:\.\d+)?)[,\s]+(-?\d+(?:\.\d+)?)[,\s]+(-?\d+(?:\.\d+)?)_'
)

def scan_latest_screenshot(map_key, delete_after=False):
    sdir = detect_eft_screenshots_dir()
    if not sdir:
        return None
    latest = None
    latest_mtime = -1.0
    try:
        with os.scandir(sdir) as it:
            for entry in it:
                if entry.is_file() and entry.name.lower().endswith((".png", ".jpg")):
                    mt = entry.stat().st_mtime
                    if mt > latest_mtime:
                        latest_mtime = mt
                        latest = entry.path
    except Exception:
        return None
    if not latest or (time.time() - latest_mtime) > 3600:
        return None
    bname = os.path.basename(latest)
    m = SCREENSHOT_GPS_RE.search(bname)
    if not m:
        return None
    x, y, z = float(m.group(1)), float(m.group(2)), float(m.group(3))
    qx, qy, qz, qw = float(m.group(4)), float(m.group(5)), float(m.group(6)), float(m.group(7))
    fx = 2.0 * (qx * qz + qw * qy)
    fz = 1.0 - 2.0 * (qx * qx + qy * qy)

    cal = _GPS_CALIBRATION.get(map_key)
    if not cal:
        return None

    def project(aff, vb_str, is_sat=False):
        if aff:
            cx, cy = aff
            px = cx[0]*x + cx[1]*z + cx[2]
            py = cy[0]*x + cy[1]*z + cy[2]
            dpx = cx[0]*fx + cx[1]*fz
            dpy = cy[0]*fx + cy[1]*fz
            ang = math.degrees(math.atan2(dpy, dpx)) + 90.0
            return round(px, 2), round(py, 2), round(ang, 1)
        dev_cfg = cal.get("devCfg")
        if dev_cfg and vb_str:
            px, py = _tarkov_dev_project(x, z, dev_cfg, vb_str, is_sat=is_sat)
            px2, py2 = _tarkov_dev_project(x + fx, z + fz, dev_cfg, vb_str, is_sat=is_sat)
            if px is not None and py is not None and px2 is not None and py2 is not None:
                ang = math.degrees(math.atan2(py2 - py, px2 - px)) + 90.0
                return round(px, 2), round(py, 2), round(ang, 1)
        return None, None, None

    px, py, ang_abs = project(cal.get("abs"), cal.get("viewBox"), is_sat=False)
    sat_px, sat_py, ang_sat = project(cal.get("sat"), cal.get("satViewBox"), is_sat=True)
    best_floor = None
    dev_cfg = cal.get("devCfg")
    if dev_cfg:
        if map_key == "the-lab":
            best_floor = "Technical_Level" if y < -0.5 else ("First_Level" if y < 4.0 else "Second_Level")
        else:
            best_floor = dev_cfg.get("svgLayer") or "Ground_Level"
            for layer in dev_cfg.get("layers") or []:
                lname = (layer.get("svgLayer") or layer.get("name") or "").replace(" ", "_")
                if not lname:
                    continue
                for ext in layer.get("extents") or []:
                    hr = ext.get("height")
                    if isinstance(hr, (list, tuple)) and len(hr) == 2 and float(hr[0]) <= y <= float(hr[1]):
                        blist = ext.get("bounds") or []
                        if not blist:
                            best_floor = lname
                            break
                        for bbox in blist:
                            if isinstance(bbox, (list, tuple)) and len(bbox) >= 2:
                                bx1, bz1 = float(bbox[0][0]), float(bbox[0][1])
                                bx2, bz2 = float(bbox[1][0]), float(bbox[1][1])
                                if min(bx1, bx2) <= x <= max(bx1, bx2) and min(bz1, bz2) <= z <= max(bz1, bz2):
                                    best_floor = lname
                                    break
    elif cal.get("floors"):
        best_floor = min(cal["floors"].items(), key=lambda kv: abs(kv[1] - y))[0]

    ts_val = latest_mtime
    if delete_after:
        try:
            os.remove(latest)
        except Exception:
            pass

    return {
        "id": bname, "ts": ts_val,
        "mapKey": map_key, "x": x, "y": y, "z": z,
        "px": px, "py": py, "sat_px": sat_px, "sat_py": sat_py,
        "angleAbs": ang_abs, "angleSat": ang_sat, "floor": best_floor
    }
TEMPLATE_QUEST_RE = re.compile(r'"templateId"\s*:\s*"([0-9a-f]{24})\s+(description|successMessageText|failMessageText)', re.I)
RAID_LOC_RE = re.compile(r'"location"\s*:\s*"([A-Za-z0-9_]+)"', re.I)
RAID_SIDE_RE = re.compile(r'"side"\s*:\s*"(Savage|Pmc)"', re.I)
WEATHER_CLOUD_RE = re.compile(r'"cloudinessType"\s*:\s*"([^"]+)"', re.I)
WEATHER_RAIN_RE = re.compile(r'"rainType"\s*:\s*"([^"]+)"', re.I)
WEATHER_FOG_RE = re.compile(r'"fogType"\s*:\s*"([^"]+)"', re.I)
TIME_VAR_RE = re.compile(r'"timeVariant"\s*:\s*"([^"]+)"', re.I)
NICK_LVL_RE = re.compile(r'"Nickname"\s*:\s*"([^"]+)".*?"Level"\s*:\s*(\d+)', re.S)
BPLACER_ADD_RE = re.compile(r'BPLACER\.?(?:</b>)?\s*Entered add:\s*([A-Za-z0-9_-]+)', re.I)
TS_LINE_RE = re.compile(r'^(\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}:\d{2})')
PROF_ACC_RE = re.compile(r'ProfileId:([0-9a-f]{24})\s+AccountId:(\d+)', re.I)
SCENE_BUNDLE_RE = re.compile(r'scene preset path:maps/([a-z0-9_]+)_preset\.bundle', re.I)
GAME_MODE_RE = re.compile(r'(?:"(?:gameMode|sessionMode)"\s*:\s*"|session\s*mode\s*[:=]\s*)(pve|regular)', re.I)

STARTER_QUEST_IDS = {
    "5936d90786f7742b1420ba5b", "59674cd986f7744ab26e32f2", "596b43fb86f77457ca186186",
    "657315df034d76585f032e01", "657315e4a6af4ab4b50f3459", "657315ea034d76585f032e02",
}

def _set_raid_map(raid_info, mkey, ts_str=""):
    if not mkey:
        return
    prev_ts = raid_info.get("lastMapTs") or ""
    if not ts_str or not prev_ts or ts_str >= prev_ts:
        raid_info["lastMap"] = mkey
        if ts_str:
            raid_info["lastMapTs"] = ts_str

def parse_push_notifications(text, started_set, completed_set, raid_info, zones_set=None, my_aid="", my_pid=""):
    for m in TEMPLATE_QUEST_RE.finditer(text):
        qid, kind = m.group(1).lower(), m.group(2).lower()
        if kind == "description":
            completed_set.discard(qid)
            started_set.add(qid)
        elif kind == "successmessagetext":
            completed_set.add(qid)
        elif kind == "failmessagetext":
            started_set.discard(qid); completed_set.add(qid)

    for blk in re.split(r'(?=\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}:\d{2})', text):
        blow = blk.lower()
        ts_m = TS_LINE_RE.match(blk.strip())
        ts_str = ts_m.group(1) if ts_m else ""
        if '"type": "groupmatchraidsettings"' in blow:
            lm = RAID_LOC_RE.search(blk)
            if lm and MAP_CODE_TO_KEY.get(lm.group(1).lower()):
                _set_raid_map(raid_info, MAP_CODE_TO_KEY[lm.group(1).lower()], ts_str)
                raid_info["raidSeq"] += 1
            sm = RAID_SIDE_RE.search(blk)
            if sm:
                raid_info["lastFaction"] = "scav" if sm.group(1).lower() == "savage" else "pmc"
            cm, rm, fm, tm = WEATHER_CLOUD_RE.search(blk), WEATHER_RAIN_RE.search(blk), WEATHER_FOG_RE.search(blk), TIME_VAR_RE.search(blk)
            raid_info["weather"] = {"cloud": cm.group(1) if cm else "", "rain": rm.group(1) if rm else "", "fog": fm.group(1) if fm else "", "timeVariant": tm.group(1) if tm else ""}
        elif '"nickname"' in blow and '"level"' in blow:
            j_start = blk.find("{")
            if j_start != -1:
                try:
                    payload_obj, _ = json.JSONDecoder().raw_decode(blk, j_start)
                    stack = [payload_obj]
                    while stack:
                        cur = stack.pop()
                        if isinstance(cur, dict):
                            aid_val = str(cur.get("aid") or cur.get("accountId") or "").strip()
                            pid_val = str(cur.get("_id") or cur.get("profileId") or cur.get("ProfileId") or "").strip().lower()
                            if isinstance(cur.get("Info"), dict):
                                info_obj = cur["Info"]
                                nick = info_obj.get("Nickname")
                                lvl = info_obj.get("Level")
                                is_me = bool((my_pid and pid_val == my_pid.lower()) or (my_aid and aid_val == str(my_aid)))
                                if nick and lvl is not None and is_me:
                                    raid_info["playerName"] = str(nick)
                                    raid_info["playerLevel"] = int(lvl)
                                    break
                            for k_sub, v_sub in cur.items():
                                if k_sub != "Info" and isinstance(v_sub, (dict, list)):
                                    stack.append(v_sub)
                        elif isinstance(cur, list):
                            stack.extend(cur)
                except Exception:
                    pass
        elif '"type": "userconfirmed"' in blow:
            lm = RAID_LOC_RE.search(blk)
            if lm and MAP_CODE_TO_KEY.get(lm.group(1).lower()):
                _set_raid_map(raid_info, MAP_CODE_TO_KEY[lm.group(1).lower()], ts_str)
            raid_info["inRaid"], raid_info["raidStartTs"], raid_info["stateTs"] = True, ts_str, ts_str
        elif '"type": "usermatchover"' in blow or '"type": "groupmatchraidnotready"' in blow:
            raid_info["inRaid"], raid_info["raidStartTs"], raid_info["stateTs"] = False, "", ts_str

def parse_application_session(text, raid_info):
    for line in text.splitlines():
        low = line.lower()
        ts_m = TS_LINE_RE.match(line)
        ts_str = ts_m.group(1) if ts_m else ""
        gm = GAME_MODE_RE.search(line)
        if gm:
            raid_info["gameMode"] = "pve" if gm.group(1).lower() == "pve" else "pvp"
        if "scene preset path:maps/" in low:
            sm = SCENE_BUNDLE_RE.search(line)
            if sm and MAP_CODE_TO_KEY.get(sm.group(1).lower()):
                _set_raid_map(raid_info, MAP_CODE_TO_KEY[sm.group(1).lower()], ts_str)
                raid_info["raidSeq"] += 1
        elif "gamestarted:" in low or "locationloaded:" in low:
            prev_ts = raid_info.get("stateTs") or ""
            if not prev_ts or not ts_str or ts_str > prev_ts:
                raid_info["inRaid"] = True
                if ts_str:
                    raid_info["raidStartTs"] = ts_str
                    raid_info["stateTs"] = ts_str
        elif any(k in low for k in ("local game matching cancelled", "completeselectedprofile", "disposing beclient")):
            prev_ts = raid_info.get("stateTs") or ""
            if not prev_ts or not ts_str or ts_str >= prev_ts:
                raid_info["inRaid"], raid_info["raidStartTs"] = False, ""
                if ts_str:
                    raid_info["stateTs"] = ts_str

def parse_output_logs(text, zones_set, raid_info=None):
    saw_insurance = False
    for line in text.splitlines():
        low = line.lower()
        bm = BPLACER_ADD_RE.search(line)
        if bm:
            zones_set.add(bm.group(1).strip().lower())
        if raid_info is not None:
            gm = GAME_MODE_RE.search(line)
            if gm:
                raid_info["gameMode"] = "pve" if gm.group(1).lower() == "pve" else "pvp"
            if "showmatchmakersideselection" in low: saw_insurance = False
            elif "showinsurancescreen" in low: saw_insurance = True
            elif "showmatchmakeracceptscreen" in low:
                raid_info["lastFaction"] = "pmc" if saw_insurance else "scav"; saw_insurance = False
            elif "side = savage" in low and "wasn't found" not in low: raid_info["lastFaction"] = "scav"
            elif "side = pmc" in low and "wasn't found" not in low: raid_info["lastFaction"] = "pmc"
HISTORY_CACHE_FILE = os.path.join(BASE_DIR, ".log_history_cache.json")
_HISTORY_CACHE = {"loaded": False, "cacheKey": "", "completed": set(), "started": set(), "zones": set(), "scannedDirs": set(), "dirProfiles": {}, "playerName": "", "playerLevel": None}

def _load_disk_history_cache(cache_key):
    if _HISTORY_CACHE["loaded"] and _HISTORY_CACHE["cacheKey"] == cache_key:
        return
    _HISTORY_CACHE.update({"loaded": True, "cacheKey": cache_key, "completed": set(), "started": set(), "zones": set(), "scannedDirs": set(), "dirProfiles": {}, "playerName": "", "playerLevel": None})
    if os.path.exists(HISTORY_CACHE_FILE):
        try:
            raw = json.load(open(HISTORY_CACHE_FILE, "r", encoding="utf-8"))
            if raw.get("cacheKey") == cache_key:
                _HISTORY_CACHE["completed"] = set(raw.get("completed") or [])
                _HISTORY_CACHE["started"] = set(raw.get("started") or [])
                _HISTORY_CACHE["zones"] = set(raw.get("zones") or [])
                _HISTORY_CACHE["scannedDirs"] = set(raw.get("scannedDirs") or [])
                _HISTORY_CACHE["dirProfiles"] = dict(raw.get("dirProfiles") or {})
                _HISTORY_CACHE["playerName"] = raw.get("playerName") or ""
                _HISTORY_CACHE["playerLevel"] = raw.get("playerLevel")
        except Exception:
            pass

def _save_disk_history_cache():
    try:
        payload = {
            "cacheKey": _HISTORY_CACHE["cacheKey"],
            "completed": sorted(_HISTORY_CACHE["completed"]),
            "started": sorted(_HISTORY_CACHE["started"]),
            "zones": sorted(_HISTORY_CACHE["zones"]),
            "scannedDirs": sorted(_HISTORY_CACHE["scannedDirs"]),
            "dirProfiles": _HISTORY_CACHE["dirProfiles"],
            "playerName": _HISTORY_CACHE["playerName"],
            "playerLevel": _HISTORY_CACHE["playerLevel"],
        }
        with open(HISTORY_CACHE_FILE, "w", encoding="utf-8") as f:
            json.dump(payload, f, ensure_ascii=False)
    except Exception:
        pass

def get_session_profile_info(sdir):
    bname = os.path.basename(sdir)
    cached = _HISTORY_CACHE["dirProfiles"].get(bname)
    if cached and (cached[0] or cached[1]):
        return cached[0], cached[1]
    for af in glob.glob(os.path.join(sdir, "*application*.log")):
        try:
            with open(af, "r", encoding="utf-8", errors="ignore") as f:
                content = f.read()
            m = PROF_ACC_RE.search(content)
            if m:
                res = (m.group(1).lower(), m.group(2))
                _HISTORY_CACHE["dirProfiles"][bname] = [res[0], res[1]]
                return res
        except Exception:
            pass
    return "", ""

def scan_eft_logs(logs_dir, is_custom=False, write_debug=False, active_map_hint="", delete_screenshots=False):
    ss_dir = detect_eft_screenshots_dir()
    result = {
        "found": False, "logsDir": logs_dir, "isCustom": is_custom,
        "screenshotsDir": ss_dir, "screenshotsFound": bool(ss_dir),
        "started": [], "completed": [], "completedZones": [],
        "lastMap": None, "lastFaction": None, "raidSeq": 0, "gameMode": "",
        "inRaid": False, "raidStartTs": "", "weather": {},
        "playerName": "", "playerLevel": None, "gps": None
    }
    if not logs_dir or not os.path.isdir(logs_dir):
        return result

    result["found"] = True
    dir_entries = []
    try:
        with os.scandir(logs_dir) as it:
            for entry in it:
                if entry.is_dir() and entry.name.startswith("log_"):
                    dir_entries.append((entry.stat().st_mtime, entry.path))
    except Exception:
        pass
    dir_entries.sort(key=lambda x: x[0])
    all_dirs = [p for _, p in dir_entries]

    active_pid, active_aid = "", ""
    for sdir in reversed(all_dirs):
        pid, aid = get_session_profile_info(sdir)
        if pid: active_pid, active_aid = pid, aid; break

    cache_key = f"v2::{logs_dir}::{active_pid}"
    _load_disk_history_cache(cache_key)

    session_dirs = []
    for sdir in reversed(all_dirs):
        pid, _ = get_session_profile_info(sdir)
        if pid and active_pid and pid != active_pid: continue
        session_dirs.append(sdir)
    session_dirs.reverse()

    latest_dir = session_dirs[-1] if session_dirs else None
    cache_dirty = False
    for sdir in session_dirs[:-1]:
        bname = os.path.basename(sdir)
        if bname in _HISTORY_CACHE["scannedDirs"]: continue
        dummy = {"lastMap": None, "lastFaction": None, "raidSeq": 0, "inRaid": False, "raidStartTs": "", "weather": {}, "playerName": "", "playerLevel": None}
        for lf in sorted(glob.glob(os.path.join(sdir, "*push-notifications*.log")), key=os.path.getmtime):
            try: parse_push_notifications(open(lf, "r", encoding="utf-8", errors="ignore").read(), _HISTORY_CACHE["started"], _HISTORY_CACHE["completed"], dummy, _HISTORY_CACHE["zones"], active_aid, active_pid)
            except Exception: pass
        if dummy["playerName"]: _HISTORY_CACHE["playerName"] = dummy["playerName"]
        if dummy["playerLevel"]: _HISTORY_CACHE["playerLevel"] = dummy["playerLevel"]
        for lf in sorted(glob.glob(os.path.join(sdir, "*output*.log")), key=os.path.getmtime):
            try: parse_output_logs(open(lf, "r", encoding="utf-8", errors="ignore").read(), _HISTORY_CACHE["zones"], None)
            except Exception: pass
        _HISTORY_CACHE["scannedDirs"].add(bname)
        cache_dirty = True

    if cache_dirty:
        _save_disk_history_cache()

    started_set, completed_set, zones_set = set(_HISTORY_CACHE["started"]), set(_HISTORY_CACHE["completed"]), set(_HISTORY_CACHE["zones"])
    raid_info = {"lastMap": None, "lastFaction": None, "raidSeq": 0, "gameMode": "", "inRaid": False, "raidStartTs": "", "weather": {}, "playerName": _HISTORY_CACHE["playerName"], "playerLevel": _HISTORY_CACHE["playerLevel"]}

    if latest_dir:
        for lf in sorted(glob.glob(os.path.join(latest_dir, "*output*.log")), key=os.path.getmtime):
            try: parse_output_logs(open(lf, "r", encoding="utf-8", errors="ignore").read(), zones_set, raid_info)
            except Exception: pass
        for lf in sorted(glob.glob(os.path.join(latest_dir, "*push-notifications*.log")), key=os.path.getmtime):
            try: parse_push_notifications(open(lf, "r", encoding="utf-8", errors="ignore").read(), started_set, completed_set, raid_info, zones_set, active_aid, active_pid)
            except Exception: pass
        for lf in sorted(glob.glob(os.path.join(latest_dir, "*application*.log")), key=os.path.getmtime):
            try: parse_application_session(open(lf, "r", encoding="utf-8", errors="ignore").read(), raid_info)
            except Exception: pass

    if latest_dir and raid_info["raidSeq"] > 0:
        raid_info["raidSeq"] = f"{os.path.basename(latest_dir)}#{raid_info['raidSeq']}"

    started_set -= completed_set
    result["started"], result["completed"], result["completedZones"] = sorted(started_set), sorted(completed_set), sorted(zones_set)
    result.update(raid_info)

    gps_map = active_map_hint or raid_info["lastMap"] or ""
    if gps_map:
        gps_res = scan_latest_screenshot(gps_map, delete_after=delete_screenshots)
        if gps_res and raid_info.get("inRaid") and raid_info.get("raidStartTs"):
            try:
                r_start = datetime.strptime(raid_info["raidStartTs"], "%Y-%m-%d %H:%M:%S").timestamp()
                if gps_res["ts"] + 60.0 < r_start:
                    gps_res = None
            except Exception:
                pass
        result["gps"] = gps_res

    state_sig = (result["inRaid"], result["lastMap"], result["lastFaction"], len(started_set), len(completed_set), len(zones_set))
    if write_debug or _LAST_LOGGED_STATE.get("sig") != state_sig:
        _LAST_LOGGED_STATE["sig"] = state_sig
        write_live_log(f"Sync-Update ({active_pid}) -> inRaid={result['inRaid']} | Map={result['lastMap']} | Side={result['lastFaction']} | Active={len(started_set)} | Completed={len(completed_set)} | Markers={len(zones_set)}")
    return result

STATE_FILE = os.path.join(BACKUP_DIR, "TarkovNav_State.json")
_STATE_DIRTY_SINCE_SNAPSHOT = False

def save_server_backup(payload, is_auto=False, create_snapshot=True):
    global _STATE_DIRTY_SINCE_SNAPSHOT
    os.makedirs(BACKUP_DIR, exist_ok=True)
    with open(STATE_FILE, "w", encoding="utf-8") as sf:
        json.dump(payload, sf, ensure_ascii=False, indent=2)

    if is_auto and not create_snapshot:
        _STATE_DIRTY_SINCE_SNAPSHOT = True
        return STATE_FILE

    ts = datetime.now().strftime("%Y-%m-%d_%H-%M-%S")
    fname = f"{'AutoBackup_' if is_auto else 'TarkovNav_Backup_'}{ts}.json"
    fpath = os.path.join(BACKUP_DIR, fname)
    with open(fpath, "w", encoding="utf-8") as f:
        json.dump(payload, f, ensure_ascii=False, indent=2)
    _STATE_DIRTY_SINCE_SNAPSHOT = False

    if is_auto:
        for old_f in sorted(glob.glob(os.path.join(BACKUP_DIR, "AutoBackup_*.json")), key=os.path.getmtime)[:-15]:
            try: os.remove(old_f)
            except Exception: pass
    write_live_log(f"Backup saved: Backups/{fname}")
    return fpath

def _backup_on_exit():
    if _STATE_DIRTY_SINCE_SNAPSHOT and os.path.exists(STATE_FILE):
        try:
            payload = json.load(open(STATE_FILE, "r", encoding="utf-8"))
            save_server_backup(payload, is_auto=True, create_snapshot=True)
        except Exception:
            pass

atexit.register(_backup_on_exit)

def get_latest_server_backup():
    if os.path.exists(STATE_FILE):
        try:
            return "TarkovNav_State.json", json.load(open(STATE_FILE, encoding="utf-8"))
        except Exception:
            pass
    if not os.path.isdir(BACKUP_DIR): return None, None
    files = sorted(glob.glob(os.path.join(BACKUP_DIR, "*.json")), key=os.path.getmtime)
    return (os.path.basename(files[-1]), json.load(open(files[-1], encoding="utf-8"))) if files else (None, None)

def get_lan_ip():
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("8.8.8.8", 80))
        ip = s.getsockname()[0]
        s.close()
        return ip
    except Exception:
        return "127.0.0.1"

def create_desktop_shortcut_now():
    vbs_target = os.path.join(ROOT_DIR, "TarkovNav.vbs")
    ico_target = os.path.join(BASE_DIR, "tarkovnav.ico")
    if not os.path.exists(vbs_target):
        return False
    ps_cmd = (
        "$ws = New-Object -ComObject WScript.Shell; "
        "$desk = [Environment]::GetFolderPath('Desktop'); "
        "$sc = $ws.CreateShortcut((Join-Path $desk 'TarkovNav.lnk')); "
        f"$sc.TargetPath = '{vbs_target}'; "
        f"$sc.WorkingDirectory = '{ROOT_DIR}'; "
        f"$sc.IconLocation = '{ico_target},0'; "
        "$sc.Description = 'TarkovNav - Escape from Tarkov Map & Quest Companion'; "
        "$sc.Save()"
    )
    subprocess.run(
        ["powershell", "-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", ps_cmd],
        creationflags=0x08000000,
        check=False,
    )
    return True

def _make_qr_svg(text):
    # Reiner Python QR-Code Generator (Version 1-6, ECC Level L, Byte-Mode) -> 100% offline ohne Pakete
    data_bytes = text.encode("utf-8")
    # Kapazitaeten Byte-Mode ECC-L fuer Version 1..6: 17, 32, 53, 78, 106, 134
    ver_caps = [(1, 17, 19, 7, 1), (2, 32, 34, 10, 1), (3, 53, 55, 15, 1), (4, 78, 80, 20, 1), (5, 106, 108, 26, 1), (6, 134, 68, 18, 2)]
    ver_info = next((v for v in ver_caps if len(data_bytes) <= v[1]), ver_caps[-1])
    ver, _, dc_per_blk, ec_per_blk, num_blks = ver_info
    total_dc = dc_per_blk * num_blks
    data_bytes = data_bytes[:ver_info[1]]

    bits = [0, 1, 0, 0]  # Byte mode (0100)
    for i in range(7, -1, -1):
        bits.append((len(data_bytes) >> i) & 1)
    for b in data_bytes:
        for i in range(7, -1, -1):
            bits.append((b >> i) & 1)
    for _ in range(min(4, total_dc * 8 - len(bits))):
        bits.append(0)
    while len(bits) % 8 != 0:
        bits.append(0)
    codewords = [sum(bits[i + j] << (7 - j) for j in range(8)) for i in range(0, len(bits), 8)]
    pad_bytes = [0xEC, 0x11]
    while len(codewords) < total_dc:
        codewords.append(pad_bytes[len(codewords) % 2])

    # GF(256) Reed-Solomon
    gf_exp = [0] * 512
    gf_log = [0] * 256
    x = 1
    for i in range(255):
        gf_exp[i] = x
        gf_log[x] = i
        x <<= 1
        if x & 0x100:
            x ^= 0x11D
    for i in range(255, 512):
        gf_exp[i] = gf_exp[i - 255]

    def gf_mul(a, b):
        return 0 if (a == 0 or b == 0) else gf_exp[gf_log[a] + gf_log[b]]

    gen = [1]
    for i in range(ec_per_blk):
        nxt = [0] * (len(gen) + 1)
        for j, c in enumerate(gen):
            nxt[j] ^= c
            nxt[j + 1] ^= gf_mul(c, gf_exp[i])
        gen = nxt

    blocks_dc, blocks_ec = [], []
    for b_idx in range(num_blks):
        blk = codewords[b_idx * dc_per_blk:(b_idx + 1) * dc_per_blk]
        blocks_dc.append(blk)
        rem = blk[:] + [0] * ec_per_blk
        for i in range(len(blk)):
            coef = rem[i]
            if coef != 0:
                for j in range(1, len(gen)):
                    rem[i + j] ^= gf_mul(gen[j], coef)
        blocks_ec.append(rem[len(blk):])

    final_cw = []
    for i in range(dc_per_blk):
        for b in blocks_dc:
            final_cw.append(b[i])
    for i in range(ec_per_blk):
        for b in blocks_ec:
            final_cw.append(b[i])

    sz = 17 + ver * 4
    mat = [[None] * sz for _ in range(sz)]
    is_func = [[False] * sz for _ in range(sz)]

    def set_mod(r, c, val, func=True):
        if 0 <= r < sz and 0 <= c < sz:
            mat[r][c] = 1 if val else 0
            if func:
                is_func[r][c] = True

    def draw_finder(r0, c0):
        for dr in range(-1, 8):
            for dc in range(-1, 8):
                in_outer = 0 <= dr <= 6 and 0 <= dc <= 6
                in_inner = 2 <= dr <= 4 and 2 <= dc <= 4
                on_border = dr in (0, 6) and 0 <= dc <= 6 or dc in (0, 6) and 0 <= dr <= 6
                set_mod(r0 + dr, c0 + dc, in_outer and (in_inner or on_border), True)

    draw_finder(0, 0)
    draw_finder(0, sz - 7)
    draw_finder(sz - 7, 0)

    if ver >= 2:
        ap = sz - 7
        for dr in range(-2, 3):
            for dc in range(-2, 3):
                set_mod(ap + dr, ap + dc, max(abs(dr), abs(dc)) != 1, True)

    for i in range(8, sz - 8):
        set_mod(6, i, i % 2 == 0, True)
        set_mod(i, 6, i % 2 == 0, True)

    for i in range(9):
        if i != 6:
            set_mod(8, i, 0, True)
            set_mod(i, 8, 0, True)
    for i in range(8):
        set_mod(8, sz - 1 - i, 0, True)
        set_mod(sz - 1 - i, 8, 0, True)
    set_mod(sz - 8, 8, 1, True)

    all_bits = [(cw >> b) & 1 for cw in final_cw for b in range(7, -1, -1)]
    bit_idx = 0
    up = True
    col = sz - 1
    while col > 0:
        if col == 6:
            col -= 1
        rows = range(sz - 1, -1, -1) if up else range(sz)
        for r in rows:
            for dc in (0, -1):
                c = col + dc
                if not is_func[r][c]:
                    bit = all_bits[bit_idx] if bit_idx < len(all_bits) else 0
                    bit_idx += 1
                    # Mask pattern 0: (r + c) % 2 == 0
                    if (r + c) % 2 == 0:
                        bit ^= 1
                    mat[r][c] = bit
        up = not up
        col -= 2

    # Format Info fuer ECC-L (01) + Mask 0 (000) -> 111011111000100
    fmt_bits = [1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 0, 0, 1, 0, 0]
    f_coords1 = [(8, 0), (8, 1), (8, 2), (8, 3), (8, 4), (8, 5), (8, 7), (8, 8), (7, 8), (5, 8), (4, 8), (3, 8), (2, 8), (1, 8), (0, 8)]
    f_coords2 = [(sz - 1, 8), (sz - 2, 8), (sz - 3, 8), (sz - 4, 8), (sz - 5, 8), (sz - 6, 8), (sz - 7, 8), (8, sz - 8), (8, sz - 7), (8, sz - 6), (8, sz - 5), (8, sz - 4), (8, sz - 3), (8, sz - 2), (8, sz - 1)]
    for i, b in enumerate(fmt_bits):
        mat[f_coords1[i][0]][f_coords1[i][1]] = b
        mat[f_coords2[i][0]][f_coords2[i][1]] = b

    quiet = 3
    total_sz = sz + quiet * 2
    rects = []
    for r in range(sz):
        for c in range(sz):
            if mat[r][c] == 1:
                rects.append(f'<rect x="{c + quiet}" y="{r + quiet}" width="1" height="1"/>')
    svg_ns = "http" + ":" + "//www.w3." + "org/2000/svg"
    return f'<svg xmlns="{svg_ns}" viewBox="0 0 {total_sz} {total_sz}" shape-rendering="crispEdges"><rect width="{total_sz}" height="{total_sz}" fill="#ffffff"/><g fill="#0b0e14">{"".join(rects)}</g></svg>'

_LAN_SERVER_HOLDER = {"srv": None, "enabled": False}

def set_lan_companion_enabled(enable):
    cfg = load_sync_config()
    cfg["lanCompanionEnabled"] = bool(enable)
    save_sync_config(cfg)
    if enable:
        if _LAN_SERVER_HOLDER["srv"] is None:
            lan_ip = get_lan_ip()
            if lan_ip and lan_ip != "127.0.0.1":
                try:
                    lan_srv = ThreadingHTTPServer((lan_ip, PORT), TarkovQuestieHandler)
                    _LAN_SERVER_HOLDER["srv"] = lan_srv
                    import threading
                    threading.Thread(target=lan_srv.serve_forever, daemon=True).start()
                    write_live_log(f"WLAN-Companion aktiviert: http://{lan_ip}:{PORT}/mobile.html")
                except Exception as exc:
                    write_live_log(f"WLAN-Companion Hinweis: {exc}")
        _LAN_SERVER_HOLDER["enabled"] = True
    else:
        srv = _LAN_SERVER_HOLDER.get("srv")
        if srv is not None:
            try:
                srv.shutdown()
                srv.server_close()
            except Exception:
                pass
            _LAN_SERVER_HOLDER["srv"] = None
        _LAN_SERVER_HOLDER["enabled"] = False
        write_live_log("WLAN-Companion deaktiviert (nur noch lokal 127.0.0.1).")
    return True

def check_lan_firewall_rule():
    res = subprocess.run(
        ["netsh", "advfirewall", "firewall", "show", "rule", "name=TarkovNav Second-Screen Companion"],
        creationflags=0x08000000,
        capture_output=True,
        text=True,
        check=False,
    )
    return res.returncode == 0

def allow_lan_firewall_rule():
    # Oeffnet sauberen Windows-UAC-Dialog und legt "TarkovNav Second-Screen Companion" in der Firewall an
    netsh_args = f'advfirewall firewall add rule name="TarkovNav Second-Screen Companion" dir=in action=allow protocol=TCP localport={PORT} profile=private'
    ps_cmd = (
        f"$exists = netsh advfirewall firewall show rule name='TarkovNav Second-Screen Companion' 2>$null; "
        f"if ($LASTEXITCODE -ne 0) {{ "
        f"$p = Start-Process -FilePath 'netsh.exe' -ArgumentList '{netsh_args}' -Verb RunAs -WindowStyle Hidden -Wait -PassThru; "
        f"exit $p.ExitCode }}"
    )
    res = subprocess.run(
        ["powershell", "-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", ps_cmd],
        creationflags=0x08000000,
        capture_output=True,
        text=True,
        check=False,
    )
    return res.returncode == 0

_UPDATE_JOB = {"running": False, "done": False, "pct": 0, "step": 1, "status": "", "detail": "", "lines": [], "jobId": 0}
_ACTIVE_UPD_PROC = None

def start_background_update(mode="1", sat_choice="2", lang="en", force=True):
    global _ACTIVE_UPD_PROC
    if _UPDATE_JOB["running"]:
        if not force:
            return False
        if _ACTIVE_UPD_PROC is not None:
            try:
                _ACTIVE_UPD_PROC.terminate()
            except Exception:
                pass
    job_id = int(_UPDATE_JOB.get("jobId") or 0) + 1
    is_de = (lang == "de")
    _UPDATE_JOB.update({
        "running": True, "done": False, "pct": 5, "step": 1, "jobId": job_id,
        "status": "Lade aktuelle Spieldaten & Karten..." if is_de else "Downloading game & map data...",
        "detail": "", "lines": []
    })

    def _worker():
        global _ACTIVE_UPD_PROC
        env = os.environ.copy()
        env["PYTHONUTF8"] = "1"
        env["PYTHONUNBUFFERED"] = "1"
        env["TARKOVNAV_LANG"] = lang
        env["TARKOVNAV_UPDATE_MODE"] = str(mode)
        env["TARKOVNAV_SAT_CHOICE"] = str(sat_choice)
        try:
            py_cli = os.path.join(os.path.dirname(sys.executable), "python.exe")
            if not os.path.exists(py_cli):
                py_cli = sys.executable
            proc = subprocess.Popen(
                [py_cli, "-u", os.path.join(BASE_DIR, "update_all_data.py")],
                cwd=BASE_DIR,
                env=env,
                stdout=subprocess.PIPE,
                stderr=subprocess.STDOUT,
                text=True,
                encoding="utf-8",
                errors="replace",
                creationflags=0x08000000,
            )
            _ACTIVE_UPD_PROC = proc
            ansi_re = re.compile(r"\x1b\[[0-9;]*[A-Za-z]")
            pct_re = re.compile(r"(\d+(?:\.\d+)?)%")
            sat_done_units = 0
            sat_total_units = max(1, 13 * len([x for x in str(sat_choice).split(",") if x.strip()]))
            for raw_line in proc.stdout:
                clean = ansi_re.sub("", raw_line).replace("\r", "").strip()
                if not clean:
                    continue
                is_ascii_bar = clean.startswith("[") and ("█" in clean or "░" in clean)
                if not is_ascii_bar:
                    _UPDATE_JOB["lines"].append(clean)
                    if len(_UPDATE_JOB["lines"]) > 200:
                        _UPDATE_JOB["lines"] = _UPDATE_JOB["lines"][-200:]

                if "=== [A]" in clean:
                    _UPDATE_JOB["step"] = 1
                    _UPDATE_JOB["pct"] = max(_UPDATE_JOB["pct"], 10)
                    _UPDATE_JOB["status"] = "1/5 • Lade Karten- & API-Daten..." if is_de else "1/5 • Downloading Map & API Data..."
                elif "=== [B]" in clean:
                    _UPDATE_JOB["step"] = 2
                    _UPDATE_JOB["pct"] = max(_UPDATE_JOB["pct"], 25)
                    _UPDATE_JOB["status"] = "2/5 • Prüfe Wiki-Quests & Spot-Bilder..." if is_de else "2/5 • Checking Wiki Quests & Spot Images..."
                elif "Satellite Map Generator" in clean:
                    _UPDATE_JOB["step"] = 3
                    _UPDATE_JOB["pct"] = max(_UPDATE_JOB["pct"], 40)
                    _UPDATE_JOB["status"] = "3/5 • Erstelle hochauflösende Satellitenkarten..." if is_de else "3/5 • Building Satellite Maps..."
                elif "Building Master JSON" in clean:
                    _UPDATE_JOB["step"] = 4
                    _UPDATE_JOB["pct"] = max(_UPDATE_JOB["pct"], 76)
                    _UPDATE_JOB["status"] = "4/5 • Verknüpfe Koordinaten, Exits & Bosse..." if is_de else "4/5 • Linking Coordinates, Extracts & Bosses..."
                elif "=== [C]" in clean or "=== [E]" in clean or "=== [F]" in clean:
                    _UPDATE_JOB["step"] = 5
                    _UPDATE_JOB["pct"] = max(_UPDATE_JOB["pct"], 90)
                    _UPDATE_JOB["status"] = "5/5 • Aktualisiere Gunsmith & Übersetzungen..." if is_de else "5/5 • Updating Gunsmith & Translations..."

                if _UPDATE_JOB["step"] == 3 and (clean.startswith("OK '") or clean.startswith("-> Saved:")):
                    sat_done_units = min(sat_total_units, sat_done_units + 1)
                    _UPDATE_JOB["pct"] = max(_UPDATE_JOB["pct"], min(75, int(40 + (sat_done_units / sat_total_units) * 35)))

                m_pct = pct_re.search(clean)
                if m_pct:
                    sub_p = float(m_pct.group(1))
                    if _UPDATE_JOB["step"] == 3:
                        unit_frac = (sat_done_units + (sub_p / 100.0)) / sat_total_units
                        cand_pct = int(40 + min(1.0, unit_frac) * 35)
                    else:
                        step_base = {1: 10, 2: 25, 4: 76, 5: 90}.get(_UPDATE_JOB["step"], 15)
                        step_span = {1: 14, 2: 14, 4: 13, 5: 8}.get(_UPDATE_JOB["step"], 12)
                        cand_pct = int(step_base + (sub_p / 100.0) * step_span)
                    _UPDATE_JOB["pct"] = max(_UPDATE_JOB["pct"], min(98, cand_pct))
                    nice_d = re.sub(r"^\[[█░\s]+\]\s*\d+(?:\.\d+)?%\s*", "", clean)
                    _UPDATE_JOB["detail"] = nice_d[:65]
                elif not clean.startswith("==="):
                    _UPDATE_JOB["detail"] = clean[:65]

            proc.wait()
            if _UPDATE_JOB.get("jobId") == job_id:
                init_gps_calibration()
                _UPDATE_JOB["pct"] = 100
                _UPDATE_JOB["status"] = "✅ Alle Daten erfolgreich aktualisiert!" if is_de else "✅ All data updated successfully!"
                _UPDATE_JOB["detail"] = ""
        except Exception as exc:
            if _UPDATE_JOB.get("jobId") == job_id:
                _UPDATE_JOB["lines"].append(f"[ERROR] {exc}")
                _UPDATE_JOB["status"] = f"Error: {exc}"
        finally:
            if _UPDATE_JOB.get("jobId") == job_id:
                _UPDATE_JOB["running"] = False
                _UPDATE_JOB["done"] = True

    import threading
    threading.Thread(target=_worker, daemon=True).start()
    return True

class TarkovQuestieHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=BASE_DIR, **kwargs)
    def log_message(self, fmt, *args):
        first = str(args[0]) if args else ""
        if "/api/" not in first and "favicon.ico" not in first:
            super().log_message(fmt, *args)
    def end_headers(self):
        self.send_header("Access-Control-Allow-Origin", "*")
        if any(self.path.split("?")[0].endswith(ext) for ext in (".js", ".css", ".html", ".json")):
            self.send_header("Cache-Control", "no-store, must-revalidate")
        super().end_headers()
    def _send_json(self, obj, status=200):
        body = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)
    def do_GET(self):
        if self.path == "/favicon.ico":
            self.send_response(204); self.end_headers(); return
        if self.path.startswith("/api/live-sync"):
            from urllib.parse import urlparse, parse_qs
            qs = parse_qs(urlparse(self.path).query)
            map_hint = (qs.get("map") or [""])[0]
            del_ss = (qs.get("delss") or ["0"])[0] == "1"
            logs_dir, is_custom = detect_eft_logs_dir()
            self._send_json(scan_eft_logs(logs_dir, is_custom, write_debug=False, active_map_hint=map_hint, delete_screenshots=del_ss))
            return
        if self.path.startswith("/api/backup/latest"):
            fname, data = get_latest_server_backup()
            self._send_json({"found": bool(data), "fileName": fname, "data": data}); return
        if self.path.startswith("/api/update/status"):
            self._send_json(_UPDATE_JOB); return
        if self.path.startswith("/api/lan-info"):
            lan_ip = get_lan_ip()
            lan_enabled = bool(load_sync_config().get("lanCompanionEnabled", False))
            self._send_json({
                "ok": True,
                "port": PORT,
                "enabled": lan_enabled,
                "firewallOk": check_lan_firewall_rule() if lan_enabled else False,
                "localUrl": f"http://127.0.0.1:{PORT}",
                "lanIp": lan_ip,
                "lanUrl": f"http://{lan_ip}:{PORT}/mobile.html"
            }); return
        if self.path.startswith("/api/qr-svg"):
            lan_ip = get_lan_ip()
            mobile_url = f"http://{lan_ip}:{PORT}/mobile.html"
            svg_body = _make_qr_svg(mobile_url).encode("utf-8")
            self.send_response(200)
            self.send_header("Content-Type", "image/svg+xml; charset=utf-8")
            self.send_header("Cache-Control", "no-store")
            self.end_headers()
            self.wfile.write(svg_body)
            return
        if self.path.startswith("/api/app-icon.png"):
            import io
            from PIL import Image
            ico_p = os.path.join(BASE_DIR, "tarkovnav.ico")
            fg = Image.open(ico_p).convert("RGBA").resize((148, 148), Image.LANCZOS)
            bg = Image.new("RGBA", (192, 192), (11, 11, 14, 255))
            bg.paste(fg, (22, 22), fg)
            buf = io.BytesIO()
            bg.save(buf, format="PNG")
            png_bytes = buf.getvalue()
            self.send_response(200)
            self.send_header("Content-Type", "image/png")
            self.send_header("Cache-Control", "public, max-age=86400")
            self.end_headers()
            self.wfile.write(png_bytes)
            return
        if self.path.startswith("/api/maps"):
            gm = "pvp" if "mode=pvp" in self.path.lower() else "pve"
            mf = os.path.join(BASE_DIR, "Tarkov_Map_Daten", f"tarkov_master_maps_{gm}.json")
            if os.path.exists(mf):
                self._send_json(json.load(open(mf, encoding="utf-8"))); return
            self._send_json({"error": "Master JSON not generated yet"}, 404); return
        super().do_GET()
    def do_POST(self):
        length = int(self.headers.get("Content-Length", "0"))
        raw = self.rfile.read(length).decode("utf-8", errors="ignore")
        try:
            data = json.loads(raw) if raw else {}
            if self.path.startswith("/api/lan-toggle"):
                en = bool(data.get("enabled", False))
                set_lan_companion_enabled(en)
                fw_ok = check_lan_firewall_rule()
                if en and not fw_ok:
                    fw_ok = allow_lan_firewall_rule()
                lan_ip = get_lan_ip()
                self._send_json({"ok": True, "enabled": en, "firewallOk": fw_ok, "lanUrl": f"http://{lan_ip}:{PORT}/mobile.html"}); return
            if self.path.startswith("/api/lan-firewall"):
                ok = allow_lan_firewall_rule()
                self._send_json({"ok": ok}); return
            if self.path.startswith("/api/update/start"):
                started = start_background_update(
                    mode=str(data.get("mode") or "1"),
                    sat_choice=str(data.get("satChoice") or "2"),
                    lang=str(data.get("lang") or "en"),
                    force=bool(data.get("force", True)),
                )
                self._send_json({"ok": started}); return
            if self.path.startswith("/api/create-shortcut"):
                ok = create_desktop_shortcut_now()
                self._send_json({"ok": ok}); return
            if self.path.startswith("/api/live-sync-config"):
                cfg = load_sync_config()
                if "logsDir" in data:
                    cfg["logsDir"] = (data.get("logsDir") or "").strip()
                if "screenshotsDir" in data:
                    cfg["screenshotsDir"] = (data.get("screenshotsDir") or "").strip()
                save_sync_config(cfg)
                logs_dir, is_custom = detect_eft_logs_dir()
                ss_dir = detect_eft_screenshots_dir()
                scan_eft_logs(logs_dir, is_custom, write_debug=True)
                self._send_json({"ok": True, "found": bool(logs_dir), "logsDir": logs_dir, "isCustom": is_custom, "screenshotsDir": ss_dir}); return
            if self.path.startswith("/api/backup/save"):
                is_auto_flag = bool(data.get("auto") or data.get("isAuto"))
                snap_flag = bool(data.get("snapshot", not is_auto_flag))
                saved_path = save_server_backup(data.get("payload") or data, is_auto=is_auto_flag, create_snapshot=snap_flag)
                self._send_json({"ok": True, "path": saved_path, "fileName": os.path.basename(saved_path)}); return
        except Exception as e:
            write_live_log(f"API-Fehler ({self.path}): {e}")
            self._send_json({"ok": False, "error": str(e)}, 400); return
        self.send_error(404)

def _start_parent_watchdog():
    parent_pid = int(os.environ.get("TARKOVNAV_PARENT_PID") or 0)
    if parent_pid <= 0:
        return
    import ctypes, threading
    def _watch():
        kernel32 = ctypes.windll.kernel32
        while True:
            time.sleep(2.0)
            h = kernel32.OpenProcess(0x1000, False, parent_pid)
            if not h:
                _backup_on_exit()
                os._exit(0)
            code = ctypes.c_ulong()
            ok = kernel32.GetExitCodeProcess(h, ctypes.byref(code))
            kernel32.CloseHandle(h)
            if not ok or code.value != 259:
                _backup_on_exit()
                os._exit(0)
    threading.Thread(target=_watch, daemon=True).start()

if __name__ == "__main__":
    import threading
    _start_parent_watchdog()
    server = None
    for cand_port in range(PORT, PORT + 11):
        try:
            server = ThreadingHTTPServer(("127.0.0.1", cand_port), TarkovQuestieHandler)
            PORT = cand_port
            break
        except OSError:
            continue
    if server is None:
        raise RuntimeError(f"Could not bind any port in range {PORT}..{PORT+10}")
    if load_sync_config().get("lanCompanionEnabled"):
        set_lan_companion_enabled(True)
    print(f"[Server] TarkovNav running on http://127.0.0.1:{PORT}")
    def _maybe_daily_auto_sync():
        time.sleep(15.0)
        if _UPDATE_JOB.get("running") or not os.path.exists(DATA_FILE):
            return
        stamp_file = os.path.join(BASE_DIR, "Tarkov_Map_Daten", ".last_daily_sync")
        try:
            if os.path.exists(stamp_file):
                last_ts = float(open(stamp_file, "r", encoding="utf-8").read().strip() or 0)
                if (time.time() - last_ts) < 86400:
                    return
        except Exception:
            pass
        ui_lang = "en"
        try:
            if os.path.exists(STATE_FILE):
                st = json.load(open(STATE_FILE, "r", encoding="utf-8"))
                if st.get("lang") in ("de", "en"):
                    ui_lang = st["lang"]
        except Exception:
            pass
        try:
            with open(stamp_file, "w", encoding="utf-8") as sf:
                sf.write(str(time.time()))
        except Exception:
            pass
        write_live_log(f"Starting automatic 24h background data sync (lang={ui_lang})...")
        start_background_update(mode="1", sat_choice="2", lang=ui_lang, force=False)

    def _warm_start():
        init_gps_calibration()
        logs, is_c = detect_eft_logs_dir()
        write_live_log(f"Server started in: {BASE_DIR} on port {PORT} (GPS maps calibrated: {len(_GPS_CALIBRATION)})")
        write_live_log(f"Tarkov Logs folder: {logs if logs else 'Not found yet'}")
        scan_eft_logs(logs, is_c, write_debug=True)
        threading.Thread(target=_maybe_daily_auto_sync, daemon=True).start()
    threading.Thread(target=_warm_start, daemon=True).start()
    server.serve_forever()