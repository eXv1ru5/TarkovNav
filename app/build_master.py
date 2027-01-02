import os
import re
import json
import math
import xml.etree.ElementTree as ET

DATA_DIR = "Tarkov_Map_Daten"
import sys
GAME_MODE = sys.argv[1].lower() if len(sys.argv) > 1 and sys.argv[1].lower() in ("pve", "pvp") else "pve"
QUEST_IMAGES_DIR = "Tarkov_Quest_Bilder"

CALIB_JSON = os.path.join(DATA_DIR, "tarkov_dev_maps_calib.json")
MAPS_JSON = os.path.join(DATA_DIR, f"map_marker_koordinaten_{GAME_MODE}.json")
TASKS_JSON = os.path.join(DATA_DIR, f"tasks_koordinaten_{GAME_MODE}.json")
SVG_ROOT_DIR = os.path.join(DATA_DIR, "SVG_Maps")

MAPS_DE_JSON = os.path.join(DATA_DIR, f"maps_de_{GAME_MODE}.json")
MAPS_EN_JSON = os.path.join(DATA_DIR, f"maps_en_{GAME_MODE}.json")
TASKS_DE_JSON = os.path.join(DATA_DIR, f"tasks_de_{GAME_MODE}.json")
TASKS_EN_JSON = os.path.join(DATA_DIR, f"tasks_en_{GAME_MODE}.json")
ITEMS_JSON = os.path.join(DATA_DIR, f"items_{GAME_MODE}.json")
ITEMS_DE_JSON = os.path.join(DATA_DIR, f"items_de_{GAME_MODE}.json")
ITEMS_EN_JSON = os.path.join(DATA_DIR, f"items_en_{GAME_MODE}.json")
TRADERS_JSON = os.path.join(DATA_DIR, f"traders_{GAME_MODE}.json")
TRADERS_DE_JSON = os.path.join(DATA_DIR, f"traders_de_{GAME_MODE}.json")
TRADERS_EN_JSON = os.path.join(DATA_DIR, f"traders_en_{GAME_MODE}.json")
WIKI_QUESTS_JSON = "tarkov_wiki_quests.json"

OUT_MASTER_JSON = os.path.join(DATA_DIR, f"tarkov_master_maps_{GAME_MODE}.json")

def load_json_safe(path, default=None):
    if os.path.exists(path):
        with open(path, "r", encoding="utf-8") as f:
            return json.load(f)
    return default if default is not None else {}

def flatten_translations(raw_data):
    result = {}
    def _walk(node):
        if isinstance(node, dict):
            for k, v in node.items():
                if isinstance(v, str):
                    result[k] = v
                elif isinstance(v, dict):
                    _walk(v)
    _walk(raw_data)
    return result

def find_file_in_svg_dir(filename):
    for root, _, files in os.walk(SVG_ROOT_DIR):
        if filename in files:
            return os.path.join(root, filename)
    return None

def get_local_quest_images(task_name_en):
    if not task_name_en or not os.path.isdir(QUEST_IMAGES_DIR):
        return []
    clean_target = task_name_en.strip().lower()
    for folder_name in os.listdir(QUEST_IMAGES_DIR):
        if folder_name.strip().lower() == clean_target:
            folder_path = os.path.join(QUEST_IMAGES_DIR, folder_name)
            if os.path.isdir(folder_path):
                imgs = []
                for fname in sorted(os.listdir(folder_path)):
                    if fname.lower().endswith((".png", ".jpg", ".jpeg", ".webp", ".gif")):
                        imgs.append(f"{QUEST_IMAGES_DIR}/{folder_name}/{fname}")
                return imgs
    return []

def rotate_point(x, z, angle_deg):
    rad = math.radians(angle_deg)
    cos_a = math.cos(rad)
    sin_a = math.sin(rad)
    return x * cos_a - z * sin_a, x * sin_a + z * cos_a

def to_leaflet_coords(x, z, rotation, scale_x, offset_x, scale_y, offset_y):
    rx, rz = rotate_point(x, z, rotation)
    lx = rx * scale_x + offset_x
    ly = rz * (-scale_y) + offset_y
    return lx, ly

def ingame_to_svg_pixels(x, z, map_cfg, vb_min_x, vb_min_y, vb_width, vb_height):
    rotation = map_cfg.get("coordinateRotation", 0)
    scale_x, offset_x, scale_y, offset_y = tuple(map_cfg.get("transform"))

    it_bounds = iter(map_cfg.get("svgBounds") or map_cfg.get("bounds"))
    bx1, bz1 = tuple(next(it_bounds))
    bx2, bz2 = tuple(next(it_bounds))

    lx, ly = to_leaflet_coords(x, z, rotation, scale_x, offset_x, scale_y, offset_y)
    lbx1, lby1 = to_leaflet_coords(bx1, bz1, rotation, scale_x, offset_x, scale_y, offset_y)
    lbx2, lby2 = to_leaflet_coords(bx2, bz2, rotation, scale_x, offset_x, scale_y, offset_y)

    if rotation == 270:
        return round(lx, 2), round(ly, 2)
    if map_cfg.get("key") == "icebreaker":
        return round(lx, 2), round(ly, 2)

    norm_x = (lx - lbx1) / (lbx2 - lbx1)
    norm_y = (ly - lby1) / (lby2 - lby1)

    if rotation == 90:
        norm_x = 1.0 - norm_x

    # Exakte Leaflet L.svgOverlay (xMidYMid meet) Einpassung:
    bounds_w = abs(lbx2 - lbx1)
    bounds_h = abs(lby2 - lby1)
    if bounds_w > 0 and bounds_h > 0 and vb_width > 0 and vb_height > 0:
        scale_fit = min(bounds_w / vb_width, bounds_h / vb_height)
        drawn_w = vb_width * scale_fit
        drawn_h = vb_height * scale_fit
        pad_x = (bounds_w - drawn_w) * 0.5
        pad_y = (bounds_h - drawn_h) * 0.5
        px = vb_min_x + ((norm_x * bounds_w - pad_x) / drawn_w) * vb_width
        py = vb_min_y + ((norm_y * bounds_h - pad_y) / drawn_h) * vb_height
    else:
        px = vb_min_x + norm_x * vb_width
        py = vb_min_y + norm_y * vb_height
    return round(px, 2), round(py, 2)
    
def determine_floor(x, y, z, map_cfg):
    if map_cfg.get("key") in ("labs", "the-lab") or "Labs.svg" in map_cfg.get("svgPath", ""):
        if y < -0.5:
            return "Technical_Level"
        elif y < 4.0:
            return "First_Level"
        return "Second_Level"

    default_layer = map_cfg.get("svgLayer", "Ground_Level")
    layers = map_cfg.get("layers", [])

    for layer in layers:
        layer_name = (layer.get("svgLayer") or layer.get("name", "")).replace(" ", "_")
        for extent in layer.get("extents", []):
            h_range = extent.get("height")
            if h_range and len(h_range) == 2:
                it_h = iter(h_range)
                min_h, max_h = next(it_h), next(it_h)
                if min_h <= y <= max_h:
                    b_list = extent.get("bounds", [])
                    if not b_list:
                        return layer_name
                    for b_box in b_list:
                        if len(b_box) >= 2:
                            it_b = iter(b_box)
                            p1, p2 = next(it_b), next(it_b)
                            bx1, bz1 = tuple(p1)
                            bx2, bz2 = tuple(p2)
                            if min(bx1, bx2) <= x <= max(bx1, bx2) and min(bz1, bz2) <= z <= max(bz1, bz2):
                                return layer_name
    return default_layer

def extract_items_list(raw, key_name):
    container = raw
    if isinstance(raw, dict):
        if key_name in raw:
            container = raw[key_name]
        elif "data" in raw and isinstance(raw["data"], dict) and key_name in raw["data"]:
            container = raw["data"][key_name]

    if isinstance(container, dict):
        return list(container.values())
    elif isinstance(container, list):
        return container
    return []

def convert_point_obj(pos, map_cfg, vb_info):
    if not pos or "x" not in pos or "z" not in pos:
        return None
    vb_min_x, vb_min_y, vb_width, vb_height = vb_info
    x, y, z = float(pos["x"]), float(pos.get("y", 0)), float(pos["z"])
    px, py = ingame_to_svg_pixels(x, z, map_cfg, vb_min_x, vb_min_y, vb_width, vb_height)
    floor = determine_floor(x, y, z, map_cfg)
    rotation = map_cfg.get("coordinateRotation", 0)
    scale_x, offset_x, scale_y, offset_y = tuple(map_cfg.get("transform"))
    lx, ly = to_leaflet_coords(x, z, rotation, scale_x, offset_x, scale_y, offset_y)
    sat_py = ly
    return {"px": px, "py": py, "sat_px": round(lx, 2), "sat_py": round(sat_py, 2), "floor": floor, "ingame": {"x": x, "y": y, "z": z}}

def build_master_json():
    calib_list = load_json_safe(CALIB_JSON, [])
    marker_raw = load_json_safe(MAPS_JSON, {})
    tasks_raw = load_json_safe(TASKS_JSON, {})
    items_raw = load_json_safe(ITEMS_JSON, {})
    traders_raw = load_json_safe(TRADERS_JSON, {})
    wiki_quests_list = load_json_safe(WIKI_QUESTS_JSON, [])
    quest_items_names = load_json_safe(os.path.join(DATA_DIR, "quest_items_names.json"), {})

    tr_de = {}
    tr_en = {}
    for src in [marker_raw, tasks_raw, items_raw, traders_raw]:
        tr_de.update(flatten_translations(src))
        tr_en.update(flatten_translations(src))

    for path in [MAPS_DE_JSON, TASKS_DE_JSON, ITEMS_DE_JSON, TRADERS_DE_JSON]:
        tr_de.update(flatten_translations(load_json_safe(path)))
    for path in [MAPS_EN_JSON, TASKS_EN_JSON, ITEMS_EN_JSON, TRADERS_EN_JSON]:
        tr_en.update(flatten_translations(load_json_safe(path)))

    _hex_key_re = re.compile(r"^[0-9a-f]{24}\s+\w+$", re.I)

    def t_de(key, fallback=None):
        if not key:
            return fallback or ""
        val = tr_de.get(key)
        if isinstance(val, str) and val.strip() and not _hex_key_re.match(val.strip()):
            return val.strip()
        fb = (fallback or "").strip()
        return "" if _hex_key_re.match(fb) else (fb or key)

    def t_en(key, fallback=None):
        if not key:
            return fallback or ""
        val = tr_en.get(key)
        if isinstance(val, str) and val.strip() and not _hex_key_re.match(val.strip()):
            return val.strip()
        fb = (fallback or "").strip()
        return "" if _hex_key_re.match(fb) else (fb or key)
    traders_by_id = {}
    for tr in extract_items_list(traders_raw, "traders"):
        if isinstance(tr, dict) and tr.get("id"):
            tid = tr["id"]
            raw_name = tr.get("name", tid)
            traders_by_id[tid] = {
                "id": tid,
                "name_de": t_de(raw_name, raw_name),
                "name_en": t_en(raw_name, raw_name),
                "imageLink": tr.get("imageLink")
            }

    items_by_id = {}
    for it in extract_items_list(items_raw, "items"):
        if isinstance(it, dict) and it.get("id"):
            iid = it["id"]
            raw_name = it.get("name", iid)
            raw_short = it.get("shortName", raw_name)
            traders_offer = []
            for offer in it.get("buyFromTrader", []):
                tr_id = offer.get("trader", "")
                tr_name = traders_by_id.get(tr_id, {}).get("name_en", tr_id)
                lvl = offer.get("minTraderLevel", 1)
                price = offer.get("priceRUB") or offer.get("price")
                traders_offer.append(f"{tr_name} LL{lvl}" + (f" ({price:,} ₽)" if price else ""))

            items_by_id[iid] = {
                "id": iid,
                "name_de": t_de(raw_name, raw_name),
                "name_en": t_en(raw_name, raw_name),
                "shortName_de": t_de(raw_short, raw_short),
                "shortName_en": t_en(raw_short, raw_short),
                "avg24hPrice": it.get("avg24hPrice"),
                "iconLink": it.get("iconLink"),
                "wikiLink": it.get("wikiLink"),
                "traders": traders_offer,
                "questRewards": [],
                "mapSpawns": []
            }

    wiki_by_title = {}
    for wq in wiki_quests_list:
        if isinstance(wq, dict) and wq.get("Name"):
            wiki_by_title[wq["Name"].strip().lower()] = wq

    tasks_list = extract_items_list(tasks_raw, "tasks")
    task_names_by_id = {}
    for task in tasks_list:
        if isinstance(task, dict) and task.get("id"):
            raw_tname = task.get("name", task["id"])
            tname_de = t_de(raw_tname, raw_tname)
            tname_en = t_en(raw_tname, raw_tname)
            task_names_by_id[task["id"]] = {"de": tname_de, "en": tname_en}

            rewards = task.get("finishRewards") or {}
            for rew in rewards.get("items", []):
                rid = rew.get("item") if isinstance(rew, dict) else rew
                if rid in items_by_id:
                    items_by_id[rid]["questRewards"].append({"de": tname_de, "en": tname_en})
            for unl in rewards.get("offerUnlock", []):
                uid = unl.get("item") if isinstance(unl, dict) else None
                if uid in items_by_id:
                    tr_id = unl.get("trader", "")
                    tr_name = traders_by_id.get(tr_id, {}).get("name_en", tr_id)
                    lvl = unl.get("level", 1)
                    items_by_id[uid]["traders"].append(f"{tr_name} LL{lvl} (nach Quest: {tname_en})")

    calib_by_norm = {}
    for entry in calib_list:
        norm = entry.get("normalizedName")
        inner = entry.get("maps", [])
        if norm and inner:
            planar_cfg = next((m for m in inner if m.get("projection") == "planar" and m.get("transform")), None)
            calib_by_norm[norm] = planar_cfg or next(iter(inner))

    SVG_NAME_MAP = {
        "customs": "Customs.svg",
        "woods": "Woods.svg",
        "shoreline": "Shoreline.svg",
        "interchange": "Interchange.svg",
        "reserve": "Reserve.svg",
        "lighthouse": "Lighthouse.svg",
        "streets-of-tarkov": "StreetsOfTarkov.svg",
        "ground-zero": "GroundZero.svg",
        "ground-zero-21": "GroundZero.svg",
        "factory": "Factory.svg",
        "night-factory": "Factory.svg",
        "the-lab": "Labs.svg",
        "terminal": "Terminal.svg",
        "the-labyrinth": "Labyrinth.svg",
        "icebreaker": "Icebreaker.svg",
        "end-of-the-line": "EndOfTheLine.svg"
    }

    BP_DOC_IDS = {
        # Season 1 (KORD BREACH)
        "6a317b9692cfdcddcb02a58e",
        "6a31807f17005505b70d5827",
        "6a3181f178450ec91c0ea1aa",
        "6a31824878450ec91c0ea1ae",
        "6a31828557705071410ca00e",
        "6a3182b72fd891345e047eef",
        "6a3182dc6cd8de21cf0a3a7d",
        "6a31830dde69ceafd805afa0",
        # Season 2 (UNTAR Control)
        "6aede7f3179ad57c2e08dc67",
        "6aede7f459cabf487f9259ad",
        "6aede7f52510c33996f99bd6",
        "6aede7f6c40bc141ae6e05f8",
        "6aede7f7493dd60fdd6aec84",
        "6aede7f80d6d8715ffecbd7d",
        "6aede7f95a386fe500765966",
        "6aede7fa93dc8cb89cdfb5df",
    }
    marker_maps = extract_items_list(marker_raw, "maps")
    map_names_by_id = {}
    for mp in marker_maps:
        if isinstance(mp, dict) and mp.get("id"):
            rname = mp.get("name", mp.get("normalizedName", mp["id"]))
            map_names_by_id[mp["id"]] = {
                "de": t_de(rname, rname),
                "en": t_en(rname, rname)
            }
    master_data = {}

    for m in marker_maps:
        if not isinstance(m, dict):
            continue
        norm_name = m.get("normalizedName")
        map_id = m.get("id")
        raw_map_name = m.get("name", norm_name)
        map_name_de = t_de(raw_map_name, raw_map_name)
        map_name_en = t_en(raw_map_name, raw_map_name)

        map_cfg = calib_by_norm.get(norm_name)
        if not map_cfg or not map_cfg.get("transform") or not map_cfg.get("bounds"):
            print(f"Überspringe '{map_name_en}' (keine SVG-Kalibrierungsdaten vorhanden).")
            continue

        svg_url = map_cfg.get("svgPath", "")
        svg_filename = os.path.basename(svg_url) if svg_url else SVG_NAME_MAP.get(norm_name, f"{map_name_en}.svg")
        svg_path = find_file_in_svg_dir(svg_filename)

        if not svg_path:
            print(f"Warnung: SVG-Datei '{svg_filename}' für '{map_name_en}' nicht gefunden.")
            continue

        tree = ET.parse(svg_path)
        root = tree.getroot()
        viewbox = root.attrib.get("viewBox", "0 0 1000 1000")
        vb_info = tuple(float(v) for v in viewbox.replace(",", " ").split())

        EXTRACT_RULES = [
            # --- Sonderkarten: Icebreaker, Labyrinth, Terminal ---
            (["helicopter", "hubschrauber"] if norm_name == "icebreaker" else [],
             "Requires shooting a Green Flare high into the sky inside the signal area (1 per player; no insurance on Icebreaker).",
             "Benötigt eine grüne Signalpatrone hoch in den Himmel im Signalbereich (1 pro Spieler; keine Versicherung auf Icebreaker)."),
            (["the way up", "weg nach oben"] if norm_name == "the-labyrinth" else [],
             "Timed Extract: Only opens 15 minutes after raid start (audible door-opening sound).",
             "Zeitgesteuerter Extract: Öffnet erst 15 Minuten nach Raid-Start (hörbares Türöffnungs-Geräusch)."),
            (["ariadne"] if norm_name == "the-labyrinth" else [],
             "Requires the Ariadne symbol key.",
             "Benötigt den Ariadne-Symbolschlüssel (Ariadne symbol key)."),
            (["zubr"] if norm_name == "terminal" else [],
             "Single-use boat (3-5 seats depending on raid player count; 3-min timer; must carry Secure container Alpha-1 if brought).",
             "Einmaliges Boot (3-5 Plätze je nach Spieleranzahl; 3-Min.-Timer; Secure Container Alpha-1 muss mitgeführt werden)."),

            # --- Red Rebel / Paracord ---
            (["cliff descent", "mountain pass", "climber", "gebirgspass"],
             "Requires Paracord + Red Rebel Ice Pick (no armored rig equipped).",
             "Benötigt Paracord + Red Rebel Eispickel (keine gepanzerte Weste angelegt)."),

            # --- Kein Rucksack ---
            (["manhole", "kanalschacht", "hole in the fence", "loch im zaun", "ventilation shaft", "lüftungsschacht"],
             "No Backpack Extract: You must drop or wear no backpack to extract here.",
             "Kein-Rucksack-Extract: Du darfst keinen Rucksack tragen, um hier zu extrahieren."),

            # --- Gepanzerter Zug (getrennt nach Karte) ---
            (["armored train", "gepanzerter zug"] if norm_name == "reserve" else [],
             "Timed Extract (Reserve): Arrives between 16 and 12 min left (honks twice), stays for 7 min, then departs.",
             "Zeitgesteuerter Extract (Reserve): Kommt zwischen 16 und 12 Min. Restzeit an (2x Hupen), bleibt 7 Min. und fährt dann ab."),
            (["armored train", "gepanzerter zug"] if norm_name == "lighthouse" else [],
             "Timed Extract (Lighthouse): Arrives between 20 and 15 min left (honks twice), stays for 7 min, then departs.",
             "Zeitgesteuerter Extract (Lighthouse): Kommt zwischen 20 und 15 Min. Restzeit an (2x Hupen), bleibt 7 Min. und fährt dann ab."),
            (["armored train", "gepanzerter zug"],
             "Timed Extract: Arrives late in the raid (honks twice), stays for 7 min, then departs before raid end.",
             "Zeitgesteuerter Extract: Kommt spät im Raid an (2x Hupen), bleibt 7 Min. und fährt vor Raid-Ende ab."),

            # --- Fahrzeug-Extracts (V-Ex) ---
            (["v-ex", "vehicle", "fahrzeug"],
             "Paid Vehicle Extract (5,000 - 40,000 ₽ depending on Fence karma; single-use, max 4 players).",
             "Kostenpflichtiger Auto-Extract (5.000 - 40.000 ₽ je nach Fence-Karma; einmalig, max. 4 Spieler)."),

            # --- Koop-Extracts (PMC + Scav) ---
            (["coop", "co-op", "scav camp", "friend from the west", "railway bridge", "pinewood", "spooky", "landing stage", "scav lands", "side tunnel", "boiler room basement"],
             "Co-op Extract: Requires both a PMC and a Scav standing in the zone simultaneously.",
             "Koop-Extract: Benötigt gleichzeitig einen PMC und einen Scav in der Zone."),

            # --- Grüne Signalpatrone (Flare) ---
            (["flare", "mira", "klimov", "railroad passage"],
             "Requires firing a Green Signal Flare high into the sky inside the signal area before entering.",
             "Benötigt eine grüne Signalpatrone / Leuchtpistole hoch in den Himmel im Signalbereich vor dem Betreten."),

            # --- Secret Exfils mit Code-Notiz oder Minenfeld-Karte ---
            (["smugglers' boat", "smuggler's boat", "smugglers' bunker", "zb-1012", "schmugglerboot", "schmugglerbunker"],
             "Secret Extract: Requires finding the 'Note with code word Voron' (or 'Adaptation') in-raid.",
             "Geheimer Extract: Benötigt die 'Notiz mit Codewort Voron' (oder 'Adaptation') aus dem Raid."),
            (["smugglers' passage", "smuggler's passage", "schmugglerpassage"],
             "Secret Extract: Requires finding the 'Note with code word Ark' in-raid.",
             "Geheimer Extract: Benötigt die 'Notiz mit Codewort Ark' aus dem Raid."),
            (["tartowers", "verkaufsbüro"],
             "Secret Extract: Requires finding the 'Note with code word Adaptation' in-raid.",
             "Geheimer Extract: Benötigt die 'Notiz mit Codewort Adaptation' aus dem Raid."),
            (["smuggler's basement", "smugglers' basement", "schmugglerkeller"],
             "Secret Extract: Requires finding the 'Note with code word Onyx' in-raid.",
             "Geheimer Extract: Benötigt die 'Notiz mit Codewort Onyx' aus dem Raid."),
            (["mountain bunker", "bergbunker"],
             "Secret Extract: Requires finding the 'Note with code word Heartbeat' in-raid.",
             "Geheimer Extract: Benötigt die 'Notiz mit Codewort Heartbeat' aus dem Raid."),
            (["exit to woods", "ausgang nach woods", "passage to the lake", "durchgang zum see", "railway bridge to tarkov"],
             "Secret Extract: Requires finding the corresponding Minefield Map in-raid.",
             "Geheimer Extract: Benötigt die passende Minenfeld-Karte (Minefield Map) aus dem Raid."),

            # --- Strom / Schalter / Keycard ---
            (["sewage conduit", "abwasserkanal"],
             "Requires activating the water pump switch in the basement first (~80s drain time).",
             "Benötigt vorheriges Aktivieren des Wasserpumpen-Schalters im Untergeschoss (ca. 80s Abpumpzeit)."),
            (["power", "elevator", "aufzug", "hermetic", "bunker", "safe room", "d-2", "d2", "hangar gate", "parking gate", "zb-1013"],
             "Requires activating a power switch / lever or keycard beforehand (may trigger raiders/alarm).",
             "Benötigt vorheriges Aktivieren eines Stromschalters / Hebels oder einer Keycard (kann Raider/Alarm auslösen)."),

            # --- Bedingte Extracts (Grüner Rauch / Scheinwerfer / Feuer) ---
            (["zb-014", "zb-016", "factory far corner", "old gas", "alte tankstelle", "ruaf", "pier boat", "bootssteg"],
             "Conditional Extract: Only open when green smoke, spotlight, or fire is active at the exit.",
             "Bedingter Extract: Nur offen, wenn grüner Rauch, Scheinwerfer oder Feuer am Ausgang aktiv ist."),
        ]

        clean_extracts = []
        for ext in m.get("extracts", []):
            pos = ext.get("position")
            outline_pts = ext.get("outline", [])
            if not pos and outline_pts:
                pos = {
                    "x": sum(p["x"] for p in outline_pts) / len(outline_pts),
                    "y": sum(p.get("y", 0) for p in outline_pts) / len(outline_pts),
                    "z": sum(p["z"] for p in outline_pts) / len(outline_pts)
                }
            conv = convert_point_obj(pos, map_cfg, vb_info)
            if conv:
                poly_px = [convert_point_obj(p, map_cfg, vb_info) for p in outline_pts]
                raw_ext_name = ext.get("name", "")
                ext_name_de = t_de(raw_ext_name, raw_ext_name)
                ext_name_en = t_en(raw_ext_name, raw_ext_name)
                ext_floor = conv["floor"]
                if map_cfg.get("key") == "factory" and pos and -1.0 <= pos.get("y", 0) < 4.5:
                    ext_floor = "Ground_Floor"
                elif raw_ext_name in ("lab_Hangar_Gate", "lab_Parking_Gate"):
                    ext_floor = "First_Level"
                raw_req = ext.get("requirements") or ""
                raw_tip = ext.get("tip") or ""
                req_de = t_de(raw_req, raw_req)
                req_en = t_en(raw_req, raw_req)
                tip_de = t_de(raw_tip, raw_tip)
                tip_en = t_en(raw_tip, raw_tip)
                low_check = f"{raw_ext_name} {ext_name_en} {ext_name_de}".lower()
                for keys_list, rule_en, rule_de in EXTRACT_RULES:
                    if any(k in low_check for k in keys_list):
                        if not req_en:
                            req_en = rule_en
                        if not req_de:
                            req_de = rule_de
                        break
                clean_extracts.append({
                    "id": ext.get("id"),
                    "name_de": ext_name_de,
                    "name_en": ext_name_en,
                    "requirements_de": req_de,
                    "requirements_en": req_en,
                    "tip_de": tip_de,
                    "tip_en": tip_en,
                    "faction": ext.get("faction"),
                    "px": conv["px"],
                    "py": conv["py"],
                    "sat_px": conv["sat_px"],
                    "sat_py": conv["sat_py"],
                    "floor": ext_floor,
                    "polygon": [{"px": p["px"], "py": p["py"]} for p in poly_px if p]
                })

        if norm_name == "terminal" and not clean_extracts:
            pier_sp = next(
                (sp for sp in m.get("spawns", []) if "vsrfexit33" in (sp.get("zoneName") or "").lower()),
                None
            )
            pier_conv = convert_point_obj(pier_sp.get("position"), map_cfg, vb_info) if pier_sp else None
            clean_extracts.append({
                "id": "terminal_zubr_boat_manual",
                "name_de": "Zubr-Boot (Pier)",
                "name_en": "Zubr Boat (Pier)",
                "requirements_de": "Einmaliges Boot (3-5 Plätze je nach Spieleranzahl; 3-Min.-Timer; Secure Container Alpha-1 muss mitgeführt werden).",
                "requirements_en": "Single-use boat (3-5 seats depending on raid player count; 3-min timer; must carry Secure container Alpha-1 if brought).",
                "tip_de": "Startet am Pier (Zone2VSRFExit33) im Süden von Terminal nach dem Story-Finale.",
                "tip_en": "Departs from the southern pier (Zone2VSRFExit33) of Terminal after completing the main story sequence.",
                "faction": "pmc",
                "px": pier_conv["px"] if pier_conv else round(vb_info[0] + vb_info[2] * 0.52, 2),
                "py": pier_conv["py"] if pier_conv else round(vb_info[1] + vb_info[3] * 0.88, 2),
                "sat_px": pier_conv["sat_px"] if pier_conv else 0,
                "sat_py": pier_conv["sat_py"] if pier_conv else 0,
                "floor": "Ground_Level",
                "polygon": []
            })

        clean_transits = []
        for tr in m.get("transits", []):
            pos = tr.get("position")
            outline_pts = tr.get("outline", [])
            if not pos and outline_pts:
                pos = {
                    "x": sum(p["x"] for p in outline_pts) / len(outline_pts),
                    "y": sum(p.get("y", 0) for p in outline_pts) / len(outline_pts),
                    "z": sum(p["z"] for p in outline_pts) / len(outline_pts)
                }
            conv = convert_point_obj(pos, map_cfg, vb_info)
            if conv:
                dest_raw = tr.get("map")
                dest_id = dest_raw.get("id") if isinstance(dest_raw, dict) else dest_raw
                dest_names = map_names_by_id.get(dest_id, {"de": str(dest_id), "en": str(dest_id)})
                raw_desc = tr.get("description", "")
                clean_transits.append({
                    "id": tr.get("id"),
                    "name_de": f"Transit → {dest_names['de']}",
                    "name_en": f"Transit → {dest_names['en']}",
                    "description_de": t_de(raw_desc, "") or "Ab 1 Min. nach Raid-Start aktiv (20s Timer). Sperrt normale Extracts; Items können gegen Rubel ins Stash geschickt werden (behalten FiR).",
                    "description_en": t_en(raw_desc, "") or "Available 1 min after raid start (20s timer). Locks normal extracts; items can be sent to stash for Roubles (keeps FiR).",
                    "px": conv["px"],
                    "py": conv["py"],
                    "sat_px": conv["sat_px"],
                    "sat_py": conv["sat_py"],
                    "floor": conv["floor"]
                })

        clean_bp_docs = []
        for spot in m.get("lootLoose", []):
            spot_items = spot.get("items", [])
            matched_docs = [items_by_id[iid] for iid in spot_items if iid in BP_DOC_IDS and iid in items_by_id]
            if matched_docs:
                conv = convert_point_obj(spot.get("position"), map_cfg, vb_info)
                if conv:
                    clean_bp_docs.append({
                        "docs": matched_docs,
                        "px": conv["px"],
                        "py": conv["py"],
                        "sat_px": conv["sat_px"],
                        "sat_py": conv["sat_py"],
                        "floor": conv["floor"]
                    })
            for iid in spot_items:
                if iid in items_by_id and items_by_id[iid].get("wikiLink") and "key" in items_by_id[iid]["wikiLink"].lower():
                    conv = convert_point_obj(spot.get("position"), map_cfg, vb_info)
                    if conv:
                        items_by_id[iid]["mapSpawns"].append({
                            "mapKey": norm_name,
                            "mapName_de": map_name_de,
                            "mapName_en": map_name_en,
                            "px": conv["px"],
                            "py": conv["py"],
                            "sat_px": conv["sat_px"],
                            "sat_py": conv["sat_py"],
                            "floor": conv["floor"]
                        })
        clean_spawns = []
        for sp in m.get("spawns", []):
            conv = convert_point_obj(sp.get("position"), map_cfg, vb_info)
            if conv:
                clean_spawns.append({
                    "zoneName": sp.get("zoneName"),
                    "sides": sp.get("sides"),
                    "categories": sp.get("categories"),
                    "px": conv["px"],
                    "py": conv["py"],
                    "sat_px": conv["sat_px"],
                    "sat_py": conv["sat_py"],
                    "floor": conv["floor"]
                })

        FACTORY_EXIT_KEY_ID = "5448ba0b4bdc2d02308b456c"
        clean_locks = []
        for lk in m.get("locks", []):
            conv = convert_point_obj(lk.get("position"), map_cfg, vb_info)
            if not conv or (conv["px"] == 0 and conv["py"] == 0):
                continue
            key_raw = lk.get("key")
            key_id = key_raw.get("id") if isinstance(key_raw, dict) else key_raw
            if key_id == FACTORY_EXIT_KEY_ID and norm_name not in ("factory", "night-factory", "customs"):
                continue
            key_info = items_by_id.get(key_id, {"id": key_id}) if key_id else None
            clean_locks.append({
                "lockType": lk.get("lockType"),
                "needsPower": lk.get("needsPower"),
                "key": key_info,
                "px": conv["px"],
                "py": conv["py"],
                "sat_px": conv["sat_px"],
                "sat_py": conv["sat_py"],
                "floor": conv["floor"]
            })

        spawns_lookup = {}
        for sp in clean_spawns:
            z = (sp.get("zoneName") or "").lower()
            if z and z not in spawns_lookup:
                spawns_lookup[z] = sp

        clean_bosses = []
        for b in m.get("bosses", []):
            b_copy = dict(b)
            raw_bname = b.get("name") or (b.get("boss", {}).get("name") if isinstance(b.get("boss"), dict) else "")
            b_copy["name_de"] = t_de(raw_bname, raw_bname)
            b_copy["name_en"] = t_en(raw_bname, raw_bname)

            resolved_locs = []
            for loc in b.get("spawnLocations", []):
                z_name = loc.get("name") or loc.get("spawnKey") or ""
                z_low = z_name.lower()
                pts = loc.get("positions", [])

                if pts:
                    avg_pos = {
                        "x": sum(p["x"] for p in pts) / len(pts),
                        "y": sum(p.get("y", 0) for p in pts) / len(pts),
                        "z": sum(p["z"] for p in pts) / len(pts)
                    }
                    conv = convert_point_obj(avg_pos, map_cfg, vb_info)
                    if conv:
                        resolved_locs.append({
                            "name": z_name,
                            "chance": loc.get("chance"),
                            "px": conv["px"],
                            "py": conv["py"],
                            "sat_px": conv["sat_px"],
                            "sat_py": conv["sat_py"],
                            "floor": conv["floor"]
                        })
                else:
                    matched = spawns_lookup.get(z_low)
                    if not matched:
                        clean_key = z_low.replace("zone", "")
                        for sk, sv in spawns_lookup.items():
                            if clean_key and clean_key in sk:
                                matched = sv
                                break
                    if matched:
                        resolved_locs.append({
                            "name": z_name,
                            "chance": loc.get("chance"),
                            "px": matched["px"],
                            "py": matched["py"],
                            "sat_px": matched["sat_px"],
                            "sat_py": matched["sat_py"],
                            "floor": matched["floor"]
                        })

            b_copy["resolvedLocations"] = resolved_locs
            clean_bosses.append(b_copy)

        clean_quests = []
        for task in tasks_list:
            if not isinstance(task, dict):
                continue
            task_id = task.get("id")
            raw_tname = task.get("name", "")
            task_name_de = t_de(raw_tname, raw_tname)
            task_name_en = t_en(raw_tname, raw_tname)

            trader_val = task.get("trader")
            trader_id = trader_val.get("id") if isinstance(trader_val, dict) else trader_val
            trader_info = traders_by_id.get(trader_id, {"id": trader_id, "name_de": str(trader_id), "name_en": str(trader_id)})

            prereqs = []
            for req in task.get("taskRequirements", []):
                req_task = req.get("task", {})
                req_id = req_task.get("id") if isinstance(req_task, dict) else req_task
                if req_id in task_names_by_id:
                    prereqs.append({
                        "taskId": req_id,
                        "name_de": task_names_by_id[req_id]["de"],
                        "name_en": task_names_by_id[req_id]["en"]
                    })

            wiki_entry = wiki_by_title.get(task_name_en.strip().lower(), {})
            wiki_guide = wiki_entry.get("Guide", "")
            wiki_url = wiki_entry.get("URL", "")
            local_images = get_local_quest_images(task_name_en)

            for obj in task.get("objectives", []):
                obj_id = obj.get("id")
                raw_desc = obj.get("description", "")
                desc_de = t_de(raw_desc, raw_desc)
                desc_en = t_en(raw_desc, raw_desc)

                needed_keys = []
                seen_key_ids = set()

                def collect_keys_recursive(node):
                    if isinstance(node, str) and node in items_by_id and node not in seen_key_ids:
                        seen_key_ids.add(node)
                        needed_keys.append(items_by_id[node])
                    elif isinstance(node, dict):
                        kid = node.get("id")
                        if kid and kid in items_by_id and kid not in seen_key_ids:
                            seen_key_ids.add(kid)
                            needed_keys.append(items_by_id[kid])
                        for v in node.values():
                            collect_keys_recursive(v)
                    elif isinstance(node, list):
                        for item in node:
                            collect_keys_recursive(item)

                collect_keys_recursive(obj.get("neededKeys"))
                collect_keys_recursive(obj.get("requiredKeys"))

                raw_req_items = []
                if obj.get("type") in ("plantItem", "mark", "useItem", "placeBeacon") or obj.get("markerItem"):
                    for field in ("markerItem", "item", "items", "useAny"):
                        val = obj.get(field)
                        if isinstance(val, str):
                            raw_req_items.append(val)
                        elif isinstance(val, dict) and val.get("id"):
                            raw_req_items.append(val["id"])
                        elif isinstance(val, list):
                            for entry in val:
                                if isinstance(entry, str):
                                    raw_req_items.append(entry)
                                elif isinstance(entry, dict) and entry.get("id"):
                                    raw_req_items.append(entry["id"])

                resolved_req_items = []
                for iid in dict.fromkeys(raw_req_items):
                    if iid in items_by_id:
                        it_info = dict(items_by_id[iid])
                        it_info["count"] = obj.get("count", 1) or 1
                        resolved_req_items.append(it_info)

                raw_handover_ids = []
                for field in ("item", "items", "questItem"):
                    val = obj.get(field)
                    if isinstance(val, str):
                        raw_handover_ids.append(val)
                    elif isinstance(val, dict) and val.get("id"):
                        raw_handover_ids.append(val["id"])
                    elif isinstance(val, list):
                        for entry in val:
                            if isinstance(entry, str):
                                raw_handover_ids.append(entry)
                            elif isinstance(entry, dict) and entry.get("id"):
                                raw_handover_ids.append(entry["id"])

                qi_raw = obj.get("questItem")
                qi_id = qi_raw.get("id") if isinstance(qi_raw, dict) else (qi_raw if isinstance(qi_raw, str) else "")
                resolved_handover_items = []
                for iid in dict.fromkeys(raw_handover_ids):
                    if iid in items_by_id:
                        it_info = dict(items_by_id[iid])
                        it_info["count"] = obj.get("count", 1) or 1
                        resolved_handover_items.append(it_info)
                    elif qi_id and iid == qi_id:
                        cdn_base = "https" + ":" + "//assets.tarkov." + "dev/"
                        qi_cached = quest_items_names.get(iid, {})
                        raw_q_de = qi_cached.get("name_de") or (qi_raw.get("name") if isinstance(qi_raw, dict) else "") or t_de(f"{iid} Name", "") or t_de(f"{iid} name", "")
                        raw_q_en = qi_cached.get("name_en") or (qi_raw.get("name") if isinstance(qi_raw, dict) else "") or t_en(f"{iid} Name", "") or t_en(f"{iid} name", "")
                        if raw_q_de.lower().endswith(" name") or raw_q_de == iid:
                            raw_q_de = ""
                        if raw_q_en.lower().endswith(" name") or raw_q_en == iid:
                            raw_q_en = ""
                        resolved_handover_items.append({
                            "id": iid,
                            "name_de": raw_q_de or desc_de,
                            "name_en": raw_q_en or desc_en,
                            "count": 1,
                            "iconLink": (qi_raw.get("iconLink") if isinstance(qi_raw, dict) else "") or f"{cdn_base}{iid}-icon.webp"
                        })

                base_quest_meta = {
                    "taskId": task_id,
                    "taskName_de": task_name_de,
                    "taskName_en": task_name_en,
                    "minPlayerLevel": task.get("minPlayerLevel"),
                    "kappaRequired": task.get("kappaRequired"),
                    "lightkeeperRequired": task.get("lightkeeperRequired"),
                    "trader": trader_info,
                    "prerequisites": prereqs,
                    "objectiveId": obj_id,
                    "description_de": desc_de,
                    "description_en": desc_en,
                    "neededKeys": needed_keys,
                    "requiredItems": resolved_req_items,
                    "handoverItems": resolved_handover_items,
                    "wikiGuide": wiki_guide,
                    "wikiUrl": wiki_url,
                    "wikiImages": local_images
                }
                FLOOR_OVERRIDES = {
                    ("streets-of-tarkov", "watching you"): "1st_Floor",
                    ("factory", "claustrophobia"): "Underground",
                    ("reserve", "no place for renegades"): "Bunkers",
                    ("reserve", "safe corridor"): "Bunkers",
                }
                added_for_this_map = False
                for zone in obj.get("zones", []):
                    z_map = zone.get("map")
                    is_match = (
                        (isinstance(z_map, str) and z_map == map_id) or
                        (isinstance(z_map, dict) and (z_map.get("normalizedName") == norm_name or z_map.get("id") == map_id))
                    )
                    if is_match:
                        pos = zone.get("position")
                        outline = zone.get("outline", [])
                        if not pos and outline:
                            pos = {
                                "x": sum(p["x"] for p in outline) / len(outline),
                                "y": min(p.get("y", 0) for p in outline),
                                "z": sum(p["z"] for p in outline) / len(outline)
                            }
                        conv = convert_point_obj(pos, map_cfg, vb_info)
                        if conv:
                            poly_px = [convert_point_obj(p, map_cfg, vb_info) for p in outline]
                            z_floor = "Third_Floor" if (map_cfg.get("key") == "factory" and pos and 5.2 <= pos.get("y", 0) < 6.2) else conv["floor"]
                            if len(outline) >= 3 and norm_name not in ("the-lab", "the-labyrinth", "icebreaker") and z_floor not in ("Underground", "Bunkers", "Basement"):
                                span_x = max(p["x"] for p in outline) - min(p["x"] for p in outline)
                                span_z = max(p["z"] for p in outline) - min(p["z"] for p in outline)
                                if max(span_x, span_z) >= 25.0:
                                    z_floor = map_cfg.get("svgLayer") or "Ground_Level"
                            ov_floor = FLOOR_OVERRIDES.get((norm_name, task_name_en.strip().lower()))
                            if ov_floor:
                                z_floor = ov_floor
                            entry = dict(base_quest_meta)
                            entry.update({
                                "zoneId": zone.get("id"),
                                "px": conv["px"],
                                "py": conv["py"],
                                "sat_px": conv["sat_px"],
                                "sat_py": conv["sat_py"],
                                "floor": z_floor,
                                "polygon": [{"px": p["px"], "py": p["py"], "sat_px": p["sat_px"], "sat_py": p["sat_py"]} for p in poly_px if p]
                            })
                            clean_quests.append(entry)
                            added_for_this_map = True

                for loc in obj.get("possibleLocations", []):
                    l_map = loc.get("map")
                    is_match = (
                        (isinstance(l_map, str) and l_map == map_id) or
                        (isinstance(l_map, dict) and (l_map.get("normalizedName") == norm_name or l_map.get("id") == map_id))
                    )
                    if is_match:
                        for p in loc.get("positions", []):
                            conv = convert_point_obj(p, map_cfg, vb_info)
                            if conv:
                                entry = dict(base_quest_meta)
                                entry.update({
                                    "px": conv["px"],
                                    "py": conv["py"],
                                    "sat_px": conv["sat_px"],
                                    "sat_py": conv["sat_py"],
                                    "floor": FLOOR_OVERRIDES.get((norm_name, task_name_en.strip().lower()), conv["floor"]),
                                    "polygon": []
                                })
                                clean_quests.append(entry)
                                added_for_this_map = True

                if not added_for_this_map:
                    obj_maps = obj.get("maps") or []
                    task_map = task.get("map")
                    has_any_coords = bool(obj.get("zones") or obj.get("possibleLocations"))
                    matches_obj_map = any(
                        (isinstance(om, str) and om == map_id) or
                        (isinstance(om, dict) and (om.get("normalizedName") == norm_name or om.get("id") == map_id))
                        for om in obj_maps
                    )
                    matches_task_map = (
                        not obj_maps and not has_any_coords and (
                            (isinstance(task_map, str) and task_map == map_id) or
                            (isinstance(task_map, dict) and (task_map.get("normalizedName") == norm_name or task_map.get("id") == map_id))
                        )
                    )
                    if matches_obj_map or matches_task_map:
                        entry = dict(base_quest_meta)
                        entry.update({
                            "px": None,
                            "py": None,
                            "sat_px": None,
                            "sat_py": None,
                            "floor": map_cfg.get("svgLayer") or "Ground_Level",
                            "polygon": []
                        })
                        clean_quests.append(entry)

        clean_labels = []
        for lbl in map_cfg.get("labels") or []:
            txt = (lbl.get("text") or "").strip()
            pos_raw = lbl.get("position")
            if not txt or not pos_raw:
                continue
            if isinstance(pos_raw, dict):
                pos_dict = pos_raw
            elif isinstance(pos_raw, (list, tuple)) and len(pos_raw) >= 2:
                pos_dict = {"x": pos_raw[0], "y": pos_raw[1] if len(pos_raw) >= 3 else 0, "z": pos_raw[-1]}
            else:
                continue
            conv = convert_point_obj(pos_dict, map_cfg, vb_info)
            if not conv:
                continue
            lbl_floor = ""
            top_y = lbl.get("top")
            bot_y = lbl.get("bottom")
            if top_y is not None and bot_y is not None:
                lbl_floor = determine_floor(float(pos_dict["x"]), (float(top_y) + float(bot_y)) / 2.0, float(pos_dict["z"]), map_cfg)
            clean_labels.append({
                "text": txt,
                "px": conv["px"],
                "py": conv["py"],
                "sat_px": conv["sat_px"],
                "sat_py": conv["sat_py"],
                "size": lbl.get("size") or 100,
                "rotation": lbl.get("rotation") or 0,
                "floor": lbl_floor
            })

        btr_stops_out, btr_route_out = [], []
        for st in m.get("btrStops") or []:
            conv = convert_point_obj(st, map_cfg, vb_info)
            if conv:
                raw_st = st.get("name") or ""
                st_de = t_de(raw_st, raw_st.split("/")[-2] if "/" in raw_st else raw_st)
                st_en = t_en(raw_st, raw_st.split("/")[-2] if "/" in raw_st else raw_st)
                btr_stops_out.append({
                    "name_de": f"BTR: {st_de}" if st_de else "BTR Stop",
                    "name_en": f"BTR: {st_en}" if st_en else "BTR Stop",
                    "px": conv["px"],
                    "py": conv["py"],
                    "sat_px": conv["sat_px"],
                    "sat_py": conv["sat_py"],
                    "floor": conv["floor"]
                })

        SWITCH_LABELS = {
            "ae4bdfc1fc5b30100701158b56ae4d20840e0550": ("ZB-1013 Power Switch", "ZB-1013 Stromschalter", "Aktiviert den Strom für den ZB-1013 Bunker-Extract im Untergeschoss der Festung.", "Activates power for the ZB-1013 bunker extract underneath Fortress."),
            "989f65d4cd4d4cd9e49fa6254fe97cb1d0e4f72d": ("Lightkeeper Outer Door Switch", "Lightkeeper Äußerer Türschalter", "Öffnet das äußere Tor am Leuchtturm-Übergang (mit kodiertem DSP-Transmitter).", "Opens the outer gate at the Lighthouse bridge (requires encoded DSP transmitter)."),
            "a7e6ca8bfddbc8335d7a16e9d9416e794e1db598": ("Lightkeeper Inner Door Switch", "Lightkeeper Innerer Türschalter", "Öffnet die innere Sicherheitstür im Leuchtturm.", "Opens the inner security door inside the Lighthouse."),
            "2c4a9ff1d031afefbd0965b189f58e3834cdb367": ("Hermetic Bunker Lever", "Hermetic-Bunker Hebel", "Aktiviert den Bunkeralarm und öffnet den Bunker Hermetic Door Extract (4 Min. Zeitfenster, kann Raider spawnen).", "Triggers the bunker alarm and opens Bunker Hermetic Door extract (4 min timer, may spawn Raiders)."),
            "9cad024bc31223f02f7296c3cb1834c5f6fa2fe2": ("D-2 Power Lever", "D-2 Stromschalter", "Schaltet den Strom im Kommandobunker ein, damit das Tor am D-2 Extract geöffnet werden kann.", "Turns on bunker power so the D-2 extract gate can be opened."),
            "fa1f22e776e4724582eb1dbb18ae864a9303cc5a": ("D-2 Gate Button", "D-2 Tor-Knopf", "Öffnet die schwere Schleusentür direkt vor dem D-2 Extract (benötigt D-2 Strom).", "Opens the heavy blast door in front of the D-2 extract (requires D-2 power)."),
            "b6ebc39ee29cb6659334df309194b696bbfef555": ("Power Station Switch", "Kraftwerk Stromschalter", "Aktiviert den Strom im gesamten Einkaufszentrum (für Kiba, #11SR, #21WS & Alarm).", "Turns on power across the entire mall (for Kiba, #11SR, #21WS & alarm)."),
            "6b9023f26446d73433823e872e6d69688083beaf": ("Mall Alarm Console", "Alarm-Konsole", "Schaltet den Alarm im Einkaufszentrum aus.", "Turns off the mall alarm."),
            "7850544cf54bb60c9d259b6b0583f53082637bf3": ("Kiba Alarm Console", "Kiba Alarm-Konsole", "Deaktiviert den Alarm für den Kiba-Waffenladen (benötigt Strom).", "Disables the Kiba gun store alarm (requires power)."),
            "42d13e53ae13417e3ee1dab2606e9b2fa4ff6147": ("Saferoom #11SR Switch", "Saferoom #11SR Schalter", "Öffnet den geheimen Saferoom-Extract im Parkhaus (benötigt #11SR Keycard + Strom).", "Opens the secret Saferoom extract in the parking garage (requires #11SR keycard + power)."),
            "5173fd12df8e7445613e130233e235a94d94b70d": ("Restroom Flush Switch (#11SR)", "Toiletten-Schalter (#11SR)", "Versteckter Schalter im Klo für die #11SR Saferoom-Tür.", "Hidden restroom flush switch for the #11SR Saferoom door."),
            "a91897cf1f9ab86c1376fec5fdf8a921e491a1a4": ("Container #21WS Switch", "Container #21WS Schalter", "Schalter im Container für die #21WS Keycard.", "Switch inside the container for the #21WS keycard."),
            "bcfc84e5f79404bd840676050525ec5e44cfbb76": ("Chamber 4: Shotgun Trap Button", "Kammer 4: Schrotflinten-Fallen-Knopf", "Entschärft die tödliche Schrotflinten-Falle an der Ausgangstür von Spawn-Kammer 4 (liegt hinter der Key 04 Tür).", "Disarms the lethal shotgun trap at Spawn Chamber 4's exit door (located behind the Key 04 door)."),
            "0f6a9ab8c77afe7609feaec4e2053c9e709a632f": ("Chamber 2: Steam Valve Wheel", "Kammer 2: Dampf-Ventil-Handrad", "Stellt den tödlichen Dampf am Ausgang von Spawn-Kammer 2 ab (Handrad aus dem 2. Stock einsetzen).", "Shuts off the lethal steam at Spawn Chamber 2's exit (attach valve handwheel from 2nd floor)."),
            "a0296ed1d29971b48190ab776b8940c57a56d4cd": ("Chamber 5: Drawbridge Lever", "Kammer 5: Zugbrücken-Hebel", "Lässt die Zugbrücke über die Giftpfütze in Spawn-Kammer 5 herunter (liegt hinter dem Gasbrenner-Schloss).", "Lowers the drawbridge across the toxic puddle in Spawn Chamber 5 (located behind the blowtorch lock)."),
            "6bfdec06869b8a511144243c319bbe63d18cb888": ("Chamber 5: Blowtorch Lock (Drawbridge)", "Kammer 5: Gasbrenner-Schloss (Zugbrücke)", "Schloss der runden Tür mit dem BBQ-S43 Gasbrenner aufbrennen, dahinter Hebel für Zugbrücke ziehen.", "Melt the round door lock with a BBQ-S43 blowtorch, then pull the lever behind it to lower the drawbridge."),
            "a8cb8a737ec186cd836b43128170e854b8bab750": ("Chamber 3: Blowtorch Lock", "Kammer 3: Gasbrenner-Schloss", "Mit einem BBQ-S43 Gasbrenner aufbrennen (Spawn-Kammer 3).", "Melt open using a BBQ-S43 blowtorch (Spawn Chamber 3)."),
            "eda11d87828854f6793e072a937bcd7e0b02ff8c": ("Alarm Switch #07", "Alarmschalter #07", "Interaktiver Schalter zum Deaktivieren des Alarms / der Falle.", "Interactive switch to disable the alarm / trap."),
            "e7096cec97efb58f59f78f048792235f89318a94": ("Sewage Conduit Pump Switch", "Abwasserkanal Pumpen-Schalter", "Pumpt das Wasser für den Sewage Conduit Extract ab (ca. 80 Sek. Wartezeit).", "Drains the water for the Sewage Conduit extract (~80 sec wait time)."),
            "d5f297a1f5aee9dc19f1e4f54946850b99dca5e9": ("Lab Alarm Disable Switch", "Lab Alarm-Deaktivierung", "Schaltet den ausgebrochenen Raider-Alarm im Labor ab.", "Disables the triggered Raider alarm in The Lab."),
            "014e9122e0fad99bcff6f93161712c3c6e1a2a75": ("Parking Gate Power Switch", "Parking Gate Stromschalter", "Schaltet den Strom für das Parking Gate (Garagentor-Extract) im Labor ein.", "Turns on power for the Parking Gate extract in The Lab."),
            "72848c177c54e2913e7d0259f23fba929d14ebf5": ("Hangar Gate Control Switch", "Hangar Gate Steuerschalter", "Öffnet das große Hangar Gate (kann Raider spawnen und löst den Hangar-Alarm aus).", "Opens the large Hangar Gate extract (may spawn Raiders and triggers the hangar alarm)."),
            "d1d16f043cea7be35b2729c5e1e1dd648c6dee13": ("Parking Gate Control Switch", "Parking Gate Steuerschalter", "Öffnet das Parking Gate im Garagenbereich (kann Raider spawnen und löst Alarm aus).", "Opens the Parking Gate extract in the garage area (may spawn Raiders and triggers alarm)."),
            "40ec0101fbf68e6d1b762a72080b9b9b9c91f6f1": ("Main Elevator Power Switch", "Hauptaufzug Stromschalter", "Aktiviert den Strom für den Hauptaufzug-Extract im Untergeschoss (Technical Level).", "Activates power for the Main Elevator extract on Technical Level."),
            "8e6aa12e37d1b09a56e1ae19ab203832b0e78df9": ("Medical Block Elevator Power Switch", "Med-Block Aufzug Stromschalter", "Aktiviert den Strom für den Medical Block Elevator Extract.", "Activates power for the Medical Block Elevator extract."),
            "558a518a272f611d2e6879b917adb407f428977f": ("Medical Block Elevator Call Button", "Med-Block Aufzug-Knopf", "Ruft den Aufzug im Medizin-Trakt und startet die Extraktion (benötigt Strom).", "Calls the elevator in the Medical Block and starts extraction (requires power)."),
            "911ef57b76415c1d42fdba3b5c8fdb587dd229a7": ("Cargo Elevator Power Switch", "Lastenaufzug Stromschalter", "Aktiviert den Strom für den Cargo Elevator Extract im Untergeschoss.", "Activates power for the Cargo Elevator extract on Technical Level."),
            "89170f110a27deb607f63b2382f28c25ba75e861": ("Cargo Elevator Call Button", "Lastenaufzug-Knopf", "Ruft den Lastenaufzug und startet die Extraktion (benötigt Strom).", "Calls the Cargo Elevator and starts extraction (requires power)."),
            "07fe694c3915c1363b5fa1faa604c68fe5849aba": ("Hangar Gate Power Console", "Hangar Gate Stromkonsole", "Aktiviert die Stromversorgung für die Hangar-Gate-Steuerung.", "Enables power supply for the Hangar Gate controls."),
            "a948c3ba250ffcaaa508230d0b3392bf09cb6964": ("Sewage Drain Control Button", "Abwasserkanal Ablauf-Knopf", "Startet den Abpumpvorgang am Abwasserkanal-Becken.", "Starts draining the water basin at Sewage Conduit."),
            "c39cf1e7caac3b830c00b539ee12dfddeb061e2b": ("Lab Sub-Level Power Switch", "Untergeschoss Stromschalter", "Aktiviert die Stromversorgung im technischen Untergeschoss.", "Activates power supply on the technical sub-level."),
            "5077fd224eb1bb588b65e4d3c0b4b5719bdebb66": ("Main Elevator Call Button", "Hauptaufzug-Knopf", "Ruft den Hauptaufzug und startet die Extraktion (benötigt Strom).", "Calls the Main Elevator and starts extraction (requires power)."),
            "5e017c1cab122d7b6dcccf32f6d7fdb152aa7027": ("Weapon Testing Area Power Switch", "Waffentest-Bereich Stromschalter", "Schaltet den Strom für den Weapon Testing Bereich im Labor ein.", "Turns on power for the Weapon Testing area in The Lab."),
            "12dd87073c4b87b68021b02411c9693ade31daa7": ("Alarm Switch #09 (Labyrinth)", "Alarmschalter #09 (Labyrinth)", "Schaltet den ausgebrochenen Labyrinth-Alarm ab oder öffnet die innere Sektortür.", "Disables the triggered Labyrinth alarm or unlocks the inner sector gate."),
            "31585af9b0359fc01725db4910068dec4886e008": ("Alarm Switch #10 (Labyrinth)", "Alarmschalter #10 (Labyrinth)", "Schaltet den ausgebrochenen Labyrinth-Alarm ab oder öffnet die innere Sektortür.", "Disables the triggered Labyrinth alarm or unlocks the inner sector gate."),
            "1f0c24f32701e18d03b80d023db457e07f1cd04b": ("Alarm Switch #11 (Labyrinth)", "Alarmschalter #11 (Labyrinth)", "Schaltet den ausgebrochenen Labyrinth-Alarm ab oder öffnet die innere Sektortür.", "Disables the triggered Labyrinth alarm or unlocks the inner sector gate."),
            "8f955feb9400b5a67957b76d5c853b5431517b0d": ("Alarm Switch #12 (Labyrinth)", "Alarmschalter #12 (Labyrinth)", "Schaltet den ausgebrochenen Labyrinth-Alarm ab oder öffnet die innere Sektortür.", "Disables the triggered Labyrinth alarm or unlocks the inner sector gate."),
            "2fb7f57dc84885d93bace8137115b29d42ad2f70": ("Alarm Switch #08 (Labyrinth)", "Alarmschalter #08 (Labyrinth)", "Schaltet den ausgebrochenen Labyrinth-Alarm ab oder öffnet die innere Sektortür.", "Disables the triggered Labyrinth alarm or unlocks the inner sector gate."),
            "826f3ecfc95273700aec28b1a61eaa470a6ebc90": ("Chamber 1: Toxic Pool Drain Button", "Kammer 1: Giftbecken-Abpump-Knopf", "Pumpt das tödliche Giftbecken in Spawn-Kammer 1 ab (liegt hinter der Key 01 Tür).", "Drains the lethal toxic pool in Spawn Chamber 1 (located behind the Key 01 door)."),
        }

        clean_switches = []
        for sw in m.get("switches") or []:
            conv = convert_point_obj(sw.get("position"), map_cfg, vb_info)
            if not conv:
                continue
            sid = sw.get("id") or ""
            raw_sw = sw.get("name") or ""
            if sid in SWITCH_LABELS:
                sw_en, sw_de, sw_tip_de, sw_tip_en = SWITCH_LABELS[sid]
            else:
                low_sw = raw_sw.lower()
                if "power" in low_sw or "electric" in low_sw:
                    sw_en, sw_de = "Power Switch", "Stromschalter"
                elif "alarm" in low_sw:
                    sw_en, sw_de = "Alarm Switch", "Alarmschalter"
                elif "pump" in low_sw or "water" in low_sw:
                    sw_en, sw_de = "Water Pump Switch", "Wasserpumpen-Schalter"
                elif "call_button" in low_sw:
                    sw_en, sw_de = "Elevator Call Button", "Aufzug-Rufknopf"
                elif "floor_button" in low_sw:
                    sw_en, sw_de = "Elevator Floor Button", "Aufzug-Etagenknopf"
                elif "exfil" in low_sw or "gates" in low_sw:
                    sw_en, sw_de = "Extract Gate Switch", "Extract-Torschalter"
                elif "interactive_button" in low_sw:
                    num = raw_sw.split("_")[-1]
                    sw_en, sw_de = f"Alarm Switch #{num}", f"Alarmschalter #{num}"
                    sw_tip_de, sw_tip_en = "", ""
                elif "radio" in low_sw:
                    num = re.search(r"(\d+)", raw_sw)
                    tag = f" #{num.group(1)}" if num else ""
                    sw_en, sw_de = f"Radio / Speaker Switch{tag}", f"Radio- / Lautsprecher-Schalter{tag}"
                    sw_tip_de = "Interaktiver Radio-Schalter (schaltet Musik oder Durchsagen vor Ort ein/aus)."
                    sw_tip_en = "Interactive radio switch (toggles local music or loudspeaker audio on/off)."
                elif "designstuff" in low_sw:
                    num = re.search(r"(\d+)", raw_sw)
                    tag = f" #{int(num.group(1))}" if num else ""
                    sw_en, sw_de = f"Interactive Prop Switch{tag}", f"Interaktiver Umgebungs-Schalter{tag}"
                    sw_tip_de = "Interaktiver Knopf / Schalter in der Umgebung (Licht, Sound oder Deko-Effekt)."
                    sw_tip_en = "Interactive environment button / switch (light, sound, or decorative effect)."
                else:
                    sw_en = raw_sw.replace("switch_", "").replace("_", " ").strip()
                    sw_de = sw_en
                    sw_tip_de, sw_tip_en = "", ""
            clean_switches.append({
                "id": sid,
                "name_en": sw_en,
                "name_de": sw_de,
                "tip_de": sw_tip_de,
                "tip_en": sw_tip_en,
                "px": conv["px"],
                "py": conv["py"],
                "sat_px": conv["sat_px"],
                "sat_py": conv["sat_py"],
                "floor": conv["floor"]
            })

        if norm_name == "the-labyrinth":
            LAB_PUZZLE_ITEMS = {
                "67ab3d4b83869afd170fdd3f": ("Spawn: BBQ-S43 Blowtorch", "Fundort: BBQ-S43 Gasbrenner", "Möglicher Spawn für den BBQ-S43 Gasbrenner (brennt die runden Schlösser in Kammer 3 & 5 auf).", "Possible spawn for the BBQ-S43 blowtorch (melts the round door locks in Chambers 3 & 5)."),
                "678fa929819ddc4c350c0317": ("Spawn: Valve Handwheel", "Fundort: Ventil-Handrad", "Möglicher Spawn für das rote Ventil-Handrad (im 2. Stock von Kammer 2; stellt unten den Dampf ab).", "Possible spawn for the red valve handwheel (2nd floor of Chamber 2; shuts off the steam downstairs).")
            }
            for sp in m.get("lootLoose") or []:
                for iid in sp.get("items") or []:
                    if iid in LAB_PUZZLE_ITEMS:
                        conv = convert_point_obj(sp.get("position"), map_cfg, vb_info)
                        if conv:
                            p_en, p_de, p_tip_de, p_tip_en = LAB_PUZZLE_ITEMS[iid]
                            clean_switches.append({
                                "id": f"puzzle_{iid}",
                                "name_en": p_en,
                                "name_de": p_de,
                                "tip_de": p_tip_de,
                                "tip_en": p_tip_en,
                                "px": conv["px"],
                                "py": conv["py"],
                                "sat_px": conv["sat_px"],
                                "sat_py": conv["sat_py"],
                                "floor": conv["floor"]
                            })

        is_labs = (norm_name == "the-lab" or map_cfg.get("key") in ("labs", "the-lab"))
        master_data[norm_name] = {
            "id": map_id,
            "name_de": map_name_de,
            "name_en": map_name_en,
            "normalizedName": norm_name,
            "svgFile": svg_path.replace("\\", "/"),
            "viewBox": viewbox,
            "defaultFloor": "First_Level" if is_labs else ("Infirmary" if norm_name == "icebreaker" else (map_cfg.get("svgLayer") or "Ground_Level")),
            "floors": ["Technical_Level", "First_Level", "Second_Level"] if is_labs else [(l.get("svgLayer") or l.get("name", "")).replace(" ", "_") for l in map_cfg.get("layers", []) if (l.get("svgLayer") or l.get("name"))],
            "labels": clean_labels,
            "btrStops": btr_stops_out,
            "btrRoute": btr_route_out,
            "switches": clean_switches,
            "bosses": clean_bosses,
            "extracts": clean_extracts,
            "transits": clean_transits,
            "bpDocs": clean_bp_docs,
            "spawns": clean_spawns,
            "locks": clean_locks,
            "questObjectives": clean_quests
        }

        sat_meta_path = os.path.join(DATA_DIR, "SVG_Maps_Sat", "sat_meta.json")
        if os.path.exists(sat_meta_path):
            sat_meta_all = json.load(open(sat_meta_path, encoding="utf-8"))
            if norm_name in sat_meta_all:
                sm = sat_meta_all[norm_name]
                master_data[norm_name]["satSvgFile"] = sm["satSvgFile"]
                master_data[norm_name]["satViewBox"] = sm["satViewBox"]
                master_data[norm_name]["satTransform"] = sm["transform"]
                master_data[norm_name]["satRotation"] = sm["coordinateRotation"]

        print(f"Aufbereitet: {map_name_de:<20} | Extracts: {len(clean_extracts):<3} | Transits: {len(clean_transits):<2} | BP-Docs: {len(clean_bp_docs):<3} | Quests: {len(clean_quests)}")

    with open(OUT_MASTER_JSON, "w", encoding="utf-8") as f:
        json.dump(master_data, f, ensure_ascii=False, indent=2)

    print(f"\nFertig! Vollständige Master-Datei V2 gespeichert unter: '{OUT_MASTER_JSON}'")

if __name__ == "__main__":
    import subprocess, sys
    from nav_logger import get_logger, log_system_header
    log = get_logger("builder")
    log_system_header(log)
    build_master_json()
    log.info(f"Master JSON saved: {OUT_MASTER_JSON}")
    for hook in ("link_bp_images.py", "sync_bp_descriptions.py"):
        if os.path.exists(hook):
            print(f"\nStarte Nachbearbeitung: {hook} ...")
            subprocess.run([sys.executable, hook], check=False)