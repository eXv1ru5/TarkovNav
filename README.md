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
| **🖥️ Standalone Desktop App** | Launches cleanly via **`TarkovNav.vbs`** in its own dedicated window (or browser) with system tray support, built-in first-run setup wizard, and zero clutter (`http://127.0.0.1:47820`). |
| **🗺️ 2D & Satellite Maps** | Switch seamlessly between clean multi-floor SVG blueprints and high-resolution satellite maps (`Zoom 3` to `Zoom 6`), including **Winter Customs** and **Icebreaker (13 Decks)**. |
| **🔄 Automatic Live-Sync** | Reads your local Escape from Tarkov log files in real time to activate accepted quests, check off completed objectives/markers, and switch to your active raid map, faction (`PMC` / `Scav`), and Raid Mode. |
| **⚔️ PvE & PvP Switch** | Automatically detects your active game mode from Tarkov logs or lets you toggle anytime between **PvE** and **PvP** with separate quest progress, Flea Market prices, and boss spawn rates. |
| **📍 Screenshot GPS** | Take an in-game screenshot (`PrintScreen` by default, or your custom screenshot keybind) to display your exact coordinates, floor level, and viewing direction directly on the map. |
| **📱 Phone / Tablet 2nd Screen** | Opt-in Wi-Fi Companion (`mobile.html`) via built-in **offline QR code** — full touch map, live GPS, two-way quest & packlist sync, quest dossiers, and custom UI themes without any cloud account. |
| **🎒 Smart Raid Packlist** | Automatically aggregates required keys (with spawn & door locators + Flea Market prices) plus quest items/markers for your active tasks. |
| **📋 Quest Dossier & Gunsmith** | Full step-by-step guides, spot reference photos, rewards, and complete Gunsmith weapon attachment shopping tables. |
| **🔄 In-App Patch & Wipe Updater** | Update maps, quests, wiki guides, and satellite tiles directly inside **Settings (`⚙️`) → System & Updates** with live progress and smart tile-signature detection. |
| **🧭 Map Rotation & Navi Mode** | Rotate any map left/right (`↺` / `↻`, saved per map) or enable **Navi Mode** to auto-rotate the map toward your live GPS look direction after taking a screenshot. |
| **🚌 BTR Stops, Switches & Puzzles** | Toggleable pins for official BTR-82A stops, all 39 power levers & alarm switches, seasonal BattlePass documents, and Labyrinth spawn chamber traps & puzzle tool locations. |
| **💾 100% Portable & Auto-Backup** | Every quest, key, rotation, theme, and setting is automatically saved to disk (`Backups/TarkovNav_State.json`) — switch browsers anytime or copy the folder to another PC. |

### 📸 Screenshots

| | |
| :---: | :---: |
| **🗺️ Satellite Map & Raid Packlist**<br>![Satellite Map](docs/satmap.png?v=2) | **🔑 Key Spawns & Multi-Floor View**<br>![Key Spawns](docs/keyspawns.png?v=2) |
| **📋 Quest Dossier & Spot Photos**<br>![Quest Dossier](docs/questdetails.png?v=2) | **🖼️ Structured Multi-Spot Galleries**<br>![Quest Gallery](docs/questdetails2.png?v=2) |
| **🔧 Gunsmith Attachment Shopping List**<br>![Gunsmith Shopping List](docs/gunsmith.png?v=2) | **⚙️ Map Quality & Live-Sync Settings**<br>![Settings](docs/settings.png?v=2) |

---

## 🚀 Quick Start (Windows)

1. **Download** this repository via **`Code` → `Download ZIP`** (or from **[Releases](../../releases)**) and extract it to any folder on your PC.
2. Double-click **`TarkovNav.vbs`** *(or `StartTarkovNav.bat` if you prefer console output)*.
   * **Zero-Config Setup Wizard:** If Python, required packages, or map data are missing on first launch, the built-in setup window installs everything automatically.
   * **Interactive Choice:** Choose your preferred language (`EN` / `DE`) and satellite map quality tier(s) (`1`–`4` or `all`).
   * **Automatic Downloads:** Map vectors, coordinates, quest data (PvE & PvP), and spot reference photos are fetched and linked automatically.
3. **TarkovNav** opens automatically in its app window at **`http://127.0.0.1:47820`** *(optional: create a Desktop shortcut anytime via Settings → System & Updates)*.

> [!TIP]
> **Updating after a Tarkov Patch or Wipe:**  
> Open **Settings (`⚙️`) → System & Updates** inside TarkovNav and click **`Update Maps, Quests & Data`**

> [!NOTE]
> **Phone / Tablet Second-Screen Companion:**  
> By default, TarkovNav binds strictly to `127.0.0.1` so Windows Firewall never interrupts normal PC usage. To use your phone or tablet on the same Wi-Fi, open **Settings (`⚙️`) → Phone (2nd Screen)**, enable Wi-Fi access, and scan the offline QR code.

---

## ⚙️ Configuration & Troubleshooting

* **Custom Tarkov Installation Path:** TarkovNav auto-detects standard Escape from Tarkov `Logs` and `Screenshots` folders. If your game is installed on another drive, open **Settings (`⚙️`) → Live-Sync & GPS** to set custom paths.
* **Privacy-Safe Diagnostic Logs:** TarkovNav writes a local log file to **`Logs/tarkovnav.log`** (Windows usernames and personal paths are automatically anonymized). Please attach this file if you open a GitHub Issue.
* **Interrupted Image Downloads:** If a download is ever interrupted or rate-limited, TarkovNav automatically detects missing quest images or satellite tiles on the next update and resumes downloading them.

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