const I18N = {
  en: {
    settingsTitle: "Configure map quality, visibility & live-sync",
    langTitle: "Switch language (EN/DE)",
    raidBtn: "⚔️ Raid",
    raidTitle: "Collapse sidebar",
    mapLabel: "Map",
    factionLabel: "Faction",
    factionAll: "All",
    styleTitle: "Switch between Abstract and Satellite",
    rotLeftTitle: "Rotate map counter-clockwise (-45°)",
    rotRightTitle: "Rotate map clockwise (+45°)",
    resetBtn: "⟲ Reset",
    resetTitle: "Center map & reset rotation (0°)",
    backupBtn: "💾 Backup",
    backupTitle: "Save quests, keys & settings",
    loadBtn: "📂 Load",
    loadTitle: "Restore saved backup",
    floorHeader: "Floor / Level",
    filterHeader: "Map Filters",
    fltExtracts: "Extracts",
    fltTransits: "⇄ Transits",
    fltBpDocs: "📄 BP Docs",
    fltMapLabels: "🏷️ Location Names",
	fltBtr: "🚌 BTR Route & Stops",
    fltSwitches: "⚡ Switches",
    fltQuestLabels: "Quest Names",
    fltQuestKeys: "Quest Keys",
    fltAllLocks: "All Locks",
    fltSpawns: "Spawns",
    fltBosses: "Bosses",
    questsHeader: "Quests",
    activeWord: "active",
    clearQuests: "Clear selection",
    searchQuestPh: "Search quest...",
    allTraders: "All Traders",
    onlyActiveQuests: "Active only",
    completedQuestsLbl: "Completed",
    openMenuBtn: "☰ Open Menu",
    packlistTitle: "🎒 Raid Packlist",
    packKeysTitle: "🔑 Keys",
    packItemsTitle: "📦 Markers & Items",
    closeWord: "Close",
    closeBtn: "✕ Close",
    settingsHeader: "⚙️ Map & Live-Sync Settings",
    satQualityLbl: "Satellite Map Quality (Resolution)",
    satOptAuto: "Default (from Master JSON)",
    satOpt3: "Zoom 3 – Fast (low RAM usage)",
    satOpt4: "Zoom 4 – HD (balanced)",
    satOpt5: "Zoom 5 – Ultra-HD (very sharp)",
    satOpt6: "Zoom 6 / Max – Maximum detail",
    satQualityHint: "If a map lacks the selected zoom level, the closest available level is loaded automatically.",
    visibleMapsLbl: "Visible Maps in Dropdown",
    allOnBtn: "All on",
    defaultBtn: "Default",
    applyBtn: "✓ Apply"
  },
  de: {
    settingsTitle: "Karten-Qualität, Sichtbarkeit & Live-Sync einstellen",
    langTitle: "Sprache wechseln (EN/DE)",
    raidBtn: "⚔️ Raid",
    raidTitle: "Seitenleiste ausblenden",
    mapLabel: "Karte",
    factionLabel: "Fraktion",
    factionAll: "Alle",
    styleTitle: "Zwischen Abstrakt und Satellit wechseln",
    rotLeftTitle: "Karte nach links drehen (-45°)",
    rotRightTitle: "Karte nach rechts drehen (+45°)",
    resetBtn: "⟲ Reset",
    resetTitle: "Karte zentrieren & Drehung zurücksetzen (0°)",
    backupBtn: "💾 Backup",
    backupTitle: "Quests, Schlüssel & Einstellungen sichern",
    loadBtn: "📂 Laden",
    loadTitle: "Gesichertes Backup wiederherstellen",
    floorHeader: "Stockwerk / Ebene",
    filterHeader: "Karten-Filter",
    fltExtracts: "Extracts",
    fltTransits: "⇄ Transits",
    fltBpDocs: "📄 BP Docs",
    fltMapLabels: "🏷️ Ortsnamen",
	fltBtr: "🚌 BTR-Route & Haltestellen",
	fltSwitches: "⚡ Schalter",
    fltQuestLabels: "Quest-Namen",
    fltQuestKeys: "Quest-Schlüssel",
    fltAllLocks: "Alle Schlösser",
    fltSpawns: "Spawns",
    fltBosses: "Bosse",
    questsHeader: "Quests",
    activeWord: "aktiv",
    clearQuests: "Auswahl löschen",
    searchQuestPh: "Quest suchen...",
    allTraders: "Alle Händler",
    onlyActiveQuests: "Nur aktive",
    completedQuestsLbl: "Erledigt",
    openMenuBtn: "☰ Menü öffnen",
    packlistTitle: "🎒 Raid-Packliste",
    packKeysTitle: "🔑 Schlüssel",
    packItemsTitle: "📦 Marker & Items",
    closeWord: "Schließen",
    closeBtn: "✕ Schließen",
    settingsHeader: "⚙️ Karten- & Live-Sync-Einstellungen",
    satQualityLbl: "Satelliten-Karten Qualität (Auflösung)",
    satOptAuto: "Standard (laut Master-JSON)",
    satOpt3: "Zoom 3 – Schnell (wenig RAM)",
    satOpt4: "Zoom 4 – HD (ausgewogen)",
    satOpt5: "Zoom 5 – Ultra-HD (sehr scharf)",
    satOpt6: "Zoom 6 / Max – Maximale Details",
    satQualityHint: "Falls eine Karte die gewählte Stufe nicht besitzt, wird automatisch die nächstbeste Stufe geladen.",
    visibleMapsLbl: "Sichtbare Karten im Dropdown",
    allOnBtn: "Alle an",
    defaultBtn: "Standard",
    applyBtn: "✓ Übernehmen"
  }
};

function tUi(key) {
  return (I18N[state.lang] && I18N[state.lang][key]) || I18N.en[key] || key;
}

function applyStaticI18n() {
  document.documentElement.lang = state.lang;
  document.querySelectorAll("[data-i18n]").forEach(el => {
    const val = tUi(el.dataset.i18n);
    if (val) el.textContent = val;
  });
  document.querySelectorAll("[data-i18n-title]").forEach(el => {
    const val = tUi(el.dataset.i18nTitle);
    if (val) el.title = val;
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach(el => {
    const val = tUi(el.dataset.i18nPlaceholder);
    if (val) el.placeholder = val;
  });
}

function getMasterDataUrl() {
  return "Tarkov_Map_Daten/tarkov_master_maps_" + (state.gameMode === "pvp" ? "pvp" : "pve") + ".json?v=" + Date.now();
}

const TRADER_NAMES = {
  "54cb50c76803fa8b248b4571": "Prapor", "54cb57776803fa99248b456e": "Therapist",
  "579dc571d53a0658a154fbec": "Fence", "58330581ace78e27b8b10cee": "Skier",
  "5935c25fb3acc3127c3d8cd9": "Peacekeeper", "5a7c2eca46aef81a7ca2145d": "Mechanic",
  "5ac3b934156ae10c4430e83c": "Ragman", "5c0647fdd443bc2504c2d371": "Jaeger",
  "638f541a29ffd1183d187f57": "Lightkeeper", "656f0f98d80a697f855d34b1": "BTR Driver",
  "6617beeaa9cfa777ca915b7c": "Ref"
};

const MOB_BOSS_NAMES = {
  "bossBully": "Reshala", "bossKnight": "The Goons (Knight, Big Pipe, Birdeye)", "bossPartisan": "Partisan",
  "sectantPriest": "Cultist Priest", "bossKilla": "Killa", "bossTagilla": "Tagilla",
  "bossGluhar": "Glukhar", "bossKojaniy": "Shturman", "bossSanitar": "Sanitar",
  "bossZryachiy": "Zryachiy", "bossBoar": "Kaban", "bossKolontay": "Kollontay", "bossBTR": "BTR"
};

const ICEBREAKER_DECKS = {
  "Bridge_Roof": "10", "Bridge": "9", "Stairs_(blocked)": "8", "Officers'_Deck": "7",
  "Accommodation_(upper)": "6", "Accommodation_(mid)": "5", "Accommodation_(lower)": "4",
  "Gym/Canteen": "3", "Helipad": "2", "Infirmary": "1", "Storage/Security": "0",
  "Fuel_Pumps": "-1", "Fuel_Pumps_(lower)": "-1",
  "Engine_Room": "-2", "Engine_Room_(upper)": "-2", "Control_Room": "-3"
};

const state = {
  maps: {},
  gameMode: localStorage.getItem("tq_game_mode") || "pve",
  currentMapKey: localStorage.getItem("tq_current_map") || "customs",
  currentFloor: "Ground_Level",
  mapStyle: localStorage.getItem("tq_map_style") || "abstract",
  satZoom: localStorage.getItem("tq_sat_zoom") || "auto", itemIconSize: localStorage.getItem("tq_item_icon_size") || "64", uiTheme: localStorage.getItem("tq_ui_theme") || "blackred", customAccent: localStorage.getItem("tq_custom_accent") || "#ef4444",
  hiddenMaps: new Set(JSON.parse(localStorage.getItem("tq_hidden_maps") || "[]")),
  lang: localStorage.getItem("tq_lang") || "en",
  faction: localStorage.getItem("tq_faction") || "pmc",
  selectedQuests: new Set(JSON.parse(localStorage.getItem("tq_selected_quests_" + (localStorage.getItem("tq_game_mode") || "pve")) || localStorage.getItem("tq_selected_quests") || "[]")),
  completedQuests: new Set(JSON.parse(localStorage.getItem("tq_completed_quests_" + (localStorage.getItem("tq_game_mode") || "pve")) || localStorage.getItem("tq_completed_quests") || "[]")),
  completedObjectives: new Set(JSON.parse(localStorage.getItem("tq_completed_objectives_" + (localStorage.getItem("tq_game_mode") || "pve")) || localStorage.getItem("tq_completed_objectives") || "[]")),
  activeKeySpawns: new Set(JSON.parse(localStorage.getItem("tq_active_key_spawns_" + (localStorage.getItem("tq_game_mode") || "pve")) || localStorage.getItem("tq_active_key_spawns") || "[]")),
  trackedKeys: new Map(JSON.parse(localStorage.getItem("tq_tracked_keys") || "[]")),
  keySpawnFocusIdx: {},
  keyLockFocusIdx: {},
  packSearch: "",
  packMapScope: localStorage.getItem("tq_pack_scope") || "current",
  packGroupBy: localStorage.getItem("tq_pack_group") || "map",
  packCollapsedGroups: new Set(JSON.parse(localStorage.getItem("tq_pack_collapsed") || "[]")),
  collapsedSidebarQuests: new Set(JSON.parse(localStorage.getItem("tq_sidebar_collapsed_quests") || "[]")),
  collapsedSidebarSections: new Set(JSON.parse(localStorage.getItem("tq_collapsed_sidebar_sections") || '["floorSection"]')),
  zoom: 1, panX: 0, panY: 0, rotation: 0,
  mapRotations: JSON.parse(localStorage.getItem("tq_map_rotations") || "{}"),
  mapWidth: 1000, mapHeight: 1000,
  activeViewBox: "0 0 1000 1000",
  isDragging: false, dragStartX: 0, dragStartY: 0
};
const els = {
  gameModeToggle: document.getElementById("gameModeToggle"),
  sidebar: document.getElementById("sidebar"), mapSelect: document.getElementById("mapSelect"),
  factionSelect: document.getElementById("factionSelect"), mapStyleToggle: document.getElementById("mapStyleToggle"),
  rotateLeftBtn: document.getElementById("rotateLeftBtn"), rotateRightBtn: document.getElementById("rotateRightBtn"),
  floorSection: document.getElementById("floorSection"), floorButtons: document.getElementById("floorButtons"),
  hudFloorBar: document.getElementById("hudFloorBar"), langToggle: document.getElementById("langToggle"),
  enterRaidModeBtn: document.getElementById("enterRaidModeBtn"), exitRaidModeBtn: document.getElementById("exitRaidModeBtn"),
  resetViewBtn: document.getElementById("resetViewBtn"), questSearch: document.getElementById("questSearch"),
  traderFilter: document.getElementById("traderFilter"), onlySelectedQuests: document.getElementById("onlySelectedQuests"),
  showCompletedQuests: document.getElementById("showCompletedQuests"), completedQuestCount: document.getElementById("completedQuestCount"),
  selectedQuestCount: document.getElementById("selectedQuestCount"), clearQuestsBtn: document.getElementById("clearQuestsBtn"),
  questList: document.getElementById("questList"), packlistHud: document.getElementById("packlistHud"),
  packlistHeader: document.getElementById("packlistHeader"), packlistToggleIcon: document.getElementById("packlistToggleIcon"),
  packlistTotalCount: document.getElementById("packlistTotalCount"), neededKeysList: document.getElementById("neededKeysList"),
  keyCount: document.getElementById("keyCount"), neededItemsList: document.getElementById("neededItemsList"),
  itemCount: document.getElementById("itemCount"), mapStage: document.getElementById("mapStage"),
  panZoomWrapper: document.getElementById("panZoomWrapper"), mapContainer: document.getElementById("mapContainer"),
  detailCard: document.getElementById("detailCard"), detailContent: document.getElementById("detailContent"),
  closeDetailBtn: document.getElementById("closeDetailBtn"), showExtracts: document.getElementById("showExtracts"),
  showTransits: document.getElementById("showTransits"), showBpDocs: document.getElementById("showBpDocs"),
  showMapLabels: document.getElementById("showMapLabels"), showBtr: document.getElementById("showBtr"),
  showSwitches: document.getElementById("showSwitches"),
  showQuestLabels: document.getElementById("showQuestLabels"), showQuestKeys: document.getElementById("showQuestKeys"),
  showAllLocks: document.getElementById("showAllLocks"), showSpawns: document.getElementById("showSpawns"),
  showBosses: document.getElementById("showBosses"), exportProgressBtn: document.getElementById("exportProgressBtn"),
  importProgressBtn: document.getElementById("importProgressBtn"), importProgressFile: document.getElementById("importProgressFile"),
  openSettingsBtn: document.getElementById("openSettingsBtn"), settingsModal: document.getElementById("settingsModal"),
  closeSettingsBtn: document.getElementById("closeSettingsBtn"), saveSettingsBtn: document.getElementById("saveSettingsBtn"),
  satZoomSelect: document.getElementById("satZoomSelect"), settingsMapList: document.getElementById("settingsMapList"),
  settingsAllMapsBtn: document.getElementById("settingsAllMapsBtn"), settingsResetMapsBtn: document.getElementById("settingsResetMapsBtn")
};

const FILTER_KEYS = ["showExtracts", "showTransits", "showBpDocs", "showMapLabels", "showBtr", "showSwitches", "showQuestLabels", "showQuestKeys", "showAllLocks", "showSpawns", "showBosses", "onlySelectedQuests", "showCompletedQuests"];

function getObjUid(mapKey, obj, idx) {
  const mk = obj._origMapKey || mapKey;
  const ix = obj._origIdx !== undefined ? obj._origIdx : idx;
  const itemIds = [...(obj.requiredItems || []), ...(obj.handoverItems || []), ...(obj.neededKeys || [])]
    .map(it => it?.id || "").filter(Boolean).sort().join(",");
  return mk + "::" + obj.taskId + "::" + (obj.objectiveId || ix) + (itemIds ? "::" + itemIds : "") + "::" + Math.round(obj.px || 0) + "_" + Math.round(obj.py || 0);
}

function getStableObjKey(mapKey, obj) {
  const mk = obj._origMapKey || mapKey;
  const oid = (obj.objectiveId || obj.description_en || obj.description_de || "").trim().toLowerCase();
  const fl = (obj.floor || "").trim().toLowerCase();
  return "stable::" + mk + "::" + obj.taskId + "::" + oid + "::" + fl;
}

function getGlobalTextObjKey(obj) {
  if (!obj || !obj.taskId || String(obj.taskId).startsWith("wiki_")) return "";
  const txt = (obj.description_en || obj.description_de || "").trim().toLowerCase().replace(/\s+/g, " ");
  if (!txt) return "";
  const itemIds = [...(obj.requiredItems || []), ...(obj.handoverItems || []), ...(obj.neededKeys || [])]
    .map(it => it?.id || it?.name_en || "")
    .filter(Boolean)
    .sort()
    .join(",");
  return "gtxt::" + obj.taskId + "::" + txt + (itemIds ? "::" + itemIds : "");
}

function getTextObjKey(mapKey, obj, idx = null) {
  const mk = obj._origMapKey || mapKey;
  const txt = (obj.description_en || obj.description_de || "").trim().toLowerCase().replace(/\s+/g, " ");
  if (!txt) return "";
  const itemIds = [...(obj.requiredItems || []), ...(obj.handoverItems || []), ...(obj.neededKeys || [])]
    .map(it => it?.id || "").filter(Boolean).sort().join(",");
  const isWikiStep = String(obj.taskId || "").startsWith("wiki_") || mk === "story-chapters";
  const stepSuffix = (idx !== null && isWikiStep) ? ("::step_" + idx) : "";
  return "txt::" + mk + "::" + obj.taskId + "::" + txt + (itemIds ? "::" + itemIds : "") + stepSuffix;
}

function isObjDone(mapKey, obj, idx) {
  const uid = obj._uid || getObjUid(mapKey, obj, idx);
  const mk = obj._origMapKey || mapKey;
  const ix = obj._origIdx !== undefined ? obj._origIdx : idx;
  const legacyUid = mk + "::" + obj.taskId + "::" + (obj.objectiveId || ix) + "::" + Math.round(obj.px || 0) + "_" + Math.round(obj.py || 0);
  const tKey = getTextObjKey(mapKey, obj, ix);
  const tKeyPlain = getTextObjKey(mapKey, obj, null);
  const gKey = getGlobalTextObjKey(obj);
  const isWikiStep = String(obj.taskId || "").startsWith("wiki_") || mapKey === "story-chapters";
  return state.completedObjectives.has(uid)
    || state.completedObjectives.has(legacyUid)
    || (!isWikiStep && state.completedObjectives.has(getStableObjKey(mapKey, obj)))
    || (tKey && state.completedObjectives.has(tKey))
    || (tKeyPlain && state.completedObjectives.has(tKeyPlain))
    || (gKey && state.completedObjectives.has(gKey));
}

function areAllTaskObjsDone(taskId) {
  let found = false;
  for (const [mKey, mObj] of Object.entries(state.maps)) {
    if (mKey === "story-chapters" || !mObj) continue;
    const list = mObj.questObjectives || [];
    for (let i = 0; i < list.length; i++) {
      if (list[i].taskId === taskId) {
        found = true;
        if (!isObjDone(mKey, list[i], i)) return false;
      }
    }
  }
  return found;
}

function getFilterState() {
  const res = {};
  for (const k of FILTER_KEYS) if (els[k]) res[k] = els[k].checked;
  return res;
}

function applyFilterState(obj) {
  if (!obj) return;
  for (const k of FILTER_KEYS) if (els[k] && typeof obj[k] === "boolean") els[k].checked = obj[k];
}

function loadQuestProgressForMode(mode) {
  const m = mode === "pvp" ? "pvp" : "pve";
  state.selectedQuests = new Set(JSON.parse(localStorage.getItem("tq_selected_quests_" + m) || "[]"));
  state.completedQuests = new Set(JSON.parse(localStorage.getItem("tq_completed_quests_" + m) || "[]"));
  state.completedObjectives = new Set(JSON.parse(localStorage.getItem("tq_completed_objectives_" + m) || "[]"));
  state.activeKeySpawns = new Set(JSON.parse(localStorage.getItem("tq_active_key_spawns_" + m) || "[]"));
}

function showDarkToast(msg, ok = true) {
  let t = document.getElementById("tnDarkToast");
  if (!t) {
    t = document.createElement("div");
    t.id = "tnDarkToast";
    document.body.appendChild(t);
  }
  const edgeColor = ok ? "var(--accent, #c82828)" : "#f59e0b";
  t.style.cssText = "position:fixed;bottom:24px;right:24px;z-index:99999;max-width:440px;white-space:pre-line;background:var(--panel, #0b0b0e);color:var(--text, #cbd5e1);border:1px solid var(--border, #231517);border-left:4px solid " + edgeColor + ";padding:12px 18px;border-radius:10px;font-size:0.86rem;font-weight:600;box-shadow:0 16px 40px rgba(0,0,0,0.88);backdrop-filter:blur(12px);transition:opacity 0.25s ease;opacity:1;";
  t.textContent = msg;
  clearTimeout(t._tm);
  t._tm = setTimeout(() => { t.style.opacity = "0"; }, 4200);
}

function savePrefs() {
  const gm = state.gameMode === "pvp" ? "pvp" : "pve";
  localStorage.setItem("tq_lang", state.lang);
  localStorage.setItem("tq_faction", state.faction);
  localStorage.setItem("tq_map_style", state.mapStyle);
  localStorage.setItem("tq_sat_zoom", state.satZoom); localStorage.setItem("tq_item_icon_size", state.itemIconSize); localStorage.setItem("tq_ui_theme", state.uiTheme); localStorage.setItem("tq_custom_accent", state.customAccent);
  localStorage.setItem("tq_hidden_maps", JSON.stringify([...state.hiddenMaps]));
  localStorage.setItem("tq_current_map", state.currentMapKey);
  localStorage.setItem("tq_selected_quests_" + gm, JSON.stringify([...state.selectedQuests]));
  localStorage.setItem("tq_completed_quests_" + gm, JSON.stringify([...state.completedQuests]));
  localStorage.setItem("tq_completed_objectives_" + gm, JSON.stringify([...state.completedObjectives]));
  localStorage.setItem("tq_active_key_spawns_" + gm, JSON.stringify([...state.activeKeySpawns]));
  localStorage.setItem("tq_tracked_keys", JSON.stringify([...state.trackedKeys.entries()]));
  localStorage.setItem("tq_sidebar_collapsed_quests", JSON.stringify([...state.collapsedSidebarQuests]));
  localStorage.setItem("tq_collapsed_sidebar_sections", JSON.stringify([...state.collapsedSidebarSections]));
  localStorage.setItem("tq_pack_collapsed", JSON.stringify([...state.packCollapsedGroups]));
  localStorage.setItem("tq_filters", JSON.stringify(getFilterState()));
}

function exportBackupFile() {
  savePrefs();
  const payload = {
    version: 3, exportedAt: new Date().toISOString(),
    lang: state.lang, faction: state.faction, mapStyle: state.mapStyle, satZoom: state.satZoom,
    hiddenMaps: [...state.hiddenMaps], currentMapKey: state.currentMapKey,
    selectedQuests: [...state.selectedQuests], completedQuests: [...state.completedQuests],
    completedObjectives: [...state.completedObjectives],
    activeKeySpawns: [...state.activeKeySpawns], trackedKeys: [...state.trackedKeys.entries()],
    filters: getFilterState()
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "TarkovNav_Backup_" + new Date().toISOString().slice(0, 10) + ".json";
  a.click();
  URL.revokeObjectURL(a.href);
}

async function importBackupFile(file) {
  if (!file) return;
  try {
    const data = JSON.parse(await file.text());
    if (data.lang) state.lang = data.lang;
    if (data.faction) state.faction = data.faction;
    if (data.mapStyle) state.mapStyle = data.mapStyle;
    if (data.satZoom) state.satZoom = data.satZoom;
    if (Array.isArray(data.hiddenMaps)) state.hiddenMaps = new Set(data.hiddenMaps);
    if (Array.isArray(data.selectedQuests)) state.selectedQuests = new Set(data.selectedQuests);
    if (Array.isArray(data.completedQuests)) state.completedQuests = new Set(data.completedQuests);
    if (Array.isArray(data.completedObjectives)) state.completedObjectives = new Set(data.completedObjectives);
    if (Array.isArray(data.activeKeySpawns)) state.activeKeySpawns = new Set(data.activeKeySpawns);
    if (Array.isArray(data.trackedKeys)) state.trackedKeys = new Map(data.trackedKeys);
    applyFilterState(data.filters);
    els.langToggle.textContent = state.lang.toUpperCase();
    els.factionSelect.value = state.faction;
    applyStaticI18n();
    savePrefs(); populateMapSelect();
    await loadMap(data.currentMapKey && state.maps[data.currentMapKey] ? data.currentMapKey : state.currentMapKey);
    showDarkToast(state.lang === "de" ? "✅ Backup erfolgreich geladen!" : "✅ Backup loaded successfully!", true);
} catch (err) { showDarkToast((state.lang === "de" ? "⚠️ Fehler beim Laden: " : "⚠️ Error loading backup: ") + err.message, false); }
}

let _cachedAvailZooms = null;

async function detectAvailableSatZooms() {
  if (_cachedAvailZooms) return _cachedAvailZooms;
  const availZooms = new Set();
  for (const m of Object.values(state.maps || {})) {
    const zm = (m.satSvgFile || "").match(/zoom_(\d+)/);
    if (zm) availZooms.add(zm[1]);
  }
  try {
    const r = await fetch("Tarkov_Map_Daten/SVG_Maps_Sat/sat_meta.json");
    if (r.ok) {
      const meta = await r.json();
      for (const entry of Object.values(meta || {})) {
        if (entry && entry.zoom) availZooms.add(String(entry.zoom));
        const zm = (entry?.satSvgFile || "").match(/zoom_(\d+)/);
        if (zm) availZooms.add(zm[1]);
      }
    }
  } catch (e) {}

  await Promise.all(["3", "4", "5", "6"].map(async (z) => {
    if (availZooms.has(z)) return;
    try {
      const chk = await fetch("Tarkov_Map_Daten/SVG_Maps_Sat/zoom_" + z + "/customs.svg", { method: "HEAD" });
      if (chk.ok) availZooms.add(z);
    } catch (e) {}
  }));

  _cachedAvailZooms = availZooms;
  return availZooms;
}

async function openSettingsModal() {
  const keys = Object.keys(state.maps).sort((a, b) => tField(state.maps[a], "name").localeCompare(tField(state.maps[b], "name")));
  els.settingsMapList.innerHTML = keys.map(k => '<label class="toggle-item"><input type="checkbox" data-map-key="' + k + '" ' + (!state.hiddenMaps.has(k) ? "checked" : "") + ' /> ' + tField(state.maps[k], "name") + '</label>').join("");
  els.satZoomSelect.value = state.satZoom;
  els.settingsModal.classList.remove("hidden");

  const availZooms = await detectAvailableSatZooms();
  for (const opt of els.satZoomSelect.options) {
    if (opt.value === "auto") {
      opt.hidden = false;
      opt.disabled = false;
    } else {
      const show = availZooms.size === 0 || availZooms.has(opt.value);
      opt.hidden = !show;
      opt.disabled = !show;
    }
  }
  if (state.satZoom !== "auto" && availZooms.size > 0 && !availZooms.has(state.satZoom)) {
    state.satZoom = "auto";
    savePrefs();
  }
  els.satZoomSelect.value = state.satZoom;
}

function tField(obj, base) {
  if (!obj) return "";
  const clean = (v) => {
    if (!v || typeof v !== "string") return "";
    const s = v.trim();
    if (["none", "null"].includes(s.toLowerCase()) || /^[0-9a-f]{24}\s+name$/i.test(s)) return "";
    return s;
  };
  const de = clean(obj[base + "_de"]), en = clean(obj[base + "_en"]);
  return state.lang === "de" ? (de || en || "") : (en || de || "");
}

function getItemIconStyle(isDossier = false) {
  const mode = state.itemIconSize || "64";
  if (mode === "orig" || (isDossier && mode === "auto")) {
    return "max-height:140px;max-width:220px;width:auto;height:auto;object-fit:contain;background:#090c11;border:1px solid #334155;border-radius:6px;padding:3px;";
  }
  const h = mode === "48" ? 48 : 64;
  return "height:" + h + "px;width:auto;max-width:" + (h * 2.5) + "px;object-fit:contain;background:#090c11;border:1px solid #334155;border-radius:6px;padding:2px;";
}

const UI_THEMES = {
  blackred:{ accent: "#c82828", bg: "#060608", panel: "#0b0b0e", card: "#111116", border: "#231517", text: "#cbd5e1", dim: "#7c8594" },
  cyber:   { accent: "#2b9fd6", bg: "#07090e", panel: "#0d121c", card: "#121926", border: "#1b2638", text: "#cbd5e1", dim: "#7c899c" },
  tarkov:  { accent: "#b8942e", bg: "#080706", panel: "#100e0b", card: "#16130f", border: "#292318", text: "#d6d0c4", dim: "#8a8273" },
  nvg:     { accent: "#1f9d4c", bg: "#040806", panel: "#08100c", card: "#0d1712", border: "#15291e", text: "#c4d9cc", dim: "#6f8c7a" },
  stealth: { accent: "#8b46cc", bg: "#07060b", panel: "#0e0c16", card: "#14111f", border: "#221c36", text: "#cfcbe0", dim: "#7e7896" },
  custom:  { accent: "#c82828", bg: "#060608", panel: "#0b0b0e", card: "#111116", border: "#222226", text: "#cbd5e1", dim: "#7c8594" }
};

function applyUiTheme() {
  const t = UI_THEMES[state.uiTheme] || UI_THEMES.blackred;
  const acc = state.uiTheme === "custom" ? (state.customAccent || "#c82828") : t.accent;
  let st = document.getElementById("customThemeStyle");
  if (!st) {
    st = document.createElement("style");
    st.id = "customThemeStyle";
  }
  document.head.appendChild(st);
  st.textContent = [
    "@keyframes hudPulse {",
    "  0%, 100% { box-shadow: 0 0 6px " + acc + "; opacity: 1; }",
    "  50% { box-shadow: 0 0 14px " + acc + "; opacity: 0.72; }",
    "}",
    ":root {",
    "  --accent: " + acc + " !important;",
    "  --bg: " + t.bg + " !important;",
    "  --bg-main: " + t.bg + " !important;",
    "  --panel: " + t.panel + " !important;",
    "  --bg-panel: " + t.panel + " !important;",
    "  --panel-2: " + t.card + " !important;",
    "  --card: " + t.card + " !important;",
    "  --bg-card: " + t.card + " !important;",
    "  --border: " + t.border + " !important;",
    "  --border-color: " + t.border + " !important;",
    "  --text: " + t.text + " !important;",
    "  --muted: " + t.dim + " !important;",
    "}",
    "body, #mapStage, #noMapQuestBoard {",
    "  background-color: " + t.bg + " !important;",
    "  background-image: radial-gradient(color-mix(in srgb, " + acc + " 12%, transparent) 1px, transparent 1px), radial-gradient(circle at 50% 0%, color-mix(in srgb, " + acc + " 7%, " + t.bg + "), " + t.bg + " 68%) !important;",
    "  background-size: 24px 24px, 100% 100% !important;",
    "  color: " + t.text + " !important;",
    "}",
    "h1, h2, h3, strong, .quest-title {",
    "  color: " + t.text + " !important;",
    "  letter-spacing: 0.01em !important;",
    "}",
    ".quest-sub, .muted, small {",
    "  color: " + t.dim + " !important;",
    "}",
    "#sidebar {",
    "  background: linear-gradient(180deg, color-mix(in srgb, " + acc + " 9%, " + t.panel + ") 0%, " + t.panel + " 16%, " + t.bg + " 100%) !important;",
    "  border-right: 1px solid color-mix(in srgb, " + acc + " 24%, " + t.border + ") !important;",
    "  box-shadow: 6px 0 32px rgba(0, 0, 0, 0.9) !important;",
    "}",
    "#packlistHud, #detailCard, .modal-card, #questDossierModal > div {",
    "  background: color-mix(in srgb, " + t.panel + " 92%, transparent) !important;",
    "  backdrop-filter: blur(14px) !important;",
    "  border: 1px solid color-mix(in srgb, " + acc + " 26%, " + t.border + ") !important;",
    "  border-top: 1px solid color-mix(in srgb, " + acc + " 48%, " + t.border + ") !important;",
    "  box-shadow: 0 18px 42px rgba(0, 0, 0, 0.92), inset 0 1px 0 color-mix(in srgb, " + acc + " 16%, transparent) !important;",
    "}",
    "#noMapQuestBoard [style*='#111827'], #settingsModal [style*='#111827'] {",
    "  background: linear-gradient(180deg, color-mix(in srgb, " + acc + " 5%, " + t.panel + "), " + t.panel + ") !important;",
    "  border: 1px solid " + t.border + " !important;",
    "  border-top: 1px solid color-mix(in srgb, " + acc + " 35%, " + t.border + ") !important;",
    "  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.78) !important;",
    "}",
    ".quest-item, .key-chip, select, input[type='text'], button.btn-small:not(.btn-accent),",
    "#noMapQuestBoard [style*='#0f172a'], #settingsModal [style*='#0b0e14'],",
    "#packlistHud [style*='#0b0e14'], #packlistHud [style*='#151c28'] {",
    "  background-color: " + t.card + " !important;",
    "  border-color: " + t.border + " !important;",
    "  color: " + t.text + " !important;",
    "  transition: transform 0.14s ease, border-color 0.16s ease, background-color 0.16s ease, box-shadow 0.16s ease !important;",
    "}",
    ".quest-item:hover, .key-chip:hover, #noMapQuestBoard label[data-board-task]:hover, button.btn-small:hover {",
    "  border-color: color-mix(in srgb, " + acc + " 55%, " + t.border + ") !important;",
    "  background-color: color-mix(in srgb, " + acc + " 7%, " + t.card + ") !important;",
    "  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.5) !important;",
    "}",
    ".sidebar-top button, .sidebar-actions button, .packlist-header, .modal-header {",
    "  background-color: " + t.card + " !important;",
    "  border-color: " + t.border + " !important;",
    "  color: " + t.text + " !important;",
    "}",
    "input[type='text']:focus, select:focus {",
    "  outline: none !important;",
    "  border-color: color-mix(in srgb, " + acc + " 80%, " + t.border + ") !important;",
    "  box-shadow: 0 0 0 2px color-mix(in srgb, " + acc + " 20%, transparent) !important;",
    "}",
    "input[type='checkbox'] {",
    "  appearance: none !important;",
    "  -webkit-appearance: none !important;",
    "  width: 14px !important;",
    "  height: 14px !important;",
    "  min-width: 14px !important;",
    "  border-radius: 3px !important;",
    "  border: 1px solid color-mix(in srgb, " + acc + " 45%, " + t.border + ") !important;",
    "  background-color: " + t.bg + " !important;",
    "  cursor: pointer !important;",
    "  display: inline-grid !important;",
    "  place-content: center !important;",
    "}",
    "input[type='checkbox']:checked {",
    "  background-color: color-mix(in srgb, " + acc + " 78%, #000) !important;",
    "  border-color: " + acc + " !important;",
    "}",
    "input[type='checkbox']:checked::after {",
    "  content: '✓' !important;",
    "  color: #e2e8f0 !important;",
    "  font-size: 10px !important;",
    "  font-weight: 800 !important;",
    "  line-height: 1 !important;",
    "}",
    ".brand-dot, .logo-dot, .sidebar-header span:first-child {",
    "  background-color: " + acc + " !important;",
    "  animation: hudPulse 3s infinite ease-in-out !important;",
    "}",
    ".btn-accent, .floor-btn.active {",
    "  background: linear-gradient(180deg, color-mix(in srgb, " + acc + " 85%, #000), color-mix(in srgb, " + acc + " 60%, #000)) !important;",
    "  border-color: color-mix(in srgb, " + acc + " 85%, #fff) !important;",
    "  color: #f1f5f9 !important;",
    "  font-weight: 600 !important;",
    "  box-shadow: 0 2px 10px color-mix(in srgb, " + acc + " 25%, transparent) !important;",
    "}",
    ".quest-item.selected {",
    "  border-color: color-mix(in srgb, " + acc + " 55%, " + t.border + ") !important;",
    "  background: linear-gradient(90deg, color-mix(in srgb, " + acc + " 12%, " + t.card + "), " + t.card + " 48%) !important;",
    "  box-shadow: inset 3px 0 0 " + acc + ", 0 4px 12px rgba(0, 0, 0, 0.45) !important;",
    "}",
    "#noMapQuestBoard [style*='rgba(20,83,45'], #noMapQuestBoard [style*='#166534'] {",
    "  background: color-mix(in srgb, " + acc + " 7%, " + t.card + ") !important;",
    "  border-color: color-mix(in srgb, " + acc + " 30%, " + t.border + ") !important;",
    "  color: " + t.text + " !important;",
    "}",
    "#noMapQuestBoard [style*='#4ade80'] strong {",
    "  color: color-mix(in srgb, " + acc + " 90%, #fff) !important;",
    "}",
    "#noMapQuestBoard img, #questDossierModal img {",
    "  filter: brightness(0.92) contrast(1.04) !important;",
    "}",
    ".detail-tag, .link-btn, #clearQuestsBtn, #packGroupToggleBtn,",
    ".section-header span, .packlist-header span,",
    "[style*='color:#38bdf8'], [style*='color: #38bdf8'] {",
    "  color: color-mix(in srgb, " + acc + " 88%, #e2e8f0) !important;",
    "}",
    "[style*='border-left:3px solid #38bdf8'], [style*='border-left: 3px solid #38bdf8'] {",
    "  border-left-color: " + acc + " !important;",
    "}",
    "[style*='#1e293b'], [style*='#263348'], [style*='#334155'] {",
    "  border-color: " + t.border + " !important;",
    "}",
    "[style*='border-bottom:1px solid #1e293b'], [style*='border-top:1px solid'], [style*='border-top: 1px solid'] {",
    "  border-color: " + t.border + " !important;",
    "}",
    "#liveRaidStatusPill, .floor-btn, .sidebar-header button,",
    "body #packlistHud .packlist-group, body #packlistHud .packlist-item,",
    "body #packlistHud [style*='#151c28'], body #packlistHud [style*='#0f172a'],",
    "#questDossierModal [style*='#0b0e14'], #questDossierModal [style*='#151c28'],",
    "#questDossierModal [style*='#090c11'], #questDossierModal [style*='#111827'],",
    "#questDossierModal [style*='#0f172a'], #questDossierModal [style*='#0d131d'],",
    "#questDossierModal [style*='rgba(15,23,42'], #questDossierModal table, #questDossierModal th, #questDossierModal td,",
    "#noMapQuestBoard [style*='rgba(15,23,42'], .sub-item, .quest-done-btn {",
    "  background: " + t.card + " !important;",
    "  background-color: " + t.card + " !important;",
    "  border-color: " + t.border + " !important;",
    "  color: " + t.text + " !important;",
    "}",
    "#noMapQuestBoard label[style*='line-through'] {",
    "  background-color: " + t.bg + " !important;",
    "  color: " + t.dim + " !important;",
    "  opacity: 0.65 !important;",
    "}",
    "::-webkit-scrollbar { width: 7px; height: 7px; }",
    "::-webkit-scrollbar-track { background: " + t.bg + "; }",
    "::-webkit-scrollbar-thumb { background: color-mix(in srgb, " + acc + " 35%, " + t.border + "); border-radius: 4px; }",
    "::-webkit-scrollbar-thumb:hover { background: color-mix(in srgb, " + acc + " 70%, " + t.border + "); }"
  ].join("\n");
}

function formatObjDescPlain(o) {
  const rawDesc = tField(o, "description");
  const allReqs = [...(o.requiredItems || []), ...(o.handoverItems || []), ...(o.neededKeys || [])];
  if (!allReqs.length) return rawDesc;
  const names = allReqs.map(it => tField(it, "name")).filter(Boolean);
  if (!names.length) return rawDesc;

  const isDe = state.lang === "de";
  const maxCnt = Math.max(...allReqs.map(it => Number(it.count) || 1));
  const low = rawDesc.toLowerCase();
  const isMultiChoice = allReqs.length > 1;
  const hasSpecificItem = rawDesc.includes(":") || names.some(n => low.includes(n.toLowerCase()));

  if (/^(übergeben|abgeben|hand over|turn in|deliver)\b/i.test(rawDesc.trim()) && !hasSpecificItem) {
    const listTxt = isMultiChoice
      ? ((maxCnt > 1 ? maxCnt + "x " : "") + (isDe ? "(Auswahl: " : "(any of: ") + names.join(", ") + ")")
      : ((maxCnt > 1 ? maxCnt + "x " : "") + names[0]);
    return rawDesc.replace(/[:.\s]+$/, "") + ": " + listTxt;
  }
  if (maxCnt > 1 && !new RegExp("\\b" + maxCnt + "\\b").test(rawDesc)) {
    return maxCnt + "x " + rawDesc;
  }
  return rawDesc;
}

function getTraderName(tr) {
  if (!tr) return "";
  const id = tr.id || "";
  if (TRADER_NAMES[id]) return TRADER_NAMES[id];
  const raw = tField(tr, "name");
  return raw && raw !== id ? raw : id;
}

function isSatActive(mapObj) {
  if (!mapObj) return false;
  if (state.currentMapKey in {"the-lab":1,"the-labyrinth":1,"icebreaker":1}) return Boolean(mapObj.satSvgFile);
  return Boolean(state.mapStyle === "satellite" && mapObj.satSvgFile);
}

function updateStyleButtonLabel() {
  const btn = els.mapStyleToggle;
  if (!btn) return;
  const isDe = state.lang === "de";
  const mapObj = state.maps[state.currentMapKey];
  if (state.currentMapKey in {"the-lab":1,"the-labyrinth":1,"icebreaker":1}) { btn.textContent = isDe ? "🛰️ Nur Satellit" : "🛰️ Satellite Only"; btn.disabled = true; return; }
  if ((!mapObj || !mapObj.satSvgFile)) { btn.textContent = isDe ? "🗺️ Nur Abstrakt" : "🗺️ Abstract Only"; btn.disabled = true; return; }
  btn.disabled = false;
  const zTag = (state.mapStyle === "satellite" && state.satZoom !== "auto") ? " (Z" + state.satZoom + ")" : "";
  btn.textContent = (state.mapStyle === "satellite") ? (isDe ? "🛰️ Satellit" : "🛰️ Satellite") + zTag : (isDe ? "🗺️ Abstrakt" : "🗺️ Abstract");
}

async function init() {
  let serverBackupData = null;
  for (let attempt = 0; attempt < 15; attempt++) {
    try {
      const bResp = await fetch("/api/backup/latest", { cache: "no-store" });
      if (bResp.ok) {
        const bJson = await bResp.json();
        if (bJson?.found && bJson.data) serverBackupData = bJson.data;
        break;
      }
    } catch (e) {}
    await new Promise(r => setTimeout(r, 400));
  }
  if (serverBackupData) {
    if (serverBackupData.gameMode) state.gameMode = serverBackupData.gameMode;
    if (serverBackupData.lang) state.lang = serverBackupData.lang;
    if (serverBackupData.faction) state.faction = serverBackupData.faction;
    if (serverBackupData.mapStyle) state.mapStyle = serverBackupData.mapStyle;
    if (serverBackupData.satZoom) state.satZoom = serverBackupData.satZoom;
    if (serverBackupData.itemIconSize) state.itemIconSize = serverBackupData.itemIconSize;
    if (serverBackupData.uiTheme) state.uiTheme = serverBackupData.uiTheme;
    if (serverBackupData.customAccent) state.customAccent = serverBackupData.customAccent;
    if (serverBackupData.currentMapKey) state.currentMapKey = serverBackupData.currentMapKey;
    if (serverBackupData.mapRotations && typeof serverBackupData.mapRotations === "object") {
      state.mapRotations = { ...serverBackupData.mapRotations };
      localStorage.setItem("tq_map_rotations", JSON.stringify(state.mapRotations));
    }
    if (serverBackupData.packMapScope) {
      state.packMapScope = serverBackupData.packMapScope;
      localStorage.setItem("tq_pack_scope", state.packMapScope);
    }
    if (serverBackupData.packGroupBy) {
      state.packGroupBy = serverBackupData.packGroupBy;
      localStorage.setItem("tq_pack_group", state.packGroupBy);
    }
    if (Array.isArray(serverBackupData.hiddenMaps)) state.hiddenMaps = new Set(serverBackupData.hiddenMaps);
    if (Array.isArray(serverBackupData.trackedKeys)) state.trackedKeys = new Map(serverBackupData.trackedKeys);
    if (Array.isArray(serverBackupData.collapsedSidebarQuests)) state.collapsedSidebarQuests = new Set(serverBackupData.collapsedSidebarQuests);
    if (Array.isArray(serverBackupData.packCollapsedGroups)) state.packCollapsedGroups = new Set(serverBackupData.packCollapsedGroups);
    if (serverBackupData.liveSync && typeof serverBackupData.liveSync === "object") {
      Object.assign(liveSyncState, serverBackupData.liveSync);
    }
    const modeData = serverBackupData[state.gameMode] || serverBackupData.modes?.[state.gameMode] || serverBackupData;
    if (Array.isArray(modeData.selectedQuests)) state.selectedQuests = new Set(modeData.selectedQuests);
    if (Array.isArray(modeData.completedQuests)) state.completedQuests = new Set(modeData.completedQuests);
    if (Array.isArray(modeData.completedObjectives)) state.completedObjectives = new Set(modeData.completedObjectives);
    if (Array.isArray(modeData.activeKeySpawns)) state.activeKeySpawns = new Set(modeData.activeKeySpawns);
    state._serverModes = {
      pve: serverBackupData.pve || serverBackupData.modes?.pve || null,
      pvp: serverBackupData.pvp || serverBackupData.modes?.pvp || null
    };
  }
  state._stateReady = true;
  applyUiTheme();

  let loadedMaps = null;
  for (let attempt = 0; attempt < 15; attempt++) {
    try {
      const resp = await fetch(getMasterDataUrl(), { cache: "no-store" });
      if (resp.ok) { loadedMaps = await resp.json(); break; }
    } catch (e) {}
    await new Promise(r => setTimeout(r, 700));
  }
  if (!loadedMaps) {
    alert(state.lang === "de" ? "Fehler beim Laden der Master-JSON (Server antwortet nicht)." : "Error loading Master JSON (local server not responding).");
    return;
  }
  state.maps = loadedMaps;
  for (const [mKey, mObj] of Object.entries(state.maps || {})) {
    (mObj?.questObjectives || []).forEach((o, idx) => {
      if (isObjDone(mKey, o, idx)) {
        state.completedObjectives.add(getStableObjKey(mKey, o));
        const tk = getTextObjKey(mKey, o);
        const gk = getGlobalTextObjKey(o);
        if (tk) state.completedObjectives.add(tk);
        if (gk) state.completedObjectives.add(gk);
      }
    });
  }
  if (serverBackupData?.filters) {
    applyFilterState(serverBackupData.filters);
  } else {
    try { applyFilterState(JSON.parse(localStorage.getItem("tq_filters") || "null")); } catch (e) {}
  }
  if (els.gameModeToggle) els.gameModeToggle.textContent = state.gameMode.toUpperCase();
  els.langToggle.textContent = state.lang.toUpperCase();
  els.factionSelect.value = state.faction;
  applyStaticI18n();
  els.mapStage.style.cssText = "position:relative;overflow:hidden;";
  els.panZoomWrapper.style.cssText = "position:absolute;top:0px;left:0px;transform-origin:0 0;";
  populateMapSelect(); setupEvents(); await loadMap(state.currentMapKey);
}

function populateMapSelect() {
  const prev = els.mapSelect.value || state.currentMapKey;
  els.mapSelect.innerHTML = "";
  const allKeys = Object.keys(state.maps).sort((a, b) => tField(state.maps[a], "name").localeCompare(tField(state.maps[b], "name")));
  const visibleKeys = allKeys.filter(k => !state.hiddenMaps.has(k));
  const keys = visibleKeys.length ? visibleKeys : allKeys;
  for (const k of keys) {
    const opt = document.createElement("option");
    opt.value = k; opt.textContent = tField(state.maps[k], "name");
    els.mapSelect.appendChild(opt);
  }
  state.currentMapKey = keys.includes(prev) ? prev : (keys.includes("customs") ? "customs" : keys.at(0));
  els.mapSelect.value = state.currentMapKey;
}
async function fetchSatSvgWithZoomFallback(mapObj) {
  const defaultFile = mapObj.satSvgFile;
  const baseName = defaultFile ? defaultFile.split("/").pop() : "";
  const candidates = [];
  if (defaultFile && state.satZoom !== "auto") {
    const startZ = Number(state.satZoom);
    for (let z = startZ; z >= 3; z--) candidates.push("Tarkov_Map_Daten/SVG_Maps_Sat/zoom_" + z + "/" + baseName);
  }
  if (defaultFile) candidates.push(defaultFile);

  for (const url of candidates) {
    try {
      const resp = await fetch(url);
      if (resp.ok) {
        const txt = await resp.text();
        const m = txt.match(/viewBox="([^"]+)"/i);
        return { text: txt, viewBox: m ? m.at(1) : (mapObj.satViewBox || "0 0 1000 1000") };
      }
    } catch (e) {}
  }
  return { text: "", viewBox: mapObj.satViewBox || "0 0 1000 1000" };
}

function mapPointBetweenStyles(mapObj, svgX, svgY, toSat) {
  const pairs = [];
  for (const col of ["extracts", "spawns", "locks", "questObjectives"]) {
    for (const it of mapObj?.[col] || []) {
      if (it?.px != null && it?.py != null && it?.sat_px != null && it?.sat_py != null) {
        const ax = Number(it.px), ay = Number(it.py), sx = Number(it.sat_px), sy = Number(it.sat_py);
        if (!isNaN(ax) && !isNaN(ay) && !isNaN(sx) && !isNaN(sy)) {
          pairs.push(toSat ? [ax, ay, sx, sy] : [sx, sy, ax, ay]);
        }
      }
    }
  }
  if (pairs.length < 3) return null;
  let s_xx = 0, s_xy = 0, s_x = 0, s_yy = 0, s_y = 0, n = pairs.length;
  let r_xx = 0, r_yx = 0, r_x = 0, r_xy = 0, r_yy = 0, r_y = 0;
  for (const [x1, y1, x2, y2] of pairs) {
    s_xx += x1 * x1; s_xy += x1 * y1; s_x += x1; s_yy += y1 * y1; s_y += y1;
    r_xx += x1 * x2; r_yx += y1 * x2; r_x += x2; r_xy += x1 * y2; r_yy += y1 * y2; r_y += y2;
  }
  const solve3 = (rhs) => {
    const A = [[s_xx, s_xy, s_x, rhs[0]], [s_xy, s_yy, s_y, rhs[1]], [s_x, s_y, n, rhs[2]]];
    for (let c = 0; c < 3; c++) {
      let piv = c;
      for (let r = c + 1; r < 3; r++) if (Math.abs(A[r][c]) > Math.abs(A[piv][c])) piv = r;
      [A[c], A[piv]] = [A[piv], A[c]];
      if (Math.abs(A[c][c]) < 1e-9) return null;
      for (let r = c + 1; r < 3; r++) {
        const f = A[r][c] / A[c][c];
        for (let k = c; k < 4; k++) A[r][k] -= f * A[c][k];
      }
    }
    const res = new Array();
    for (let i = 2; i >= 0; i--) res[i] = (A[i][3] - res.slice(i + 1).reduce((s, v, j) => s + A[i][i + 1 + j] * v, 0)) / A[i][i];
    return res;
  };
  const cx = solve3([r_xx, r_yx, r_x]), cy = solve3([r_xy, r_yy, r_y]);
  if (!cx || !cy) return null;
  const scaleFactor = Math.hypot(cx[0], cy[0]) || 1;
  return { x: cx[0] * svgX + cx[1] * svgY + cx[2], y: cy[0] * svgX + cy[1] * svgY + cy[2], scaleFactor };
}

async function loadMap(mapKey, skipReset = false) {
  const sameMap = (state.currentMapKey === mapKey && skipReset);
  const wasSat = Boolean(state._activeMapIsSat);
  const stageW = els.mapStage.clientWidth || (window.innerWidth - 390);
  const stageH = els.mapStage.clientHeight || window.innerHeight;
  const prevVb = (state.activeViewBox || "0 0 1000 1000").trim().split(/[\s,]+/).map(Number);
  const prevVbX = prevVb.at(0) || 0, prevVbY = prevVb.at(1) || 0, prevVbW = prevVb.at(2) || 1000, prevVbH = prevVb.at(3) || 1000;
  const oldRelX = state.mapWidth && state.zoom ? ((stageW * 0.5 - state.panX) / (state.mapWidth * state.zoom)) : 0.5;
  const oldRelY = state.mapHeight && state.zoom ? ((stageH * 0.5 - state.panY) / (state.mapHeight * state.zoom)) : 0.5;
  const oldCenterSvgX = prevVbX + oldRelX * prevVbW;
  const oldCenterSvgY = prevVbY + oldRelY * prevVbH;
  const oldPxPerSvg = prevVbW ? ((state.zoom * state.mapWidth) / prevVbW) : 1;

  state.currentMapKey = mapKey; els.mapSelect.value = mapKey; savePrefs();
  if (!sameMap) state.rotation = Number(state.mapRotations[mapKey] || 0);
  const mapObj = state.maps[mapKey];
  if (!mapObj) return;
  const oldBoard = document.getElementById("noMapQuestBoard");
  if (oldBoard) oldBoard.remove();
  updateStyleButtonLabel();
  if (!sameMap) state.currentFloor = mapObj.defaultFloor || "Ground_Level";

  const useSat = isSatActive(mapObj);
  state._activeMapIsSat = useSat;
  let svgText = "", rawVb = (useSat ? mapObj.satViewBox : mapObj.viewBox) || "0 0 1000 1000";

  try {
    if (useSat) {
      const res = await fetchSatSvgWithZoomFallback(mapObj);
      svgText = res.text; rawVb = res.viewBox;
    } else {
      svgText = mapObj.svgFile ? await (await fetch(mapObj.svgFile)).text() : "";
    }
  } catch (e) { console.error("SVG Load Error:", e); }

  state.activeViewBox = rawVb;
  const vb = rawVb.trim().split(/[\s,]+/).map(Number);
  state.mapWidth = vb.at(2) || 1000; state.mapHeight = vb.at(3) || 1000;
  els.mapContainer.style.width = state.mapWidth + "px"; els.mapContainer.style.height = state.mapHeight + "px";

  let baseLayer = document.getElementById("baseSvgLayer");
  if (!baseLayer) {
    baseLayer = document.createElement("div"); baseLayer.id = "baseSvgLayer";
    baseLayer.style.cssText = "position:absolute;top:0;left:0;width:100%;height:100%;z-index:1;pointer-events:none;";
    const oldImg = document.getElementById("mapImage"); if (oldImg) oldImg.remove();
    els.mapContainer.insertBefore(baseLayer, els.mapContainer.firstChild);
  }

  svgText = svgText.replace(/<style[^>]*>([\s\S]*?)<\/style>/gi, (m, css) => {
    const scoped = css.replace(/([^{}@]+)\{/g, (m2, sel) => {
      const s = sel.trim();
      if (!s || s.startsWith("@") || s.startsWith("from") || s.startsWith("to") || /^\d+%$/.test(s)) return m2;
      return s.split(",").map(part => "#baseSvgLayer " + part.trim()).join(", ") + " {";
    });
    return "<style>" + scoped + "</style>";
  });
  baseLayer.innerHTML = svgText;
  const innerSvg = baseLayer.querySelector("svg");
  if (innerSvg) {
    innerSvg.removeAttribute("width"); innerSvg.removeAttribute("height");
    innerSvg.setAttribute("viewBox", rawVb);
    innerSvg.setAttribute("preserveAspectRatio", "none");
    innerSvg.style.cssText = "width:100%;height:100%;display:block;shape-rendering:crispEdges;";
    if (useSat) {
      innerSvg.querySelectorAll("image").forEach(im => {
        const ix = parseFloat(im.getAttribute("x"));
        const iy = parseFloat(im.getAttribute("y"));
        const iw = parseFloat(im.getAttribute("width"));
        const ih = parseFloat(im.getAttribute("height"));
        if (!isNaN(ix) && !isNaN(iy) && !isNaN(iw) && !isNaN(ih)) {
          const padX = iw * 0.004;
          const padY = ih * 0.004;
          im.setAttribute("x", String(ix - padX));
          im.setAttribute("y", String(iy - padY));
          im.setAttribute("width", String(iw + padX * 2));
          im.setAttribute("height", String(ih + padY * 2));
        }
      });
    }
  }

  applyFloorToSvg(mapObj);
  if (sameMap) {
    const mapped = (wasSat !== useSat) ? mapPointBetweenStyles(mapObj, oldCenterSvgX, oldCenterSvgY, useSat) : null;
    const newVbX = vb.at(0) || 0, newVbY = vb.at(1) || 0, newVbW = vb.at(2) || 1000, newVbH = vb.at(3) || 1000;
    if (mapped && mapped.scaleFactor > 0.001) {
      const targetRelX = (mapped.x - newVbX) / newVbW;
      const targetRelY = (mapped.y - newVbY) / newVbH;
      const newPxPerSvg = oldPxPerSvg / mapped.scaleFactor;
      state.zoom = (newPxPerSvg * newVbW) / state.mapWidth;
      state.panX = stageW * 0.5 - targetRelX * state.mapWidth * state.zoom;
      state.panY = stageH * 0.5 - targetRelY * state.mapHeight * state.zoom;
    } else {
      state.zoom = (oldPxPerSvg * newVbW) / state.mapWidth;
      state.panX = stageW * 0.5 - oldRelX * state.mapWidth * state.zoom;
      state.panY = stageH * 0.5 - oldRelY * state.mapHeight * state.zoom;
    }
    applyTransform();
  } else if (!skipReset) {
    resetView();
  }
  const swSpan = document.querySelector('[data-i18n="fltSwitches"]');
  if (swSpan) {
    swSpan.textContent = (state.currentMapKey === "the-labyrinth")
      ? (state.lang === "de" ? "🧩 Schalter & Rätsel" : "🧩 Switches & Puzzles")
      : tUi("fltSwitches");
  }
  renderFloorButtons(mapObj); populateTraderFilter(mapObj); renderQuestList(); renderPacklist(); renderMarkers();
}

function applyFloorToSvg(mapObj) {
  const baseLayer = document.getElementById("baseSvgLayer");
  if (!baseLayer) return;
  const LAB_SVG_IDS = { First_Level: "Ground_Level", Technical_Level: "Technical" };
  const ICE_SVG_IDS = {
    "Archives": ["Accommodation_(lower)"],
    "Conference_Room": ["Accommodation_(mid)"],
    "Cabins": ["Accommodation_(upper)"],
    "Engine_Room": ["Engine_Room", "Engine_Room_(upper)", "Control_Room"],
    "Fuel_Pumps": ["Fuel_Pumps", "Fuel_Pumps_(lower)"]
  };
  const resolveSvgIds = (fl) => {
    if (state.currentMapKey === "the-lab") return [LAB_SVG_IDS[fl] || fl];
    if (state.currentMapKey === "icebreaker") {
      if (fl === "Infirmary") return ["Ground_Level"];
      const base = fl.replace(/_\(-?\d+\)$/, "");
      return [fl, ...(ICE_SVG_IDS[base] || [base])];
    }
    return [fl];
  };
  const allFloors = new Set(mapObj.floors || []);
  if (mapObj.defaultFloor) allFloors.add(mapObj.defaultFloor);
  if (state.currentMapKey === "icebreaker") {
    baseLayer.querySelectorAll("svg > g[id]").forEach(g => {
      g.style.display = "none";
    });
  }
  const exclusiveMap = (state.currentMapKey === "icebreaker" || state.currentMapKey === "the-lab");
  const isUnderground = (state.currentMapKey !== "the-lab") && /basement|bunker|underground|tunnel|parking|technical|sub/i.test(state.currentFloor);
  for (const fl of allFloors) {
    const showThis = (state.currentFloor === "ALL" || fl === state.currentFloor);
    for (const svgId of resolveSvgIds(fl)) {
      const el = baseLayer.querySelector('[id="' + svgId.replace(/"/g, '\\"') + '"]');
      if (!el) continue;
      if (showThis) {
        el.style.display = ""; el.style.opacity = "1";
      } else if (state.currentMapKey === "interchange" && fl === mapObj.defaultFloor) {
        el.style.display = ""; el.style.opacity = "0.22";
      } else if (!exclusiveMap && !isUnderground && fl === mapObj.defaultFloor) {
        el.style.display = ""; el.style.opacity = "0.25";
      } else {
        el.style.display = "none";
      }
    }
  }
}

function mapToStage(mx, my) {
  const cx = (state.mapWidth * state.zoom) * 0.5;
  const cy = (state.mapHeight * state.zoom) * 0.5;
  const rad = ((state.rotation || 0) * Math.PI) / 180;
  const cos = Math.cos(rad), sin = Math.sin(rad);
  const dx = mx - cx, dy = my - cy;
  return {
    x: state.panX + cx + dx * cos - dy * sin,
    y: state.panY + cy + dx * sin + dy * cos
  };
}

function stageToMap(sx, sy) {
  const cx = (state.mapWidth * state.zoom) * 0.5;
  const cy = (state.mapHeight * state.zoom) * 0.5;
  const rad = (-(state.rotation || 0) * Math.PI) / 180;
  const cos = Math.cos(rad), sin = Math.sin(rad);
  const dx = sx - (state.panX + cx), dy = sy - (state.panY + cy);
  return {
    x: cx + dx * cos - dy * sin,
    y: cy + dx * sin + dy * cos
  };
}

function getWrapperCssTransform(scaleVal) {
  const rot = state.rotation || 0;
  if (!rot) {
    return "translate(" + state.panX + "px, " + state.panY + "px) scale(" + scaleVal + ")";
  }
  const cx = (state.mapWidth * state.zoom) * 0.5;
  const cy = (state.mapHeight * state.zoom) * 0.5;
  const rad = (rot * Math.PI) / 180;
  const cos = Math.cos(rad), sin = Math.sin(rad);
  const tx = state.panX + cx - (cx * cos - cy * sin);
  const ty = state.panY + cy - (cx * sin + cy * cos);
  return "translate(" + tx + "px, " + ty + "px) rotate(" + rot + "deg) scale(" + scaleVal + ")";
}

function setMapRotation(newDeg, keepCenter = true) {
  const normDeg = ((Number(newDeg) % 360) + 360) % 360;
  const stageW = els.mapStage.clientWidth || (window.innerWidth - 390);
  const stageH = els.mapStage.clientHeight || window.innerHeight;
  const oldCenterMap = keepCenter ? stageToMap(stageW * 0.5, stageH * 0.5) : null;

  state.rotation = normDeg;
  state.mapRotations[state.currentMapKey] = normDeg;
  localStorage.setItem("tq_map_rotations", JSON.stringify(state.mapRotations));
  if (typeof triggerServerAutoBackup === "function") triggerServerAutoBackup();

  if (oldCenterMap) {
    const newCenterStage = mapToStage(oldCenterMap.x, oldCenterMap.y);
    state.panX += (stageW * 0.5 - newCenterStage.x);
    state.panY += (stageH * 0.5 - newCenterStage.y);
  }
  applyTransform();
}

function resetView(resetRot = false) {
  if (resetRot) {
    state.rotation = 0;
    state.mapRotations[state.currentMapKey] = 0;
    localStorage.setItem("tq_map_rotations", JSON.stringify(state.mapRotations));
    if (typeof triggerServerAutoBackup === "function") triggerServerAutoBackup();
  }
  const stageW = els.mapStage.clientWidth || (window.innerWidth - 390), stageH = els.mapStage.clientHeight || window.innerHeight;
  const rad = ((state.rotation || 0) * Math.PI) / 180;
  const rotW = Math.abs(state.mapWidth * Math.cos(rad)) + Math.abs(state.mapHeight * Math.sin(rad));
  const rotH = Math.abs(state.mapWidth * Math.sin(rad)) + Math.abs(state.mapHeight * Math.cos(rad));
  state.zoom = Math.max(Math.min((stageW - 60) / (rotW || 1000), (stageH - 60) / (rotH || 1000)), 0.1);
  state.panX = (stageW - state.mapWidth * state.zoom) / 2;
  state.panY = (stageH - state.mapHeight * state.zoom) / 2;
  applyTransform();
}

function updateMarkerPositions() {
  const layer = document.getElementById("htmlMarkerLayer");
  if (!layer) return;
  const vbX = Number(layer.dataset.vbx || 0), vbY = Number(layer.dataset.vby || 0);
  const vbW = Number(layer.dataset.vbw || 1000), vbH = Number(layer.dataset.vbh || 1000);
  for (const pin of layer.children) {
    const px = Number(pin.dataset.px), py = Number(pin.dataset.py);
    const ox = Number(pin.dataset.ox || 0), oy = Number(pin.dataset.oy || 0);
    const mx = ((px - vbX) / vbW) * state.mapWidth * state.zoom;
    const my = ((py - vbY) / vbH) * state.mapHeight * state.zoom;
    const pt = mapToStage(mx, my);
    pin.style.transform = "translate(" + (pt.x - ox) + "px, " + (pt.y - oy) + "px)";
  }
}

let sharpTimer = null;
function applyTransform() {
  const curW = parseFloat(els.panZoomWrapper.style.width) || state.mapWidth;
  const curScaleX = (state.mapWidth * state.zoom) / curW;
  els.panZoomWrapper.style.transformOrigin = "0 0";
  els.panZoomWrapper.style.transform = getWrapperCssTransform(curScaleX);

  clearTimeout(sharpTimer);
  sharpTimer = setTimeout(() => {
    const bakeScale = Math.min(state.zoom, 12000 / Math.max(state.mapWidth, state.mapHeight, 1));
    const w = Math.round(state.mapWidth * bakeScale);
    const h = Math.round(state.mapHeight * bakeScale);
    const remScale = state.zoom / bakeScale;
    els.panZoomWrapper.style.width = w + "px";
    els.panZoomWrapper.style.height = h + "px";
    els.mapContainer.style.width = w + "px";
    els.mapContainer.style.height = h + "px";
    els.panZoomWrapper.style.transform = getWrapperCssTransform(remScale);
  }, 20);

  updateMarkerPositions();
}

function getIcebreakerDeckNum(raw) {
  const m = (raw || "").match(/_\((-?\d+)\)$/);
  if (m) return Number(m[1]);
  if (raw === "Infirmary") return 0;
  return Number(ICEBREAKER_DECKS[raw] ?? -99);
}

function formatFloorName(raw) {
  if (!raw) return "Standard";
  if (state.currentMapKey === "icebreaker") {
    const dk = getIcebreakerDeckNum(raw);
    const clean = raw.replace(/_\(-?\d+\)$/, "").replace(/_/g, " ");
    return (dk > -99 ? "[" + dk + "] " : "") + clean;
  }
  return raw.replace(/_/g, " ");
}

function renderFloorButtons(mapObj) {
  const floors = mapObj.floors?.length ? [...mapObj.floors] : [];
  if (mapObj.defaultFloor && !floors.includes(mapObj.defaultFloor)) floors.unshift(mapObj.defaultFloor);
  if (state.currentMapKey === "icebreaker") {
    floors.sort((a, b) => getIcebreakerDeckNum(b) - getIcebreakerDeckNum(a));
  }
  els.floorButtons.innerHTML = ""; els.hudFloorBar.innerHTML = "";
  if (floors.length <= 1) { els.floorSection.classList.add("hidden"); els.hudFloorBar.classList.add("hidden"); return; }
  els.floorSection.classList.remove("hidden"); els.hudFloorBar.classList.remove("hidden");
  for (const fl of [...floors, "ALL"]) {
    const label = fl === "ALL" ? (state.lang === "de" ? "Alle Ebenen" : "All Floors") : formatFloorName(fl);
    for (const box of [els.floorButtons, els.hudFloorBar]) {
      const btn = document.createElement("button");
      btn.className = "floor-btn" + (state.currentFloor === fl ? " active" : "");
      btn.textContent = label; btn.onclick = () => selectFloor(fl);
      box.appendChild(btn);
    }
  }
}

function selectFloor(fl) {
  state.currentFloor = fl;
  const mapObj = state.maps[state.currentMapKey];
  applyFloorToSvg(mapObj); renderFloorButtons(mapObj); renderMarkers();
}
function populateTraderFilter(mapObj) {
  const traders = new Map();
  for (const q of mapObj.questObjectives || []) if (q.trader?.id) traders.set(q.trader.id, getTraderName(q.trader));
  const prev = els.traderFilter.value;
  els.traderFilter.innerHTML = '<option value="all">' + (state.lang === "de" ? "Alle Händler" : "All Traders") + '</option>';
  for (const [id, name] of [...traders.entries()].sort((a, b) => a.at(1).localeCompare(b.at(1)))) {
    const opt = document.createElement("option"); opt.value = id; opt.textContent = name; els.traderFilter.appendChild(opt);
  }
  if (traders.has(prev)) els.traderFilter.value = prev;
}

function getUniqueMapQuests(mapObj) {
  const map = new Map();
  const list = mapObj.questObjectives || [];
  list.forEach((obj, idx) => {
    if (!obj.taskId) return;
    if (!map.has(obj.taskId)) {
      const cleanHex = (s) => /^[0-9a-f]{24}\s+name$/i.test(s) ? "" : s;
      const deN = cleanHex((obj.taskName_de || "").trim());
      const enN = cleanHex((obj.taskName_en || "").trim());
      const qName = state.lang === "de" ? (deN && enN && deN.toLowerCase() !== enN.toLowerCase() ? deN + " (" + enN + ")" : (deN || enN || obj.taskId)) : (enN || deN || obj.taskId);
      map.set(obj.taskId, {
        taskId: obj.taskId, name: qName, searchNames: (deN + " " + enN).toLowerCase(),
        traderName: getTraderName(obj.trader), traderId: obj.trader?.id || "",
        kappa: obj.kappaRequired, objectives: [], _seenObjKeys: new Map()
      });
    }
    const qEntry = map.get(obj.taskId);
    const uid = getObjUid(state.currentMapKey, obj, idx);
    const isStory = (state.currentMapKey === "story-chapters");
    const itemSig = [...(obj.requiredItems || []), ...(obj.handoverItems || []), ...(obj.neededKeys || [])].map(it => it?.id || "").filter(Boolean).sort().join(",");
    const mapSig = obj._origMapKey || state.currentMapKey;
    const dedupKey = mapSig + "::" + (obj.objectiveId || (obj.description_en || obj.description_de || "").trim().toLowerCase()) + "::" + itemSig + "::" + (obj.floor || "") + (isStory ? "::" + idx : "");

    if (!isStory && qEntry._seenObjKeys.has(dedupKey)) {
      const existingObj = qEntry._seenObjKeys.get(dedupKey);
      existingObj._allUids.push(uid);
      if (!existingObj.wikiImages?.length && obj.wikiImages?.length) existingObj.wikiImages = obj.wikiImages;
    } else {
      const newObj = { ...obj, _uid: uid, _allUids: [uid], _origIdx: obj._origIdx !== undefined ? obj._origIdx : idx };
      qEntry._seenObjKeys.set(dedupKey, newObj);
      qEntry.objectives.push(newObj);
    }
  });
  return [...map.values()].sort((a, b) => (a.name || "").localeCompare(b.name || ""));
}

function getAllTaskUidsAcrossMaps(taskId) {
  const all = [];
  for (const [mKey, mObj] of Object.entries(state.maps)) {
    if (mKey === "no-map" || mKey === "story-chapters" || !mObj) continue;
    (mObj.questObjectives || []).forEach((o, idx) => {
      if (o.taskId === taskId) all.push(getObjUid(mKey, o, idx));
    });
  }
  return all;
}

function toggleSingleObjective(taskId, uid, allUids, extraUids = null, objRef = null, mapKey = null) {
  const targetUids = (Array.isArray(extraUids) && extraUids.length) ? extraUids : [uid];
  const activeMk = mapKey || state.currentMapKey;
  const stepIdx = objRef && objRef._origIdx !== undefined ? objRef._origIdx : null;
  const sKey = objRef ? getStableObjKey(activeMk, objRef) : null;
  const tKey = objRef ? getTextObjKey(activeMk, objRef, stepIdx) : null;
  const gKey = objRef ? getGlobalTextObjKey(objRef) : null;

  if (state.completedObjectives.has(uid) || (sKey && state.completedObjectives.has(sKey)) || (tKey && state.completedObjectives.has(tKey)) || (gKey && state.completedObjectives.has(gKey))) {
    for (const id of targetUids) state.completedObjectives.delete(id);
    if (sKey) state.completedObjectives.delete(sKey);
    if (tKey) state.completedObjectives.delete(tKey);
    if (gKey) state.completedObjectives.delete(gKey);
    state.completedQuests.delete(taskId);
    state.selectedQuests.add(taskId);
  } else {
    for (const id of targetUids) state.completedObjectives.add(id);
    if (sKey) state.completedObjectives.add(sKey);
    if (tKey) state.completedObjectives.add(tKey);
    if (gKey) state.completedObjectives.add(gKey);
    if (areAllTaskObjsDone(taskId)) {
      state.completedQuests.add(taskId);
      state.selectedQuests.delete(taskId);
    }
  }
  savePrefs(); renderQuestList(); renderPacklist(); renderMarkers();
}

function openQuestDetail(q) {
  if (!q?.objectives.length) return;
  if (state.currentMapKey === "no-map" || state.currentMapKey === "story-chapters") {
    els.detailCard.classList.add("hidden");
    const targetCard = document.getElementById("board-quest-" + q.taskId);
    if (targetCard) {
      targetCard.scrollIntoView({ behavior: "smooth", block: "start" });
      targetCard.style.transition = "border-color 0.25s, box-shadow 0.25s";
      targetCard.style.borderColor = "var(--accent, #c82828)";
      targetCard.style.boxShadow = "0 0 0 2px color-mix(in srgb, var(--accent, #c82828) 40%, transparent)";
      setTimeout(() => {
        targetCard.style.borderColor = "var(--border, #231517)";
        targetCard.style.boxShadow = "none";
      }, 1400);
    }
    return;
  }
  const isDe = state.lang === "de";
  const first = q.objectives.at(0);
  const descs = [...new Set(q.objectives.map(o => tField(o, "description")).filter(Boolean))];
  const rawKeys = q.objectives.flatMap(o => o.neededKeys || []).map(k => [k.id, k]);
  const keys = [...new Map(rawKeys).values()].map(k => tField(k, "name")).join(", ");
  const itemTotals = new Map();
  for (const o of q.objectives) {
    for (const it of o.requiredItems || []) {
      if (!it?.id) continue;
      const prev = itemTotals.get(it.id);
      itemTotals.set(it.id, { ...it, count: (prev?.count || 0) + (it.count || 1) });
    }
  }
  const items = [...itemTotals.values()].map(i => (i.count > 1 ? i.count + "x " : "") + tField(i, "name")).join(", ");
  const floors = [...new Set(q.objectives.map(o => formatFloorName(o.floor)))].join(", ");
  const hasPins = q.objectives.some(o => o.px !== undefined && o.px !== null);
  const noPinHint = !hasPins ? (isDe ? "\n📍 Keine Map-Pins verfügbar (siehe Wiki-Karte oben)" : "\n📍 No map pins available (see Wiki map above)") : "";
  const bodyTxt = descs.join("\n• ") + (keys ? (isDe ? "\n🔑 Schlüssel: " : "\n🔑 Keys: ") + keys : "") + (items ? "\n📦 Items: " + items : "") + (isDe ? "\nStockwerk: " : "\nFloor: ") + floors + noPinHint;
  showDetails(q.traderName, q.name, bodyTxt, tField(first, "wikiGuide"), first.wikiImages || []);
  const dB = document.createElement("button");
  dB.className = "btn-small btn-accent";
  dB.style.cssText = "margin:4px 0 10px 0;width:100%;";
  dB.textContent = isDe ? "📖 Quest-Details & Bilder öffnen" : "📖 Open Quest Details & Images";
  dB.onclick = () => openQuestDossierModal(q);
  const h3El = els.detailContent.querySelector("h3");
  if (h3El) h3El.insertAdjacentElement("afterend", dB);
  else els.detailContent.insertBefore(dB, els.detailContent.firstChild);
}

function renderQuestList() {
  const mapObj = state.maps[state.currentMapKey];
  if (!mapObj) return;
  const isDe = state.lang === "de";
  const uniqueQuests = getUniqueMapQuests(mapObj);
  const query = els.questSearch.value.trim().toLowerCase();
  const traderId = els.traderFilter.value;
  const onlySel = els.onlySelectedQuests.checked;
  const showDone = els.showCompletedQuests?.checked || false;

  const isMapQuestDone = (q) => {
    return state.completedQuests.has(q.taskId) || (q.objectives.length > 0 && q.objectives.every((o, i) => isObjDone(state.currentMapKey, o, i)));
  };

  const activeMultiQuests = uniqueQuests.filter(q => state.selectedQuests.has(q.taskId) && !isMapQuestDone(q) && q.objectives.length > 1);
  els.selectedQuestCount.textContent = uniqueQuests.filter(q => state.selectedQuests.has(q.taskId) && !isMapQuestDone(q)).length;
  if (els.completedQuestCount) {
    els.completedQuestCount.textContent = uniqueQuests.filter(q => isMapQuestDone(q)).length;
  }
  const filterRowEl = els.showCompletedQuests?.closest("label")?.parentElement || els.clearQuestsBtn?.parentElement;
  if (filterRowEl) {
    let toggleAllSubsBtn = document.getElementById("toggleAllSidebarSubsBtn");
    if (!toggleAllSubsBtn) {
      filterRowEl.style.display = "flex";
      filterRowEl.style.alignItems = "center";
      filterRowEl.style.gap = "12px";
      toggleAllSubsBtn = document.createElement("button");
      toggleAllSubsBtn.id = "toggleAllSidebarSubsBtn";
      toggleAllSubsBtn.type = "button";
      toggleAllSubsBtn.style.cssText = "margin-left:auto;background:none;border:none;color:#94a3b8;font-size:0.74rem;cursor:pointer;padding:0;white-space:nowrap;";
      filterRowEl.appendChild(toggleAllSubsBtn);
    }
    toggleAllSubsBtn.style.display = activeMultiQuests.length ? "" : "none";
    const allCollapsed = activeMultiQuests.length > 0 && activeMultiQuests.every(q => state.collapsedSidebarQuests.has(q.taskId));
    toggleAllSubsBtn.textContent = allCollapsed
      ? (isDe ? "▸ Alle ausklappen" : "▸ Expand all")
      : (isDe ? "▾ Alle einklappen" : "▾ Collapse all");
    toggleAllSubsBtn.onclick = () => {
      if (allCollapsed) {
        for (const q of activeMultiQuests) state.collapsedSidebarQuests.delete(q.taskId);
      } else {
        for (const q of activeMultiQuests) state.collapsedSidebarQuests.add(q.taskId);
      }
      savePrefs();
      renderQuestList();
    };
  }
  els.questList.innerHTML = "";

  for (const q of uniqueQuests) {
    const allUids = q.objectives.flatMap(o => o._allUids || [o._uid]);
    const isDone = isMapQuestDone(q);
    const isSel = state.selectedQuests.has(q.taskId) && !isDone;
    if ((isDone && !showDone) || (onlySel && !isSel) || (traderId !== "all" && q.traderId !== traderId)) continue;
    if (query && !(q.searchNames || q.name.toLowerCase()).includes(query) && !q.traderName.toLowerCase().includes(query)) continue;

    const doneObjCount = q.objectives.filter((o, i) => isObjDone(state.currentMapKey, o, i)).length;
    const spotLabel = (q.objectives.length > 1 && doneObjCount > 0)
      ? (q.objectives.length - doneObjCount) + "/" + q.objectives.length + (isDe ? " Spot(s) offen" : " spot(s) left")
      : q.objectives.length + (isDe ? " Spot(s)" : " spot(s)");

    const item = document.createElement("div");
    item.className = "quest-item" + (isSel ? " selected" : "") + (isDone ? " completed" : "");
    item.style.flexWrap = "wrap";

    const left = document.createElement("div");
    left.className = "quest-left"; left.style.flex = "1";
    const chk = document.createElement("input"); chk.type = "checkbox"; chk.checked = isSel;
    const isSubCollapsed = state.collapsedSidebarQuests.has(q.taskId);
    const meta = document.createElement("div"); meta.className = "quest-meta";
    meta.innerHTML = '<div class="quest-title">' + q.name + '</div><div class="quest-sub">' + q.traderName + ' • ' + spotLabel + (q.kappa ? " • Kappa" : "") + '</div>';
    left.appendChild(chk); left.appendChild(meta);

    const subToggleBtn = document.createElement("button");
    if (isSel && q.objectives.length > 1) {
      subToggleBtn.type = "button";
      subToggleBtn.title = isDe ? (isSubCollapsed ? "Teilziele ausklappen" : "Teilziele einklappen") : (isSubCollapsed ? "Expand objectives" : "Collapse objectives");
      subToggleBtn.textContent = isSubCollapsed ? "▸" : "▾";
      subToggleBtn.style.cssText = "background:transparent;border:1px solid #334155;color:#94a3b8;border-radius:5px;width:24px;height:24px;font-size:0.78rem;cursor:pointer;margin-right:4px;flex-shrink:0;";
      subToggleBtn.onclick = (e) => {
        e.stopPropagation();
        if (state.collapsedSidebarQuests.has(q.taskId)) state.collapsedSidebarQuests.delete(q.taskId);
        else state.collapsedSidebarQuests.add(q.taskId);
        savePrefs();
        renderQuestList();
      };
    }

    const dossierSideBtn = document.createElement("button");
    dossierSideBtn.type = "button";
    dossierSideBtn.title = isDe ? "Quest-Details öffnen" : "Open Quest Details";
    dossierSideBtn.textContent = "📖";
    dossierSideBtn.style.cssText = "background:transparent;border:1px solid #334155;color:#38bdf8;border-radius:5px;width:24px;height:24px;font-size:0.74rem;cursor:pointer;margin-right:4px;flex-shrink:0;";
    dossierSideBtn.onclick = (e) => {
      e.stopPropagation();
      if (typeof openQuestDossierModal === "function") openQuestDossierModal(q);
    };

    const doneBtn = document.createElement("button");
    doneBtn.type = "button"; doneBtn.className = "quest-done-btn";
    doneBtn.textContent = isDone ? (isDe ? "✓ Erledigt" : "✓ Done") : "✓";
    if (isDone && liveSyncState.enabled) {
      doneBtn.title = isDe
        ? "Auto-Sync aktiv: Zum manuellen Zurücksetzen erst in den Einstellungen (⚙️) deaktivieren."
        : "Auto-Sync active: Disable it in Settings (⚙️) first to manually uncheck.";
    }

    const clearAllDoneKeysForQuest = () => {
      state.completedQuests.delete(q.taskId);
      for (const id of allUids) state.completedObjectives.delete(id);
      for (const uid of getAllTaskUidsAcrossMaps(q.taskId)) state.completedObjectives.delete(uid);
      for (const [mKey, mObj] of Object.entries(state.maps || {})) {
        (mObj?.questObjectives || []).forEach((o, i) => {
          if (o.taskId === q.taskId) {
            state.completedObjectives.delete(getStableObjKey(mKey, o));
            const tk0 = getTextObjKey(mKey, o);
            const tkI = getTextObjKey(mKey, o, i);
            const gk = getGlobalTextObjKey(o);
            if (tk0) state.completedObjectives.delete(tk0);
            if (tkI) state.completedObjectives.delete(tkI);
            if (gk) state.completedObjectives.delete(gk);
          }
        });
      }
    };

    chk.onclick = (e) => {
      e.stopPropagation();
      if (isDone && liveSyncState.enabled) {
        chk.checked = false;
        showDarkToast(isDe
          ? "Auto-Sync ist aktiv! Deaktiviere 'Quests & Marker-Spots automatisch abhaken' in den Einstellungen (⚙️), um erledigte Quests manuell zurückzusetzen."
          : "Auto-Sync is active! Disable 'Auto-activate & check off quests & spots' in Settings (⚙️) first to manually re-enable completed quests.", false);
        return;
      }
      if (chk.checked) {
        if (isDone) clearAllDoneKeysForQuest();
        state.selectedQuests.add(q.taskId);
      } else {
        state.selectedQuests.delete(q.taskId);
      }
      savePrefs(); renderQuestList(); renderPacklist(); renderMarkers();
    };

    doneBtn.onclick = (e) => {
      e.stopPropagation();
      if (isDone) {
        if (liveSyncState.enabled) {
          showDarkToast(state.lang === "de"
            ? "Auto-Sync ist aktiv! Deaktiviere 'Quests & Marker-Spots automatisch abhaken' in den Einstellungen (⚙️), um erledigte Quests manuell zurückzusetzen."
            : "Auto-Sync is active! Disable 'Auto-check quests & spots' in Settings (⚙️) to manually reset completed quests.", false);
          return;
        }
        clearAllDoneKeysForQuest();
        state.selectedQuests.add(q.taskId);
      } else {
        for (const id of allUids) state.completedObjectives.add(id);
        for (const o of q.objectives) state.completedObjectives.add(getStableObjKey(state.currentMapKey, o));
        const globalUids = typeof getAllTaskUidsAcrossMaps === "function" ? getAllTaskUidsAcrossMaps(q.taskId) : allUids;
        if (globalUids.length > 0 && globalUids.every(id => state.completedObjectives.has(id))) {
          state.completedQuests.add(q.taskId); state.selectedQuests.delete(q.taskId);
        }
      }
      savePrefs(); renderQuestList(); renderPacklist(); renderMarkers();
    };
	
    item.onclick = () => {
      if (!isSel) {
        state.selectedQuests.add(q.taskId); state.completedQuests.delete(q.taskId);
        if (allUids.every(id => state.completedObjectives.has(id))) for (const id of allUids) state.completedObjectives.delete(id);
        savePrefs(); renderQuestList(); renderPacklist(); renderMarkers();
      }
      openQuestDetail(q);
    };

    item.appendChild(left);
    if (isSel && q.objectives.length > 1) item.appendChild(subToggleBtn);
    item.appendChild(dossierSideBtn);
    item.appendChild(doneBtn);

    if (isSel && q.objectives.length > 1 && !isSubCollapsed) {
      const subList = document.createElement("div");
      subList.style.cssText = "width:100%;margin-top:6px;padding-top:6px;padding-left:20px;border-top:1px solid rgba(51,65,85,0.65);display:flex;flex-direction:column;gap:4px;";
      subList.onclick = (e) => e.stopPropagation();

      q.objectives.forEach((obj, idx) => {
        const objCompleted = isObjDone(state.currentMapKey, obj, idx);
        const row = document.createElement("label");
        row.style.cssText = "display:flex;align-items:flex-start;gap:6px;font-size:0.74rem;cursor:pointer;color:" + (objCompleted ? "#64748b" : "#cbd5e1") + ";text-decoration:" + (objCompleted ? "line-through" : "none") + ";";

        const sChk = document.createElement("input");
        sChk.type = "checkbox"; sChk.checked = !objCompleted;
        sChk.style.cssText = "margin-top:2px;accent-color:#38bdf8;cursor:pointer;";
        sChk.onchange = () => toggleSingleObjective(q.taskId, obj._uid, allUids, obj._allUids, obj, state.currentMapKey);

        const desc = formatObjDescPlain(obj);
        const shortDesc = desc ? (desc.length > 52 ? desc.slice(0, 50) + "…" : desc) : "Spot #" + (idx + 1);
        const flTxt = obj.floor ? " [" + formatFloorName(obj.floor) + "]" : "";
        const txt = document.createElement("span");
        txt.textContent = "#" + (idx + 1) + ": " + shortDesc + flTxt;

        row.appendChild(sChk); row.appendChild(txt); subList.appendChild(row);
      });
      item.appendChild(subList);
    }
    els.questList.appendChild(item);
  }
}
function findQuestForDossier(taskId, preferredMapKey) {
  const tryMaps = [preferredMapKey, state.currentMapKey, "no-map", "story-chapters", ...Object.keys(state.maps)].filter(Boolean);
  for (const mk of tryMaps) {
    const mObj = state.maps[mk];
    if (!mObj) continue;
    const objs = (mObj.questObjectives || []).filter(o => o.taskId === taskId);
    if (objs.length) {
      const first = objs.at(0);
      const cleanHex = (s) => /^[0-9a-f]{24}\s+name$/i.test(s) ? "" : s;
      const deN = cleanHex((first.taskName_de || "").trim());
      const enN = cleanHex((first.taskName_en || "").trim());
      const qName = state.lang === "de" ? (deN && enN && deN.toLowerCase() !== enN.toLowerCase() ? deN + " (" + enN + ")" : (deN || enN || taskId)) : (enN || deN || taskId);
      return {
        taskId, name: qName, traderName: getTraderName(first.trader), traderId: first.trader?.id || "",
        kappa: first.kappaRequired,
        objectives: objs.map((o, idx) => ({ ...o, _uid: getObjUid(mk, o, idx) }))
      };
    }
  }
  return null;
}

function collectPacklistForSelectedQuests(mapObj) {
  const keysMap = new Map(), itemsMap = new Map(), seen = new Set();
  const scope = (state.currentMapKey === "no-map" || state.currentMapKey === "story-chapters") ? "all" : state.packMapScope;

  const knownKeyDetails = new Map();
  const keyPrimaryMap = new Map();
  for (const [mk, m] of Object.entries(state.maps)) {
    if (mk === "no-map" || !m) continue;
    const mLabel = tField(m, "name") || mk;
    for (const o of m.questObjectives || []) {
      for (const k of o.neededKeys || []) {
        if (!k?.id) continue;
        knownKeyDetails.set(k.id, { ...k, ...knownKeyDetails.get(k.id) });
        if (!keyPrimaryMap.has(k.id)) keyPrimaryMap.set(k.id, { mapKey: mk, mapName: mLabel });
      }
    }
    for (const lk of m.locks || []) {
      if (!lk.key?.id) continue;
      if (!knownKeyDetails.has(lk.key.id)) knownKeyDetails.set(lk.key.id, lk.key);
      if (!keyPrimaryMap.has(lk.key.id)) keyPrimaryMap.set(lk.key.id, { mapKey: mk, mapName: mLabel });
    }
  }
  const searchableKeys = [...knownKeyDetails.values()].filter(k => (k.name_en || "").length >= 6);

  const registerKey = (k, mKey, mName, qName, taskId) => {
    if (!k?.id) return;
    const fullK = { ...(knownKeyDetails.get(k.id) || {}), ...k };
    const inferred = (mKey === "no-map" && keyPrimaryMap.has(k.id)) ? keyPrimaryMap.get(k.id) : null;
    const effMapKey = inferred ? inferred.mapKey : mKey;
    const effMapName = inferred ? inferred.mapName : mName;
    if (scope !== "all" && effMapKey !== state.currentMapKey) return;

    if (!keysMap.has(k.id)) keysMap.set(k.id, { ...fullK, quests: new Map(), maps: new Map() });
    const entry = keysMap.get(k.id);
    if (taskId) entry.quests.set(taskId, { taskId, name: qName, mapKey: effMapKey });
    if (effMapKey) {
      if (effMapKey !== "no-map") {
        entry.maps.delete("no-map");
        entry.maps.set(effMapKey, effMapName);
      } else if (entry.maps.size === 0) {
        entry.maps.set(effMapKey, effMapName);
      }
    }
  };

  const scanEntries = (scope === "all")
    ? Object.entries(state.maps)
    : [[state.currentMapKey, mapObj], ...(state.maps["no-map"] ? [["no-map", state.maps["no-map"]]] : [])];

  for (const [mKey, mObj] of scanEntries) {
    if (!mObj) continue;
    const mName = tField(mObj, "name") || mKey;
    const list = mObj.questObjectives || [];
    list.forEach((obj, idx) => {
      if (!state.selectedQuests.has(obj.taskId) || isObjDone(mKey, obj, idx) || state.completedQuests.has(obj.taskId)) return;
      const qName = tField(obj, "taskName") || obj.taskId;
      for (const k of obj.neededKeys || []) registerKey(k, mKey, mName, qName, obj.taskId);
      const objKey = mKey + "_" + (obj.objectiveId || (obj.taskId + "_" + obj.description_en));
      if (!seen.has(objKey)) {
        seen.add(objKey);
        const reqItems = obj.requiredItems || [];
        for (const it of reqItems) {
          if (!it?.id) continue;
          const isKeyItem = knownKeyDetails.has(it.id) || /\b(key|keycard|schlüssel|schluessel)\b/i.test((it.name_en || "") + " " + (it.name_de || ""));
          if (isKeyItem) {
            registerKey(it, mKey, mName, qName, obj.taskId);
            continue;
          }
          if (mKey === "no-map" && scope !== "all") continue;
          const cnt = it.count || 1;
          if (!itemsMap.has(it.id)) itemsMap.set(it.id, { ...it, totalCount: 0, quests: new Map(), maps: new Map(), mapCounts: new Map() });
          const itEntry = itemsMap.get(it.id);
          itEntry.totalCount += cnt;
          if (obj.taskId) {
            const prevQ = itEntry.quests.get(obj.taskId);
            itEntry.quests.set(obj.taskId, { taskId: obj.taskId, name: qName, mapKey: mKey, count: (prevQ?.count || 0) + cnt });
          }
          if (mKey) {
            if (mKey !== "no-map") {
              itEntry.maps.delete("no-map");
              itEntry.maps.set(mKey, mName);
            } else if (itEntry.maps.size === 0) {
              itEntry.maps.set(mKey, mName);
            }
            itEntry.mapCounts.set(mKey, (itEntry.mapCounts.get(mKey) || 0) + cnt);
          }
        }
        if (mKey === "no-map" && !(obj.neededKeys?.length) && !reqItems.length) {
          const dLow = ((obj.description_en || "") + " " + (obj.description_de || "")).toLowerCase();
          if (/\b(key|keycard|schlüssel|schluessel)\b/.test(dLow)) {
            for (const cand of searchableKeys) {
              const enN = (cand.name_en || "").toLowerCase();
              const deN = (cand.name_de || "").toLowerCase();
              if ((enN && dLow.includes(enN)) || (deN && deN.length >= 6 && dLow.includes(deN))) {
                registerKey(cand, mKey, mName, qName, obj.taskId);
              }
            }
          }
        }
      }
    });
  }
  return { keysMap, itemsMap };
}

async function focusKeySpawn(keyObj, idx = 0) {
  const spawns = keyObj?.mapSpawns || [];
  if (!spawns.length) return;
  const safeIdx = ((idx % spawns.length) + spawns.length) % spawns.length;
  state.keySpawnFocusIdx[keyObj.id] = safeIdx;
  state.activeKeySpawns.add(keyObj.id);
  savePrefs();

  const sp = spawns[safeIdx];
  if (sp.mapKey && sp.mapKey !== state.currentMapKey && state.maps[sp.mapKey]) {
    await loadMap(sp.mapKey, true);
  }
  const mapObj = state.maps[state.currentMapKey];
  if (sp.floor && state.currentFloor !== "ALL" && !isOnCurrentFloor(sp.floor)) {
    const defFloor = mapObj?.defaultFloor || "Ground_Level";
    const targetFl = (sp.floor === "Ground_Level" || sp.floor === "Ground_Floor") ? defFloor : sp.floor;
    if ((mapObj?.floors || []).includes(targetFl) || targetFl === defFloor) selectFloor(targetFl);
    else selectFloor("ALL");
  } else {
    renderPacklist(); renderMarkers();
  }

  const useSat = isSatActive(mapObj);
  const px = useSat && sp.sat_px !== undefined ? sp.sat_px : sp.px;
  const py = useSat && sp.sat_py !== undefined ? sp.sat_py : sp.py;
  if (px !== undefined && py !== undefined && !isNaN(px) && !isNaN(py)) {
    const rawVb = state.activeViewBox || "0 0 1000 1000";
    const vb = rawVb.trim().split(/[\s,]+/).map(Number);
    const vbX = vb.at(0) || 0, vbY = vb.at(1) || 0, vbW = vb.at(2) || 1000, vbH = vb.at(3) || 1000;
    const stageW = els.mapStage.clientWidth || (window.innerWidth - 390);
    const stageH = els.mapStage.clientHeight || window.innerHeight;
    state.zoom = Math.max(state.zoom, 3.2);
    state.panX = stageW * 0.5 - ((px - vbX) / vbW) * state.mapWidth * state.zoom;
    state.panY = stageH * 0.5 - ((py - vbY) / vbH) * state.mapHeight * state.zoom;
    applyTransform();
  }
}
function appendKeySpawnNavigator(container, keyObj, onRefreshPopup) {
  const spawns = keyObj?.mapSpawns || [];
  if (!spawns.length) return;
  const isDe = state.lang === "de";
  const isActive = state.activeKeySpawns.has(keyObj.id);
  const curIdx = state.keySpawnFocusIdx[keyObj.id] || 0;

  const box = document.createElement("div");
  box.style.cssText = "margin-top:10px;padding:8px;background:#0f172a;border:1px solid #334155;border-radius:8px;display:flex;flex-wrap:wrap;align-items:center;gap:6px;";

  if (!isActive) {
    const showBtn = document.createElement("button");
    showBtn.className = "btn-small btn-accent";
    showBtn.style.flex = "1";
    showBtn.textContent = (isDe ? "🔑 Schlüssel-Spawns zeigen (" : "🔑 Show Key Spawns (") + spawns.length + ")";
    showBtn.onclick = async () => { await focusKeySpawn(keyObj, 0); if (onRefreshPopup) onRefreshPopup(); };
    box.appendChild(showBtn);
  } else {
    const prevBtn = document.createElement("button");
    prevBtn.className = "btn-small"; prevBtn.style.cssText = "background:#1e293b;color:#f1f5f9;border:1px solid #334155;padding:4px 8px;";
    prevBtn.textContent = "◀"; prevBtn.disabled = spawns.length <= 1;
    prevBtn.onclick = async () => { await focusKeySpawn(keyObj, curIdx - 1); if (onRefreshPopup) onRefreshPopup(); };

    const lbl = document.createElement("button");
    lbl.type = "button";
    lbl.className = "btn-small";
    const curSp = spawns[curIdx % spawns.length];
    const mLbl = isDe ? (curSp.mapName_de || curSp.mapKey) : (curSp.mapName_en || curSp.mapKey);
    lbl.style.cssText = "flex:1;text-align:center;font-size:0.78rem;font-weight:700;color:#4ade80;cursor:pointer;padding:4px 6px;";
    lbl.title = isDe ? "Auf diesen Spawn zentrieren" : "Center on this spawn";
    lbl.textContent = "📍 Spawn " + ((curIdx % spawns.length) + 1) + " / " + spawns.length + " (" + mLbl + ")";
    lbl.onclick = async () => { await focusKeySpawn(keyObj, curIdx); if (onRefreshPopup) onRefreshPopup(); };

    const nextBtn = document.createElement("button");
    nextBtn.className = "btn-small"; nextBtn.style.cssText = "padding:4px 8px;";
    nextBtn.textContent = "▶"; nextBtn.disabled = spawns.length <= 1;
    nextBtn.onclick = async () => { await focusKeySpawn(keyObj, curIdx + 1); if (onRefreshPopup) onRefreshPopup(); };

    const hideBtn = document.createElement("button");
    hideBtn.className = "btn-small"; hideBtn.style.cssText = "width:100%;background:#3f1d24;color:#fda4af;border:1px solid #881337;margin-top:2px;";
    hideBtn.textContent = isDe ? "✕ Schlüssel-Spawns ausblenden" : "✕ Hide Key Spawns";
    hideBtn.onclick = () => { state.activeKeySpawns.delete(keyObj.id); savePrefs(); renderPacklist(); renderMarkers(); if (onRefreshPopup) onRefreshPopup(); };

    box.appendChild(prevBtn); box.appendChild(lbl); box.appendChild(nextBtn); box.appendChild(hideBtn);
  }
  container.appendChild(box);
}

function getLocksForKey(keyId) {
  const res = [];
  if (!keyId) return res;
  for (const [mKey, mObj] of Object.entries(state.maps)) {
    if (mKey === "no-map" || !mObj) continue;
    for (const lk of mObj.locks || []) {
      if (lk.key?.id === keyId) res.push({ ...lk, mapKey: mKey, mapName_de: mObj.name_de || mKey, mapName_en: mObj.name_en || mKey });
    }
  }
  return res;
}

async function focusKeyLock(keyObj, idx = 0) {
  const locks = getLocksForKey(keyObj?.id);
  if (!locks.length) return;
  const safeIdx = ((idx % locks.length) + locks.length) % locks.length;
  state.keyLockFocusIdx[keyObj.id] = safeIdx;
  if (els.showAllLocks && !els.showAllLocks.checked) { els.showAllLocks.checked = true; savePrefs(); }

  const lk = locks[safeIdx];
  if (lk.mapKey && lk.mapKey !== state.currentMapKey && state.maps[lk.mapKey]) await loadMap(lk.mapKey, true);
  const mapObj = state.maps[state.currentMapKey];
  if (lk.floor && state.currentFloor !== "ALL" && !isOnCurrentFloor(lk.floor)) {
    const defFloor = mapObj?.defaultFloor || "Ground_Level";
    const targetFl = (lk.floor === "Ground_Level" || lk.floor === "Ground_Floor") ? defFloor : lk.floor;
    if ((mapObj?.floors || []).includes(targetFl) || targetFl === defFloor) selectFloor(targetFl);
    else selectFloor("ALL");
  } else {
    renderMarkers();
  }

  const useSat = isSatActive(mapObj);
  const px = useSat && lk.sat_px !== undefined ? lk.sat_px : lk.px;
  const py = useSat && lk.sat_py !== undefined ? lk.sat_py : lk.py;
  if (px !== undefined && py !== undefined && !isNaN(px) && !isNaN(py)) {
    const rawVb = state.activeViewBox || "0 0 1000 1000";
    const vb = rawVb.trim().split(/[\s,]+/).map(Number);
    const vbX = vb.at(0) || 0, vbY = vb.at(1) || 0, vbW = vb.at(2) || 1000, vbH = vb.at(3) || 1000;
    const stageW = els.mapStage.clientWidth || (window.innerWidth - 390);
    const stageH = els.mapStage.clientHeight || window.innerHeight;
    state.zoom = Math.max(state.zoom, 3.2);
    state.panX = stageW * 0.5 - ((px - vbX) / vbW) * state.mapWidth * state.zoom;
    state.panY = stageH * 0.5 - ((py - vbY) / vbH) * state.mapHeight * state.zoom;
    applyTransform();
  }
}

function appendKeyLockNavigator(container, keyObj, onRefreshPopup) {
  const locks = getLocksForKey(keyObj?.id);
  if (!locks.length) return;
  const isDe = state.lang === "de";
  const curIdx = state.keyLockFocusIdx[keyObj.id] ?? -1;

  const box = document.createElement("div");
  box.style.cssText = "margin-top:8px;padding:8px;background:#0f172a;border:1px solid #334155;border-radius:8px;display:flex;flex-wrap:wrap;align-items:center;gap:6px;";

  if (curIdx < 0) {
    const showBtn = document.createElement("button");
    showBtn.className = "btn-small"; showBtn.style.cssText = "flex:1;background:#1e293b;color:#facc15;border:1px solid #854d0e;";
    showBtn.textContent = (isDe ? "🚪 Passende Tür(en) zeigen (" : "🚪 Show Matching Door(s) (") + locks.length + ")";
    showBtn.onclick = async () => { await focusKeyLock(keyObj, 0); if (onRefreshPopup) onRefreshPopup(); };
    box.appendChild(showBtn);
  } else {
    const prevBtn = document.createElement("button");
    prevBtn.className = "btn-small"; prevBtn.style.cssText = "background:#1e293b;color:#f1f5f9;border:1px solid #334155;padding:4px 8px;";
    prevBtn.textContent = "◀"; prevBtn.disabled = locks.length <= 1;
    prevBtn.onclick = async () => { await focusKeyLock(keyObj, curIdx - 1); if (onRefreshPopup) onRefreshPopup(); };

    const lbl = document.createElement("button");
    lbl.type = "button";
    lbl.className = "btn-small";
    const curLk = locks[curIdx % locks.length];
    const mLbl = isDe ? curLk.mapName_de : curLk.mapName_en;
    lbl.style.cssText = "flex:1;text-align:center;font-size:0.78rem;font-weight:700;color:#facc15;cursor:pointer;padding:4px 6px;";
    lbl.title = isDe ? "Auf diese Tür zentrieren" : "Center on this door";
    lbl.textContent = "🚪 " + (isDe ? "Tür " : "Door ") + ((curIdx % locks.length) + 1) + " / " + locks.length + " (" + mLbl + ")";
    lbl.onclick = async () => { await focusKeyLock(keyObj, curIdx); if (onRefreshPopup) onRefreshPopup(); };

    const nextBtn = document.createElement("button");
    nextBtn.className = "btn-small"; nextBtn.style.cssText = "padding:4px 8px;";
    nextBtn.textContent = "▶"; nextBtn.disabled = locks.length <= 1;
    nextBtn.onclick = async () => { await focusKeyLock(keyObj, curIdx + 1); if (onRefreshPopup) onRefreshPopup(); };

    box.appendChild(prevBtn); box.appendChild(lbl); box.appendChild(nextBtn);
  }
  container.appendChild(box);
}
function openKeySourceDetail(keyObj, doorFloor = null) {
  if (!keyObj) return;
  const isDe = state.lang === "de";
  const lines = [];
  if (doorFloor) lines.push((isDe ? "🚪 Tür-Stockwerk: " : "🚪 Door Floor: ") + formatFloorName(doorFloor));
  if (keyObj.avg24hPrice) lines.push((isDe ? "💰 Flohmarkt (24h Ø): ~" : "💰 Flea Market (24h avg): ~") + keyObj.avg24hPrice.toLocaleString() + " ₽");
  if (keyObj.traders?.length) lines.push((isDe ? "\n🏪 Händler:\n• " : "\n🏪 Traders:\n• ") + keyObj.traders.join("\n• "));
  if (keyObj.questRewards?.length) {
    const rw = [...new Set(keyObj.questRewards.map(q => isDe ? (q.de || q.en) : (q.en || q.de)))];
    lines.push((isDe ? "\n🎁 Quest-Belohnung:\n• " : "\n🎁 Quest Reward:\n• ") + rw.join("\n• "));
  }
  const spawns = keyObj.mapSpawns || [];
  if (spawns.length) {
    const byMap = new Map();
    for (const sp of spawns) {
      const lbl = isDe ? (sp.mapName_de || sp.mapKey) : (sp.mapName_en || sp.mapKey);
      byMap.set(sp.mapKey, { label: lbl, count: (byMap.get(sp.mapKey)?.count || 0) + 1 });
    }
    lines.push((isDe ? "\n📍 Feste Karten-Spawns:\n" : "\n📍 Fixed Map Spawns:\n") + [...byMap.values()].map(g => "• " + g.label + " (" + g.count + "x Spawn)").join("\n"));
  } else {
    lines.push(isDe ? "\n📍 Feste Karten-Spawns:\n• Keine festen Spawns (Jacken / Aktenschränke / Scav-Taschen)" : "\n📍 Fixed Map Spawns:\n• No fixed spawns (Jackets / Filing Cabinets / Scav Bags)");
  }

  showDetails(isDe ? "Schlüssel-Fundort" : "Key Location", tField(keyObj, "name") || keyObj.id, lines.join("\n"));
  appendKeySpawnNavigator(els.detailContent, keyObj, () => openKeySourceDetail(keyObj));
  appendKeyLockNavigator(els.detailContent, keyObj, () => openKeySourceDetail(keyObj));

  const qList = keyObj.quests ? [...keyObj.quests.values()] : [];
  if (qList.length) {
    const qBox = document.createElement("div");
    qBox.style.cssText = "margin-top:12px;padding-top:10px;border-top:1px solid #1e293b;display:flex;flex-direction:column;gap:6px;";
    qBox.innerHTML = '<div style="font-size:0.75rem;text-transform:uppercase;letter-spacing:0.05em;color:#38bdf8;font-weight:700;">' + (isDe ? "📖 Benötigt für Quest:" : "📖 Required for Quest:") + '</div>';
    for (const qRef of qList) {
      const qBtn = document.createElement("button");
      qBtn.className = "btn-small"; qBtn.style.cssText = "text-align:left;background:#0f172a;color:#f1f5f9;border:1px solid #334155;padding:6px 10px;";
      qBtn.textContent = "➔ " + qRef.name;
      qBtn.onclick = () => { const dQ = findQuestForDossier(qRef.taskId, qRef.mapKey); if (dQ && typeof openQuestDossierModal === "function") openQuestDossierModal(dQ); };
      qBox.appendChild(qBtn);
    }
    els.detailContent.appendChild(qBox);
  }
  if (keyObj.wikiLink) {
    const a = document.createElement("a"); a.href = keyObj.wikiLink; a.target = "_blank"; a.rel = "noopener";
    a.textContent = isDe ? "🔗 Tarkov Wiki öffnen" : "🔗 Open Tarkov Wiki"; a.style.cssText = "display:inline-block;margin-top:10px;color:#38bdf8;font-size:0.8rem;";
    els.detailContent.appendChild(a);
  }
}

function openItemQuestsDetail(it) {
  const isDe = state.lang === "de";
  const qList = [...(it.quests?.values() || [])];
  if (!qList.length) return;
  if (qList.length === 1) {
    const qRef = qList.at(0);
    const dossierQ = findQuestForDossier(qRef.taskId, qRef.mapKey);
    if (dossierQ && typeof openQuestDossierModal === "function") openQuestDossierModal(dossierQ);
    return;
  }
  const lines = qList.map(q => "• " + (q.count > 1 ? q.count + "x " : "") + q.name).join("\n");
  showDetails(isDe ? "Benötigt für mehrere Quests" : "Required for Multiple Quests", it.totalCount + "x " + (tField(it, "name") || it.id), lines);
  const qBox = document.createElement("div");
  qBox.style.cssText = "margin-top:12px;padding-top:10px;border-top:1px solid #1e293b;display:flex;flex-direction:column;gap:6px;";
  for (const qRef of qList) {
    const qBtn = document.createElement("button");
    qBtn.className = "btn-small"; qBtn.style.cssText = "text-align:left;background:#0f172a;color:#f1f5f9;border:1px solid #334155;padding:6px 10px;";
    qBtn.textContent = "📖 " + (qRef.count > 1 ? qRef.count + "x • " : "") + qRef.name;
    qBtn.onclick = () => { const dQ = findQuestForDossier(qRef.taskId, qRef.mapKey); if (dQ && typeof openQuestDossierModal === "function") openQuestDossierModal(dQ); };
    qBox.appendChild(qBtn);
  }
  els.detailContent.appendChild(qBox);
}

function ensurePacklistControls() {
  if (!els.packlistHud) return;
  const body = els.neededKeysList?.parentElement;
  if (!body) return;
  let bar = document.getElementById("packlistControlsBar");
  if (!bar) {
    const itemHeader = els.neededItemsList?.previousElementSibling, keyHeader = els.neededKeysList?.previousElementSibling;
    if (itemHeader && keyHeader && els.neededItemsList) { body.insertBefore(itemHeader, keyHeader); body.insertBefore(els.neededItemsList, keyHeader); }
    bar = document.createElement("div");
    bar.id = "packlistControlsBar";
    bar.style.cssText = "padding:8px 10px;border-bottom:1px solid #1e293b;background:#0b0e14;display:flex;flex-direction:column;gap:6px;";
    bar.onclick = (e) => e.stopPropagation();

    const inp = document.createElement("input");
    inp.id = "packSearchInput";
    inp.type = "text";
    inp.value = state.packSearch;
    inp.style.cssText = "width:100%;box-sizing:border-box;background:#111827;border:1px solid #334155;color:#f1f5f9;border-radius:6px;padding:5px 8px;font-size:0.78rem;";
    inp.oninput = () => { state.packSearch = inp.value.trim().toLowerCase(); renderPacklist(); };

    const row = document.createElement("div"); row.style.cssText = "display:flex;gap:4px;";
    const scopeBtn = document.createElement("button"); scopeBtn.id = "packScopeToggleBtn"; scopeBtn.className = "btn-small";
    scopeBtn.style.cssText = "flex:1;font-size:0.72rem;padding:4px 6px;background:#1e293b;border:1px solid #334155;color:#cbd5e1;";
    scopeBtn.onclick = () => { state.packMapScope = state.packMapScope === "current" ? "all" : "current"; localStorage.setItem("tq_pack_scope", state.packMapScope); triggerServerAutoBackup(); renderPacklist(); };

    const groupBtn = document.createElement("button"); groupBtn.id = "packGroupToggleBtn"; groupBtn.className = "btn-small";
    groupBtn.style.cssText = "flex:1;font-size:0.72rem;padding:4px 6px;background:#1e293b;border:1px solid #334155;color:#38bdf8;";
    groupBtn.onclick = () => { state.packGroupBy = state.packGroupBy === "map" ? "quest" : "map"; localStorage.setItem("tq_pack_group", state.packGroupBy); triggerServerAutoBackup(); renderPacklist(); };

    row.appendChild(scopeBtn); row.appendChild(groupBtn);
    bar.appendChild(inp); bar.appendChild(row);
    body.insertBefore(bar, body.firstChild);
  }
  const inpEl = document.getElementById("packSearchInput");
  if (inpEl) inpEl.placeholder = state.lang === "de" ? "🔍 Item / Schlüssel / Quest suchen..." : "🔍 Filter item / key / quest...";
}

function renderGroupedPackEntries(container, entries, type, renderChipFn) {
  container.innerHTML = "";
  const q = state.packSearch;
  const filtered = entries.filter(e => {
    if (!q) return true;
    return (tField(e, "name") || e.id || "").toLowerCase().includes(q)
      || [...(e.quests?.values() || [])].some(qr => (qr.name || "").toLowerCase().includes(q))
      || [...(e.maps?.values() || [])].some(mn => (mn || "").toLowerCase().includes(q));
  });
  if (!filtered.length) {
    container.innerHTML = '<span class="muted">' + (type === "key" ? (state.lang === "de" ? "Keine Schlüssel nötig." : "No keys required.") : (state.lang === "de" ? "Keine Marker oder Items nötig." : "No markers or items required.")) + '</span>';
    return;
  }
  const groups = new Map();
  for (const item of filtered) {
    if (state.packGroupBy === "quest") {
      for (const qr of item.quests?.values() || []) {
        if (!groups.has(qr.taskId)) groups.set(qr.taskId, { title: qr.name, taskId: qr.taskId, mapKey: qr.mapKey, items: [] });
        groups.get(qr.taskId).items.push(item);
      }
    } else {
      for (const [mk, mName] of item.maps?.entries() || []) {
        if (!groups.has(mk)) groups.set(mk, { title: mName, items: [] });
        groups.get(mk).items.push(item);
      }
    }
  }
  for (const [gKey, grp] of [...groups.entries()].sort((a, b) => a.at(1).title.localeCompare(b.at(1).title))) {
    const colId = type + "::" + state.packGroupBy + "::" + gKey, isCollapsed = state.packCollapsedGroups.has(colId);
    const box = document.createElement("div");
    box.style.cssText = "width:100%;margin-bottom:6px;border:1px solid #1e293b;border-radius:7px;background:#0b0e14;overflow:hidden;";
    const hdr = document.createElement("div");
    hdr.style.cssText = "padding:5px 8px;background:#151c28;display:flex;justify-content:space-between;align-items:center;cursor:pointer;font-size:0.75rem;font-weight:700;color:#cbd5e1;";
    hdr.innerHTML = '<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + (isCollapsed ? "▸ " : "▾ ") + grp.title + '</span><span style="color:#38bdf8;margin-left:6px;">' + grp.items.length + '</span>';
    hdr.onclick = () => { if (state.packCollapsedGroups.has(colId)) state.packCollapsedGroups.delete(colId); else state.packCollapsedGroups.add(colId); renderPacklist(); };
    box.appendChild(hdr);
    if (!isCollapsed) {
      const listDiv = document.createElement("div"); listDiv.style.cssText = "padding:5px;display:flex;flex-direction:column;gap:4px;";
      for (const it of grp.items) listDiv.appendChild(renderChipFn(it, gKey));
      box.appendChild(listDiv);
    }
    container.appendChild(box);
  }
}
function renderPacklist() {
  const mapObj = state.maps[state.currentMapKey];
  if (!mapObj) return;
  const isDe = state.lang === "de";
  ensurePacklistControls();

    const scopeBtn = document.getElementById("packScopeToggleBtn"), groupBtn = document.getElementById("packGroupToggleBtn");
  if (scopeBtn) { const isNoMap = (state.currentMapKey === "no-map" || state.currentMapKey === "story-chapters"); scopeBtn.disabled = isNoMap; scopeBtn.textContent = (isNoMap || state.packMapScope === "all") ? (isDe ? "🌐 Alle Maps" : "🌐 All Maps") : (isDe ? "📍 Nur diese Map" : "📍 This Map"); }
  if (groupBtn) groupBtn.textContent = state.packGroupBy === "quest" ? (isDe ? "📋 Nach Quest" : "📋 By Quest") : (isDe ? "🗺️ Nach Karte" : "🗺️ By Map");

  const { keysMap, itemsMap } = collectPacklistForSelectedQuests(mapObj);
  els.keyCount.textContent = keysMap.size;
  if (els.itemCount) els.itemCount.textContent = itemsMap.size;
  if (els.packlistTotalCount) els.packlistTotalCount.textContent = keysMap.size + itemsMap.size;

  const allBtn = document.getElementById("toggleAllKeySpawnsBtn");
  if (allBtn) {
    allBtn.style.display = keysMap.size === 0 ? "none" : "";
    if (keysMap.size > 0) {
      const allActive = [...keysMap.keys()].every(kid => state.activeKeySpawns.has(kid));
      allBtn.textContent = allActive ? (isDe ? "Alle aus" : "All off") : (isDe ? "Alle an" : "All on");
      allBtn.onclick = () => {
        if (allActive) for (const kid of keysMap.keys()) state.activeKeySpawns.delete(kid);
        else for (const kid of keysMap.keys()) state.activeKeySpawns.add(kid);
        savePrefs(); renderPacklist(); renderMarkers();
      };
    }
  }

  if (els.neededItemsList) {
    renderGroupedPackEntries(els.neededItemsList, [...itemsMap.values()], "item", (it, gKey) => {
      const chip = document.createElement("div"); chip.className = "key-chip"; chip.style.cssText = "cursor:pointer;margin:0;width:100%;box-sizing:border-box;";
      const cnt = (state.packGroupBy === "quest" && gKey && it.quests?.has(gKey)) ? it.quests.get(gKey).count : ((state.packGroupBy === "map" && gKey && it.mapCounts?.has(gKey)) ? it.mapCounts.get(gKey) : it.totalCount);
      const qList = [...(it.quests?.values() || [])];
      chip.title = qList.map(q => q.count + "x " + q.name).join(" | ");
      chip.innerHTML = (it.iconLink ? '<img src="' + it.iconLink + '" alt="">' : "📦") + '<span style="flex:1;">' + (cnt > 1 ? "<strong>" + cnt + "x</strong> " : "") + (tField(it, "name") || it.id) + "</span>" + (qList.length ? '<span style="font-size:0.7rem;color:#38bdf8;">📖' + (qList.length > 1 ? " (" + qList.length + ")" : "") + "</span>" : "");
      chip.onclick = () => openItemQuestsDetail(it);
      return chip;
    });
  }

  renderGroupedPackEntries(els.neededKeysList, [...keysMap.values()], "key", (k) => {
    const chip = document.createElement("div"); chip.className = "key-chip"; chip.style.cssText = "cursor:pointer;margin:0;width:100%;box-sizing:border-box;";
    const chk = document.createElement("input"); chk.type = "checkbox"; chk.checked = state.activeKeySpawns.has(k.id); chk.style.accentColor = "#22c55e";
    chk.onclick = (e) => { e.stopPropagation(); if (chk.checked) state.activeKeySpawns.add(k.id); else state.activeKeySpawns.delete(k.id); savePrefs(); renderMarkers(); };
    const span = document.createElement("span"); span.style.cssText = "display:flex;align-items:center;gap:6px;flex:1;min-width:0;";
    const priceTxt = k.avg24hPrice ? Math.round(k.avg24hPrice / 1000) + "k ₽" : "";
    span.innerHTML = (k.iconLink ? '<img src="' + k.iconLink + '" alt="">' : "🔑") + '<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1;">' + (tField(k, "name") || k.id) + '</span><span class="key-price">' + priceTxt + "</span>";
    chip.onclick = () => openKeySourceDetail(k);
    chip.appendChild(chk); chip.appendChild(span);
    return chip;
  });

  let manualBox = document.getElementById("manualKeySpawnsSection");
  if (!manualBox && els.neededKeysList?.parentElement) {
    manualBox = document.createElement("div"); manualBox.id = "manualKeySpawnsSection";
    manualBox.style.cssText = "margin-top:8px;padding-top:8px;border-top:1px solid #1e293b;";
    els.neededKeysList.parentElement.appendChild(manualBox);
  }
  if (manualBox) {
    const allKeysLookup = new Map([...keysMap, ...state.trackedKeys]);
    for (const m of Object.values(state.maps)) {
      for (const obj of m.questObjectives || []) for (const k of obj.neededKeys || []) if (k?.id) allKeysLookup.set(k.id, { ...k, ...allKeysLookup.get(k.id) });
      for (const lk of m.locks || []) if (lk.key?.id && !allKeysLookup.has(lk.key.id)) allKeysLookup.set(lk.key.id, lk.key);
    }
    const manualIds = [...state.activeKeySpawns].filter(kid => !keysMap.has(kid) && allKeysLookup.has(kid));
    if (!manualIds.length) { manualBox.style.display = "none"; manualBox.innerHTML = ""; }
    else {
      manualBox.style.display = "";
      manualBox.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center;font-size:0.75rem;font-weight:700;color:#4ade80;margin-bottom:5px;padding:0 2px;"><span>' + (isDe ? "🗝️ Eingeblendete Spawns (" : "🗝️ Shown Spawns (") + manualIds.length + ')</span><button type="button" id="clearManualSpawnsBtn" class="btn-small" style="padding:1px 6px;font-size:0.68rem;background:#3f1d24;color:#fda4af;border:1px solid #881337;">' + (isDe ? "Alle aus" : "All off") + '</button></div><div id="manualKeySpawnsList" style="display:flex;flex-direction:column;gap:4px;"></div>';
      document.getElementById("clearManualSpawnsBtn").onclick = () => { for (const kid of manualIds) state.activeKeySpawns.delete(kid); savePrefs(); renderPacklist(); renderMarkers(); };
      const mList = document.getElementById("manualKeySpawnsList");
      for (const kid of manualIds) {
        const k = allKeysLookup.get(kid);
        const chip = document.createElement("div"); chip.className = "key-chip"; chip.style.cssText = "cursor:pointer;margin:0;width:100%;box-sizing:border-box;";
        const chk = document.createElement("input"); chk.type = "checkbox"; chk.checked = true; chk.style.accentColor = "#22c55e";
        chk.onclick = (e) => { e.stopPropagation(); state.activeKeySpawns.delete(kid); savePrefs(); renderPacklist(); renderMarkers(); };
        const span = document.createElement("span"); span.style.cssText = "display:flex;align-items:center;gap:6px;flex:1;min-width:0;";
        span.innerHTML = (k.iconLink ? '<img src="' + k.iconLink + '" alt="">' : "🗝️") + '<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1;">' + (tField(k, "name") || k.id) + '</span>';
        chip.onclick = () => openKeySourceDetail(k);
        chip.appendChild(chk); chip.appendChild(span);
        mList.appendChild(chip);
      }
    }
  }
}

function isOnCurrentFloor(floor) {
  if (!state.currentFloor || state.currentFloor === "ALL" || !floor) return true;
  const defFloor = state.maps[state.currentMapKey]?.defaultFloor || "Ground_Level";
  return ((floor === "Ground_Level" || floor === "Ground_Floor") ? defFloor : floor) === state.currentFloor;
}

function makeShieldSvg(bg, border) {
  return '<svg viewBox="0 0 24 26" width="18" height="20"><path d="M3 2h18v12c0 5-9 10-9 10S3 19 3 14V2z" fill="' + bg + '" stroke="' + border + '" stroke-width="2"/><circle cx="13.5" cy="6.5" r="1.7" fill="#0b0e14"/><path d="M12.5 9.2l-2.8 2.2-2.2-.5M12.5 9.2l2.3 1.8 2.2-.4M11.8 12.2l-1.5 3.6-2.5 1.8M12.6 12.8l2.2 2.4-.6 3.4" stroke="#0b0e14" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>';
}

const MAP_ICON_SVGS = {
  extract_pmc: makeShieldSvg("#16a34a", "#4ade80"),
  extract_scav: makeShieldSvg("#d97706", "#fbbf24"),
  extract_shared: makeShieldSvg("#0891b2", "#22d3ee"),
  transit: makeShieldSvg("#dc2626", "#f87171")
};

function getExtractMeta(faction) {
  const f = (faction || "").toLowerCase();
  if (f === "pmc") return { iconUrl: MAP_ICON_SVGS.extract_pmc, color: "#4ade80" };
  if (f === "scav") return { iconUrl: MAP_ICON_SVGS.extract_scav, color: "#fbbf24" };
  return { iconUrl: MAP_ICON_SVGS.extract_shared, color: "#22d3ee" };
}
function getQuestObjectiveIcon(obj) {
  const txt = ((obj.description_en || "") + " " + (obj.description_de || "")).toLowerCase();
  const hasPlantItem = (obj.requiredItems || []).length > 0;
  const makeBadge = (innerSvg) =>
    '<svg viewBox="0 0 24 24" width="19" height="19"><circle cx="12" cy="12" r="10" fill="#0c2d48" stroke="#38bdf8" stroke-width="2"/>' + innerSvg + '</svg>';

  // 1. Reparieren / Toolset (z. B. Farming Part 1)
  if (/\b(repair|fix|repariere|instand)\b/.test(txt)) {
    return makeBadge('<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l2.1-2.1a4 4 0 0 1-5.3 5.3l-5.6 5.6a1.5 1.5 0 0 1-2.1-2.1l5.6-5.6a4 4 0 0 1 5.3-5.3l-3 2.2z" fill="none" stroke="#e0f2fe" stroke-width="1.6" stroke-linejoin="round"/>');
  }
  // 2. Markieren / Funk-Geräte (MS2000, Wi-Fi Kamera, Signal-Jammer)
  if (/\b(mark|marker|beacon|jammer|camera|wi-fi|wifi|signal|markiere|störsender|kamera)\b/.test(txt)) {
    return makeBadge('<path d="M8.5 15.5a5 5 0 0 1 7 0M6 13a8.5 8.5 0 0 1 12 0" fill="none" stroke="#e0f2fe" stroke-width="1.8" stroke-linecap="round"/><circle cx="12" cy="17.5" r="1.6" fill="#38bdf8"/>');
  }
  // 3. Ablegen / Stashen (Waffen, Rüstungen, Vorräte, Items deponieren)
  if (hasPlantItem || /\b(plant|place|stash|hide|leave|drop|platziere|verstecke|deponiere|lege)\b/.test(txt)) {
    return makeBadge('<path d="M12 6v7m0 0-3-3m3 3 3-3M7 15.5v1.5a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1v-1.5" fill="none" stroke="#e0f2fe" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>');
  }
  // 4. Töten / Eliminieren (Fadenkreuz)
  if (/\b(eliminate|kill|neutralize|shoot|töte|eliminiere|erschiesse|erschieße)\b/.test(txt)) {
    return makeBadge('<circle cx="12" cy="12" r="4.8" fill="none" stroke="#e0f2fe" stroke-width="1.7"/><path d="M12 4.5v2.8M12 16.7v2.8M4.5 12h2.8M16.7 12h2.8" stroke="#e0f2fe" stroke-width="1.7" stroke-linecap="round"/>');
  }
  // 5. Gegenstand einsammeln / holen (Paket-Box)
  if (/\b(obtain|pick up|retrieve|collect|besorge|sammle|hole|beschaffe)\b/.test(txt)) {
    return makeBadge('<rect x="7.5" y="8" width="9" height="8" rx="1.5" fill="none" stroke="#e0f2fe" stroke-width="1.7"/><path d="M7.5 11.2h9M12 8v8" stroke="#e0f2fe" stroke-width="1.4"/>');
  }
  // 6. Extrahieren / Überleben & Verlassen (Ausgangs-Pfeil)
  if (/\b(extract|verlasse|entkomme)\b/.test(txt)) {
    return makeBadge('<path d="M10 7H7.5v10H10M13 9l3 3-3 3M9.5 12H16" fill="none" stroke="#e0f2fe" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>');
  }
  // 7. Standard: Ort besuchen / Auskundschaften (Lupe)
  return makeBadge('<circle cx="11" cy="11" r="4.2" fill="none" stroke="#e0f2fe" stroke-width="1.8"/><path d="M14.2 14.2 17.5 17.5" stroke="#e0f2fe" stroke-width="2" stroke-linecap="round"/>');
}

function renderMarkers() {
  const mapObj = state.maps[state.currentMapKey];
  if (!mapObj) return;
  const isDe = state.lang === "de";
  let layer = document.getElementById("htmlMarkerLayer");
  if (!layer) {
    layer = document.createElement("div"); layer.id = "htmlMarkerLayer";
    layer.style.cssText = "position:absolute;inset:0;z-index:999;pointer-events:none;overflow:hidden;";
    els.mapStage.appendChild(layer);
  }
  layer.innerHTML = "";

  const useSat = isSatActive(mapObj);
  if (els.showMapLabels?.checked !== false) {
    for (const lbl of mapObj.labels || []) {
      if (!lbl?.text) continue;
      const onFl = !lbl.floor || isOnCurrentFloor(lbl.floor);
      if (!onFl) continue;
      const lx = useSat && lbl.sat_px !== undefined ? lbl.sat_px : lbl.px;
      const ly = useSat && lbl.sat_py !== undefined ? lbl.sat_py : lbl.py;
      if (lx === undefined || ly === undefined || isNaN(lx) || isNaN(ly)) continue;
      const el = document.createElement("div");
      el.dataset.px = lx;
      el.dataset.py = ly;
      el.dataset.ox = 0;
      el.dataset.oy = 0;
      const rot = Number(lbl.rotation || 0);
      const sz = Math.max(9.5, Math.min(14, (Number(lbl.size || 100) / 100) * 11.5));
      el.style.cssText = "position:absolute;left:0;top:0;pointer-events:none;user-select:none;z-index:5;color:rgba(226,232,240,0.78);text-shadow:0 1px 3px #000, 0 0 6px #000;font-size:" + sz + "px;font-weight:700;letter-spacing:0.04em;text-transform:uppercase;white-space:nowrap;";
      el.innerHTML = '<span style="display:inline-block;transform:translate(-50%,-50%) rotate(' + rot + 'deg);">' + lbl.text + '</span>';
      layer.appendChild(el);
    }
  }
  const rawVb = state.activeViewBox || (useSat ? mapObj.satViewBox : mapObj.viewBox) || "0 0 1000 1000";
  const vb = rawVb.trim().split(/[\s,]+/).map(Number);
  const vbX = vb.at(0) || 0, vbY = vb.at(1) || 0, vbW = vb.at(2) || 1000, vbH = vb.at(3) || 1000;
  layer.dataset.vbx = vbX; layer.dataset.vby = vbY; layer.dataset.vbw = vbW; layer.dataset.vbh = vbH;
  const pinClusters = new Map();

  function addPin(obj, color, labelText, isLarge, onClick, images = [], iconUrl = null, slides = [], detailTitle = "", detailBody = "", isFaded = false) {
    const px = useSat && obj.sat_px !== undefined ? obj.sat_px : obj.px;
    const py = useSat && obj.sat_py !== undefined ? obj.sat_py : obj.py;
    if (px === undefined || py === undefined || isNaN(px) || isNaN(py)) return;
    const isBp = detailTitle.startsWith("BP-Docs:");
    const gridMul = useSat ? 4 : 1;
	const ck = (isBp ? "bp_" : "") + (isFaded ? "faded_" : "") + Math.round(px * gridMul) + "_" + Math.round(py * gridMul);
    if (!pinClusters.has(ck)) pinClusters.set(ck, { px, py, color, iconUrl, isLarge, isFaded, items: [] });
    const c = pinClusters.get(ck);
    if (!isFaded) c.isFaded = false;
    if (isLarge) { c.isLarge = true; c.color = color; }
    if (iconUrl && !c.iconUrl) c.iconUrl = iconUrl;
    c.items.push({ color, iconUrl, labelText, onClick, images, slides, detailTitle, detailBody });
  }

  const { keysMap: neededKeysMap } = collectPacklistForSelectedQuests(mapObj);
  if (els.showSpawns.checked) {
    for (const sp of mapObj.spawns || []) {
      const onFl = isOnCurrentFloor(sp.floor);
      const flTag = !onFl && sp.floor ? (" [" + formatFloorName(sp.floor) + "]") : "";
      const sideTxt = (isDe ? "Seiten: " : "Sides: ") + (sp.sides || []).join(", ") + (sp.floor ? ((isDe ? "\nStockwerk: " : "\nFloor: ") + formatFloorName(sp.floor)) : "");
      addPin(sp, "#f97316", "", false, () => {
        if (!onFl && sp.floor) {
          const defFl = mapObj.defaultFloor || "Ground_Level";
          const tgtFl = (sp.floor === "Ground_Level" || sp.floor === "Ground_Floor") ? defFl : sp.floor;
          if ((mapObj.floors || []).includes(tgtFl) || tgtFl === defFl) selectFloor(tgtFl);
          else selectFloor("ALL");
        }
        showDetails("Spawn", sp.zoneName || "Spawn", sideTxt);
      }, [], null, [], "Spawn: " + (sp.zoneName || "Spawn") + flTag, sideTxt, !onFl);
    }
  }
  if (els.showBosses.checked) {
    const spawnsByZone = new Map((mapObj.spawns || []).filter(sp => sp.zoneName).map(sp => [sp.zoneName.toLowerCase(), sp]));
    const IGNORED = new Set(["assault", "marksman", "cursedassault", "pmcbot", "exusec", "exusecfree", "exusecboss", "exuseclow", "gifter", "crazyscav", "pmcbear", "pmcusec", "infectedtagilla"]);
    const grouped = new Map();
    for (const b of mapObj.bosses || []) {
      const mLow = (b.mob || "").toLowerCase();
      if (!mLow || IGNORED.has(mLow) || mLow.startsWith("exusec") || mLow.startsWith("sectantwarrior")) continue;
      const dName = MOB_BOSS_NAMES[b.mob] || b.mob.replace(/^boss/i, "");
      const pct = b.spawnChance ? Math.round(b.spawnChance * 100) + "%" : "";
      for (const loc of b.resolvedLocations || b.spawnLocations || []) {
        const zRaw = loc.name || loc.spawnKey || "";
        const pt = (loc.px !== undefined && loc.py !== undefined) ? loc : spawnsByZone.get(zRaw.toLowerCase());
        if (pt) {
          const bPx = useSat && pt.sat_px !== undefined ? pt.sat_px : pt.px;
          const bPy = useSat && pt.sat_py !== undefined ? pt.sat_py : pt.py;
          const ck = Math.round(bPx) + "_" + Math.round(bPy) + "_" + (pt.floor || "");
          if (!grouped.has(ck)) grouped.set(ck, { point: pt, floor: pt.floor, zone: zRaw, entries: [] });
          grouped.get(ck).entries.push({ label: pct ? dName + " (" + pct + ")" : dName, detail: "• " + dName + " (" + (pct || "?") + ")" });
        }
      }
    }
    const bossSkullSvg = '<svg viewBox="0 0 24 24" width="19" height="19"><circle cx="12" cy="12" r="10" fill="#450a0a" stroke="#ef4444" stroke-width="2"/><path d="M12 5.5c-3.3 0-6 2.4-6 5.4 0 1.9 1 3.6 2.5 4.5V17c0 .6.4 1 1 1h5c.6 0 1-.4 1-1v-1.6c1.5-.9 2.5-2.6 2.5-4.5 0-3-2.7-5.4-6-5.4z" fill="#fca5a5"/><circle cx="9.8" cy="11.2" r="1.3" fill="#450a0a"/><circle cx="14.2" cy="11.2" r="1.3" fill="#450a0a"/><path d="M10.5 15.5v2M12 15.5v2M13.5 15.5v2" stroke="#450a0a" stroke-width="1.2" stroke-linecap="round"/></svg>';
    for (const g of grouped.values()) {
      const onFl = isOnCurrentFloor(g.floor);
      const flTag = !onFl && g.floor ? (" [" + formatFloorName(g.floor) + "]") : "";
      const uniqueLabels = [...new Set(g.entries.map(e => e.label))];
      const titleTxt = uniqueLabels.join(", ");
      const shortPinLbl = uniqueLabels[0] + (uniqueLabels.length > 1 ? " (+" + (uniqueLabels.length - 1) + ")" : "") + flTag;
      const bodyTxt = "Spawn-Zone: " + g.zone + (isDe ? "\nStockwerk: " : "\nFloor: ") + formatFloorName(g.floor) + "\n\n" + [...new Set(g.entries.map(e => e.detail))].join("\n");
      addPin(g.point, "#ef4444", shortPinLbl, true, () => {
        if (!onFl && g.floor) {
          const defFl = mapObj.defaultFloor || "Ground_Level";
          const tgtFl = (g.floor === "Ground_Level" || g.floor === "Ground_Floor") ? defFl : g.floor;
          if ((mapObj.floors || []).includes(tgtFl) || tgtFl === defFl) selectFloor(tgtFl);
          else selectFloor("ALL");
        }
        showDetails(isDe ? "Bosse in dieser Zone" : "Bosses in This Zone", titleTxt, bodyTxt);
      }, [], bossSkullSvg, [], (isDe ? "Bosse: " : "Bosses: ") + titleTxt, bodyTxt, !onFl);
    }
  }

  const allKeys = new Map([...neededKeysMap, ...state.trackedKeys]);
  for (const m of Object.values(state.maps)) {
    for (const obj of m.questObjectives || []) {
      for (const k of obj.neededKeys || []) {
        if (!k?.id) continue;
        const prev = allKeys.get(k.id) || {};
        allKeys.set(k.id, { ...prev, ...k, mapSpawns: (k.mapSpawns?.length ? k.mapSpawns : prev.mapSpawns) || [] });
      }
    }
    for (const lk of m.locks || []) {
      if (!lk.key?.id) continue;
      const prev = allKeys.get(lk.key.id) || {};
      allKeys.set(lk.key.id, { ...prev, ...lk.key, mapSpawns: (lk.key.mapSpawns?.length ? lk.key.mapSpawns : prev.mapSpawns) || [] });
    }
  }

  const makeLockSvg = (bg, border) => '<svg viewBox="0 0 24 24" width="17" height="17"><rect x="4" y="10" width="16" height="12" rx="3" fill="' + bg + '" stroke="' + border + '" stroke-width="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3" fill="none" stroke="' + border + '" stroke-width="2.2" stroke-linecap="round"/><circle cx="12" cy="15.5" r="1.6" fill="#0b0e14"/></svg>';

  for (const lk of mapObj.locks || []) {
    const onFl = isOnCurrentFloor(lk.floor);
    const fullKey = lk.key?.id ? (allKeys.get(lk.key.id) || lk.key) : null;
    const isQuestKey = fullKey && neededKeysMap.has(fullKey.id);
    if (!els.showAllLocks.checked && !(els.showQuestKeys.checked && isQuestKey)) continue;
    const shortK = fullKey ? (tField(fullKey, "shortName") || tField(fullKey, "name")) : "";
    const flTag = !onFl && lk.floor ? (" [" + formatFloorName(lk.floor) + "]") : "";
    const lbl = isQuestKey ? ("🔑 " + shortK + flTag) : (onFl && els.showQuestLabels?.checked && shortK ? shortK : "");
    const kName = fullKey ? tField(fullKey, "name") : (isDe ? "Unbekannter Schlüssel" : "Unknown Key");
    const priceLine = fullKey?.avg24hPrice ? (isDe ? "Flohmarkt: ~" : "Flea Market: ~") + fullKey.avg24hPrice.toLocaleString() + " ₽\n" : "";
    const lockBody = priceLine + (isDe ? "Stockwerk: " : "Floor: ") + formatFloorName(lk.floor);
    const lockTag = isDe ? "Schlüsseltür" : "Locked Door";
    const lockSvg = isQuestKey ? makeLockSvg("#ca8a04", "#fef08a") : makeLockSvg("#7e22ce", "#e9d5ff");
    const openLockPopup = () => {
      if (!onFl && lk.floor) {
        const defFl = mapObj.defaultFloor || "Ground_Level";
        const tgtFl = (lk.floor === "Ground_Level" || lk.floor === "Ground_Floor") ? defFl : lk.floor;
        if ((mapObj.floors || []).includes(tgtFl) || tgtFl === defFl) selectFloor(tgtFl);
        else selectFloor("ALL");
      }
      if (fullKey) openKeySourceDetail(fullKey, lk.floor);
      else showDetails(lockTag, kName, lockBody);
    };
    addPin(lk, isQuestKey ? "#facc15" : "#d8b4fe", lbl, isQuestKey, openLockPopup, [], lockSvg, [], lockTag + ": " + kName, lockBody, !onFl);
  }

  if (state.activeKeySpawns.size > 0) {
    for (const kid of state.activeKeySpawns) {
      const kObj = allKeys.get(kid);
      if (!kObj) continue;
      for (const sp of kObj.mapSpawns || []) {
        if (sp.mapKey === state.currentMapKey) {
          const onFl = isOnCurrentFloor(sp.floor);
          const fullKeyName = tField(kObj, "name") || kObj.id;
          const flTag = !onFl && sp.floor ? (" [" + formatFloorName(sp.floor) + "]") : "";
          const spLbl = (isDe ? "🗝️ Fundort: " : "🗝️ Spawn: ") + (tField(kObj, "shortName") || fullKeyName) + flTag;
          addPin(sp, "#22c55e", spLbl, true, () => {
            if (!onFl && sp.floor) {
              const defFl = mapObj.defaultFloor || "Ground_Level";
              const tgtFl = (sp.floor === "Ground_Level" || sp.floor === "Ground_Floor") ? defFl : sp.floor;
              if ((mapObj.floors || []).includes(tgtFl) || tgtFl === defFl) selectFloor(tgtFl);
              else selectFloor("ALL");
            }
            openKeySourceDetail(kObj);
          }, [], null, [], (isDe ? "Schlüssel-Fundort: " : "Key Spawn: ") + fullKeyName, (isDe ? "Stockwerk: " : "Floor: ") + formatFloorName(sp.floor), !onFl);
        }
      }
    }
  }
  if (els.showExtracts.checked) {
    for (const ext of mapObj.extracts || []) {
      const fNorm = (ext.faction || "").toLowerCase();
      if (state.faction === "all" || !fNorm || fNorm === "shared" || fNorm === state.faction.toLowerCase()) {
        const onFl = isOnCurrentFloor(ext.floor);
        const meta = getExtractMeta(ext.faction);
        const tag = "Extract (" + (ext.faction || "Shared").toUpperCase() + ")";
        const extName = tField(ext, "name");
        const flTag = !onFl && ext.floor ? (" [" + formatFloorName(ext.floor) + "]") : "";
        const reqTxt = tField(ext, "requirements");
        const tipTxt = tField(ext, "tip");
        const extBody = (isDe ? "Fraktion: " : "Faction: ") + ext.faction
          + (isDe ? "\nStockwerk: " : "\nFloor: ") + formatFloorName(ext.floor)
          + (reqTxt ? (isDe ? "\n⚠️ Voraussetzung: " : "\n⚠️ Requirement: ") + reqTxt : "")
          + (tipTxt ? (isDe ? "\n💡 Hinweis: " : "\n💡 Tip: ") + tipTxt : "");
        addPin(ext, meta.color, extName + flTag, false, () => {
          if (!onFl && ext.floor) {
            const defFl = mapObj.defaultFloor || "Ground_Level";
            const tgtFl = (ext.floor === "Ground_Level" || ext.floor === "Ground_Floor") ? defFl : ext.floor;
            if ((mapObj.floors || []).includes(tgtFl) || tgtFl === defFl) selectFloor(tgtFl);
            else selectFloor("ALL");
          }
          showDetails(tag, extName, extBody);
        }, [], meta.iconUrl, [], tag + ": " + extName, extBody, !onFl);
      }
    }
  }

  if (els.showTransits?.checked) {
    for (const tr of mapObj.transits || []) {
      const onFl = isOnCurrentFloor(tr.floor);
      const flTag = !onFl && tr.floor ? (" [" + formatFloorName(tr.floor) + "]") : "";
      const descLine = tField(tr, "description") ? tField(tr, "description") + "\n" : "";
      const trName = tField(tr, "name");
      const trBody = descLine + (isDe ? "Stockwerk: " : "Floor: ") + formatFloorName(tr.floor);
      const trTag = isDe ? "Transit (Kartenwechsel)" : "Transit (Map Transfer)";
      addPin(tr, "#f87171", trName + flTag, false, () => {
        if (!onFl && tr.floor) {
          const defFl = mapObj.defaultFloor || "Ground_Level";
          const tgtFl = (tr.floor === "Ground_Level" || tr.floor === "Ground_Floor") ? defFl : tr.floor;
          if ((mapObj.floors || []).includes(tgtFl) || tgtFl === defFl) selectFloor(tgtFl);
          else selectFloor("ALL");
        }
        showDetails(trTag, trName, trBody);
      }, [], MAP_ICON_SVGS.transit, [], "Transit: " + trName, trBody, !onFl);
    }
  }

  if (els.showBpDocs?.checked) {
    for (const spot of mapObj.bpDocs || []) {
      const onFl = isOnCurrentFloor(spot.floor);
      const flTag = !onFl && spot.floor ? (" [" + formatFloorName(spot.floor) + "]") : "";
      const docs = (spot.docs || []).map(d => tField(d, "name") || d.id);
      const title = docs.length === 1 ? docs.at(0) : (isDe ? "BP-Dokumente (" : "BP Documents (") + docs.length + ")";
      const lbl = (docs.length === 1 ? "📄 " + docs.at(0) : "📄 BP-Docs (" + docs.length + ")") + flTag;
      const slides = (spot.wikiImages || []).map(src => {
        const info = spot.imgDescriptions?.[src];
        const desc = info ? (isDe ? info.de : (info.raw || info.de)) : "";
        return { src, caption: desc || docs.join(", ") + " • " + formatFloorName(spot.floor) };
      });
      addPin(spot, "#f472b6", lbl, true, () => {
        if (!onFl && spot.floor) {
          const defFl = mapObj.defaultFloor || "Ground_Level";
          const tgtFl = (spot.floor === "Ground_Level" || spot.floor === "Ground_Floor") ? defFl : spot.floor;
          if ((mapObj.floors || []).includes(tgtFl) || tgtFl === defFl) selectFloor(tgtFl);
          else selectFloor("ALL");
        }
        if (slides.length > 0) openImageLightbox(title, slides, 0);
        else showDetails(isDe ? "Battlepass-Dokumente" : "Battlepass Documents", isDe ? "Möglicher Fundort" : "Possible Spawn Location", docs.map(n => "• " + n).join("\n") + (isDe ? "\n\nStockwerk: " : "\n\nFloor: ") + formatFloorName(spot.floor));
      }, spot.wikiImages || [], null, slides, "BP-Docs: " + title, (isDe ? "Stockwerk: " : "Floor: ") + formatFloorName(spot.floor), !onFl);
    }
  }

  const allQuestObjs = mapObj.questObjectives || [];
  const taskUidsMap = new Map();
  allQuestObjs.forEach((o, i) => {
    if (!o.taskId) return;
    if (!taskUidsMap.has(o.taskId)) taskUidsMap.set(o.taskId, []);
    taskUidsMap.get(o.taskId).push(getObjUid(state.currentMapKey, o, i));
  });

  const isBoardMap = (state.currentMapKey === "no-map" || state.currentMapKey === "story-chapters");
  document.querySelectorAll("#noMapQuestBoard").forEach(el => el.remove());
  if (isBoardMap) {
  const isStory = state.currentMapKey === "story-chapters";
  const board = document.createElement("div");
  board.id = "noMapQuestBoard";
  board.style.cssText = "position:absolute;inset:0;overflow-y:auto;padding:24px;z-index:20;background:#0b0e14;color:#e2e8f0;pointer-events:auto;";
  const selQuests = getUniqueMapQuests(mapObj).filter(q => state.selectedQuests.has(q.taskId));
  if (!selQuests.length) {
    board.innerHTML = isStory
      ? (isDe
        ? '<div style="max-width:680px;margin:60px auto;text-align:center;background:#111827;border:1px solid #1e293b;border-radius:12px;padding:28px;"><h2 style="margin:0 0 8px;color:#38bdf8;">📖 Story-Kapitel (Tarkov 1.0)</h2><p style="color:#94a3b8;margin:0;">Wähle links eines der 10 Story-Kapitel aus (z. B. Tour, Falling Skies, Batya, The Ticket, Boreas), um hier alle Schritte, Referenzbilder und den kompletten Walkthrough zu sehen.</p></div>'
        : '<div style="max-width:680px;margin:60px auto;text-align:center;background:#111827;border:1px solid #1e293b;border-radius:12px;padding:28px;"><h2 style="margin:0 0 8px;color:#38bdf8;">📖 Story Chapters (Tarkov 1.0)</h2><p style="color:#94a3b8;margin:0;">Select any of the 10 story chapters on the left (e.g. Tour, Falling Skies, Batya, The Ticket, Boreas) to view all steps, reference photos, and the full walkthrough here.</p></div>')
      : (isDe
        ? '<div style="max-width:680px;margin:60px auto;text-align:center;background:#111827;border:1px solid #1e293b;border-radius:12px;padding:28px;"><h2 style="margin:0 0 8px;color:#38bdf8;">🌐 Quests ohne feste Karte</h2><p style="color:#94a3b8;margin:0;">Wähle links in der Liste beliebig viele Quests aus (z. B. Gunsmith, Collector, Survivalist Path), um hier alle Teilziele, Belohnungen und Guides zu sehen.</p></div>'
        : '<div style="max-width:680px;margin:60px auto;text-align:center;background:#111827;border:1px solid #1e293b;border-radius:12px;padding:28px;"><h2 style="margin:0 0 8px;color:#38bdf8;">🌐 Quests Without Fixed Map</h2><p style="color:#94a3b8;margin:0;">Select any quests on the left (e.g. Gunsmith, Collector, Survivalist Path) to view all objectives, rewards, and guides here.</p></div>');
  } else {
      const detectMapBadges = (txt) => {
        const badges = [];
        const checks = [
          [/\bcustoms\b/i, "Customs"], [/\bwoods\b/i, "Woods"], [/\bshoreline\b/i, "Shoreline"],
          [/\binterchange\b/i, "Interchange"], [/\breserve\b/i, "Reserve"], [/\blighthouse\b/i, "Lighthouse"],
          [/\bstreets\b/i, "Streets"], [/\bground zero\b/i, "Ground Zero"], [/\bfactory\b/i, "Factory"],
          [/\bthe lab\b|\blabs\b/i, "The Lab"], [/\blabyrinth\b/i, "Labyrinth"], [/\bicebreaker\b/i, "Icebreaker"]
        ];
        for (const [rx, lbl] of checks) if (rx.test(txt)) badges.push(lbl);
        return badges;
      };
      const prettyImgLabel = (src) => {
        const raw = decodeURIComponent((src || "").split("/").pop() || "").replace(/\.[a-z0-9]+$/i, "").replace(/[_-]+/g, " ").trim();
        return raw.length > 34 ? raw.slice(0, 32) + "…" : raw;
      };

      const formatStepDesc = (raw) => {
        const s = (raw || "").trim();
        const mOpt = s.match(/^(.+?)\s*(\(optional\)\.?)\s+(.+)$/i);
        if (mOpt) {
          return '<div>' + mOpt[1] + '</div><div style="margin-top:3px;padding-left:14px;font-size:0.79rem;color:#94a3b8;">↳ <span style="color:#fbbf24;font-weight:600;">(Optional)</span> ' + mOpt[3] + '</div>';
        }
        const parts = s.split(/\.\s+(?=[A-ZÄÖÜ(])/);
        if (parts.length > 1) {
          const sub = parts.slice(1).map(p => '<div style="margin-top:3px;padding-left:14px;font-size:0.79rem;color:#94a3b8;">↳ ' + p + '</div>').join("");
          return '<div>' + parts[0] + '</div>' + sub;
        }
        return s;
      };

      const cards = selQuests.map(q => {
        const first = q.objectives.at(0) || {};
        let openCount = 0;
        const enrichHandoverDesc = (o, rawDesc) => {
          const allReqs = [...(o.requiredItems || []), ...(o.handoverItems || []), ...(o.neededKeys || [])];
          if (!allReqs.length) return rawDesc;
          const names = allReqs.map(it => tField(it, "name")).filter(Boolean);
          if (!names.length) return rawDesc;

          const maxCnt = Math.max(...allReqs.map(it => Number(it.count) || 1));
          const low = rawDesc.toLowerCase();
          const isMultiChoice = allReqs.length > 1;
          const hasSpecificItem = rawDesc.includes(":") || names.some(n => low.includes(n.toLowerCase()));

          if (/^(übergeben|abgeben|hand over|turn in|deliver)\b/i.test(rawDesc.trim()) && !hasSpecificItem) {
            const listTxt = isMultiChoice
              ? ((maxCnt > 1 ? maxCnt + "x " : "") + (isDe ? "(Auswahl: " : "(any of: ") + names.join(", ") + ")")
              : ((maxCnt > 1 ? maxCnt + "x " : "") + names[0]);
            return rawDesc.replace(/[:.\s]+$/, "") + ": " + listTxt;
          }
          if (maxCnt > 1 && !new RegExp("\\b" + maxCnt + "\\b").test(rawDesc)) {
            return "<strong>" + maxCnt + "x</strong> " + rawDesc;
          }
          return rawDesc;
        };

        const hasBuildParts = q.objectives.some(o => (o.buildParts || []).length > 0);
        const rowsHtml = q.objectives.map((o, idx) => {
          const done = isObjDone(state.currentMapKey, o, idx);
          if (!done) openCount++;
          const desc = enrichHandoverDesc(o, tField(o, "description"));
          const badges = detectMapBadges((o.description_en || "") + " " + desc);
          const badgeHtml = badges.map(b => '<span style="background:#1e293b;color:#38bdf8;border:1px solid #334155;border-radius:4px;padding:1px 6px;font-size:0.7rem;margin-left:6px;white-space:nowrap;">📍 ' + b + '</span>').join("");
          const objIcons = hasBuildParts ? [] : [...new Map([...(o.requiredItems || []), ...(o.handoverItems || []), ...(o.neededKeys || [])].filter(it => it && it.iconLink).map(it => [it.id || it.iconLink, it])).values()];
          const iconsHtml = objIcons.length
            ? '<div style="display:flex;align-items:center;gap:5px;flex-shrink:0;margin-left:auto;">' + objIcons.slice(0, 6).map(it => {
                const gridSrc = it.iconLink.replace("-icon.webp", "-grid-image.webp");
                return '<img src="' + gridSrc + '" onerror="this.onerror=null;this.src=\'' + it.iconLink + '\'" title="' + (tField(it, "name") || "") + '" style="' + getItemIconStyle(false) + '" />';
              }).join("") + '</div>'
            : "";
          return (
            '<label data-board-task="' + q.taskId + '" data-board-idx="' + idx + '" style="display:flex;align-items:center;gap:8px;padding:7px 10px;border-radius:7px;background:' + (done ? 'rgba(15,23,42,0.45)' : '#0f172a') + ';border:1px solid ' + (done ? '#1e293b' : '#263348') + ';cursor:pointer;color:' + (done ? '#64748b;text-decoration:line-through' : '#f1f5f9') + ';">' +
              '<input type="checkbox" ' + (done ? 'checked' : '') + ' style="accent-color:#38bdf8;cursor:pointer;" />' +
              '<span style="color:#64748b;font-weight:700;font-size:0.76rem;min-width:26px;">#' + (idx + 1) + '</span>' +
              '<div style="flex:1;line-height:1.38;">' + formatStepDesc(desc) + badgeHtml + '</div>' +
              iconsHtml +
            '</label>'
          );
        }).join("");

        const objHtml = '<div style="display:flex;flex-direction:column;gap:5px;">' + rowsHtml + '</div>';
        const rwHtml = (first.rewards || []).length ? '<div style="margin-top:10px;padding:7px 10px;background:rgba(20,83,45,0.2);border:1px solid #166534;border-radius:7px;font-size:0.78rem;color:#4ade80;"><strong>' + (isDe ? '🎁 Belohnung:' : '🎁 Rewards:') + '</strong> ' + (first.rewards || []).slice(0, 6).join(' • ') + '</div>' : '';
        const imgs = [...new Set(q.objectives.flatMap(o => o.wikiImages || []))];
        const imgHtml = imgs.length ? '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(148px,1fr));gap:8px;margin-top:12px;">' + imgs.map(src => '<div style="background:#0f172a;border:1px solid #334155;border-radius:7px;overflow:hidden;cursor:pointer;"><img class="nomap-thumb" src="' + encodeURI(src) + '" style="width:100%;height:88px;object-fit:cover;display:block;" /><div style="padding:3px 6px;font-size:0.68rem;color:#94a3b8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;" title="' + prettyImgLabel(src) + '">' + prettyImgLabel(src) + '</div></div>').join('') + '</div>' : '';
        const gdHtml = first.wikiGuide ? '<div style="margin-top:12px;padding:12px 14px;background:#0f172a;border-left:3px solid #38bdf8;border-radius:7px;line-height:1.5;font-size:0.82rem;">' + (typeof formatGuideStructured === 'function' ? formatGuideStructured(tField(first, "wikiGuide")) : tField(first, "wikiGuide")) + '</div>' : '';
        const dossierBtnLabel = hasBuildParts
          ? (isDe ? '🛠️ Einkaufsliste &amp; Details' : '🛠️ Shopping List &amp; Details')
          : (isDe ? '📖 Quest-Details' : '📖 Quest Details');
        return '<div id="board-quest-' + q.taskId + '" style="background:#111827;border:1px solid #1e293b;border-radius:10px;padding:16px 18px;"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;padding-bottom:8px;border-bottom:1px solid #1e293b;"><strong style="color:#f8fafc;font-size:1.05rem;">' + q.name + '</strong><div style="display:flex;align-items:center;gap:8px;"><button type="button" data-board-dossier="' + q.taskId + '" class="btn-small btn-accent" style="padding:3px 10px;font-size:0.75rem;">' + dossierBtnLabel + '</button><span style="font-size:0.75rem;color:#38bdf8;background:#0f172a;border:1px solid #334155;padding:2px 10px;border-radius:99px;">' + q.traderName + ' • ' + openCount + '/' + q.objectives.length + (isDe ? ' offen' : ' left') + '</span></div></div><div style="font-size:0.83rem;">' + objHtml + '</div>' + imgHtml + rwHtml + gdHtml + '</div>';
      }).join('');
      const boardTitle = isStory
        ? (isDe ? '📖 Aktive Story-Kapitel (' : '📖 Active Story Chapters (')
        : (isDe ? '🌐 Aktive Quests ohne feste Karte (' : '🌐 Active Global / Multi-Map Quests (');
      board.innerHTML = '<div style="max-width:980px;margin:0 auto;display:grid;gap:16px;"><h2 style="margin:0;color:#38bdf8;font-size:1.15rem;">' + boardTitle + selQuests.length + ')</h2>' + cards + '</div>';
      board.querySelectorAll("button[data-board-dossier]").forEach(btn => {
        btn.onclick = (e) => {
          e.stopPropagation();
          const qObj = selQuests.find(x => x.taskId === btn.dataset.boardDossier);
          if (qObj && typeof openQuestDossierModal === "function") openQuestDossierModal(qObj);
        };
      });
      board.querySelectorAll("label[data-board-task]").forEach(lbl => {
        const chk = lbl.querySelector("input");
        if (!chk) return;
        chk.onchange = () => {
          const prevScroll = board.scrollTop;
          const tId = lbl.dataset.boardTask;
          const oIdx = Number(lbl.dataset.boardIdx);
          const qObj = selQuests.find(x => x.taskId === tId);
          const targetO = qObj?.objectives[oIdx];
          if (qObj && targetO) {
            const allU = qObj.objectives.flatMap(x => x._allUids || [x._uid]);
            toggleSingleObjective(tId, targetO._uid, allU, targetO._allUids || [targetO._uid], targetO, state.currentMapKey);
            const newBoard = document.getElementById("noMapQuestBoard");
            if (newBoard) newBoard.scrollTop = prevScroll;
          }
        };
      });
    }
    els.mapStage.appendChild(board);
    return;
  }

  const SVG_NS = "http" + "://www.w3.org/2000/svg";
  let zoneSvg = document.getElementById("questZoneSvgLayer");
  if (!zoneSvg) {
    zoneSvg = document.createElementNS(SVG_NS, "svg");
    zoneSvg.id = "questZoneSvgLayer";
    zoneSvg.style.cssText = "position:absolute;inset:0;width:100%;height:100%;z-index:12;pointer-events:none;";
    els.mapContainer.appendChild(zoneSvg);
  }
  zoneSvg.setAttribute("viewBox", rawVb);
  zoneSvg.setAttribute("preserveAspectRatio", "none");
  zoneSvg.innerHTML = "";

  if (els.showBtr?.checked !== false && Array.isArray(mapObj.btrStops) && mapObj.btrStops.length > 0) {
    if (Array.isArray(mapObj.btrRoute) && mapObj.btrRoute.length >= 2) {
      const rPts = mapObj.btrRoute.map(pt => {
        const x = useSat && pt.sat_px !== undefined ? pt.sat_px : pt.px;
        const y = useSat && pt.sat_py !== undefined ? pt.sat_py : pt.py;
        return (x !== undefined && y !== undefined) ? (x + "," + y) : null;
      }).filter(Boolean).join(" ");
      if (rPts) {
        const polyLine = document.createElementNS(SVG_NS, "polyline");
        polyLine.setAttribute("points", rPts);
        polyLine.setAttribute("fill", "none");
        polyLine.setAttribute("stroke", "#f59e0b");
        polyLine.setAttribute("stroke-width", String(Math.max(vbW, vbH) * 0.0032));
        polyLine.setAttribute("stroke-dasharray", String(Math.max(vbW, vbH) * 0.008) + "," + String(Math.max(vbW, vbH) * 0.005));
        polyLine.setAttribute("stroke-linecap", "round");
        polyLine.setAttribute("stroke-linejoin", "round");
        polyLine.setAttribute("opacity", "0.82");
        zoneSvg.appendChild(polyLine);
      }
    }
    const btrSvg = '<svg viewBox="0 0 24 24" width="19" height="19"><rect x="3" y="5" width="18" height="12" rx="3" fill="#78350f" stroke="#f59e0b" stroke-width="2"/><path d="M3 11h18M8 5v6M16 5v6" stroke="#fde68a" stroke-width="1.5"/><circle cx="7.5" cy="18.5" r="2" fill="#f59e0b"/><circle cx="16.5" cy="18.5" r="2" fill="#f59e0b"/></svg>';
    for (const st of mapObj.btrStops || []) {
      const stTitle = tField(st, "name");
      const stBody = isDe
        ? "Gepanzerter BTR-82A Transporter\n• Einstieg & Fahrt zwischen Haltestellen (ca. 4.000–15.000 ₽)\n• Feuerschutz / Deckungsfeuer zubuchbar\n• Items direkt ins Stash schicken (behält FiR)\n• BTR-Driver Quests annehmen & abgeben"
        : "Armored BTR-82A Transport\n• Travel between stops (~4,000–15,000 ₽)\n• Covering fire support available\n• Send items directly to stash (keeps FiR)\n• Accept & turn in BTR Driver quests";
      addPin(st, "#f59e0b", stTitle, true, () => showDetails("BTR-82A", stTitle, stBody), [], btrSvg, [], stTitle, stBody, false);
    }
  }

  if (els.showSwitches?.checked !== false && Array.isArray(mapObj.switches) && mapObj.switches.length > 0) {
    const swSvg = '<svg viewBox="0 0 24 24" width="18" height="18"><rect x="4" y="4" width="16" height="16" rx="4" fill="#1e293b" stroke="#e2e8f0" stroke-width="2"/><circle cx="12" cy="15" r="2.2" fill="#f8fafc"/><path d="M12 13L16.5 7.5" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round"/></svg>';
    for (const sw of mapObj.switches) {
      const onFl = isOnCurrentFloor(sw.floor);
      const flTag = !onFl && sw.floor ? (" [" + formatFloorName(sw.floor) + "]") : "";
      const swTitle = tField(sw, "name");
      const tipTxt = tField(sw, "tip");
      const swBody = (tipTxt ? tipTxt + "\n\n" : "") + (isDe ? "Stockwerk: " : "Floor: ") + formatFloorName(sw.floor);
      const swTag = isDe ? "Schalter / Hebel" : "Switch / Lever";
      addPin(sw, "#f1f5f9", swTitle + flTag, true, () => {
        if (!onFl && sw.floor) {
          const defFl = mapObj.defaultFloor || "Ground_Level";
          const tgtFl = (sw.floor === "Ground_Level" || sw.floor === "Ground_Floor") ? defFl : sw.floor;
          if ((mapObj.floors || []).includes(tgtFl) || tgtFl === defFl) selectFloor(tgtFl);
          else selectFloor("ALL");
        }
        showDetails(swTag, swTitle, swBody);
      }, [], swSvg, [], swTag + ": " + swTitle, swBody, !onFl);
    }
  }

  const renderedQuestPins = new Map();
  allQuestObjs.forEach((obj, idx) => {
    const uid = getObjUid(state.currentMapKey, obj, idx);
    if (obj.px == null || obj.py == null) return;
    if (!state.selectedQuests.has(obj.taskId) || isObjDone(state.currentMapKey, obj, idx) || state.completedQuests.has(obj.taskId)) return;
    const onCurFloor = isOnCurrentFloor(obj.floor);
    const pinKey = obj.taskId + "::" + (obj.objectiveId || (obj.description_en || obj.description_de || "").trim().toLowerCase()) + "::" + (obj.floor || "");
    if (renderedQuestPins.has(pinKey)) {
      renderedQuestPins.get(pinKey).uids.push(uid);
      return;
    }
    const pinGroup = { uids: [uid] };
    renderedQuestPins.set(pinKey, pinGroup);

    if (Array.isArray(obj.polygon) && obj.polygon.length >= 3) {
      const ptsStr = obj.polygon
        .map(pt => {
          const x = useSat && pt.sat_px !== undefined ? pt.sat_px : pt.px;
          const y = useSat && pt.sat_py !== undefined ? pt.sat_py : pt.py;
          return (x !== undefined && y !== undefined) ? (x + "," + y) : null;
        })
        .filter(Boolean)
        .join(" ");
      if (ptsStr) {
        const polyEl = document.createElementNS(SVG_NS, "polygon");
        polyEl.setAttribute("points", ptsStr);
        polyEl.setAttribute("fill", "rgba(56, 189, 248, 0.16)");
        polyEl.setAttribute("stroke", "#38bdf8");
        polyEl.setAttribute("stroke-width", String(Math.max(vbW, vbH) * 0.0022));
        polyEl.setAttribute("stroke-dasharray", String(Math.max(vbW, vbH) * 0.006));
        zoneSvg.appendChild(polyEl);
      }
    }
    const qTaskName = tField(obj, "taskName");
    const qBodyTxt = tField(obj, "description");
    const allTaskObjs = Object.values(state.maps).flatMap(m => (m?.questObjectives || []).filter(o => o.taskId === obj.taskId));
    const otherTaskImgs = new Set(
      allTaskObjs.filter(o => (o.objectiveId || o.description_en) !== (obj.objectiveId || obj.description_en)).flatMap(o => o.wikiImages || [])
    );
    const ITAR_ZONE_PREFIX = {
      "zone_battlefield": ["itaranvil34"], "zone_vedro": ["itarbuckethead"],
      "zone_silient_hill_ward": ["itarburnedgirl"], "zone_two_chairs": ["itarchairriddle"],
      "zone_six_chair": ["itarchairs"], "zone_grass_green": ["itarconscriptstask"],
      "zone_always_sunny": ["itarconspiracytheorist"], "zone_unity": ["itardevelopersnightmare"],
      "zone_nakatoimi": ["itardiehardguy"], "zone_ball": ["itarfriendwilson"],
      "zone_computer": ["itarjokeforprogrammers"], "zone_bonfire": ["itarkindledplace"],
      "zone_rick_and_morty": ["itarmegagenius"], "zone_mutant": ["itarpizzalover"],
      "zone_terminator": ["itarrussianbeauty"], "zone_silient_toilet": ["itarscaryhole"],
      "zone_stairway": ["itarstairwayskies"], "zone_tanchiki": ["itartankvideogame"],
      "zone_welcome_silient_hill": ["itarwelcomesign"], "zone_death_strending": ["itarwirebody"]
    };
    const zKey = (obj.zoneId || "").toLowerCase();
    let spotImgs = [...new Set(obj.wikiImages || [])];
    if (/reference|anspielung/i.test(obj.taskName_en || obj.taskName_de || "")) {
      const prefixes = ITAR_ZONE_PREFIX[zKey] || [];
      spotImgs = prefixes.length
        ? spotImgs.filter(src => prefixes.some(p => decodeURIComponent(src.split("/").pop() || "").toLowerCase().startsWith(p)))
        : [];
    } else {
      const exclusiveImgs = spotImgs.filter(src => !otherTaskImgs.has(src));
      if (exclusiveImgs.length > 0) {
        spotImgs = exclusiveImgs;
      } else if (spotImgs.length > 1) {
        const MAP_TOKENS = {
          "customs": ["customs"], "woods": ["woods"], "shoreline": ["shoreline"],
          "interchange": ["interchange"], "reserve": ["reserve"], "lighthouse": ["lighthouse"],
          "streets-of-tarkov": ["streets"], "ground-zero": ["ground_zero", "groundzero"],
          "factory": ["factory"], "the-lab": ["lab", "labs"], "the-labyrinth": ["labyrinth"]
        };
        const curTokens = MAP_TOKENS[state.currentMapKey] || [];
        const otherTokens = Object.entries(MAP_TOKENS).filter(([k]) => k !== state.currentMapKey).flatMap(([, toks]) => toks);
        const byCurMap = spotImgs.filter(src => curTokens.some(t => decodeURIComponent(src.split("/").pop() || "").toLowerCase().includes(t)));
        if (byCurMap.length > 0) spotImgs = byCurMap;
        else {
          const notOtherMap = spotImgs.filter(src => !otherTokens.some(t => decodeURIComponent(src.split("/").pop() || "").toLowerCase().includes(t)));
          if (notOtherMap.length > 0 && notOtherMap.length < spotImgs.length) spotImgs = notOtherMap;
        }
      }
    }

    const floorTag = !onCurFloor && obj.floor ? (" [" + formatFloorName(obj.floor) + "]") : "";
    const pinLbl = els.showQuestLabels.checked ? (qTaskName + floorTag) : (floorTag ? ("↕" + floorTag) : "");
    addPin(obj, "#38bdf8", pinLbl, true, () => {
      if (!onCurFloor && obj.floor) {
        const defFl = mapObj.defaultFloor || "Ground_Level";
        const tgtFl = (obj.floor === "Ground_Level" || obj.floor === "Ground_Floor") ? defFl : obj.floor;
        if ((mapObj.floors || []).includes(tgtFl) || tgtFl === defFl) selectFloor(tgtFl);
        else selectFloor("ALL");
      }
      const keys = (obj.neededKeys || []).map(k => tField(k, "name")).join(", ");
      const items = (obj.requiredItems || []).map(i => (i.count > 1 ? i.count + "x " : "") + tField(i, "name")).join(", ");
      const bodyTxt = qBodyTxt + (keys ? (isDe ? "\n🔑 Schlüssel: " : "\n🔑 Keys: ") + keys : "") + (items ? "\n📦 Items: " + items : "") + (isDe ? "\nStockwerk: " : "\nFloor: ") + formatFloorName(obj.floor);
      showDetails(getTraderName(obj.trader), qTaskName, bodyTxt, tField(obj, "wikiGuide"), spotImgs);

      const topActions = document.createElement("div");
      topActions.style.cssText = "display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 10px 0;";

      const doneSpotBtn = document.createElement("button");
      doneSpotBtn.className = "btn-small btn-accent";
      doneSpotBtn.style.flex = "1";
      doneSpotBtn.textContent = isDe ? "✅ Spot erledigt" : "✅ Spot done";
      doneSpotBtn.onclick = () => {
        toggleSingleObjective(obj.taskId, uid, taskUidsMap.get(obj.taskId) || [], pinGroup.uids, obj, state.currentMapKey);
        els.detailCard.classList.add("hidden");
      };
      topActions.appendChild(doneSpotBtn);

      const fQ = getUniqueMapQuests(mapObj).find(x => x.taskId === obj.taskId);
      if (fQ) {
        const dB = document.createElement("button");
        dB.className = "btn-small";
        dB.style.cssText = "background:#1e293b;color:#38bdf8;border:1px solid #334155;";
        dB.textContent = isDe ? "📖 Quest-Details" : "📖 Quest Details";
        dB.onclick = () => openQuestDossierModal(fQ);
        topActions.appendChild(dB);
      }

      const h3Pin = els.detailContent.querySelector("h3");
      if (h3Pin) h3Pin.insertAdjacentElement("afterend", topActions);
      else els.detailContent.insertBefore(topActions, els.detailContent.firstChild);
    }, spotImgs, getQuestObjectiveIcon(obj), [], "Quest: " + qTaskName, qBodyTxt, !onCurFloor);
  });
  const gps = liveSyncState.currentGps;
  if (liveSyncState.gpsEnabled && gps && gps.mapKey === state.currentMapKey) {
    const gPx = useSat && gps.sat_px !== null ? gps.sat_px : gps.px;
    const gPy = useSat && gps.sat_py !== null ? gps.sat_py : gps.py;
    const gAng = ((useSat && gps.angleSat !== null ? gps.angleSat : (gps.angleAbs || 0)) + (state.rotation || 0)) % 360;
    if (gPx !== null && gPy !== null && !isNaN(gPx) && !isNaN(gPy)) {
      const isPinging = gps.pingUntil && Date.now() < gps.pingUntil;
      const pingRing = isPinging
        ? '<circle cx="16" cy="16" r="12" fill="none" stroke="#ef4444" stroke-width="2"><animate attributeName="r" from="10" to="34" dur="0.9s" repeatCount="4"/><animate attributeName="opacity" from="0.95" to="0" dur="0.9s" repeatCount="4"/></circle>'
        : '';
      const gpsSvg = '<svg viewBox="-20 -20 72 72" width="38" height="38" style="overflow:visible;filter:drop-shadow(0 0 8px #ef4444);">' + pingRing + '<g transform="rotate(' + gAng + ' 16 16)"><circle cx="16" cy="16" r="13" fill="rgba(239,68,68,0.22)" stroke="#ef4444" stroke-width="1.6"/><polygon points="16,3 25,25 16,20 7,25" fill="#ef4444" stroke="#ffffff" stroke-width="1.8"/></g></svg>';
      const gpsBody = (isDe ? "3D-Koordinaten: " : "3D Coordinates: ") + "X=" + gps.x + ", Y=" + gps.y + ", Z=" + gps.z + (gps.floor ? (isDe ? "\nStockwerk: " : "\nFloor: ") + formatFloorName(gps.floor) : "");
      addPin({ px: gPx, py: gPy, sat_px: gPx, sat_py: gPy }, "#38bdf8", isDe ? "🧭 Du" : "🧭 You", true, () => {
        showDetails("Live-GPS (Screenshot)", isDe ? "Deine Position" : "Your Position", gpsBody);
        const btnRow = document.createElement("div");
        btnRow.style.cssText = "margin-top:10px;display:flex;gap:6px;flex-wrap:wrap;";
        const cenBtn = document.createElement("button");
        cenBtn.className = "btn-small btn-accent";
        cenBtn.textContent = isDe ? "🎯 Auf mich zentrieren" : "🎯 Center on Me";
        cenBtn.onclick = () => centerOnGpsPoint(gps);
        const clrBtn = document.createElement("button");
        clrBtn.className = "btn-small";
        clrBtn.style.cssText = "background:#3f1d24;color:#fda4af;border:1px solid #881337;";
        clrBtn.textContent = isDe ? "✕ Ausblenden" : "✕ Hide";
        clrBtn.onclick = () => { liveSyncState.currentGps = null; renderMarkers(); els.detailCard.classList.add("hidden"); };
        btnRow.appendChild(cenBtn); btnRow.appendChild(clrBtn);
        els.detailContent.appendChild(btnRow);
      }, [], gpsSvg, [], isDe ? "Live-GPS: Deine Position" : "Live-GPS: Your Position", gpsBody);
    }
  }

  for (const c of pinClusters.values()) {
    const size = c.iconUrl ? 18 : (c.isLarge ? 10 : 7), offset = size / 2;
    const pin = document.createElement("div"); pin.className = "marker-group";
    pin.dataset.px = c.px; pin.dataset.py = c.py;
    pin.dataset.ox = offset; pin.dataset.oy = offset;
    const isGpsPin = c.items.some(i => (i.detailTitle || "").startsWith("Live-GPS"));
    const fadeCss = c.isFaded ? "opacity:0.45;transition:opacity 0.1s;" : "";
    pin.style.cssText = "position:absolute;left:0;top:0;display:flex;align-items:center;gap:4px;pointer-events:auto;cursor:pointer;" + fadeCss + "z-index:" + (isGpsPin ? 9999 : (c.isFaded ? 18 : (c.isLarge ? 25 : (c.iconUrl ? 15 : 10)))) + ";";

    if (c.iconUrl) {
      const iconBox = document.createElement("div"); iconBox.innerHTML = c.iconUrl;
      iconBox.style.cssText = "width:" + size + "px;height:" + (size + 2) + "px;display:flex;align-items:center;justify-content:center;flex-shrink:0;filter:drop-shadow(0 0 3px #000);";
      pin.appendChild(iconBox);
    } else {
      const dot = document.createElement("div");
      dot.style.cssText = "width:" + size + "px;height:" + size + "px;border-radius:50%;background:" + c.color + ";border:1.5px solid #000;box-shadow:0 0 4px #000;flex-shrink:0;";
      pin.appendChild(dot);
    }

    const labels = [...new Set(c.items.map(i => i.labelText).filter(Boolean))];
    let hoverBadge = null;
    if (labels.length > 0) {
      const lbl = document.createElement("span");
      lbl.textContent = labels.length === 1 ? labels.at(0) : labels.at(0) + " (+" + (labels.length - 1) + ")";
      lbl.style.cssText = "color:" + c.color + ";background:rgba(10,12,16,0.88);border:1px solid rgba(0,0,0,0.95);padding:1px 4px;border-radius:3px;font-size:9.5px;font-weight:700;white-space:nowrap;line-height:1.1;";
      pin.appendChild(lbl);
    } else if (c.isFaded) {
      const hoverTexts = [...new Set(c.items.map(i => i.detailTitle || "").filter(Boolean))];
      if (hoverTexts.length > 0) {
        hoverBadge = document.createElement("span");
        hoverBadge.textContent = hoverTexts.length === 1 ? hoverTexts.at(0) : hoverTexts.at(0) + " (+" + (hoverTexts.length - 1) + ")";
        hoverBadge.style.cssText = "display:none;color:" + c.color + ";background:rgba(10,12,16,0.95);border:1px solid " + c.color + ";box-shadow:0 4px 12px rgba(0,0,0,0.85);padding:2px 6px;border-radius:4px;font-size:10px;font-weight:700;white-space:nowrap;line-height:1.15;";
        pin.appendChild(hoverBadge);
      }
    }

    if (c.isFaded) {
      pin.onmouseenter = () => {
        pin.style.opacity = "1";
        pin.style.zIndex = "500";
        if (hoverBadge) hoverBadge.style.display = "inline-block";
      };
      pin.onmouseleave = () => {
        pin.style.opacity = "0.45";
        pin.style.zIndex = "18";
        if (hoverBadge) hoverBadge.style.display = "none";
      };
    }
    pin.onclick = (e) => {
      e.stopPropagation();
      const allSlides = c.items.flatMap(i => i.slides || []);
      if (c.items.length === 1) c.items.at(0).onClick();
      else if (allSlides.length > 0 && allSlides.length === c.items.reduce((acc, i) => acc + (i.images?.length || 0), 0)) openImageLightbox(labels.at(0) || "BP-Docs", allSlides, 0);
      else {
        const itemLines = c.items.map(i => "• " + (i.detailTitle || i.labelText || "Marker") + (i.detailBody ? "\n  " + i.detailBody.replace(/\n/g, " | ") : "")).join("\n\n");
        showDetails(c.items.length + (isDe ? " Marker an diesem Spot" : " markers at this spot"), labels.at(0) || c.items.at(0)?.detailTitle || (isDe ? "Mehrfach-Position" : "Multiple Markers"), itemLines, "", [...new Set(c.items.flatMap(i => i.images || []))]);
        const listBox = document.createElement("div");
        listBox.style.cssText = "margin-top:10px;padding-top:8px;border-top:1px solid #1e293b;display:flex;flex-direction:column;gap:5px;";
        for (const it of c.items) {
          const btn = document.createElement("button");
          btn.className = "btn-small";
          btn.style.cssText = "text-align:left;background:#0f172a;color:#f1f5f9;border:1px solid #334155;padding:6px 10px;";
          btn.textContent = "➔ " + (it.detailTitle || it.labelText || (isDe ? "Marker öffnen" : "Open marker"));
          btn.onclick = () => it.onClick();
          listBox.appendChild(btn);
        }
        els.detailContent.appendChild(listBox);
      }
    };
    layer.appendChild(pin);
  }
  applyTransform();
}

function openImageLightbox(title, slides, startIdx = 0) {
  const lb = document.getElementById("imageLightbox"), lbImg = document.getElementById("lightboxImg");
  const lbTitle = document.getElementById("lightboxTitle"), lbCap = document.getElementById("lightboxCaption"), lbThumbs = document.getElementById("lightboxThumbs");
  const prevBtn = document.getElementById("lbPrevBtn"), nextBtn = document.getElementById("lbNextBtn"), closeBtn = document.getElementById("closeLightboxBtn");
  if (!lb || !lbImg || !slides?.length) return;

  let cur = Math.max(0, Math.min(startIdx, slides.length - 1));
  const renderSlide = () => {
    const item = slides.at(cur);
    lbImg.src = encodeURI(item.src);
    if (lbTitle) lbTitle.textContent = slides.length > 1 ? title + " (" + (cur + 1) + " / " + slides.length + ")" : title;
    if (lbCap) { lbCap.textContent = item.caption || ""; lbCap.style.display = item.caption ? "" : "none"; }
    if (prevBtn) prevBtn.style.display = slides.length > 1 ? "" : "none";
    if (nextBtn) nextBtn.style.display = slides.length > 1 ? "" : "none";
    if (lbThumbs) {
      lbThumbs.innerHTML = "";
      if (slides.length > 1) {
        slides.forEach((s, idx) => {
          const t = document.createElement("img"); t.src = encodeURI(s.src);
          t.style.cssText = "width:74px;height:48px;object-fit:cover;border-radius:4px;cursor:pointer;border:2px solid " + (idx === cur ? "#f472b6" : "#334155") + ";opacity:" + (idx === cur ? "1" : "0.65") + ";";
          t.onclick = () => { cur = idx; renderSlide(); };
          lbThumbs.appendChild(t);
        });
      }
    }
  };
  if (prevBtn) prevBtn.onclick = () => { cur = (cur - 1 + slides.length) % slides.length; renderSlide(); };
  if (nextBtn) nextBtn.onclick = () => { cur = (cur + 1) % slides.length; renderSlide(); };
  if (closeBtn) closeBtn.onclick = () => lb.classList.add("hidden");
  lb.onclick = null; setTimeout(() => { lb.onclick = () => lb.classList.add("hidden"); }, 80);
  renderSlide();
  lb.classList.remove("hidden");
}

function showDetails(tag, title, body, guide = "", images = []) {
  els.detailContent.innerHTML = '<span class="detail-tag">' + tag + '</span><h3>' + title + '</h3><div style="font-size:0.85rem;white-space:pre-line;line-height:1.4;">' + body + '</div>';
  if (images?.length) {
    const gallery = document.createElement("div"); gallery.className = "detail-images";
    const slides = images.map(src => ({ src, caption: "" }));
    images.forEach((src, idx) => {
      const img = document.createElement("img"); img.src = encodeURI(src); img.alt = title;
      img.onclick = () => openImageLightbox(title, slides, idx);
      gallery.appendChild(img);
    });
    els.detailContent.appendChild(gallery);
  }
  if (guide) { const g = document.createElement("div"); g.className = "detail-guide"; g.textContent = guide; els.detailContent.appendChild(g); }
  els.detailCard.classList.remove("hidden");
}
function setupEvents() {
  if (els.openSettingsBtn) els.openSettingsBtn.onclick = openSettingsModal;
  if (els.closeSettingsBtn) els.closeSettingsBtn.onclick = () => els.settingsModal.classList.add("hidden");
  if (els.settingsAllMapsBtn) els.settingsAllMapsBtn.onclick = () => els.settingsMapList.querySelectorAll("input").forEach(c => c.checked = true);
  if (els.settingsResetMapsBtn) els.settingsResetMapsBtn.onclick = () => { els.satZoomSelect.value = "auto"; els.settingsMapList.querySelectorAll("input").forEach(c => c.checked = true); };
  if (els.saveSettingsBtn) els.saveSettingsBtn.onclick = () => {
    state.satZoom = els.satZoomSelect.value; state.hiddenMaps.clear();
    els.settingsMapList.querySelectorAll("input").forEach(c => { if (!c.checked) state.hiddenMaps.add(c.dataset.mapKey); });
    els.settingsModal.classList.add("hidden");
    savePrefs(); populateMapSelect(); loadMap(state.currentMapKey, true);
  };
  if (els.exportProgressBtn) els.exportProgressBtn.onclick = exportBackupFile;
  if (els.importProgressBtn && els.importProgressFile) {
    els.importProgressBtn.onclick = () => els.importProgressFile.click();
    els.importProgressFile.onchange = (e) => { importBackupFile(e.target.files?.item(0)); e.target.value = ""; };
  }
  if (els.mapStyleToggle) els.mapStyleToggle.onclick = () => { state.mapStyle = state.mapStyle === "satellite" ? "abstract" : "satellite"; savePrefs(); loadMap(state.currentMapKey, true); };
  if (els.packlistHeader && els.packlistHud) els.packlistHeader.onclick = () => {
    els.packlistHud.classList.toggle("collapsed");
    if (els.packlistToggleIcon) els.packlistToggleIcon.textContent = els.packlistHud.classList.contains("collapsed") ? "◀" : "▼";
  };
  els.mapSelect.onchange = () => loadMap(els.mapSelect.value);
  els.factionSelect.onchange = () => { state.faction = els.factionSelect.value; savePrefs(); renderMarkers(); };
  els.langToggle.onclick = () => {
    state.lang = state.lang === "de" ? "en" : "de";
    els.langToggle.textContent = state.lang.toUpperCase();
    applyStaticI18n();
    const oldSyncBox = document.getElementById("liveSyncSettingsBox");
    if (oldSyncBox) {
      oldSyncBox.remove();
      ensureLiveSyncSettingsUI();
      updateLiveSyncStatusLabel(liveSyncState.found, liveSyncState.logsDir);
    }
    if (typeof setupCollapsibleSidebarSections === "function") setupCollapsibleSidebarSections();
    savePrefs(); populateMapSelect(); loadMap(state.currentMapKey, true);
    updateRaidStatusPill();
  };
  if (els.gameModeToggle) {
    els.gameModeToggle.onclick = async () => {
      state._serverModes = state._serverModes || {};
      state._serverModes[state.gameMode] = {
        selectedQuests: [...state.selectedQuests],
        completedQuests: [...state.completedQuests],
        completedObjectives: [...state.completedObjectives],
        activeKeySpawns: [...state.activeKeySpawns]
      };
      savePrefs();
      state.gameMode = state.gameMode === "pve" ? "pvp" : "pve";
      localStorage.setItem("tq_game_mode", state.gameMode);
      els.gameModeToggle.textContent = state.gameMode.toUpperCase();
      const savedMode = state._serverModes[state.gameMode];
      if (savedMode) {
        state.selectedQuests = new Set(savedMode.selectedQuests || []);
        state.completedQuests = new Set(savedMode.completedQuests || []);
        state.completedObjectives = new Set(savedMode.completedObjectives || []);
        state.activeKeySpawns = new Set(savedMode.activeKeySpawns || []);
      } else {
        loadQuestProgressForMode(state.gameMode);
      }
      try {
        state.maps = await (await fetch(getMasterDataUrl())).json();
        populateMapSelect();
        await loadMap(state.currentMapKey, true);
      } catch (err) {
        alert((state.lang === "de" ? "PvP-Daten noch nicht geladen (bitte einmal [U] Update ausführen): " : "PvP data not generated yet (please run [U] Update once): ") + err.message);
      }
    };
  }
  els.enterRaidModeBtn.onclick = () => {
    els.sidebar.classList.add("collapsed"); els.exitRaidModeBtn.classList.remove("hidden");
    if (els.packlistHud) { els.packlistHud.classList.add("collapsed"); if (els.packlistToggleIcon) els.packlistToggleIcon.textContent = "◀"; }
    if (els.detailCard) els.detailCard.classList.add("hidden");
    setTimeout(resetView, 220);
  };
  els.exitRaidModeBtn.onclick = () => {
    els.sidebar.classList.remove("collapsed"); els.exitRaidModeBtn.classList.add("hidden");
    if (els.packlistHud) { els.packlistHud.classList.remove("collapsed"); if (els.packlistToggleIcon) els.packlistToggleIcon.textContent = "▼"; }
    setTimeout(resetView, 220);
  };
  if (els.rotateLeftBtn) els.rotateLeftBtn.onclick = () => setMapRotation((state.rotation || 0) - 45);
  if (els.rotateRightBtn) els.rotateRightBtn.onclick = () => setMapRotation((state.rotation || 0) + 45);
  els.resetViewBtn.onclick = () => resetView(true);
  els.closeDetailBtn.onclick = () => els.detailCard.classList.add("hidden");
  els.questSearch.oninput = renderQuestList; els.traderFilter.onchange = renderQuestList;
  els.onlySelectedQuests.onchange = () => { savePrefs(); renderQuestList(); };
  if (els.showCompletedQuests) els.showCompletedQuests.onchange = () => { savePrefs(); renderQuestList(); };
  els.clearQuestsBtn.onclick = () => { for (const q of state.maps[state.currentMapKey].questObjectives || []) state.selectedQuests.delete(q.taskId); savePrefs(); renderQuestList(); renderPacklist(); renderMarkers(); };
  [els.showExtracts, els.showTransits, els.showBpDocs, els.showMapLabels, els.showBtr, els.showSwitches, els.showQuestLabels, els.showQuestKeys, els.showAllLocks, els.showSpawns, els.showBosses].filter(Boolean).forEach(chk => chk.onchange = () => { savePrefs(); renderMarkers(); });

  els.mapStage.addEventListener("wheel", (e) => {
    if (e.target.closest("#packlistHud, #detailCard, #settingsModal, #noMapQuestBoard")) return;
    e.preventDefault(); if (!e.deltaY) return;
    const rect = els.mapStage.getBoundingClientRect(), mouseX = e.clientX - rect.left, mouseY = e.clientY - rect.top;
    const fitZoom = Math.min((rect.width - 60) / (state.mapWidth || 1000), (rect.height - 60) / (state.mapHeight || 1000));
    const minZoom = Math.max(fitZoom * 0.85, 0.08);
    const newZoom = Math.min(Math.max((state.zoom || 1) * (e.deltaY < 0 ? 1.25 : 0.8), minZoom), 80);
    const mapPtBefore = stageToMap(mouseX, mouseY);
    const scaleRatio = newZoom / (state.zoom || 1);
    state.zoom = newZoom;
    const stagePtAfter = mapToStage(mapPtBefore.x * scaleRatio, mapPtBefore.y * scaleRatio);
    state.panX += (mouseX - stagePtAfter.x);
    state.panY += (mouseY - stagePtAfter.y);
    applyTransform();
  }, { passive: false });

  let downX = 0, downY = 0;
  els.mapStage.addEventListener("mousedown", (e) => {
    if (e.button === 0 && !e.target.closest("#packlistHud, #detailCard, #settingsModal, #noMapQuestBoard, .hud-floor-bar")) {
      downX = e.clientX; downY = e.clientY;
      state.isDragging = true; state.dragStartX = e.clientX - state.panX; state.dragStartY = e.clientY - state.panY;
    }
  });
  els.mapStage.addEventListener("click", (e) => {
    if (e.target.closest("#packlistHud, #detailCard, #settingsModal, #noMapQuestBoard, .hud-floor-bar")) return;
    if (Math.hypot(e.clientX - downX, e.clientY - downY) > 5) return;
    const stageRect = els.mapStage.getBoundingClientRect();
    const clickStageX = e.clientX - stageRect.left;
    const clickStageY = e.clientY - stageRect.top;
    const rawVb = state.activeViewBox || "0 0 1000 1000";
    const vb = rawVb.trim().split(/[\s,]+/).map(Number);
    const vbX = vb.at(0) || 0, vbY = vb.at(1) || 0, vbW = vb.at(2) || 1000, vbH = vb.at(3) || 1000;

    if (e.target.closest("#htmlMarkerLayer .marker-group")) return;
    let bestPin = null, bestDist = 9;
    for (const pin of document.querySelectorAll("#htmlMarkerLayer .marker-group")) {
      if (pin.style.opacity === "0.45") continue;
      const px = Number(pin.dataset.px), py = Number(pin.dataset.py);
      if (isNaN(px) || isNaN(py)) continue;
      const pinPt = mapToStage(((px - vbX) / vbW) * state.mapWidth * state.zoom, ((py - vbY) / vbH) * state.mapHeight * state.zoom);
      const d = Math.hypot(clickStageX - pinPt.x, clickStageY - pinPt.y);
      if (d < bestDist) { bestDist = d; bestPin = pin; }
    }
    if (bestPin) {
      e.stopPropagation();
      bestPin.dispatchEvent(new MouseEvent("click", { bubbles: false }));
    }
  }, true);
  window.addEventListener("mousemove", (e) => {
    if (state.isDragging) {
      state.panX = e.clientX - state.dragStartX;
      state.panY = e.clientY - state.dragStartY;
      const curW = parseFloat(els.panZoomWrapper.style.width) || state.mapWidth;
      const curScaleX = (state.mapWidth * state.zoom) / curW;
      els.panZoomWrapper.style.transform = getWrapperCssTransform(curScaleX);
      updateMarkerPositions();
    }
  });
  window.addEventListener("mouseup", () => { state.isDragging = false; });

  if (els.mapStage && typeof ResizeObserver !== "undefined") {
    let prevStageW = els.mapStage.clientWidth || 0;
    let prevStageH = els.mapStage.clientHeight || 0;
    const ro = new ResizeObserver(() => {
      const newW = els.mapStage.clientWidth || 0;
      const newH = els.mapStage.clientHeight || 0;
      if (!newW || !newH) return;
      if (!prevStageW || !prevStageH) {
        prevStageW = newW;
        prevStageH = newH;
        return;
      }
      if (Math.abs(newW - prevStageW) > 2 || Math.abs(newH - prevStageH) > 2) {
        const oldCenterMap = stageToMap(prevStageW * 0.5, prevStageH * 0.5);
        const ratio = Math.min(newW / prevStageW, newH / prevStageH);
        state.zoom = Math.max(state.zoom * ratio, 0.08);
        const newCenterStage = mapToStage(oldCenterMap.x * ratio, oldCenterMap.y * ratio);
        state.panX += (newW * 0.5 - newCenterStage.x);
        state.panY += (newH * 0.5 - newCenterStage.y);
        prevStageW = newW;
        prevStageH = newH;
        applyTransform();
      }
    });
    ro.observe(els.mapStage);
  }

  setupCollapsibleSidebarSections();
}

function setupCollapsibleSidebarSections() {
  if (!els.sidebar) return;
  const isDe = state.lang === "de";
  const sections = [...els.sidebar.querySelectorAll(".sidebar-section")];
  sections.forEach((sec, idx) => {
    if (sec.querySelector("#questList")) return;
    const secKey = sec.id || ("sidebar_sec_" + idx);
    let hdr = sec.querySelector(".section-header");
    if (!hdr) {
      hdr = document.createElement("div");
      hdr.className = "section-header";
      hdr.innerHTML = '<span>' + (isDe ? 'Karte &amp; Modus' : 'Map &amp; Mode') + '</span>';
      sec.insertBefore(hdr, sec.firstChild);
    } else if (idx === 0) {
      const lbl = hdr.querySelector("span");
      if (lbl) lbl.textContent = isDe ? "Karte & Modus" : "Map & Mode";
    }
    hdr.style.cursor = "pointer";
    hdr.style.userSelect = "none";

    let arrow = hdr.querySelector(".sec-collapse-arrow");
    if (!arrow) {
      arrow = document.createElement("span");
      arrow.className = "sec-collapse-arrow";
      arrow.style.cssText = "margin-left:auto;font-size:0.78rem;opacity:0.85;";
      hdr.appendChild(arrow);
    }

    const applyState = () => {
      const collapsed = state.collapsedSidebarSections.has(secKey);
      arrow.textContent = collapsed ? "▸" : "▾";
      for (const child of sec.children) {
        if (child === hdr) continue;
        child.style.display = collapsed ? "none" : "";
      }
    };

    hdr.onclick = () => {
      if (state.collapsedSidebarSections.has(secKey)) state.collapsedSidebarSections.delete(secKey);
      else state.collapsedSidebarSections.add(secKey);
      applyState();
      savePrefs();
    };
    applyState();
  });
}

init();

window.addEventListener("click", function(ev){
  var im = ev.target && ev.target.closest ? ev.target.closest("#noMapQuestBoard img, #questDossierModal img") : null;
  if(!im) return;
  ev.preventDefault(); ev.stopPropagation();
  var all = Array.from(im.parentElement.querySelectorAll("img"));
  var slides = all.map(function(x){
    return {
      src: decodeURI(x.getAttribute("src") || ""),
      caption: x.getAttribute("title") || x.getAttribute("alt") || ""
    };
  });
  var clickedTitle = im.getAttribute("title") || im.getAttribute("alt") || (state.lang === "de" ? "Quest-Bild" : "Quest Image");
  openImageLightbox(clickedTitle, slides, Math.max(0, all.indexOf(im)));
  var lb = document.getElementById("imageLightbox");
  if(lb){ lb.classList.remove("hidden"); lb.style.setProperty("z-index", "99999", "important"); }
}, true);

// === TARKOV LIVE-SYNC, GPS, RAID-TIMER, AUTO-BACKUP & AUTO-LOAD ===
const liveSyncState = {
  enabled: localStorage.getItem("tq_sync_enabled") !== "false",
  autoMap: localStorage.getItem("tq_sync_automap") !== "false",
  autoFaction: localStorage.getItem("tq_sync_autofaction") !== "false",
  autoRaidMode: localStorage.getItem("tq_sync_autoraidmode") !== "false",
  gpsEnabled: localStorage.getItem("tq_sync_gps") !== "false",
  gpsAutoCenter: localStorage.getItem("tq_sync_gps_center") === "true",
  gpsAutoZoom: localStorage.getItem("tq_sync_gps_zoom") === "true",
  gpsAutoRotate: localStorage.getItem("tq_sync_gps_rotate") === "true",
  deleteScreenshots: localStorage.getItem("tq_sync_del_ss") === "true",
  autoBackup: localStorage.getItem("tq_sync_autobackup") !== "false",
  autoLoadBackup: localStorage.getItem("tq_sync_autoload_backup") !== "false",
  lanCompanionEnabled: localStorage.getItem("tq_lan_companion") === "true",
  lastRaidSeq: localStorage.getItem("tq_sync_last_raid_seq") || "",
  lastGpsId: "", currentGps: null,
  lastAppliedFaction: "", lastAppliedInRaid: null,
  logsDir: "", found: false, inRaid: false, raidStartTs: "", lastMap: "", lastFaction: "", weather: {}, playerName: "", playerLevel: null
};

function buildBackupPayload() {
  const gm = state.gameMode === "pvp" ? "pvp" : "pve";
  state._serverModes = state._serverModes || {};
  state._serverModes[gm] = {
    selectedQuests: [...state.selectedQuests],
    completedQuests: [...state.completedQuests],
    completedObjectives: [...state.completedObjectives],
    activeKeySpawns: [...state.activeKeySpawns]
  };
  const emptyMode = { selectedQuests: [], completedQuests: [], completedObjectives: [], activeKeySpawns: [] };
  return {
    version: 5, exportedAt: new Date().toISOString(),
    gameMode: gm,
    lang: state.lang, faction: state.faction, mapStyle: state.mapStyle, satZoom: state.satZoom,
    itemIconSize: state.itemIconSize, uiTheme: state.uiTheme, customAccent: state.customAccent,
    hiddenMaps: [...state.hiddenMaps], currentMapKey: state.currentMapKey,
    mapRotations: { ...(state.mapRotations || {}) },
    packMapScope: state.packMapScope, packGroupBy: state.packGroupBy,
    pve: state._serverModes.pve || emptyMode,
    pvp: state._serverModes.pvp || emptyMode,
    selectedQuests: [...state.selectedQuests], completedQuests: [...state.completedQuests],
    completedObjectives: [...state.completedObjectives],
    activeKeySpawns: [...state.activeKeySpawns], trackedKeys: [...state.trackedKeys.entries()],
    collapsedSidebarQuests: [...state.collapsedSidebarQuests],
    collapsedSidebarSections: [...state.collapsedSidebarSections],
    packCollapsedGroups: [...state.packCollapsedGroups],
    filters: getFilterState(),
    liveSync: {
      enabled: liveSyncState.enabled,
      autoMap: liveSyncState.autoMap,
      autoFaction: liveSyncState.autoFaction,
      autoRaidMode: liveSyncState.autoRaidMode,
      gpsEnabled: liveSyncState.gpsEnabled,
      gpsAutoCenter: liveSyncState.gpsAutoCenter,
      gpsAutoZoom: liveSyncState.gpsAutoZoom,
      gpsAutoRotate: liveSyncState.gpsAutoRotate,
      deleteScreenshots: liveSyncState.deleteScreenshots,
      autoBackup: liveSyncState.autoBackup,
      autoLoadBackup: liveSyncState.autoLoadBackup,
      lanCompanionEnabled: Boolean(liveSyncState.lanCompanionEnabled)
    }
  };
}

let autoBackupTimer = null;
let _initialBackupLoadDone = false;
let lastAutoSnapshotTs = Date.now();
let hasUnsavedSnapshotChanges = false;

function triggerServerAutoBackup(forceSnapshot = false) {
  if (!state._stateReady) return;
  if (liveSyncState.autoBackup) hasUnsavedSnapshotChanges = true;
  clearTimeout(autoBackupTimer);
  autoBackupTimer = setTimeout(() => {
    const due30Min = (Date.now() - lastAutoSnapshotTs) >= 30 * 60 * 1000;
    const makeSnap = Boolean(liveSyncState.autoBackup && (forceSnapshot || due30Min));
    if (makeSnap) {
      lastAutoSnapshotTs = Date.now();
      hasUnsavedSnapshotChanges = false;
    }
    fetch("/api/backup/save", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ auto: true, snapshot: makeSnap, payload: buildBackupPayload() })
    }).catch(() => {});
  }, forceSnapshot ? 50 : 600);
}

window.addEventListener("pagehide", () => {
  if (!state._stateReady || !liveSyncState.autoBackup || !hasUnsavedSnapshotChanges) return;
  hasUnsavedSnapshotChanges = false;
  const body = JSON.stringify({ auto: true, snapshot: true, payload: buildBackupPayload() });
  navigator.sendBeacon("/api/backup/save", new Blob([body], { type: "application/json" }));
});

const origSavePrefsForBackup = savePrefs;
savePrefs = function() { origSavePrefsForBackup(); triggerServerAutoBackup(); };

exportBackupFile = async function() {
  origSavePrefsForBackup();
  const isDe = state.lang === "de";
  const payload = buildBackupPayload();
  try {
    const r = await fetch("/api/backup/save", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ auto: false, payload })
    });
    if (r.ok) {
      const res = await r.json();
      showDarkToast((isDe ? "✅ Backup direkt im Programm-Ordner gespeichert:\nBackups/" : "✅ Backup saved directly in app folder:\nBackups/") + res.fileName, true);
      return;
    }
  } catch (e) {}
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "TarkovNav_Backup_" + new Date().toISOString().slice(0, 10) + ".json";
  a.click(); URL.revokeObjectURL(a.href);
};

async function applyBackupObject(data, silent = false) {
  if (!data) return;
  if (data.gameMode) {
    state.gameMode = data.gameMode;
    localStorage.setItem("tq_game_mode", state.gameMode);
    if (els.gameModeToggle) els.gameModeToggle.textContent = state.gameMode.toUpperCase();
    state.maps = await (await fetch(getMasterDataUrl())).json();
  }
  if (data.lang) state.lang = data.lang;
  if (data.faction) state.faction = data.faction;
  if (data.mapStyle) state.mapStyle = data.mapStyle;
  if (data.satZoom) state.satZoom = data.satZoom;
  if (data.itemIconSize) state.itemIconSize = data.itemIconSize;
  if (data.uiTheme) { state.uiTheme = data.uiTheme; applyUiTheme(); }
  if (data.customAccent) { state.customAccent = data.customAccent; applyUiTheme(); }
  if (data.liveSync && typeof data.liveSync === "object") {
    Object.assign(liveSyncState, data.liveSync);
    localStorage.setItem("tq_sync_enabled", String(liveSyncState.enabled));
    localStorage.setItem("tq_sync_automap", String(liveSyncState.autoMap));
    localStorage.setItem("tq_sync_autofaction", String(liveSyncState.autoFaction));
    localStorage.setItem("tq_sync_autoraidmode", String(liveSyncState.autoRaidMode));
    localStorage.setItem("tq_sync_gps", String(liveSyncState.gpsEnabled));
    localStorage.setItem("tq_sync_gps_center", String(liveSyncState.gpsAutoCenter));
    localStorage.setItem("tq_sync_gps_zoom", String(liveSyncState.gpsAutoZoom));
    localStorage.setItem("tq_sync_gps_rotate", String(liveSyncState.gpsAutoRotate));
    localStorage.setItem("tq_sync_del_ss", String(liveSyncState.deleteScreenshots));
    localStorage.setItem("tq_sync_autobackup", String(liveSyncState.autoBackup));
    localStorage.setItem("tq_sync_autoload_backup", String(liveSyncState.autoLoadBackup));
    localStorage.setItem("tq_lan_companion", String(Boolean(liveSyncState.lanCompanionEnabled)));
    fetch("/api/lan-toggle", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ enabled: Boolean(liveSyncState.lanCompanionEnabled) }) }).catch(() => {});
    const oldSyncBox = document.getElementById("liveSyncSettingsBox");
    if (oldSyncBox) { oldSyncBox.remove(); ensureLiveSyncSettingsUI(); }
  }
  if (Array.isArray(data.hiddenMaps)) state.hiddenMaps = new Set(data.hiddenMaps);
  if (data.mapRotations && typeof data.mapRotations === "object") {
    state.mapRotations = { ...data.mapRotations };
    localStorage.setItem("tq_map_rotations", JSON.stringify(state.mapRotations));
  }
  if (data.packMapScope) {
    state.packMapScope = data.packMapScope;
    localStorage.setItem("tq_pack_scope", state.packMapScope);
  }
  if (data.packGroupBy) {
    state.packGroupBy = data.packGroupBy;
    localStorage.setItem("tq_pack_group", state.packGroupBy);
  }
  for (const m of ["pve", "pvp"]) {
    if (data[m] && typeof data[m] === "object") {
      localStorage.setItem("tq_selected_quests_" + m, JSON.stringify(data[m].selectedQuests || []));
      localStorage.setItem("tq_completed_quests_" + m, JSON.stringify(data[m].completedQuests || []));
      localStorage.setItem("tq_completed_objectives_" + m, JSON.stringify(data[m].completedObjectives || []));
      localStorage.setItem("tq_active_key_spawns_" + m, JSON.stringify(data[m].activeKeySpawns || []));
    }
  }
  const activeModeBlock = data[state.gameMode];
  if (activeModeBlock && typeof activeModeBlock === "object") {
    state.selectedQuests = new Set(activeModeBlock.selectedQuests || []);
    state.completedQuests = new Set(activeModeBlock.completedQuests || []);
    state.completedObjectives = new Set(activeModeBlock.completedObjectives || []);
    state.activeKeySpawns = new Set(activeModeBlock.activeKeySpawns || []);
  } else {
    if (Array.isArray(data.selectedQuests)) state.selectedQuests = new Set(data.selectedQuests);
    if (Array.isArray(data.completedQuests)) state.completedQuests = new Set(data.completedQuests);
    if (Array.isArray(data.completedObjectives)) state.completedObjectives = new Set(data.completedObjectives);
    if (Array.isArray(data.activeKeySpawns)) state.activeKeySpawns = new Set(data.activeKeySpawns);
  }
  if (Array.isArray(data.trackedKeys)) state.trackedKeys = new Map(data.trackedKeys);
  if (Array.isArray(data.collapsedSidebarQuests)) state.collapsedSidebarQuests = new Set(data.collapsedSidebarQuests);
  if (Array.isArray(data.collapsedSidebarSections)) state.collapsedSidebarSections = new Set(data.collapsedSidebarSections);
  if (Array.isArray(data.packCollapsedGroups)) state.packCollapsedGroups = new Set(data.packCollapsedGroups);
  if (typeof setupCollapsibleSidebarSections === "function") setupCollapsibleSidebarSections();
  applyFilterState(data.filters);
  els.langToggle.textContent = state.lang.toUpperCase();
  els.factionSelect.value = state.faction;
  applyStaticI18n();
  origSavePrefsForBackup(); populateMapSelect();
  await loadMap(data.currentMapKey && state.maps[data.currentMapKey] ? data.currentMapKey : state.currentMapKey);
  if (!silent) showDarkToast(state.lang === "de" ? "✅ Backup erfolgreich geladen!" : "✅ Backup loaded successfully!", true);
}

function ensureLiveSyncSettingsUI() {
  if (!els.saveSettingsBtn || document.getElementById("liveSyncSettingsBox")) return;
  const isDe = state.lang === "de";
  const footer = els.saveSettingsBtn.parentElement;
  const modalCard = footer.parentElement;
  if (modalCard) {
    modalCard.style.maxWidth = "820px";
    modalCard.style.width = "94vw";
    modalCard.style.height = "600px";
    modalCard.style.maxHeight = "90vh";
    modalCard.style.display = "flex";
    modalCard.style.flexDirection = "column";
    footer.style.marginTop = "auto";
  }

  const satBlock = els.satZoomSelect?.closest(".settings-group") || els.satZoomSelect?.parentElement;
  const mapsBlock = els.settingsMapList?.closest(".settings-group") || els.settingsMapList?.parentElement;
  const tabBar = document.createElement("div");
  tabBar.id = "settingsTabBar";
  tabBar.style.cssText = "display:flex;gap:6px;flex-wrap:wrap;margin:10px 0 12px 0;padding-bottom:8px;border-bottom:1px solid var(--border, #231517);";
  tabBar.innerHTML = [
    ["tabMap", isDe ? "🗺️ Karte & Design" : "🗺️ Map & Theme"],
    ["tabSync", isDe ? "🔄 Live-Sync & GPS" : "🔄 Live-Sync & GPS"],
    ["tabMobile", isDe ? "📱 Handy (2. Screen)" : "📱 Phone (2nd Screen)"],
    ["tabSys", isDe ? "💾 System & Updates" : "💾 System & Updates"]
  ].map(([id, lbl], i) => '<button type="button" class="btn-small' + (i === 0 ? ' btn-accent' : '') + '" data-stab="' + id + '" style="flex:1;min-width:130px;padding:7px 10px;font-size:0.82rem;font-weight:700;">' + lbl + '</button>').join("");
  if (satBlock) { satBlock.parentElement.insertBefore(tabBar, satBlock); }

  const paneMap = document.createElement("div");
  paneMap.id = "tabMap";
  paneMap.style.cssText = "display:flex;flex-direction:column;gap:10px;";
  if (satBlock) { satBlock.parentElement.insertBefore(paneMap, satBlock); paneMap.appendChild(satBlock); }

  if (els.satZoomSelect && !document.getElementById("iconSizeSettingRow")) {
    const iconRow = document.createElement("div");
    iconRow.id = "iconSizeSettingRow";
    iconRow.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:12px;padding:8px 10px;background:#0b0e14;border:1px solid #1e293b;border-radius:8px;";
    iconRow.innerHTML =
      '<span style="font-size:0.82rem;color:#e2e8f0;font-weight:600;">' + (isDe ? '🖼️ Größe der Quest-Item-Bilder' : '🖼️ Quest Item Icon Size') + '</span>' +
      '<select id="selItemIconSize" style="background:#0f172a;border:1px solid #334155;color:#f1f5f9;border-radius:6px;padding:5px 10px;font-size:0.8rem;">' +
        '<option value="64">Standard (64 px)</option>' +
        '<option value="auto">' + (isDe ? '64 px + Original im Dossier' : '64 px + Original in Dossier') + '</option>' +
        '<option value="orig">' + (isDe ? 'Überall Originalgröße (1:1)' : 'Original size everywhere (1:1)') + '</option>' +
        '<option value="48">' + (isDe ? 'Kompakt (48 px)' : 'Compact (48 px)') + '</option>' +
      '</select>';
    paneMap.appendChild(iconRow);

    const themeRow = document.createElement("div");
    themeRow.id = "themeSettingRow";
    themeRow.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:8px;padding:8px 10px;background:#0b0e14;border:1px solid #1e293b;border-radius:8px;";
    themeRow.innerHTML =
      '<span style="font-size:0.82rem;color:#e2e8f0;font-weight:600;">' + (isDe ? '🎨 Design &amp; Farbschema' : '🎨 UI Theme &amp; Colors') + '</span>' +
      '<div style="display:flex;align-items:center;gap:8px;">' +
        '<select id="selUiTheme" style="background:#0f172a;border:1px solid #334155;color:#f1f5f9;border-radius:6px;padding:5px 10px;font-size:0.8rem;">' +
          '<option value="blackred">🔴 TarkovNav Rot &amp; Schwarz (Standard)</option>' +
          '<option value="cyber">💠 Cyber Blue</option>' +
          '<option value="tarkov">🏆 Tarkov Gold / Tactical</option>' +
          '<option value="nvg">🟢 BEAR Night-Vision</option>' +
          '<option value="stealth">🟣 Cultist Violet</option>' +
          '<option value="custom">' + (isDe ? '🖌️ Eigene Akzentfarbe...' : '🖌️ Custom Accent Color...') + '</option>' +
        '</select>' +
        '<input type="color" id="inpCustomAccent" value="' + (state.customAccent || "#ef4444") + '" title="' + (isDe ? 'Eigene Akzentfarbe wählen' : 'Pick custom accent color') + '" style="width:32px;height:28px;border:1px solid #334155;border-radius:6px;background:transparent;cursor:pointer;padding:0;" />' +
      '</div>';
    iconRow.insertAdjacentElement("afterend", themeRow);

    const selTh = document.getElementById("selUiTheme");
    const inpCol = document.getElementById("inpCustomAccent");
    if (selTh && inpCol) {
      selTh.value = state.uiTheme;
      inpCol.style.display = state.uiTheme === "custom" ? "" : "none";
      selTh.onchange = () => {
        state.uiTheme = selTh.value;
        inpCol.style.display = state.uiTheme === "custom" ? "" : "none";
        applyUiTheme();
        savePrefs();
      };
      inpCol.oninput = () => {
        state.customAccent = inpCol.value;
        state.uiTheme = "custom";
        selTh.value = "custom";
        applyUiTheme();
        savePrefs();
      };
    }
  }

  // 2. Saubere 2-Spalten-Karten für Live-Sync, GPS & Backup
  const box = document.createElement("div");
  box.id = "liveSyncSettingsBox";
  box.style.cssText = "margin-top:14px;display:grid;grid-template-columns:repeat(auto-fit,minmax(340px,1fr));gap:12px;";
  box.innerHTML =
    // Karte A: Tarkov Live-Sync
    '<div style="background:#0b0e14;border:1px solid #1e293b;border-radius:10px;padding:12px 14px;display:flex;flex-direction:column;gap:7px;">' +
      '<div style="font-weight:700;color:#38bdf8;font-size:0.86rem;padding-bottom:6px;border-bottom:1px solid #1e293b;">' + (isDe ? '🔄 Tarkov Live-Sync &amp; Raid-Automatik' : '🔄 Tarkov Live-Sync &amp; Raid Automation') + '</div>' +
      '<label class="toggle-item"><input type="checkbox" id="chkLiveSyncEnabled"> ' + (isDe ? 'Quests &amp; Marker-Spots automatisch abhaken' : 'Auto-activate &amp; check off quests &amp; spots') + '</label>' +
      '<label class="toggle-item"><input type="checkbox" id="chkLiveSyncAutoMap"> ' + (isDe ? 'Karte bei Raid-Start automatisch wechseln' : 'Auto-switch map on raid start') + '</label>' +
      '<label class="toggle-item"><input type="checkbox" id="chkLiveSyncAutoFaction"> ' + (isDe ? 'Fraktion (PMC / Scav) automatisch umschalten' : 'Auto-switch faction (PMC / Scav)') + '</label>' +
      '<label class="toggle-item"><input type="checkbox" id="chkLiveSyncAutoRaidMode"> ' + (isDe ? '🎯 Raid-Modus bei Raid-Start aktivieren' : '🎯 Enable Raid-Mode on raid start') + '</label>' +
      '<button type="button" id="btnForceLogResync" class="btn-small btn-accent" style="padding:8px 12px;margin-top:auto;">' + (isDe ? '🔄 Quests aus Tarkov-Logs neu abgleichen' : '🔄 Re-Sync Quests from Tarkov Logs') + '</button>' +
    '</div>' +

    // Karte B: Live-GPS & Auto-Backup
    '<div style="display:flex;flex-direction:column;gap:12px;">' +
      '<div style="background:#0b0e14;border:1px solid #1e293b;border-radius:10px;padding:12px 14px;display:flex;flex-direction:column;gap:7px;">' +
        '<div style="font-weight:700;color:#38bdf8;font-size:0.86rem;padding-bottom:6px;border-bottom:1px solid #1e293b;">' + (isDe ? '📍 Live-GPS (Screenshot-Position)' : '📍 Live-GPS (Screenshot Position)') + '</div>' +
        '<label class="toggle-item"><input type="checkbox" id="chkLiveSyncGps"> ' + (isDe ? 'Position per Screenshot-Taste (Druck) zeigen' : 'Show position via PrintScreen key') + '</label>' +
        '<label class="toggle-item"><input type="checkbox" id="chkLiveSyncGpsCenter"> ' + (isDe ? 'Karte automatisch auf GPS-Punkt zentrieren' : 'Auto-center map on new GPS point') + '</label>' +
        '<label class="toggle-item"><input type="checkbox" id="chkLiveSyncGpsZoom"> ' + (isDe ? 'Automatisch auf GPS-Punkt heranzoomen' : 'Auto-zoom in on GPS position') + '</label>' +
        '<label class="toggle-item"><input type="checkbox" id="chkLiveSyncGpsRotate"> ' + (isDe ? '🧭 Navi-Modus: Karte in Blickrichtung drehen' : '🧭 Navi Mode: Rotate map to look direction') + '</label>' +
        '<label class="toggle-item"><input type="checkbox" id="chkLiveSyncDelSs"> ' + (isDe ? 'Screenshot-Datei nach Erkennung löschen' : 'Auto-delete screenshot after detection') + '</label>' +
      '</div>' +
      '<div style="background:#0b0e14;border:1px solid #1e293b;border-radius:10px;padding:12px 14px;display:flex;flex-direction:column;gap:7px;">' +
        '<div style="font-weight:700;color:#38bdf8;font-size:0.86rem;padding-bottom:6px;border-bottom:1px solid #1e293b;">' + (isDe ? '💾 Auto-Backup' : '💾 Auto-Backup') + '</div>' +
        '<label class="toggle-item"><input type="checkbox" id="chkAutoBackupEnabled"> ' + (isDe ? 'Änderungen automatisch in "Backups/" sichern' : 'Auto-save changes in "Backups/" folder') + '</label>' +
        '<label class="toggle-item"><input type="checkbox" id="chkAutoLoadBackupEnabled"> ' + (isDe ? 'Beim Start letztes Backup laden (wenn leer)' : 'Auto-load latest backup on start (if empty)') + '</label>' +
      '</div>' +
    '</div>' +

    // Karte C (volle Breite): Tarkov Logs- & Screenshots-Ordner
    '<div style="grid-column:1 / -1;background:#0b0e14;border:1px solid #1e293b;border-radius:10px;padding:10px 14px;display:flex;flex-direction:column;gap:6px;">' +
      '<div id="liveSyncStatusText" style="font-size:0.78rem;color:#94a3b8;">' + (isDe ? 'Prüfe Tarkov Logs-Ordner...' : 'Checking Tarkov Logs folder...') + '</div>' +
      '<div style="display:flex;gap:6px;">' +
        '<input type="text" id="inpLiveSyncCustomDir" placeholder="' + (isDe ? 'Optional: Eigener Pfad zum Tarkov Logs-Ordner...' : 'Optional: Custom path to Tarkov Logs folder...') + '" style="flex:1;background:#0f172a;border:1px solid #334155;color:#f1f5f9;border-radius:6px;padding:6px 10px;font-size:0.78rem;">' +
        '<button type="button" id="btnSaveLiveSyncDir" class="btn-small" style="background:#1e293b;color:#38bdf8;border:1px solid #334155;padding:0 12px;">' + (isDe ? 'Pfad prüfen' : 'Check Path') + '</button>' +
      '</div>' +
      '<div id="liveScreenshotsStatusText" style="font-size:0.78rem;color:#94a3b8;margin-top:4px;">' + (isDe ? 'Prüfe Tarkov Screenshots-Ordner...' : 'Checking Tarkov Screenshots folder...') + '</div>' +
      '<div style="display:flex;gap:6px;">' +
        '<input type="text" id="inpLiveSyncScreenshotsDir" placeholder="' + (isDe ? 'Optional: Eigener Pfad zum Tarkov Screenshots-Ordner...' : 'Optional: Custom path to Tarkov Screenshots folder...') + '" style="flex:1;background:#0f172a;border:1px solid #334155;color:#f1f5f9;border-radius:6px;padding:6px 10px;font-size:0.78rem;">' +
        '<button type="button" id="btnSaveScreenshotsDir" class="btn-small" style="background:#1e293b;color:#38bdf8;border:1px solid #334155;padding:0 12px;">' + (isDe ? 'Pfad prüfen' : 'Check Path') + '</button>' +
      '</div>' +
    '</div>' +

    // Karte D: Desktop-App & Patch/Wipe-Updater
    '<div style="grid-column:1 / -1;background:#0b0e14;border:1px solid #1e293b;border-radius:10px;padding:10px 14px;display:flex;flex-direction:column;gap:8px;">' +
      '<div style="font-weight:700;color:#38bdf8;font-size:0.86rem;padding-bottom:6px;border-bottom:1px solid #1e293b;">' + (isDe ? '🖥️ Desktop-App &amp; Patch/Wipe-Updates' : '🖥️ Desktop App &amp; Patch/Wipe Updates') + '</div>' +
      '<div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;">' +
        '<button type="button" id="btnOpenDataUpdater" class="btn-small btn-accent" style="padding:8px 16px;font-size:0.86rem;font-weight:700;">' + (isDe ? '🔄 Karten, Quests &amp; Daten aktualisieren' : '🔄 Update Maps, Quests &amp; Data') + '</button>' +
        '<button type="button" id="btnCreateDesktopShortcut" class="btn-small" style="background:var(--card, #111116);color:var(--text, #cbd5e1);border:1px solid var(--border, #231517);padding:8px 14px;">' + (isDe ? '🖥️ Desktop-Verknüpfung erstellen' : '🖥️ Create Desktop Shortcut') + '</button>' +
      '</div>' +
    '</div>' +

    // Karte E: Handy / Tablet als 2. Bildschirm (Opt-in WLAN + Offline-QR-Code)
    '<div style="grid-column:1 / -1;background:#0b0e14;border:1px solid #1e293b;border-radius:10px;padding:12px 14px;display:flex;flex-direction:column;gap:10px;">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;padding-bottom:6px;border-bottom:1px solid #1e293b;gap:8px;">' +
        '<span style="font-weight:700;color:#38bdf8;font-size:0.86rem;">' + (isDe ? '📱 Handy / Tablet als 2. Bildschirm (WLAN-Companion)' : '📱 Phone / Tablet 2nd Screen (Wi-Fi Companion)') + '</span>' +
        '<label class="toggle-item" style="margin:0;font-weight:700;"><input type="checkbox" id="chkLanCompanionEnabled"> ' + (isDe ? 'WLAN-Zugriff aktivieren' : 'Enable Wi-Fi Access') + '</label>' +
      '</div>' +
      '<div id="lanCompanionDetails" style="display:none;gap:14px;align-items:center;flex-wrap:wrap;">' +
        '<div style="background:#ffffff;padding:6px;border-radius:8px;width:118px;height:118px;flex-shrink:0;display:flex;align-items:center;justify-content:center;border:1px solid #334155;">' +
          '<img id="lanQrImg" src="" alt="QR Code" style="width:106px;height:106px;display:block;" />' +
        '</div>' +
        '<div style="flex:1;min-width:220px;display:flex;flex-direction:column;gap:6px;font-size:0.8rem;color:#cbd5e1;">' +
          '<div>' + (isDe ? '1. Kamera auf dem Handy/Tablet auf den QR-Code halten (im selben WLAN):' : '1. Scan this QR code with your phone/tablet camera (on the same Wi-Fi):') + '</div>' +
          '<div><code id="lanCompanionUrlCode" style="color:#4ade80;font-size:0.86rem;background:#0f172a;padding:3px 8px;border-radius:5px;border:1px solid #1e293b;"></code></div>' +
          '<div style="color:#94a3b8;font-size:0.76rem;line-height:1.45;">' + (isDe ? '2. Im Handy-Browser auf <strong>⋮ / Teilen → „Zum Startbildschirm hinzufügen“ → „Verknüpfung erstellen“</strong> tippen (für direkten Start ohne QR-Code) und auf dem Handy auf <strong>„⛶ Vollbild“</strong> tippen, um die Adressleiste auszublenden.' : '2. In your phone browser tap <strong>⋮ / Share → “Add to Home Screen” → “Create shortcut”</strong> (to open anytime without scanning the QR code) and tap <strong>“⛶ Fullscreen”</strong> on your phone to hide the address bar.') + '</div>' +
          '<div style="display:flex;gap:8px;align-items:center;margin-top:2px;flex-wrap:wrap;">' +
            '<span id="lanFirewallStatusBadge" style="font-size:0.78rem;font-weight:700;"></span>' +
            '<button type="button" id="btnAllowLanFirewall" class="btn-small btn-accent" style="display:none;padding:6px 10px;">' + (isDe ? '🛡️ Firewall-Abfrage erneut öffnen' : '🛡️ Retry Firewall Permission') + '</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div id="lanCompanionOffHint" style="font-size:0.82rem;color:#94a3b8;line-height:1.5;">' +
        (isDe ? 'Standardmäßig deaktiviert, damit TarkovNav rein auf deinem PC läuft.<br>Wenn du oben <strong>„WLAN-Zugriff aktivieren“</strong> einschaltest, fragt Windows einmalig nach der <strong>„Windows-Netzwerkbefehlsshell“</strong> (das legt die Firewall-Regel <em>TarkovNav Second-Screen Companion</em> an) – danach kannst du dein Handy oder Tablet per QR-Code verbinden.' : 'Disabled by default so TarkovNav runs strictly on your PC.<br>When you turn on <strong>“Enable Wi-Fi Access”</strong> above, Windows will ask once for <strong>“Windows Network Command Shell”</strong> (this creates the <em>TarkovNav Second-Screen Companion</em> firewall rule) – after that you can connect your phone or tablet via QR code.') +
      '</div>' +
    '</div>';
  footer.parentElement.insertBefore(box, footer);
  if (mapsBlock) paneMap.appendChild(mapsBlock);
  const cards = [...box.children];
  const paneSync = document.createElement("div"); paneSync.id = "tabSync"; paneSync.style.cssText = "display:none;flex-direction:column;gap:10px;";
  const paneMobile = document.createElement("div"); paneMobile.id = "tabMobile"; paneMobile.style.cssText = "display:none;flex-direction:column;gap:10px;";
  const paneSys = document.createElement("div"); paneSys.id = "tabSys"; paneSys.style.cssText = "display:none;flex-direction:column;gap:10px;";
  const syncGrid = document.createElement("div"); syncGrid.style.cssText = "display:grid;grid-template-columns:1fr 1fr;gap:10px;";
  if (cards[0]) syncGrid.appendChild(cards[0]);
  const gpsCard = cards[1]?.children[0];
  const bkpCard = cards[1]?.children[1];
  if (gpsCard) syncGrid.appendChild(gpsCard);
  paneSync.appendChild(syncGrid);
  if (cards[2]) paneSync.appendChild(cards[2]);
  if (cards[4]) paneMobile.appendChild(cards[4]);
  if (cards[3]) paneSys.appendChild(cards[3]);
  if (bkpCard) paneSys.appendChild(bkpCard);
  box.innerHTML = "";
  box.style.display = "block";
  box.append(paneSync, paneMobile, paneSys);

  tabBar.querySelectorAll("button[data-stab]").forEach(btn => {
    btn.onclick = () => {
      const target = btn.dataset.stab;
      tabBar.querySelectorAll("button[data-stab]").forEach(b => b.classList.toggle("btn-accent", b === btn));
      ["tabMap", "tabSync", "tabMobile", "tabSys"].forEach(pid => {
        const el = document.getElementById(pid);
        if (el) el.style.display = (pid === target) ? "flex" : "none";
      });
    };
  });

  const chkLan = document.getElementById("chkLanCompanionEnabled");
  const lanDet = document.getElementById("lanCompanionDetails");
  const lanOff = document.getElementById("lanCompanionOffHint");
  const lanUrlCode = document.getElementById("lanCompanionUrlCode");
  const lanQrImg = document.getElementById("lanQrImg");

  const refreshLanCard = (info) => {
    const en = Boolean(info?.enabled);
    const fwOk = Boolean(info?.firewallOk);
    liveSyncState.lanCompanionEnabled = en;
    localStorage.setItem("tq_lan_companion", String(en));
    if (chkLan) chkLan.checked = en;
    if (lanDet) lanDet.style.display = en ? "flex" : "none";
    if (lanOff) lanOff.style.display = en ? "none" : "block";
    if (lanUrlCode && info?.lanUrl) lanUrlCode.textContent = info.lanUrl;
    const fwBadge = document.getElementById("lanFirewallStatusBadge");
    const fwBtn = document.getElementById("btnAllowLanFirewall");
    if (fwBadge) {
      fwBadge.style.color = fwOk ? "#4ade80" : "#fbbf24";
      fwBadge.textContent = fwOk
        ? (isDe ? "🛡️ Windows-Firewall: Freigegeben" : "🛡️ Windows Firewall: Allowed")
        : (isDe ? "⚠️ Windows-Firewall: Noch nicht freigegeben" : "⚠️ Windows Firewall: Not allowed yet");
    }
    if (fwBtn) fwBtn.style.display = (en && !fwOk) ? "inline-block" : "none";
    if (lanQrImg && en && !lanQrImg.dataset.loaded) {
      lanQrImg.src = "/api/qr-svg?t=" + Date.now();
      lanQrImg.dataset.loaded = "1";
    }
  };

  fetch("/api/lan-info", { cache: "no-store" }).then(r => r.json()).then(refreshLanCard).catch(() => {});

  if (chkLan) {
    chkLan.onchange = async () => {
      const want = chkLan.checked;
      const r = await fetch("/api/lan-toggle", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ enabled: want }) });
      const info = await r.json();
      if (lanQrImg) delete lanQrImg.dataset.loaded;
      refreshLanCard(info);
      triggerServerAutoBackup();
      showDarkToast(want
        ? (isDe ? "📱 WLAN-Companion aktiviert! Scanne jetzt den QR-Code mit dem Handy." : "📱 Wi-Fi Companion enabled! Scan the QR code with your phone.")
        : (isDe ? "🔒 WLAN-Companion deaktiviert (nur noch lokal)." : "🔒 Wi-Fi Companion disabled (local only)."), true);
    };
  }

  const btnFw = document.getElementById("btnAllowLanFirewall");
  if (btnFw) {
    btnFw.onclick = async () => {
      const r = await fetch("/api/lan-firewall", { method: "POST" });
      const res = await r.json();
      showDarkToast(res?.ok
        ? (isDe ? "🛡️ Firewall-Regel 'TarkovNav Second-Screen Companion' ist aktiv!" : "🛡️ Firewall rule 'TarkovNav Second-Screen Companion' is active!")
        : (isDe ? "⚠️ Bitte einmal als Administrator ausführen oder Windows-Popup bestätigen." : "⚠️ Please run as Administrator once or accept the Windows prompt."), Boolean(res?.ok));
    };
  }

  const openInAppUpdatePicker = (defaultMode = "1") => {
    let ov = document.getElementById("tnUpdatePickerModal");
    if (ov) ov.remove();
    ov = document.createElement("div");
    ov.id = "tnUpdatePickerModal";
    ov.style.cssText = "position:fixed;inset:0;z-index:99998;background:rgba(4,4,7,0.86);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;";
    ov.innerHTML =
      '<div style="width:740px;max-width:95vw;background:var(--panel, #0b0b0e);border:1px solid var(--border, #231517);border-top:2px solid var(--accent, #c82828);border-radius:14px;padding:22px 24px;color:var(--text, #cbd5e1);box-shadow:0 24px 60px rgba(0,0,0,0.92);display:flex;flex-direction:column;gap:14px;">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;padding-bottom:8px;border-bottom:1px solid var(--border, #231517);">' +
          '<strong style="font-size:1.05rem;color:var(--text, #cbd5e1);">' + (isDe ? '🔄 TarkovNav Daten- &amp; Karten-Updater' : '🔄 TarkovNav Data &amp; Map Updater') + '</strong>' +
          '<button type="button" id="tnUpdCloseX" class="btn-small">✕</button>' +
        '</div>' +

        '<div id="tnUpdFormBody" style="display:flex;flex-direction:column;gap:12px;">' +
          '<div>' +
            '<label style="display:block;font-size:0.8rem;font-weight:700;margin-bottom:5px;">' + (isDe ? 'Update-Modus wählen' : 'Select Update Mode') + '</label>' +
            '<select id="tnUpdModeSel" style="width:100%;background:var(--card, #111116);color:var(--text, #cbd5e1);border:1px solid var(--border, #231517);border-radius:8px;padding:8px 10px;">' +
              '<option value="1"' + (defaultMode === "1" ? ' selected' : '') + '>' + (isDe ? '⚡ Schnelles Quest-, Bilder- &amp; Gunsmith-Update' : '⚡ Quick Quest, Image &amp; Gunsmith Update') + '</option>' +
              '<option value="2"' + (defaultMode === "2" ? ' selected' : '') + '>' + (isDe ? '🗺️ Komplettes Patch / Wipe-Update (inkl. Satellitenkarten)' : '🗺️ Full Patch / Wipe Update (incl. Satellite Maps)') + '</option>' +
              '<option value="3">' + (isDe ? '🔧 Nur Master-JSON lokal neu bauen (ohne Downloads)' : '🔧 Rebuild Master JSON locally only (no downloads)') + '</option>' +
            '</select>' +
          '</div>' +

          '<div id="tnUpdSatRow" style="display:' + (defaultMode === "2" ? 'flex' : 'none') + ';flex-direction:column;gap:6px;">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;">' +
              '<label style="font-size:0.8rem;font-weight:700;">' + (isDe ? 'Satellitenkarten-Auflösung(en) frei kombinieren:' : 'Combine Satellite Map Resolution(s):') + '</label>' +
              '<button type="button" id="tnUpdAllSatBtn" class="btn-link" style="font-size:0.74rem;">' + (isDe ? 'Alle wählen' : 'Select all') + '</button>' +
            '</div>' +
            '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;background:var(--card, #111116);border:1px solid var(--border, #231517);border-radius:8px;padding:10px;">' +
              '<label class="toggle-item"><input type="checkbox" class="tn-sat-chk" value="1"> Zoom 3 (~30 Sek.)</label>' +
              '<label class="toggle-item"><input type="checkbox" class="tn-sat-chk" value="2" checked> Zoom 4 – HD (~1-2 Min.)</label>' +
              '<label class="toggle-item"><input type="checkbox" class="tn-sat-chk" value="3"> Zoom 5 – Ultra-HD</label>' +
              '<label class="toggle-item"><input type="checkbox" class="tn-sat-chk" value="4" id="tnSatChk6"> Zoom 6 – Max</label>' +
            '</div>' +
            '<div id="tnUpdZoom6Warn" style="display:none;font-size:0.75rem;color:#fbbf24;line-height:1.35;">' +
              (isDe ? '⚠️ Hinweis: Zoom 6 besteht aus über 30.000 einzelnen Kacheln und dauert wegen der Server-Drosselung mehrere Stunden (einmalig).' : '⚠️ Note: Zoom 6 consists of 30,000+ individual tiles and takes several hours due to server rate-limiting (one-time).') +
            '</div>' +
          '</div>' +

          '<div style="display:flex;justify-content:flex-end;gap:8px;margin-top:4px;padding-top:10px;border-top:1px solid var(--border, #231517);">' +
            '<button type="button" id="tnUpdCancelBtn" class="btn-small">' + (isDe ? 'Abbrechen' : 'Cancel') + '</button>' +
            '<button type="button" id="tnUpdStartBtn" class="btn-small btn-accent">' + (isDe ? '▶ Update starten' : '▶ Start Update') + '</button>' +
          '</div>' +
        '</div>' +

        '<div id="tnUpdProgBody" style="display:none;flex-direction:column;gap:12px;">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;">' +
            '<div id="tnUpdStatusLine" style="font-size:0.92rem;font-weight:700;color:var(--text, #cbd5e1);">' + (isDe ? 'Starte Updater...' : 'Starting updater...') + '</div>' +
            '<span id="tnUpdPctBadge" style="font-size:0.84rem;font-weight:800;color:var(--accent, #c82828);background:var(--card, #111116);border:1px solid var(--border, #231517);padding:3px 9px;border-radius:99px;">5 %</span>' +
          '</div>' +
          '<div style="width:100%;height:12px;background:var(--bg, #060608);border-radius:99px;overflow:hidden;border:1px solid var(--border, #231517);">' +
            '<div id="tnUpdBarFill" style="width:5%;height:100%;background:var(--accent, #c82828);transition:width 0.35s ease;border-radius:99px;"></div>' +
          '</div>' +
          '<div id="tnUpdDetailSub" style="font-size:0.78rem;color:#94a3b8;min-height:18px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;"></div>' +
          '<div style="display:flex;justify-content:space-between;align-items:center;padding-top:4px;">' +
            '<button type="button" id="tnUpdToggleLogBtn" style="background:none;border:none;color:#64748b;font-size:0.74rem;cursor:pointer;padding:0;">' + (isDe ? '▸ Technische Details anzeigen' : '▸ Show technical details') + '</button>' +
            '<button type="button" id="tnUpdDoneReloadBtn" class="btn-small btn-accent" style="display:none;padding:8px 16px;font-weight:700;">' + (isDe ? '✓ Fertig – Karte aktualisieren' : '✓ Done – Reload Map') + '</button>' +
          '</div>' +
          '<pre id="tnUpdLogPre" style="display:none;margin:0;height:280px;overflow-y:auto;background:var(--bg, #060608);border:1px solid var(--border, #231517);border-radius:8px;padding:10px 12px;font-family:Consolas,monospace;font-size:0.76rem;line-height:1.45;color:var(--text, #e2e8f0);white-space:pre-wrap;"></pre>' +
        '</div>' +
      '</div>';
    document.body.appendChild(ov);

    const modeSel = document.getElementById("tnUpdModeSel");
    const satRow = document.getElementById("tnUpdSatRow");
    const chk6 = document.getElementById("tnSatChk6");
    const warn6 = document.getElementById("tnUpdZoom6Warn");
    modeSel.onchange = () => { satRow.style.display = modeSel.value === "2" ? "flex" : "none"; };
    chk6.onchange = () => { warn6.style.display = chk6.checked ? "block" : "none"; };
    document.getElementById("tnUpdAllSatBtn").onclick = () => {
      const chks = [...ov.querySelectorAll(".tn-sat-chk")];
      const allOn = chks.every(c => c.checked);
      chks.forEach(c => { c.checked = !allOn; });
      warn6.style.display = chk6.checked ? "block" : "none";
    };

    let pollTimer = null;
    const closeOv = () => { clearInterval(pollTimer); ov.remove(); };
    document.getElementById("tnUpdCloseX").onclick = closeOv;
    document.getElementById("tnUpdCancelBtn").onclick = closeOv;

    document.getElementById("tnUpdStartBtn").onclick = async () => {
      const m = modeSel.value;
      const picked = [...ov.querySelectorAll(".tn-sat-chk:checked")].map(c => c.value);
      const satChoice = picked.length ? picked.join(",") : "2";

      document.getElementById("tnUpdFormBody").style.display = "none";
      document.getElementById("tnUpdProgBody").style.display = "flex";
      els.settingsModal.classList.add("hidden");

      await fetch("/api/update/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: m, satChoice, lang: state.lang })
      });

      const logPre = document.getElementById("tnUpdLogPre");
      const barFill = document.getElementById("tnUpdBarFill");
      const pctBadge = document.getElementById("tnUpdPctBadge");
      const stLine = document.getElementById("tnUpdStatusLine");
      const detSub = document.getElementById("tnUpdDetailSub");
      const doneBtn = document.getElementById("tnUpdDoneReloadBtn");
      const togLog = document.getElementById("tnUpdToggleLogBtn");
      if (togLog && logPre) {
        togLog.onclick = () => {
          const open = logPre.style.display === "block";
          logPre.style.display = open ? "none" : "block";
          togLog.textContent = open
            ? (isDe ? "▸ Technische Details anzeigen" : "▸ Show technical details")
            : (isDe ? "▾ Technische Details ausblenden" : "▾ Hide technical details");
        };
      }

      pollTimer = setInterval(async () => {
        try {
          const sr = await fetch("/api/update/status", { cache: "no-store" });
          const st = await sr.json();
          if (st.status) stLine.textContent = st.status;
          if (st.detail !== undefined) detSub.textContent = st.detail;
          if (st.pct) {
            barFill.style.width = st.pct + "%";
            pctBadge.textContent = st.pct + " %";
          }
          if (Array.isArray(st.lines)) {
            const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
            const cleanLines = st.lines
              .filter(ln => !ln.startsWith("---") && !ln.startsWith("===") && !ln.startsWith("Thanks to") && !ln.startsWith("Special thanks") && !ln.startsWith("Data Sources"))
              .map(ln => ln.replace(/^\[OK\]\s*/i, "✓ ").replace(/^\[!\]\s*/i, "⚠ "));
            const wasAtBottom = (logPre.scrollHeight - logPre.scrollTop - logPre.clientHeight) < 32;
            logPre.innerHTML = cleanLines.map(ln =>
              '<div style="padding:2px 0;border-bottom:1px solid rgba(255,255,255,0.04);color:var(--text, #cbd5e1);">' + esc(ln) + '</div>'
            ).join("");
            if (wasAtBottom) logPre.scrollTop = logPre.scrollHeight;
          }
          if (st.done && !st.running) {
            clearInterval(pollTimer);
            stLine.textContent = isDe ? "✅ Update erfolgreich abgeschlossen!" : "✅ Update completed successfully!";
            detSub.textContent = "";
            barFill.style.width = "100%";
            pctBadge.textContent = "100 %";
            doneBtn.style.display = "inline-block";
            doneBtn.onclick = async () => {
              closeOv();
              _cachedAvailZooms = null;
              state.maps = await (await fetch(getMasterDataUrl())).json();
              populateMapSelect();
              await loadMap(state.currentMapKey, true);
            };
          }
        } catch (e) {}
      }, 450);
    };
  };

  const btnSc = document.getElementById("btnCreateDesktopShortcut");
  if (btnSc) btnSc.onclick = async () => {
    const r = await fetch("/api/create-shortcut", { method: "POST" });
    const res = await r.json();
    showDarkToast(res?.ok
      ? (isDe ? "✅ Desktop-Verknüpfung 'TarkovNav' wurde erstellt!" : "✅ Desktop shortcut 'TarkovNav' created!")
      : (isDe ? "⚠️ Desktop-Verknüpfung konnte nicht erstellt werden." : "⚠️ Could not create desktop shortcut."), Boolean(res?.ok));
  };

  const btnUpd = document.getElementById("btnOpenDataUpdater");
  if (btnUpd) btnUpd.onclick = () => openInAppUpdatePicker("1");
  const chkEn = document.getElementById("chkLiveSyncEnabled"), chkMap = document.getElementById("chkLiveSyncAutoMap");
  const chkFac = document.getElementById("chkLiveSyncAutoFaction"), chkRaid = document.getElementById("chkLiveSyncAutoRaidMode");
  const chkGps = document.getElementById("chkLiveSyncGps"), chkGpsCen = document.getElementById("chkLiveSyncGpsCenter");
  const chkGpsZoom = document.getElementById("chkLiveSyncGpsZoom"), chkGpsRot = document.getElementById("chkLiveSyncGpsRotate");
  const chkDelSs = document.getElementById("chkLiveSyncDelSs"), chkAutoB = document.getElementById("chkAutoBackupEnabled");
  const chkAutoL = document.getElementById("chkAutoLoadBackupEnabled"), inpDir = document.getElementById("inpLiveSyncCustomDir");

  chkEn.checked = liveSyncState.enabled; chkMap.checked = liveSyncState.autoMap; chkFac.checked = liveSyncState.autoFaction;
  chkRaid.checked = liveSyncState.autoRaidMode; chkGps.checked = liveSyncState.gpsEnabled;
  chkGpsCen.checked = liveSyncState.gpsAutoCenter; if (chkGpsZoom) chkGpsZoom.checked = liveSyncState.gpsAutoZoom;
  if (chkGpsRot) chkGpsRot.checked = liveSyncState.gpsAutoRotate;
  chkDelSs.checked = liveSyncState.deleteScreenshots;
  chkAutoB.checked = liveSyncState.autoBackup; chkAutoL.checked = liveSyncState.autoLoadBackup;

  chkEn.onchange = () => { liveSyncState.enabled = chkEn.checked; localStorage.setItem("tq_sync_enabled", String(chkEn.checked)); triggerServerAutoBackup(); if (chkEn.checked) pollTarkovLiveSync(true); };
  chkMap.onchange = () => { liveSyncState.autoMap = chkMap.checked; localStorage.setItem("tq_sync_automap", String(chkMap.checked)); triggerServerAutoBackup(); };
  chkFac.onchange = () => { liveSyncState.autoFaction = chkFac.checked; localStorage.setItem("tq_sync_autofaction", String(chkFac.checked)); triggerServerAutoBackup(); };
  chkRaid.onchange = () => { liveSyncState.autoRaidMode = chkRaid.checked; localStorage.setItem("tq_sync_autoraidmode", String(chkRaid.checked)); triggerServerAutoBackup(); };
  chkGps.onchange = () => { liveSyncState.gpsEnabled = chkGps.checked; localStorage.setItem("tq_sync_gps", String(chkGps.checked)); triggerServerAutoBackup(); if (!chkGps.checked) { liveSyncState.currentGps = null; renderMarkers(); } };
  chkGpsCen.onchange = () => { liveSyncState.gpsAutoCenter = chkGpsCen.checked; localStorage.setItem("tq_sync_gps_center", String(chkGpsCen.checked)); triggerServerAutoBackup(); };
  if (chkGpsZoom) chkGpsZoom.onchange = () => { liveSyncState.gpsAutoZoom = chkGpsZoom.checked; localStorage.setItem("tq_sync_gps_zoom", String(chkGpsZoom.checked)); triggerServerAutoBackup(); };
  if (chkGpsRot) chkGpsRot.onchange = () => { liveSyncState.gpsAutoRotate = chkGpsRot.checked; localStorage.setItem("tq_sync_gps_rotate", String(chkGpsRot.checked)); triggerServerAutoBackup(); };
  chkDelSs.onchange = () => { liveSyncState.deleteScreenshots = chkDelSs.checked; localStorage.setItem("tq_sync_del_ss", String(chkDelSs.checked)); triggerServerAutoBackup(); };
  chkAutoB.onchange = () => { liveSyncState.autoBackup = chkAutoB.checked; localStorage.setItem("tq_sync_autobackup", String(chkAutoB.checked)); if (chkAutoB.checked) triggerServerAutoBackup(); };
  chkAutoL.onchange = () => { liveSyncState.autoLoadBackup = chkAutoL.checked; localStorage.setItem("tq_sync_autoload_backup", String(chkAutoL.checked)); triggerServerAutoBackup(); };
  const selIcon = document.getElementById("selItemIconSize");
  if (selIcon) {
    selIcon.value = state.itemIconSize;
    selIcon.onchange = () => {
      state.itemIconSize = selIcon.value;
      savePrefs();
      renderMarkers();
    };
  }
  document.getElementById("btnSaveLiveSyncDir").onclick = async () => {
    const ssInp = document.getElementById("inpLiveSyncScreenshotsDir");
    try {
      const r = await fetch("/api/live-sync-config", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ logsDir: inpDir.value.trim(), screenshotsDir: ssInp ? ssInp.value.trim() : "" }) });
      const res = await r.json();
      updateLiveSyncStatusLabel(res.found, res.logsDir, res.screenshotsDir);
      if (res.found) pollTarkovLiveSync(true);
    } catch (e) {}
  };
  document.getElementById("btnSaveScreenshotsDir").onclick = async () => {
    const ssInp = document.getElementById("inpLiveSyncScreenshotsDir");
    try {
      const r = await fetch("/api/live-sync-config", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ logsDir: inpDir.value.trim(), screenshotsDir: ssInp ? ssInp.value.trim() : "" }) });
      const res = await r.json();
      updateLiveSyncStatusLabel(res.found, res.logsDir, res.screenshotsDir);
      if (res.found) pollTarkovLiveSync(true);
    } catch (e) {}
  };
  document.getElementById("btnForceLogResync").onclick = async () => {
    const de = state.lang === "de";
    try {
      const qs = "?map=" + encodeURIComponent(state.currentMapKey || "") + "&delss=0";
      const r = await fetch("/api/live-sync" + qs, { cache: "no-store" });
      if (!r.ok) return;
      const data = await r.json();
      if (!data.found) {
		showDarkToast(de ? "⚠️ Tarkov Logs-Ordner wurde nicht gefunden." : "⚠️ Tarkov Logs folder not found.", false);
		return;
	  }
      const taskNameLookup = new Map();
      for (const mObj of Object.values(state.maps || {})) {
        for (const o of mObj?.questObjectives || []) {
          if (o.taskId && !taskNameLookup.has(o.taskId)) {
            const dn = (o.taskName_de || "").trim();
            const en = (o.taskName_en || "").trim();
            const lbl = de
              ? (dn && en && dn.toLowerCase() !== en.toLowerCase() ? dn + " (" + en + ")" : (dn || en || o.taskId))
              : (en || dn || o.taskId);
            taskNameLookup.set(o.taskId, lbl);
          }
        }
      }
      const allLogTasks = new Set([...(data.started || []), ...(data.completed || [])]);
      const implicitlyDone = new Set(data.completed || []);
      let addedPrereq = true;
      while (addedPrereq) {
        addedPrereq = false;
        for (const mObj of Object.values(state.maps || {})) {
          for (const o of mObj?.questObjectives || []) {
            if (o.taskId && (allLogTasks.has(o.taskId) || implicitlyDone.has(o.taskId))) {
              for (const pr of o.prerequisites || []) {
                if (pr.taskId && !implicitlyDone.has(pr.taskId)) {
                  implicitlyDone.add(pr.taskId);
                  addedPrereq = true;
                }
              }
            }
          }
        }
      }

      const reactivatedNames = [];
      for (const qid of data.started || []) {
        if (implicitlyDone.has(qid)) continue;
        if (!taskNameLookup.has(qid)) continue;
        const wasDone = state.completedQuests.has(qid) || areAllTaskObjsDone(qid);
        state.completedQuests.delete(qid);
        state.selectedQuests.add(qid);
        if (wasDone) {
          for (const uid of getAllTaskUidsAcrossMaps(qid)) state.completedObjectives.delete(uid);
          for (const [mKey, mObj] of Object.entries(state.maps)) {
            for (const o of mObj?.questObjectives || []) {
              if (o.taskId === qid) state.completedObjectives.delete(getStableObjKey(mKey, o));
            }
          }
          reactivatedNames.push(taskNameLookup.get(qid) || qid);
        }
      }
      await pollTarkovLiveSync(true);
      savePrefs(); renderQuestList(); renderPacklist(); renderMarkers();
      if (reactivatedNames.length > 0) {
  showDarkToast(de
    ? ("✅ Log-Abgleich abgeschlossen! (" + reactivatedNames.length + " Quest(s) reaktiviert):\n• " + reactivatedNames.join("\n• "))
    : ("✅ Log re-sync complete! (" + reactivatedNames.length + " quest(s) reactivated):\n• " + reactivatedNames.join("\n• ")), true);
} else {
  showDarkToast(de
    ? "✅ Log-Abgleich abgeschlossen! Alle laufenden Quests sind bereits aktiv."
    : "✅ Log re-sync complete! All active quests are already enabled.", true);
}
    } catch (e) {}
  };
}

function updateLiveSyncStatusLabel(found, dirPath, ssPath = liveSyncState.screenshotsDir) {
  const el = document.getElementById("liveSyncStatusText");
  const isDe = state.lang === "de";
  if (el) {
    el.style.color = (found && dirPath) ? "#4ade80" : "#fbbf24";
    el.textContent = (found && dirPath)
      ? ((isDe ? "✅ Logs-Ordner erkannt: " : "✅ Logs folder detected: ") + dirPath)
      : (isDe ? "⚠️ Tarkov Logs-Ordner nicht automatisch gefunden." : "⚠️ Tarkov Logs folder not found automatically.");
  }
  const ssEl = document.getElementById("liveScreenshotsStatusText");
  if (ssEl) {
    ssEl.style.color = ssPath ? "#4ade80" : "#fbbf24";
    ssEl.textContent = ssPath
      ? ((isDe ? "✅ Screenshots-Ordner erkannt: " : "✅ Screenshots folder detected: ") + ssPath)
      : (isDe ? "⚠️ Tarkov Screenshots-Ordner nicht gefunden (Live-GPS braucht diesen Ordner)." : "⚠️ Tarkov Screenshots folder not found (Live-GPS requires this folder).");
  }
}

function centerOnGpsPoint(gps, forceZoom = false) {
  if (!gps) return;
  const uSat = isSatActive(state.maps[state.currentMapKey]);
  const gPx = uSat && gps.sat_px !== null ? gps.sat_px : gps.px;
  const gPy = uSat && gps.sat_py !== null ? gps.sat_py : gps.py;
  const gAng = uSat && gps.angleSat !== null ? gps.angleSat : (gps.angleAbs || 0);
  if (gPx === null || gPy === null || isNaN(gPx) || isNaN(gPy)) return;
  if (liveSyncState.gpsAutoRotate) {
    state.rotation = (((-gAng) % 360) + 360) % 360;
  }
  const vb = (state.activeViewBox || "0 0 1000 1000").trim().split(/[\s,]+/).map(Number);
  const stageW = els.mapStage.clientWidth || (window.innerWidth - 390), stageH = els.mapStage.clientHeight || window.innerHeight;
  if (forceZoom || liveSyncState.gpsAutoZoom) {
    state.zoom = Math.max(state.zoom, 2.8);
  }
  const mx = ((gPx - (vb.at(0) || 0)) / (vb.at(2) || 1000)) * state.mapWidth * state.zoom;
  const my = ((gPy - (vb.at(1) || 0)) / (vb.at(3) || 1000)) * state.mapHeight * state.zoom;
  const stagePt = mapToStage(mx, my);
  state.panX += (stageW * 0.5 - stagePt.x);
  state.panY += (stageH * 0.5 - stagePt.y);
  applyTransform();
}

function updateRaidStatusPill() {
  let pill = document.getElementById("liveRaidStatusPill");
  if (!pill && els.mapStage) {
    pill = document.createElement("div");
    pill.id = "liveRaidStatusPill";
    pill.style.cssText = "position:absolute;bottom:16px;left:50%;transform:translateX(-50%);z-index:1005;background:rgba(15,23,42,0.92);border:1px solid #334155;color:#e2e8f0;padding:4px 12px;border-radius:999px;font-size:0.78rem;font-weight:700;display:flex;align-items:center;gap:8px;pointer-events:none;box-shadow:0 4px 12px rgba(0,0,0,0.45);";
    els.mapStage.appendChild(pill);
  }
  if (!pill) return;
  const isDe = state.lang === "de";
  if (!liveSyncState.found) {
    pill.style.pointerEvents = "auto";
    pill.style.cursor = "pointer";
    pill.style.borderColor = "#f59e0b";
    pill.style.color = "#fbbf24";
    pill.textContent = isDe ? "⚠️ Tarkov Logs nicht gefunden (hier klicken für Pfad)" : "⚠️ Tarkov Logs not found (click to set path)";
    pill.onclick = () => { if (typeof openSettingsModal === "function") openSettingsModal(); };
    return;
  }
  pill.style.pointerEvents = "none";
  pill.style.cursor = "default";
  pill.style.color = "#e2e8f0";
  const pParts = [liveSyncState.playerName, liveSyncState.playerLevel ? ("Lvl " + liveSyncState.playerLevel) : ""].filter(Boolean);
  const lvlTxt = pParts.length ? (" • " + pParts.join(" ")) : "";
  if (liveSyncState.inRaid && liveSyncState.raidStartTs) {
    const startMs = Date.parse(liveSyncState.raidStartTs.replace(" ", "T"));
    const sec = Math.max(0, Math.floor((Date.now() - startMs) / 1000));
    const mm = String(Math.floor(sec / 60)).padStart(2, "0"), ss = String(sec % 60).padStart(2, "0");
    const mName = tField(state.maps[liveSyncState.lastMap], "name") || liveSyncState.lastMap || "Raid";
    const w = liveSyncState.weather || {};
    const wIcon = /rain|storm/i.test(w.rain) ? "🌧️" : (/fog/i.test(w.fog) ? "🌫️" : (/cloud|overcast/i.test(w.cloud) ? "☁️" : "☀️"));
    const tIcon = w.timeVariant === "PAST" ? "🌙" : "🕒";
    pill.style.borderColor = "#22c55e";
    const sideBadge = liveSyncState.lastFaction ? (" (" + liveSyncState.lastFaction.toUpperCase() + ")") : "";
    pill.textContent = (isDe ? "🟢 Im Raid: " : "🟢 In Raid: ") + mName + sideBadge + " • " + mm + ":" + ss + " | " + wIcon + " " + tIcon + lvlTxt;
  } else {
    pill.style.borderColor = "#334155";
    pill.textContent = (isDe ? "⚪ Im Menü" : "⚪ In Menu") + lvlTxt;
  }
}

async function tryAutoLoadLatestBackup() {
  if (!liveSyncState.autoLoadBackup) return;
  if (state.selectedQuests.size > 0 || state.completedQuests.size > 0 || state.completedObjectives.size > 0) return;
  try {
    const r = await fetch("/api/backup/latest", { cache: "no-store" });
    const res = r.ok ? await r.json() : null;
    if (res?.found && res.data) await applyBackupObject(res.data, true);
  } catch (e) {}
}

let _lastMobileStateTs = "";
async function pollTarkovLiveSync(forceApply = false) {
  try {
    if (liveSyncState.lanCompanionEnabled && !autoBackupTimer) {
      try {
        const sr = await fetch("/api/backup/latest", { cache: "no-store" });
        if (sr.ok) {
          const sj = await sr.json();
          const d = sj?.data;
          if (d && d._updatedBy === "mobile" && d.exportedAt && d.exportedAt !== _lastMobileStateTs) {
            _lastMobileStateTs = d.exportedAt;
            await applyBackupObject(d, true);
          }
        }
      } catch (e) {}
    }
    const qs = "?map=" + encodeURIComponent(state.currentMapKey || "") + "&delss=" + (liveSyncState.deleteScreenshots ? "1" : "0");
    const resp = await fetch("/api/live-sync" + qs, { cache: "no-store" });
    if (!resp.ok) return;
    const data = await resp.json();
    const nowInRaid = Boolean(data.inRaid);
    Object.assign(liveSyncState, {
      found: Boolean(data.found), logsDir: data.logsDir || "", screenshotsDir: data.screenshotsDir || "", inRaid: nowInRaid,
      raidStartTs: data.raidStartTs || "", lastMap: data.lastMap || "", lastFaction: data.lastFaction || "",
      weather: data.weather || {}, playerName: data.playerName || liveSyncState.playerName,
      playerLevel: data.playerLevel || liveSyncState.playerLevel
    });
    updateLiveSyncStatusLabel(liveSyncState.found, liveSyncState.logsDir, liveSyncState.screenshotsDir);
    updateRaidStatusPill();
    if (!data.found) return;

    if (liveSyncState.enabled && data.gameMode && (data.gameMode === "pve" || data.gameMode === "pvp") && state.gameMode !== data.gameMode) {
      const hasCurrentModeProgress = state.selectedQuests.size > 0 || state.completedQuests.size > 0 || state.completedObjectives.size > 0;
      if (!hasCurrentModeProgress) {
        savePrefs();
        state.gameMode = data.gameMode;
        localStorage.setItem("tq_game_mode", state.gameMode);
        if (els.gameModeToggle) els.gameModeToggle.textContent = state.gameMode.toUpperCase();
        loadQuestProgressForMode(state.gameMode);
        try {
          state.maps = await (await fetch(getMasterDataUrl())).json();
          populateMapSelect();
          await loadMap(state.currentMapKey, true);
        } catch (e) {}
      }
    }

    if (liveSyncState.autoRaidMode && liveSyncState.lastAppliedInRaid !== nowInRaid) {
      liveSyncState.lastAppliedInRaid = nowInRaid;
      if (nowInRaid) {
        if (els.sidebar) els.sidebar.classList.add("collapsed");
        if (els.exitRaidModeBtn) els.exitRaidModeBtn.classList.remove("hidden");
        if (els.packlistHud) { els.packlistHud.classList.add("collapsed"); if (els.packlistToggleIcon) els.packlistToggleIcon.textContent = "◀"; }
        if (els.detailCard) els.detailCard.classList.add("hidden");
        setTimeout(resetView, 220);
      } else {
        if (els.sidebar) els.sidebar.classList.remove("collapsed");
        if (els.exitRaidModeBtn) els.exitRaidModeBtn.classList.add("hidden");
        if (els.packlistHud) { els.packlistHud.classList.remove("collapsed"); if (els.packlistToggleIcon) els.packlistToggleIcon.textContent = "▼"; }
        setTimeout(resetView, 220);
      }
    }

    let changed = false;
    if (liveSyncState.enabled && (data.gameMode || "pve") === state.gameMode) {
      for (const qid of data.completed || []) {
        if (!state.completedQuests.has(qid)) {
          state.completedQuests.add(qid); state.selectedQuests.delete(qid);
          for (const uid of getAllTaskUidsAcrossMaps(qid)) state.completedObjectives.add(uid);
          changed = true;
        }
      }
      for (const qid of data.started || []) {
        if (!state.completedQuests.has(qid) && !state.selectedQuests.has(qid)) {
          state.selectedQuests.add(qid); changed = true;
        }
      }

      // Vorgaenger-Ketten auch fuer bereits aktive/erledigte Quests schliessen (z.B. BTR-Quests wie Sensory Analysis Part 2)
      const prereqLookup = new Map();
      for (const mObj of Object.values(state.maps || {})) {
        for (const o of mObj?.questObjectives || []) {
          if (o.taskId && Array.isArray(o.prerequisites) && o.prerequisites.length) {
            prereqLookup.set(o.taskId, o.prerequisites.map(p => p.taskId).filter(Boolean));
          }
        }
      }
      const knownChain = new Set([...state.selectedQuests, ...state.completedQuests]);
      let chainStep = true;
      while (chainStep) {
        chainStep = false;
        for (const tid of [...knownChain]) {
          for (const reqId of prereqLookup.get(tid) || []) {
            if (!state.completedQuests.has(reqId)) {
              state.completedQuests.add(reqId);
              state.selectedQuests.delete(reqId);
              knownChain.add(reqId);
              changed = true;
              chainStep = true;
            }
          }
        }
      }
      const ZONE_ALIASES = {
        "qshore_reference_tower": "zone_cursed",
        "place_signal_01_1": "place_signal_jammer_1",
        "place_signal_01_2": "place_signal_jammer_2",
        "place_signal_01_3": "place_signal_jammer_3",
        "q_signal_01_1": "place_signal_jammer_1",
        "q_signal_01_2": "place_signal_jammer_2",
        "q_signal_01_3": "place_signal_jammer_3"
      };
      const zoneSet = new Set(data.completedZones || []);
      for (const [rawZ, mappedZ] of Object.entries(ZONE_ALIASES)) {
        if (zoneSet.has(rawZ)) zoneSet.add(mappedZ);
      }
      if (zoneSet.size > 0) {
        for (const [mKey, mObj] of Object.entries(state.maps)) {
          if (mKey === "no-map" || !mObj) continue;
          (mObj.questObjectives || []).forEach((obj, idx) => {
            const zLow = (obj.zoneId || "").toLowerCase();
            if (zLow && zoneSet.has(zLow)) {
              const uid = getObjUid(mKey, obj, idx);
              if (!state.completedObjectives.has(uid)) { state.completedObjectives.add(uid); changed = true; }
            }
          });
        }
      }
    }

    const isFirstSync = !liveSyncState._didInitialSync;
    liveSyncState._didInitialSync = true;
    const isNewRaid = Boolean(data.raidSeq && data.raidSeq !== liveSyncState.lastRaidSeq);
    if (isNewRaid) {
      liveSyncState.lastRaidSeq = data.raidSeq;
      liveSyncState.lastAppliedFaction = "";
      localStorage.setItem("tq_sync_last_raid_seq", String(data.raidSeq));
    }

    if (liveSyncState.autoFaction && data.lastFaction && data.lastFaction !== liveSyncState.lastAppliedFaction) {
      liveSyncState.lastAppliedFaction = data.lastFaction;
      if (els.factionSelect && state.faction !== data.lastFaction) {
        state.faction = data.lastFaction; els.factionSelect.value = data.lastFaction; changed = true;
      }
    }

    if (isNewRaid && (!isFirstSync || nowInRaid) && liveSyncState.autoMap && data.lastMap && state.maps[data.lastMap] && state.currentMapKey !== data.lastMap) {
      liveSyncState.currentGps = null;
      savePrefs();
      await loadMap(data.lastMap);
      changed = false;
    }

    if (liveSyncState.gpsEnabled && data.gps && data.gps.id && data.gps.id !== liveSyncState.lastGpsId) {
      const gpsObj = (data.gps.mapKey === state.currentMapKey) ? data.gps : null;
      if (gpsObj) {
        liveSyncState.lastGpsId = gpsObj.id;
        liveSyncState.currentGps = { ...gpsObj, pingUntil: Date.now() + 3600 };
        if (gpsObj.floor && state.currentFloor !== "ALL" && !isOnCurrentFloor(gpsObj.floor)) {
          const mObj = state.maps[state.currentMapKey];
          const defFl = mObj?.defaultFloor || "Ground_Level";
          const tgtFl = (gpsObj.floor === "Ground_Level" || gpsObj.floor === "Ground_Floor") ? defFl : gpsObj.floor;
          if ((mObj?.floors || new Array()).includes(tgtFl) || tgtFl === defFl) selectFloor(tgtFl);
        }
        if (liveSyncState.gpsAutoRotate && !liveSyncState.gpsAutoCenter && !liveSyncState.gpsAutoZoom) {
          const uSat = isSatActive(state.maps[state.currentMapKey]);
          const gAng = uSat && gpsObj.angleSat !== null ? gpsObj.angleSat : (gpsObj.angleAbs || 0);
          setMapRotation(-gAng, true);
        } else if (liveSyncState.gpsAutoCenter || liveSyncState.gpsAutoZoom || liveSyncState.gpsAutoRotate) {
          centerOnGpsPoint(gpsObj);
        }
        changed = true;
      }
    }

    if (changed) { savePrefs(); renderQuestList(); renderPacklist(); renderMarkers(); }
  } catch (e) {}
}

let _lastBgJobId = 0;
async function checkBgAutoSyncDone() {
  try {
    if (document.getElementById("tnUpdatePickerModal")) return;
    const r = await fetch("/api/update/status", { cache: "no-store" });
    if (!r.ok) return;
    const st = await r.json();
    if (st.done && !st.running && st.jobId && st.jobId !== _lastBgJobId) {
      _lastBgJobId = st.jobId;
      if (!document.getElementById("tnUpdatePickerModal")) {
        _cachedAvailZooms = null;
        state.maps = await (await fetch(getMasterDataUrl())).json();
        populateMapSelect();
        await loadMap(state.currentMapKey, true);
        showDarkToast(state.lang === "de" ? "🔄 Karten & Quests im Hintergrund aktualisiert!" : "🔄 Maps & Quests updated in background!", true);
      }
    }
  } catch (e) {}
}

setTimeout(async () => {
  ensureLiveSyncSettingsUI();
  _initialBackupLoadDone = true;
  await pollTarkovLiveSync(false);
}, 1200);
setInterval(() => pollTarkovLiveSync(false), 700);
setInterval(updateRaidStatusPill, 1000);
setInterval(checkBgAutoSyncDone, 5000);
