<div align="center">

# 🎯 TarkovNav

**Interactive Tactical Maps, Live-GPS & Smart Raid Planner for Escape from Tarkov (PvE & PvP)**

[![Language](https://img.shields.io/badge/UI%20Language-EN%20%7C%20DE-red?style=flat-square)](#)
[![Game Mode](https://img.shields.io/badge/Game%20Mode-PvE%20%7C%20PvP-darkred?style=flat-square)](#)
[![Platform](https://img.shields.io/badge/Platform-Windows%2010%20%2F%2011-blue?style=flat-square)](#)
[![Python](https://img.shields.io/badge/Python-3.10%2B%20(Auto--Install)-yellow?style=flat-square)](#)
[![License](https://img.shields.io/badge/License-CC%20BY--NC--SA%204.0-lightgrey?style=flat-square)](LICENSE)

🌐 **Read this in:** **🇬🇧 English** | **[🇩🇪 Deutsch](README.de.md)**

</div>

![TarkovNav Satellite Map, Live-GPS & Raid Packlist](docs/satmap.png?v=2)

---

## ✨ Key Features

| Feature | Description |
| :--- | :--- |
| **🗺️ 2D & Satellite Maps** | Switch seamlessly between clean multi-floor SVG blueprints and high-resolution satellite maps (`Zoom 3` to `Zoom 6`). |
| **🔄 Automatic Live-Sync** | Reads your local Escape from Tarkov log files in real time to activate accepted quests, check off completed objectives/markers, and switch to your active raid map & faction (`PMC` / `Scav`). |
| **⚔️ PvE & PvP Switch** | Automatically detects your active game mode from Tarkov logs or lets you toggle anytime between **PvE** and **PvP** with separate quest progress, Flea Market prices, and boss spawn rates. |
| **📍 Screenshot GPS** | Take an in-game screenshot (`PrintScreen` by default, or your custom screenshot keybind) to display your exact coordinates, floor level, and viewing direction directly on the map. |
| **🎒 Smart Raid Packlist** | Automatically aggregates required keys (including key-spawn locations & Flea Market prices) plus quest items/markers for your active tasks. |
| **📋 Quest Dossier & Gunsmith** | Full step-by-step guides, spot reference photos, rewards, and complete Gunsmith weapon attachment shopping tables. |
| **⚡ 1-Click Launcher** | Everything runs through `StartTarkovNav.bat` — automatic Python/package setup, bilingual updater, and auto-resume for interrupted downloads. |
| **🧭 Map Rotation & Navi Mode** | Rotate any map left/right (`↺` / `↻`, saved per map) or enable **Navi Mode** to auto-rotate the map toward your live GPS look direction after taking a screenshot. |
| **🚌 BTR Stops, Switches & Puzzles** | Toggleable pins for official BTR-82A stops, all 39 power levers & alarm switches, and Labyrinth spawn chamber traps & puzzle tool locations. |
| **💾 100% Portable & Auto-Backup** | Every quest, key, rotation, theme, and setting is automatically saved to disk (`Backups/TarkovNav_State.json`) — switch browsers anytime or copy the folder to another PC. |

### 📸 Screenshots

| | |
| :---: | :---: |
| **🗺️ Satellite Map & Raid Packlist**<br>![Satellite Map](docs/satmap.png?v=2) | **🔑 Key Spawns & Multi-Floor View**<br>![Key Spawns](docs/keyspawns.png?v=2) |
| **📋 Quest Dossier & Spot Photos**<br>![Quest Dossier](docs/questdetails.png?v=2) | **🖼️ Structured Multi-Spot Galleries**<br>![Quest Gallery](docs/questdetails2.png?v=2) |
| **🔧 Gunsmith Attachment Shopping List**<br>![Gunsmith Shopping List](docs/gunsmith.png?v=2) | **⚙️ Map Quality & Live-Sync Settings**<br>![Settings](docs/settings.png?v=2) |

---

## 🚀 Quick Start (Windows)

1. **Download** this repository via **`Code` → `Download ZIP`** and extract it to any folder on your PC.
2. Double-click **`StartTarkovNav.bat`**.
   * **Zero-Config Setup:** If Python or required packages are missing, the launcher installs them automatically.
   * **Interactive Setup:** Choose your preferred language (`EN` / `DE`) and satellite map quality tier(s) (`1`–`4` or `all`).
   * **Automatic Downloads:** Map vectors, coordinates, quest data (PvE & PvP), and spot reference photos are fetched and linked automatically.
3. Your browser opens automatically at **`http://localhost:8000`** *(switch UI language and PvE/PvP mode anytime via the top-right toggles)*.

> [!TIP]
> **Updating after a Tarkov Patch or Wipe:**  
> No terminal commands needed! Simply double-click **`StartTarkovNav.bat`** and press **`[U]`** within 3 seconds to open the bilingual update menu.

> [!NOTE]
> **Seasonal & Event Markers (e.g., BP Docs):**  
> Seasonal or event-specific map markers can be toggled on and off anytime via the map filter checkboxes in the left sidebar.

---

## ⚙️ Configuration & Troubleshooting

* **Custom Tarkov Installation Path:** TarkovNav auto-detects standard Escape from Tarkov `Logs` and `Screenshots` folders. If your game is installed on another drive, open the **Settings (`⚙️`)** inside TarkovNav to set custom paths.
* **Privacy-Safe Diagnostic Logs:** TarkovNav writes a local log file to **`Logs/tarkovnav.log`** (Windows usernames and personal paths are automatically anonymized). Please attach this file if you open a GitHub Issue.
* **Interrupted Image Downloads:** If a download is ever interrupted or rate-limited, `StartTarkovNav.bat` automatically detects missing quest images on the next launch and resumes downloading them.

---

## 💬 Feedback, Bugs & Feature Requests

TarkovNav is an active community project — **feedback, bug reports, incorrect map markers, and feature suggestions are always very welcome!**

* Found a bug, wrong marker position, or missing extract rule? Please open a **[GitHub Issue](../../issues)** *(feel free to attach `Logs/tarkovnav.log` if it's a technical issue)*.
* Have an idea for a new feature or improvement? Share it anytime via **[GitHub Issues](../../issues)** or **[Discussions](../../discussions)**!

---

## ☕ Support the Project

TarkovNav is completely free and open to everyone. If this tool helps you survive your raids and save time, feel free to leave a ⭐ **Star** on this repository — or support future updates with a small coffee *(optional)*:

* ☕ **[Support TarkovNav on Ko-fi](https://ko-fi.com/exv1ru5)** *(Any voluntary tips solely support the author's independent coding time and maintenance of the open-source code, not the sale or distribution of third-party game or wiki content.)*

---

## 🙏 Data Sources & Community Credits

TarkovNav is powered by open community data and would not exist without these amazing projects:

* **[tarkov.dev](https://tarkov.dev)** – Maps, coordinates, quests, items, traders, and Flea Market prices.
* **[the-hideout/tarkov-dev-svg-maps](https://github.com/the-hideout/tarkov-dev-svg-maps)** – Multi-floor SVG map vectors.
* **[Escape from Tarkov Wiki](https://escapefromtarkov.fandom.com)** – Quest guides, Gunsmith attachment tables, and location reference images *(licensed under CC BY-SA 3.0)*.

*Note:* Wiki guides and reference images are fetched locally on the user's machine on first launch; no copyrighted wiki text or game media is bundled in this repository. *Escape from Tarkov* and all related game assets and trademarks are the property of **Battlestate Games** (unofficial fan project, not affiliated with Battlestate Games).
*Transparency Note:* Built as a solo passion project by an indie game dev — while AI tools were used to help write the code and translate the English documentation, the entire concept, feature design, data curation, and weeks of in-raid testing are human-made.

---

## 📜 License

Licensed under **Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International (CC BY-NC-SA 4.0)**. See [LICENSE](LICENSE) for details.