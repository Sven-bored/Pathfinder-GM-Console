# GM Console · Pathfinder 2e

*[Deutsche Version: README.de.md](README.de.md)*

A game master's dashboard for **Pathfinder Second Edition** in **one single HTML file**.
No installation, no account, no server, no internet needed. Download the file, open it in your browser, start prepping.

| File | Language |
|---|---|
| [`GM-Console_EN.html`](GM-Console_EN.html) | English, English rules terms |
| [`SL-Zentrale_DE.html`](SL-Zentrale_DE.html) | German, German rules terms (*Spielleiter-Zentrale*) |

Both files start empty. Your campaign data stays in your browser and in the backup files you download yourself. Nothing is sent anywhere.

![Combat: initiative, HP, actions and conditions at a glance](docs/en-kampf.png)

![Play mode: scenes, read-aloud text, encounter, TV controls](docs/en-spielen.png)

*Screenshots with made-up demo data. The download starts empty.*

## What it does

**Prepare**
- **Sessions** with game date, Golarion date, party level and number of players
- **Scenes** with read-aloud text, *player knowledge* and *GM secrets* kept separate
- **NPCs** with motivation, voice, relationships
- **Encounters** with an XP budget for your party size and level (threat: trivial to extreme)
- **Loot** with a small item catalogue and treasure values
- **Factions & calendar**: faction clocks ("what happens if nobody interferes") and a Golarion calendar
- **Notes & archive**: export a session as Markdown, import and export backups
- Long lists of scenes, NPCs and characters fold into a one-line summary

**Play**
- Session view with the scenes, their NPCs, a quick-note box and the session log
- **Combat**: initiative order, HP with damage/heal, temporary HP, three actions plus reaction, conditions with a one-line rules summary
- Take an encounter into combat with one click; player characters are added automatically
- **Random tables**: names, loot, encounters, trinkets

**TV window**
Open a second window, drag it to the TV and switch it to fullscreen. *You* decide what it shows: scene image and mood, the recap, the combat order (enemies only show a rough health state, never exact HP), the map, or nothing. Only *player knowledge* ever reaches the TV.

**Rules question**
Builds a ready-made prompt for an AI assistant (e.g. [claude.ai](https://claude.ai)) that asks it to research on [Archives of Nethys](https://2e.aonprd.com) and cite its sources. This is the only feature that goes online, and only when you click it.

## Getting started

1. Download `GM-Console_EN.html` (on GitHub: open the file, then the **Download raw file** button).
2. Put it into a folder of your own, e.g. `Documents/Pathfinder/`.
3. Open it with **Chrome, Edge or Firefox** (double click).
4. The home page shows a short *Welcome* checklist. Start with **Characters**, then **Prepare**.

### Saving and backups (please read)

- Everything you type is saved automatically **in your browser** (localStorage + IndexedDB for images).
- **Download backup** (button at the top, or Ctrl+S) saves the *whole tool including all your data* as a new HTML file, e.g. `gm-console_2026-12-08.html`. Open that file and you continue exactly where you left off.
- The status line shows when you last downloaded a backup and turns red when it has been a while.
- Browser data can disappear (clearing history, a different browser, a new computer). **The backup file is your real save game.**
- One campaign per browser: the English and German versions have separate storage, but two copies of the same version share it.

### TV
Click **TV · Open**, allow pop-ups for the file if asked, drag the window to the TV, click *Fullscreen*. Then use the TV buttons (Scene, Recap, Combat, Map, Off) in the header.

### Raspberry Pi or web server
The file also works when served from a local web server (e.g. `python3 -m http.server` on a Raspberry Pi next to the TV). Data is stored per address in the browser that opens it.

## For developers

The HTML files are built from the sources:

```
src/app.js        app logic (German base text)
src/app.css       styles
src/fonts/        Cinzel and Source Sans 3 (embedded into the HTML)
tools/build.py    builds both HTML files
tools/i18n_en.py  German → English UI strings
tools/data_en.py  English rules data (conditions, items, names …)
```

```bash
python3 tools/build.py
```

The build stops and names any German UI string it could not translate, so the English version cannot silently drift. Python 3, no packages needed.

The app regenerates itself when you download a backup: it writes its own code, styles and your data into a new file.

## Rules version and terminology

The tool follows the **original Pathfinder 2e rules** (Core Rulebook, pre-Remaster), e.g. *flat-footed* instead of *off-guard*. Condition summaries are short paraphrases for quick reference, not rules text. When in doubt, check [Archives of Nethys](https://2e.aonprd.com).

The German terms follow the German Pathfinder 2 rulebooks where known; some are own translations and marked as such in the app.

## Legal

This tool uses trademarks and/or copyrights owned by Paizo Inc., used under Paizo's Community Use Policy ([paizo.com/licenses/communityuse](https://paizo.com/licenses/communityuse)). We are expressly prohibited from charging you to use or access this content. This tool is not published, endorsed, or specifically approved by Paizo. For more information about Paizo Inc. and Paizo products, visit [paizo.com](https://paizo.com).

- Code: [MIT License](LICENSE)
- Fonts: Cinzel and Source Sans 3 under the SIL Open Font License, see [`src/fonts/`](src/fonts/)
- No campaign content is included. Your own campaign data belongs to you and stays on your computer.
