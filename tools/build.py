#!/usr/bin/env python3
"""Baut die fertigen HTML-Dateien aus den Quellen in src/.
Builds the finished HTML files from the sources in src/.

Aufruf / usage:  python3 tools/build.py

Erzeugt / creates:
  SL-Zentrale_DE.html   leere deutsche Version  / empty German version
  GM-Console_EN.html    leere englische Version / empty English version
  privat/sl-zentrale.html  nur wenn privat/kampagne-stand.json existiert
                           (eigene Kampagne, wird von Git ignoriert)
"""
import base64
import html
import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / "src"
sys.path.insert(0, str(ROOT / "tools"))


def font_css():
    def b64(name):
        return base64.b64encode((SRC / "fonts" / name).read_bytes()).decode()
    cin, ssp = b64("Cinzel-latin.woff2"), b64("SourceSans3-latin.woff2")
    rng = ("U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,"
           "U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD")
    return ("/* Schriften: Cinzel und Source Sans 3, SIL Open Font License 1.1 (siehe src/fonts) */\n"
            f"@font-face{{font-family:Cinzel;font-style:normal;font-weight:400 900;font-display:swap;"
            f"src:url(data:font/woff2;base64,{cin}) format('woff2');unicode-range:{rng}}}\n"
            f"@font-face{{font-family:'Source Sans 3';font-style:normal;font-weight:200 900;font-display:swap;"
            f"src:url(data:font/woff2;base64,{ssp}) format('woff2');unicode-range:{rng}}}\n")


def empty_state(first_session):
    return {"v": 2, "savedAt": 0, "party": {"level": 1, "size": 4}, "current": "s1",
            "sessions": [{"id": "s1", "title": first_session, "level": 1, "date": "", "golarion": "",
                          "recap": "", "notes": "", "protocol": "", "scenes": [], "npcs": [],
                          "encounters": [], "loot": []}],
            "pcs": [], "clocks": [], "story": "",
            "fight": {"round": 1, "turn": 0, "log": [], "list": [], "enc": ""}}


def page(lang, store, filebase, title, desc, loading, css, js, state):
    st = json.dumps(state, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c")
    assert "</script" not in js.lower()
    return (f'<!DOCTYPE html>\n<html lang="{lang}" data-store="{store}" data-file="{filebase}">\n<head>\n'
            '<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n'
            f'<title>{html.escape(title)}</title>\n<meta name="description" content="{html.escape(desc)}">\n'
            f'<style id="css">{css}</style>\n</head>\n<body>\n'
            f'<div id="app"><p style="padding:24px">{loading}</p></div>\n'
            f'<script type="application/json" id="state">{st}</script>\n'
            f'<script id="main">{js}</script>\n</body>\n</html>\n')


def main():
    css = font_css() + (SRC / "app.css").read_text(encoding="utf-8")
    js = (SRC / "app.js").read_text(encoding="utf-8")

    # Deutsch
    de_desc = ("Spielleiter-Werkzeug für Pathfinder 2e: Sitzungen vorbereiten, am Tisch spielen, "
               "Kämpfe mit Initiative und Zuständen führen, TV-Ansicht für die Spieler. Eine Datei, läuft offline.")
    out = ROOT / "SL-Zentrale_DE.html"
    out.write_text(page("de", "slz-de", "sl-zentrale", "SL-Zentrale · Pathfinder 2e", de_desc,
                        "SL-Zentrale wird geladen …", css, js, empty_state("Sitzung 1")), encoding="utf-8")
    print("geschrieben:", out.relative_to(ROOT))

    # English
    import i18n_en
    en_css, en_js = i18n_en.translate(css, "css"), i18n_en.translate(js, "js")
    en_desc = ("Game master tool for Pathfinder 2e: prepare sessions, run them at the table, "
               "track combat with initiative and conditions, TV view for the players. One file, works offline.")
    out = ROOT / "GM-Console_EN.html"
    out.write_text(page("en", "gmc-en", "gm-console", "GM Console · Pathfinder 2e", en_desc,
                        "Loading GM Console …", en_css, en_js, empty_state("Session 1")), encoding="utf-8")
    print("written:", out.relative_to(ROOT))

    # Eigene Kampagne (privat, nicht im Repo)
    own = ROOT / "privat" / "kampagne-stand.json"
    if own.exists():
        state = json.loads(own.read_text(encoding="utf-8"))
        out = ROOT / "privat" / "sl-zentrale.html"
        out.write_text(page("de", "pf2-zentrale", "sl-zentrale", "SL-Zentrale PF2e", de_desc,
                            "SL-Zentrale wird geladen …", css, js, state), encoding="utf-8")
        print("geschrieben:", out.relative_to(ROOT), "(privat)")


if __name__ == "__main__":
    main()
