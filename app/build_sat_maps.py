import os
import re
import sys
import time
import math
import json
import shutil
import base64
import http.client
import threading
from urllib.parse import urlparse
from concurrent.futures import ThreadPoolExecutor, as_completed

DATA_DIR = "Tarkov_Map_Daten"
CALIB_PATH = os.path.join(DATA_DIR, "tarkov_dev_maps_calib.json")
BASE_SAT_DIR = os.path.join(DATA_DIR, "SVG_Maps_Sat")
SVG_DIR = os.path.join(DATA_DIR, "SVG_Maps")

os.system("")
RED = "\033[91m"
BOLD_RED = "\033[1;91m"
GRAY = "\033[90m"
RESET = "\033[0m"

_SPEED_WIN = []

def print_sat_progress(current, total, hit_count, bytes_total, start_time, width=28):
    if total <= 0:
        return
    now = time.time()
    if current <= 40:
        _SPEED_WIN.clear()
    _SPEED_WIN.append((now, bytes_total, current))
    while len(_SPEED_WIN) > 2 and (now - _SPEED_WIN[0][0]) > 2.5:
        _SPEED_WIN.pop(0)

    if len(_SPEED_WIN) >= 2 and (now - _SPEED_WIN[0][0]) > 0.15:
        dt = now - _SPEED_WIN[0][0]
        db = max(0, bytes_total - _SPEED_WIN[0][1])
        dc = max(0, current - _SPEED_WIN[0][2])
        mb_s = (db / (1024 * 1024)) / dt
        tiles_s = dc / dt
    else:
        dt = max(0.05, now - start_time)
        mb_s = (bytes_total / (1024 * 1024)) / dt
        tiles_s = current / dt

    pct = min(100.0, (current / total) * 100.0)
    filled = int(round((current / total) * width))
    bar = f"{RED}{'█' * filled}{GRAY}{'░' * (width - filled)}{RESET}"
    mb_done = bytes_total / (1024 * 1024)
    sys.stdout.write(
        f"\r  [{bar}] {BOLD_RED}{pct:5.1f}%{RESET} ({current}/{total}) | "
        f"Hits: {hit_count} ({mb_done:.1f} MB) | {mb_s:.2f} MB/s ({tiles_s:.0f} tiles/s)   \033[K"
    )
    sys.stdout.flush()
    if current >= total:
        print()

_thread_local = threading.local()

def get_conn(host, force_new=False):
    conn = getattr(_thread_local, "conn", None)
    cur_host = getattr(_thread_local, "host", None)
    if force_new or conn is None or cur_host != host:
        if conn is not None:
            try:
                conn.close()
            except Exception:
                pass
        conn = http.client.HTTPSConnection(host, timeout=4)
        _thread_local.conn = conn
        _thread_local.host = host
    return conn

def fetch_tile_task(args):
    layer_id, t_path, zoom, x, y = args
    base_url = t_path.replace("{z}", str(zoom)).replace("{x}", str(x)).replace("{y}", str(y))
    urls = [base_url]

    for url in urls:
        parsed = urlparse(url)
        for attempt in range(2):
            try:
                conn = get_conn(parsed.netloc, force_new=(attempt > 0))
                conn.request("GET", parsed.path, headers={
                    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
                    "Referer": "https" + ":" + "//tarkov.dev",
                    "Connection": "keep-alive"
                })
                resp = conn.getresponse()
                data = resp.read()
                if resp.status == 200 and len(data) > 250:
                    mime = "image/webp" if url.endswith(".webp") else "image/png"
                    return layer_id, x, y, base64.b64encode(data).decode("ascii"), mime, len(data)
                if resp.status == 404:
                    break
                get_conn(parsed.netloc, force_new=True)
            except Exception:
                get_conn(parsed.netloc, force_new=True)
    return layer_id, x, y, None, None, 0

def format_speed(bytes_downloaded, elapsed):
    if elapsed <= 0.01:
        return "0.0 MB/s"
    mb_s = (bytes_downloaded / (1024 * 1024)) / elapsed
    return f"{mb_s:.2f} MB/s"

def detect_svg_zoom_and_integrity(out_file, tile_size):
    if not os.path.exists(out_file):
        return None
    fsize = os.path.getsize(out_file)
    if fsize < 1024:
        return None
    try:
        with open(out_file, "rb") as f:
            head = f.read(4096).decode("utf-8", errors="ignore")
            f.seek(max(0, fsize - 128))
            tail = f.read(128).decode("utf-8", errors="ignore")
        if "</svg>" not in tail:
            return None
        m = re.search(r'<image[^>]+width="([0-9.]+)"', head)
        if not m:
            return None
        img_w = float(m.group(1))
        if img_w <= 0:
            return None
        return round(math.log2(tile_size / img_w))
    except Exception:
        return None

def migrate_existing_files():
    if not os.path.exists(BASE_SAT_DIR):
        return
    calib_data = json.load(open(CALIB_PATH, encoding="utf-8"))
    tile_sizes = {}
    for entry in calib_data:
        im = next((m for m in entry.get("maps", []) if m.get("projection") == "interactive" and m.get("tilePath")), None)
        if im:
            tile_sizes[entry.get("normalizedName")] = im.get("tileSize", 256)

    for fname in os.listdir(BASE_SAT_DIR):
        if not fname.endswith(".svg"):
            continue
        norm_name = fname[:-4]
        full_path = os.path.join(BASE_SAT_DIR, fname)
        ts = tile_sizes.get(norm_name, 256)
        z = detect_svg_zoom_and_integrity(full_path, ts)
        if z is not None:
            target_dir = os.path.join(BASE_SAT_DIR, f"zoom_{z}")
            os.makedirs(target_dir, exist_ok=True)
            target_path = os.path.join(target_dir, fname)
            if not os.path.exists(target_path):
                shutil.move(full_path, target_path)
QUALITY_LEVELS = {
    "1": (3, "Performance / Low RAM (Zoom 3, ~3-8 MB/map)"),
    "2": (4, "Standard HD (Zoom 4, ~15-35 MB/map) [Recommended]"),
    "3": (5, "Ultra-HD (Zoom 5, ~50-150 MB/map)"),
    "4": (6, "Maximum / Native (Zoom 6, largest files)"),
}

def build_all_sat_maps():
    os.makedirs(BASE_SAT_DIR, exist_ok=True)
    os.makedirs(SVG_DIR, exist_ok=True)
    migrate_existing_files()

    lang = "de" if "--lang=de" in sys.argv else "en"
    arg_choice = next((a.split("=", 1)[1].strip().lower() for a in sys.argv if a.startswith("--sat-choice=")), None)

    if arg_choice is not None:
        raw_choice = arg_choice
    else:
        if lang == "de":
            print(f"\n{BOLD_RED}=== TarkovNav Satelliten-Karten Generator ==={RESET}")
            print("Waehle die gewuenschte(n) Qualitaetsstufe(n):")
            print("  [1]   - Performance / Wenig RAM (Zoom 3, ~3-8 MB/Karte)")
            print("  [2]   - Standard HD (Zoom 4, ~15-35 MB/Karte) [Empfohlen]")
            print("  [3]   - Ultra-HD (Zoom 5, ~50-150 MB/Karte)")
            print("  [4]   - Maximum / Nativ (Zoom 6, groesste Dateien)")
            print("  [all] - ALLE Qualitaetsstufen laden (1, 2, 3, 4)")
            print("  Tipp: Mehrere Stufen mit Komma kombinierbar, z.B. '1,2' (Enter = 2)")
            raw_choice = input(f"\nDeine Auswahl {RED}[z.B. 2 / 1,2 / all]{RESET}: ").strip().lower()
        else:
            print(f"\n{BOLD_RED}=== TarkovNav Satellite Map Generator ==={RESET}")
            print("Select satellite map quality level(s):")
            for k, (_, desc) in QUALITY_LEVELS.items():
                print(f"  [{k}]   - {desc}")
            print("  [all] - Download ALL quality levels (1, 2, 3, 4)")
            print("  Tip: You can combine levels with commas, e.g. '1,2' or '2,4' (Enter = 2)")
            raw_choice = input(f"\nYour choice {RED}[e.g. 2 / 1,2 / all]{RESET}: ").strip().lower()

    if not raw_choice:
        selected_keys = ["2"]
    elif raw_choice == "all":
        selected_keys = ["1", "2", "3", "4"]
    else:
        selected_keys = [c.strip() for c in raw_choice.split(",") if c.strip() in QUALITY_LEVELS]
        if not selected_keys:
            selected_keys = ["2"]

    from nav_logger import get_logger
    get_logger("sat_builder").info(f"Selected quality tiers: {selected_keys}")

    calib_data = json.load(open(CALIB_PATH, encoding="utf-8"))
    sat_meta_file = os.path.join(BASE_SAT_DIR, "sat_meta.json")
    sat_meta = json.load(open(sat_meta_file, encoding="utf-8")) if os.path.exists(sat_meta_file) else {}

    for q_key in selected_keys:
        req_zoom, q_label = QUALITY_LEVELS[q_key]
        print(f"\n--- Building quality tier [{q_key}]: {q_label} ---")
        for entry in calib_data:
            norm_name = entry.get("normalizedName")
            interactive_map = next((m for m in entry.get("maps", []) if m.get("projection") == "interactive" and m.get("tilePath")), None)
            if not interactive_map:
                continue

            tile_size = interactive_map.get("tileSize", 256)
            map_max_zoom = interactive_map.get("maxZoom", 6)
            target_zoom = min(req_zoom, map_max_zoom)

            zoom_dir = os.path.join(BASE_SAT_DIR, f"zoom_{target_zoom}")
            os.makedirs(zoom_dir, exist_ok=True)
            out_file = os.path.join(zoom_dir, f"{norm_name}.svg")

            levels = [(interactive_map.get("svgLayer") or "Ground_Level", interactive_map.get("tilePath"))]
            for lyr in interactive_map.get("layers", []):
                if lyr.get("tilePath"):
                    lyr_id = (lyr.get("svgLayer") or lyr.get("name", "Layer")).replace(" ", "_")
                    levels.append((lyr_id, lyr["tilePath"]))
            cur_tile_sig = "|".join(f"{lid}:{tp}" for lid, tp in levels)
            sig_key = f"{norm_name}_z{target_zoom}"
            prev_sig = (sat_meta.get(sig_key) or {}).get("tileSig", "")

            detected_zoom = detect_svg_zoom_and_integrity(out_file, tile_size)
            if detected_zoom == target_zoom and (prev_sig == cur_tile_sig or not prev_sig):
                size_mb = os.path.getsize(out_file) / (1024 * 1024)
                print(f"OK '{norm_name}': zoom_{target_zoom} already up-to-date ({size_mb:.1f} MB) -> skipped.")
                with open(out_file, "rb") as f:
                    head = f.read(512).decode("utf-8", errors="ignore")
                vb_m = re.search(r'viewBox="([^"]+)"', head)
                sat_meta[norm_name] = {
                    "satSvgFile": out_file.replace("\\", "/"),
                    "satViewBox": vb_m.group(1) if vb_m else "0 0 256 256",
                    "transform": interactive_map.get("transform"),
                    "coordinateRotation": interactive_map.get("coordinateRotation", 0),
                    "zoom": target_zoom,
                    "complete": True
                }
                sat_meta[sig_key] = {"tileSig": cur_tile_sig}
                with open(sat_meta_file, "w", encoding="utf-8") as f:
                    json.dump(sat_meta, f, indent=2)
                continue

            grid = 2 ** target_zoom
            x_range, y_range = range(grid), range(grid)
            for ref_z in range(target_zoom - 1, 2, -1):
                ref_svg = os.path.join(BASE_SAT_DIR, f"zoom_{ref_z}", f"{norm_name}.svg")
                if os.path.exists(ref_svg):
                    try:
                        with open(ref_svg, "rb") as rf:
                            rhead = rf.read(512).decode("utf-8", errors="ignore")
                        rvm = re.search(r'viewBox="([^"]+)"', rhead)
                        if rvm:
                            rvx, rvy, rvw, rvh = [float(v) for v in rvm.group(1).split()]
                            sf = (2 ** target_zoom) / tile_size
                            rx0 = max(0, int(math.floor(rvx * sf)) - 1)
                            rx1 = min(grid - 1, int(math.ceil((rvx + rvw) * sf)) + 1)
                            ry0 = max(0, int(math.floor(rvy * sf)) - 1)
                            ry1 = min(grid - 1, int(math.ceil((rvy + rvh) * sf)) + 1)
                            if rx1 >= rx0 and ry1 >= ry0:
                                x_range = range(rx0, rx1 + 1)
                                y_range = range(ry0, ry1 + 1)
                                break
                    except Exception:
                        pass

            tasks = [(layer_id, t_path, target_zoom, x, y) for layer_id, t_path in levels for x in x_range for y in y_range]
            total_tasks = len(tasks)
            print(f"\nDownloading '{norm_name}' (Zoom {target_zoom} | {len(levels)} layers | {total_tasks} tiles)...")

            found_tiles = {lyr_id: {} for lyr_id, _ in levels}
            min_x, max_x, min_y, max_y = grid, 0, grid, 0
            done_count = hit_count = bytes_total = 0
            start_time = time.time()

            with ThreadPoolExecutor(max_workers=12) as executor:
                futures = [executor.submit(fetch_tile_task, t) for t in tasks]
                for fut in as_completed(futures):
                    layer_id, x, y, b64, mime, raw_len = fut.result()
                    done_count += 1
                    if b64:
                        found_tiles[layer_id][(x, y)] = (b64, mime)
                        min_x, max_x = min(min_x, x), max(max_x, x)
                        min_y, max_y = min(min_y, y), max(max_y, y)
                        hit_count += 1
                        bytes_total += raw_len
                    if done_count % 40 == 0 or done_count == total_tasks:
                        print_sat_progress(done_count, total_tasks, hit_count, bytes_total, start_time)
            if min_x > max_x:
                continue

            scale_factor = 2 ** target_zoom
            vb_x, vb_y = (min_x * tile_size) / scale_factor, (min_y * tile_size) / scale_factor
            vb_w, vb_h = ((max_x - min_x + 1) * tile_size) / scale_factor, ((max_y - min_y + 1) * tile_size) / scale_factor
            tmp_file = out_file + ".tmp"
            with open(tmp_file, "w", encoding="utf-8") as f:
                svg_ns = "http" + ":" + "//www.w3." + "org/2000/svg"
                f.write(f'<svg xmlns="{svg_ns}" viewBox="{vb_x} {vb_y} {vb_w} {vb_h}">\n')
                for layer_id, _ in levels:
                    f.write(f'  <g id="{layer_id}">\n')
                    for (tx, ty), (b64, mime) in sorted(found_tiles[layer_id].items()):
                        px, py = (tx * tile_size) / scale_factor, (ty * tile_size) / scale_factor
                        size = tile_size / scale_factor
                        f.write(f'    <image x="{px}" y="{py}" width="{size}" height="{size}" href="data:{mime};base64,{b64}" />\n')
                    f.write('  </g>\n')
                f.write('</svg>\n')
            os.replace(tmp_file, out_file)

            sat_meta[norm_name] = {
                "satSvgFile": out_file.replace("\\", "/"),
                "satViewBox": f"{vb_x} {vb_y} {vb_w} {vb_h}",
                "transform": interactive_map.get("transform"),
                "coordinateRotation": interactive_map.get("coordinateRotation", 0),
                "zoom": target_zoom,
                "complete": True
            }
            sat_meta[sig_key] = {"tileSig": cur_tile_sig}
            with open(sat_meta_file, "w", encoding="utf-8") as f:
                json.dump(sat_meta, f, indent=2)
            print(f"  -> Saved: {out_file} ({os.path.getsize(out_file)/(1024*1024):.1f} MB)")
            get_logger("sat_builder").info(f"Saved {out_file} | hits={hit_count}/{total_tasks} | {os.path.getsize(out_file)/(1024*1024):.1f} MB")

    for src_name, dst_name in [("the-lab.svg", "Labs.svg"), ("the-labyrinth.svg", "Labyrinth.svg"), ("icebreaker.svg", "Icebreaker.svg")]:
        if src_name[:-4] in sat_meta and os.path.exists(sat_meta[src_name[:-4]]["satSvgFile"]):
            shutil.copy2(sat_meta[src_name[:-4]]["satSvgFile"], os.path.join(SVG_DIR, dst_name))

    print("\nDone! Satellite maps generated.")

if __name__ == "__main__":
    from nav_logger import get_logger, log_system_header
    log = get_logger("sat_builder")
    log_system_header(log)
    build_all_sat_maps()
    log.info("Satellite map generation finished.")