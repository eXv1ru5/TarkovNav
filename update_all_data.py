import os
import re
import io
import sys
import json
import time
import hashlib
import zipfile
import subprocess
from urllib.parse import unquote
from bs4 import BeautifulSoup
from curl_cffi import requests

os.system("")

RED = "\033[91m"
BOLD_RED = "\033[1;91m"
GRAY = "\033[90m"
RESET = "\033[0m"

DATA_DIR = "Tarkov_Map_Daten"
GAME_MODE = "pve"
MASTER_PATH = os.path.join(DATA_DIR, f"tarkov_master_maps_{GAME_MODE}.json")
MANUAL_PATH = os.path.join(DATA_DIR, "bp_manual_links.json")
WIKI_JSON = "tarkov_wiki_quests.json"
CACHE_JSON = ".wiki_checked_links.json"
GS_CACHE_JSON = ".gunsmith_cache.json"
SEC_CACHE_JSON = ".wiki_sections_cache.json"
QUEST_IMG_DIR = "Tarkov_Quest_Bilder"
GUNSMITH_ICON_DIR = os.path.join(QUEST_IMG_DIR, "Gunsmith_Icons")

FANDOM_HOST = "escapefromtarkov." + "fandom" + ".com"
WIKI_API = "https" + ":" + f"//{FANDOM_HOST}/api.php"
JSON_API = "https" + ":" + "//json." + "tarkov.dev"
SVG_ZIP_URL = "https" + ":" + "//github." + "com/the-hideout/tarkov-dev-svg-maps/archive/refs/heads/main.zip"

IGNORE_IMG_KEYWORDS = [
    "icon", "logo", "rouble", "dollar", "euro", "gp_coin", "exp",
    "prapor", "therapist", "skier", "peacekeeper", "mechanic",
    "ragman", "jaeger", "fence", "lightkeeper", "ref", "btr_driver",
    "kappa", "check", "cross", "wiki", "fandom", "placeholder", "stub"
]


def safe_win_name(name):
    return re.sub(r'[\\/*?:"<>|]', "", str(name)).strip().rstrip(". ")


def print_progress(current, total, label="", start_time=None, width=28):
    if total <= 0:
        return
    pct = min(100.0, (current / total) * 100.0)
    filled = int(round((current / total) * width))
    bar = f"{RED}{'█' * filled}{GRAY}{'░' * (width - filled)}{RESET}"
    eta_txt = ""
    if start_time and 0 < current < total:
        elapsed = time.time() - start_time
        rem = (elapsed / current) * (total - current)
        eta_txt = f" | ETA: ~{int(rem)}s"
    clean_lbl = " ".join(str(label).split())
    short_lbl = (clean_lbl[:36] + "…") if len(clean_lbl) > 37 else clean_lbl
    sys.stdout.write(f"\r  [{bar}] {BOLD_RED}{pct:5.1f}%{RESET} ({current}/{total}){eta_txt} | {short_lbl:<38}\033[K")
    sys.stdout.flush()
    if current >= total:
        print()


def backup_manual_overrides():
    if not os.path.exists(MASTER_PATH):
        return None
    d = json.load(open(MASTER_PATH, encoding="utf-8"))
    if "the-lab" in d and "bpDocs" in d["the-lab"]:
        manual = json.load(open(MANUAL_PATH, encoding="utf-8")) if os.path.exists(MANUAL_PATH) else {}
        manual.setdefault("the-lab", {})["_full_bpDocs"] = d["the-lab"]["bpDocs"]
        json.dump(manual, open(MANUAL_PATH, "w", encoding="utf-8"), ensure_ascii=False, indent=2)
    lab_cfg = {}
    if "the-lab" in d:
        for k in ("svgFile", "viewBox", "satSvgFile", "satViewBox"):
            if k in d["the-lab"]:
                lab_cfg[k] = d["the-lab"][k]
    return lab_cfg


def restore_manual_overrides(lab_cfg):
    if not os.path.exists(MASTER_PATH):
        return
    d = json.load(open(MASTER_PATH, encoding="utf-8"))
    if "the-lab" in d:
        if lab_cfg and lab_cfg.get("svgFile"):
            d["the-lab"].update(lab_cfg)
        elif os.path.exists(os.path.join(DATA_DIR, "SVG_Maps_Sat", "zoom_6", "the-lab.svg")):
            d["the-lab"]["svgFile"] = "Tarkov_Map_Daten/SVG_Maps_Sat/zoom_6/the-lab.svg"
            d["the-lab"]["viewBox"] = "0.0 0.0 175.0 175.0"
        json.dump(d, open(MASTER_PATH, "w", encoding="utf-8"), ensure_ascii=False, indent=2)


def update_tarkov_dev_all(session, lang="en", quick_api_only=False):
    print(f"\n{BOLD_RED}=== [A] Downloading {'tarkov.dev Quest/Item Data' if quick_api_only else 'SVG Maps, Calibration & tarkov.dev Data'} ==={RESET}")
    print("  Thanks to tarkov.dev & the-hideout for providing open-source map & quest data!")
    os.makedirs(DATA_DIR, exist_ok=True)
    if not quick_api_only:
        try:
            print("  [1/2] Downloading SVG map archive from GitHub...")
            zip_res = session.get(SVG_ZIP_URL, timeout=30)
            zip_res.raise_for_status()
            svg_folder = os.path.join(DATA_DIR, "SVG_Maps")
            with zipfile.ZipFile(io.BytesIO(zip_res.content)) as z:
                z.extractall(svg_folder)
            print(f"  {RED}[OK]{RESET} SVG maps extracted to '{svg_folder}'.")
        except Exception as e:
            print(f"  {RED}[!]{RESET} SVG ZIP skipped: {e}")

    try:
        cal_url = "https" + ":" + "//raw.githubusercontent" + ".com/the-hideout/tarkov-dev/main/src/data/maps.json"
        cal_res = session.get(cal_url, timeout=20)
        cal_res.raise_for_status()
        with open(os.path.join(DATA_DIR, "tarkov_dev_maps_calib.json"), "w", encoding="utf-8") as f:
            f.write(cal_res.text)
        print(f"  {RED}[OK]{RESET} tarkov_dev_maps_calib.json updated.")
    except Exception as e:
        print(f"  {RED}[!]{RESET} Calibration skipped: {e}")

    endpoints = []
    for api_mode, file_mode in (("pve", "pve"), ("regular", "pvp")):
        endpoints.extend([
            (f"{api_mode}/maps", f"map_marker_koordinaten_{file_mode}.json"),
            (f"{api_mode}/maps_en", f"maps_en_{file_mode}.json"),
            (f"{api_mode}/tasks", f"tasks_koordinaten_{file_mode}.json"),
            (f"{api_mode}/tasks_en", f"tasks_en_{file_mode}.json"),
            (f"{api_mode}/items", f"items_{file_mode}.json"),
            (f"{api_mode}/items_en", f"items_en_{file_mode}.json"),
            (f"{api_mode}/traders", f"traders_{file_mode}.json"),
            (f"{api_mode}/traders_en", f"traders_en_{file_mode}.json"),
        ])
        if lang == "de":
            endpoints.extend([
                (f"{api_mode}/maps_de", f"maps_de_{file_mode}.json"),
                (f"{api_mode}/tasks_de", f"tasks_de_{file_mode}.json"),
                (f"{api_mode}/items_de", f"items_de_{file_mode}.json"),
                (f"{api_mode}/traders_de", f"traders_de_{file_mode}.json"),
            ])

    print(f"  [2/2] Downloading {len(endpoints)} API datasets:")
    t0 = time.time()
    for idx, (ep, fname) in enumerate(endpoints, start=1):
        print_progress(idx, len(endpoints), fname, t0)
        out_p = os.path.join(DATA_DIR, fname)
        try:
            r = session.get(f"{JSON_API}/{ep}", timeout=25)
            if r.status_code == 200:
                with open(out_p, "w", encoding="utf-8") as f:
                    json.dump(r.json(), f, ensure_ascii=False, indent=2)
        except Exception:
            pass

    try:
        gql_url = "https" + ":" + "//api." + "tarkov.dev" + "/graphql"
        qi_en = session.post(gql_url, json={"query": "{ questItems(lang: en) { id name shortName } }"}, timeout=20).json()
        qi_de = session.post(gql_url, json={"query": "{ questItems(lang: de) { id name shortName } }"}, timeout=20).json()
        en_map = {x["id"]: x for x in qi_en.get("data", {}).get("questItems", []) if x.get("id")}
        de_map = {x["id"]: x for x in qi_de.get("data", {}).get("questItems", []) if x.get("id")}
        qi_merged = {}
        for qid_it, it_en in en_map.items():
            it_de = de_map.get(qid_it, {})
            qi_merged[qid_it] = {
                "name_en": it_en.get("name") or "",
                "name_de": it_de.get("name") or it_en.get("name") or "",
                "shortName_en": it_en.get("shortName") or "",
                "shortName_de": it_de.get("shortName") or it_en.get("shortName") or ""
            }
        if qi_merged:
            with open(os.path.join(DATA_DIR, "quest_items_names.json"), "w", encoding="utf-8") as f:
                json.dump(qi_merged, f, ensure_ascii=False, indent=2)
            print(f"  {RED}[OK]{RESET} {len(qi_merged)} official Quest Item names saved.")
    except Exception as e:
        print(f"  {RED}[!]{RESET} Quest items lookup skipped: {e}")
def update_wiki_quests_and_images(session, download_new_wiki_pages=True):
    print(f"\n{BOLD_RED}=== [B] Updating Escape from Tarkov Wiki Quests & Spot Images ==={RESET}")
    print("  Thanks to the Escape from Tarkov Wiki contributors (CC BY-SA 3.0) for guides & images!")
    os.makedirs(QUEST_IMG_DIR, exist_ok=True)
    os.makedirs(GUNSMITH_ICON_DIR, exist_ok=True)

    wiki_list = json.load(open(WIKI_JSON, encoding="utf-8")) if os.path.exists(WIKI_JSON) else []
    wiki_by_name = {q["Name"].strip().lower(): q for q in wiki_list if isinstance(q, dict) and q.get("Name")}
    cache_obj = json.load(open(CACHE_JSON, encoding="utf-8")) if os.path.exists(CACHE_JSON) else {}
    if isinstance(cache_obj, list):
        cache_obj = {"links": cache_obj, "no_images": [], "last_full_scan": time.time()}
    last_full = float(cache_obj.get("last_full_scan") or 0)
    recheck_old = (time.time() - last_full) > (14 * 86400)
    checked_set = set() if recheck_old else set(cache_obj.get("links", []))
    no_img_set = set(cache_obj.get("no_images", []))

    if download_new_wiki_pages:
        try:
            print("  Fetching quest list from Escape from Tarkov Wiki...")
            r = session.get(WIKI_API, params={"action": "parse", "page": "Quests", "prop": "links", "format": "json"}, timeout=20)
            if r.status_code == 429 or not r.text.lstrip().startswith("{"):
                raise ValueError(f"Rate-limited by Wiki (HTTP {r.status_code}) - try again in a few minutes")
            links = r.json().get("parse", {}).get("links", [])
            ignore = {"Quests", "Traders", "Hideout", "Kappa", "Lightkeeper", "Events", "Skill"}
            STORY_CHAPTERS = {
                "Tour", "Falling Skies", "They Are Already Here", "Batya",
                "Accidental Witness", "Blue Fire", "The Unheard",
                "The Labyrinth", "The Ticket", "Boreas"
            }
            story_low = {s.lower() for s in STORY_CHAPTERS}
            titles = sorted({l["*"] for l in links if l.get("ns") == 0 and "exists" in l and l.get("*") not in ignore} | STORY_CHAPTERS)
            new_titles = [t for t in titles if t.strip().lower() not in wiki_by_name and (t not in checked_set or t.strip().lower() in story_low)]
            if not new_titles:
                print(f"  {RED}[OK]{RESET} All Wiki quests are already up to date (cache active).")
            else:
                print(f"  Checking {len(new_titles)} new Wiki pages:")
                t0 = time.time()
                added_q = 0
                for idx, t in enumerate(new_titles, start=1):
                    print_progress(idx, len(new_titles), t, t0)
                    try:
                        pr = session.get(WIKI_API, params={"action": "parse", "page": t, "prop": "text", "format": "json"}, timeout=20)
                        html = pr.json().get("parse", {}).get("text", {}).get("*", "")
                        soup = BeautifulSoup(html, "html.parser")
                        infobox = soup.find(["table", "aside", "div"], class_=re.compile(r"infobox", re.I))
                        is_story = t.strip().lower() in story_low
                        has_objectives = bool(soup.find(id="Objectives"))
                        has_quest_sections = bool(soup.find(id="Rewards") or soup.find(id="Requirements") or infobox or is_story)
                        if not has_objectives or not has_quest_sections:
                            continue
                        q_info = {
                            "Name": t, "URL": "https" + ":" + f"//{FANDOM_HOST}/wiki/{t.replace(' ', '_')}",
                            "Infobox": ({"Given by": "Story Chapter"} if is_story else {}),
                            "Requirements": [], "Objectives": [], "Rewards": [], "Guide": ""
                        }
                        if infobox:
                            for row in infobox.find_all("tr"):
                                lbl = row.find(["td", "th"], class_=re.compile(r"label", re.I)) or row.find("th")
                                val = row.find("td", class_=re.compile(r"content|value", re.I)) or (row.find_all("td")[-1] if row.find_all("td") else None)
                                if lbl and val and lbl != val:
                                    q_info["Infobox"][lbl.get_text(" ", strip=True)] = " | ".join(
                                        [ln.strip() for ln in val.get_text("\n").split("\n") if ln.strip()]
                                    )
                            for item in infobox.find_all(class_=re.compile(r"pi-data", re.I)):
                                lbl = item.find(class_=re.compile(r"pi-data-label", re.I))
                                val = item.find(class_=re.compile(r"pi-data-value", re.I))
                                if lbl and val:
                                    q_info["Infobox"][lbl.get_text(" ", strip=True)] = " | ".join(
                                        [ln.strip() for ln in val.get_text("\n").split("\n") if ln.strip()]
                                    )
                        content = soup.find("div", class_="mw-parser-output")
                        if content:
                            cur = ""
                            secs = {"Requirements": [], "Objectives": [], "Rewards": [], "Guide": []}
                            for el in content.children:
                                if el.name == "h2":
                                    hl = el.find("span", class_="mw-headline")
                                    if hl:
                                        cur = hl.get_text(strip=True)
                                elif cur in secs and el.name in ("p", "ul", "ol", "div"):
                                    if el.name in ("ul", "ol"):
                                        for li in el.find_all("li", recursive=False):
                                            sub_ul = li.find(["ul", "ol"])
                                            if sub_ul:
                                                sub_txt = " ".join(s.get_text(" ", strip=True) for s in sub_ul.find_all("li"))
                                                main_clone = BeautifulSoup(str(li), "html.parser")
                                                for u in main_clone.find_all(["ul", "ol"]):
                                                    u.decompose()
                                                main_txt = main_clone.get_text(" ", strip=True)
                                                secs[cur].append(f"{main_txt} {sub_txt}".strip())
                                            else:
                                                secs[cur].append(li.get_text(" ", strip=True))
                                    else:
                                        tx = el.get_text(" ", strip=True)
                                        if tx:
                                            secs[cur].append(tx)
                            q_info.update({
                                "Requirements": secs["Requirements"], "Objectives": secs["Objectives"],
                                "Rewards": secs["Rewards"], "Guide": "\n".join(secs["Guide"])
                            })
                        wiki_list.append(q_info)
                        wiki_by_name[t.strip().lower()] = q_info
                        added_q += 1
                        time.sleep(0.15)
                    except Exception:
                        pass
                checked_set.update(new_titles)
                print(f"  {RED}[OK]{RESET} {added_q} new quests saved.")
            for q in wiki_list:
                if isinstance(q, dict) and q.get("Name"):
                    q["URL"] = "https" + ":" + f"//{FANDOM_HOST}/wiki/{q['Name'].replace(' ', '_')}"
            json.dump(wiki_list, open(WIKI_JSON, "w", encoding="utf-8"), ensure_ascii=False, indent=2)
        except Exception as e:
            print(f"  {RED}[!]{RESET} Wiki scan skipped: {e}")

    existing_folders = {
        f.lower() for f in os.listdir(QUEST_IMG_DIR)
        if os.path.isdir(os.path.join(QUEST_IMG_DIR, f))
        and any(x.lower().endswith((".png", ".jpg", ".jpeg", ".webp")) for x in os.listdir(os.path.join(QUEST_IMG_DIR, f)))
    }
    all_q_names = sorted({q["Name"] for q in wiki_list if isinstance(q, dict) and q.get("Name")})
    missing_img_quests = [
        q for q in all_q_names
        if safe_win_name(q).lower() not in existing_folders
        and (safe_win_name(q) + " (quest)").lower() not in existing_folders
        and q not in no_img_set
    ]
    if not missing_img_quests:
        print(f"  {RED}[OK]{RESET} All quest image folders are already up to date (cache active).")
    else:
        print(f"  Checking spot images for {len(missing_img_quests)} quests:")
        t0 = time.time()
        dl_imgs = 0
        rate_limited = 0
        for idx, qn in enumerate(missing_img_quests, start=1):
            print_progress(idx, len(missing_img_quests), qn, t0)
            try:
                ir = session.get(WIKI_API, params={"action": "parse", "page": qn, "prop": "images", "redirects": 1, "format": "json"}, timeout=15)
                if ir.status_code == 429 or not ir.text.lstrip().startswith("{"):
                    rate_limited += 1
                    if rate_limited <= 3:
                        time.sleep(5)
                        ir = session.get(WIKI_API, params={"action": "parse", "page": qn, "prop": "images", "redirects": 1, "format": "json"}, timeout=15)
                    if ir.status_code == 429 or not ir.text.lstrip().startswith("{"):
                        from nav_logger import get_logger
                        get_logger("updater").warning(f"Wiki image rate-limited on '{qn}' (HTTP {ir.status_code})")
                        if rate_limited == 4:
                            print(f"\n  {RED}[!]{RESET} Wiki rate-limited (HTTP {ir.status_code}) - wait a few minutes and run Mode 1 again.")
                        continue
                raw_imgs = ir.json().get("parse", {}).get("images", [])
                ftitles = [
                    "File:" + im for im in raw_imgs[:50]
                    if any(im.lower().endswith(e) for e in (".png", ".jpg", ".jpeg", ".webp"))
                    and not any(bad in im.lower() for bad in IGNORE_IMG_KEYWORDS)
                ]
                if not ftitles:
                    no_img_set.add(qn)
                    continue
                ur = session.get(WIKI_API, params={"action": "query", "titles": "|".join(ftitles), "prop": "imageinfo", "iiprop": "url", "format": "json"}, timeout=15)
                if not ur.text.lstrip().startswith("{"):
                    continue
                upages = ur.json().get("query", {}).get("pages", {})
                fld = os.path.join(QUEST_IMG_DIR, safe_win_name(qn))
                os.makedirs(fld, exist_ok=True)
                for p in upages.values():
                    fn = safe_win_name(p.get("title", "").replace("File:", ""))
                    ii = p.get("imageinfo") or [{}]
                    u = ii[0].get("url", "") if ii else ""
                    if fn and u:
                        fp = os.path.join(fld, fn)
                        if not os.path.exists(fp):
                            with open(fp, "wb") as f:
                                f.write(session.get(u, timeout=15).content)
                            dl_imgs += 1
                time.sleep(0.25)
            except Exception:
                pass
        print(f"  {RED}[OK]{RESET} {dl_imgs} new location images downloaded.")

    json.dump({"links": sorted(checked_set), "no_images": sorted(no_img_set), "last_full_scan": time.time() if (recheck_old or not last_full) else last_full}, open(CACHE_JSON, "w", encoding="utf-8"), ensure_ascii=False)
def fetch_gunsmith_shopping_lists(session, master_data):
    print(f"\n{BOLD_RED}=== [C] Fetching & Linking Gunsmith Shopping Lists ==={RESET}")
    os.makedirs(GUNSMITH_ICON_DIR, exist_ok=True)
    gunsmith_names = sorted({
        o["taskName_en"]
        for m in master_data.values()
        for o in m.get("questObjectives", [])
        if "gunsmith" in (o.get("taskName_en") or "").lower()
    })

    cache = json.load(open(GS_CACHE_JSON, encoding="utf-8")) if os.path.exists(GS_CACHE_JSON) else {}
    todo_gs = [q for q in gunsmith_names if not cache.get(q)]
    t0 = time.time()
    for idx, qname in enumerate(todo_gs, start=1):
        print_progress(idx, len(todo_gs), qname, t0)
        try:
            r = session.get(WIKI_API, params={"action": "parse", "page": qname, "prop": "text", "format": "json"}, timeout=20)
            html = r.json().get("parse", {}).get("text", {}).get("*", "")
            soup = BeautifulSoup(html, "html.parser")
            parts = []
            for table in soup.find_all("table", class_="wikitable"):
                headers = [th.get_text(" ", strip=True).lower() for th in table.find_all("th")]
                if not any("attachment" in h or "part" in h or "item" in h for h in headers):
                    continue
                if not any("sold by" in h or "loyalty" in h for h in headers):
                    continue
                for tr_el in table.find_all("tr")[1:]:
                    tds = tr_el.find_all(["td", "th"])
                    if len(tds) < 3:
                        continue
                    img_tag = tds[0].find("img")
                    img_url = (img_tag.get("data-src") or img_tag.get("src") or "") if img_tag else ""
                    if img_url.startswith("//"):
                        img_url = "https:" + img_url
                    img_url = re.sub(r"/revision/latest.*$", "/revision/latest", img_url)
                    part_name = tds[1].get_text(" ", strip=True)
                    if not part_name:
                        continue
                    sold_by = "\n".join(tds[2].stripped_strings) if len(tds) > 2 else ""
                    loyalty = "\n".join(tds[3].stripped_strings) if len(tds) > 3 else ""
                    local_icon = ""
                    if img_url.startswith("http"):
                        m_ext = re.search(r"\.(png|jpg|jpeg|webp)", img_url, re.I)
                        ext = "." + m_ext.group(1).lower() if m_ext else ".png"
                        fname = safe_win_name(part_name)[:80] + ext
                        fpath = os.path.join(GUNSMITH_ICON_DIR, fname)
                        if not os.path.exists(fpath):
                            try:
                                ir = session.get(img_url, timeout=15)
                                if ir.status_code == 200:
                                    with open(fpath, "wb") as f:
                                        f.write(ir.content)
                            except Exception:
                                pass
                        if os.path.exists(fpath):
                            local_icon = f"Tarkov_Quest_Bilder/Gunsmith_Icons/{fname}"
                    parts.append({"name": part_name, "icon": local_icon, "soldBy": sold_by, "loyalty": loyalty})
                if parts:
                    break
            cache[qname] = parts
            time.sleep(0.15)
        except Exception:
            pass

    if todo_gs:
        json.dump(cache, open(GS_CACHE_JSON, "w", encoding="utf-8"), ensure_ascii=False, indent=2)

    total_parts = sum(len(cache.get(q, [])) for q in gunsmith_names)
    print(f"  {RED}[OK]{RESET} {total_parts} Gunsmith parts linked across {len(gunsmith_names)} quests (cache active).")
    for m in master_data.values():
        for o in m.get("questObjectives", []):
            qn = o.get("taskName_en")
            if qn in cache and cache[qn]:
                o["buildParts"] = cache[qn]
def fetch_structured_wiki_galleries(session, master_data):
    print(f"\n{BOLD_RED}=== [E] Structuring Multi-Spot Galleries by Wiki Sections ==={RESET}")
    targets = sorted({
        o["taskName_en"]
        for m in master_data.values()
        for o in m.get("questObjectives", [])
        if o.get("taskName_en") and len(o.get("wikiImages") or []) >= 4 and "gunsmith" not in o.get("taskName_en", "").lower()
    })
    cache = json.load(open(SEC_CACHE_JSON, encoding="utf-8")) if os.path.exists(SEC_CACHE_JSON) else {}
    done_sec = set(cache.get("__checked__", []))
    todo_sec = [q for q in targets if q not in done_sec]
    t0 = time.time()

    for idx, qname in enumerate(todo_sec, start=1):
        print_progress(idx, len(todo_sec), qname, t0)
        try:
            r = session.get(WIKI_API, params={"action": "parse", "page": qname, "prop": "text", "redirects": 1, "format": "json"}, timeout=20)
            html = r.json().get("parse", {}).get("text", {}).get("*", "")
            soup = BeautifulSoup(html, "html.parser")
            content = soup.find("div", class_="mw-parser-output")
            if not content:
                continue
            fld_name = safe_win_name(qname)
            fld_path = os.path.join(QUEST_IMG_DIR, fld_name)
            if not os.path.isdir(fld_path):
                continue
            local_files = {f.lower(): f for f in os.listdir(fld_path)}
            sections = []
            cur_sec = "General"
            cur_imgs = []
            for el in content.descendants:
                if el.name in ("h2", "h3", "h4"):
                    hl = el.find("span", class_="mw-headline")
                    title_txt = (hl.get_text(" ", strip=True) if hl else el.get_text(" ", strip=True)).strip()
                    if title_txt and title_txt.lower() not in ("requirements", "objectives", "rewards", "trivia", "behind the scenes", "references", "gallery"):
                        if cur_imgs:
                            sections.append({"section": cur_sec, "images": cur_imgs})
                            cur_imgs = []
                        cur_sec = title_txt
                elif el.name == "img":
                    if el.find_parent("table", class_="va-infobox"):
                        continue
                    raw_u = el.get("data-src") or el.get("src") or ""
                    if not raw_u or raw_u.startswith("data:"):
                        continue
                    clean_u = raw_u.split("/revision/")
                    fn_raw = clean_u[0].split("/")[-1]
                    fn_decoded = safe_win_name(unquote(fn_raw)).lower()
                    matched = local_files.get(fn_decoded)
                    if not matched:
                        for lf_low, lf_real in local_files.items():
                            if fn_decoded and (fn_decoded in lf_low or lf_low in fn_decoded):
                                matched = lf_real
                                break
                    if matched:
                        fig = el.find_parent(["figure", "div"])
                        cap_el = fig.find(["figcaption", "div"], class_=re.compile(r"caption|thumbcaption", re.I)) if fig else None
                        cap = cap_el.get_text(" ", strip=True) if cap_el else (el.get("alt") or "").strip()
                        if cap.lower() == matched.lower():
                            cap = ""
                        src_rel = f"{QUEST_IMG_DIR}/{fld_name}/{matched}"
                        if not any(x["src"] == src_rel for x in cur_imgs):
                            cur_imgs.append({"src": src_rel, "caption": cap})
            if cur_imgs:
                sections.append({"section": cur_sec, "images": cur_imgs})
            if len(sections) >= 2 or (sections and any(x["caption"] for s in sections for x in s["images"])):
                cache[qname] = sections
            time.sleep(0.12)
        except Exception:
            pass

    if todo_sec:
        done_sec.update(todo_sec)
        cache["__checked__"] = sorted(done_sec)
        json.dump(cache, open(SEC_CACHE_JSON, "w", encoding="utf-8"), ensure_ascii=False, indent=2)

    struct_cnt = sum(1 for k in cache if k != "__checked__")
    print(f"  {RED}[OK]{RESET} {struct_cnt} quests structured by Wiki sections & captions (cache active).")
    for m in master_data.values():
        for o in m.get("questObjectives", []):
            qn = o.get("taskName_en")
            if qn in cache and qn != "__checked__":
                o["wikiSections"] = cache[qn]
def enrich_no_map_and_images(master_data, session=None, mode="pve"):
    print(f"\n{BOLD_RED}=== [D] Linking Wiki Images & Building 'Any Location / No Map' ==={RESET}")
    wiki_list = json.load(open(WIKI_JSON, encoding="utf-8")) if os.path.exists(WIKI_JSON) else []
    wiki_by_low = {q.get("Name", "").strip().lower(): q for q in wiki_list if isinstance(q, dict)}
    tr_map = {
        "prapor": "54cb50c76803fa8b248b4571", "therapist": "54cb57776803fa99248b456e",
        "fence": "579dc571d53a0658a154fbec", "skier": "58330581ace78e27b8b10cee",
        "peacekeeper": "5935c25fb3acc3127c3d8cd9", "mechanic": "5a7c2eca46aef81a7ca2145d",
        "ragman": "5ac3b934156ae10c4430e83c", "jaeger": "5c0647fdd443bc2504c2d371",
        "lightkeeper": "638f541a29ffd1183d187f57", "btr driver": "656f0f98d80a697f855d34b1",
        "ref": "6617beeaa9cfa777ca915b7c"
    }

    names_cache_f = ".task_names_cache.json"
    names_map = json.load(open(names_cache_f, encoding="utf-8")) if os.path.exists(names_cache_f) else {}
    if not names_map and session:
        try:
            gql_url = "https" + ":" + "//api." + "tarkov.dev" + "/graphql"
            q_en = session.post(gql_url, json={"query": "{ tasks(lang: en, gameMode: pve) { id name } }"}, timeout=20).json()
            q_de = session.post(gql_url, json={"query": "{ tasks(lang: de, gameMode: pve) { id name } }"}, timeout=20).json()
            en_dict = {x["id"]: x["name"] for x in q_en.get("data", {}).get("tasks", [])}
            de_dict = {x["id"]: x["name"] for x in q_de.get("data", {}).get("tasks", [])}
            for k_id, v_en in en_dict.items():
                names_map[k_id] = {"en": v_en, "de": de_dict.get(k_id, v_en)}
            if names_map:
                json.dump(names_map, open(names_cache_f, "w", encoding="utf-8"), ensure_ascii=False, indent=2)
        except Exception:
            pass

    objs = []
    any_location_task_ids = set()

    t_koord_p = os.path.join(DATA_DIR, f"tasks_koordinaten_{mode}.json")
    t_de_p = os.path.join(DATA_DIR, f"tasks_de_{mode}.json")
    t_en_p = os.path.join(DATA_DIR, f"tasks_en_{mode}.json")
    if os.path.exists(t_koord_p):
        raw_t_data = json.load(open(t_koord_p, encoding="utf-8"))
        tasks_container = raw_t_data.get("data", {}).get("tasks") if isinstance(raw_t_data, dict) else raw_t_data
        all_tasks_iter = list(tasks_container.values()) if isinstance(tasks_container, dict) else (tasks_container if isinstance(tasks_container, list) else [])

        t_de = json.load(open(t_de_p, encoding="utf-8")).get("data", {}) if os.path.exists(t_de_p) else {}
        t_en = json.load(open(t_en_p, encoding="utf-8")).get("data", {}) if os.path.exists(t_en_p) else {}
        def _load_item_names(p):
            if not os.path.exists(p):
                return {}
            raw = json.load(open(p, encoding="utf-8")).get("data", {})
            if isinstance(raw, dict) and isinstance(raw.get("items"), list):
                return {x["id"]: x.get("name", "") for x in raw["items"] if isinstance(x, dict) and x.get("id")}
            return raw if isinstance(raw, dict) else {}

        it_de = _load_item_names(os.path.join(DATA_DIR, f"items_de_{mode}.json"))
        it_en = _load_item_names(os.path.join(DATA_DIR, f"items_en_{mode}.json"))
        it_icons = _load_item_names(os.path.join(DATA_DIR, f"items_{mode}.json"))
        already_ids = {o.get("taskId") for k, m in master_data.items() if k != "no-map" for o in m.get("questObjectives", [])}
        added_api_q = 0

        for t in all_tasks_iter:
            if not isinstance(t, dict) or not t.get("id"):
                continue
            tid = t["id"]
            if not t.get("map"):
                any_location_task_ids.add(tid)
            if tid in already_ids:
                continue

            cached_n = names_map.get(tid, {})
            raw_fallback = t.get("name") or ""
            if raw_fallback.endswith(" name"):
                raw_fallback = ""
            name_en = (cached_n.get("en") or t_en.get(f"{tid} name") or t_en.get(tid) or raw_fallback).strip()
            name_de = (cached_n.get("de") or t_de.get(f"{tid} name") or t_de.get(tid) or name_en).strip()
            clean_en = re.sub(r"\s*\[PVE ZONE\]\s*$", "", name_en, flags=re.I).strip()
            if not name_en:
                continue

            wq = wiki_by_low.get(name_en.lower()) or wiki_by_low.get(clean_en.lower()) or {}
            tr_raw = t.get("trader")
            tr_id = tr_raw.get("id", "") if isinstance(tr_raw, dict) else (tr_raw or "")
            tr_en = t_en.get(f"{tr_id} name") or t_en.get(tr_id) or (tr_raw.get("name") if isinstance(tr_raw, dict) else tr_id) or "Quest"
            tr_de = t_de.get(f"{tr_id} name") or t_de.get(tr_id) or tr_en

            m_raw = t.get("map")
            m_norm = (m_raw.get("normalizedName") if isinstance(m_raw, dict) else str(m_raw or "")).strip().lower().replace(" ", "-")
            target_list = master_data[m_norm]["questObjectives"] if (m_norm and m_norm in master_data) else objs

            raw_objs = t.get("objectives") or [{"id": f"{tid}_0", "description": name_en}]
            for idx_o, ro in enumerate(raw_objs):
                oid = ro.get("id") if isinstance(ro, dict) else str(ro or f"{tid}_{idx_o}")
                desc_en = t_en.get(oid) or (ro.get("description") if isinstance(ro, dict) else name_en) or name_en
                desc_de = t_de.get(oid) or desc_en
                req_items = []
                handover_items = []
                if isinstance(ro, dict):
                    obj_type = (ro.get("type") or "").strip()
                    is_raid_bring = obj_type in ("plantItem", "mark", "useItem", "placeBeacon") or bool(ro.get("markerItem"))
                    raw_its = list(ro.get("items") or ([ro["item"]] if ro.get("item") else []))
                    if ro.get("questItem") and not raw_its:
                        raw_its.append(ro["questItem"])
                    cnt = ro.get("count") or 1
                    for it_obj in raw_its:
                        iid = it_obj.get("id") if isinstance(it_obj, dict) else str(it_obj or "")
                        if not iid:
                            continue
                        in_en = (it_en.get(f"{iid} Name") or it_en.get(f"{iid} name") or it_en.get(iid) or (it_obj.get("name") if isinstance(it_obj, dict) else "") or iid).strip()
                        in_de = (it_de.get(f"{iid} Name") or it_de.get(f"{iid} name") or it_de.get(iid) or in_en).strip()
                        cdn_base = "https" + ":" + "//assets.tarkov." + "dev/"
                        fallback_icon = f"{cdn_base}{iid}-icon.webp" if len(iid) == 24 else ""
                        icon_url = (it_icons.get(f"{iid} iconLink") or it_icons.get(f"{iid} gridImageLink") or fallback_icon).strip()
                        entry_it = {"id": iid, "name_en": in_en, "name_de": in_de, "count": cnt, "iconLink": icon_url}
                        if is_raid_bring:
                            req_items.append(entry_it)
                        else:
                            handover_items.append(entry_it)
                target_list.append({
                    "taskId": tid, "objectiveId": oid,
                    "taskName_en": name_en, "taskName_de": name_de,
                    "description_en": desc_en, "description_de": desc_de,
                    "requiredItems": req_items,
                    "handoverItems": handover_items,
                    "trader": {"id": tr_id, "name_en": tr_en, "name_de": tr_de},
                    "kappaRequired": bool(t.get("kappaRequired")), "minPlayerLevel": t.get("minPlayerLevel") or 1,
                    "wikiGuide": wq.get("Guide", ""),
                    "wikiLink": wq.get("URL") or ("https" + ":" + f"//{FANDOM_HOST}/wiki/{clean_en.replace(' ', '_')}"),
                    "rewards": wq.get("Rewards", []), "requirements": wq.get("Requirements", [])
                })
            added_api_q += 1
        print(f"  {RED}[OK]{RESET} {added_api_q} additional official PvE quests added!")
    all_present_names = {
        re.sub(r"\s*\[PVE ZONE\]\s*$", "", o.get("taskName_en", ""), flags=re.I).strip().lower()
        for m in master_data.values() for o in m.get("questObjectives", [])
    } | {re.sub(r"\s*\[PVE ZONE\]\s*$", "", o.get("taskName_en", ""), flags=re.I).strip().lower() for o in objs}

    STORY_CHAPTER_NAMES = {
        "tour", "falling skies", "they are already here", "batya",
        "accidental witness", "blue fire", "the unheard",
        "the labyrinth", "the ticket", "boreas"
    }
    story_objs = []

    WIKI_LOC_MAP = {
        "customs": "customs", "woods": "woods", "shoreline": "shoreline",
        "interchange": "interchange", "reserve": "reserve", "lighthouse": "lighthouse",
        "streets of tarkov": "streets-of-tarkov", "ground zero": "ground-zero",
        "factory": "factory", "the lab": "the-lab", "labs": "the-lab",
        "the labyrinth": "the-labyrinth", "labyrinth": "the-labyrinth",
        "terminal": "terminal", "icebreaker": "icebreaker"
    }

    for i, q in enumerate(wiki_list):
        qname = (q.get("Name") or "").strip()
        loc_raw = (q.get("Infobox", {}).get("Location") or "").strip()
        if not qname or qname.lower() in all_present_names or loc_raw == "Arena":
            continue
        is_story_ch = qname.lower() in STORY_CHAPTER_NAMES
        given = "Story Chapter" if is_story_ch else (q.get("Infobox", {}).get("Given by") or "Quest").strip()
        mapped_loc = WIKI_LOC_MAP.get(loc_raw.lower()) if not is_story_ch else None
        target_bucket = story_objs if is_story_ch else (master_data[mapped_loc]["questObjectives"] if mapped_loc and mapped_loc in master_data else objs)
        WIKI_REAL_TASK_IDS = {
            "honest review": "6aba40a15ef26da1360746b8",
            "i'm something of a btr myself": "6aba7df2bb9829de330494c7",
            "immunity (quest)": "665eec1f5e47a79f8605565a",
            "pay the fare!": "665eec4a4dfc83b0ed0a9dca",
            "preserve a valuable piece": "63913715f8e5dd32bf4e3aaa",
            "make amends": "626bd75c71bd851e971b82a5",
            "make amends - buyout": "626bd75e47ea7f506e5493c5",
            "make amends - equipment": "63a9b229813bba58a50c9ee5",
            "make amends - quarantine": "63a9b262651f82366611132e",
            "make amends - security": "63a9b285a08088685c095838",
            "make amends - software": "63a9b2a47a575b0e200a583a",
            "make amends - sweep up": "63a9b2c1a08088685c09583c",
            "to the light - getting acquainted": "625d6ff58f88076f9b117761",
            "to the light - someone called?": "639135b8d07c367c6a00e101",
            "to the light - trust but verify": "639135d69444fb141f4e6eea",
            "to the light - false call": "639135f39444fb141f4e6eec",
            "to the light - a time to gather stones": "639136108ba6894d155e77cf",
            "to the light - a time to throw stones": "639136278ba6894d155e77d1",
            "to the light - fallen bird": "639136469444fb141f4e6eee",
            "to the light - dangerous ambitions": "639136658ba6894d155e77d3",
            "to the light - clip their wings": "63913684d07c367c6a00e103",
            "to the light - bite the dust": "639136a48ba6894d155e77d5",
            "to the light - the other side": "639136c39444fb141f4e6ef0",
            "new beginning (prestige 1)": "675c1cf4a757ddd00404f0a3",
            "new beginning (prestige 2)": "675c1d18a757ddd00404f0a5",
        }
        real_tid = WIKI_REAL_TASK_IDS.get(qname.lower()) or ("wiki_" + qname.lower().replace(" ", "_"))
        wiki_url = "https" + ":" + f"//{FANDOM_HOST}/wiki/{qname.replace(' ', '_')}"
        for j, obj_txt in enumerate(q.get("Objectives") or [qname]):
            stable_oid = "wiki_" + hashlib.md5(f"{qname.strip().lower()}::{obj_txt.strip().lower()}".encode("utf-8")).hexdigest()[:12]
            target_bucket.append({
                "taskId": real_tid, "objectiveId": stable_oid,
                "taskName_en": qname, "taskName_de": qname, "description_en": obj_txt, "description_de": obj_txt,
                "trader": {"id": tr_map.get(given.lower(), given), "name_en": given, "name_de": given},
                "wikiGuide": q.get("Guide", ""), "wikiLink": wiki_url,
                "rewards": q.get("Rewards", []), "requirements": q.get("Requirements", [])
            })

    by_task = {}
    for k, m in master_data.items():
        if k == "no-map":
            continue
        mname = m.get("name_de") or m.get("name_en") or k
        for idx, o in enumerate(m.get("questObjectives", [])):
            if o.get("taskId"):
                by_task.setdefault(o["taskId"], []).append((k, idx, mname, o))

    for tid, items in by_task.items():
        if len({k for k, _, _, _ in items}) >= 2 or tid in any_location_task_ids:
            for k, idx, mname, o in items:
                copy_o = dict(o)
                copy_o["_origMapKey"] = k
                copy_o["_origIdx"] = idx
                copy_o["description_de"] = f"[{mname}] " + (o.get("description_de") or o.get("description_en") or "")
                copy_o["description_en"] = f"[{k}] " + (o.get("description_en") or o.get("description_de") or "")
                objs.append(copy_o)

    master_data["no-map"] = {
        "key": "no-map", "name_de": "🌐 Ohne Karte / Beliebige Map", "name_en": "🌐 Any Location / No Map",
        "svgFile": "", "viewBox": "0 0 1000 1000", "defaultFloor": "Ground_Level",
        "floors": [], "extracts": [], "transits": [], "bpDocs": [], "spawns": [], "locks": [], "bosses": [],
        "questObjectives": objs
    }
    
    master_data["story-chapters"] = {
        "key": "story-chapters", "name_de": "📖 Story-Kapitel (1.0)", "name_en": "📖 Story Chapters (1.0)",
        "svgFile": "", "viewBox": "0 0 1000 1000", "defaultFloor": "Ground_Level",
        "floors": [], "extracts": [], "transits": [], "bpDocs": [], "spawns": [], "locks": [], "bosses": [],
        "questObjectives": story_objs
    }

    folders = {f.lower(): f for f in os.listdir(QUEST_IMG_DIR) if os.path.isdir(os.path.join(QUEST_IMG_DIR, f)) and f != "Gunsmith_Icons"} if os.path.exists(QUEST_IMG_DIR) else {}
    linked_imgs = 0
    for m in master_data.values():
        for o in m.get("questObjectives", []):
            raw = re.sub(r"\s*\[PVE ZONE\]\s*$", "", o.get("taskName_en", ""), flags=re.I)
            fn = safe_win_name(raw).lower()
            fld = folders.get(fn) or folders.get(fn + " (quest)")
            if fld:
                imgs = sorted([f"{QUEST_IMG_DIR}/{fld}/{x}" for x in os.listdir(os.path.join(QUEST_IMG_DIR, fld)) if x.lower().endswith((".png", ".jpg", ".jpeg", ".webp"))])
                if imgs:
                    o["wikiImages"] = imgs
                    linked_imgs += 1
            if o.get("wikiUrl") and not o.get("wikiLink"):
                o["wikiLink"] = o["wikiUrl"]
    print(f"  {RED}[OK]{RESET} {linked_imgs} quest objectives linked with images & {len(objs)} objectives under 'Any Location'.")

def print_credits_box():
    print(f"\n{RED}--------------------------------------------------{RESET}")
    print(f"{BOLD_RED}  Data Sources & Community Credits:{RESET}")
    print("  * Maps, Quests, Items & Coordinates: tarkov.dev")
    print("  * SVG Map Vectors: the-hideout / tarkov-dev-svg-maps")
    print("  * Quest Guides & Spot Images: Escape from Tarkov Wiki (CC BY-SA 3.0)")
    print("  Special thanks to these community projects for providing the data!")
    print(f"{RED}--------------------------------------------------{RESET}")

TRANS_CACHE_JSON = os.path.join(DATA_DIR, "auto_translations_de.json")
PROTECTED_TERMS = [
    "Streets of Tarkov", "Water Treatment Plant", "Health Resort", "Ground Zero",
    "The Labyrinth", "The Lab", "BTR Driver", "Found in Raid", "Secure Container",
    "Wi-Fi Camera", "Signal Jammer", "TerraGroup", "Terragroup", "Peacekeeper",
    "Lightkeeper", "Therapist", "Mechanic", "Customs", "Woods", "Shoreline",
    "Interchange", "Reserve", "Lighthouse", "Factory", "Labs", "Labyrinth",
    "Terminal", "Prapor", "Skier", "Ragman", "Jaeger", "Fence", "Ref",
    "Reshala", "Killa", "Tagilla", "Glukhar", "Shturman", "Sanitar",
    "Zryachiy", "Kaban", "Kollontay", "Partisan", "Big Pipe", "Birdeye",
    "Knight", "Cultists", "Cultist", "Scav Raiders", "Scav Raider", "Raiders", "Raider",
    "Rogues", "Rogue", "Scavs", "Scav", "PMC", "USEC", "BEAR", "Kappa", "BTR", "WTP",
    "MS2000", "LEDX", "GPU", "FIR"
]

def _mask_terms(txt):
    masked = txt
    placeholders = {}
    for idx, term in enumerate(PROTECTED_TERMS):
        pat = re.compile(rf"\b{re.escape(term)}\b")
        if pat.search(masked):
            ph = f"__TERM{idx}__"
            placeholders[ph] = term
            masked = pat.sub(ph, masked)
    return masked, placeholders

def _unmask_terms(txt, placeholders):
    res = txt
    for ph, term in placeholders.items():
        res = re.sub(re.escape(ph), term, res, flags=re.I)
    return res

def _google_gtx_translate(session, text):
    url = "https" + ":" + "//translate.googleapis" + ".com/translate_a/single"
    if len(text) <= 2800:
        params = {"client": "gtx", "sl": "en", "tl": "de", "dt": "t", "q": text}
        r = session.get(url, params=params, timeout=15)
        r.raise_for_status()
        data = r.json()
        return "".join(seg[0] for seg in (data[0] or []) if seg and seg[0])

    chunks, cur = [], ""
    for line in text.split("\n"):
        if cur and len(cur) + len(line) + 1 > 2800:
            chunks.append(cur)
            cur = line
        else:
            cur = (cur + "\n" + line) if cur else line
    if cur:
        chunks.append(cur)
    out = []
    for ch in chunks:
        params = {"client": "gtx", "sl": "en", "tl": "de", "dt": "t", "q": ch}
        r = session.get(url, params=params, timeout=15)
        r.raise_for_status()
        data = r.json()
        out.append("".join(seg[0] for seg in (data[0] or []) if seg and seg[0]))
        time.sleep(0.15)
    return "\n".join(out)

def _is_untranslated(d_de, d_en):
    a = re.sub(r"[^a-zA-Z0-9äöüÄÖÜß]+", "", d_de or "").lower()
    b = re.sub(r"[^a-zA-Z0-9äöüÄÖÜß]+", "", d_en or "").lower()
    return bool(b) and (not a or a == b)

def auto_translate_missing_de(master_data):
    print(f"\n{BOLD_RED}=== [F] Auto-Translating Missing German Objectives & Guides ==={RESET}")
    cache = json.load(open(TRANS_CACHE_JSON, encoding="utf-8")) if os.path.exists(TRANS_CACHE_JSON) else {}
    cache = {
        k: v for k, v in cache.items()
        if v and v.strip().lower() != k.strip().lower()
        and len(v.strip()) >= len(k.strip()) * 0.55
        and "XZQ" not in v and "__TERM" not in v
    }

    todo = []
    for m in master_data.values():
        for o in m.get("questObjectives", []):
            d_en = (o.get("description_en") or "").strip()
            d_de = (o.get("description_de") or "").strip()
            d_de_clean = re.sub(r"^\[[^\]]+\]\s*", "", d_de)
            d_en_clean = re.sub(r"^\[[^\]]+\]\s*", "", d_en)
            if _is_untranslated(d_de_clean, d_en_clean):
                todo.append(d_en_clean)
            g_en = (o.get("wikiGuide") or "").strip()
            if g_en:
                todo.append(g_en)

    unique_missing = sorted({t for t in todo if t not in cache})
    if unique_missing and "--init" not in sys.argv:
        print(f"  Translating {len(unique_missing)} entries via gtx batches:")
        t0 = time.time()
        sess = requests.Session()
        sess.headers.update({"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"})

        batch, batch_len, batches = [], 0, []
        for item in unique_missing:
            if batch and (batch_len + len(item) > 950 or len(batch) >= 8):
                batches.append(batch)
                batch, batch_len = [], 0
            batch.append(item)
            batch_len += len(item) + 12
        if batch:
            batches.append(batch)

        done_cnt = 0
        err_shown = False
        for b in batches:
            masked_items = [_mask_terms(x) for x in b]
            joined = "\n[[[999]]]\n".join(m[0] for m in masked_items)
            tr_joined = ""
            try:
                tr_joined = _google_gtx_translate(sess, joined)
            except Exception as e:
                if not err_shown:
                    print(f"\n  {RED}[!]{RESET} GTX notice: {e}")
                    err_shown = True

            parts = re.split(r"\s*\[\[\[\s*999\s*\]\]\]\s*", tr_joined) if tr_joined else []
            if len(parts) == len(b):
                for orig, (_, phs), tr_part in zip(b, masked_items, parts):
                    clean_tr = _unmask_terms(tr_part.strip(), phs)
                    if clean_tr and clean_tr.lower() != orig.lower():
                        cache[orig] = clean_tr
            else:
                for orig, (m_txt, phs) in zip(b, masked_items):
                    try:
                        single_tr = _google_gtx_translate(sess, m_txt)
                        if single_tr:
                            clean_s = _unmask_terms(single_tr.strip(), phs)
                            if clean_s and clean_s.lower() != orig.lower():
                                cache[orig] = clean_s
                        time.sleep(0.15)
                    except Exception:
                        pass
            json.dump(cache, open(TRANS_CACHE_JSON, "w", encoding="utf-8"), ensure_ascii=False, indent=2)
            done_cnt += len(b)
            print_progress(done_cnt, len(unique_missing), b[-1], t0)
            time.sleep(0.35)
    else:
        print(f"  {RED}[OK]{RESET} Using cached German descriptions & guides ({len(cache)} entries).")

    for m in master_data.values():
        for o in m.get("questObjectives", []):
            d_en = (o.get("description_en") or "").strip()
            d_de = (o.get("description_de") or "").strip()
            prefix_m = re.match(r"^(\[[^\]]+\]\s*)", d_de)
            prefix = prefix_m.group(1) if prefix_m else ""
            d_de_clean = d_de[len(prefix):]
            d_en_clean = re.sub(r"^\[[^\]]+\]\s*", "", d_en)
            if _is_untranslated(d_de_clean, d_en_clean) and d_en_clean in cache:
                o["description_de"] = prefix + cache[d_en_clean]
            g_en = (o.get("wikiGuide") or "").strip()
            if g_en:
                o["wikiGuide_en"] = g_en
                if g_en in cache:
                    o["wikiGuide_de"] = cache[g_en]
                
def main():
    from nav_logger import get_logger, log_system_header
    log = get_logger("updater")
    log_system_header(log, f"| args={sys.argv[1:]} ")
    is_init = "--init" in sys.argv
    if "--resume-images" in sys.argv:
        print(f"{BOLD_RED}=== Resuming Missing Quest Spot Images ==={RESET}")
        lab_cfg = backup_manual_overrides()
        session = requests.Session(impersonate="chrome")
        update_wiki_quests_and_images(session, download_new_wiki_pages=False)
        for gm in ("pve", "pvp"):
            if gm == "pvp" and not os.path.exists(os.path.join(DATA_DIR, "map_marker_koordinaten_pvp.json")):
                continue
            gm_master_path = os.path.join(DATA_DIR, f"tarkov_master_maps_{gm}.json")
            subprocess.run([sys.executable, "build_master.py", gm], check=True)
            if gm == "pve":
                restore_manual_overrides(lab_cfg)
            master_data = json.load(open(gm_master_path, encoding="utf-8"))
            enrich_no_map_and_images(master_data, session, mode=gm)
            fetch_structured_wiki_galleries(session, master_data)
            auto_translate_missing_de(master_data)
            json.dump(master_data, open(gm_master_path, "w", encoding="utf-8"), ensure_ascii=False, indent=2)
        log.info("Resume-images completed.")
        return

    print(f"{BOLD_RED}=================================================={RESET}")
    print(f"{BOLD_RED}  TarkovNav - All-in-One Data & Map Updater{RESET}")
    print(f"{BOLD_RED}=================================================={RESET}")
    print("  Select language / Sprache waehlen:")
    print(f"  {RED}[1]{RESET} Deutsch (DE)")
    print(f"  {RED}[2]{RESET} English (EN) [Default]")
    lang_in = input(f"\nLanguage / Sprache {RED}[1 / 2, Enter = 2]{RESET}: ").strip()
    lang = "de" if lang_in == "1" else "en"

    print_credits_box()

    if is_init:
        choice = "2"
    elif lang == "de":
        print(f"\n  {RED}[1]{RESET} Schnelles Quest-, Bilder- & Gunsmith-Update (empfohlen)")
        print(f"  {RED}[2]{RESET} Komplettes Wipe/Patch-Update (SVG-Karten, tarkov.dev & Satellitenkarten)")
        print(f"  {RED}[3]{RESET} Nur Master-JSON lokal neu bauen (ohne Downloads)")
        choice = input(f"\nModus waehlen {RED}[1 / 2 / 3, Enter = 1]{RESET}: ").strip() or "1"
    else:
        print(f"\n  {RED}[1]{RESET} Quick Quest, Image & Gunsmith update (recommended)")
        print(f"  {RED}[2]{RESET} Full Wipe/Patch update (SVG maps, tarkov.dev data & satellite maps)")
        print(f"  {RED}[3]{RESET} Rebuild Master JSON locally only (no downloads)")
        choice = input(f"\nSelect mode {RED}[1 / 2 / 3, Enter = 1]{RESET}: ").strip() or "1"

    sat_choice = "2"
    if choice == "2" and os.path.exists("build_sat_maps.py"):
        if lang == "de":
            print(f"\n{BOLD_RED}=== Satelliten-Karten Qualitaetsstufe(n) ==={RESET}")
            print("  [1]   - Performance / Wenig RAM (Zoom 3, ~3-8 MB/Karte)")
            print("  [2]   - Standard HD (Zoom 4, ~15-35 MB/Karte) [Empfohlen]")
            print("  [3]   - Ultra-HD (Zoom 5, ~50-150 MB/Karte)")
            print("  [4]   - Maximum / Nativ (Zoom 6, groesste Dateien)")
            print("  [all] - ALLE Qualitaetsstufen laden (1, 2, 3, 4)")
            print("  Tipp: Mehrere Stufen mit Komma kombinierbar, z.B. '1,2' (Enter = 2)")
            sat_choice = input(f"\nDeine Auswahl {RED}[z.B. 2 / 1,2 / all]{RESET}: ").strip().lower() or "2"
        else:
            print(f"\n{BOLD_RED}=== Satellite Map Quality Level(s) ==={RESET}")
            print("  [1]   - Performance / Low RAM (Zoom 3, ~3-8 MB/map)")
            print("  [2]   - Standard HD (Zoom 4, ~15-35 MB/map) [Recommended]")
            print("  [3]   - Ultra-HD (Zoom 5, ~50-150 MB/map)")
            print("  [4]   - Maximum / Native (Zoom 6, largest files)")
            print("  [all] - Download ALL quality levels (1, 2, 3, 4)")
            print("  Tip: You can combine levels with commas, e.g. '1,2' or '2,4' (Enter = 2)")
            sat_choice = input(f"\nYour choice {RED}[e.g. 2 / 1,2 / all]{RESET}: ").strip().lower() or "2"
            
    log.info(f"User selection: lang={lang} | mode={choice} | sat={sat_choice}")
    lab_cfg = backup_manual_overrides()
    session = requests.Session(impersonate="chrome")

    if choice == "2":
        update_tarkov_dev_all(session, lang=lang)
        update_wiki_quests_and_images(session, download_new_wiki_pages=True)
        if os.path.exists("build_sat_maps.py"):
            print(f"\n{BOLD_RED}=== Starting Satellite Map Generator (build_sat_maps.py) ==={RESET}")
            subprocess.run([sys.executable, "build_sat_maps.py", f"--sat-choice={sat_choice}", f"--lang={lang}"], check=False)
    elif choice != "3":
        update_tarkov_dev_all(session, lang=lang, quick_api_only=True)
        update_wiki_quests_and_images(session, download_new_wiki_pages=True)

    for gm in ("pve", "pvp"):
        if gm == "pvp" and not os.path.exists(os.path.join(DATA_DIR, "map_marker_koordinaten_pvp.json")):
            continue
        gm_master_path = os.path.join(DATA_DIR, f"tarkov_master_maps_{gm}.json")
        print(f"\n{BOLD_RED}=== Building Master JSON ({gm.upper()}) ==={RESET}")
        subprocess.run([sys.executable, "build_master.py", gm], check=True)
        if gm == "pve":
            restore_manual_overrides(lab_cfg)

        master_data = json.load(open(gm_master_path, encoding="utf-8"))
        enrich_no_map_and_images(master_data, session, mode=gm)
        fetch_gunsmith_shopping_lists(session, master_data)
        fetch_structured_wiki_galleries(session, master_data)
        for m in master_data.values():
            for o in m.get("questObjectives", []):
                for sec in o.get("wikiSections", []):
                    for img in sec.get("images", []):
                        if img.get("caption") and not img.get("caption_en"):
                            img["caption_en"] = img["caption"]
        if lang == "de":
            auto_translate_missing_de(master_data)
        json.dump(master_data, open(gm_master_path, "w", encoding="utf-8"), ensure_ascii=False, indent=2)

    print_credits_box()
    print(f"\n{BOLD_RED}=================================================={RESET}")
    print(f"{BOLD_RED}  DONE! All maps, quests, images & Gunsmith lists are up to date.{RESET}")
    print(f"{BOLD_RED}=================================================={RESET}")
    log.info("Update pipeline completed successfully.")
    
if __name__ == "__main__":
    main()