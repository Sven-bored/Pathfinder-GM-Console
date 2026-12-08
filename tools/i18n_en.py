"""Turns the German source (src/app.js, src/app.css) into the English GM Console.

How it works: game data (conditions, actions, items, names …) is swapped as whole blocks,
the user interface is translated with exact text replacements (German -> English).
Every replacement must still match the source, otherwise the build stops and names the
string that changed. Then add or fix the pair below.
"""
import json
import re

import data_en as D

# --------------------------------------------------------------------------------------
# User interface: (German, English). Exact matches inside src/app.js.
# Longer strings are applied first automatically, so overlaps are fine.
# --------------------------------------------------------------------------------------
UI = [
    # Header, navigation
    ("LANG=document.documentElement.lang||'de'", "LANG=document.documentElement.lang||'en'"),
    ("dataset.file||'sl-zentrale'", "dataset.file||'gm-console'"),
    ("<span class=\"brand\">SL-Zentrale</span>", "<span class=\"brand\">GM Console</span>"),
    ("SL-Zentrale wird geladen …", "Loading GM Console …"),
    (">Start</a><a href=\"#${lastPrep}\"", ">Home</a><a href=\"#${lastPrep}\""),
    (">Vorbereiten</a><a href=\"#spielen\"", ">Prepare</a><a href=\"#spielen\""),
    (">Spielen</a><a href=\"#kampf\"", ">Play</a><a href=\"#kampf\""),
    (">Kampf${k.list.length?", ">Combat${k.list.length?"),
    (">Charaktere</a><a href=\"#personen\"", ">Characters</a><a href=\"#personen\""),
    (">Alle NSCs</a></nav>", ">All NPCs</a></nav>"),
    ("aria-label=\"Ebene\"", "aria-label=\"Mode\""),
    ("aria-label=\"Sitzung wählen\" title=\"Sitzung wählen\"", "aria-label=\"Choose session\" title=\"Choose session\""),
    ("aria-label=\"Fernseher\"", "aria-label=\"TV\""),
    ("title=\"TV-Fenster öffnen\">Öffnen</button>", "title=\"Open the TV window\">Open</button>"),
    ("[['szene','Szene'],['rueckblick','Rückblick'],['kampf','Kampf'],['karte','Karte'],['aus','Aus']]",
     "[['szene','Scene'],['rueckblick','Recap'],['kampf','Combat'],['karte','Map'],['aus','Off']]"),
    ("`<h1 class=\"vt\">Kampagne · ${S.sessions.length} Sitzung${S.sessions.length===1?'':'en'}</h1>`",
     "`<h1 class=\"vt\">Campaign · ${S.sessions.length} session${S.sessions.length===1?'':'s'}</h1>`"),
    ("toLocaleDateString('de-DE',{dateStyle:'long'})", "toLocaleDateString('en-US',{dateStyle:'long'})"),
    ("toLocaleDateString('de-DE',{dateStyle:'medium'})", "toLocaleDateString('en-US',{dateStyle:'medium'})"),
    ("<div class=\"rnd\">Runde <b>", "<div class=\"rnd\">Round <b>"),
    ("title=\"Letzte Änderung im Kampf rückgängig (Strg+Z)\">↶ Rückgängig</button>", "title=\"Undo the last change in combat (Ctrl+Z)\">↶ Undo</button>"),
    ("data-a=\"sort\">Nach Initiative sortieren</button>", "data-a=\"sort\">Sort by initiative</button>"),
    ("title=\"Leertaste\">Nächster Zug ▶</button>", "title=\"Space bar\">Next turn ▶</button>"),
    ("Hier liegen ungespeicherte Änderungen von deinem letzten Besuch (${new Date(draftOffer.t).toLocaleString('de-DE')}).",
     "There are unsaved changes from your last visit (${new Date(draftOffer.t).toLocaleString('en-US')})."),
    ("data-a=\"restore\">Wiederherstellen</button><button class=\"btn\" data-a=\"discard\">Verwerfen</button>",
     "data-a=\"restore\">Restore</button><button class=\"btn\" data-a=\"discard\">Discard</button>"),
    ("Beispielinhalt. Ändere oder lösche ihn nach Belieben.</span><button class=\"btn\" data-a=\"unsample\">Hinweis ausblenden</button>",
     "Sample content. Change or delete it as you like.</span><button class=\"btn\" data-a=\"unsample\">Hide this note</button>"),
    ("title=\"Namen, Beute, Begegnungen würfeln\">🎲 Tabellen</button>", "title=\"Roll names, loot, encounters\">🎲 Tables</button>"),
    ("title=\"Regelfrage an Claude\">? Regelfrage</button>", "title=\"Ask Claude a rules question\">? Rules question</button>"),
    ("'Das ganze Tool mit allen Daten als Datei sichern (Strg+S)':'Strg+S'", "'Save the whole tool with all your data as a file (Ctrl+S)':'Ctrl+S'"),
    ("'⤓ Sicherung herunterladen':'Speichern'", "'⤓ Download backup':'Save'"),

    # Session header
    ("<span>Sitzung</span><input data-c=\"s\"", "<span>Session</span><input data-c=\"s\""),
    ("<span>Spieltermin</span>", "<span>Game date</span>"),
    ("<span>Golarion-Datum</span>", "<span>Golarion date</span>"),
    ("placeholder=\"z. B. 3. Rova 4725 AR\"", "placeholder=\"e.g. 3 Rova 4725 AR\""),
    ("title=\"Stufe der Gruppe in dieser Sitzung; zählt für Bedrohung, Beute und SG\"><span>Stufe (Sitzung)</span>",
     "title=\"Party level in this session; used for threat, treasure and DCs\"><span>Level (session)</span>"),
    ("title=\"Anzahl der Spielercharaktere; zählt für das Bedrohungsbudget\"><span>Spieler</span>",
     "title=\"Number of player characters; used for the XP budget\"><span>Players</span>"),
    ("${s.played?'checked':''}> gespielt</label>", "${s.played?'checked':''}> played</label>"),
    ("<button class=\"btn\" data-a=\"new\">+ Neue Sitzung</button>\n  <details", "<button class=\"btn\" data-a=\"new\">+ New session</button>\n  <details"),
    ("aria-label=\"Weitere Aktionen\" title=\"Weitere Aktionen\"", "aria-label=\"More actions\" title=\"More actions\""),
    ("data-a=\"delsess\">Diese Sitzung löschen …</button>", "data-a=\"delsess\">Delete this session …</button>"),
    ("`Sitzung „${s.title||'ohne Titel'}“ mit allen Szenen, NSCs, Begegnungen und Notizen löschen?\\n\\nDas lässt sich nicht rückgängig machen (außer über eine Sicherungsdatei).`",
     "`Delete session “${s.title||'untitled'}” with all scenes, NPCs, encounters and notes?\\n\\nThis cannot be undone (except from a backup file).`"),
    ("[['szenen','Szenen','scenes'],['nsc','NSCs','npcs'],['begegnungen','Begegnungen','encounters'],['beute','Beute','loot'],['fraktionen','Fraktionen & Kalender',null],['notizen','Notizen & Archiv',null]]",
     "[['szenen','Scenes','scenes'],['nsc','NPCs','npcs'],['begegnungen','Encounters','encounters'],['beute','Loot','loot'],['fraktionen','Factions & calendar',null],['notizen','Notes & archive',null]]"),

    # Saving
    ("d<=0?'heute':d===1?'gestern':`vor ${d} Tagen`", "d<=0?'today':d===1?'yesterday':`${d} days ago`"),
    ("dirty?'Ungespeicherte Änderungen':(S.savedAt?'Gespeichert am '+new Date(S.savedAt).toLocaleString('de-DE',{dateStyle:'medium',timeStyle:'short'}):'Noch nicht gespeichert')",
     "dirty?'Unsaved changes':(S.savedAt?'Saved '+new Date(S.savedAt).toLocaleString('en-US',{dateStyle:'medium',timeStyle:'short'}):'Not saved yet')"),
    ("`Letzte Sicherung: ${ago(b)}${changed?', seitdem geändert':''}`:'Noch keine Sicherungsdatei'",
     "`Last backup: ${ago(b)}${changed?', changed since':''}`:'No backup file yet'"),
    ("'Alles wird automatisch in diesem Browser gespeichert. Die Sicherungsdatei schützt vor Datenverlust, etwa wenn der Browser-Verlauf gelöscht wird. Sie enthält das ganze Tool mit allen Texten (ohne Bilder und Musik).'",
     "'Everything is saved automatically in this browser. The backup file protects you from data loss, for example when the browser history is cleared. It contains the whole tool with all texts (without images and music).'"),
    ("'Sicherung heruntergeladen. Leg die Datei an einen sicheren Ort, z. B. in deine Cloud.'", "'Backup downloaded. Keep the file somewhere safe, e.g. in your cloud storage.'"),
    ("msg='Speichere …'", "msg='Saving …'"),
    ("'Speichern fehlgeschlagen ('+(e&&(e.code||e.message)||e)+'). Änderungen bleiben in diesem Browser.'", "'Saving failed ('+(e&&(e.code||e.message)||e)+'). Changes stay in this browser.'"),
    ("msg='Datei angeboten: '+name", "msg='File offered: '+name"),
    ("msg='Download abgelehnt oder nicht möglich.'", "msg='Download refused or not possible.'"),
    ("'<p class=\"hint\">Kopiert.</p>'", "'<p class=\"hint\">Copied.</p>'"),
    ("'<p class=\"hint\">Kopieren nicht erlaubt. Markiere den Text und kopiere ihn selbst:</p>", "'<p class=\"hint\">Copying is not allowed here. Select the text and copy it yourself:</p>"),

    # Prepare: fields and lists
    ("kind==='pl'?'Spielerwissen (darf auf den TV)':kind==='sec'?'SL-Geheimnis (nur für dich)':label", "kind==='pl'?'Player knowledge (may go on the TV)':kind==='sec'?'GM secret (only for you)':label"),
    ("title=\"${o?'Zuklappen':'Aufklappen und bearbeiten'}\">${o?'Zuklappen ▴':(lbl||'Bearbeiten')+' ▾'}", "title=\"${o?'Collapse':'Expand and edit'}\">${o?'Collapse ▴':(lbl||'Edit')+' ▾'}"),
    ("title=\"Auf- oder zuklappen\"`:''}>${esc(title)||'<i>ohne Titel</i>'}", "title=\"Expand or collapse\"`:''}>${esc(title)||'<i>untitled</i>'}"),
    ("title=\"Kanon ist nur, was du bestätigt hast\">${k?'Kanon':'Vorschlag'}", "title=\"Only what you have confirmed is canon\">${k?'Canon':'Idea'}"),
    ("aria-label=\"nach oben\" title=\"nach oben\"", "aria-label=\"move up\" title=\"move up\""),
    ("aria-label=\"nach unten\" title=\"nach unten\"", "aria-label=\"move down\" title=\"move down\""),
    ("${armed===it.id?'Wirklich löschen?':'Löschen'}", "${armed===it.id?'Really delete?':'Delete'}"),
    ("[it.read?'Vorlesetext':'',it.player?'Spielerwissen':'',it.secret?'SL-Geheimnis':'',it.img?'Bild':''",
     "[it.read?'Read-aloud text':'',it.player?'Player knowledge':'',it.secret?'GM secret':'',it.img?'Image':''"),
    ("'<p class=\"hint\">Noch leer. „Bearbeiten“ öffnet die Felder.</p>'", "'<p class=\"hint\">Still empty. “Edit” opens the fields.</p>'"),
    ("c==='scenes'?'Szene':c==='npcs'?'NSC':c==='encounters'?'Begegnung':'Beute'", "c==='scenes'?'Scene':c==='npcs'?'NPC':c==='encounters'?'Encounter':'Loot'"),
    ("<div class=\"empty\">Noch nichts angelegt.<br><br>", "<div class=\"empty\">Nothing here yet.<br><br>"),
    ("data-e=\"${it.id}\">⚔ In den Kampf</button>", "data-e=\"${it.id}\">⚔ To combat</button>"),
    ("${allOpen?'Alle zuklappen ▴':'Alle aufklappen ▾'}</button></p>`:''}<div class=\"grid", "${allOpen?'Collapse all ▴':'Expand all ▾'}</button></p>`:''}<div class=\"grid"),
    ("[['title','Titel'],['place','Ort'],['goal','Ziel / Spannung'],['read','Vorlesetext','a'],['player','Spielerwissen','pl'],['secret','SL-Geheimnis','sec'],['outcomes','Mögliche Ausgänge','a']]",
     "[['title','Title'],['place','Place'],['goal','Goal / tension'],['read','Read-aloud text','a'],['player','Player knowledge','pl'],['secret','GM secret','sec'],['outcomes','Possible outcomes','a']]"),
    ("[['name','Name'],['role','Rolle'],['motive','Motivation','a'],['voice','Stimme & Auftreten','a'],['player','Spielerwissen','pl'],['secret','SL-Geheimnis','sec']]",
     "[['name','Name'],['role','Role'],['motive','Motivation','a'],['voice','Voice & manner','a'],['player','Player knowledge','pl'],['secret','GM secret','sec']]"),
    ("title:'Neue Szene'", "title:'New scene'"), ("name:'Neuer NSC'", "name:'New NPC'"), ("title:'Neue Begegnung'", "title:'New encounter'"),
    ("title:'Neue Sitzung'", "title:'New session'"),
    ("{perm:'Permanent',cons:'Verbrauchsgut',cur:'Währung'}", "{perm:'Permanent',cons:'Consumable',cur:'Currency'}"),
    ("{'0':'normal','1':'Elite (+1)','-1':'Schwach (−1)'}", "{'0':'normal','1':'Elite (+1)','-1':'Weak (−1)'}"),
    ("[['Trivial','Trivial',40,10],['Niedrig','Low',60,15],['Moderat','Moderate',80,20],['Schwer','Severe',120,30],['Extrem','Extreme',160,40]]",
     "[['Trivial','Trivial',40,10],['Low','Low',60,15],['Moderate','Moderate',80,20],['Severe','Severe',120,30],['Extreme','Extreme',160,40]]"),
    ("{de:'Über Extrem',en:'beyond Extreme'}", "{de:'Beyond Extreme',en:'beyond Extreme'}"),

    # Encounters
    ("placeholder=\"z. B. Goblin-Krieger\" aria-label=\"Gegner\"", "placeholder=\"e.g. goblin warrior\" aria-label=\"Enemy\""),
    ("aria-label=\"Stufe\" style=\"width:5em\"></td>\n  <td><input type=\"number\" min=\"1\" max=\"30\"", "aria-label=\"Level\" style=\"width:5em\"></td>\n  <td><input type=\"number\" min=\"1\" max=\"30\""),
    ("aria-label=\"Anzahl\" style=\"width:4.5em\"", "aria-label=\"Count\" style=\"width:4.5em\""),
    ("[['hp','TP'],['ac','RK'],['per','Wahrn.']]", "[['hp','HP'],['ac','AC'],['per','Perc.']]"),
    ("[['hp','TP'],['ac','RK'],['per','Init.']]", "[['hp','HP'],['ac','AC'],['per','Init.']]"),
    ("aria-label=\"Variante\"", "aria-label=\"Variant\""),
    ("aria-label=\"Gegner entfernen\"", "aria-label=\"Remove enemy\""),
    ("placeholder=\"z. B. Fallgrube\" aria-label=\"Gefahr\"", "placeholder=\"e.g. hidden pit\" aria-label=\"Hazard\""),
    ("aria-label=\"Stufe\" style=\"width:5em\"></td><td></td>", "aria-label=\"Level\" style=\"width:5em\"></td><td></td>"),
    ("aria-label=\"Art\"><option value=\"einfach\" ${h.type!=='komplex'?'selected':''}>einfach</option><option value=\"komplex\" ${h.type==='komplex'?'selected':''}>komplex</option>",
     "aria-label=\"Type\"><option value=\"einfach\" ${h.type!=='komplex'?'selected':''}>simple</option><option value=\"komplex\" ${h.type==='komplex'?'selected':''}>complex</option>"),
    ("aria-label=\"Gefahr entfernen\"", "aria-label=\"Remove hazard\""),
    ("field('encounters',e.id,'title','Titel',0,e.title)}<label class=\"f\"><span>Szene</span>", "field('encounters',e.id,'title','Title',0,e.title)}<label class=\"f\"><span>Scene</span>"),
    ("<option value=\"\">– keine –</option>", "<option value=\"\">– none –</option>"),
    ("<th>Gegner / Gefahr</th><th>Stufe</th><th>Anzahl</th><th title=\"Trefferpunkte\">TP</th><th title=\"Rüstungsklasse\">RK</th><th title=\"Wahrnehmungsmodifikator (bei Gefahren: Heimlichkeit für die Initiative)\">Wahrn.</th><th>Variante / Art</th><th style=\"text-align:right\">EP</th>",
     "<th>Enemy / hazard</th><th>Level</th><th>Count</th><th title=\"Hit Points\">HP</th><th title=\"Armor Class\">AC</th><th title=\"Perception modifier (for hazards: Stealth for initiative)\">Perc.</th><th>Variant / type</th><th style=\"text-align:right\">XP</th>"),
    ("data-a=\"addcr\" data-e=\"${e.id}\">+ Gegner</button><button class=\"btn\" data-a=\"addhz\" data-e=\"${e.id}\">+ Gefahr (Hazard)</button>",
     "data-a=\"addcr\" data-e=\"${e.id}\">+ Enemy</button><button class=\"btn\" data-a=\"addhz\" data-e=\"${e.id}\">+ Hazard</button>"),
    ("'tactic','Taktik, Gelände, Stimmung'", "'tactic','Tactics, terrain, mood'"),
    ("v===null?'zu stark':(v*(+k.count||0))", "v===null?'too strong':(v*(+k.count||0))"),
    ("v===null?'zu stark':v}", "v===null?'too strong':v}"),
    ("<div class=\"big\"><b>${x} EP</b><strong>≈ ${t.de}</strong><span class=\"hint\" style=\"margin:0\">(${t.en}) · Gruppe: ${N()} SC, Stufe ${L()}</span></div>",
     "<div class=\"big\"><b>${x} XP</b><strong>≈ ${t.de}</strong><span class=\"hint\" style=\"margin:0\">Party: ${N()} PCs, level ${L()}</span></div>"),
    ("aria-label=\"${x} EP, Bedrohung ${t.de}\"", "aria-label=\"${x} XP, threat ${t.de}\""),
    ("Ein Gegner liegt mehr als 4 Stufen über der Gruppe. Die Regeln raten davon ab; er zählt hier nicht mit.", "An enemy is more than 4 levels above the party. The rules advise against it; it is not counted here."),
    ("Bei mindestens einem Gegner fehlt die Stufe; er zählt noch nicht mit. Die EP sind deshalb zu niedrig.", "At least one enemy has no level; it is not counted yet, so the XP are too low."),
    ("Bei manchen Gegnern fehlen TP oder RK. Sie kommen trotzdem in den Kampf, aber mit Platzhalterwerten und dem Hinweis „Werte fehlen“.", "Some enemies have no HP or AC. They still join combat, but with placeholder values and the note “stats missing”."),
    ("Budget für ${N()} SC: Grundbudget plus Anpassung je SC über 4. Elite zählt eine Stufe höher, Schwach eine niedriger; beim Übernehmen in den Kampf werden TP und RK nach den Elite-/Schwach-Regeln angepasst (<a href=\"${AON_ADJ}\">Bestiary S. 6</a>). Gefahren: einfache zählen ein Fünftel, komplexe wie ein Gegner gleicher Stufe. <a href=\"${AON_ENC}\">Quelle: Building Encounters, Core Rulebook (AoN)</a>",
     "Budget for ${N()} PCs: base budget plus the adjustment per PC above 4. Elite counts one level higher, weak one lower; when moved into combat, HP and AC are adjusted by the elite/weak rules (<a href=\"${AON_ADJ}\">Bestiary p. 6</a>). Hazards: simple ones count one fifth, complex ones like a creature of the same level. <a href=\"${AON_ENC}\">Source: Building Encounters, Core Rulebook (AoN)</a>"),

    # Loot
    ("placeholder=\"Gegenstand\" aria-label=\"Gegenstand\"", "placeholder=\"Item\" aria-label=\"Item\""),
    ("aria-label=\"Stufe\" style=\"width:5em\"></td>\n <td><select data-c=\"loot\"", "aria-label=\"Level\" style=\"width:5em\"></td>\n <td><select data-c=\"loot\""),
    ("data-f=\"kind\" aria-label=\"Art\"", "data-f=\"kind\" aria-label=\"Type\""),
    ("aria-label=\"Wert in GM\"", "aria-label=\"Value in gp\""),
    ("placeholder=\"Fundort / Szene\" aria-label=\"Fundort\"", "placeholder=\"Found where / scene\" aria-label=\"Found where\""),
    ("min-height:0\">verteilt</label>", "min-height:0\">handed out</label>"),
    ("${l.canon===false?'Vorschlag':'Kanon'}", "${l.canon===false?'Idea':'Canon'}"),
    ("aria-label=\"Entfernen\">${armed===l.id?'?':'×'}", "aria-label=\"Remove\">${armed===l.id?'?':'×'}"),
    ("<h3>Beute dieser Sitzung</h3>", "<h3>Loot of this session</h3>"),
    ("<th>Gegenstand</th><th>Stufe</th><th>Art</th><th>Wert (GM)</th><th>Fundort</th>", "<th>Item</th><th>Level</th><th>Type</th><th>Value (gp)</th><th>Found where</th>"),
    ("'<p class=\"empty\">Noch keine Beute eingetragen.</p>'", "'<p class=\"empty\">No loot entered yet.</p>'"),
    ("<b id=\"ltot\">${tot.toLocaleString('de-DE')} GM</b><strong>in dieser Sitzung</strong>", "<b id=\"ltot\">${tot.toLocaleString('en-US')} gp</b><strong>in this session</strong>"),
    ("Richtwert für die ganze Stufe ${lv} (nicht pro Sitzung), 4 SC: <b>${tr[0]} GM</b> Gesamtwert, davon ${tr[1]} GM Währung.${N()>4?` Für jeden weiteren SC kommen dazu: 1 permanenter Gegenstand (Stufe ${lv} oder ${lv+1}), 2 Verbrauchsgüter und ${tr[2]} GM.`:''}",
     "Guideline for the whole of level ${lv} (not per session), 4 PCs: <b>${tr[0]} gp</b> total value, of which ${tr[1]} gp in currency.${N()>4?` For each additional PC add: 1 permanent item (level ${lv} or ${lv+1}), 2 consumables and ${tr[2]} gp.`:''}"),
    ("Quelle: Treasure by Level, Core Rulebook (AoN)", "Source: Treasure by Level, Core Rulebook (AoN)"),
    ("Schatztabelle ist bisher nur für Stufe 1–5 hinterlegt. <a href=\"${AON_TR}\">Tabelle auf AoN</a>", "The treasure table is only included for levels 1–5 so far. <a href=\"${AON_TR}\">Table on AoN</a>"),
    ("<b>${esc(it[4])}</b> <span class=\"hint\">(${esc(it[3])})</span><br>", "<b>${esc(it[4])}</b><br>"),
    ("<td class=\"n\">Stufe ${it[0]}</td><td>${it[2]==='p'?'Permanent':'Verbrauchsgut'}</td><td class=\"n\">${it[1].toLocaleString('de-DE')} GM</td>",
     "<td class=\"n\">Level ${it[0]}</td><td>${it[2]==='p'?'Permanent':'Consumable'}</td><td class=\"n\">${it[1].toLocaleString('en-US')} gp</td>"),
    ("data-i=\"${i}\">Übernehmen</button></td></tr>`}", "data-i=\"${i}\">Take</button></td></tr>`}"),
    ("<h3>Item-Vorschläge für Stufe ${l}</h3><button class=\"btn\" data-a=\"roll\">Neu würfeln</button><button class=\"btn pri\" data-a=\"takeall\">Alle übernehmen</button>",
     "<h3>Item ideas for level ${l}</h3><button class=\"btn\" data-a=\"roll\">Reroll</button><button class=\"btn pri\" data-a=\"takeall\">Take all</button>"),
    ("Eine Auswahl nach den Gegenstandsstufen der Schatztabelle für ${N()} SC (Wert zusammen ${sum.toLocaleString('de-DE')} GM). Übernommenes landet oben als „Vorschlag“, bis du es auf „Kanon“ stellst.",
     "A selection following the item levels of the treasure table for ${N()} PCs (total value ${sum.toLocaleString('en-US')} gp). Taken items appear above as “Idea” until you set them to “Canon”."),
    ("Katalog durchsuchen (${CAT.length} Gegenstände, Stufe 1–5)", "Browse the catalogue (${CAT.length} items, levels 1–5)"),
    ("<span>Suche (ohne Suche: Stufe ${l-1} bis ${l+1})</span>", "<span>Search (without a search: levels ${l-1} to ${l+1})</span>"),
    ("placeholder=\"z. B. Heiltrank, Rune, Talisman\"", "placeholder=\"e.g. healing potion, rune, talisman\""),
    ("Stufen und Preise: Core Rulebook (Original-Regelwerk). Die deutschen Namen sind eigene Übersetzungen, nicht die offiziellen.", "Levels and prices: Core Rulebook (original rules)."),
    ("name:`${it[4]} (${it[3]})`", "name:`${it[4]}`"),
    ("name:`${r.item[4]} (${r.item[3]})`", "name:`${r.item[4]}`"),
    ("msg=its.length+' Gegenstand'+(its.length>1?'e':'')+' übernommen.'", "msg=its.length+' item'+(its.length>1?'s':'')+' taken.'"),

    # Markdown archive (folder names and headings in English)
    ("'ohne-namen'", "'unnamed'"),
    ("nsc:{dir:'nsc',fields:[['player',['spielerwissen'],'Spielerwissen'],['secret',['sl geheimnis','geheimnis'],'SL-Geheimnis'],['motive',['motivation'],'Motivation'],['voice',['stimme'],'Stimme & Auftreten'],['threads',['offene faden','faden'],'Offene Fäden'],['idea',['wiederauftritt','wieder auftauchen'],'Ideen für einen Wiederauftritt']]}",
     "nsc:{dir:'npcs',fields:[['player',['player knowledge'],'Player knowledge'],['secret',['gm secret','secret'],'GM secret'],['motive',['motivation'],'Motivation'],['voice',['voice'],'Voice & manner'],['threads',['open threads','threads'],'Open threads'],['idea',['return','comeback'],'Ideas for a return']]}"),
    ("ses:{dir:'sitzungen',fields:[['recap',['ruckblick'],'Rückblick für die Spieler'],['protocol',['protokoll','mitschrift'],'Protokoll']]}",
     "ses:{dir:'sessions',fields:[['recap',['recap'],'Recap for the players'],['protocol',['log','notes from play'],'Log']]}"),
    ("arMsg='Dein Browser kann keine Ordner öffnen. Bitte Chrome oder Edge nutzen.'", "arMsg='Your browser cannot open folders. Please use Chrome or Edge.'"),
    ("showDirectoryPicker({id:'kampagne',", "showDirectoryPicker({id:'campaign',"),
    ("arMsg='Ordner konnte nicht geöffnet werden: '+e.message", "arMsg='Could not open the folder: '+e.message"),
    ("arMsg='Zugriff nicht erlaubt.'", "arMsg='Access not allowed.'"),
    ("arMsg='Lese Ordner …'", "arMsg='Reading folder …'"),
    ("a.path.localeCompare(b.path,'de')", "a.path.localeCompare(b.path,'en')"),
    ("arMsg=`${arFiles.length} Markdown-Dateien gelesen aus „${arDir.name}“.`", "arMsg=`Read ${arFiles.length} Markdown files from “${arDir.name}”.`"),
    ("const f=arFindFile('nsc',n.name);", "const f=arFindFile('npcs',n.name);"),
    ("/(^|\\/)sitzungen\\//i.test(x.path)", "/(^|\\/)sessions\\//i.test(x.path)"),
    ("`---\\ntyp: nsc\\nname: ${o.name}\\nrolle: ${o.role||''}\\nstatus: ${o.canon===false?'vorschlag':'kanon'}\\nzustand: ${o.status||''}\\nbeziehung: ${o.rel||''}\\ngruppe: ${o.group||''}\\nzuletzt: ${o.seen||''}\\nsitzung: ${s.title}\\n---\\n\\n# ${o.name}\\n\\n## Motivation\\n\\n${o.motive||''}\\n\\n## Stimme & Auftreten\\n\\n${o.voice||''}\\n\\n## Spielerwissen\\n\\n${o.player||''}\\n\\n## SL-Geheimnis\\n\\n${o.secret||''}\\n\\n## Offene Fäden\\n\\n${o.threads||''}\\n\\n## Ideen für einen Wiederauftritt\\n\\n${o.idea||''}\\n`",
     "`---\\ntype: npc\\nname: ${o.name}\\nrole: ${o.role||''}\\nstatus: ${o.canon===false?'idea':'canon'}\\ncondition: ${o.status||''}\\nrelationship: ${o.rel||''}\\ngroup: ${o.group||''}\\nlast-seen: ${o.seen||''}\\nsession: ${s.title}\\n---\\n\\n# ${o.name}\\n\\n## Motivation\\n\\n${o.motive||''}\\n\\n## Voice & manner\\n\\n${o.voice||''}\\n\\n## Player knowledge\\n\\n${o.player||''}\\n\\n## GM secret\\n\\n${o.secret||''}\\n\\n## Open threads\\n\\n${o.threads||''}\\n\\n## Ideas for a return\\n\\n${o.idea||''}\\n`"),
    ("f.path.match(/^(.*?)(nsc|sitzungen|spielercharaktere|orte)\\//)", "f.path.match(/^(.*?)(npcs|sessions|player-characters|places)\\//)"),
    ("(r.kind==='nsc'?'nsc/'+arSlug(r.label)+'.md':'sitzungen/'+arSlug(r.label)+'.md')", "(r.kind==='nsc'?'npcs/'+arSlug(r.label)+'.md':'sessions/'+arSlug(r.label)+'.md')"),
    ("arMsg=`${base} gibt es schon – nichts überschrieben.`", "arMsg=`${base} already exists – nothing overwritten.`"),
    ("arMsg=`Neu angelegt: ${base}`", "arMsg=`Created: ${base}`"),
    ("arMsg=`„${r.lab}“ von ${r.label} aus dem Archiv ins Tool übernommen.`", "arMsg=`Took “${r.lab}” of ${r.label} from the archive into the tool.`"),
    ("arMsg=`${f.path} wurde inzwischen geändert. Bitte neu vergleichen.`", "arMsg=`${f.path} has changed in the meantime. Please compare again.`"),
    ("arMsg=`${f.path}: Abschnitt „${r.sec||r.lab}“ aktualisiert.`", "arMsg=`${f.path}: section “${r.sec||r.lab}” updated.`"),
    ("arMsg='Fehler: '+e.message", "arMsg='Error: '+e.message"),
    ("<th>Was</th><th>Im Tool</th><th>Im Archiv</th>", "<th>What</th><th>In the tool</th><th>In the archive</th>"),
    ("${r.kind==='nsc'?'NSC':'Sitzung'} fehlt im Archiv", "${r.kind==='nsc'?'NPC':'Session'} missing in the archive"),
    ("Noch keine Datei in ${r.kind==='nsc'?'nsc/':'sitzungen/'}", "No file yet in ${r.kind==='nsc'?'npcs/':'sessions/'}"),
    ("data-d=\"archiv\">Datei anlegen</button>", "data-d=\"archiv\">Create file</button>"),
    ("${esc(r.tv)||'<i>leer</i>'}", "${esc(r.tv)||'<i>empty</i>'}"),
    ("${esc(r.av)||'<i>leer</i>'}", "${esc(r.av)||'<i>empty</i>'}"),
    ("${r.av?'':'disabled'}>← ins Tool</button>", "${r.av?'':'disabled'}>← into the tool</button>"),
    ("${armed==='ar'+i?'Wirklich überschreiben?':'ins Archiv →'}", "${armed==='ar'+i?'Really overwrite?':'into the archive →'}"),
    ("'<p>Tool und Archiv stimmen bei NSCs, Rückblick und Protokoll überein.</p>'", "'<p>Tool and archive agree on NPCs, recap and log.</p>'"),
    ("<h3>Kampagnenordner (Markdown-Archiv)</h3>", "<h3>Campaign folder (Markdown archive)</h3>"),
    ("${arDir?'Neu einlesen':'Ordner verbinden'}", "${arDir?'Read again':'Connect folder'}"),
    ("data-a=\"arrecon\">Zuletzt genutzten Ordner</button>", "data-a=\"arrecon\">Last used folder</button>"),
    ("'Wähle deinen Kampagnenordner (den mit <code>nsc/</code>, <code>sitzungen/</code> …). Das Tool liest alle .md-Dateien und zeigt, wo Tool und Archiv voneinander abweichen. Geschrieben wird nur, wenn du auf einen Knopf drückst; vorhandener Text wird nur nach einer zweiten Bestätigung ersetzt, und dann nur der eine Abschnitt. Der Rest der Datei bleibt unverändert.':'Ordnerzugriff funktioniert nur in Chrome oder Edge mit der lokalen Datei.'",
     "'Choose your campaign folder (the one with <code>npcs/</code>, <code>sessions/</code> …). The tool reads all .md files and shows where tool and archive differ. Nothing is written until you press a button; existing text is only replaced after a second confirmation, and then only that one section. The rest of the file stays unchanged.':'Folder access only works in Chrome or Edge with the local file.'"),
    ("Archiv lesen (${arFiles.length} Dateien)", "Read the archive (${arFiles.length} files)"),
    ("placeholder=\"In allen Dateien suchen …\"", "placeholder=\"Search all files …\""),

    # Notes & archive
    ("'notes','Notizen, Ideen, Improvisation'", "'notes','Notes, ideas, improvisation'"),
    ("'Mitschrift aus dem Spiel (Stichpunkte für das Protokoll)'", "'Notes from play (bullet points for the log)'"),
    ("'recap','Rückblick für die Spieler'", "'recap','Recap for the players'"),
    ("<p class=\"hint\">Dieser Text ist Spielerwissen und später für den TV gedacht.</p>", "<p class=\"hint\">This text is player knowledge and meant for the TV.</p>"),
    ("<h3>Archiv und Sicherung</h3>", "<h3>Archive and backup</h3>"),
    ("Markdown für deinen Kampagnenordner (Spielerwissen und SL-Geheimnis getrennt), eine Sicherung aller Daten, oder eine Sicherung als HTML-Datei: das ganze Tool mit allen Texten, läuft ohne Internet. Bilder und Musik stecken nicht darin, sie liegen im Browser-Speicher.",
     "Markdown for your campaign folder (player knowledge and GM secrets kept apart), a backup of all data, or a backup as an HTML file: the whole tool with all texts, works without internet. Images and music are not included, they live in the browser storage."),
    ("data-a=\"md\">Sitzung als Markdown kopieren</button><button class=\"btn\" data-a=\"mddl\">… als .md-Datei</button><button class=\"btn\" data-a=\"json\">Sicherung (JSON) kopieren</button><button class=\"btn pri\" data-a=\"offline\">Sicherung als Datei (HTML)</button>",
     "data-a=\"md\">Copy session as Markdown</button><button class=\"btn\" data-a=\"mddl\">… as .md file</button><button class=\"btn\" data-a=\"json\">Copy backup (JSON)</button><button class=\"btn pri\" data-a=\"offline\">Backup as file (HTML)</button>"),
    ("<summary>Sicherung (JSON) einfügen</summary>", "<summary>Paste a backup (JSON)</summary>"),
    ("placeholder=\"JSON hier einfügen\"></textarea><p><button class=\"btn warn\" data-a=\"imp\">Einlesen</button>", "placeholder=\"Paste JSON here\"></textarea><p><button class=\"btn warn\" data-a=\"imp\">Import</button>"),
    ("Eine vollständige Sicherung ersetzt alle Sitzungen, Charaktere und Uhren. Ein reiner Kampfstand ersetzt nur den Kampf. Lade vorher lieber eine Sicherung herunter.",
     "A full backup replaces all sessions, characters and clocks. A combat-only state replaces only the combat. Better download a backup first."),
    ("(s.title||'sitzung')", "(s.title||'session')"),
    ("msg='Sicherung eingelesen. Speichern nicht vergessen.'", "msg='Backup imported.'"),
    ("msg='Kampfstand eingelesen.'", "msg='Combat state imported.'"),
    ("msg='Das war kein gültiges Sicherungs-JSON.'", "msg='That was not a valid backup JSON.'"),

    # Markdown export
    ("${sec('Spieltermin',s.date)}${sec('Golarion-Datum',s.golarion)}## Szenen\\n\\n", "${sec('Game date',s.date)}${sec('Golarion date',s.golarion)}## Scenes\\n\\n"),
    ("${c.canon===false?' (Vorschlag)':''}\\n\\n${sec('Ort',c.place)}${sec('Ziel',c.goal)}", "${c.canon===false?' (idea)':''}\\n\\n${sec('Place',c.place)}${sec('Goal',c.goal)}"),
    ("#### Spielerwissen\\n\\n${c.player||'–'}\\n\\n#### SL-Geheimnis\\n\\n${c.secret||'–'}\\n\\n${sec('Ausgänge',c.outcomes)}", "#### Player knowledge\\n\\n${c.player||'–'}\\n\\n#### GM secret\\n\\n${c.secret||'–'}\\n\\n${sec('Outcomes',c.outcomes)}"),
    ("o+=`## NSCs\\n\\n`;for(const n of s.npcs)o+=`### ${n.name}${n.canon===false?' (Vorschlag)':''}\\n\\n${sec('Rolle',n.role)}${sec('Motivation',n.motive)}${sec('Stimme',n.voice)}#### Spielerwissen\\n\\n${n.player||'–'}\\n\\n#### SL-Geheimnis\\n\\n${n.secret||'–'}\\n\\n`;",
     "o+=`## NPCs\\n\\n`;for(const n of s.npcs)o+=`### ${n.name}${n.canon===false?' (idea)':''}\\n\\n${sec('Role',n.role)}${sec('Motivation',n.motive)}${sec('Voice',n.voice)}#### Player knowledge\\n\\n${n.player||'–'}\\n\\n#### GM secret\\n\\n${n.secret||'–'}\\n\\n`;"),
    ("o+=`## Begegnungen (Gruppe: ${N()} SC, Stufe ${L()})\\n\\n`", "o+=`## Encounters (party: ${N()} PCs, level ${L()})\\n\\n`"),
    ("o+=`### ${e.title} – ${x} EP, ${threat(x).de}\\n\\n`", "o+=`### ${e.title} – ${x} XP, ${threat(x).de}\\n\\n`"),
    ("(Stufe ${k.level}${k.adj?', '+ADJ[k.adj]:''}${k.hp?`, TP ${k.hp}`:''}${k.ac?`, RK ${k.ac}`:''})", "(level ${k.level}${k.adj?', '+ADJ[k.adj]:''}${k.hp?`, HP ${k.hp}`:''}${k.ac?`, AC ${k.ac}`:''})"),
    ("`- Gefahr: ${h.name||'?'} (Stufe ${h.level}, ${h.type})`", "`- Hazard: ${h.name||'?'} (level ${h.level}, ${h.type==='komplex'?'complex':'simple'})`"),
    ("${sec('Taktik',e.tactic)}", "${sec('Tactics',e.tactic)}"),
    ("o+=`## Beute\\n\\n`+s.loot.map(l=>`- ${l.name||'?'} (${KIND[l.kind]}, Stufe ${l.level}, ${l.value} GM)${l.where?' – '+l.where:''}${l.canon===false?' (Vorschlag)':''}${l.given?' ✓ verteilt':''}`).join('\\n')+`\\n\\n## Notizen\\n\\n${s.notes||'–'}\\n\\n## Mitschrift\\n\\n${s.protocol||'–'}\\n\\n## Rückblick für Spieler\\n\\n${s.recap||'–'}\\n`",
     "o+=`## Loot\\n\\n`+s.loot.map(l=>`- ${l.name||'?'} (${KIND[l.kind]}, level ${l.level}, ${l.value} gp)${l.where?' – '+l.where:''}${l.canon===false?' (idea)':''}${l.given?' ✓ handed out':''}`).join('\\n')+`\\n\\n## Notes\\n\\n${s.notes||'–'}\\n\\n## Log\\n\\n${s.protocol||'–'}\\n\\n## Recap for the players\\n\\n${s.recap||'–'}\\n`"),

    # Media
    (">${m?'':'kein Bild'}</div>", ">${m?'':'no image'}</div>"),
    ("el.dataset.mk==='url'?'Link ungültig':'Bild nur im Browser, in dem es hinzugefügt wurde'", "el.dataset.mk==='url'?'invalid link':'image only in the browser where it was added'"),
    ("' <small class=\"hint\">(Link)</small>'", "' <small class=\"hint\">(link)</small>'"),
    ("aria-label=\"Titel entfernen\"", "aria-label=\"Remove track\""),
    ("<b>Bild für den TV</b><p class=\"hint\" style=\"margin:2px 0 8px\">Wird im Spiel groß auf dem Fernseher gezeigt. Große Fotos werden automatisch verkleinert.</p>",
     "<b>Image for the TV</b><p class=\"hint\" style=\"margin:2px 0 8px\">Shown large on the TV during play. Big photos are scaled down automatically.</p>"),
    ("<span class=\"btn fbtn\">Bild wählen …<input", "<span class=\"btn fbtn\">Choose image …<input"),
    ("data-a=\"imgdel\" data-id=\"${sc.id}\">Bild entfernen</button>", "data-a=\"imgdel\" data-id=\"${sc.id}\">Remove image</button>"),
    ("placeholder=\"oder Bild-Link einfügen (https://…) und Enter\"", "placeholder=\"or paste an image link (https://…) and press Enter\""),
    ("<b>Musik und Geräusche</b><p class=\"hint\" style=\"margin:2px 0 8px\">Audiodateien (mp3, m4a, wav) spielen im Spiel direkt aus dem Tool, in Schleife. Links (z. B. YouTube, Spotify) öffnen sich in einem neuen Tab.</p>",
     "<b>Music and sounds</b><p class=\"hint\" style=\"margin:2px 0 8px\">Audio files (mp3, m4a, wav) play right from the tool during play, looped. Links (e.g. YouTube, Spotify) open in a new tab.</p>"),
    ("<span class=\"btn fbtn\">Audiodatei wählen …<input", "<span class=\"btn fbtn\">Choose audio file …<input"),
    ("placeholder=\"oder Musik-Link einfügen (https://…) und Enter\"", "placeholder=\"or paste a music link (https://…) and press Enter\""),
    ("msg='Speichere Datei …'", "msg='Saving file …'"),
    ("msg='Datei gespeichert.'", "msg='File saved.'"),
    ("msg='Datei konnte nicht gespeichert werden ('+(e&&e.message||e)+'). Nimm Chrome oder einen Link.'", "msg='Could not save the file ('+(e&&e.message||e)+'). Use Chrome or a link.'"),
    ("msg='Audiodatei nicht gefunden. Sie liegt nur in dem Browser, in dem du sie hinzugefügt hast.'", "msg='Audio file not found. It only exists in the browser where you added it.'"),
    ("audName=m.name||'Musik'", "audName=m.name||'Music'"),
    ("msg='Abspielen nicht möglich.'", "msg='Cannot play this.'"),
    ("aria-label=\"Pause oder weiter\"", "aria-label=\"Pause or resume\""),
    ("aria-label=\"Stopp\"", "aria-label=\"Stop\""),
    ("aria-label=\"Lautstärke\"", "aria-label=\"Volume\""),
    ("msg='Bitte einen Link mit https:// einfügen.'", "msg='Please paste a link starting with https://.'"),

    # TV
    ("c.type==='s'||c.type==='v'?'kampfunfähig':'besiegt';const p=c.hp/c.max;return p>=1?'unverletzt':p>.5?'angeschlagen':p>.25?'verletzt':'schwer verletzt'",
     "c.type==='s'||c.type==='v'?'down':'defeated';const p=c.hp/c.max;return p>=1?'unhurt':p>.5?'bruised':p>.25?'wounded':'badly wounded'"),
    ("window.open(location.href.split('#')[0]+'#tv','sl-zentrale-tv'", "window.open(location.href.split('#')[0]+'#tv','gm-console-tv'"),
    ("msg='Das TV-Fenster ließ sich hier nicht öffnen. Es funktioniert in der lokalen Datei im Browser; erlaube dort Pop-ups für die Datei.'", "msg='The TV window could not be opened here. It works with the local file in the browser; allow pop-ups for the file there.'"),
    ("msg='TV-Fenster offen: auf den Fernseher ziehen und dort „Vollbild“ klicken.'", "msg='TV window open: drag it to the TV and click “Full screen” there.'"),
    ("document.title='SL-Zentrale · TV'", "document.title='GM Console · TV'"),
    ("<div class=\"tvhelp\">Warte auf die SL-Zentrale …<br>Dieses Fenster auf den Fernseher ziehen und „Vollbild“ klicken.</div></div></div><button class=\"tvfs\" id=\"fs\">Vollbild</button>",
     "<div class=\"tvhelp\">Waiting for the GM Console …<br>Drag this window to the TV and click “Full screen”.</div></div></div><button class=\"tvfs\" id=\"fs\">Full screen</button>"),
    ("'<div class=\"tvhelp\">Noch keine Karte hinterlegt.</div>'", "'<div class=\"tvhelp\">No map added yet.</div>'"),
    ("<div class=\"tvrb\"><h1>Was bisher geschah</h1>", "<div class=\"tvrb\"><h1>Previously on …</h1>"),
    ("'<i>Noch kein Rückblick geschrieben.</i>'", "'<i>No recap written yet.</i>'"),
    ("<div class=\"tvr\">Runde ${d.round}</div>", "<div class=\"tvr\">Round ${d.round}</div>"),
    ("`${r.hp}/${r.max} TP`", "`${r.hp}/${r.max} HP`"),

    # Characters
    ("['speed',7.5]", "['speed',25]"),
    ("(k,t)=>`<label>${t}<input type=\"number\"", "(k,t)=>`<label>${t}<input type=\"number\""),
    ("${hp}/${mx} TP${+p.tmp?` <small>+${p.tmp} temp.</small>`:''}", "${hp}/${mx} HP${+p.tmp?` <small>+${p.tmp} temp.</small>`:''}"),
    ("aria-label=\"Zustand hinzufügen\" data-pcadd=\"${p.id}\"><option value=\"\">+ Zustand …</option>", "aria-label=\"Add condition\" data-pcadd=\"${p.id}\"><option value=\"\">+ Condition …</option>"),
    ("title=\"Auf- oder zuklappen\">${esc(p.name)||'<i>ohne Namen</i>'}", "title=\"Expand or collapse\">${esc(p.name)||'<i>unnamed</i>'}"),
    ("${armed===p.id?'Wirklich löschen?':'Löschen'}", "${armed===p.id?'Really delete?':'Delete'}"),
    ("Stufe <b>${esc(p.lvl)}</b> · RK <b>${p.ac===''?'–':esc(p.ac)}</b> · Wahrn. <b>${sg(p.per)}</b> · Zäh <b>${sg(p.fort)}</b> · Ref <b>${sg(p.ref)}</b> · Wil <b>${sg(p.will)}</b>${p.speed!==''?` · ${esc(p.speed)} m`:''}${p.dc!==''?` · Klassen-SG <b>${esc(p.dc)}</b>`:''}",
     "Level <b>${esc(p.lvl)}</b> · AC <b>${p.ac===''?'–':esc(p.ac)}</b> · Perc. <b>${sg(p.per)}</b> · Fort <b>${sg(p.fort)}</b> · Ref <b>${sg(p.ref)}</b> · Will <b>${sg(p.will)}</b>${p.speed!==''?` · ${esc(p.speed)} ft`:''}${p.dc!==''?` · class DC <b>${esc(p.dc)}</b>`:''}"),
    ("field('pcs',p.id,'player','Spieler/in',0,p.player)}</div>${field('pcs',p.id,'cls','Volk und Klasse',0,p.cls)}", "field('pcs',p.id,'player','Player',0,p.player)}</div>${field('pcs',p.id,'cls','Ancestry and class',0,p.cls)}"),
    ("${f('lvl','Stufe')}${f('hp','TP aktuell')}${f('max','TP max')}${f('tmp','Temp. TP')}${f('ac','RK')}${f('per','Wahrnehmung')}${f('fort','Zähigkeit')}${f('ref','Reflex')}${f('will','Wille')}${f('speed','Bewegung (m)')}${f('dc','Klassen-SG')}",
     "${f('lvl','Level')}${f('hp','HP current')}${f('max','HP max')}${f('tmp','Temp. HP')}${f('ac','AC')}${f('per','Perception')}${f('fort','Fortitude')}${f('ref','Reflex')}${f('will','Will')}${f('speed','Speed (ft)')}${f('dc','Class DC')}"),
    ("'notes','Notizen: Fertigkeiten, Angriffe, Ausrüstung, Besonderes'", "'notes','Notes: skills, attacks, gear, specials'"),
    ("<h3 style=\"font-size:24px\">Spielercharaktere</h3>", "<h3 style=\"font-size:24px\">Player characters</h3>"),
    ("${allOpen?'Alle zuklappen ▴':'Alle aufklappen ▾'}</button>`:''}<button class=\"btn\" data-a=\"fullhp\">Alle auf volle TP</button><button class=\"btn pri\" data-a=\"addpc\">+ Spielercharakter</button>",
     "${allOpen?'Collapse all ▴':'Expand all ▾'}</button>`:''}<button class=\"btn\" data-a=\"fullhp\">Everyone to full HP</button><button class=\"btn pri\" data-a=\"addpc\">+ Player character</button>"),
    ("Die Werte von den Papierbögen. Sie gelten überall: Beim Kampfstart kommen alle SC mit aktuellen TP und Zuständen in die Initiative, und jeder Treffer im Kampf landet sofort wieder hier.${inF?' <b>Gerade läuft ein Kampf: Änderungen hier erscheinen dort sofort.</b>':''}",
     "The values from the character sheets. They are used everywhere: when combat starts, all PCs join the initiative with their current HP and conditions, and every hit in combat lands right back here.${inF?' <b>A combat is running: changes here show up there immediately.</b>':''}"),
    ("'<p class=\"empty\">Noch keine Spielercharaktere.</p>'", "'<p class=\"empty\">No player characters yet.</p>'"),
    ("`<p class=\"hint warn\">Hinweis: ${S.pcs.length} SC eingetragen, die Spielerzahl steht aber auf ${N()}. Die Bedrohungsrechnung nutzt die Spielerzahl.</p>`",
     "`<p class=\"hint warn\">Note: ${S.pcs.length} PCs entered, but the number of players is set to ${N()}. The threat calculation uses the number of players.</p>`"),
    ("'<p class=\"hint warn\">Bei einigen SC fehlen RK, Wahrnehmung oder Rettungswürfe. Bis du sie einträgst, rechnet der Kampf mit RK 10 und Wahrnehmung +0.</p>'",
     "'<p class=\"hint warn\">Some PCs are missing AC, Perception or saves. Until you enter them, combat uses AC 10 and Perception +0.</p>'"),
    ("/^Spielercharakter \\d/.test(p.name))?'<p class=\"hint\">Die Einträge „Spielercharakter 1–5“ sind Platzhalter mit Beispielwerten. Trag die echten Namen und Werte ein.</p>'",
     "/^Player character \\d/.test(p.name))?'<p class=\"hint\">The entries “Player character 1–5” are placeholders with sample values. Enter the real names and values.</p>'"),
    ("name:'Neuer SC',player:'',cls:'',lvl:L(),hp:20,max:20,tmp:0,ac:16,per:5,fort:'',ref:'',will:'',speed:7.5", "name:'New PC',player:'',cls:'',lvl:L(),hp:20,max:20,tmp:0,ac:16,per:5,fort:'',ref:'',will:'',speed:25"),

    # Play
    ("'ohne Titel'}</b>${x.place?", "'untitled'}</b>${x.place?"),
    ("'<p class=\"empty\">Diese Sitzung hat noch keine Szenen.</p>'", "'<p class=\"empty\">This session has no scenes yet.</p>'"),
    ("${+k.adj===1?' (Elite)':+k.adj===-1?' (schwach)':''}", "${+k.adj===1?' (elite)':+k.adj===-1?' (weak)':''}"),
    ("esc(h.name||'Gefahr')", "esc(h.name||'hazard')"),
    ("data-e=\"${e.id}\">Kampf starten</button><button class=\"btn\" data-a=\"fightadd\" data-e=\"${e.id}\">Zum Kampf dazu</button>", "data-e=\"${e.id}\">Start combat</button><button class=\"btn\" data-a=\"fightadd\" data-e=\"${e.id}\">Add to combat</button>"),
    ("${sc.done?'checked':''} style=\"width:20px;height:20px\">erledigt</label>", "${sc.done?'checked':''} style=\"width:20px;height:20px\">done</label>"),
    ("style=\"text-decoration:none;display:inline-flex;align-items:center\">Bearbeiten</a>", "style=\"text-decoration:none;display:inline-flex;align-items:center\">Edit</a>"),
    ("`<b>Ort:</b> ${esc(sc.place)}`", "`<b>Place:</b> ${esc(sc.place)}`"),
    ("`<b>Ziel:</b> ${esc(sc.goal)}`", "`<b>Goal:</b> ${esc(sc.goal)}`"),
    ("${tvText?'Spielerwissen auf dem TV: an':'Spielerwissen auf dem TV: aus'}", "${tvText?'Player knowledge on the TV: on':'Player knowledge on the TV: off'}"),
    ("esc(m.name||'Musik')", "esc(m.name||'Music')"),
    ("${box('Spielerwissen',sc.player,'pl')}${box('SL-Geheimnis',sc.secret,'sec')}</div>\n  ${box('Mögliche Ausgänge',sc.outcomes,'')}", "${box('Player knowledge',sc.player,'pl')}${box('GM secret',sc.secret,'sec')}</div>\n  ${box('Possible outcomes',sc.outcomes,'')}"),
    ("<p class=\"hint\">Diese Szene steht auf dem TV, solange „TV: Szene“ gewählt ist.</p>", "<p class=\"hint\">This scene is on the TV while “TV: Scene” is selected.</p>"),
    ("'<div class=\"empty\">Leg in „Vorbereiten → Szenen“ die erste Szene an.</div>'", "'<div class=\"empty\">Create the first scene under “Prepare → Scenes”.</div>'"),
    ("`<p><b>Stimme:</b> ${esc(n.voice)}</p>`", "`<p><b>Voice:</b> ${esc(n.voice)}</p>`"),
    ("`<p><b>Will:</b> ${esc(n.motive)}</p>`", "`<p><b>Wants:</b> ${esc(n.motive)}</p>`"),
    ("<b>Spieler wissen:</b>", "<b>Players know:</b>"),
    ("<b>Geheim:</b>", "<b>Secret:</b>"),
    ("'<p class=\"hint\">Keine NSCs in dieser Sitzung.</p>'", "'<p class=\"hint\">No NPCs in this session.</p>'"),
    ("<aside class=\"stick\"><h2>Szenen</h2>", "<aside class=\"stick\"><h2>Scenes</h2>"),
    ("<h2 style=\"margin-top:16px\">Weitere Begegnungen</h2>", "<h2 style=\"margin-top:16px\">Other encounters</h2>"),
    ("<h3>Karte</h3><button class=\"btn${tvMode==='karte'?' pri':''}\" data-a=\"tvm\" data-m=\"karte\">Auf den TV</button>", "<h3>Map</h3><button class=\"btn${tvMode==='karte'?' pri':''}\" data-a=\"tvm\" data-m=\"karte\">On the TV</button>"),
    ("'<p class=\"hint\">Noch keine Karte.</p>'}<span class=\"btn fbtn\" style=\"margin-top:8px\">Karte wählen …", "'<p class=\"hint\">No map yet.</p>'}<span class=\"btn fbtn\" style=\"margin-top:8px\">Choose map …"),
    ("<h3>Rückblick</h3><button class=\"btn${tvMode==='rueckblick'?' pri':''}\" data-a=\"tvm\" data-m=\"rueckblick\">Auf den TV</button>", "<h3>Recap</h3><button class=\"btn${tvMode==='rueckblick'?' pri':''}\" data-a=\"tvm\" data-m=\"rueckblick\">On the TV</button>"),
    ("`<p class=\"hint\" style=\"margin:0\">Zeigt den Rückblick aus „${esc(r.title)}“. Nur Spielerwissen.</p>`:'<p class=\"hint\" style=\"margin:0\">Noch kein Rückblick. Schreib ihn unter „Notizen & Archiv → Rückblick für die Spieler“.</p>'",
     "`<p class=\"hint\" style=\"margin:0\">Shows the recap from “${esc(r.title)}”. Player knowledge only.</p>`:'<p class=\"hint\" style=\"margin:0\">No recap yet. Write it under “Notes & archive → Recap for the players”.</p>'"),
    ("<article class=\"card\"><h2>Kalender</h2>", "<article class=\"card\"><h2>Calendar</h2>"),
    ("<article class=\"card\"><h2>Fraktionsuhren</h2>${clockMini()}", "<article class=\"card\"><h2>Faction clocks</h2>${clockMini()}"),
    ("<article class=\"card\"><h2>NSCs</h2>${npcs}", "<article class=\"card\"><h2>NPCs</h2>${npcs}"),
    ("`<p style=\"margin:0\"><b>Golarion-Datum:</b> ${esc(s.golarion)}</p>`", "`<p style=\"margin:0\"><b>Golarion date:</b> ${esc(s.golarion)}</p>`"),
    ("'Mitschrift (Stichpunkte, landen in „Notizen & Archiv“)'", "'Notes from play (bullet points, they end up in “Notes & archive”)'"),
    ("<summary>Vorbereitete Notizen</summary>", "<summary>Prepared notes</summary>"),

    # Combat
    ("name=String(k.name||(haz?'Gefahr':'Gegner'))", "name=String(k.name||(haz?'Hazard':'Enemy'))"),
    ("name='Elite-'+name", "name='Elite '+name"),
    ("name=name+' (schwach)'", "name=name+' (weak)'"),
    ("flog('Vorheriger Kampf ersetzt. „Rückgängig“ holt ihn zurück.',1)", "flog('Previous combat replaced. “Undo” brings it back.',1)"),
    ("flog(`Gefahr bereit: ${h.name||'Gefahr'} (Stufe ${h.level}). Einfache Gefahren lösen einmal aus und brauchen keine Initiative.`,1)", "flog(`Hazard ready: ${h.name||'hazard'} (level ${h.level}). Simple hazards trigger once and need no initiative.`,1)"),
    ("`Kampf „${e.title}“ beginnt: ${n0} Gegner, ${S.pcs.length} SC. SC-Initiative eintragen, dann „Sortieren“.`:`${n0} Gegner aus „${e.title}“ kommen dazu.`",
     "`Combat “${e.title}” begins: ${n0} enemies, ${S.pcs.length} PCs. Enter PC initiative, then “Sort”.`:`${n0} enemies from “${e.title}” join.`"),
    ("`Kampf${title?` „${title}“`:''} beendet. TP und bleibende Zustände von ${n} SC stehen auf den Charakterbögen; Kampfzustände wie „Liegend“ wurden entfernt.`",
     "`Combat${title?` “${title}”`:''} ended. HP and lasting conditions of ${n} PCs are on the character sheets; combat conditions such as “prone” were removed.`"),
    ("flog(`${c.name} ist betäubt: verliert ${lost} Aktion(en).`,1)", "flog(`${c.name} is stunned: loses ${lost} action(s).`,1)"),
    ("flog(`${c.name} ist verlangsamt ${sl}: ${a} Aktion(en).`,1)", "flog(`${c.name} is slowed ${sl}: ${a} action(s).`,1)"),
    ("flog(`${c.name}: Genesungswurf, Flachwurf SG ${10+c.cond.sterbend}.`,1)", "flog(`${c.name}: recovery check, DC ${10+c.cond.sterbend} flat check.`,1)"),
    ("flog(`${c.name}: ${c.cond.fortlaufend} fortlaufender Schaden, dann Flachwurf SG 15.`,1)", "flog(`${c.name}: ${c.cond.fortlaufend} persistent damage, then DC 15 flat check.`,1)"),
    ("flog(`${c.name}: Verängstigt sinkt auf ${c.cond.veraengstigt||0}.`)", "flog(`${c.name}: frightened drops to ${c.cond.veraengstigt||0}.`)"),
    ("flog('Neue Runde.')", "flog('New round.')"),
    ("flog(`${fcur().name} ist am Zug.`)", "flog(`${fcur().name}'s turn.`)"),
    ("flog(`${x.name} würfelt Initiative: ${x.ini}.`)", "flog(`${x.name} rolls initiative: ${x.ini}.`)"),
    ("flog(`${c.name} erleidet ${n} Schaden (${c.hp}/${c.max}).`)", "flog(`${c.name} takes ${n} damage (${c.hp}/${c.max}).`)"),
    ("flog(`${c.name} ist besiegt.`,1)", "flog(`${c.name} is defeated.`,1)"),
    ("flog(`⚙ ${c.name} fällt: Sterbend ${d} (bei krit. Treffer +1 manuell).`,1)", "flog(`⚙ ${c.name} falls: dying ${d} (on a critical hit add +1 by hand).`,1)"),
    ("flog(`${c.name}: Schaden bei 0 TP, Sterbend ${c.cond.sterbend}.`,1)", "flog(`${c.name}: damage at 0 HP, dying ${c.cond.sterbend}.`,1)"),
    ("flog(`${c.name} ist tot.`,1)", "flog(`${c.name} is dead.`,1)"),
    ("flog(`${c.name} heilt ${c.hp-was} TP (${c.hp}/${c.max}).`)", "flog(`${c.name} heals ${c.hp-was} HP (${c.hp}/${c.max}).`)"),
    ("flog(`⚙ ${c.name} stabil: Verwundet ${c.cond.verwundet}, bleibt bewusstlos bis Aufwachen.`,1)", "flog(`⚙ ${c.name} is stable: wounded ${c.cond.verwundet}, stays unconscious until waking up.`,1)"),
    ("{g:['Gegner','fo'],s:['SC','s'],v:['Verbündet',''],h:['Gefahr','w']}", "{g:['Enemy','fo'],s:['PC','s'],v:['Ally',''],h:['Hazard','w']}"),
    ("title=\"Regel nachlesen\"", "title=\"Look up the rule\""),
    ("aria-label=\"${esc(d[1])} senken\"", "aria-label=\"lower ${esc(d[1])}\""),
    ("aria-label=\"${esc(d[1])} erhöhen\"", "aria-label=\"raise ${esc(d[1])}\""),
    ("aria-label=\"${esc(d[1])} entfernen\"", "aria-label=\"remove ${esc(d[1])}\""),
    ("aria-label=\"Aktion ${a+1}\" title=\"Aktion ${a+1}: anklicken, wenn verbraucht\"", "aria-label=\"Action ${a+1}\" title=\"Action ${a+1}: click when used\""),
    ("aria-label=\"Initiative\" title=\"Initiative\" placeholder=\"Ini\"", "aria-label=\"Initiative\" title=\"Initiative\" placeholder=\"Init\""),
    ("title=\"In der Begegnung fehlten TP oder RK: Platzhalter, bitte prüfen\">Werte fehlen</span>", "title=\"HP or AC were missing in the encounter: placeholders, please check\">stats missing</span>"),
    ("<span class=\"tag fo\">besiegt</span>", "<span class=\"tag fo\">defeated</span>"),
    ("title=\"Wird auf dem TV nicht gezeigt\">TV aus</span>", "title=\"Not shown on the TV\">TV off</span>"),
    ("<span class=\"stt\">Stufe ${c.lvl} · RK <b>${c.ac}</b> · Wahrn. ${c.per>=0?'+':''}${c.per}${p&&p.fort!==''?` · Zäh ${sg(p.fort)} · Ref ${sg(p.ref)} · Wil ${sg(p.will)}`:''}</span>",
     "<span class=\"stt\">Level ${c.lvl} · AC <b>${c.ac}</b> · Perc. ${c.per>=0?'+':''}${c.per}${p&&p.fort!==''?` · Fort ${sg(p.fort)} · Ref ${sg(p.ref)} · Will ${sg(p.will)}`:''}</span>"),
    ("<span class=\"hpt\">${c.hp}/${c.max} TP${c.tmp?", "<span class=\"hpt\">${c.hp}/${c.max} HP${c.tmp?"),
    ("aria-label=\"Wert für ${esc(c.name)}\" title=\"Zahl eintippen, dann Schaden (oder Enter) bzw. Heilen\"><button class=\"btn\" data-x=\"dmg\" style=\"color:var(--red)\">Schaden</button><button class=\"btn\" data-x=\"heal\" style=\"color:var(--hp)\">Heilen</button>",
     "aria-label=\"Value for ${esc(c.name)}\" title=\"Type a number, then Damage (or Enter) or Heal\"><button class=\"btn\" data-x=\"dmg\" style=\"color:var(--red)\">Damage</button><button class=\"btn\" data-x=\"heal\" style=\"color:var(--hp)\">Heal</button>"),
    ("aria-label=\"Reaktion\" title=\"Reaktion: anklicken, wenn verbraucht\"", "aria-label=\"Reaction\" title=\"Reaction: click when used\""),
    ("<select aria-label=\"Zustand hinzufügen\" data-x=\"addc\"><option value=\"\">+ Zustand</option>", "<select aria-label=\"Add condition\" data-x=\"addc\"><option value=\"\">+ Condition</option>"),
    ("aria-label=\"Weitere Aktionen für ${esc(c.name)}\" title=\"Weitere Aktionen\"", "aria-label=\"More actions for ${esc(c.name)}\" title=\"More actions\""),
    ("data-x=\"tmp\">Eingetippten Wert als temporäre TP</button><button class=\"btn ghost\" data-x=\"up\">▲ In der Reihenfolge nach oben</button><button class=\"btn ghost\" data-x=\"dn\">▼ In der Reihenfolge nach unten</button>",
     "data-x=\"tmp\">Typed value as temporary HP</button><button class=\"btn ghost\" data-x=\"up\">▲ Move up in the order</button><button class=\"btn ghost\" data-x=\"dn\">▼ Move down in the order</button>"),
    ("${c.tvoff?'Auf dem TV zeigen':'Auf dem TV verbergen'}</button><button class=\"btn ghost warn\" data-x=\"del\">Aus dem Kampf entfernen</button>", "${c.tvoff?'Show on the TV':'Hide on the TV'}</button><button class=\"btn ghost warn\" data-x=\"del\">Remove from combat</button>"),
    ("'<details class=\"fsec\"><summary>Begegnung aus der Vorbereitung übernehmen</summary>':'<h2>Begegnung aus der Vorbereitung übernehmen</h2>'", "'<details class=\"fsec\"><summary>Take an encounter from your prep</summary>':'<h2>Take an encounter from your prep</h2>'"),
    ("aria-label=\"Begegnung\">${opts}", "aria-label=\"Encounter\">${opts}"),
    ("${hasFoes&&armed!=='newfight'?'Neuen Kampf starten':hasFoes?'Laufenden Kampf wirklich ersetzen?':'Kampf starten'}</button><button class=\"btn\" data-a=\"fightsel\" data-m=\"add\">Zum laufenden Kampf dazu</button>",
     "${hasFoes&&armed!=='newfight'?'Start new combat':hasFoes?'Really replace the running combat?':'Start combat'}</button><button class=\"btn\" data-a=\"fightsel\" data-m=\"add\">Add to running combat</button>"),
    ("„Kampf starten“ holt die ${S.pcs.length} SC aus „Gruppe“ mit ihren aktuellen TP dazu. Komplexe Gefahren kommen mit in die Initiative.", "“Start combat” brings in the ${S.pcs.length} PCs from “Characters” with their current HP. Complex hazards join the initiative too."),
    ("'<p class=\"hint\" style=\"margin:0\">Noch keine Begegnungen vorbereitet. Leg sie unter „Vorbereiten → Begegnungen“ an.</p>'", "'<p class=\"hint\" style=\"margin:0\">No encounters prepared yet. Create them under “Prepare → Encounters”.</p>'"),
    ("'<div class=\"empty\">Noch niemand im Kampf. Oben eine Begegnung übernehmen oder unten Teilnehmer hinzufügen.</div>'", "'<div class=\"empty\">No one in combat yet. Take an encounter above or add combatants below.</div>'"),
    ("Automatik mit ⚙: Verängstigt sinkt am Zugende, Verlangsamt/Betäubt/Beschleunigt ändern die Aktionen, 0 TP setzt bei SC Sterbend. Leertaste: nächster Zug, Strg+Z: rückgängig.",
     "Automatic with ⚙: frightened drops at the end of the turn, slowed/stunned/quickened change the actions, 0 HP makes PCs dying. Space bar: next turn, Ctrl+Z: undo."),
    ("<summary>Teilnehmer von Hand hinzufügen</summary>", "<summary>Add combatants by hand</summary>"),
    ("<label>Name<input id=\"fn\" required placeholder=\"z. B. Goblin-Krieger\"></label>", "<label>Name<input id=\"fn\" required placeholder=\"e.g. goblin warrior\"></label>"),
    ("<label>Art<select id=\"ft\"><option value=\"g\">Gegner</option><option value=\"s\">Spielercharakter</option><option value=\"v\">Verbündeter</option><option value=\"h\">Gefahr</option></select></label>",
     "<label>Type<select id=\"ft\"><option value=\"g\">Enemy</option><option value=\"s\">Player character</option><option value=\"v\">Ally</option><option value=\"h\">Hazard</option></select></label>"),
    ("<label>Stufe<input id=\"fl\" type=\"number\" value=\"0\"></label><label>Initiative<input id=\"fi\" type=\"number\" placeholder=\"Wurf\"></label>", "<label>Level<input id=\"fl\" type=\"number\" value=\"0\"></label><label>Initiative<input id=\"fi\" type=\"number\" placeholder=\"Roll\"></label>"),
    ("<label>TP max<input id=\"fh\" type=\"number\" value=\"10\"></label><label>RK<input id=\"fa\" type=\"number\" value=\"15\"></label>", "<label>HP max<input id=\"fh\" type=\"number\" value=\"10\"></label><label>AC<input id=\"fa\" type=\"number\" value=\"15\"></label>"),
    ("<label>Wahrn.<input id=\"fp\" type=\"number\" value=\"5\"></label><label>Anzahl<input id=\"fc\" type=\"number\" value=\"1\" min=\"1\" max=\"12\"></label>", "<label>Perc.<input id=\"fp\" type=\"number\" value=\"5\"></label><label>Count<input id=\"fc\" type=\"number\" value=\"1\" min=\"1\" max=\"12\"></label>"),
    ("style=\"align-self:end\">Hinzufügen</button>", "style=\"align-self:end\">Add</button>"),
    ("Bei Anzahl &gt; 1 werden die Kopien durchnummeriert. Leere Initiative wird beim Sortieren mit W20 + Wahrnehmung gewürfelt.", "With a count &gt; 1 the copies are numbered. Empty initiative is rolled as d20 + Perception when sorting."),
    ("<h3>Protokoll</h3>${k.list.length?`<button class=\"btn warn\" data-a=\"endfight\">${armed==='endfight'?'Wirklich beenden?':'Kampf beenden'}</button>`:''}", "<h3>Log</h3>${k.list.length?`<button class=\"btn warn\" data-a=\"endfight\">${armed==='endfight'?'Really end?':'End combat'}</button>`:''}"),
    ("aria-pressed=\"${side==='sg'}\" title=\"Schwierigkeitsgrade\">SG</button>", "aria-pressed=\"${side==='sg'}\" title=\"Difficulty classes\">DCs</button>"),
    ("aria-pressed=\"${side==='zu'}\">Zustände</button>", "aria-pressed=\"${side==='zu'}\">Conditions</button>"),
    ("aria-pressed=\"${side==='ak'}\">Aktionen</button>", "aria-pressed=\"${side==='ak'}\">Actions</button>"),
    ("aria-pressed=\"${side==='rg'}\">Regeln</button>", "aria-pressed=\"${side==='rg'}\">Rules</button>"),
    ("<tr><th>Stufe</th><th class=\"n\">SG</th><th>Zauberstufe</th><th class=\"n\">SG</th></tr>", "<tr><th>Level</th><th class=\"n\">DC</th><th>Spell level</th><th class=\"n\">DC</th></tr>"),
    ("<td>${l>=1&&l<=10?l+'. Stufe':''}</td>", "<td>${l>=1&&l<=10?['1st','2nd','3rd','4th','5th','6th','7th','8th','9th','10th'][l-1]:''}</td>"),
    ("<h2 style=\"margin-top:14px\">Einfache SG</h2><table class=\"sgt\"><tr><td>Ungeübt</td><td class=\"n\">10</td><td>Geübt</td><td class=\"n\">15</td></tr><tr><td>Experte</td><td class=\"n\">20</td><td>Meister</td><td class=\"n\">30</td></tr><tr><td>Legendär</td>",
     "<h2 style=\"margin-top:14px\">Simple DCs</h2><table class=\"sgt\"><tr><td>Untrained</td><td class=\"n\">10</td><td>Trained</td><td class=\"n\">15</td></tr><tr><td>Expert</td><td class=\"n\">20</td><td>Master</td><td class=\"n\">30</td></tr><tr><td>Legendary</td>"),
    ("<h2 style=\"margin-top:14px\">Anpassen</h2><table class=\"sgt\"><tr><td>Unglaublich leicht</td><td class=\"n\">−10</td><td>Schwer</td><td class=\"n\">+2</td></tr><tr><td>Sehr leicht</td><td class=\"n\">−5</td><td>Sehr schwer</td><td class=\"n\">+5</td></tr><tr><td>Leicht</td><td class=\"n\">−2</td><td>Unglaublich schwer</td>",
     "<h2 style=\"margin-top:14px\">Adjustments</h2><table class=\"sgt\"><tr><td>Incredibly easy</td><td class=\"n\">−10</td><td>Hard</td><td class=\"n\">+2</td></tr><tr><td>Very easy</td><td class=\"n\">−5</td><td>Very hard</td><td class=\"n\">+5</td></tr><tr><td>Easy</td><td class=\"n\">−2</td><td>Incredibly hard</td>"),
    ("Hervorgehoben: Gruppenstufe ${pl}. Original-Grundregelwerk. Quelle: <a href=\"https://2e.aonprd.com/Rules.aspx?ID=2629\">AoN, Level-Based DCs</a>. Krit. Erfolg: SG um 10 übertroffen; natürliche 20/1 verschieben eine Stufe.",
     "Highlighted: party level ${pl}. Original Core Rulebook. Source: <a href=\"https://2e.aonprd.com/Rules.aspx?ID=2629\">AoN, Level-Based DCs</a>. Critical success: beat the DC by 10; a natural 20/1 shifts one step."),
    ("${side==='ak'?'Aktion suchen …':side==='rg'?'Regel suchen …':'Zustand suchen …'}", "${side==='ak'?'Search actions …':side==='rg'?'Search rules …':'Search conditions …'}"),
    ("Kurzfassung nach dem Original-Grundregelwerk; deutsche Namen sind eigene Übersetzungen und nicht mit dem deutschen Regelwerk abgeglichen. ◆ = 1 Aktion, ◆◆ = 2, ⟲ = Reaktion, ◇ = freie Aktion.",
     "Short summaries of the original Core Rulebook. ◆ = 1 action, ◆◆ = 2, ⟲ = reaction, ◇ = free action."),
    ("Im Zweifel: „? Regelfrage“.", "When in doubt: “? Rules question”."),
    ("`<dt>${esc(d[0])} <span class=\"stt\">(${esc(d[1])}) · ${esc(d[2])}</span></dt>", "`<dt>${esc(d[0])} <span class=\"stt\">${esc(d[2])}</span></dt>"),
    ("`<dt>${esc(d[0])} <span class=\"stt\">(${esc(d[1])})</span></dt>", "`<dt>${esc(d[0])}</dt>"),
    ("`<dt>${esc(d[1])} <span class=\"stt\">(${esc(d[2])})${d[3]?' · mit Wert':''}</span></dt>", "`<dt>${esc(d[1])}${d[3]?' <span class=\"stt\">with value</span>':''}</dt>"),
    ("flog(`${c.name} erhält ${val} temporäre TP.`)", "flog(`${c.name} gains ${val} temporary HP.`)"),
    ("flog(`${c.name}: ${CM[kk][1]} entfernt.`)", "flog(`${c.name}: ${CM[kk][1]} removed.`)"),
    ("flog(`${c.name} entfernt.`)", "flog(`${c.name} removed.`)"),
    ("flog(`${n}× ${base} hinzugefügt.`)", "flog(`${n}× ${base} added.`)"),

    # Rules question
    ("`Gruppe: ${N()} Spielercharaktere, Stufe ${L()} (Sitzung „${s.title}“).`", "`Party: ${N()} player characters, level ${L()} (session “${s.title}”).`"),
    ("`Laufender Kampf, Runde ${k.round}${c?`, am Zug: ${c.name}`:''}.`", "`Running combat, round ${k.round}${c?`, current turn: ${c.name}`:''}.`"),
    ("return `Regelfrage für Pathfinder 2e – bitte als Regelberater antworten.\nVorgaben: Original-Regelwerk (Core Rulebook, Bestiary usw.), NICHT Remaster; falls sich der Remaster unterscheidet, nur kurz erwähnen. Recherchiere auf Archives of Nethys (2e.aonprd.com, englisch) und verlinke die Fundstelle. Antworte auf Deutsch, knapp und am Tisch nutzbar: zuerst die Antwort in 1–3 Sätzen, dann Details. Nutze die deutschen Regelbegriffe mit dem englischen Begriff in Klammern. Sag klar, wenn du unsicher bist oder eine deutsche Übersetzung nicht offiziell belegt ist.\n${rqCtx?'\\nKontext:\\n'+rqContext()+'\\n':''}\nFrage: ${rqText.trim()}`",
     "return `Rules question for Pathfinder 2e – please answer as a rules advisor.\nScope: original rules (Core Rulebook, Bestiary etc.), NOT the Remaster; if the Remaster differs, mention it briefly. Research on Archives of Nethys (2e.aonprd.com) and link the source. Answer concisely so it is usable at the table: first the answer in 1–3 sentences, then details. Say clearly when you are unsure.\n${rqCtx?'\\nContext:\\n'+rqContext()+'\\n':''}\nQuestion: ${rqText.trim()}`"),
    ("aria-label=\"Regelfrage\"><article class=\"card rqc\"><div class=\"ch\"><h3>Regelfrage an Claude</h3>", "aria-label=\"Rules question\"><article class=\"card rqc\"><div class=\"ch\"><h3>Ask Claude a rules question</h3>"),
    ("aria-label=\"Schließen\">✕</button></div>\n <p class=\"hint\" style=\"margin-top:0\">Claude öffnet sich in einem neuen Tab mit deiner Frage und recherchiert auf Archives of Nethys (Original-Regelwerk, Antwort auf Deutsch). Die Antwort erscheint dort, nicht hier.</p>",
     "aria-label=\"Close\">✕</button></div>\n <p class=\"hint\" style=\"margin-top:0\">Claude opens in a new tab with your question and researches on Archives of Nethys (original rules). The answer appears there, not here.</p>"),
    ("<span>Deine Frage</span><textarea id=\"rqt\" rows=\"4\" placeholder=\"z. B. Wie funktioniert Flankieren? Darf ich als Reaktion zweimal Schild hochheben?\">", "<span>Your question</span><textarea id=\"rqt\" rows=\"4\" placeholder=\"e.g. How does flanking work? Can I Raise a Shield twice as a reaction?\">"),
    ("${rqCtx?'checked':''}> Gruppenstufe${K().list.length?' und Kampfstand (Runde, Zustände)':''} mitschicken</label>", "${rqCtx?'checked':''}> Include party level${K().list.length?' and combat state (round, conditions)':''}</label>"),
    ("rel=\"noopener\">Claude fragen ↗</a>", "rel=\"noopener\">Ask Claude ↗</a>"),
    ("title=\"Direkt suchen, am besten mit dem englischen Begriff\">Auf AoN suchen ↗</a>", "title=\"Search directly\">Search AoN ↗</a>"),
    ("data-a=\"rqcopy\">Frage kopieren</button>", "data-a=\"rqcopy\">Copy question</button>"),
    ("'<p class=\"hint\">Kopiert. In Claude einfügen.</p>'", "'<p class=\"hint\">Copied. Paste it into Claude.</p>'"),
    ("'<p class=\"hint warn\">Kopieren ging nicht.</p>'", "'<p class=\"hint warn\">Copying failed.</p>'"),

    # Random tables
    ("data-a=\"dtx\" style=\"margin-left:auto\" aria-label=\"Schließen\"", "data-a=\"dtx\" style=\"margin-left:auto\" aria-label=\"Close\""),
    ("<label class=\"f\"><span>Volk</span><select id=\"dtanc\">", "<label class=\"f\"><span>Ancestry</span><select id=\"dtanc\">"),
    ("data-i=\"${i}\">Als NSC übernehmen</button>", "data-i=\"${i}\">Use as NPC</button>"),
    ("Stufe ${L()}: ein Gegenstand (Stufe ${L()-1}–${L()+1}), etwas Münzgeld und eine Kuriosität ohne Regelwert.", "Level ${L()}: one item (level ${L()-1}–${L()+1}), some coins and a curiosity without rules value."),
    ("<span class=\"hint\">(${esc(dtRes.item[3])}, Stufe ${dtRes.item[0]}, ${dtRes.item[1]} GM)</span> <button class=\"btn\" data-a=\"dtloot\" data-k=\"item\">Zur Beute</button>",
     "<span class=\"hint\">(level ${dtRes.item[0]}, ${dtRes.item[1]} gp)</span> <button class=\"btn\" data-a=\"dtloot\" data-k=\"item\">To loot</button>"),
    ("<li><b>${dtRes.coins} GM</b> in Münzen <button class=\"btn\" data-a=\"dtloot\" data-k=\"coins\">Zur Beute</button></li><li>${esc(dtRes.trink)} <button class=\"btn\" data-a=\"dtloot\" data-k=\"trink\">Zur Beute</button></li>",
     "<li><b>${dtRes.coins} gp</b> in coins <button class=\"btn\" data-a=\"dtloot\" data-k=\"coins\">To loot</button></li><li>${esc(dtRes.trink)} <button class=\"btn\" data-a=\"dtloot\" data-k=\"trink\">To loot</button></li>"),
    ("<label class=\"f\"><span>Gegend</span><select id=\"dtter\">", "<label class=\"f\"><span>Terrain</span><select id=\"dtter\">"),
    ("<label class=\"f\"><span>Bedrohung</span><select id=\"dtthr\">", "<label class=\"f\"><span>Threat</span><select id=\"dtthr\">"),
    ("${b.de} (${b.xp} EP)</option>", "${b.de} (${b.xp} XP)</option>"),
    ("<span class=\"hint\">Stufe ${o.c[1]}, TP ${o.c[2]}, RK ${o.c[3]}, Wahrn. +${o.c[4]}</span>", "<span class=\"hint\">level ${o.c[1]}, HP ${o.c[2]}, AC ${o.c[3]}, Perc. +${o.c[4]}</span>"),
    ("${dtRes.xp} EP ≈ ${threat(dtRes.xp).de} für ${N()} SC auf Stufe ${L()}</p><button class=\"btn\" data-a=\"dtenc\">Als Begegnung übernehmen</button>", "${dtRes.xp} XP ≈ ${threat(dtRes.xp).de} for ${N()} PCs at level ${L()}</p><button class=\"btn\" data-a=\"dtenc\">Use as encounter</button>"),
    ("<p class=\"hint\">Werte aus dem Bestiary (Original), deutsche Namen eigene Übersetzung.</p>", "<p class=\"hint\">Stats from the Bestiary (original rules).</p>"),
    ("aria-label=\"Würfeltabellen\"><article class=\"card rqc\"><div class=\"ch\"><h3>Würfeltabellen</h3>", "aria-label=\"Random tables\"><article class=\"card rqc\"><div class=\"ch\"><h3>Random tables</h3>"),
    ("${tab('namen','Namen')}${tab('beute','Beute')}${tab('beg','Begegnung')}", "${tab('namen','Names')}${tab('beute','Loot')}${tab('beg','Encounter')}"),
    ("data-a=\"dtroll\">🎲 Würfeln</button></p><p class=\"hint\">Übernommenes landet in der aktuellen Sitzung als „Vorschlag“.</p>", "data-a=\"dtroll\">🎲 Roll</button></p><p class=\"hint\">Whatever you take lands in the current session as an “Idea”.</p>"),
    ("dtAnc='Mensch',dtTer='Wald'", "dtAnc='Human',dtTer='Forest'"),
    ("msg=`${n} als NSC-Vorschlag angelegt.`", "msg=`${n} created as an NPC idea.`"),
    ("name:'Münzen',level:0,kind:'cur'", "name:'Coins',level:0,kind:'cur'"),
    ("where:'Kuriosität',given:false", "where:'Curiosity',given:false"),
    ("msg='Zur Beute übernommen (Vorschlag).'", "msg='Added to loot (as an idea).'"),
    ("title:`Zufallsbegegnung: ${dtTer}`", "title:`Random encounter: ${dtTer}`"),
    ("msg='Begegnung als Vorschlag angelegt.'", "msg='Encounter created as an idea.'"),

    # All NPCs
    ("[['','offen'],['lebt','lebt'],['tot','tot'],['verschwunden','verschwunden'],['verwandelt','verwandelt / befallen'],['unbekannt','unbekannt']]",
     "[['','open'],['lebt','alive'],['tot','dead'],['verschwunden','missing'],['verwandelt','transformed / afflicted'],['unbekannt','unknown']]"),
    ("[['','offen'],['verbuendet','verbündet'],['freundlich','freundlich'],['neutral','neutral'],['misstrauisch','misstrauisch'],['feindlich','feindlich']]",
     "[['','open'],['verbuendet','allied'],['freundlich','friendly'],['neutral','neutral'],['misstrauisch','suspicious'],['feindlich','hostile']]"),
    ("${f==='status'?'Status':'Beziehung zur Gruppe'}", "${f==='status'?'Status':'Relationship to the party'}"),
    ("'<div class=\"empty\">Keine NSCs passen zu Suche und Filter.</div>'", "'<div class=\"empty\">No NPCs match the search and filters.</div>'"),
    ("<h3>${esc(n.name)||'<i>ohne Namen</i>'}</h3>", "<h3>${esc(n.name)||'<i>unnamed</i>'}</h3>"),
    ("style=\"margin-left:auto\">In der Sitzung öffnen</button>", "style=\"margin-left:auto\">Open in its session</button>"),
    ("ninp(n,s,'group','Gruppe / Ort',0,'z. B. Hafenstadt, Diebesgilde, Kult')}${ninp(n,s,'seen','Zuletzt gesehen',0,'Wo und wann?')}", "ninp(n,s,'group','Group / place',0,'e.g. port city, thieves guild, cult')}${ninp(n,s,'seen','Last seen',0,'Where and when?')}"),
    ("ninp(n,s,'threads','Offene Fäden',1,'Was ist mit dieser Figur noch ungeklärt?')", "ninp(n,s,'threads','Open threads',1,'What is still unresolved about this character?')"),
    ("ninp(n,s,'idea','Ideen für einen Wiederauftritt'+(sug?' (Vorschlag)':''),1,'In welcher Situation könnte sie wieder auftauchen?')", "ninp(n,s,'idea','Ideas for a return'+(sug?' (idea)':''),1,'In what situation could they show up again?')"),
    ("/^\\s*Vorschlag/i.test(n.idea||'')", "/^\\s*(Vorschlag|Idea)/i.test(n.idea||'')"),
    ("<summary>Motivation, Stimme, Geheimnis</summary>", "<summary>Motivation, voice, secret</summary>"),
    ("`<p><b>Motivation:</b> ${esc(n.motive)}</p>`:''}${n.voice?`<p><b>Stimme:</b> ${esc(n.voice)}</p>`", "`<p><b>Motivation:</b> ${esc(n.motive)}</p>`:''}${n.voice?`<p><b>Voice:</b> ${esc(n.voice)}</p>`"),
    ("<b>Spielerwissen:</b> ${esc(n.player)}", "<b>Player knowledge:</b> ${esc(n.player)}"),
    ("<b>SL-Geheimnis:</b> ${esc(n.secret)}", "<b>GM secret:</b> ${esc(n.secret)}"),
    ("a.localeCompare(b,'de'))", "a.localeCompare(b,'en'))"),
    ("<h3>Alle NSCs aus allen Sitzungen</h3><span class=\"hint\" style=\"margin:0\">${A.length} Figuren</span>", "<h3>All NPCs from all sessions</h3><span class=\"hint\" style=\"margin:0\">${A.length} characters</span>"),
    ("Überblick, wen du wieder auftauchen lassen kannst. Änderungen hier landen direkt beim NSC in seiner Sitzung. Ideen, die mit „Vorschlag“ beginnen, sind noch nicht Kanon: Wort löschen oder Text ändern, wenn du zustimmst.",
     "An overview of who could show up again. Changes here go straight to the NPC in their session. Ideas starting with “Idea” are not canon yet: delete the word or change the text once you agree."),
    ("<label class=\"f\"><span>Suche</span><input id=\"nq\" value=\"${esc(npcF.q)}\" placeholder=\"Name, Ort, Stichwort …\"></label>", "<label class=\"f\"><span>Search</span><input id=\"nq\" value=\"${esc(npcF.q)}\" placeholder=\"Name, place, keyword …\"></label>"),
    ("${sel('st','Status',NST.slice(1))}${sel('rel','Beziehung',NREL.slice(1))}${sel('grp','Gruppe / Ort',grps.map(g=>[g,g]))}${sel('ses','Sitzung',S.sessions.map(x=>[x.id,x.title]))}",
     "${sel('st','Status',NST.slice(1))}${sel('rel','Relationship',NREL.slice(1))}${sel('grp','Group / place',grps.map(g=>[g,g]))}${sel('ses','Session',S.sessions.map(x=>[x.id,x.title]))}"),
    ("<option value=\"\">alle</option>", "<option value=\"\">all</option>"),

    # Quick notes, calendar, clocks
    ("<span>Schnellnotiz fürs Protokoll (Enter = mit Uhrzeit speichern)</span><input id=\"qn\" placeholder=\"z. B. Die Bardin bezirzt den Wirt, Gerücht über den Kult\">",
     "<span>Quick note for the log (Enter = save with time)</span><input id=\"qn\" placeholder=\"e.g. the bard charms the innkeeper, rumor about the cult\">"),
    ("d.toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'})", "d.toLocaleTimeString('en-US',{hour:'2-digit',minute:'2-digit'})"),
    ("['Sonntag','Mondtag','Mühtag','Wohltag','Eidtag','Feuertag','Sterntag']", "['Sunday','Moonday','Toilday','Wealday','Oathday','Fireday','Starday']"),
    ("{title:'Die Geschichte bisher',text:S.story}", "{title:'The story so far',text:S.story}"),
    ("`${wd}, ${c.d}. ${MO[c.m]} ${c.y} AR`", "`${wd}, ${c.d} ${MO[c.m]} ${c.y} AR`"),
    ("`<p class=\"hint\" style=\"margin:0\">Noch kein Golarion-Datum gesetzt.</p><button class=\"btn\" data-a=\"calset\">Datum setzen (1. Rova 4725 AR)</button>`", "`<p class=\"hint\" style=\"margin:0\">No Golarion date set yet.</p><button class=\"btn\" data-a=\"calset\">Set date (1 Rova 4725 AR)</button>`"),
    ("data-n=\"-1\">−1 Tag</button><button class=\"btn\" data-a=\"calmv\" data-n=\"1\">+1 Tag</button><button class=\"btn\" data-a=\"calmv\" data-n=\"7\">+1 Woche</button>", "data-n=\"-1\">−1 day</button><button class=\"btn\" data-a=\"calmv\" data-n=\"1\">+1 day</button><button class=\"btn\" data-a=\"calmv\" data-n=\"7\">+1 week</button>"),
    ("aria-label=\"Tag\"><select data-cal=\"m\" aria-label=\"Monat\">", "aria-label=\"Day\"><select data-cal=\"m\" aria-label=\"Month\">"),
    ("aria-label=\"Jahr (AR)\"", "aria-label=\"Year (AR)\""),
    ("${S.tvDate!==false?'checked':''}> Datum auf dem TV zeigen</label>", "${S.tvDate!==false?'checked':''}> Show the date on the TV</label>"),
    ("Jede Änderung schreibt das Datum in die aktuelle Sitzung („${esc(cur().title)}“). Wochentage nach der üblichen Umrechnung (AR = n. Chr. + 2700); die deutschen Wochentagsnamen sind ungeprüft.",
     "Every change writes the date into the current session (“${esc(cur().title)}”). Weekdays follow the usual conversion (AR = AD + 2700)."),
    ("'<p class=\"hint\" style=\"margin:0\">Noch keine Fraktionsuhren. Anlegen unter „Vorbereiten → Fraktionen & Kalender“.</p>'", "'<p class=\"hint\" style=\"margin:0\">No faction clocks yet. Create them under “Prepare → Factions & calendar”.</p>'"),
    ("aria-label=\"zurück\">−</button><button class=\"btn ic\" data-a=\"clk\" data-id=\"${k.id}\" data-n=\"1\" aria-label=\"vor\">+</button>", "aria-label=\"back\">−</button><button class=\"btn ic\" data-a=\"clk\" data-id=\"${k.id}\" data-n=\"1\" aria-label=\"forward\">+</button>"),
    ("<h3>${esc(k.name)||'<i>ohne Namen</i>'}</h3>", "<h3>${esc(k.name)||'<i>unnamed</i>'}</h3>"),
    ("${k.canon!==false?'Kanon':'Vorschlag'}</button>", "${k.canon!==false?'Canon':'Idea'}</button>"),
    ("${armed===k.id?'Wirklich löschen?':'Löschen'}", "${armed===k.id?'Really delete?':'Delete'}"),
    ("<span>Name / Fraktion</span>", "<span>Name / faction</span>"),
    ("<span>Abschnitte</span>", "<span>Segments</span>"),
    ("<span>Was rückt die Uhr vor?</span>", "<span>What advances the clock?</span>"),
    ("<span>Wenn die Uhr voll ist (SL-Geheimnis)</span>", "<span>When the clock is full (GM secret)</span>"),
    ("<h2>Golarion-Kalender</h2>", "<h2>Golarion calendar</h2>"),
    ("<h2>Fraktionsuhren</h2><p class=\"hint\" style=\"margin-top:0\">Was passiert, wenn niemand eingreift: Jede Uhr füllt sich Abschnitt für Abschnitt. Ist sie voll, tritt das Ereignis ein. Uhren gelten für die ganze Kampagne.</p><button class=\"btn pri\" data-a=\"clkadd\">+ Fraktionsuhr</button>",
     "<h2>Faction clocks</h2><p class=\"hint\" style=\"margin-top:0\">What happens if nobody steps in: each clock fills segment by segment. When it is full, the event happens. Clocks apply to the whole campaign.</p><button class=\"btn pri\" data-a=\"clkadd\">+ Faction clock</button>"),
    ("name:'Neue Uhr'", "name:'New clock'"),

    # Start view
    ("<h2>Willkommen! So fängst du an</h2><ol>", "<h2>Welcome! How to get started</h2><ol>"),
    ("<li><a href=\"#charaktere\">Charaktere</a>: Trag die Spielercharaktere mit RK, TP und Wahrnehmung von den Bögen ein.</li>", "<li><a href=\"#charaktere\">Characters</a>: enter the player characters with AC, HP and Perception from their sheets.</li>"),
    ("<li><a href=\"#szenen\">Vorbereiten</a>: Leg Szenen, NSCs und Begegnungen für die erste Sitzung an. Die Begegnungen zeigen dir das Bedrohungsbudget.</li>", "<li><a href=\"#szenen\">Prepare</a>: create scenes, NPCs and encounters for the first session. Encounters show you the XP budget.</li>"),
    ("<li><a href=\"#spielen\">Spielen</a> und <a href=\"#kampf\">Kampf</a>: Am Spieltisch führst du durch die Szenen und übernimmst Begegnungen mit einem Klick in den Kampf.</li>", "<li><a href=\"#spielen\">Play</a> and <a href=\"#kampf\">Combat</a>: at the table you run through the scenes and move encounters into combat with one click.</li>"),
    ("<li>Mit „TV · Öffnen“ bekommst du ein zweites Fenster für den Fernseher. Dort sehen die Spieler nur, was du freigibst.</li>", "<li>“TV · Open” gives you a second window for the TV. The players only see what you choose to show.</li>"),
    ("<li>Alles speichert sich automatisch in diesem Browser. Lade trotzdem regelmäßig eine <b>Sicherung</b> herunter (Knopf oben rechts oder Strg+S).</li>", "<li>Everything is saved automatically in this browser. Still, download a <b>backup</b> regularly (button at the top right or Ctrl+S).</li>"),
    ("<h2>Was bisher geschah</h2><button class=\"btn${tvMode==='rueckblick'?' pri':''}\" data-a=\"tvm\" data-m=\"rueckblick\" style=\"margin-left:auto\">Auf den TV</button>", "<h2>The story so far</h2><button class=\"btn${tvMode==='rueckblick'?' pri':''}\" data-a=\"tvm\" data-m=\"rueckblick\" style=\"margin-left:auto\">On the TV</button>"),
    ("<span>Spielerwissen (darf auf den TV)</span><textarea data-c=\"S\"", "<span>Player knowledge (may go on the TV)</span><textarea data-c=\"S\""),
    ("Die Geschichte der ganzen Kampagne in wenigen Sätzen. Der TV-Rückblick zeigt den Rückblick der Sitzung und fällt auf diesen Text zurück.", "The story of the whole campaign in a few sentences. The TV recap shows the session's recap and falls back to this text."),
    ("<h2>Gruppe</h2>", "<h2>Party</h2>"),
    ("`<li><b>${esc(p.name)}</b> <span class=\"hint\">${esc(p.player||'')} · TP ${p.hp}/${p.max}</span></li>`", "`<li><b>${esc(p.name)}</b> <span class=\"hint\">${esc(p.player||'')} · HP ${p.hp}/${p.max}</span></li>`"),
    ("'<p class=\"hint\" style=\"margin:0\">Noch keine Spielercharaktere. Trag sie unter <a href=\"#charaktere\">Charaktere</a> ein.</p>'", "'<p class=\"hint\" style=\"margin:0\">No player characters yet. Enter them under <a href=\"#charaktere\">Characters</a>.</p>'"),
    ("<h2 style=\"margin-top:14px\">Fraktionsuhren</h2>", "<h2 style=\"margin-top:14px\">Faction clocks</h2>"),
    ("${esc(x.title)||'<i>ohne Titel</i>'}</h3>${x.played?'<span class=\"ntag pd\">✓ gespielt</span>':'<span class=\"ntag\">geplant</span>'}${x.id===cs.id?'<span class=\"ntag g\">ausgewählt</span>':''}",
     "${esc(x.title)||'<i>untitled</i>'}</h3>${x.played?'<span class=\"ntag pd\">✓ played</span>':'<span class=\"ntag\">planned</span>'}${x.id===cs.id?'<span class=\"ntag g\">selected</span>':''}"),
    ("<p class=\"hint\" style=\"margin:0\">Stufe ${esc(x.level??S.party.level)}", "<p class=\"hint\" style=\"margin:0\">Level ${esc(x.level??S.party.level)}"),
    ("${sc} Szenen${sc?` (${done} erledigt)`:''} · ${nsc} NSCs · ${enc} Begegnungen", "${sc} scenes${sc?` (${done} done)`:''} · ${nsc} NPCs · ${enc} encounters"),
    ("data-v=\"spielen\">Spielen</button><button class=\"btn\" data-a=\"sgo\" data-s=\"${x.id}\" data-v=\"szenen\">Vorbereiten</button><button class=\"btn\" data-a=\"sgo\" data-s=\"${x.id}\" data-v=\"notizen\">Notizen</button>",
     "data-v=\"spielen\">Play</button><button class=\"btn\" data-a=\"sgo\" data-s=\"${x.id}\" data-v=\"szenen\">Prepare</button><button class=\"btn\" data-a=\"sgo\" data-s=\"${x.id}\" data-v=\"notizen\">Notes</button>"),
    ("title=\"Als gespielt oder geplant markieren\">${x.played?'Doch noch nicht gespielt':'Als gespielt markieren'}", "title=\"Mark as played or planned\">${x.played?'Not played yet after all':'Mark as played'}"),
    ("<h2>Sitzungen</h2><button class=\"btn\" data-a=\"new\" style=\"margin-left:auto\">+ Neue Sitzung</button>", "<h2>Sessions</h2><button class=\"btn\" data-a=\"new\" style=\"margin-left:auto\">+ New session</button>"),
    ("x.played?'✓ ':''}${esc(x.title||'ohne Titel')}", "x.played?'✓ ':''}${esc(x.title||'untitled')}"),
    ("|| v.title ===", "|| v.title ==="),
]

# CSS: only the TV "their turn" marker is visible text.
CSS = [
    ('content:" · am Zug"', 'content:" · their turn"'),
]

GERMAN_HINTS = re.compile(r"[äöüÄÖÜß]|\b(und|oder|nicht|noch|keine?|Sitzung|Kampf|Spieler|Szene|Stufe|Gegner|Gefahr|Zustand|Löschen|Sicherung)\b")


def _swap_block(js, name, new_block, end_marker="];"):
    start = js.index(f"const {name}=")
    end = js.index(end_marker, start) + len(end_marker)
    return js[:start] + new_block + js[end:]


def _json_line(js, name):
    start = js.index(f"const {name}=")
    end = js.index("\n", start)
    line = js[start:end]
    body = line[len(f"const {name}="):].rstrip(";")
    return start, end, json.loads(body)


def translate_data(js):
    # Item catalogue: English name, English description
    s, e, cat = _json_line(js, "CAT")
    for it in cat:
        desc = D.CAT_DESC[it[3]]
        it[3] = it[3].replace("(ungewöhnlich)", "(uncommon)")
        it[4] = it[3]
        it[5] = desc
    js = js[:s] + "const CAT=" + json.dumps(cat, ensure_ascii=False, separators=(",", ":")) + ";" + js[e:]
    # Conditions (multi-line block)
    js = _swap_block(js, "CONDS", D.CONDS, "]];")
    # Actions and quick rules
    for name, data in (("ACTS", D.ACTS), ("RULESQ", D.RULESQ)):
        s, e, _ = _json_line(js, name)
        js = js[:s] + f"const {name}=" + json.dumps(data, ensure_ascii=False) + ";" + js[e:]
    # Bestiary creatures
    s, e, rcr = _json_line(js, "RCR")
    for c in rcr:
        c[0] = D.rcr_name(c[0])
    js = js[:s] + "const RCR=" + json.dumps(rcr, ensure_ascii=False) + ";" + js[e:]
    # Terrains
    s, e, ter = _json_line(js, "RTER")
    ter = {D.RTER_KEYS[k]: v for k, v in ter.items()}
    js = js[:s] + "const RTER=" + json.dumps(ter, ensure_ascii=False) + ";" + js[e:]
    # Names and trinkets
    s, e, _ = _json_line(js, "RNAMES")
    js = js[:s] + D.RNAMES + js[e:]
    s, e, _ = _json_line(js, "RTRINK")
    js = js[:s] + D.RTRINK + js[e:]
    return js


def translate(text, kind):
    if kind == "css":
        for de, en in CSS:
            assert de in text, f"CSS string not found: {de}"
            text = text.replace(de, en)
        return text
    text = translate_data(text)
    missing = []
    for de, en in sorted(UI, key=lambda p: -len(p[0])):
        if de == en:
            continue
        if de not in text:
            missing.append(de)
            continue
        text = text.replace(de, en)
    if missing:
        raise SystemExit("i18n_en: these German strings were not found in src/app.js "
                         "(changed or already translated?):\n  - " + "\n  - ".join(m[:120] for m in missing))
    return text


def leftovers(js):
    """German-looking text that is left in the English build (for checking)."""
    out = []
    for i, line in enumerate(js.split("\n"), 1):
        code = re.sub(r"//.*$|/\*.*?\*/", "", line)
        for m in re.finditer(r"'[^'\n]*'|`[^`\n]*`|\"[^\"\n]*\"|>[^<>\n]+<", code):
            if GERMAN_HINTS.search(m.group(0)):
                out.append((i, m.group(0)[:140]))
    return out
