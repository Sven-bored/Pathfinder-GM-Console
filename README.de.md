# SL-Zentrale · Pathfinder 2e

*[English version: README.md](README.md)*

Eine Spielleiter-Zentrale für **Pathfinder 2. Edition** in **einer einzigen HTML-Datei**.
Keine Installation, kein Konto, kein Server, kein Internet nötig. Datei herunterladen, im Browser öffnen, loslegen.

| Datei | Sprache |
|---|---|
| [`SL-Zentrale_DE.html`](SL-Zentrale_DE.html) | Deutsch, deutsche Regelbegriffe |
| [`GM-Console_EN.html`](GM-Console_EN.html) | Englisch, englische Regelbegriffe |

Beide Dateien starten leer. Deine Kampagnendaten bleiben in deinem Browser und in den Sicherungsdateien, die du selbst herunterlädst. Es wird nichts verschickt.

![Kampf: Initiative, TP, Aktionen und Zustände auf einen Blick](docs/de-kampf.png)

![Spielmodus: Szenen, Vorlesetext, Begegnung, TV-Steuerung](docs/de-spielen.png)

*Bildschirmfotos mit ausgedachten Beispieldaten. Die Datei startet leer.*

## Was das Tool kann

**Vorbereiten**
- **Sitzungen** mit Spieltermin, Golarion-Datum, Gruppenstufe und Spielerzahl
- **Szenen** mit Vorlesetext, *Spielerwissen* und *SL-Geheimnis* sauber getrennt
- **NSCs** mit Motivation, Stimme, Beziehungen
- **Begegnungen** mit EP-Budget für deine Gruppengröße und Stufe (Bedrohung: trivial bis extrem)
- **Beute** mit kleinem Gegenstandskatalog und Werten
- **Fraktionen & Kalender**: Fraktionsuhren („was passiert, wenn niemand eingreift“) und Golarion-Kalender
- **Notizen & Archiv**: Sitzung als Markdown exportieren, Sicherungen ein- und auslesen
- Lange Listen (Szenen, NSCs, Charaktere) lassen sich auf eine Zeile zuklappen

**Spielen**
- Sitzungsansicht mit Szenen, deren NSCs, Schnellnotizen und Mitschrift
- **Kampf**: Initiative, Trefferpunkte mit Schaden/Heilen, temporäre TP, drei Aktionen plus Reaktion, Zustände mit Kurzregel
- Begegnung mit einem Klick in den Kampf übernehmen, Spielercharaktere kommen automatisch dazu
- **Zufallstabellen**: Namen, Beute, Begegnungen, Krimskrams

**TV-Fenster**
Ein zweites Fenster, das du auf den Fernseher ziehst und in den Vollbildmodus schaltest. *Du* entscheidest, was es zeigt: Szenenbild und Stimmung, Rückblick, Kampfreihenfolge (Gegner nur mit grobem Zustand, nie mit genauen TP), Karte oder nichts. Auf den Fernseher kommt nur *Spielerwissen*.

**Regelfrage**
Baut eine fertige Anfrage für einen KI-Assistenten (z. B. [claude.ai](https://claude.ai)), der auf [Archives of Nethys](https://2e.aonprd.com) recherchiert und die Quelle nennt. Das ist die einzige Funktion, die ins Netz geht, und nur, wenn du sie anklickst.

## So fängst du an

1. `SL-Zentrale_DE.html` herunterladen (auf GitHub: Datei öffnen, dann Knopf **Download raw file**).
2. In einen eigenen Ordner legen, z. B. `Dokumente/Pathfinder/`.
3. Mit **Chrome, Edge oder Firefox** öffnen (Doppelklick).
4. Die Startseite zeigt eine kurze *Willkommen*-Liste. Am besten mit **Charaktere** beginnen, dann **Vorbereiten**.

### Speichern und Sicherungen (bitte lesen)

- Alles, was du eingibst, wird automatisch **im Browser** gespeichert (localStorage, Bilder in IndexedDB).
- **Sicherung herunterladen** (Knopf oben oder Strg+S) speichert *das ganze Tool samt deinen Daten* als neue HTML-Datei, z. B. `sl-zentrale_2026-12-08.html`. Öffnest du diese Datei, geht es genau dort weiter.
- Die Statuszeile zeigt, wann du zuletzt gesichert hast, und wird rot, wenn das länger her ist.
- Browserdaten können verloren gehen (Verlauf löschen, anderer Browser, neuer Rechner). **Die Sicherungsdatei ist dein eigentlicher Spielstand.**
- Eine Kampagne pro Browser: Deutsche und englische Version speichern getrennt, zwei Kopien derselben Version teilen sich aber den Speicher.

### Fernseher
**TV · Öffnen** klicken, Pop-ups für die Datei erlauben, falls gefragt, Fenster auf den Fernseher ziehen, *Vollbild* klicken. Danach steuerst du mit den TV-Knöpfen oben (Szene, Rückblick, Kampf, Karte, Aus).

### Raspberry Pi oder Webserver
Die Datei funktioniert auch über einen lokalen Webserver (z. B. `python3 -m http.server` auf einem Raspberry Pi am Fernseher). Die Daten liegen dann im Browser, der die Adresse öffnet.

## Für Entwickler

Die HTML-Dateien werden aus den Quellen gebaut, Details siehe [README.md](README.md#for-developers):

```bash
python3 tools/build.py
```

Python 3 genügt, keine weiteren Pakete.

## Regelstand und Begriffe

Das Tool folgt den **ursprünglichen Pathfinder-2-Regeln** (Grundregelwerk vor dem Remaster). Die Kurzregeln zu Zuständen sind knappe Zusammenfassungen zum Nachschlagen, kein Regeltext. Im Zweifel gilt [Archives of Nethys](https://2e.aonprd.com).

Die deutschen Begriffe folgen, soweit bekannt, den deutschen Pathfinder-2-Regelwerken; einige sind eigene Übersetzungen und im Tool als solche gekennzeichnet.

## Rechtliches

This tool uses trademarks and/or copyrights owned by Paizo Inc., used under Paizo's Community Use Policy ([paizo.com/licenses/communityuse](https://paizo.com/licenses/communityuse)). We are expressly prohibited from charging you to use or access this content. This tool is not published, endorsed, or specifically approved by Paizo. For more information about Paizo Inc. and Paizo products, visit [paizo.com](https://paizo.com).

(Der Hinweis bleibt bewusst auf Englisch, weil Paizo genau diesen Wortlaut vorgibt.)

- Code: [MIT-Lizenz](LICENSE)
- Schriften: Cinzel und Source Sans 3 unter der SIL Open Font License, siehe [`src/fonts/`](src/fonts/)
- Es ist kein Kampagneninhalt enthalten. Deine eigenen Kampagnendaten gehören dir und bleiben auf deinem Rechner.
