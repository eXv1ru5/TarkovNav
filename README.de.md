<div align="center">

# 🎯 TarkovNav

**Interaktive Taktik-Karten, Live-GPS & Raid-Planer für Escape from Tarkov (PvE & PvP)**

[![Sprache](https://img.shields.io/badge/UI%20Sprache-DE%20%7C%20EN-red?style=flat-square)](#)
[![Spielmodus](https://img.shields.io/badge/Spielmodus-PvE%20%7C%20PvP-darkred?style=flat-square)](#)
[![Plattform](https://img.shields.io/badge/Plattform-Windows%2010%20%2F%2011-blue?style=flat-square)](#)
[![Python](https://img.shields.io/badge/Python-3.10%2B%20(Auto--Install)-yellow?style=flat-square)](#)
[![Lizenz](https://img.shields.io/badge/Lizenz-CC%20BY--NC--SA%204.0-lightgrey?style=flat-square)](LICENSE)

🌐 **Sprache wählen:** **[🇬🇧 English](README.md)** | **🇩🇪 Deutsch**

</div>

![TarkovNav Satellitenkarte, Live-GPS & Raid-Packliste](docs/satmap.png?v=2)

---

## ✨ Funktionen im Überblick

| Funktion | Beschreibung |
| :--- | :--- |
| **🖥️ Eigene Desktop-App** | Startet per Doppelklick auf **`TarkovNav.vbs`** sauber im eigenen App-Fenster (oder Browser) inklusive System-Tray-Icon, integriertem Einrichtungs-Assistenten und ohne störende Konsolenfenster (`http://127.0.0.1:47820`). |
| **🗺️ 2D- & Satellitenkarten** | Wechsle nahtlos zwischen übersichtlichen Etagen-Grundrissen (SVG) und hochauflösenden Satellitenkarten (`Zoom 3` bis `Zoom 6`) – inklusive **Winter-Customs** und **Icebreaker (13 Decks)**. |
| **🔄 Automatischer Live-Sync** | Liest deine lokalen Escape-from-Tarkov-Logdateien in Echtzeit aus, aktiviert angenommene Quests, hakt erledigte Teilziele/Marker automatisch ab und wechselt zur aktuellen Raid-Map, Fraktion (`PMC` / `Scav`) & Raid-Modus. |
| **⚔️ PvE- & PvP-Umschalter** | Erkennt deinen aktiven Spielmodus automatisch aus den Logs oder lässt dich jederzeit zwischen **PvE** und **PvP** wechseln – mit getrenntem Questfortschritt, Flohmarkt-Preisen und Boss-Spawnraten. |
| **📍 Screenshot-GPS** | Erstelle im Spiel einen Screenshot (standardmäßig `Druck` / `PrintScreen` oder deine eigene Screenshot-Taste), um deine exakte Position, Etage und Blickrichtung direkt auf der Karte anzuzeigen. |
| **📱 Handy / Tablet 2. Bildschirm** | Optionaler WLAN-Companion (`mobile.html`) per eingebautem **Offline-QR-Code** – Touch-Karte, Live-GPS, Zwei-Wege-Sync für Quests & Raid-Packliste, Quest-Dossiers und Farbschemata ganz ohne Cloud-Account. |
| **🎒 Intelligente Raid-Packliste** | Sammelt automatisch alle benötigten Schlüssel (inkl. Fundort- & Türen-Navigation + Flohmarkt-Preisen) sowie Quest-Items und Marker für deine aktiven Aufgaben. |
| **📋 Quest-Dossier & Büchsenmacher** | Schritt-für-Schritt-Guides, Spot-Referenzbilder, Belohnungen und vollständige Einkaufslisten für alle Büchsenmacher-Quests (*Gunsmith*). |
| **🔄 In-App Patch- & Wipe-Updater** | Aktualisiere Karten, Quests, Wiki-Guides und Satelliten-Kacheln direkt in **Einstellungen (`⚙️`) → System & Updates** mit Live-Fortschritt und automatischer Kachel-Erkennung. |
| **🧭 Karten-Rotation & Navi-Modus** | Drehe jede Karte beliebig nach links/rechts (`↺` / `↻`, pro Karte gespeichert) oder aktiviere den **Navi-Modus**, der die Karte per Screenshot-GPS automatisch in deine Blickrichtung dreht. |
| **🚌 BTR-Stops, Schalter & Rätsel** | Einblendbare Marker für offizielle BTR-82A-Haltestellen, alle 39 Stromschalter & Alarm-Konsolen, saisonale BattlePass-Dokumente sowie Labyrinth-Kammer-Fallen & Rätsel-Werkzeuge. |
| **💾 100 % Portabel & Auto-Backup** | Alle Quests, Schlüssel, Rotationen, Designs und Einstellungen werden automatisch auf der Festplatte gesichert (`Backups/TarkovNav_State.json`) — einfach Browser wechseln oder den Ordner auf einen anderen PC kopieren. |

### 📸 Screenshots

| | |
| :---: | :---: |
| **🗺️ Satellitenkarte & Raid-Packliste**<br>![Satellitenkarte](docs/satmap.png?v=2) | **🔑 Schlüssel-Spawns & Etagen-Ansicht**<br>![Schlüssel-Spawns](docs/keyspawns.png?v=2) |
| **📋 Quest-Dossier & Spot-Referenzfotos**<br>![Quest-Dossier](docs/questdetails.png?v=2) | **🖼️ Strukturierte Spot-Bildergalerien**<br>![Spot-Galerie](docs/questdetails2.png?v=2) |
| **🔧 Büchsenmacher-Einkaufsliste (Gunsmith)**<br>![Büchsenmacher-Einkaufsliste](docs/gunsmith.png?v=2) | **⚙️ Kartenqualität & Live-Sync-Einstellungen**<br>![Einstellungen](docs/settings.png?v=2) |

---

## 🚀 Schnellstart (Windows)

1. **Herunterladen:** Lade dieses Repository über **`Code` → `Download ZIP`** (oder unter **[Releases](../../releases)**) herunter und entpacke es in einen beliebigen Ordner.
2. **Starten:** Doppelklicke auf **`TarkovNav.vbs`** *(oder auf `StartTarkovNav.bat`, falls du eine Konsolenansicht bevorzugst)*.
   * **Automatischer Einrichtungs-Assistent:** Falls Python, benötigte Pakete oder Kartendaten beim ersten Start fehlen, installiert das Setup-Fenster alles vollautomatisch.
   * **Interaktive Auswahl:** Wähle direkt zu Beginn deine Sprache (`DE` / `EN`) und die gewünschte(n) Satellitenkarten-Auflösung(en) (`1`–`4` oder `all`).
   * **Automatischer Download:** Kartenvektoren, Koordinaten, Questdaten (PvE & PvP) und Spot-Referenzbilder werden vollautomatisch heruntergeladen und verknüpft.
3. **Loslegen:** **TarkovNav** öffnet sich automatisch im eigenen App-Fenster unter **`http://127.0.0.1:47820`** *(optional kannst du unter Einstellungen → System & Updates eine Desktop-Verknüpfung anlegen)*.

> [!TIP]
> **Updates nach einem Tarkov-Patch oder Wipe:**  
> Öffne einfach **Einstellungen (`⚙️`) → System & Updates** in TarkovNav und klicke auf **`Karten, Quests & Daten aktualisieren`**

> [!NOTE]
> **Handy / Tablet als 2. Bildschirm im WLAN:**  
> Standardmäßig läuft TarkovNav rein lokal auf `127.0.0.1`, damit beim normalen PC-Start keine Windows-Firewall-Abfrage erscheint. Um dein Handy oder Tablet im selben WLAN zu verbinden, öffne **Einstellungen (`⚙️`) → Handy (2. Screen)**, aktiviere den WLAN-Zugriff und scanne den Offline-QR-Code.

---

## ⚙️ Einstellungen & Fehlerbehebung

* **Eigener Tarkov-Installationspfad:** TarkovNav erkennt Standard-Ordner für `Logs` und `Screenshots` automatisch. Falls dein Spiel auf einem anderen Laufwerk liegt, kannst du die Pfade direkt im **Einstellungsmenü (`⚙️`)** anpassen.
* **Datenschutzfreundliche Diagnose-Logs:** TarkovNav schreibt ein lokales Protokoll nach **`Logs/tarkovnav.log`** (Windows-Benutzernamen und persönliche Pfade werden automatisch anonymisiert). Hänge diese Datei gerne an, falls du ein Issue auf GitHub erstellst.
* **Unterbrochene Bilder-Downloads:** Sollte ein Download einmal unterbrochen werden, erkennt `StartTarkovNav.bat` beim nächsten Start automatisch fehlende Quest-Bilder und lädt sie selbstständig nach.

---

## 💬 Feedback, Bugs & Änderungsvorschläge

TarkovNav ist ein aktives Community-Projekt — **Feedback, Bug-Meldungen, Hinweise zu falschen Markern und Änderungsvorschläge sind jederzeit herzlich willkommen!**

* Du hast einen Fehler, eine ungenaue Marker-Position oder eine fehlende Extract-Info entdeckt? Erstelle gerne ein **[GitHub Issue](../../issues)** *(bei technischen Fehlern hänge gerne die Datei `Logs/tarkovnav.log` an)*.
* Du hast eine Idee für ein neues Feature oder eine Verbesserung? Schreib es jederzeit über **[GitHub Issues](../../issues)** oder **[Discussions](../../discussions)**!

---

## ☕ Projekt unterstützen

TarkovNav ist komplett kostenlos für alle. Wenn dir das Tool in deinen Raids hilft und Zeit spart, freue ich mich riesig über einen ⭐ **Star** oben rechts — oder optional über einen kleinen Kaffee für künftige Updates:

* ☕ **[Projekt auf Ko-fi unterstützen](https://ko-fi.com/exv1ru5)** *(Freiwillige Trinkgelder unterstützen ausschließlich die eigene Entwicklungs- und Pflegezeit des Autors am Open-Source-Code und stellen keinen Verkauf fremder Spiel- oder Wiki-Inhalte dar.)*

---

## 🙏 Datenquellen & Community-Credits

TarkovNav nutzt offene Community-Daten und wäre ohne diese großartigen Projekte nicht möglich:

* **[tarkov.dev](https://tarkov.dev)** – Karten, Koordinaten, Quests, Items, Händler und Flohmarkt-Preise.
* **[the-hideout/tarkov-dev-svg-maps](https://github.com/the-hideout/tarkov-dev-svg-maps)** – Mehrstöckige SVG-Kartenvektoren.
* **[Escape from Tarkov Wiki](https://escapefromtarkov.fandom.com)** – Quest-Guides, Büchsenmacher-Tabellen und Spot-Referenzbilder *(lizenziert unter CC BY-SA 3.0)*.

*Hinweis:* Wiki-Guides und Referenzbilder werden erst beim ersten Start lokal auf dem PC des Nutzers abgerufen; dieses Repository enthält keinerlei urheberrechtlich geschützte Wiki-Texte oder Spieldateien. *Escape from Tarkov* sowie alle zugehörigen Spielinhalte und Marken sind Eigentum von **Battlestate Games** (inoffizielles Fanprojekt, keine Verbindung zu Battlestate Games).
*Transparenz-Hinweis:* Entstanden als Solo-Herzensprojekt eines Indie-Game-Devs – während KI-Werkzeuge beim Schreiben des Codes und der englischen Übersetzung geholfen haben, stammen das gesamte Konzept, alle Feature-Ideen, die Datenpflege und wochenlanges Testen in echten Raids komplett aus eigener Hand.

---

## 📜 Lizenz

Lizenziert unter **Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International (CC BY-NC-SA 4.0)**. Details findest du in der Datei [LICENSE](LICENSE).