{
const HEAD=[...document.head.children].filter(e=>e.id!=='css').map(e=>e.outerHTML).join('\n')+'\n', LANG=document.documentElement.lang||'de';
const CSS=document.getElementById('css').textContent, JS=document.getElementById('main').textContent;
let S=JSON.parse(document.getElementById('state').textContent);
const NS=document.documentElement.dataset.store||'pf2-zentrale';
const TVKEY=NS+'-tv', KEY=NS+'-entwurf', FKEY=NS+'-kampf', VKEY=NS+'-ansicht';
// Lokal = alles außer einer Claude-Artifact-Umgebung (Datei, Raspberry Pi, eigener Webserver)
const LOCAL=location.protocol==='file:'||!/(claude\.ai|claudeusercontent|anthropic)/.test(location.hostname);
const AON_ENC='https://2e.aonprd.com/Rules.aspx?ID=497&NoRedirect=1', AON_TR='https://2e.aonprd.com/Rules.aspx?ID=581&NoRedirect=1', AON_ADJ='https://2e.aonprd.com/Rules.aspx?ID=788&NoRedirect=1';
const CAT=[[1,3,"c","Acid Flask (Lesser)","Säureflasche (gering)","Bombe: 1 Säure + 1W6 anhaltender Säureschaden, Spritzer"],[1,3,"c","Alchemist's Fire (Lesser)","Alchemistenfeuer (gering)","Bombe: 1W8 Feuer + anhaltender Feuerschaden"],[1,3,"c","Bottled Lightning (Lesser)","Flaschenblitz (gering)","Bombe: Elektrizität, Ziel wird auf dem falschen Fuß erwischt"],[1,3,"c","Frost Vial (Lesser)","Frostphiole (gering)","Bombe: Kälte, verlangsamt Bewegung"],[1,3,"c","Thunderstone (Lesser)","Donnerstein (gering)","Bombe: Schall, kann taub machen"],[1,3,"c","Tanglefoot Bag (Lesser)","Klebebeutel (gering)","Bombe: −10 Fuß Bewegung, kann festhalten"],[1,3,"c","Holy Water","Weihwasser","Wurfwaffe gegen Böses und Untote"],[1,4,"c","Healing Potion (Minor)","Heiltrank (schwach)","heilt 1W8 TP"],[1,3,"c","Elixir of Life (Minor)","Lebenselixier (schwach)","heilt 1W6 TP, Bonus gegen Krankheit und Gift"],[1,3,"c","Antidote (Lesser)","Gegengift (gering)","+2 auf Zähigkeit gegen Gifte, 6 Std."],[1,3,"c","Antiplague (Lesser)","Seuchenschutz (gering)","+2 auf Zähigkeit gegen Krankheiten, 24 Std."],[1,3,"c","Cheetah's Elixir (Lesser)","Gepardenelixier (gering)","+5 Fuß Bewegung für 1 Minute"],[1,4,"c","Eagle Eye Elixir (Lesser)","Adleraugenelixier (gering)","+1 Wahrnehmung, +2 gegen Geheimtüren und Fallen, 1 Std."],[1,3,"c","Leaper's Elixir (Lesser)","Springerelixier (gering)","Springen und Hochspringen verbessert, 1 Minute"],[1,4,"c","Bestial Mutagen (Lesser)","Bestienmutagen (gering)","Klauen- und Bissangriffe, +1 auf Angriffe; Nachteil RK"],[1,4,"c","Cognitive Mutagen (Lesser)","Kognitives Mutagen (gering)","+1 auf Wissensfertigkeiten; Nachteil körperlich"],[1,4,"c","Juggernaut Mutagen (Lesser)","Kolossmutagen (gering)","zusätzliche TP, +1 Zähigkeit; Nachteil Wahrnehmung"],[1,4,"c","Silvertongue Mutagen (Lesser)","Silberzungenmutagen (gering)","+1 auf soziale Fertigkeiten; Nachteil Wissen"],[1,3,"c","Smokestick (Lesser)","Rauchstab (gering)","Rauchwand, verbirgt Kreaturen"],[1,3,"c","Sunrod","Sonnenstab","helles Licht für 6 Stunden"],[1,2,"c","Snake Oil","Schlangenöl","macht Symptome unsichtbar (Betrug)"],[1,3,"c","Feather Token (Ladder)","Federmarke (Leiter)","wird zu einer 15-Fuß-Leiter"],[1,4,"c","Scroll of 1st-level Spell","Schriftrolle (Grad 1)","ein Zauber 1. Grades nach Wahl"],[1,3,"c","Shining Ammunition","Leuchtmunition","leuchtet beim Treffer 10 Minuten"],[1,3,"c","Owlbear Claw","Eulenbärenklaue (Talisman)","nach kritischem Treffer: Ziel wird festgehalten / Bonusschaden"],[1,4,"c","Potency Crystal","Machtkristall (Talisman)","+1 auf einen Angriff"],[2,7,"c","Bravo's Brew (Lesser)","Bravo-Bräu (gering)","+1 auf Willen, +2 gegen Furcht, 1 Std."],[2,7,"c","Cat's Eye Elixir","Katzenaugenelixier","ignoriert Verborgen/Versteckt für 1 Minute"],[2,6,"c","Darkvision Elixir (Lesser)","Dunkelsichtelixier (gering)","Dunkelsicht für 10 Minuten"],[2,6,"c","Infiltrator's Elixir","Elixier des Infiltrators","nimmt die Gestalt eines Humanoiden an"],[2,6,"c","Feather Token (Holly Bush)","Federmarke (Stechpalme)","erzeugt Dornbusch als Hindernis"],[2,7,"c","Oil of Potency","Öl der Macht","Waffe oder Rüstung 1 Minute lang +1"],[2,6,"c","Oil of Weightlessness","Öl der Schwerelosigkeit","Gegenstand ist 1 Std. gewichtslos"],[2,6,"c","Jade Cat","Jadekatze (Talisman)","Fallschaden ignorieren / Balancieren"],[2,7,"c","Mesmerizing Opal","Hypnotischer Opal (Talisman)","Bonus auf Finte"],[2,7,"c","Onyx Panther","Onyxpanther (Talisman)","Bonus beim Schleichen"],[2,7,"c","Savior Spike","Retterdorn (Talisman)","verhindert Absturz beim Klettern"],[2,7,"c","Crying Angel Pendant","Weinender-Engel-Anhänger (Talisman)","rettet misslungene Erste Hilfe"],[2,35,"p","Weapon Potency (+1)","Waffenmachtrune (+1)","+1 auf Angriffe mit der Waffe"],[2,35,"p","Handwraps of Mighty Blows (+1)","Handwickel der mächtigen Schläge (+1)","+1 auf waffenlose Angriffe"],[2,30,"p","Hand of the Mage","Hand des Magiers","Zaubertrick Magierhand"],[2,30,"p","Hat of Disguise","Hut der Verkleidung","1× täglich Illusion der Verkleidung"],[2,28,"p","Wayfinder (ungewöhnlich)","Wegfinder","Licht, Richtung; hält Ioun-/Äonensteine"],[1,15,"p","Everburning Torch","Ewig brennende Fackel","leuchtet dauerhaft, ohne Hitze"],[3,12,"c","Healing Potion (Lesser)","Heiltrank (gering)","heilt 2W8+5 TP"],[3,12,"c","Scroll of 2nd-level Spell","Schriftrolle (Grad 2)","ein Zauber 2. Grades nach Wahl"],[3,11,"c","Sleep Arrow","Schlafpfeil","Ziel schläft ein (Willenswurf)"],[3,12,"c","Spellstrike Ammunition (Type I)","Zauberschlagmunition (Typ I)","speichert einen Zauber 1. Grades"],[3,10,"c","Tanglefoot Bag (Moderate)","Klebebeutel (mittel)","−15 Fuß Bewegung, kann festhalten"],[3,60,"p","Coyote Cloak","Kojotenmantel","+1 Überlebenskunst, besser beim Nahrungssuchen"],[3,50,"p","Doubling Rings","Verdopplungsringe","Runen der Hauptwaffe gelten auch für Zweitwaffe"],[3,60,"p","Pendant of the Occult","Anhänger des Okkulten","+1 Okkultismus, Zaubertrick Zauber erkennen"],[3,50,"p","Persona Mask","Maske der Persona","+1 Auftreten, Glückseffekt beim Auftritt"],[3,55,"p","Returning (Rune)","Rückkehrrune","Wurfwaffe kehrt in die Hand zurück"],[3,60,"p","Staff of Fire","Feuerstab","Zauber: Funken, Brennende Hände"],[3,20,"p","Crowbar (Levered)","Brecheisen (Hebel)","+2 auf Aufbrechen"],[3,50,"p","Thieves' Tools (Infiltrator)","Diebeswerkzeug (Infiltrator)","+1 auf Schlösser öffnen"],[4,15,"c","Climbing Bolt","Kletterbolzen","wird zu 50-Fuß-Seil"],[4,13,"c","Dragon Turtle Scale","Drachenschildkrötenschuppe (Talisman)","Schwimmgeschwindigkeit"],[4,20,"c","Fear Gem","Furchtjuwel (Talisman)","einschüchternder Schlag"],[4,18,"c","Mistform Elixir (Lesser)","Nebelgestaltelixier (gering)","3 Runden verborgen"],[4,75,"p","Bag of Holding (Type I)","Nimmervoller Beutel (Typ I)","trägt 25 Last, wiegt 1"],[4,65,"p","Striking (Rune)","Schlagkraftrune","zwei Schadenswürfel statt einem"],[4,75,"p","Ghost Touch (Rune)","Geisterberührungsrune","trifft körperlose Kreaturen"],[4,80,"p","Healer's Gloves","Heilerhandschuhe","+1 Medizin, 1× täglich Heilung"],[4,80,"p","Lifting Belt","Hebegürtel","+1 Athletik, mehr Traglast"],[4,90,"p","Staff of Healing","Heilstab","Zauber: Heilen, +1 auf Heilwürfel"],[4,100,"p","Wand of Widening (1st)","Zauberstab der Ausweitung (Grad 1)","vergrößert Flächenzauber"],[5,30,"c","Elixir of Life (Lesser)","Lebenselixier (gering)","heilt 3W6+6 TP"],[5,23,"c","Shark Tooth Charm","Haizahnamulett (Talisman)","Bonus beim Schwimmen"],[5,30,"c","Tiger Menuki","Tigermenuki (Talisman)","Sprungangriff mit der Waffe"],[5,160,"p","Armor Potency (+1)","Rüstungsmachtrune (+1)","+1 auf RK"],[5,150,"p","Disrupting (Rune)","Zerstörungsrune","+1W6 Positivschaden gegen Untote"],[5,55,"p","Shadow (Rune)","Schattenrune","+1 Heimlichkeit"],[5,45,"p","Slick (Rune)","Glitschrune","+1 Akrobatik zum Entkommen"],[5,150,"p","Dagger of Venom","Giftdolch","+1-Schlagkraft-Dolch, vergiftet bei Krit"],[5,155,"p","Caterwaul Sling","Katzenjammerschleuder","+1-Schlagkraft-Schleuder, Schallangriff"]];
const CXP=[10,15,20,30,40,60,80,120,160], HXP=[2,3,4,6,8,12,16,24,32];
const TH=[['Trivial','Trivial',40,10],['Niedrig','Low',60,15],['Moderat','Moderate',80,20],['Schwer','Severe',120,30],['Extrem','Extreme',160,40]];
const TR={1:[175,40,10],2:[300,70,18],3:[500,120,30],4:[850,200,50],5:[1350,320,80]};
const KIND={perm:'Permanent',cons:'Verbrauchsgut',cur:'Währung'};
const ADJ={'0':'normal','1':'Elite (+1)','-1':'Schwach (−1)'};
const PREP=[['szenen','Szenen','scenes'],['nsc','NSCs','npcs'],['begegnungen','Begegnungen','encounters'],['beute','Beute','loot'],['fraktionen','Fraktionen & Kalender',null],['notizen','Notizen & Archiv',null]];
const COMBAT=['falscherfuss','liegend','gepackt','versteckt','unsichtbar','beschleunigt','verlangsamt','betaeubt','festgesetzt','verborgen','unbemerkt','fasziniert','fliehend','verwirrt','kontrolliert','geblendet','veraengstigt','bewegungsunf'];
const F={scenes:[['title','Titel'],['place','Ort'],['goal','Ziel / Spannung'],['read','Vorlesetext','a'],['player','Spielerwissen','pl'],['secret','SL-Geheimnis','sec'],['outcomes','Mögliche Ausgänge','a']],
 npcs:[['name','Name'],['role','Rolle'],['motive','Motivation','a'],['voice','Stimme & Auftreten','a'],['player','Spielerwissen','pl'],['secret','SL-Geheimnis','sec']]};
const NEW={scenes:()=>({title:'Neue Szene',place:'',goal:'',read:'',player:'',secret:'',outcomes:''}),npcs:()=>({name:'Neuer NSC',role:'',motive:'',voice:'',player:'',secret:'',status:'',rel:'',group:'',seen:'',threads:'',idea:''}),
 encounters:()=>({title:'Neue Begegnung',scene:'',tactic:'',creatures:[{id:uid(),name:'',level:S.party.level,count:1,adj:0}],hazards:[]}),
 loot:()=>({name:'',level:S.party.level,kind:'perm',value:0,where:'',given:false})};
// Zustände: Schlüssel, deutsch, englisch, hat Wert, Kurzregel
const CONDS=[
['blind','Blind','Blinded',0,'Sichtbasierte Wahrnehmung scheitert automatisch, −4 Status auf Wahrnehmung; alles ohne Präzisionssinn ist für dich unbemerkt. Immun gegen Geblendet.'],
['ungeschickt','Ungeschickt','Clumsy',1,'−X Status auf GE-basierte Würfe und SG: RK, Reflex, Fernkampfangriffe, Akrobatik, Diebeskunst.'],
['verwirrt','Verwirrt','Confused',0,'Auf dem falschen Fuß, keine Verbündeten, Ziele zufällig, keine Reaktionen. Bei Schaden Flachwurf SG 11 zum Beenden.'],
['kontrolliert','Kontrolliert','Controlled',0,'Ein anderer bestimmt deine Aktionen.'],
['geblendet','Geblendet','Dazzled',0,'Alles ist für dich verborgen: Flachwurf SG 5 bei Zielen.'],
['taub','Taub','Deafened',0,'Hörbasierte Wahrnehmung scheitert, −2 Status auf Wahrnehmung (Initiative). Auditive Aktionen: Flachwurf SG 5.'],
['todgeweiht','Todgeweiht','Doomed',1,'Tod schon bei Sterbend 4 − X. Sinkt um 1 nach einer vollen Nachtruhe.'],
['ausgelaugt','Ausgelaugt','Drained',1,'−X Status auf KO-Würfe (Zähigkeit); verliert Stufe × X TP und max. TP. Sinkt um 1 pro Nachtruhe.'],
['sterbend','Sterbend','Dying',1,'Bewusstlos. Zugbeginn: Genesungswurf, Flachwurf SG 10 + X. Erfolg −1, krit. Erfolg −2, Fehlschlag +1, krit. Fehlschlag +2. Bei 4 tot.'],
['ueberladen','Überladen','Encumbered',0,'Ungeschickt 1 und −10 Fuß Bewegungsrate.'],
['geschwaecht','Geschwächt','Enfeebled',1,'−X Status auf ST-basierte Würfe und SG: Nahkampfangriff und -schaden, Athletik.'],
['fasziniert','Fasziniert','Fascinated',0,'−2 Status auf Wahrnehmung und Fertigkeiten; keine Konzentrieren-Aktionen außer zur Quelle. Endet bei feindlicher Handlung gegen dich.'],
['erschoepft','Erschöpft','Fatigued',0,'−1 Status auf RK und Rettungswürfe; keine Erkundungsaktivität beim Reisen.'],
['fliehend','Fliehend','Fleeing',0,'Muss Aktionen nutzen, um von der Quelle wegzukommen. Kein Verzögern oder Bereithalten.'],
['veraengstigt','Verängstigt','Frightened',1,'−X Status auf alle Würfe und SG. ⚙ Sinkt am Ende jedes eigenen Zuges um 1.'],
['gepackt','Gepackt','Grabbed',0,'Bewegungsunfähig und auf dem falschen Fuß; Manipulieren-Aktionen Flachwurf SG 5.'],
['versteckt','Versteckt','Hidden',0,'Position bekannt, aber nicht sichtbar: Flachwurf SG 11 zum Treffen; Ziel ist dir gegenüber auf dem falschen Fuß.'],
['bewegungsunf','Bewegungsunfähig','Immobilized',0,'Keine Aktionen mit dem Merkmal Bewegung.'],
['unsichtbar','Unsichtbar','Invisible',0,'Für alle unbemerkt (nach Suchen versteckt). Immun gegen sichtbasierte Effekte.'],
['falscherfuss','Auf dem falschen Fuß','Flat-Footed',0,'−2 Situationsmalus auf RK.'],
['gelaehmt','Gelähmt','Paralyzed',0,'Auf dem falschen Fuß; nur rein geistige Aktionen.'],
['fortlaufend','Fortlaufender Schaden','Persistent Damage',1,'X Schaden am Ende des eigenen Zuges, danach Flachwurf SG 15 zum Beenden. ⚙ Erinnerung im Protokoll.'],
['versteinert','Versteinert','Petrified',0,'Wird zum Objekt: keine Aktionen, keine Sinne.'],
['liegend','Liegend','Prone',0,'Auf dem falschen Fuß, −2 Situation auf Angriffe; nur Kriechen oder Aufstehen als Bewegung.'],
['beschleunigt','Beschleunigt','Quickened',0,'⚙ +1 Aktion zu Zugbeginn (nur für die angegebenen Zwecke).'],
['festgesetzt','Festgesetzt','Restrained',0,'Bewegungsunfähig, auf dem falschen Fuß; nur Angriffs- und Manipulieren-Aktionen zum Befreien.'],
['kraenkelnd','Kränkelnd','Sickened',1,'−X Status auf alle Würfe und SG; nichts freiwillig einnehmen. Würgen (1 Aktion): Zähigkeit gegen SG, Erfolg −1.'],
['verlangsamt','Verlangsamt','Slowed',1,'⚙ Verliert zu Zugbeginn X Aktionen.'],
['betaeubt','Betäubt','Stunned',1,'⚙ Verliert insgesamt X Aktionen (über mehrere Züge), Wert sinkt entsprechend. Keine Reaktionen. Überlagert Verlangsamt.'],
['benommen','Benommen','Stupefied',1,'−X Status auf IN-, WE-, CH-basierte Würfe (Wille, Zauber). Zaubern: Flachwurf SG 5 + X.'],
['bewusstlos','Bewusstlos','Unconscious',0,'−4 Status auf RK, Wahrnehmung, Reflex; blind und auf dem falschen Fuß; fällt liegend.'],
['unbemerkt','Unbemerkt','Undetected',0,'Position unbekannt: Feld raten, Flachwurf SG 11.'],
['verborgen','Verborgen','Concealed',0,'Flachwurf SG 5, um getroffen zu werden.'],
['verwundet','Verwundet','Wounded',1,'Beim nächsten Sterbend +X. Endet durch Wunden versorgen oder volle TP + 10 Min. Rast.']];
const CM=Object.fromEntries(CONDS.map(c=>[c[0],c]));
const SGL=[14,15,16,18,19,20,22,23,24,26,27,28,30,31,32,34,35,36,38,39,40,42,44,46,48,50], RANK=[15,18,20,23,26,28,31,34,36,39];

let tvWin=null,tvMode='szene',tvText=false,lastTV='',sugg=[],catQ='',view='szenen',lastPrep='szenen',dirty=false,art=null,dlc=null,noArt=false,armed=null,msg='',draftOffer=null,hist=[],side='sg',refQ='',playScene=null;
function uid(){return Math.random().toString(36).slice(2,9)}
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $=id=>document.getElementById(id);
const blankFight=()=>({round:1,turn:0,log:[],list:[],enc:''});
function norm(){S.v=2;S.party=S.party||{level:2,size:5};S.clocks=S.clocks||[];S.pcs=S.pcs||[];S.fight=S.fight&&Array.isArray(S.fight.list)?S.fight:blankFight();S.fight.log=S.fight.log||[];
 for(const p of S.pcs){for(const [k,v] of [['player',''],['cls',''],['fort',''],['ref',''],['will',''],['speed',7.5],['dc',''],['tmp',0],['notes','']])if(p[k]==null)p[k]=v;p.cond=p.cond||{}}
 S.sessions=S.sessions&&S.sessions.length?S.sessions:[newSess()];for(const s of S.sessions){for(const k of ['scenes','npcs','encounters','loot'])s[k]=s[k]||[];s.protocol=s.protocol||'';for(const c of s.scenes)c.music=c.music||[];for(const n of s.npcs)for(const k of ['status','rel','group','seen','threads','idea'])if(n[k]==null)n[k]=''}}
function newSess(){const c=S.sessions&&S.sessions.find(x=>x.id===S.current);return {id:uid(),title:'Neue Sitzung',level:c&&c.level!=null&&c.level!==''?c.level:S.party.level,date:'',golarion:'',recap:'',notes:'',protocol:'',scenes:[],npcs:[],encounters:[],loot:[]}}
norm();
const cur=()=>S.sessions.find(s=>s.id===S.current)||S.sessions[0];
const L=()=>{const s=cur(),v=s&&s.level!==''&&s.level!=null?+s.level:+S.party.level;return Math.max(1,Math.min(20,v||1))}, N=()=>Math.max(1,+S.party.size||4);
const budgets=()=>TH.map(t=>({de:t[0],en:t[1],xp:t[2]+(N()-4)*t[3]}));
function cXP(lvl,adj){if(lvl===''||lvl==null)return 0;const d=(+lvl||0)+(+adj||0)-L();return d<-4?0:d>4?null:CXP[d+4]}
function hXP(h){const d=(+h.level||0)-L();if(d<-4)return 0;if(d>4)return null;return h.type==='komplex'?CXP[d+4]:HXP[d+4]}
function encXP(e){let x=0,over=false;for(const c of e.creatures){const v=cXP(c.level,c.adj);if(v===null)over=true;else x+=v*(+c.count||0)}
 for(const h of e.hazards){const v=hXP(h);if(v===null)over=true;else x+=v}return{x,over}}
function threat(x){const b=budgets();let best=b[0];for(const t of b)if(Math.abs(t.xp-x)<=Math.abs(best.xp-x))best=t;return x>b[4].xp?{de:'Über Extrem',en:'beyond Extreme'}:best}

/* ---------- Speichern ---------- */
const prepOnly=()=>{const o={...S};delete o.fight;return o};
const FILEBASE=document.documentElement.dataset.file||'sl-zentrale';
let lastEdit=0,toastT=0;
function touch(){dirty=!LOCAL;lastEdit=Date.now();try{localStorage.setItem(KEY,JSON.stringify({t:lastEdit,base:S.savedAt,s:prepOnly()}))}catch(e){}status()}
function saveF(){try{localStorage.setItem(FKEY,JSON.stringify({t:Date.now(),f:S.fight}))}catch(e){}syncToSheets()}
function ago(t){const d=Math.floor((new Date().setHours(0,0,0,0)-new Date(t).setHours(0,0,0,0))/864e5);return d<=0?'heute':d===1?'gestern':`vor ${d} Tagen`}
function showMsg(){const t=$('toast');if(!t)return;if(!msg){t.hidden=true;return}
 t.textContent=msg;t.hidden=false;clearTimeout(toastT);const m=msg;toastT=setTimeout(()=>{if(msg===m)msg='';t.hidden=true},6000)}
function status(){showMsg();const el=$('st');if(!el)return;
 if(!LOCAL){el.className='st'+(dirty?' dirty':'');el.textContent=dirty?'Ungespeicherte Änderungen':(S.savedAt?'Gespeichert am '+new Date(S.savedAt).toLocaleString('de-DE',{dateStyle:'medium',timeStyle:'short'}):'Noch nicht gespeichert');return}
 const b=S.backupAt||0,changed=lastEdit>b+2000,old=!b||(changed&&Date.now()-b>3*864e5);
 el.className='st'+(old?' dirty':'');
 el.textContent=b?`Letzte Sicherung: ${ago(b)}${changed?', seitdem geändert':''}`:'Noch keine Sicherungsdatei';
 el.title='Alles wird automatisch in diesem Browser gespeichert. Die Sicherungsdatei schützt vor Datenverlust, etwa wenn der Browser-Verlauf gelöscht wird. Sie enthält das ganze Tool mit allen Texten (ohne Bilder und Musik).'}
function doc(){const st=JSON.stringify(S).replace(/</g,'\\u003c');
 return `<!DOCTYPE html>\n<html lang="${LANG}" data-store="${NS}" data-file="${FILEBASE}">\n<head>\n${HEAD}<style id="css">${CSS}</style>\n</head>\n<body>\n<div id="app"><p style="padding:24px">SL-Zentrale wird geladen …</p></div>\n<script type="application/json" id="state">${st}<\/script>\n<script id="main">${JS}<\/script>\n</body>\n</html>\n`}
async function backup(){const t=Date.now();S.backupAt=t;S.savedAt=t;try{localStorage.setItem(KEY,JSON.stringify({t,base:t,s:prepOnly()}))}catch(e){}
 const stamp=new Date(t-new Date(t).getTimezoneOffset()*6e4).toISOString().slice(0,10);
 await download(`${FILEBASE}_${stamp}.html`,doc(),'text/html');if(!msg)msg='Sicherung heruntergeladen. Leg die Datei an einen sicheren Ort, z. B. in deine Cloud.';status()}
async function save(){
 if(LOCAL){backup();return}
 if(!art){noArt=true;status();return}
 msg='Speichere …';status();const t=Date.now(),prev=S.savedAt;S.savedAt=t;
 try{localStorage.setItem(KEY,JSON.stringify({t,base:t,s:prepOnly()}))}catch(e){}
 try{await art.publish(doc());dirty=false;msg='';status()}catch(e){S.savedAt=prev;touch();msg='Speichern fehlgeschlagen ('+(e&&(e.code||e.message)||e)+'). Änderungen bleiben in diesem Browser.';status()}}
async function download(name,text,type){
 if(dlc){try{await dlc.save({filename:name,data:new Blob([text],{type})});msg='Datei angeboten: '+name;status();return}catch(e){msg='Download abgelehnt oder nicht möglich.';status();return}}
 if(LOCAL||!window.claude){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;document.body.append(a);a.click();a.remove();return}
 copy(text)}
async function copy(t){const out=$('out');try{await navigator.clipboard.writeText(t);if(out)out.innerHTML='<p class="hint">Kopiert.</p>'}
 catch(e){if(!out)return;out.innerHTML='<p class="hint">Kopieren nicht erlaubt. Markiere den Text und kopiere ihn selbst:</p><textarea rows="10" style="width:100%"></textarea>';out.querySelector('textarea').value=t}}

/* ---------- Vorbereiten ---------- */
function field(c,id,f,label,kind,val){const d=`data-c="${c}" data-id="${id}" data-f="${f}"`;
 const inp=kind?`<textarea ${d} rows="3">${esc(val)}</textarea>`:`<input ${d} value="${esc(val)}">`;
 const tag=kind==='pl'?' class="f pl"':kind==='sec'?' class="f sec"':' class="f"';
 const lab=kind==='pl'?'Spielerwissen (darf auf den TV)':kind==='sec'?'SL-Geheimnis (nur für dich)':label;
 return `<label${tag}><span>${esc(lab)}</span>${inp}</label>`}
const openSet=new Set();
function tglBtn(id,lbl){const o=openSet.has(id);return `<button class="btn tgl" data-a="tgl" data-id="${id}" aria-expanded="${o}" title="${o?'Zuklappen':'Aufklappen und bearbeiten'}">${o?'Zuklappen ▴':(lbl||'Bearbeiten')+' ▾'}</button>`}
function head(c,it,i,n,title,extra='',fold=false){const k=it.canon!==false;
 return `<div class="ch"><h3 data-h="${it.id}"${fold?` class="fh" data-a="tgl" data-id="${it.id}" title="Auf- oder zuklappen"`:''}>${esc(title)||'<i>ohne Titel</i>'}</h3>${extra}
 <button class="chip ${k?'k':'v'}" data-a="canon" data-c="${c}" data-id="${it.id}" title="Kanon ist nur, was du bestätigt hast">${k?'Kanon':'Vorschlag'}</button>
 <button class="btn ghost ic" data-a="up" data-c="${c}" data-id="${it.id}" aria-label="nach oben" title="nach oben" ${i?'':'disabled'}>↑</button>
 <button class="btn ghost ic" data-a="down" data-c="${c}" data-id="${it.id}" aria-label="nach unten" title="nach unten" ${i<n-1?'':'disabled'}>↓</button>
 <button class="btn ghost warn" data-a="del" data-c="${c}" data-id="${it.id}">${armed===it.id?'Wirklich löschen?':'Löschen'}</button>${fold?tglBtn(it.id):''}</div>`}
const cut=(t,n)=>{t=String(t||'').replace(/\s+/g,' ').trim();return t.length>n?t.slice(0,n).replace(/\s\S*$/,'')+' …':t};
function foldSum(c,it,s){if(c==='scenes'){const enc=s.encounters.filter(e=>e.scene===it.id).length,mu=(it.music||[]).length;
  const meta=[it.place,it.goal].filter(Boolean).map(esc).join(' · ');
  const tags=[it.read?'Vorlesetext':'',it.player?'Spielerwissen':'',it.secret?'SL-Geheimnis':'',it.img?'Bild':'',mu?`♪ ${mu}`:'',enc?`⚔ ${enc}`:''].filter(Boolean);
  return `<div class="fsum">${meta?`<p>${meta}</p>`:''}${it.read?`<p class="hint">${esc(cut(it.read,180))}</p>`:''}${tags.length?`<p class="ftags">${tags.map(t=>`<span class="ntag">${t}</span>`).join('')}</p>`:''}${!meta&&!it.read?'<p class="hint">Noch leer. „Bearbeiten“ öffnet die Felder.</p>':''}</div>`}
 const meta=[it.role,it.status&&(NST.find(x=>x[0]===it.status)||[])[1],it.group].filter(Boolean).map(esc).join(' · ');
 return `<div class="fsum">${meta?`<p>${meta}</p>`:''}${it.motive?`<p class="hint">${esc(cut(it.motive,160))}</p>`:''}${!meta&&!it.motive?'<p class="hint">Noch leer. „Bearbeiten“ öffnet die Felder.</p>':''}</div>`}
function listView(c,s){const L0=s[c];
 const add=`<button class="btn pri" data-a="add" data-c="${c}">+ ${c==='scenes'?'Szene':c==='npcs'?'NSC':c==='encounters'?'Begegnung':'Beute'}</button>`;
 if(c==='loot')return lootView(s,add);
 if(!L0.length)return `<div class="empty">Noch nichts angelegt.<br><br>${add}</div>`;
 const fold=c==='scenes'||c==='npcs',allOpen=fold&&L0.every(it=>openSet.has(it.id));
 const cards=L0.map((it,i)=>{const cls='card'+(it.canon===false?' vor':'');
  if(c==='encounters')return `<article class="${cls}">${head(c,it,i,L0.length,it.title,`<button class="btn pri" data-a="fightnew" data-e="${it.id}">⚔ In den Kampf</button>`)}${encBody(it,s)}</article>`;
  const fs=F[c];const main=fs.filter(f=>!['pl','sec'].includes(f[2]));const ps=fs.filter(f=>['pl','sec'].includes(f[2]));
  if(!openSet.has(it.id))return `<article class="${cls} folded">${head(c,it,i,L0.length,it[fs[0][0]],'',true)}${foldSum(c,it,s)}</article>`;
  return `<article class="${cls}">${head(c,it,i,L0.length,it[fs[0][0]],'',true)}<div class="cols">${main.slice(0,3).map(f=>field(c,it.id,f[0],f[1],f[2],it[f[0]])).join('')}</div>
  ${main.slice(3).map(f=>field(c,it.id,f[0],f[1],f[2],it[f[0]])).join('')}<div class="pair" style="margin-top:10px">${ps.map(f=>field(c,it.id,f[0],f[1],f[2],it[f[0]])).join('')}</div>${c==='scenes'?sceneMedia(it):''}
  <p style="margin:12px 0 0;text-align:right">${tglBtn(it.id)}</p></article>`}).join('');
 return `${fold?`<p class="ftool"><button class="btn" data-a="tglall" data-c="${c}" data-v="${allOpen?0:1}">${allOpen?'Alle zuklappen ▴':'Alle aufklappen ▾'}</button></p>`:''}<div class="grid${c==='npcs'?' two':''}" style="gap:16px;align-items:start">${cards}</div><p style="margin-top:16px">${add}</p>`}
function encBody(e,s){const sc=s.scenes.map(x=>`<option value="${x.id}" ${x.id===e.scene?'selected':''}>${esc(x.title)}</option>`).join('');
 const cr=e.creatures.map(k=>`<tr><td><input data-c="cr" data-e="${e.id}" data-id="${k.id}" data-f="name" value="${esc(k.name)}" placeholder="z. B. Goblin-Krieger" aria-label="Gegner"></td>
  <td><input type="number" min="-1" max="25" data-c="cr" data-e="${e.id}" data-id="${k.id}" data-f="level" value="${esc(k.level)}" aria-label="Stufe" style="width:5em"></td>
  <td><input type="number" min="1" max="30" data-c="cr" data-e="${e.id}" data-id="${k.id}" data-f="count" value="${esc(k.count)}" aria-label="Anzahl" style="width:4.5em"></td>
  ${[['hp','TP'],['ac','RK'],['per','Wahrn.']].map(([f,t])=>`<td><input type="number" data-c="cr" data-e="${e.id}" data-id="${k.id}" data-f="${f}" value="${esc(k[f]??'')}" placeholder="${t}" aria-label="${t}" style="width:4.8em"></td>`).join('')}
  <td><select data-c="cr" data-e="${e.id}" data-id="${k.id}" data-f="adj" aria-label="Variante">${Object.entries(ADJ).map(([v,t])=>`<option value="${v}" ${String(k.adj||0)===v?'selected':''}>${t}</option>`).join('')}</select></td>
  <td class="n" data-xp="${k.id}"></td><td><button class="btn ghost ic warn" data-a="delcr" data-e="${e.id}" data-id="${k.id}" aria-label="Gegner entfernen">×</button></td></tr>`).join('');
 const hz=e.hazards.map(h=>`<tr><td><input data-c="hz" data-e="${e.id}" data-id="${h.id}" data-f="name" value="${esc(h.name)}" placeholder="z. B. Fallgrube" aria-label="Gefahr"></td>
  <td><input type="number" min="-1" max="25" data-c="hz" data-e="${e.id}" data-id="${h.id}" data-f="level" value="${esc(h.level)}" aria-label="Stufe" style="width:5em"></td><td></td>
  ${[['hp','TP'],['ac','RK'],['per','Init.']].map(([f,t])=>`<td><input type="number" data-c="hz" data-e="${e.id}" data-id="${h.id}" data-f="${f}" value="${esc(h[f]??'')}" placeholder="${t}" aria-label="${t}" style="width:4.8em"></td>`).join('')}
  <td><select data-c="hz" data-e="${e.id}" data-id="${h.id}" data-f="type" aria-label="Art"><option value="einfach" ${h.type!=='komplex'?'selected':''}>einfach</option><option value="komplex" ${h.type==='komplex'?'selected':''}>komplex</option></select></td>
  <td class="n" data-xp="${h.id}"></td><td><button class="btn ghost ic warn" data-a="delhz" data-e="${e.id}" data-id="${h.id}" aria-label="Gefahr entfernen">×</button></td></tr>`).join('');
 return `<div class="cols">${field('encounters',e.id,'title','Titel',0,e.title)}<label class="f"><span>Szene</span><select data-c="encounters" data-id="${e.id}" data-f="scene"><option value="">– keine –</option>${sc}</select></label></div>
 <div class="scroll" style="margin-top:12px"><table class="rows"><thead><tr><th>Gegner / Gefahr</th><th>Stufe</th><th>Anzahl</th><th title="Trefferpunkte">TP</th><th title="Rüstungsklasse">RK</th><th title="Wahrnehmungsmodifikator (bei Gefahren: Heimlichkeit für die Initiative)">Wahrn.</th><th>Variante / Art</th><th style="text-align:right">EP</th><th></th></tr></thead><tbody>${cr}${hz}</tbody></table></div>
 <p style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" data-a="addcr" data-e="${e.id}">+ Gegner</button><button class="btn" data-a="addhz" data-e="${e.id}">+ Gefahr (Hazard)</button></p>
 <div class="threat" data-sum="${e.id}"></div>${field('encounters',e.id,'tactic','Taktik, Gelände, Stimmung','a',e.tactic)}`}
function sumEnc(e){const box=document.querySelector(`[data-sum="${e.id}"]`);if(!box)return;
 for(const k of e.creatures){const td=document.querySelector(`[data-xp="${k.id}"]`);const v=cXP(k.level,k.adj);if(td)td.textContent=v===null?'zu stark':(v*(+k.count||0))+(k.count>1?` (${k.count}×${v})`:'')}
 for(const h of e.hazards){const td=document.querySelector(`[data-xp="${h.id}"]`);const v=hXP(h);if(td)td.textContent=v===null?'zu stark':v}
 const {x,over}=encXP(e),b=budgets(),t=threat(x),max=b[4].xp*1.15,p=v=>Math.min(100,v/max*100);
 const miss=e.creatures.some(k=>!(+k.hp>0)||k.ac===''||k.ac==null),nolv=e.creatures.some(k=>k.level===''||k.level==null);
 box.innerHTML=`<div class="big"><b>${x} EP</b><strong>≈ ${t.de}</strong><span class="hint" style="margin:0">(${t.en}) · Gruppe: ${N()} SC, Stufe ${L()}</span></div>
 <div class="meter" role="img" aria-label="${x} EP, Bedrohung ${t.de}">${b.map((q,i)=>`<i class="${i%2?'lo':''}" style="left:${p(q.xp)}%"><span>${q.de} ${q.xp}</span></i>`).join('')}<em style="left:${p(x)}%"></em></div>
 ${over?'<p class="warn" style="margin:0">Ein Gegner liegt mehr als 4 Stufen über der Gruppe. Die Regeln raten davon ab; er zählt hier nicht mit.</p>':''}
 ${nolv?'<p class="warn" style="margin:0">Bei mindestens einem Gegner fehlt die Stufe; er zählt noch nicht mit. Die EP sind deshalb zu niedrig.</p>':''}
 ${miss?'<p class="warn" style="margin:0">Bei manchen Gegnern fehlen TP oder RK. Sie kommen trotzdem in den Kampf, aber mit Platzhalterwerten und dem Hinweis „Werte fehlen“.</p>':''}
 <p class="hint" style="margin:0">Budget für ${N()} SC: Grundbudget plus Anpassung je SC über 4. Elite zählt eine Stufe höher, Schwach eine niedriger; beim Übernehmen in den Kampf werden TP und RK nach den Elite-/Schwach-Regeln angepasst (<a href="${AON_ADJ}">Bestiary S. 6</a>). Gefahren: einfache zählen ein Fünftel, komplexe wie ein Gegner gleicher Stufe. <a href="${AON_ENC}">Quelle: Building Encounters, Core Rulebook (AoN)</a></p>`}
function lootView(s,add){const lv=L(),tr=TR[lv];const tot=s.loot.reduce((a,l)=>a+(+l.value||0),0);
 const rows=s.loot.map(l=>`<tr><td><input data-c="loot" data-id="${l.id}" data-f="name" value="${esc(l.name)}" placeholder="Gegenstand" aria-label="Gegenstand"></td>
 <td><input type="number" min="0" max="25" data-c="loot" data-id="${l.id}" data-f="level" value="${esc(l.level)}" aria-label="Stufe" style="width:5em"></td>
 <td><select data-c="loot" data-id="${l.id}" data-f="kind" aria-label="Art">${Object.entries(KIND).map(([v,t])=>`<option value="${v}" ${l.kind===v?'selected':''}>${t}</option>`).join('')}</select></td>
 <td><input type="number" min="0" step="0.1" data-c="loot" data-id="${l.id}" data-f="value" value="${esc(l.value)}" aria-label="Wert in GM" style="width:6em"></td>
 <td><input data-c="loot" data-id="${l.id}" data-f="where" value="${esc(l.where)}" placeholder="Fundort / Szene" aria-label="Fundort"></td>
 <td><label style="display:flex;gap:6px;align-items:center;min-height:44px"><input type="checkbox" data-c="loot" data-id="${l.id}" data-f="given" ${l.given?'checked':''} style="width:20px;height:20px;min-height:0">verteilt</label></td>
 <td><button class="chip ${l.canon===false?'v':'k'}" data-a="canon" data-c="loot" data-id="${l.id}">${l.canon===false?'Vorschlag':'Kanon'}</button></td>
 <td><button class="btn ghost ic warn" data-a="del" data-c="loot" data-id="${l.id}" aria-label="Entfernen">${armed===l.id?'?':'×'}</button></td></tr>`).join('');
 return `<article class="card"><div class="ch"><h3>Beute dieser Sitzung</h3></div>
 ${s.loot.length?`<div class="scroll"><table class="rows"><thead><tr><th>Gegenstand</th><th>Stufe</th><th>Art</th><th>Wert (GM)</th><th>Fundort</th><th></th><th></th><th></th></tr></thead><tbody>${rows}</tbody></table></div>`:'<p class="empty">Noch keine Beute eingetragen.</p>'}
 <p>${add}</p>
 <div class="threat"><div class="big"><b id="ltot">${tot.toLocaleString('de-DE')} GM</b><strong>in dieser Sitzung</strong></div>
 ${tr?`<p style="margin:0">Richtwert für die ganze Stufe ${lv} (nicht pro Sitzung), 4 SC: <b>${tr[0]} GM</b> Gesamtwert, davon ${tr[1]} GM Währung.${N()>4?` Für jeden weiteren SC kommen dazu: 1 permanenter Gegenstand (Stufe ${lv} oder ${lv+1}), 2 Verbrauchsgüter und ${tr[2]} GM.`:''}</p>
 <p class="hint" style="margin:0"><a href="${AON_TR}">Quelle: Treasure by Level, Core Rulebook (AoN)</a></p>`
 :`<p class="hint" style="margin:0">Schatztabelle ist bisher nur für Stufe 1–5 hinterlegt. <a href="${AON_TR}">Tabelle auf AoN</a></p>`}</div></article>${suggView()}`}
function slots(){const l=L(),x=Math.max(0,N()-4),p=[l+1,l+1,l,l],c=[l+1,l+1,l,l,Math.max(1,l-1),Math.max(1,l-1)];
 for(let i=0;i<x;i++){p.push(i%2?l:l+1);c.push(l,l+1)}return{p,c}}
function pick(kind,lvl,used){for(let d=0;d<=3;d++){const pool=CAT.filter(it=>it[2]===kind&&it[0]===lvl-d&&!used.has(it[3]));if(pool.length){const it=pool[Math.floor(Math.random()*pool.length)];used.add(it[3]);return it}}return null}
function roll(){const u=new Set(),{p,c}=slots();sugg=[...p.map(l=>pick('p',l,u)),...c.map(l=>pick('c',l,u))].filter(Boolean)}
function itemRow(it,i,src){return `<tr><td><b>${esc(it[4])}</b> <span class="hint">(${esc(it[3])})</span><br><span class="hint" style="margin:0">${esc(it[5])}</span></td>
 <td class="n">Stufe ${it[0]}</td><td>${it[2]==='p'?'Permanent':'Verbrauchsgut'}</td><td class="n">${it[1].toLocaleString('de-DE')} GM</td>
 <td><button class="btn" data-a="take" data-src="${src}" data-i="${i}">Übernehmen</button></td></tr>`}
function catRows(){const q=catQ.toLowerCase(),l=L();return CAT.map((it,i)=>[it,i]).filter(([it])=>q?(it[3]+' '+it[4]+' '+it[5]).toLowerCase().includes(q):Math.abs(it[0]-l)<=1).map(([it,i])=>itemRow(it,i,'c')).join('')}
function suggView(){if(!sugg.length)roll();const l=L(),sum=sugg.reduce((a,it)=>a+it[1],0);
 return `<article class="card"><div class="ch"><h3>Item-Vorschläge für Stufe ${l}</h3><button class="btn" data-a="roll">Neu würfeln</button><button class="btn pri" data-a="takeall">Alle übernehmen</button></div>
 <p class="hint">Eine Auswahl nach den Gegenstandsstufen der Schatztabelle für ${N()} SC (Wert zusammen ${sum.toLocaleString('de-DE')} GM). Übernommenes landet oben als „Vorschlag“, bis du es auf „Kanon“ stellst.</p>
 <div class="scroll"><table class="rows"><tbody>${sugg.map((it,i)=>itemRow(it,i,'s')).join('')}</tbody></table></div>
 <details style="margin-top:12px"><summary>Katalog durchsuchen (${CAT.length} Gegenstände, Stufe 1–5)</summary>
 <label class="f"><span>Suche (ohne Suche: Stufe ${l-1} bis ${l+1})</span><input id="catq" value="${esc(catQ)}" placeholder="z. B. Heiltrank, Rune, Talisman"></label>
 <div class="scroll" id="catlist"><table class="rows"><tbody>${catRows()}</tbody></table></div></details>
 <p class="hint">Stufen und Preise: Core Rulebook (Original-Regelwerk). Die deutschen Namen sind eigene Übersetzungen, nicht die offiziellen.</p></article>`}
/* ---------- Kampagnenordner (Markdown-Archiv) ---------- */
let arDir=null,arFiles=null,arDiff=null,arMsg='',arView=null,arQ='';
const arNorm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/ß/g,'ss').replace(/[^a-z0-9]+/g,' ').trim();
const arSlug=s=>arNorm(String(s||'').replace(/ä/gi,'ae').replace(/ö/gi,'oe').replace(/ü/gi,'ue')).replace(/ /g,'-')||'ohne-namen';
function mdParse(txt){const fm={};let body=txt;const m=txt.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);if(m){body=txt.slice(m[0].length);for(const l of m[1].split(/\r?\n/)){const k=l.match(/^([\wäöüÄÖÜß-]+)\s*:\s*(.*)$/);if(k)fm[arNorm(k[1])]=k[2].replace(/^["']|["']$/g,'').trim()}}
 const h1=(body.match(/^#\s+(.+)$/m)||[])[1]||'';const sec={};const re=/^##\s+(.+)$/gm;let a,prev=null;const idx=[];while((a=re.exec(body)))idx.push([a.index,a[0].length,a[1].trim()]);
 idx.forEach((x,i)=>{const end=i+1<idx.length?idx[i+1][0]:body.length;sec[x[2]]={start:x[0],hlen:x[1],end,text:body.slice(x[0]+x[1],end).replace(/^\s+|\s+$/g,'')}});return{fm,h1,sec,body,head:m?m[0]:''}}
function secFind(P,keys){for(const name of Object.keys(P.sec)){const n=arNorm(name);if(keys.some(k=>n.includes(k)))return name}return null}
function secSet(txt,P,name,val,label){const v=String(val||'').trim();if(name){const s=P.sec[name];const b=P.body.slice(0,s.start+s.hlen)+'\n\n'+v+'\n\n'+P.body.slice(s.end).replace(/^\s+/,'');return P.head+b}
 return txt.replace(/\s*$/,'')+`\n\n## ${label}\n\n${v}\n`}
const AR_MAP={
 nsc:{dir:'nsc',fields:[['player',['spielerwissen'],'Spielerwissen'],['secret',['sl geheimnis','geheimnis'],'SL-Geheimnis'],['motive',['motivation'],'Motivation'],['voice',['stimme'],'Stimme & Auftreten'],['threads',['offene faden','faden'],'Offene Fäden'],['idea',['wiederauftritt','wieder auftauchen'],'Ideen für einen Wiederauftritt']]},
 ses:{dir:'sitzungen',fields:[['recap',['ruckblick'],'Rückblick für die Spieler'],['protocol',['protokoll','mitschrift'],'Protokoll']]}};
async function arWalk(dir,path,out){for await(const [name,h] of dir.entries()){if(name.startsWith('.'))continue;const p=path?path+'/'+name:name;if(h.kind==='directory'){if(out.length<2000)await arWalk(h,p,out)}else if(/\.md$/i.test(name))out.push({path:p,h})}return out}
async function arConnect(){if(!window.showDirectoryPicker){arMsg='Dein Browser kann keine Ordner öffnen. Bitte Chrome oder Edge nutzen.';render();return}
 try{arDir=await showDirectoryPicker({id:'kampagne',mode:'readwrite'});try{await mPut('archiv-ordner',arDir)}catch(e){}await arLoad()}catch(e){if(e.name!=='AbortError'){arMsg='Ordner konnte nicht geöffnet werden: '+e.message;render()}}}
async function arReconnect(){try{const h=await mGet('archiv-ordner');if(!h){arConnect();return}if((await h.requestPermission({mode:'readwrite'}))!=='granted'){arMsg='Zugriff nicht erlaubt.';render();return}arDir=h;await arLoad()}catch(e){arConnect()}}
async function arLoad(){arMsg='Lese Ordner …';render();const fs=await arWalk(arDir,'',[]);arFiles=[];for(const f of fs){const file=await f.h.getFile();arFiles.push({path:f.path,h:f.h,text:await file.text(),mod:file.lastModified})}arFiles.sort((a,b)=>a.path.localeCompare(b.path,'de'));arCompare();arMsg=`${arFiles.length} Markdown-Dateien gelesen aus „${arDir.name}“.`;render()}
function arFindFile(dir,name){const n=arNorm(name);return arFiles.find(f=>{const parts=f.path.split('/');if(!parts.slice(0,-1).some(d=>arNorm(d)===dir))return false;const P=mdParse(f.text);return [P.fm.name,P.fm.titel,P.fm.title,P.h1].some(x=>x&&arNorm(x)===n)||arNorm(parts[parts.length-1].replace(/\.md$/i,''))===arNorm(arSlug(name))})}
function arCompare(){const rows=[];
 for(const s of S.sessions){for(const n of s.npcs){const f=arFindFile('nsc',n.name);rows.push(...arRows('nsc',n,f,s,n.name))}
  const f=arFiles.find(x=>/(^|\/)sitzungen\//i.test(x.path)&&(()=>{const P=mdParse(x.text);const tt=arNorm(P.fm.titel||P.fm.title||P.h1);return tt&&(tt===arNorm(s.title)||tt.includes(arNorm(s.title))||arNorm(s.title).includes(tt))})());
  rows.push(...arRows('ses',s,f,s,s.title))}
 arDiff=rows}
function arRows(kind,o,f,s,label){const M=AR_MAP[kind];if(!f)return [{kind,o,s,label,f:null,missing:true}];const P=mdParse(f.text),r=[];
 for(const [k,keys,lab] of M.fields){const name=secFind(P,keys),av=name?P.sec[name].text:'',tv=String(o[k]||'').trim();if(arNorm(av)===arNorm(tv))continue;if(!av&&!tv)continue;r.push({kind,o,s,label,f,k,keys,lab,sec:name,av,tv})}return r}
function arNew(kind,o,s){if(kind==='nsc')return `---\ntyp: nsc\nname: ${o.name}\nrolle: ${o.role||''}\nstatus: ${o.canon===false?'vorschlag':'kanon'}\nzustand: ${o.status||''}\nbeziehung: ${o.rel||''}\ngruppe: ${o.group||''}\nzuletzt: ${o.seen||''}\nsitzung: ${s.title}\n---\n\n# ${o.name}\n\n## Motivation\n\n${o.motive||''}\n\n## Stimme & Auftreten\n\n${o.voice||''}\n\n## Spielerwissen\n\n${o.player||''}\n\n## SL-Geheimnis\n\n${o.secret||''}\n\n## Offene Fäden\n\n${o.threads||''}\n\n## Ideen für einen Wiederauftritt\n\n${o.idea||''}\n`;
 return md(s)}
async function arWrite(path,text){const parts=path.split('/');let d=arDir;for(const p of parts.slice(0,-1))d=await d.getDirectoryHandle(p,{create:true});const fh=await d.getFileHandle(parts[parts.length-1],{create:true});const w=await fh.createWritable();await w.write(text);await w.close()}
async function arApply(i,dirn){const r=arDiff[i];if(!r)return;try{
 if(r.missing){const pre=(()=>{for(const f of arFiles){const m=f.path.match(/^(.*?)(nsc|sitzungen|spielercharaktere|orte)\//);if(m)return m[1]}return ''})();const base=pre+(r.kind==='nsc'?'nsc/'+arSlug(r.label)+'.md':'sitzungen/'+arSlug(r.label)+'.md');if(arFiles.some(f=>f.path===base)){arMsg=`${base} gibt es schon – nichts überschrieben.`;render();return}await arWrite(base,arNew(r.kind,r.o,r.s));arMsg=`Neu angelegt: ${base}`}
 else if(dirn==='tool'){r.o[r.k]=r.av;touch();arMsg=`„${r.lab}“ von ${r.label} aus dem Archiv ins Tool übernommen.`}
 else{const f=r.f;const file=await f.h.getFile();if(file.lastModified!==f.mod){arMsg=`${f.path} wurde inzwischen geändert. Bitte neu vergleichen.`;render();return}
  const P=mdParse(f.text);await arWrite(f.path,secSet(f.text,P,r.sec,r.tv,r.lab));arMsg=`${f.path}: Abschnitt „${r.sec||r.lab}“ aktualisiert.`}
 const m=arMsg;await arLoad();arMsg=m;render()}catch(e){arMsg='Fehler: '+e.message;render()}}
function archiveCard(){const sup=!!window.showDirectoryPicker;
 let rows='';if(arDiff){const L0=arDiff;rows=L0.length?`<div class="scroll"><table class="rows ar"><thead><tr><th>Was</th><th>Im Tool</th><th>Im Archiv</th><th></th></tr></thead><tbody>${L0.map((r,i)=>r.missing?`<tr><td><b>${esc(r.label)}</b><br><span class="hint" style="margin:0">${r.kind==='nsc'?'NSC':'Sitzung'} fehlt im Archiv</span></td><td colspan="2" class="hint">Noch keine Datei in ${r.kind==='nsc'?'nsc/':'sitzungen/'}</td><td><button class="btn" data-a="arapply" data-i="${i}" data-d="archiv">Datei anlegen</button></td></tr>`
  :`<tr><td><b>${esc(r.label)}</b><br><span class="hint" style="margin:0">${esc(r.lab)} · ${esc(r.f.path)}</span></td><td class="arv">${esc(r.tv)||'<i>leer</i>'}</td><td class="arv">${esc(r.av)||'<i>leer</i>'}</td>
  <td><button class="btn" data-a="arapply" data-i="${i}" data-d="tool" ${r.av?'':'disabled'}>← ins Tool</button><button class="btn ${armed==='ar'+i?'warn':''}" data-a="arapply" data-i="${i}" data-d="archiv">${armed==='ar'+i?'Wirklich überschreiben?':'ins Archiv →'}</button></td></tr>`).join('')}</tbody></table></div>`:'<p>Tool und Archiv stimmen bei NSCs, Rückblick und Protokoll überein.</p>'}
 const files=arFiles?arFiles.filter(f=>!arQ||(f.path+' '+f.text).toLowerCase().includes(arQ.toLowerCase())):[];
 return `<article class="card"><div class="ch"><h3>Kampagnenordner (Markdown-Archiv)</h3>${sup?`<button class="btn pri" data-a="arcon">${arDir?'Neu einlesen':'Ordner verbinden'}</button>${!arDir?'<button class="btn" data-a="arrecon">Zuletzt genutzten Ordner</button>':''}`:''}</div>
 <p class="hint" style="margin-top:0">${sup?'Wähle deinen Kampagnenordner (den mit <code>nsc/</code>, <code>sitzungen/</code> …). Das Tool liest alle .md-Dateien und zeigt, wo Tool und Archiv voneinander abweichen. Geschrieben wird nur, wenn du auf einen Knopf drückst; vorhandener Text wird nur nach einer zweiten Bestätigung ersetzt, und dann nur der eine Abschnitt. Der Rest der Datei bleibt unverändert.':'Ordnerzugriff funktioniert nur in Chrome oder Edge mit der lokalen Datei.'}</p>
 ${arMsg?`<p class="hint warn">${esc(arMsg)}</p>`:''}${rows}
 ${arFiles?`<details style="margin-top:12px"><summary>Archiv lesen (${arFiles.length} Dateien)</summary><input id="arq" type="search" value="${esc(arQ)}" placeholder="In allen Dateien suchen …" style="width:100%;min-height:44px;margin:8px 0;border:1px solid var(--line);border-radius:8px;background:var(--field);padding:6px 10px">
 <div class="arf">${files.slice(0,300).map(f=>`<button class="sl${arView===f.path?' on':''}" data-a="arview" data-p="${esc(f.path)}"><b>${esc(f.path)}</b></button>`).join('')}</div>
 ${arView?(()=>{const f=arFiles.find(x=>x.path===arView);return f?`<pre class="arpre">${esc(f.text)}</pre>`:''})():''}</details>`:''}</article>`}
function notesView(s){return `<div class="grid two"><article class="card">${field('s',s.id,'notes','Notizen, Ideen, Improvisation','a',s.notes)}${field('s',s.id,'protocol','Mitschrift aus dem Spiel (Stichpunkte für das Protokoll)','a',s.protocol)}</article>
 <article class="card" style="margin-top:0">${field('s',s.id,'recap','Rückblick für die Spieler','pl',s.recap)}<p class="hint">Dieser Text ist Spielerwissen und später für den TV gedacht.</p></article></div>
 <article class="card"><div class="ch"><h3>Archiv und Sicherung</h3></div><p class="hint" style="margin-top:0">Markdown für deinen Kampagnenordner (Spielerwissen und SL-Geheimnis getrennt), eine Sicherung aller Daten, oder eine Sicherung als HTML-Datei: das ganze Tool mit allen Texten, läuft ohne Internet. Bilder und Musik stecken nicht darin, sie liegen im Browser-Speicher.</p>
 <p style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" data-a="md">Sitzung als Markdown kopieren</button><button class="btn" data-a="mddl">… als .md-Datei</button><button class="btn" data-a="json">Sicherung (JSON) kopieren</button><button class="btn pri" data-a="offline">Sicherung als Datei (HTML)</button></p><div id="out"></div>
 <details style="margin-top:10px"><summary>Sicherung (JSON) einfügen</summary><textarea id="imp" rows="4" style="width:100%;margin-top:8px" placeholder="JSON hier einfügen"></textarea><p><button class="btn warn" data-a="imp">Einlesen</button></p>
 <p class="hint">Eine vollständige Sicherung ersetzt alle Sitzungen, Charaktere und Uhren. Ein reiner Kampfstand ersetzt nur den Kampf. Lade vorher lieber eine Sicherung herunter.</p></details></article>${archiveCard()}`}
function md(s){const sec=(t,v)=>v?`**${t}:** ${v}\n\n`:'';
 let o=`# ${s.title}\n\n${sec('Spieltermin',s.date)}${sec('Golarion-Datum',s.golarion)}## Szenen\n\n`;
 for(const c of s.scenes)o+=`### ${c.title}${c.canon===false?' (Vorschlag)':''}\n\n${sec('Ort',c.place)}${sec('Ziel',c.goal)}${c.read?'> '+c.read.replace(/\n/g,'\n> ')+'\n\n':''}#### Spielerwissen\n\n${c.player||'–'}\n\n#### SL-Geheimnis\n\n${c.secret||'–'}\n\n${sec('Ausgänge',c.outcomes)}`;
 o+=`## NSCs\n\n`;for(const n of s.npcs)o+=`### ${n.name}${n.canon===false?' (Vorschlag)':''}\n\n${sec('Rolle',n.role)}${sec('Motivation',n.motive)}${sec('Stimme',n.voice)}#### Spielerwissen\n\n${n.player||'–'}\n\n#### SL-Geheimnis\n\n${n.secret||'–'}\n\n`;
 o+=`## Begegnungen (Gruppe: ${N()} SC, Stufe ${L()})\n\n`;for(const e of s.encounters){const{x}=encXP(e);o+=`### ${e.title} – ${x} EP, ${threat(x).de}\n\n`+e.creatures.map(k=>`- ${k.count}× ${k.name||'?'} (Stufe ${k.level}${k.adj?', '+ADJ[k.adj]:''}${k.hp?`, TP ${k.hp}`:''}${k.ac?`, RK ${k.ac}`:''})`).join('\n')+'\n'+e.hazards.map(h=>`- Gefahr: ${h.name||'?'} (Stufe ${h.level}, ${h.type})`).join('\n')+`\n\n${sec('Taktik',e.tactic)}`}
 o+=`## Beute\n\n`+s.loot.map(l=>`- ${l.name||'?'} (${KIND[l.kind]}, Stufe ${l.level}, ${l.value} GM)${l.where?' – '+l.where:''}${l.canon===false?' (Vorschlag)':''}${l.given?' ✓ verteilt':''}`).join('\n')+`\n\n## Notizen\n\n${s.notes||'–'}\n\n## Mitschrift\n\n${s.protocol||'–'}\n\n## Rückblick für Spieler\n\n${s.recap||'–'}\n`;return o}

/* ---------- Medien (Bilder, Musik) im Browser-Speicher ---------- */
let idb=null;const murls={};
function mdb(){return idb||(idb=new Promise((ok,no)=>{try{const r=indexedDB.open(NS,1);r.onupgradeneeded=()=>r.result.createObjectStore('media');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)}catch(e){no(e)}}))}
async function mPut(id,blob){const d=await mdb();return new Promise((ok,no)=>{const tx=d.transaction('media','readwrite');tx.objectStore('media').put(blob,id);tx.oncomplete=()=>ok();tx.onerror=()=>no(tx.error)})}
async function mGet(id){const d=await mdb();return new Promise((ok,no)=>{const q=d.transaction('media').objectStore('media').get(id);q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)})}
async function mURL(m){if(!m)return'';if(m.kind==='data')return /^data:image\//.test(m.ref)?m.ref:'';if(m.kind==='url')return /^https?:\/\//.test(m.ref)?m.ref:'';if(murls[m.ref])return murls[m.ref];
 const b=await mGet(m.ref).catch(()=>null);return b?(murls[m.ref]=URL.createObjectURL(b)):''}
async function shrink(file){if(!/^image\/(jpeg|png|webp)/.test(file.type))return file;
 try{const bmp=await createImageBitmap(file),k=Math.min(1,1920/Math.max(bmp.width,bmp.height)),c=document.createElement('canvas');c.width=Math.round(bmp.width*k);c.height=Math.round(bmp.height*k);
 c.getContext('2d').drawImage(bmp,0,0,c.width,c.height);return await new Promise(r=>c.toBlob(b=>r(b||file),'image/jpeg',.86))}catch(e){return file}}
function thumb(m,big){return `<div class="thumb${big?' big':''}" ${m?`data-mk="${esc(m.kind)}" data-mr="${esc(m.kind==='data'?'#map':m.ref)}"`:''}>${m?'':'kein Bild'}</div>`}
function hydrate(){document.querySelectorAll('[data-mr]').forEach(async el=>{const u=await mURL(el.dataset.mr==='#map'?S.map:{kind:el.dataset.mk,ref:el.dataset.mr});
 if(u)el.style.backgroundImage=`url("${u.replace(/"/g,'%22')}")`;else el.textContent=el.dataset.mk==='url'?'Link ungültig':'Bild nur im Browser, in dem es hinzugefügt wurde'})}
function sceneMedia(sc){const tr=(sc.music||[]).map((m,i)=>`<div class="trk"><span>♪ ${esc(m.name||m.ref)}${m.kind==='url'?' <small class="hint">(Link)</small>':''}</span><button class="btn" data-a="play" data-id="${sc.id}" data-i="${i}">${audRef===m.ref&&!aud.paused?'⏸':'▶'}</button><button class="btn ghost ic warn" data-a="deltrk" data-id="${sc.id}" data-i="${i}" aria-label="Titel entfernen">×</button></div>`).join('');
 return `<div class="media">${thumb(sc.img)}<div><b>Bild für den TV</b><p class="hint" style="margin:2px 0 8px">Wird im Spiel groß auf dem Fernseher gezeigt. Große Fotos werden automatisch verkleinert.</p>
  <span style="display:flex;gap:8px;flex-wrap:wrap"><span class="btn fbtn">Bild wählen …<input type="file" accept="image/*" data-up="img" data-id="${sc.id}"></span>${sc.img?`<button class="btn warn" data-a="imgdel" data-id="${sc.id}">Bild entfernen</button>`:''}</span>
  <input class="linkin" data-link="img" data-id="${sc.id}" placeholder="oder Bild-Link einfügen (https://…) und Enter" value="${sc.img&&sc.img.kind==='url'?esc(sc.img.ref):''}"></div></div>
 <div class="media"><div><b>Musik und Geräusche</b><p class="hint" style="margin:2px 0 8px">Audiodateien (mp3, m4a, wav) spielen im Spiel direkt aus dem Tool, in Schleife. Links (z. B. YouTube, Spotify) öffnen sich in einem neuen Tab.</p>
  ${tr}<span style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px"><span class="btn fbtn">Audiodatei wählen …<input type="file" accept="audio/*" data-up="aud" data-id="${sc.id}"></span></span>
  <input class="linkin" data-link="aud" data-id="${sc.id}" placeholder="oder Musik-Link einfügen (https://…) und Enter"></div></div>`}
async function upload(el){const f=el.files&&el.files[0],sc=el.dataset.up==='map'?{}:cur().scenes.find(x=>x.id===el.dataset.id);if(!f||!sc)return;
 msg='Speichere Datei …';status();
 try{const id='m'+uid()+Date.now().toString(36),blob=el.dataset.up==='img'?await shrink(f):f;await mPut(id,blob);
  if(el.dataset.up==='map')S.map={kind:'idb',ref:id,name:f.name};else if(el.dataset.up==='img')sc.img={kind:'idb',ref:id,name:f.name};else sc.music.push({kind:'idb',ref:id,name:f.name.replace(/\.[^.]+$/,'')});msg='Datei gespeichert.'}
 catch(e){msg='Datei konnte nicht gespeichert werden ('+(e&&e.message||e)+'). Nimm Chrome oder einen Link.'}
 touch();render()}
const aud=new Audio();aud.loop=true;aud.volume=.6;let audRef='',audName='';
async function playTrack(m){if(m.kind==='url'&&!/\.(mp3|ogg|wav|m4a|aac|flac|opus)(\?|#|$)/i.test(m.ref)){window.open(m.ref,'_blank','noopener');return}
 if(audRef===m.ref&&!aud.paused){aud.pause();return}
 if(audRef!==m.ref){const u=await mURL(m);if(!u){msg='Audiodatei nicht gefunden. Sie liegt nur in dem Browser, in dem du sie hinzugefügt hast.';status();return}aud.src=u;audRef=m.ref;audName=m.name||'Musik'}
 try{await aud.play()}catch(e){msg='Abspielen nicht möglich.';status()}}
function miniHTML(){return audName?`♪ ${esc(audName)} <button data-a="audtg" aria-label="Pause oder weiter">${aud.paused?'▶':'⏸'}</button><button data-a="audstop" aria-label="Stopp">■</button><input type="range" min="0" max="1" step="0.05" value="${aud.volume}" data-vol="1" aria-label="Lautstärke">`:''}
function upMini(){const m=$('mini');if(m)m.innerHTML=miniHTML();document.querySelectorAll('[data-a="play"]').forEach(b=>{const sc=cur().scenes.find(x=>x.id===b.dataset.id),m=sc&&sc.music[+b.dataset.i];if(m)b.textContent=audRef===m.ref&&!aud.paused?'⏸':'▶'})}
aud.addEventListener('play',upMini);aud.addEventListener('pause',upMini);

/* ---------- TV ---------- */
function sceneNow(s){return s.scenes.find(x=>x.id===playScene)||s.scenes.find(x=>!x.done)||s.scenes[0]}
function hstate(c){if(c.dead||c.hp<=0)return c.type==='s'||c.type==='v'?'kampfunfähig':'besiegt';const p=c.hp/c.max;return p>=1?'unverletzt':p>.5?'angeschlagen':p>.25?'verletzt':'schwer verletzt'}
function tvPayload(){const s=cur(),sc=sceneNow(s),k=K();
 const d={mode:tvMode,title:sc?sc.title:s.title,place:sc?sc.place:'',text:sc&&tvText?sc.player||'':'',img:sc&&sc.img||null,date:s.golarion||''};
 if(S.tvDate===false)d.date='';
 if(tvMode==='karte'){d.img=S.map||null;d.title='';d.place='';d.text=''}
 if(tvMode==='rueckblick'){const r=recapFor(s);d.title=r.title;d.text=r.text;d.place='';d.img=sc&&sc.img||null}
 if(tvMode==='kampf'){d.round=k.round;d.list=k.list.filter(c=>!c.tvoff).map(c=>({n:c.name,t:c.type,on:k.list[k.turn]===c,dead:!!c.dead,hp:c.type==='s'?c.hp:null,max:c.type==='s'?c.max:null,st:hstate(c),p:Math.max(0,Math.round(c.hp/c.max*100)),
  cond:Object.entries(c.cond).map(([key,v])=>CM[key]?CM[key][1]+(CM[key][3]?' '+v:''):'').filter(Boolean)}))}
 return d}
function pushTV(force){let p;try{p=JSON.stringify(tvPayload())}catch(e){return}if(p===lastTV&&!force)return;lastTV=p;
 try{localStorage.setItem(TVKEY,p)}catch(e){}try{if(tvWin&&!tvWin.closed)tvWin.postMessage(p,'*')}catch(e){}}
function openTV(){try{tvWin=window.open(location.href.split('#')[0]+'#tv','sl-zentrale-tv','popup=yes,width=1280,height=720')}catch(e){tvWin=null}
 if(!tvWin){msg='Das TV-Fenster ließ sich hier nicht öffnen. Es funktioniert in der lokalen Datei im Browser; erlaube dort Pop-ups für die Datei.';status();return}
 msg='TV-Fenster offen: auf den Fernseher ziehen und dort „Vollbild“ klicken.';status();setTimeout(()=>pushTV(1),500);setTimeout(()=>pushTV(1),1500)}
function tvInit(){document.body.className='tv';document.title='SL-Zentrale · TV';
 $('app').innerHTML='<div class="tvs"><div class="tvimg" id="tvi"></div><div id="tvc"><div class="tvhelp">Warte auf die SL-Zentrale …<br>Dieses Fenster auf den Fernseher ziehen und „Vollbild“ klicken.</div></div></div><button class="tvfs" id="fs">Vollbild</button>';
 $('fs').onclick=()=>{const r=document.documentElement;(r.requestFullscreen?r.requestFullscreen():Promise.reject()).catch(()=>{})};
 document.addEventListener('fullscreenchange',()=>{$('fs').hidden=!!document.fullscreenElement});
 let seq=0,lastRaw='';addEventListener('resize',()=>{if(lastRaw)apply(lastRaw)});const apply=async raw=>{lastRaw=raw;let d;try{d=JSON.parse(raw)}catch(e){return}const my=++seq;const u=d.img?await mURL(d.img):'';if(my!==seq)return;tvDraw(d,u)};
 addEventListener('storage',e=>{if(e.key===TVKEY&&e.newValue)apply(e.newValue)});
 addEventListener('message',e=>{if(typeof e.data==='string'&&e.data.startsWith('{"mode"'))apply(e.data)});
 try{const v=localStorage.getItem(TVKEY);if(v)apply(v)}catch(e){}}
function tvDraw(d,u){const i=$('tvi');i.style.backgroundImage=u?`url("${u.replace(/"/g,'%22')}")`:'none';i.className='tvimg'+(d.mode==='kampf'?' dim':'')+(d.mode==='karte'?' map':'');i.style.opacity=d.mode==='aus'?0:1;
 if(d.mode==='aus'){$('tvc').innerHTML='';document.body.style.background='#000';return}
 const date=d.date?`<div class="tvdate">${esc(d.date)}</div>`:'';
 if(d.mode==='karte'){$('tvc').innerHTML=u?'':'<div class="tvhelp">Noch keine Karte hinterlegt.</div>';return}
 if(d.mode==='rueckblick'){i.className='tvimg dim';$('tvc').innerHTML=`${date}<div class="tvrb"><h1>Was bisher geschah</h1>${d.title?`<p class="pl0">${esc(d.title)}</p>`:''}<div class="tvrt">${d.text?esc(d.text):'<i>Noch kein Rückblick geschrieben.</i>'}</div></div>`;
  const b=document.querySelector('.tvrt');if(b){let fs=Math.min(40,innerWidth*.024);b.style.fontSize=fs+'px';const max=innerHeight-b.getBoundingClientRect().top-innerHeight*.06;while(b.scrollHeight>max&&fs>14){fs-=1;b.style.fontSize=fs+'px'}}return}
 if(d.mode==='kampf'&&d.list){$('tvc').innerHTML=`${date}<div class="tvf"><div class="tvr">Runde ${d.round}</div><ol>${d.list.map(r=>`<li class="${r.on?'on':''}${r.dead?' dead':''}"><span class="tn">${esc(r.n)}</span><span class="ts">${r.t==='s'&&!r.dead?`${r.hp}/${r.max} TP`:esc(r.st)}</span>${r.t==='s'?`<span class="th"><i class="${r.p<=25?'cr':r.p<=50?'lo':''}" style="width:${r.p}%"></i></span>`:''}${r.cond.length?`<span class="tc">${r.cond.map(esc).join(' · ')}</span>`:''}</li>`).join('')}</ol></div>`;
  const ol=document.querySelector('.tvf ol');if(ol){let fs=Math.min(38,innerWidth*.022);ol.style.fontSize=fs+'px';const max=innerHeight-ol.getBoundingClientRect().top-innerHeight*.04;while(ol.scrollHeight>max&&fs>13){fs-=1;ol.style.fontSize=fs+'px'}}const on=document.querySelector('.tvf li.on');if(on)on.scrollIntoView({block:'center'});return}
 $('tvc').innerHTML=`${date}<div class="tvcap"><h1>${esc(d.title)}</h1>${d.place?`<p class="pl0">${esc(d.place)}</p>`:''}${d.text?`<p>${esc(d.text)}</p>`:''}</div>`}

/* ---------- Charaktere ---------- */
function syncFromSheets(){for(const c of K().list){if(!c.pc)continue;const p=S.pcs.find(x=>x.id===c.pc);if(!p)continue;c.name=p.name;c.ac=p.ac===''?10:+p.ac||0;c.per=+p.per||0;c.lvl=+p.lvl||0;c.max=Math.max(1,+p.max||1);if(c.hp>c.max)c.hp=c.max}}
function syncToSheets(){let n=0;for(const c of K().list){if(!c.pc)continue;const p=S.pcs.find(x=>x.id===c.pc);if(!p)continue;p.hp=c.hp;p.tmp=c.tmp;p.cond={...c.cond};n++}if(n)touch();return n}
function pcCond(p){return Object.entries(p.cond||{}).map(([k,v])=>{const d=CM[k];if(!d)return'';return `<span class="cc" title="${esc(d[2])}: ${esc(d[4])}">${esc(d[1])}${d[3]?` <button data-a="pcc" data-op="m" data-id="${p.id}" data-k="${k}" aria-label="${esc(d[1])} senken">−</button><b>${v}</b><button data-a="pcc" data-op="p" data-id="${p.id}" data-k="${k}" aria-label="${esc(d[1])} erhöhen">+</button>`:''}<button data-a="pcc" data-op="x" data-id="${p.id}" data-k="${k}" aria-label="${esc(d[1])} entfernen">×</button></span>`}).join('')}
function pcView(){const inF=K().list.some(c=>c.pc);
 const cards=S.pcs.map(p=>{const f=(k,t)=>`<label>${t}<input type="number" data-c="pcs" data-id="${p.id}" data-f="${k}" value="${esc(p[k])}"></label>`,mx=Math.max(1,+p.max||1),hp=+p.hp||0;
  const hpbar=`<div class="hpw pchp"><span class="hpt">${hp}/${mx} TP${+p.tmp?` <small>+${p.tmp} temp.</small>`:''}</span><div class="hb"><i class="${hp/mx<=.25?'cr':hp/mx<=.5?'lo':''}" style="width:${Math.max(0,Math.min(100,hp/mx*100))}%"></i></div></div>`;
  const cnd=`<div class="cnd" style="margin-top:6px"><div class="conds">${pcCond(p)}</div><select aria-label="Zustand hinzufügen" data-pcadd="${p.id}"><option value="">+ Zustand …</option>${CONDS.map(d=>`<option value="${d[0]}">${esc(d[1])}</option>`).join('')}</select></div>`;
  const hd=`<div class="ch"><h3 data-h="${p.id}" class="fh" data-a="tgl" data-id="${p.id}" title="Auf- oder zuklappen">${esc(p.name)||'<i>ohne Namen</i>'}</h3><button class="btn ghost warn" data-a="delpc" data-id="${p.id}">${armed===p.id?'Wirklich löschen?':'Löschen'}</button>${tglBtn(p.id)}</div>`;
  if(!openSet.has(p.id))return `<article class="card folded">${hd}<p class="nrole">${[p.player,p.cls].filter(Boolean).map(esc).join(' · ')||'&nbsp;'}</p>
  <p class="pcst">Stufe <b>${esc(p.lvl)}</b> · RK <b>${p.ac===''?'–':esc(p.ac)}</b> · Wahrn. <b>${sg(p.per)}</b> · Zäh <b>${sg(p.fort)}</b> · Ref <b>${sg(p.ref)}</b> · Wil <b>${sg(p.will)}</b>${p.speed!==''?` · ${esc(p.speed)} m`:''}${p.dc!==''?` · Klassen-SG <b>${esc(p.dc)}</b>`:''}</p>${hpbar}${cnd}</article>`;
  return `<article class="card">${hd}
  <div class="cols">${field('pcs',p.id,'name','Name',0,p.name)}${field('pcs',p.id,'player','Spieler/in',0,p.player)}</div>${field('pcs',p.id,'cls','Volk und Klasse',0,p.cls)}
  <div class="st6">${f('lvl','Stufe')}${f('hp','TP aktuell')}${f('max','TP max')}${f('tmp','Temp. TP')}${f('ac','RK')}${f('per','Wahrnehmung')}${f('fort','Zähigkeit')}${f('ref','Reflex')}${f('will','Wille')}${f('speed','Bewegung (m)')}${f('dc','Klassen-SG')}</div>
  ${hpbar}${cnd}
  ${field('pcs',p.id,'notes','Notizen: Fertigkeiten, Angriffe, Ausrüstung, Besonderes','a',p.notes)}<p style="margin:12px 0 0;text-align:right">${tglBtn(p.id)}</p></article>`}).join('');
 const allOpen=S.pcs.length&&S.pcs.every(p=>openSet.has(p.id));
 return `<div class="ch"><h3 style="font-size:24px">Spielercharaktere</h3>${S.pcs.length?`<button class="btn" data-a="tglall" data-c="pcs" data-v="${allOpen?0:1}">${allOpen?'Alle zuklappen ▴':'Alle aufklappen ▾'}</button>`:''}<button class="btn" data-a="fullhp">Alle auf volle TP</button><button class="btn pri" data-a="addpc">+ Spielercharakter</button></div>
 <p class="hint" style="margin:0 0 14px">Die Werte von den Papierbögen. Sie gelten überall: Beim Kampfstart kommen alle SC mit aktuellen TP und Zuständen in die Initiative, und jeder Treffer im Kampf landet sofort wieder hier.${inF?' <b>Gerade läuft ein Kampf: Änderungen hier erscheinen dort sofort.</b>':''}</p>
 ${S.pcs.length?`<div class="pcg">${cards}</div>`:'<p class="empty">Noch keine Spielercharaktere.</p>'}
 ${S.pcs.length!==N()?`<p class="hint warn">Hinweis: ${S.pcs.length} SC eingetragen, die Spielerzahl steht aber auf ${N()}. Die Bedrohungsrechnung nutzt die Spielerzahl.</p>`:''}
 ${S.pcs.some(p=>p.ac===''||p.per===''||p.fort==='')?'<p class="hint warn">Bei einigen SC fehlen RK, Wahrnehmung oder Rettungswürfe. Bis du sie einträgst, rechnet der Kampf mit RK 10 und Wahrnehmung +0.</p>':''}
 ${S.pcs.some(p=>/^Spielercharakter \d/.test(p.name))?'<p class="hint">Die Einträge „Spielercharakter 1–5“ sind Platzhalter mit Beispielwerten. Trag die echten Namen und Werte ein.</p>':''}`}

/* ---------- Spielen ---------- */
function playView(s){
 let sc=s.scenes.find(x=>x.id===playScene)||s.scenes.find(x=>!x.done)||s.scenes[0];playScene=sc&&sc.id;
 const list=s.scenes.map(x=>`<button class="sl${x.id===playScene?' on':''}${x.done?' done':''}" data-a="pscene" data-id="${x.id}"><b>${x.done?'✓ ':''}${esc(x.title)||'ohne Titel'}</b>${x.place?`<span>${esc(x.place)}</span>`:''}</button>`).join('')||'<p class="empty">Diese Sitzung hat noch keine Szenen.</p>';
 const loose=s.encounters.filter(e=>!s.scenes.some(x=>x.id===e.scene));
 const encRow=e=>`<div class="encrow"><div><b>⚔ ${esc(e.title)}</b><br><span class="hint" style="margin:0">${e.creatures.map(k=>`${k.count}× ${esc(k.name||'?')}${+k.adj===1?' (Elite)':+k.adj===-1?' (schwach)':''}`).join(', ')}${e.hazards.length?', '+e.hazards.map(h=>esc(h.name||'Gefahr')).join(', '):''}</span></div><button class="btn pri" data-a="fightnew" data-e="${e.id}">Kampf starten</button><button class="btn" data-a="fightadd" data-e="${e.id}">Zum Kampf dazu</button></div>`;
 const box=(t,v,cls)=>v?`<div class="${cls}"><span class="hint" style="display:block;font-weight:600;${cls==='pl'?'color:var(--teal)':cls==='sec'?'color:var(--wineInk)':''}">${t}</span><p class="ro">${esc(v)}</p></div>`:'';
 const mainCol=sc?`<article class="card"><div class="ch"><h3>${esc(sc.title)}</h3>
  <label style="display:flex;gap:6px;align-items:center;min-height:44px"><input type="checkbox" data-c="scenes" data-id="${sc.id}" data-f="done" ${sc.done?'checked':''} style="width:20px;height:20px">erledigt</label>
  <a class="btn" href="#szenen" style="text-decoration:none;display:inline-flex;align-items:center">Bearbeiten</a></div>
  ${sc.place||sc.goal?`<p style="margin:0">${sc.place?`<b>Ort:</b> ${esc(sc.place)}`:''}${sc.place&&sc.goal?' · ':''}${sc.goal?`<b>Ziel:</b> ${esc(sc.goal)}`:''}</p>`:''}
  <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="btn" data-a="tvtext" aria-pressed="${tvText}">${tvText?'Spielerwissen auf dem TV: an':'Spielerwissen auf dem TV: aus'}</button>${(sc.music||[]).map((m,i)=>`<button class="btn" data-a="play" data-id="${sc.id}" data-i="${i}" title="${esc(m.name)}">${audRef===m.ref&&!aud.paused?'⏸':'▶'}</button><span style="align-self:center">${esc(m.name||'Musik')}</span>`).join('')}</div>
  ${sc.read?`<div class="read">${esc(sc.read)}</div>`:''}
  <div class="pair">${box('Spielerwissen',sc.player,'pl')}${box('SL-Geheimnis',sc.secret,'sec')}</div>
  ${box('Mögliche Ausgänge',sc.outcomes,'')}
  ${s.encounters.filter(e=>e.scene===sc.id).map(encRow).join('')}${sc.img?thumb(sc.img,1):''}<p class="hint">Diese Szene steht auf dem TV, solange „TV: Szene“ gewählt ist.</p></article>`:'<div class="empty">Leg in „Vorbereiten → Szenen“ die erste Szene an.</div>';
 const npcs=s.npcs.map(n=>`<details class="npc"><summary>${esc(n.name)}${n.role?` <span class="hint">· ${esc(n.role)}</span>`:''}</summary>
  ${n.voice?`<p><b>Stimme:</b> ${esc(n.voice)}</p>`:''}${n.motive?`<p><b>Will:</b> ${esc(n.motive)}</p>`:''}${n.player?`<p style="color:var(--teal)"><b>Spieler wissen:</b> ${esc(n.player)}</p>`:''}${n.secret?`<p style="color:var(--wineInk)"><b>Geheim:</b> ${esc(n.secret)}</p>`:''}</details>`).join('')||'<p class="hint">Keine NSCs in dieser Sitzung.</p>';
 return `<div class="split l"><aside class="stick"><h2>Szenen</h2>${list}${loose.length?`<h2 style="margin-top:16px">Weitere Begegnungen</h2>${loose.map(encRow).join('')}`:''}</aside>
 <section>${mainCol}</section>
 <aside class="stick"><article class="card"><div class="ch"><h3>Karte</h3><button class="btn${tvMode==='karte'?' pri':''}" data-a="tvm" data-m="karte">Auf den TV</button></div>${S.map?thumb(S.map,1):'<p class="hint">Noch keine Karte.</p>'}<span class="btn fbtn" style="margin-top:8px">Karte wählen …<input type="file" accept="image/*" data-up="map"></span></article>
 <article class="card"><div class="ch"><h3>Rückblick</h3><button class="btn${tvMode==='rueckblick'?' pri':''}" data-a="tvm" data-m="rueckblick">Auf den TV</button></div>${(()=>{const r=recapFor(s);return r.text?`<p class="hint" style="margin:0">Zeigt den Rückblick aus „${esc(r.title)}“. Nur Spielerwissen.</p>`:'<p class="hint" style="margin:0">Noch kein Rückblick. Schreib ihn unter „Notizen & Archiv → Rückblick für die Spieler“.</p>'})()}</article>
 <article class="card"><h2>Kalender</h2>${calBox()}</article>
 <article class="card"><h2>Fraktionsuhren</h2>${clockMini()}</article>
 <article class="card"><h2>NSCs</h2>${npcs}</article>
 <article class="card">${s.golarion?`<p style="margin:0"><b>Golarion-Datum:</b> ${esc(s.golarion)}</p>`:''}${qnBox(s)}${field('s',s.id,'protocol','Mitschrift (Stichpunkte, landen in „Notizen & Archiv“)','a',s.protocol)}${s.notes?`<details style="margin-top:10px"><summary>Vorbereitete Notizen</summary><p class="ro">${esc(s.notes)}</p></details>`:''}</article></aside></div>`}

/* ---------- Kampf ---------- */
const K=()=>S.fight;
const mk=(name,type,lvl,ini,hp,ac,per)=>({id:'c'+uid(),name,type,lvl,ini,hp,max:hp,tmp:0,ac,per,cond:{},used:0,avail:3,react:false,dead:false});
const snap=()=>{hist.push(JSON.stringify(S.fight));if(hist.length>50)hist.shift()};
const flog=(t,w)=>{K().log.unshift({t:`R${K().round}: ${t}`,w:!!w});K().log=K().log.slice(0,100)};
const fcur=()=>K().list[K().turn];
const cv=(c,k)=>c.cond[k]||0;
function adjStats(k,haz){let lvl=+k.level||0,hp=+k.hp||0,ac=+k.ac,per=+k.per||0,a=haz?0:+k.adj||0;const miss=!(hp>0)||k.ac===''||k.ac==null;
 if(miss){hp=hp>0?hp:10;ac=isNaN(ac)?15:ac}
 let name=String(k.name||(haz?'Gefahr':'Gegner')).replace(/\s*\([^)]*\)\s*$/,'');
 if(a===1){hp+=lvl<=1?10:lvl<=4?15:lvl<=19?20:30;ac+=2;per+=2;lvl+=lvl<=0?2:1;name='Elite-'+name}
 if(a===-1){hp=Math.max(1,hp-(lvl<=2?10:lvl<=5?15:lvl<=20?20:30));ac-=2;lvl-=lvl===1?2:1;name=name+' (schwach)'}
 return {name,lvl,hp,ac,per,miss}}
function findEnc(id){for(const s of S.sessions){const e=s.encounters.find(x=>x.id===id);if(e)return e}return null}
function encToFight(id,mode){const e=findEnc(id);if(!e)return;snap();
 const had=K().list.some(c=>c.type!=='s');
 if(mode==='new'){S.fight={...blankFight(),enc:e.title};if(had)flog('Vorheriger Kampf ersetzt. „Rückgängig“ holt ihn zurück.',1);for(const p of S.pcs){const c=mk(p.name,'s',+p.lvl||0,null,Math.max(1,+p.max||1),+p.ac||10,+p.per||0);c.hp=Math.min(c.max,Math.max(0,p.hp===''||p.hp==null?c.max:+p.hp));c.tmp=+p.tmp||0;c.cond={...(p.cond||{})};c.pc=p.id;K().list.push(c)}}
 let n0=0;
 for(const k of e.creatures){const n=Math.max(1,+k.count||1),st=adjStats(k);
  for(let j=1;j<=n;j++){const c=mk(n>1?`${st.name} ${j}`:st.name,'g',st.lvl,null,st.hp,st.ac,st.per);c.chk=st.miss;K().list.push(c);n0++}}
 for(const h of e.hazards){if(h.type==='komplex'){const st=adjStats(h,1);const c=mk(st.name,'h',st.lvl,null,st.hp,st.ac,st.per);c.chk=st.miss;K().list.push(c);n0++}
  else flog(`Gefahr bereit: ${h.name||'Gefahr'} (Stufe ${h.level}). Einfache Gefahren lösen einmal aus und brauchen keine Initiative.`,1)}
 flog(mode==='new'?`Kampf „${e.title}“ beginnt: ${n0} Gegner, ${S.pcs.length} SC. SC-Initiative eintragen, dann „Sortieren“.`:`${n0} Gegner aus „${e.title}“ kommen dazu.`,1);
 if(mode==='new')K().turn=0;tvMode='kampf';saveF();location.hash='kampf';if(view==='kampf')render()}
function endFight(){snap();const n=syncToSheets();
 for(const p of S.pcs)for(const k of COMBAT)delete p.cond[k];
 const title=K().enc;S.fight=blankFight();S.fight.log=[{t:`Kampf${title?` „${title}“`:''} beendet. TP und bleibende Zustände von ${n} SC stehen auf den Charakterbögen; Kampfzustände wie „Liegend“ wurden entfernt.`,w:false}];tvMode='szene';
 saveF();touch();render()}
function startTurn(c){if(!c)return;c.react=false;c.used=0;
 let a=3+(c.cond.beschleunigt?1:0),st=cv(c,'betaeubt'),sl=cv(c,'verlangsamt');
 if(st>0){const lost=Math.min(a,st);a-=lost;c.cond.betaeubt=st-lost;if(!c.cond.betaeubt)delete c.cond.betaeubt;flog(`${c.name} ist betäubt: verliert ${lost} Aktion(en).`,1)}
 else if(sl>0){a=Math.max(0,a-sl);flog(`${c.name} ist verlangsamt ${sl}: ${a} Aktion(en).`,1)}
 c.avail=a;if(c.cond.sterbend)flog(`${c.name}: Genesungswurf, Flachwurf SG ${10+c.cond.sterbend}.`,1)}
function endTurn(c){if(!c)return;
 if(c.cond.fortlaufend)flog(`${c.name}: ${c.cond.fortlaufend} fortlaufender Schaden, dann Flachwurf SG 15.`,1);
 if(c.cond.veraengstigt){c.cond.veraengstigt--;if(!c.cond.veraengstigt)delete c.cond.veraengstigt;flog(`${c.name}: Verängstigt sinkt auf ${c.cond.veraengstigt||0}.`)}}
function nextTurn(){const k=K();if(!k.list.length)return;snap();endTurn(fcur());
 let n=k.turn,g=0;do{n++;if(n>=k.list.length){n=0;k.round++;flog('Neue Runde.')}g++}while(k.list[n].dead&&g<=k.list.length);
 k.turn=n;startTurn(fcur());flog(`${fcur().name} ist am Zug.`);saveF();render();
 document.querySelector('.c.on')?.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}
function undo(){if(hist.length){S.fight=JSON.parse(hist.pop());saveF();render()}}
function sortIni(){snap();const k=K(),c=fcur();
 k.list.forEach(x=>{if(x.ini===null||x.ini===''||isNaN(x.ini)){x.ini=Math.ceil(Math.random()*20)+(+x.per||0);flog(`${x.name} würfelt Initiative: ${x.ini}.`)}});
 k.list.sort((a,b)=>b.ini-a.ini||(a.type!=='s')-(b.type!=='s'));k.turn=Math.max(0,k.list.indexOf(c));saveF();render()}
function dmg(c,n){if(n<=0)return;snap();let r=n;
 if(c.tmp){const t=Math.min(c.tmp,r);c.tmp-=t;r-=t}
 const was=c.hp;c.hp=Math.max(0,c.hp-r);flog(`${c.name} erleidet ${n} Schaden (${c.hp}/${c.max}).`);
 if(c.hp===0&&was>0){
  if(c.type!=='s'&&c.type!=='v'){c.dead=true;flog(`${c.name} ist besiegt.`,1)}
  else{const d=Math.max(cv(c,'sterbend'),1+cv(c,'verwundet'));c.cond.sterbend=d;c.cond.bewusstlos=1;flog(`⚙ ${c.name} fällt: Sterbend ${d} (bei krit. Treffer +1 manuell).`,1);chkDeath(c)}
 }else if(c.hp===0&&c.cond.sterbend){c.cond.sterbend++;flog(`${c.name}: Schaden bei 0 TP, Sterbend ${c.cond.sterbend}.`,1);chkDeath(c)}
 saveF();render()}
function chkDeath(c){if(cv(c,'sterbend')>=4-cv(c,'todgeweiht')){c.dead=true;flog(`${c.name} ist tot.`,1)}}
function heal(c,n){if(n<=0)return;snap();const was=c.hp;c.hp=Math.min(c.max,c.hp+n);flog(`${c.name} heilt ${c.hp-was} TP (${c.hp}/${c.max}).`);
 if(was===0&&c.hp>0&&c.cond.sterbend){delete c.cond.sterbend;c.cond.verwundet=cv(c,'verwundet')+1;flog(`⚙ ${c.name} stabil: Verwundet ${c.cond.verwundet}, bleibt bewusstlos bis Aufwachen.`,1)}
 if(c.hp>0)c.dead=false;saveF();render()}
const sg=v=>v===''||v==null?'–':(+v>=0?'+':'')+(+v);
const hpCls=c=>{const p=c.hp/c.max;return p<=.25?'cr':p<=.5?'lo':''};
const TYP={g:['Gegner','fo'],s:['SC','s'],v:['Verbündet',''],h:['Gefahr','w']};
function card(c,i){const on=i===K().turn,chips=Object.entries(c.cond).map(([k,v])=>{const d=CM[k];if(!d)return'';
  return `<span class="cc" title="${esc(d[2])}: ${esc(d[4])}"><button class="ccn" data-a="cref" data-k="${k}" title="Regel nachlesen">${esc(d[1])}</button>${d[3]?` <button data-x="cm" data-k="${k}" aria-label="${esc(d[1])} senken">−</button><b>${v}</b><button data-x="cp" data-k="${k}" aria-label="${esc(d[1])} erhöhen">+</button>`:''}<button data-x="cx" data-k="${k}" aria-label="${esc(d[1])} entfernen">×</button></span>`}).join('');
 let pips='';for(let a=0;a<Math.max(3,c.avail);a++)pips+=`<button class="d ${a>=c.avail?'x':a<c.used?'u':''}" data-x="act" data-n="${a}" aria-label="Aktion ${a+1}" title="Aktion ${a+1}: anklicken, wenn verbraucht"></button>`;
 const t=TYP[c.type]||TYP.g,tw=Math.min(100,c.tmp/c.max*100),p=c.pc&&S.pcs.find(x=>x.id===c.pc);
 return `<article class="c${on?' on':''}${c.dead?' dead':c.hp===0?' ko':''}${c.tvoff?' tvoff':''}" data-i="${i}">
 <input class="ini" type="number" data-fi="ini" value="${c.ini??''}" aria-label="Initiative" title="Initiative" placeholder="Ini">
 <div class="cn"><span class="nm">${esc(c.name)}</span> <span class="tag ${t[1]}">${t[0]}</span>${c.chk?' <span class="tag w" title="In der Begegnung fehlten TP oder RK: Platzhalter, bitte prüfen">Werte fehlen</span>':''}${c.dead?' <span class="tag fo">besiegt</span>':''}${c.tvoff?' <span class="tag" title="Wird auf dem TV nicht gezeigt">TV aus</span>':''}
  <span class="stt">Stufe ${c.lvl} · RK <b>${c.ac}</b> · Wahrn. ${c.per>=0?'+':''}${c.per}${p&&p.fort!==''?` · Zäh ${sg(p.fort)} · Ref ${sg(p.ref)} · Wil ${sg(p.will)}`:''}</span></div>
 <div class="hpw"><span class="hpt">${c.hp}/${c.max} TP${c.tmp?` <small>+${c.tmp} temp.</small>`:''}</span><div class="hb"><i class="${hpCls(c)}" style="width:${c.hp/c.max*100}%"></i>${c.tmp?`<em style="width:${tw}%"></em>`:''}</div></div>
 <div class="hpi"><input class="hpv" type="number" min="0" inputmode="numeric" placeholder="±" aria-label="Wert für ${esc(c.name)}" title="Zahl eintippen, dann Schaden (oder Enter) bzw. Heilen"><button class="btn" data-x="dmg" style="color:var(--red)">Schaden</button><button class="btn" data-x="heal" style="color:var(--hp)">Heilen</button></div>
 <div class="acts">${pips}<button class="r ${c.react?'u':''}" data-x="re" aria-label="Reaktion" title="Reaktion: anklicken, wenn verbraucht"></button></div>
 ${chips?`<div class="cnd">${chips}</div>`:''}<div class="cnd"><select aria-label="Zustand hinzufügen" data-x="addc"><option value="">+ Zustand</option>${CONDS.map(d=>`<option value="${d[0]}">${esc(d[1])}</option>`).join('')}</select></div>
 <details class="menu cmenu"><summary class="btn ic" aria-label="Weitere Aktionen für ${esc(c.name)}" title="Weitere Aktionen">⋯</summary><div class="mpop">
  <button class="btn ghost" data-x="tmp">Eingetippten Wert als temporäre TP</button><button class="btn ghost" data-x="up">▲ In der Reihenfolge nach oben</button><button class="btn ghost" data-x="dn">▼ In der Reihenfolge nach unten</button>
  <button class="btn ghost" data-x="tv">${c.tvoff?'Auf dem TV zeigen':'Auf dem TV verbergen'}</button><button class="btn ghost warn" data-x="del">Aus dem Kampf entfernen</button></div></details></article>`}
function fightView(){syncFromSheets();const k=K(),s=cur(),pl=L();
 const encs=[...s.encounters.map(e=>[e,s]),...S.sessions.filter(x=>x!==s).flatMap(x=>x.encounters.map(e=>[e,x]))];
 const opts=encs.map(([e,x])=>`<option value="${e.id}">${esc(e.title)}${x!==s?` (${esc(x.title)})`:''}</option>`).join('');
 const hasFoes=k.list.some(c=>c.type!=='s');
 const running=k.list.length>0;
 const load=`<article class="card load">${running?'<details class="fsec"><summary>Begegnung aus der Vorbereitung übernehmen</summary>':'<h2>Begegnung aus der Vorbereitung übernehmen</h2>'}
  ${encs.length?`<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center"><select id="encsel" style="flex:1 1 220px;min-height:44px;border:1px solid var(--line);border-radius:8px;background:var(--field);padding:6px 10px" aria-label="Begegnung">${opts}</select>
  <button class="btn pri" data-a="fightsel" data-m="new">${hasFoes&&armed!=='newfight'?'Neuen Kampf starten':hasFoes?'Laufenden Kampf wirklich ersetzen?':'Kampf starten'}</button><button class="btn" data-a="fightsel" data-m="add">Zum laufenden Kampf dazu</button></div>
  <p class="hint">„Kampf starten“ holt die ${S.pcs.length} SC aus „Gruppe“ mit ihren aktuellen TP dazu. Komplexe Gefahren kommen mit in die Initiative.</p>`:'<p class="hint" style="margin:0">Noch keine Begegnungen vorbereitet. Leg sie unter „Vorbereiten → Begegnungen“ an.</p>'}${running?'</details>':''}</article>`;
 return `<div class="split fsplit"><section>${running?'':load+'<div style="height:16px"></div>'}
 <div class="flist">${k.list.length?k.list.map(card).join(''):'<div class="empty">Noch niemand im Kampf. Oben eine Begegnung übernehmen oder unten Teilnehmer hinzufügen.</div>'}</div>
 <p class="hint">Automatik mit ⚙: Verängstigt sinkt am Zugende, Verlangsamt/Betäubt/Beschleunigt ändern die Aktionen, 0 TP setzt bei SC Sterbend. Leertaste: nächster Zug, Strg+Z: rückgängig.</p>
 ${running?load:''}<article class="card"><details class="fsec"${running?'':' open'}><summary>Teilnehmer von Hand hinzufügen</summary>
  <form id="addf" class="fg"><label>Name<input id="fn" required placeholder="z. B. Goblin-Krieger"></label>
  <label>Art<select id="ft"><option value="g">Gegner</option><option value="s">Spielercharakter</option><option value="v">Verbündeter</option><option value="h">Gefahr</option></select></label>
  <label>Stufe<input id="fl" type="number" value="0"></label><label>Initiative<input id="fi" type="number" placeholder="Wurf"></label>
  <label>TP max<input id="fh" type="number" value="10"></label><label>RK<input id="fa" type="number" value="15"></label>
  <label>Wahrn.<input id="fp" type="number" value="5"></label><label>Anzahl<input id="fc" type="number" value="1" min="1" max="12"></label>
  <button class="btn pri" style="align-self:end">Hinzufügen</button></form>
  <p class="hint">Bei Anzahl &gt; 1 werden die Kopien durchnummeriert. Leere Initiative wird beim Sortieren mit W20 + Wahrnehmung gewürfelt.</p></details></article></section>
 <aside class="stick"><article class="card">${qnBox(s,1)}</article><article class="card"><div class="ch"><h3>Protokoll</h3>${k.list.length?`<button class="btn warn" data-a="endfight">${armed==='endfight'?'Wirklich beenden?':'Kampf beenden'}</button>`:''}</div><ol class="fl">${k.log.map(l=>`<li class="${l.w?'w':''}">${esc(l.t)}</li>`).join('')}</ol></article>
 <article class="card"><div class="stabs"><button class="btn" data-a="side" data-t="sg" aria-pressed="${side==='sg'}" title="Schwierigkeitsgrade">SG</button><button class="btn" data-a="side" data-t="zu" aria-pressed="${side==='zu'}">Zustände</button><button class="btn" data-a="side" data-t="ak" aria-pressed="${side==='ak'}">Aktionen</button><button class="btn" data-a="side" data-t="rg" aria-pressed="${side==='rg'}">Regeln</button></div>
 ${side==='sg'?`<div class="scroll" style="max-height:320px;overflow:auto"><table class="sgt"><tr><th>Stufe</th><th class="n">SG</th><th>Zauberstufe</th><th class="n">SG</th></tr>${SGL.map((v,l)=>`<tr class="${l===pl?'hl':''}"><td>${l}</td><td class="n">${v}</td><td>${l>=1&&l<=10?l+'. Stufe':''}</td><td class="n">${l>=1&&l<=10?RANK[l-1]:''}</td></tr>`).join('')}</table></div>
  <h2 style="margin-top:14px">Einfache SG</h2><table class="sgt"><tr><td>Ungeübt</td><td class="n">10</td><td>Geübt</td><td class="n">15</td></tr><tr><td>Experte</td><td class="n">20</td><td>Meister</td><td class="n">30</td></tr><tr><td>Legendär</td><td class="n">40</td><td></td><td></td></tr></table>
  <h2 style="margin-top:14px">Anpassen</h2><table class="sgt"><tr><td>Unglaublich leicht</td><td class="n">−10</td><td>Schwer</td><td class="n">+2</td></tr><tr><td>Sehr leicht</td><td class="n">−5</td><td>Sehr schwer</td><td class="n">+5</td></tr><tr><td>Leicht</td><td class="n">−2</td><td>Unglaublich schwer</td><td class="n">+10</td></tr></table>
  <p class="hint">Hervorgehoben: Gruppenstufe ${pl}. Original-Grundregelwerk. Quelle: <a href="https://2e.aonprd.com/Rules.aspx?ID=2629">AoN, Level-Based DCs</a>. Krit. Erfolg: SG um 10 übertroffen; natürliche 20/1 verschieben eine Stufe.</p>`
 :`<input id="zq" type="search" value="${esc(refQ)}" placeholder="${side==='ak'?'Aktion suchen …':side==='rg'?'Regel suchen …':'Zustand suchen …'}" style="width:100%;min-height:44px;border:1px solid var(--line);border-radius:8px;background:var(--field);padding:6px 10px"><dl id="cref" class="cref">${refRows()}</dl>
  <p class="hint">Kurzfassung nach dem Original-Grundregelwerk; deutsche Namen sind eigene Übersetzungen und nicht mit dem deutschen Regelwerk abgeglichen. ◆ = 1 Aktion, ◆◆ = 2, ⟲ = Reaktion, ◇ = freie Aktion. Quelle: <a href="${side==='ak'?'https://2e.aonprd.com/Actions.aspx':side==='rg'?'https://2e.aonprd.com/Rules.aspx':'https://2e.aonprd.com/Conditions.aspx'}">Archives of Nethys</a>. Im Zweifel: „? Regelfrage“.</p>`}</article></aside></div>`}
const ACTS=[["Schreiten", "Stride", "◆", "Bewegung bis zu deiner Geschwindigkeit."], ["Schritt", "Step", "◆", "1,5 m (5 Fuß) vorsichtig bewegen; löst keine Reaktionen wie Gelegenheitsangriff aus. Nicht in schwieriges Gelände, nur mit Landgeschwindigkeit, Geschwindigkeit mind. 3 m."], ["Angriff", "Strike", "◆", "Angriffswurf gegen die RK eines Ziels in Reichweite. Erfolg: Schaden; krit. Erfolg (RK um 10 übertroffen oder nat. 20): doppelter Schaden."], ["Interagieren", "Interact", "◆", "Gegenstand nehmen, ziehen, wegstecken, Tür öffnen u. Ä. (Manipulieren: kann Gelegenheitsangriffe auslösen)."], ["Loslassen", "Release", "◇", "Etwas Gehaltenes fallen lassen oder eine Hand von der Waffe nehmen. Löst keine Reaktionen aus."], ["Suchen", "Seek", "◆", "Bereich nach Kreaturen absuchen (z. B. 9-m-Kegel oder 4,5-m-Explosion) oder 3×3 m neben dir nach Objekten/Fallen. SL würfelt geheim Wahrnehmung."], ["In Deckung gehen", "Take Cover", "◆", "Voraussetzung: Deckung oder liegend. Standard-Deckung wird zu großer Deckung (+4 auf RK, Reflex gegen Flächen, Heimlichkeit); sonst +2. Endet, wenn du dich bewegst, eine Angriffsaktion nutzt oder bewusstlos wirst."], ["Hinlegen", "Drop Prone", "◆", "Du wirst liegend."], ["Aufstehen", "Stand", "◆", "Du stehst aus „liegend“ auf."], ["Kriechen", "Crawl", "◆", "Liegend 1,5 m bewegen und liegend bleiben (Geschwindigkeit mind. 3 m)."], ["Schild heben", "Raise a Shield", "◆", "Schild-Situationsbonus auf RK bis zum Beginn deines nächsten Zuges. Schildblock (Reaktion) nur mit dem entsprechenden Talent bzw. Klassenmerkmal."], ["Entkommen", "Escape", "◆", "Gegen gepackt, festgesetzt, bewegungsunfähig: Wurf mit unbewaffnetem Angriffsmodifikator (oder Akrobatik/Athletik) gegen den SG der Quelle. Hat das Angriffs-Merkmal (Mehrfachangriffsmalus)."], ["Springen", "Leap", "◆", "Kurzer Sprung: 3 m weit (Geschw. ≥ 4,5 m) bzw. 4,5 m (Geschw. ≥ 9 m); senkrecht 0,9 m hoch und 1,5 m weit."], ["Weitsprung", "Long Jump", "◆◆", "Schreiten (mind. 3 m), dann Sprung; Athletik-SG = Distanz in Fuß. Nicht weiter als deine Geschwindigkeit."], ["Hochsprung", "High Jump", "◆◆", "Schreiten (mind. 3 m), dann Athletik SG 30. Erfolg: 1,5 m hoch; krit.: 2,4 m."], ["Klettern", "Climb", "◆", "Beide Hände frei; Athletik gegen SG der Wand. Du bist auf dem falschen Fuß. Erfolg: 1,5 m (meist); krit. Fehlschlag: Sturz."], ["Helfen", "Aid", "⟲", "Vorbereitung im eigenen Zug, dann Reaktion: Wurf meist SG 20 (Original). Erfolg +1, krit. +2/+3/+4 je nach Übungsgrad; krit. Fehlschlag −1."], ["Vorbereiten", "Ready", "◆◆", "Eine Aktion mit Auslöser festlegen; tritt er vor deinem nächsten Zug ein, nutzt du sie als Reaktion. Mehrfachangriffsmalus bleibt wie beim Vorbereiten."], ["Verzögern", "Delay", "◇", "Zu Zugbeginn aus der Initiative treten; am Ende eines anderen Zuges wieder einsteigen (neue Position). Bis dahin keine Reaktionen."], ["Zauber aufrechterhalten", "Sustain a Spell", "◆", "Verlängert einen aufrechterhaltenen Zauber bis zum Ende deines nächsten Zuges."], ["Hinweisen", "Point Out", "◆", "Eine für Verbündete unbemerkte Kreatur wird für sie nur „versteckt“."], ["Packen", "Grapple", "◆", "Athletik gegen Zähigkeits-SG, eine Hand frei, Ziel max. eine Größe größer. Erfolg: gepackt, krit.: festgesetzt (bis Ende deines nächsten Zuges); krit. Fehlschlag: Ziel packt dich oder du wirst liegend. Angriffs-Merkmal."], ["Stoßen", "Shove", "◆", "Athletik gegen Zähigkeits-SG. Erfolg: 1,5 m weg, krit.: 3 m (du darfst nachschreiten). Krit. Fehlschlag: du liegst. Angriffs-Merkmal."], ["Umwerfen", "Trip", "◆", "Athletik gegen Reflex-SG. Erfolg: Ziel liegend; krit.: zusätzlich 1W6 Wucht. Krit. Fehlschlag: du liegst. Angriffs-Merkmal."], ["Entwaffnen", "Disarm", "◆", "Athletik gegen Reflex-SG. Erfolg: −2 für das Ziel mit dem Gegenstand, +2 auf weiteres Entwaffnen; krit.: Gegenstand fällt. Krit. Fehlschlag: du bist auf dem falschen Fuß. Angriffs-Merkmal."], ["Finte", "Feint", "◆", "Täuschung gegen Wahrnehmungs-SG, Ziel in Nahkampfreichweite. Erfolg: auf dem falschen Fuß gegen deinen nächsten Nahkampfangriff in diesem Zug; krit.: gegen deine Nahkampfangriffe bis Ende deines nächsten Zuges."], ["Demoralisieren", "Demoralize", "◆", "Einschüchtern gegen Willens-SG, Ziel bis 9 m. Erfolg: verängstigt 1, krit.: verängstigt 2. Danach 10 Min. immun. −4 ohne gemeinsame Sprache."], ["Verstecken", "Hide", "◆", "Mit Deckung oder Tarnung: Heimlichkeit (geheim) gegen Wahrnehmungs-SG; Erfolg: versteckt statt beobachtet."], ["Schleichen", "Sneak", "◆", "Mit halber Geschwindigkeit bewegen und unbemerkt bleiben; Heimlichkeit gegen Wahrnehmungs-SG."], ["Durchtaumeln", "Tumble Through", "◆", "Schreiten und durch den Raum eines Gegners: Akrobatik gegen Reflex-SG. Erfolg: durch (schwieriges Gelände); Fehlschlag: Bewegung endet davor."], ["Wissen abrufen", "Recall Knowledge", "◆", "Passende Fertigkeit gegen SG nach Kreaturenstufe; Erfolg: eine nützliche Info, krit.: mehr; krit. Fehlschlag: falsche Info."], ["Erste Hilfe", "Administer First Aid", "◆◆", "Heilerwerkzeug. Stabilisieren: Heilkunde gegen 5 + Genesungs-SG (meist 15 + Sterbend-Wert) → Sterbend endet, 0 TP. Blutung stoppen: gegen SG der Blutung."], ["Wunden versorgen", "Treat Wounds", "Aktivität", "10 Min., Heilerwerkzeug, Heilkunde SG 15 (Experte: SG 20 für +10 TP). Erfolg 2W8, krit. 4W8, krit. Fehlschlag 1W8 Schaden. Ziel danach 1 Std. immun."], ["Aufbrechen", "Force Open", "◆", "Athletik (ohne Brechstange −2). Erfolg: offen, aber beschädigt; krit.: offen ohne Schaden; krit. Fehlschlag: klemmt (−2 auf weitere Versuche)."]];
const RULESQ=[["Mehrfachangriffsmalus", "Multiple Attack Penalty", "2. Angriff im Zug −5, ab dem 3. −10; mit wendiger Waffe (agile) −4/−8. Gilt für alle Aktionen mit Angriffs-Merkmal (auch Packen, Stoßen …)."], ["In die Zange nehmen", "Flanking", "Du und ein Verbündeter steht auf gegenüberliegenden Seiten eines Gegners und könnt ihn beide im Nahkampf angreifen: Er ist gegen euch auf dem falschen Fuß (−2 RK)."], ["Deckung", "Cover", "Leicht (Kreatur dazwischen): +1 RK. Standard: +2 RK, Reflex gegen Flächen, Heimlichkeit. Groß: +4. Völlig: kein Ziel möglich."], ["Tarnung / Versteckt", "Concealed / Hidden", "Verborgen: Flachwurf SG 5 vor dem Angriff. Versteckt (Position bekannt): Flachwurf SG 11, du bist gegen es auf dem falschen Fuß."], ["Liegend", "Prone", "Auf dem falschen Fuß, −2 Situationsmalus auf Angriffe; von Bewegungen nur Kriechen und Aufstehen. Mit „In Deckung gehen“ große Deckung gegen Fernkampf."], ["Gelegenheitsangriff", "Attack of Opportunity", "Keine Standardreaktion! Nur Kämpfer und manche Monster. Auslöser: Eine Kreatur in Reichweite nutzt eine Manipulieren- oder Bewegungsaktion, macht einen Fernkampfangriff oder verlässt bei einer Bewegung ein Feld. Kein Mehrfachangriffsmalus."], ["Sterben und Genesung", "Dying / Recovery Check", "Bei 0 TP: sterbend 1 (+ verwundet-Wert; krit. Treffer: sterbend 2). Zugbeginn: Flachwurf SG 10 + sterbend. Erfolg −1, krit. −2, Fehlschlag +1, krit. Fehlschlag +2. Bei sterbend 4 tot. Danach verwundet +1."], ["Heldenpunkte", "Hero Points", "Start 1 pro Sitzung. 1 Punkt: Wurf wiederholen (zweiter zählt). Alle Punkte: dem Tod entgehen – sterbend entfernt, 0 TP, nicht verwundet erhöht."], ["Sturz", "Falling", "Halbe Fallhöhe in Fuß als Wuchtschaden (3 m ≈ 5 Schaden), danach liegend. Weicher Untergrund mindert."], ["Kritischer Erfolg", "Degrees of Success", "SG um 10 übertroffen = krit. Erfolg, um 10 verfehlt = krit. Fehlschlag. Natürliche 20 / 1 verschiebt eine Stufe hoch / runter."], ["Aktionen pro Zug", "Actions", "3 Aktionen + 1 Reaktion pro Runde. Freie Aktionen beliebig (sofern ohne Auslöser)."], ["Schwieriges Gelände", "Difficult Terrain", "Jedes Feld kostet 1,5 m extra (+5 Fuß); großes schwieriges Gelände +3 m. Kein Schritt hinein."], ["Nicht-tödlicher Schaden", "Nonlethal", "Mit nicht-tödlichem Angriff bei 0 TP: bewusstlos statt sterbend. Tödliche Waffe nichttödlich: −2 auf den Angriff."]];
function refRows(){const q=refQ.toLowerCase();
 if(side==='ak')return ACTS.filter(d=>(d[0]+d[1]+d[3]).toLowerCase().includes(q)).map(d=>`<dt>${esc(d[0])} <span class="stt">(${esc(d[1])}) · ${esc(d[2])}</span></dt><dd>${esc(d[3])}</dd>`).join('');
 if(side==='rg')return RULESQ.filter(d=>(d[0]+d[1]+d[2]).toLowerCase().includes(q)).map(d=>`<dt>${esc(d[0])} <span class="stt">(${esc(d[1])})</span></dt><dd>${esc(d[2])}</dd>`).join('');
 return CONDS.filter(d=>(d[1]+d[2]+d[4]).toLowerCase().includes(q)).map(d=>`<dt>${esc(d[1])} <span class="stt">(${esc(d[2])})${d[3]?' · mit Wert':''}</span></dt><dd>${esc(d[4])}</dd>`).join('')}

/* ---------- Gerüst ---------- */
function sessHead(s){return `<article class="card shead"><div class="shrow"><label class="f ttl"><span>Sitzung</span><input data-c="s" data-id="${s.id}" data-f="title" value="${esc(s.title)}"></label></div>
 <div class="shrow"><label class="f sm"><span>Spieltermin</span><input type="date" data-c="s" data-id="${s.id}" data-f="date" value="${esc(s.date)}"></label>
  <label class="f sm"><span>Golarion-Datum</span><input data-c="s" data-id="${s.id}" data-f="golarion" value="${esc(s.golarion)}" placeholder="z. B. 3. Rova 4725 AR"></label>
  <label class="f num" title="Stufe der Gruppe in dieser Sitzung; zählt für Bedrohung, Beute und SG"><span>Stufe (Sitzung)</span><input type="number" min="1" max="20" data-c="s" data-id="${s.id}" data-f="level" value="${esc(s.level??S.party.level)}"></label>
  <label class="f num" title="Anzahl der Spielercharaktere; zählt für das Bedrohungsbudget"><span>Spieler</span><input type="number" min="1" max="10" data-c="p" data-f="size" value="${esc(S.party.size)}"></label>
  <label class="chk"><input type="checkbox" data-c="s" data-id="${s.id}" data-f="played" ${s.played?'checked':''}> gespielt</label>
  <span class="shbtn"><button class="btn" data-a="new">+ Neue Sitzung</button>
  <details class="menu"><summary class="btn ic" aria-label="Weitere Aktionen" title="Weitere Aktionen">⋯</summary><div class="mpop"><button class="btn ghost warn" data-a="delsess">Diese Sitzung löschen …</button></div></details></span></div></article>`}
function tvBar(){return `<div class="tvbar" role="group" aria-label="Fernseher"><span>TV</span><button data-a="tvopen" title="TV-Fenster öffnen">Öffnen</button>${[['szene','Szene'],['rueckblick','Rückblick'],['kampf','Kampf'],['karte','Karte'],['aus','Aus']].map(([m,t])=>`<button data-a="tvm" data-m="${m}" aria-pressed="${tvMode===m}">${t}</button>`).join('')}</div><span class="mini" id="mini">${miniHTML()}</span>`}
function render(){const s=cur();S.current=s.id;const prep=PREP.some(t=>t[0]===view),k=K();
 const opts=S.sessions.map(x=>`<option value="${x.id}" ${x.id===s.id?'selected':''}>${x.played?'✓ ':''}${esc(x.title||'ohne Titel')}</option>`).join('');
 const lv=`<nav class="lv" aria-label="Ebene"><a href="#start" ${view==='start'?'aria-current="page"':''}>Start</a><a href="#${lastPrep}" ${prep?'aria-current="page"':''}>Vorbereiten</a><a href="#spielen" ${view==='spielen'?'aria-current="page"':''}>Spielen</a><a href="#kampf" ${view==='kampf'?'aria-current="page"':''}>Kampf${k.list.length?` <small>R${k.round}</small>`:''}</a><a href="#charaktere" ${view==='charaktere'?'aria-current="page"':''}>Charaktere</a><a href="#personen" ${view==='personen'?'aria-current="page"':''}>Alle NSCs</a></nav>`;
 let ctx='';
 if(prep)ctx=`<nav class="tabs">${PREP.map(([h,t,c])=>`<a href="#${h}" ${view===h?'aria-current="page"':''}>${t}${c?`<small>${s[c].length}</small>`:''}</a>`).join('')}</nav>`;
 else if(view==='kampf')ctx=`<div class="rnd">Runde <b>${k.round}</b>${k.enc?`<span>· ${esc(k.enc)}</span>`:''}</div>
  <span class="kbtn"><button class="btn" data-a="undo" title="Letzte Änderung im Kampf rückgängig (Strg+Z)">↶ Rückgängig</button><button class="btn" data-a="sort">Nach Initiative sortieren</button><button class="btn pri" data-a="next" title="Leertaste">Nächster Zug ▶</button></span>`;
 else if(view==='start')ctx=`<h1 class="vt">Kampagne · ${S.sessions.length} Sitzung${S.sessions.length===1?'':'en'}</h1>`;
 else ctx=`<h1 class="vt">${esc(s.title)}${s.date?` <small>${new Date(s.date+'T12:00').toLocaleDateString('de-DE',{dateStyle:'long'})}</small>`:''}</h1>`;
 const view0=view==='spielen'?playView(s):view==='kampf'?fightView():view==='start'?startView():view==='charaktere'?pcView():view==='personen'?allNpcView():view==='notizen'?notesView(s):view==='fraktionen'?factionView():listView(PREP.find(t=>t[0]===view)[2],s);
 const y=scrollY;
 $('app').innerHTML=`<header class="top" id="top"><div class="row"><span class="brand">SL-Zentrale</span>${lv}
 <select id="pick" class="pk" aria-label="Sitzung wählen" title="Sitzung wählen">${opts}</select></div>
 <div class="row r2${prep?' tabrow':''}">${ctx}<span class="r2tv">${tvBar()}</span></div></header>
 ${draftOffer?`<div class="banner"><span style="margin-right:auto">Hier liegen ungespeicherte Änderungen von deinem letzten Besuch (${new Date(draftOffer.t).toLocaleString('de-DE')}).</span><button class="btn pri" data-a="restore">Wiederherstellen</button><button class="btn" data-a="discard">Verwerfen</button></div>`:''}
 ${s.sample&&prep?`<div class="banner"><span style="margin-right:auto">Beispielinhalt. Ändere oder lösche ihn nach Belieben.</span><button class="btn" data-a="unsample">Hinweis ausblenden</button></div>`:''}
 <div class="bar"><span id="st" class="st"></span><span class="barb"><button class="btn" data-a="dt" title="Namen, Beute, Begegnungen würfeln">🎲 Tabellen</button><button class="btn" data-a="rq" title="Regelfrage an Claude">? Regelfrage</button><button class="btn${LOCAL?'':' pri'}" data-a="save" title="${LOCAL?'Das ganze Tool mit allen Daten als Datei sichern (Strg+S)':'Strg+S'}">${LOCAL?'⤓ Sicherung herunterladen':'Speichern'}</button></span></div>
 <main>${prep?sessHead(s):''}${view0}</main>${rqOpen?rqPanel():''}${dtOpen?dtPanel():''}`;
 if(view==='begegnungen')s.encounters.forEach(sumEnc);status();hydrate();pushTV();setHH();if(keepScroll){scrollTo(0,y);keepScroll=false}}
let keepScroll=false;
function setHH(){const h=$('top');if(h)document.documentElement.style.setProperty('--hh',h.offsetHeight+'px')}
addEventListener('resize',setHH);
let rqOpen=false,rqText='',rqCtx=true;
function rqContext(){const s=cur(),k=K(),a=[`Gruppe: ${N()} Spielercharaktere, Stufe ${L()} (Sitzung „${s.title}“).`];
 if(k.list.length){const c=fcur();a.push(`Laufender Kampf, Runde ${k.round}${c?`, am Zug: ${c.name}`:''}.`);
  for(const x of k.list){const cs=Object.entries(x.cond||{}).map(([kk,v])=>(CM[kk]?CM[kk][1]:kk)+(v>1?' '+v:'')).join(', ');if(cs)a.push(`${x.name}: ${cs}`)}}
 return a.join('\n')}
function rqPrompt(){return `Regelfrage für Pathfinder 2e – bitte als Regelberater antworten.
Vorgaben: Original-Regelwerk (Core Rulebook, Bestiary usw.), NICHT Remaster; falls sich der Remaster unterscheidet, nur kurz erwähnen. Recherchiere auf Archives of Nethys (2e.aonprd.com, englisch) und verlinke die Fundstelle. Antworte auf Deutsch, knapp und am Tisch nutzbar: zuerst die Antwort in 1–3 Sätzen, dann Details. Nutze die deutschen Regelbegriffe mit dem englischen Begriff in Klammern. Sag klar, wenn du unsicher bist oder eine deutsche Übersetzung nicht offiziell belegt ist.
${rqCtx?'\nKontext:\n'+rqContext()+'\n':''}
Frage: ${rqText.trim()}`}
const rqURL=()=>'https://claude.ai/new?q='+encodeURIComponent(rqPrompt());
const aonURL=()=>'https://2e.aonprd.com/Search.aspx?q='+encodeURIComponent(rqText.trim());
function rqPanel(){const ok=rqText.trim().length>0;
 return `<div class="rqo" role="dialog" aria-label="Regelfrage"><article class="card rqc"><div class="ch"><h3>Regelfrage an Claude</h3><button class="btn ghost" data-a="rqx" style="margin-left:auto" aria-label="Schließen">✕</button></div>
 <p class="hint" style="margin-top:0">Claude öffnet sich in einem neuen Tab mit deiner Frage und recherchiert auf Archives of Nethys (Original-Regelwerk, Antwort auf Deutsch). Die Antwort erscheint dort, nicht hier.</p>
 <label class="f"><span>Deine Frage</span><textarea id="rqt" rows="4" placeholder="z. B. Wie funktioniert Flankieren? Darf ich als Reaktion zweimal Schild hochheben?">${esc(rqText)}</textarea></label>
 <label style="display:flex;gap:8px;align-items:center;margin-top:10px"><input type="checkbox" id="rqc" ${rqCtx?'checked':''}> Gruppenstufe${K().list.length?' und Kampfstand (Runde, Zustände)':''} mitschicken</label>
 <p style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:0"><a id="rqa" class="btn pri${ok?'':' off'}" href="${ok?esc(rqURL()):'#'}" target="_blank" rel="noopener">Claude fragen ↗</a>
 <a id="rqs" class="btn${ok?'':' off'}" href="${ok?esc(aonURL()):'#'}" target="_blank" rel="noopener" title="Direkt suchen, am besten mit dem englischen Begriff">Auf AoN suchen ↗</a>
 <button class="btn" data-a="rqcopy">Frage kopieren</button></p><div id="rqout"></div></article></div>`}
function rqUpd(){const ok=rqText.trim().length>0,a=$('rqa'),b=$('rqs');if(!a)return;a.href=ok?rqURL():'#';b.href=ok?aonURL():'#';a.classList.toggle('off',!ok);b.classList.toggle('off',!ok)}
const RCR=[["Wildschwein (Boar)", 2, 30, 18, 8], ["Boggard-Späher (Boggard Scout)", 1, 24, 16, 7], ["Boggard-Krieger (Boggard Warrior)", 2, 38, 17, 8], ["Grottenschrat-Schläger (Bugbear Thug)", 2, 34, 17, 7], ["Krokodil (Crocodile)", 2, 30, 18, 7], ["Geist (Gemeiner) (Ghost Commoner)", 4, 30, 20, 10], ["Ghul (Ghoul)", 1, 20, 16, 7], ["Riesenfledermaus (Giant Bat)", 2, 30, 18, 11], ["Riesentausendfüßler (Giant Centipede)", -1, 8, 15, 6], ["Riesenratte (Giant Rat)", -1, 8, 15, 5], ["Riesenskorpion (Giant Scorpion)", 3, 45, 19, 9], ["Riesenviper (Giant Viper)", 2, 26, 19, 7], ["Gnoll-Jäger (Gnoll Hunter)", 2, 29, 18, 7], ["Goblin-Kommandant (Goblin Commando)", 1, 18, 17, 5], ["Goblin-Pyro (Goblin Pyro)", 1, 15, 17, 4], ["Goblin-Krieger (Goblin Warrior)", -1, 6, 16, 2], ["Grizzlybär (Grizzly Bear)", 3, 45, 19, 10], ["Harpyie (Harpy)", 5, 68, 22, 12], ["Hobgoblin-Soldat (Hobgoblin Soldier)", 1, 20, 18, 7], ["Jagdspinne (Hunting Spider)", 1, 16, 17, 7], ["Kobold-Späher (Kobold Scout)", 1, 16, 18, 8], ["Kobold-Krieger (Kobold Warrior)", -1, 8, 16, 3], ["Leopard (Leopard)", 2, 30, 18, 7], ["Echsenmensch-Verteidiger (Lizardfolk Defender)", 1, 21, 16, 7], ["Echsenmensch-Späher (Lizardfolk Scout)", 1, 17, 17, 8], ["Mitflit (Mitflit)", -1, 10, 15, 4], ["Oger-Krieger (Ogre Warrior)", 3, 50, 17, 5], ["Ork-Rohling (Orc Brute)", 0, 15, 15, 5], ["Ork-Krieger (Orc Warrior)", 1, 23, 18, 6], ["Eulenbär (Owlbear)", 4, 70, 21, 13], ["Poltergeist (Poltergeist)", 5, 55, 22, 11], ["Skelettwache (Skeleton Guard)", -1, 4, 16, 2], ["Warg (Warg)", 2, 36, 17, 8], ["Werratte (Wererat)", 2, 45, 19, 8], ["Wolf (Wolf)", 1, 24, 15, 7], ["Schlurfender Zombie (Zombie Shambler)", -1, 20, 12, 0]];
const RTER={"Wald": [34, 32, 0, 22, 19, 29, 16, 12, 15, 13, 14, 3, 8], "Straße und Hügel": [28, 27, 18, 12, 26, 17, 15, 13, 34, 21, 20, 3], "Gebirge und Pass": [17, 26, 7, 20, 21, 28, 13, 16, 32], "Höhle und Untergrund": [9, 8, 7, 19, 21, 20, 25, 6, 31, 35, 10, 33], "Sumpf und Seeufer": [4, 2, 1, 23, 24, 11, 8], "Friedhof und Ruinen": [31, 35, 6, 5, 30, 9, 33]};
const RNAMES={"Mensch": ["Aldric Vey", "Mira Hollwand", "Joran Fesk", "Ilsabet Marrow", "Corwin Ashby", "Tessa Dunmere", "Benedikt Kroll", "Elva Starn", "Ruprecht Haag", "Lisane Corvé", "Matthis Brenn", "Oda Feldner", "Severin Quast", "Henrike Sall", "Damian Oster", "Wilma Krähn"], "Zwerg": ["Borin Eisenfaust", "Hilda Steinbart", "Dorrak Kohlhauer", "Grimma Ambossglut", "Thrain Felsgrund", "Bruni Hammerschlag", "Kazrik Tiefstollen", "Sigrun Erzader", "Mordin Grauschild", "Helga Kupferkessel", "Rurik Bergwacht", "Dagna Funkenhand"], "Elf": ["Aelithra", "Caelion", "Seyrinel", "Thaliandor", "Iriveth", "Lorandil", "Nyssara", "Faelwen", "Elorin", "Vaeris", "Sylvaren", "Ithilwe"], "Gnom": ["Fizzwick Lumm", "Pindle Sprosselbart", "Quibbi Funkelzahn", "Nix Zwirbelgrün", "Tolli Kesselklang", "Wibbet Flimmerling", "Zinna Pfeffermoos", "Bopp Glimmerfuß", "Elli Zappelkraut", "Grimbel Schnurrwerk"], "Halbling": ["Pip Apfelbach", "Rosi Butterblum", "Milo Hagedorn", "Lotte Grashüpfer", "Fendrik Teesieb", "Hanni Pfannkuch", "Tobi Kleefeld", "Merri Wiesenkorn", "Bodo Kerzenstumpf", "Linnea Honigtau"], "Halbork": ["Grusha", "Thokk Narbengrin", "Ursa Eisenzahn", "Brakka", "Morgul der Stille", "Zharra", "Kesh Dunkelhaut", "Ogrim", "Varga Schädelspalter", "Durk"], "Goblin": ["Nippa Zahnlos", "Grizzik", "Snerk Feuerfinger", "Bokka", "Zibbit Kesselkopf", "Ratzfatz", "Mugwort", "Kikki Stinkesocke", "Zogg", "Pfiff"]};
const RTRINK=["Ein angelaufener Siegelring mit fremdem Wappen", "Eine Karte mit einem Kreuz – ohne Legende", "Drei Würfel, einer davon gezinkt", "Ein Brief, der mitten im Satz endet", "Ein kleines Holzpferd, liebevoll geschnitzt", "Ein Glas mit einem lebenden Glühwurm", "Ein Schlüssel ohne Bart", "Eine Münze aus einem unbekannten Land", "Ein Medaillon mit dem Bild einer fremden Frau", "Eine Feder, die immer nach Norden zeigt (oder doch magisch?)", "Ein Beutel getrockneter Pilze – lieber nicht essen", "Ein zerrissenes Wanted-Poster", "Eine Spieluhr, die eine traurige Melodie spielt", "Ein Zahn, zu groß für jedes bekannte Tier", "Ein Stück graugrünes Blatt mit geometrischen Adern", "Ein Schuldschein über 30 GM, ausgestellt in einer fernen Stadt", "Eine Flöte aus Knochen", "Ein Kompass, dessen Nadel sich langsam dreht", "Ein Stoffband mit einem fremden Kreuz", "Eine Liste mit fünf Namen, zwei durchgestrichen"];

let dtOpen=false,dtTab='namen',dtAnc='Mensch',dtTer='Wald',dtThr=1,dtRes=null;
const rnd=a=>a[Math.floor(Math.random()*a.length)];
function dtEnc(){const b=budgets()[dtThr].xp;let best=null;for(let i=0;i<40;i++){const r=dtEnc1();if(r&&(!best||Math.abs(r.xp-b)<Math.abs(best.xp-b)||(Math.abs(r.xp-b)===Math.abs(best.xp-b)&&Math.random()<.5)))best=r}return best}
function dtEnc1(){const b=budgets()[dtThr].xp+10,l=L(),pool=RTER[dtTer].map(i=>RCR[i]).filter(c=>{const x=cXP(c[1],0);return x&&x<=b&&c[1]>=l-3});
 if(!pool.length)return null;const a=rnd(pool),xa=cXP(a[1],0);let na=Math.max(1,Math.min(6,Math.floor(b/xa)));if(na>2&&Math.random()<.4)na--;
 const out=[{c:a,n:na}];let rest=b-na*xa;const pool2=pool.filter(c=>c!==a&&cXP(c[1],0)<=rest);
 if(pool2.length&&rest>=10){const c2=rnd(pool2),x2=cXP(c2[1],0),n2=Math.max(1,Math.min(4,Math.floor(rest/x2)));out.push({c:c2,n:n2});rest-=n2*x2}
 while(rest>=xa&&out[0].n<8){out[0].n++;rest-=xa}
 const xp=out.reduce((s,o)=>s+cXP(o.c[1],0)*o.n,0);return{list:out,xp}}
function dtRoll(){if(dtTab==='namen')dtRes=[...RNAMES[dtAnc]].sort(()=>Math.random()-.5).slice(0,3);
 else if(dtTab==='beute'){const l=L(),items=CAT.filter(it=>Math.abs(it[0]-l)<=1);dtRes={item:items.length?rnd(items):null,coins:Math.round((l*4+Math.random()*l*8)),trink:rnd(RTRINK)}}
 else dtRes=dtEnc()}
function dtPanel(){const tab=(k,l)=>`<button class="btn" data-a="dttab" data-t="${k}" aria-pressed="${dtTab===k}">${l}</button>`;let body='';
 if(dtTab==='namen')body=`<label class="f"><span>Volk</span><select id="dtanc">${Object.keys(RNAMES).map(k=>`<option ${k===dtAnc?'selected':''}>${k}</option>`).join('')}</select></label>
  ${dtRes&&Array.isArray(dtRes)?`<ul class="dtl">${dtRes.map((n,i)=>`<li><b>${esc(n)}</b> <button class="btn" data-a="dtnpc" data-i="${i}">Als NSC übernehmen</button></li>`).join('')}</ul>`:''}`;
 else if(dtTab==='beute')body=`<p class="hint" style="margin-top:0">Stufe ${L()}: ein Gegenstand (Stufe ${L()-1}–${L()+1}), etwas Münzgeld und eine Kuriosität ohne Regelwert.</p>${dtRes&&dtRes.trink?`<ul class="dtl">
  ${dtRes.item?`<li><b>${esc(dtRes.item[4])}</b> <span class="hint">(${esc(dtRes.item[3])}, Stufe ${dtRes.item[0]}, ${dtRes.item[1]} GM)</span> <button class="btn" data-a="dtloot" data-k="item">Zur Beute</button></li>`:''}
  <li><b>${dtRes.coins} GM</b> in Münzen <button class="btn" data-a="dtloot" data-k="coins">Zur Beute</button></li><li>${esc(dtRes.trink)} <button class="btn" data-a="dtloot" data-k="trink">Zur Beute</button></li></ul>`:''}`;
 else body=`<div class="ngrid" style="grid-template-columns:1fr 1fr"><label class="f"><span>Gegend</span><select id="dtter">${Object.keys(RTER).map(k=>`<option ${k===dtTer?'selected':''}>${k}</option>`).join('')}</select></label>
  <label class="f"><span>Bedrohung</span><select id="dtthr">${budgets().slice(0,4).map((b,i)=>`<option value="${i}" ${i===dtThr?'selected':''}>${b.de} (${b.xp} EP)</option>`).join('')}</select></label></div>
  ${dtRes&&dtRes.list?`<ul class="dtl">${dtRes.list.map(o=>`<li><b>${o.n}× ${esc(o.c[0])}</b> <span class="hint">Stufe ${o.c[1]}, TP ${o.c[2]}, RK ${o.c[3]}, Wahrn. +${o.c[4]}</span></li>`).join('')}</ul>
  <p style="margin:6px 0">${dtRes.xp} EP ≈ ${threat(dtRes.xp).de} für ${N()} SC auf Stufe ${L()}</p><button class="btn" data-a="dtenc">Als Begegnung übernehmen</button>`:dtRes===null&&dtTab==='beg'?'':''}
  <p class="hint">Werte aus dem Bestiary (Original), deutsche Namen eigene Übersetzung.</p>`;
 return `<div class="rqo" role="dialog" aria-label="Würfeltabellen"><article class="card rqc"><div class="ch"><h3>Würfeltabellen</h3><button class="btn ghost" data-a="dtx" style="margin-left:auto" aria-label="Schließen">✕</button></div>
 <div class="stabs">${tab('namen','Namen')}${tab('beute','Beute')}${tab('beg','Begegnung')}</div>${body}
 <p style="margin-bottom:0"><button class="btn pri" data-a="dtroll">🎲 Würfeln</button></p><p class="hint">Übernommenes landet in der aktuellen Sitzung als „Vorschlag“.</p><div id="dtout"></div></article></div>`}
let npcF={q:'',st:'',rel:'',grp:'',ses:''};
const NST=[['','offen'],['lebt','lebt'],['tot','tot'],['verschwunden','verschwunden'],['verwandelt','verwandelt / befallen'],['unbekannt','unbekannt']];
const NREL=[['','offen'],['verbuendet','verbündet'],['freundlich','freundlich'],['neutral','neutral'],['misstrauisch','misstrauisch'],['feindlich','feindlich']];
function allNpcs(){const r=[];S.sessions.forEach((s,si)=>s.npcs.forEach(n=>r.push({n,s,si})));return r}
function npcMatch(o){const n=o.n,f=npcF;if(f.st&&(n.status||'')!==f.st)return false;if(f.rel&&(n.rel||'')!==f.rel)return false;
 if(f.grp&&(n.group||'')!==f.grp)return false;if(f.ses&&o.s.id!==f.ses)return false;
 if(f.q){const q=f.q.toLowerCase();return [n.name,n.role,n.motive,n.voice,n.player,n.secret,n.group,n.seen,n.threads,n.idea,o.s.title].join(' ').toLowerCase().includes(q)}return true}
function nsel(n,s,f,opts){return `<label class="f"><span>${f==='status'?'Status':'Beziehung zur Gruppe'}</span><select data-c="an" data-s="${s.id}" data-id="${n.id}" data-f="${f}">${opts.map(([v,l])=>`<option value="${v}" ${(n[f]||'')===v?'selected':''}>${l}</option>`).join('')}</select></label>`}
function ninp(n,s,f,label,area,ph=''){const d=`data-c="an" data-s="${s.id}" data-id="${n.id}" data-f="${f}"`;
 return `<label class="f"><span>${label}</span>${area?`<textarea ${d} rows="3" placeholder="${ph}">${esc(n[f]||'')}</textarea>`:`<input ${d} value="${esc(n[f]||'')}" placeholder="${ph}">`}</label>`}
function npcCards(){const L0=allNpcs().filter(npcMatch);
 if(!L0.length)return '<div class="empty">Keine NSCs passen zu Suche und Filter.</div>';
 return L0.map(({n,s})=>{const stl=(NST.find(x=>x[0]===(n.status||''))||NST[0])[1],rl=(NREL.find(x=>x[0]===(n.rel||''))||NREL[0])[1];
  const sug=/^\s*Vorschlag/i.test(n.idea||'');
  return `<article class="card nc st-${esc(n.status||'x')}"><div class="ch"><h3>${esc(n.name)||'<i>ohne Namen</i>'}</h3>
  <span class="ntag">${esc(s.title)}</span>${n.group?`<span class="ntag g">${esc(n.group)}</span>`:''}<span class="ntag s">${stl}</span><span class="ntag rl">${rl}</span>
  <button class="btn ghost" data-a="npcgo" data-s="${s.id}" style="margin-left:auto">In der Sitzung öffnen</button></div>
  ${n.role?`<p class="nrole">${esc(n.role)}</p>`:''}
  <div class="ngrid">${nsel(n,s,'status',NST)}${nsel(n,s,'rel',NREL)}${ninp(n,s,'group','Gruppe / Ort',0,'z. B. Hafenstadt, Diebesgilde, Kult')}${ninp(n,s,'seen','Zuletzt gesehen',0,'Wo und wann?')}</div>
  <div class="cols">${ninp(n,s,'threads','Offene Fäden',1,'Was ist mit dieser Figur noch ungeklärt?')}<div class="${sug?'nsug':''}">${ninp(n,s,'idea','Ideen für einen Wiederauftritt'+(sug?' (Vorschlag)':''),1,'In welcher Situation könnte sie wieder auftauchen?')}</div></div>
  <details class="nmore"><summary>Motivation, Stimme, Geheimnis</summary>${n.motive?`<p><b>Motivation:</b> ${esc(n.motive)}</p>`:''}${n.voice?`<p><b>Stimme:</b> ${esc(n.voice)}</p>`:''}${n.player?`<p class="pl" style="padding:8px 10px"><b>Spielerwissen:</b> ${esc(n.player)}</p>`:''}${n.secret?`<p class="sec" style="padding:8px 10px"><b>SL-Geheimnis:</b> ${esc(n.secret)}</p>`:''}</details></article>`}).join('')}
function allNpcView(){const A=allNpcs(),grps=[...new Set(A.map(o=>o.n.group).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'de'));
 const sel=(k,lab,opts)=>`<label class="f"><span>${lab}</span><select data-nf="${k}"><option value="">alle</option>${opts.map(([v,l])=>`<option value="${esc(v)}" ${npcF[k]===v?'selected':''}>${esc(l)}</option>`).join('')}</select></label>`;
 return `<article class="card" style="margin-top:0"><div class="ch"><h3>Alle NSCs aus allen Sitzungen</h3><span class="hint" style="margin:0">${A.length} Figuren</span></div>
 <p class="hint" style="margin-top:0">Überblick, wen du wieder auftauchen lassen kannst. Änderungen hier landen direkt beim NSC in seiner Sitzung. Ideen, die mit „Vorschlag“ beginnen, sind noch nicht Kanon: Wort löschen oder Text ändern, wenn du zustimmst.</p>
 <div class="nfil"><label class="f"><span>Suche</span><input id="nq" value="${esc(npcF.q)}" placeholder="Name, Ort, Stichwort …"></label>
 ${sel('st','Status',NST.slice(1))}${sel('rel','Beziehung',NREL.slice(1))}${sel('grp','Gruppe / Ort',grps.map(g=>[g,g]))}${sel('ses','Sitzung',S.sessions.map(x=>[x.id,x.title]))}</div></article>
 <div id="nlist">${npcCards()}</div>`}
function qnBox(s,short){const lines=(s.protocol||'').split('\n').filter(x=>x.trim());
 return `<label class="f" style="margin-top:0"><span>Schnellnotiz fürs Protokoll (Enter = mit Uhrzeit speichern)</span><input id="qn" placeholder="z. B. Die Bardin bezirzt den Wirt, Gerücht über den Kult"></label>
 ${short&&lines.length?`<ul class="qnl">${lines.slice(-3).map(l=>`<li>${esc(l)}</li>`).join('')}</ul>`:''}`}
function qnAdd(v){v=v.trim();if(!v)return;const s=cur(),d=new Date(),hm=d.toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'});
 const k=K(),r=k.list.length?` R${k.round}`:'';s.protocol=(s.protocol?s.protocol.replace(/\s+$/,'')+'\n':'')+`[${hm}${r}] ${v}`;touch();render();const q=$('qn');if(q)q.focus()}
const MO=['Abadius','Calistril','Pharast','Gozran','Desnus','Sarenith','Erastus','Arodus','Rova','Lamashan','Neth','Kuthona'];
const WD=['Sonntag','Mondtag','Mühtag','Wohltag','Eidtag','Feuertag','Sterntag'];
function recapOk(x){const r=(x.recap||'').trim();return r&&!/^VORSCHLAG/i.test(r)}
function recapFor(s){if(recapOk(s))return{title:s.title,text:s.recap};const i=S.sessions.indexOf(s);for(let j=i-1;j>=0;j--){const x=S.sessions[j];if(recapOk(x))return{title:x.title,text:x.recap}}return (S.story||'').trim()?{title:'Die Geschichte bisher',text:S.story}:{title:'',text:''}}
const gDays=(y,m)=>new Date(y-2700,m+1,0).getDate();
function gStr(c){if(!c)return'';const wd=WD[new Date(c.y-2700,c.m,c.d).getDay()];return `${wd}, ${c.d}. ${MO[c.m]} ${c.y} AR`}
function gMove(n){const c=S.cal;const dt=new Date(c.y-2700,c.m,c.d+n);c.y=dt.getFullYear()+2700;c.m=dt.getMonth();c.d=dt.getDate();cur().golarion=gStr(c)}
function calBox(){const c=S.cal;
 if(!c)return `<p class="hint" style="margin:0">Noch kein Golarion-Datum gesetzt.</p><button class="btn" data-a="calset">Datum setzen (1. Rova 4725 AR)</button>`;
 return `<p class="gdate">${esc(gStr(c))}</p>
 <div class="calrow"><button class="btn" data-a="calmv" data-n="-1">−1 Tag</button><button class="btn" data-a="calmv" data-n="1">+1 Tag</button><button class="btn" data-a="calmv" data-n="7">+1 Woche</button></div>
 <div class="calrow"><input type="number" min="1" max="${gDays(c.y,c.m)}" data-cal="d" value="${c.d}" aria-label="Tag"><select data-cal="m" aria-label="Monat">${MO.map((m,i)=>`<option value="${i}" ${i===c.m?'selected':''}>${m}</option>`).join('')}</select><input type="number" data-cal="y" value="${c.y}" aria-label="Jahr (AR)"></div>
 <label style="display:flex;gap:8px;align-items:center;margin-top:8px"><input type="checkbox" id="tvdate" ${S.tvDate!==false?'checked':''}> Datum auf dem TV zeigen</label>
 <p class="hint">Jede Änderung schreibt das Datum in die aktuelle Sitzung („${esc(cur().title)}“). Wochentage nach der üblichen Umrechnung (AR = n. Chr. + 2700); die deutschen Wochentagsnamen sind ungeprüft.</p>`}
function clockSVG(k,big){const n=Math.max(2,+k.segs||4),f=Math.min(n,+k.fill||0),r=big?34:22,cx=r+2,cy=r+2;let p='';
 for(let i=0;i<n;i++){const a0=(i/n)*2*Math.PI-Math.PI/2,a1=((i+1)/n)*2*Math.PI-Math.PI/2;
  p+=`<path d="M${cx},${cy} L${(cx+r*Math.cos(a0)).toFixed(2)},${(cy+r*Math.sin(a0)).toFixed(2)} A${r},${r} 0 0,1 ${(cx+r*Math.cos(a1)).toFixed(2)},${(cy+r*Math.sin(a1)).toFixed(2)} Z" class="${i<f?'on':''}"/>`}
 return `<svg class="clk" width="${2*r+4}" height="${2*r+4}" viewBox="0 0 ${2*r+4} ${2*r+4}" aria-hidden="true">${p}</svg>`}
function clockMini(){const L0=S.clocks||[];if(!L0.length)return '<p class="hint" style="margin:0">Noch keine Fraktionsuhren. Anlegen unter „Vorbereiten → Fraktionen & Kalender“.</p>';
 return L0.map(k=>`<div class="clm${k.canon===false?' vor':''}">${clockSVG(k)}<div><b>${esc(k.name)}</b> <span class="hint">${k.fill}/${k.segs}</span>${+k.fill>=+k.segs&&k.full?`<br><span class="warn">${esc(k.full)}</span>`:''}</div>
 <button class="btn ic" data-a="clk" data-id="${k.id}" data-n="-1" aria-label="zurück">−</button><button class="btn ic" data-a="clk" data-id="${k.id}" data-n="1" aria-label="vor">+</button></div>`).join('')}
function factionView(){const L0=S.clocks||[];
 const cards=L0.map(k=>{const d=`data-c="clocks" data-id="${k.id}"`;return `<article class="card${k.canon===false?' vor':''}"><div class="ch">${clockSVG(k,1)}<h3>${esc(k.name)||'<i>ohne Namen</i>'}</h3>
 <button class="btn ic" data-a="clk" data-id="${k.id}" data-n="-1">−</button><b>${k.fill}/${k.segs}</b><button class="btn ic" data-a="clk" data-id="${k.id}" data-n="1">+</button>
 <button class="chip ${k.canon!==false?'k':'v'}" data-a="clkcanon" data-id="${k.id}">${k.canon!==false?'Kanon':'Vorschlag'}</button>
 <button class="btn ghost warn" data-a="clkdel" data-id="${k.id}" style="margin-left:auto">${armed===k.id?'Wirklich löschen?':'Löschen'}</button></div>
 <div class="ngrid"><label class="f"><span>Name / Fraktion</span><input ${d} data-f="name" value="${esc(k.name)}"></label><label class="f"><span>Abschnitte</span><select ${d} data-f="segs">${[4,6,8,10,12].map(n=>`<option ${+k.segs===n?'selected':''}>${n}</option>`).join('')}</select></label></div>
 <div class="cols"><label class="f"><span>Was rückt die Uhr vor?</span><textarea ${d} data-f="tick" rows="2">${esc(k.tick||'')}</textarea></label><label class="f sec"><span>Wenn die Uhr voll ist (SL-Geheimnis)</span><textarea ${d} data-f="full" rows="2">${esc(k.full||'')}</textarea></label></div></article>`}).join('');
 return `<div class="grid two"><article class="card" style="margin-top:0"><h2>Golarion-Kalender</h2>${calBox()}</article>
 <article class="card" style="margin-top:0"><h2>Fraktionsuhren</h2><p class="hint" style="margin-top:0">Was passiert, wenn niemand eingreift: Jede Uhr füllt sich Abschnitt für Abschnitt. Ist sie voll, tritt das Ereignis ein. Uhren gelten für die ganze Kampagne.</p><button class="btn pri" data-a="clkadd">+ Fraktionsuhr</button></article></div>${cards}`}
function startView(){const st=S.story||'',cs=cur();
 const fresh=!S.pcs.length&&S.sessions.every(x=>!x.scenes.length&&!x.npcs.length&&!x.encounters.length);
 const intro=fresh?`<article class="card intro" style="margin:0 0 16px"><h2>Willkommen! So fängst du an</h2><ol>
  <li><a href="#charaktere">Charaktere</a>: Trag die Spielercharaktere mit RK, TP und Wahrnehmung von den Bögen ein.</li>
  <li><a href="#szenen">Vorbereiten</a>: Leg Szenen, NSCs und Begegnungen für die erste Sitzung an. Die Begegnungen zeigen dir das Bedrohungsbudget.</li>
  <li><a href="#spielen">Spielen</a> und <a href="#kampf">Kampf</a>: Am Spieltisch führst du durch die Szenen und übernimmst Begegnungen mit einem Klick in den Kampf.</li>
  <li>Mit „TV · Öffnen“ bekommst du ein zweites Fenster für den Fernseher. Dort sehen die Spieler nur, was du freigibst.</li>
  <li>Alles speichert sich automatisch in diesem Browser. Lade trotzdem regelmäßig eine <b>Sicherung</b> herunter (Knopf oben rechts oder Strg+S).</li></ol></article>`:'';
 const cards=S.sessions.map((x,i)=>{const nsc=x.npcs.length,enc=x.encounters.length,sc=x.scenes.length,done=x.scenes.filter(c=>c.done).length;
  return `<article class="card sc0${x.id===cs.id?' cur':''}${x.played?' pld':''}"><div class="ch"><span class="snum">${i+1}</span><h3>${esc(x.title)||'<i>ohne Titel</i>'}</h3>${x.played?'<span class="ntag pd">✓ gespielt</span>':'<span class="ntag">geplant</span>'}${x.id===cs.id?'<span class="ntag g">ausgewählt</span>':''}</div>
  <p class="hint" style="margin:0">Stufe ${esc(x.level??S.party.level)}${x.date?` · ${new Date(x.date+'T12:00').toLocaleDateString('de-DE',{dateStyle:'medium'})}`:''}${x.golarion?` · ${esc(x.golarion)}`:''}</p>
  <p style="margin:6px 0 0">${sc} Szenen${sc?` (${done} erledigt)`:''} · ${nsc} NSCs · ${enc} Begegnungen</p>
  ${(x.recap||'').trim()?`<p class="hint" style="margin:6px 0 0">${esc(x.recap.trim().slice(0,160))}${x.recap.trim().length>160?' …':''}</p>`:''}
  <p style="display:flex;gap:8px;flex-wrap:wrap;margin:10px 0 0"><button class="btn pri" data-a="sgo" data-s="${x.id}" data-v="spielen">Spielen</button><button class="btn" data-a="sgo" data-s="${x.id}" data-v="szenen">Vorbereiten</button><button class="btn" data-a="sgo" data-s="${x.id}" data-v="notizen">Notizen</button><button class="btn ghost" data-a="splayed" data-s="${x.id}" title="Als gespielt oder geplant markieren">${x.played?'Doch noch nicht gespielt':'Als gespielt markieren'}</button></p></article>`}).join('');
 return `${intro}<div class="grid two"><article class="card" style="margin-top:0"><div class="ch"><h2>Was bisher geschah</h2><button class="btn${tvMode==='rueckblick'?' pri':''}" data-a="tvm" data-m="rueckblick" style="margin-left:auto">Auf den TV</button></div>
  <label class="f pl"><span>Spielerwissen (darf auf den TV)</span><textarea data-c="S" data-f="story" rows="9">${esc(st)}</textarea></label>
  <p class="hint">Die Geschichte der ganzen Kampagne in wenigen Sätzen. Der TV-Rückblick zeigt den Rückblick der Sitzung und fällt auf diesen Text zurück.</p></article>
  <article class="card" style="margin-top:0"><h2>Gruppe</h2>${S.pcs.length?`<ul class="dtl">${S.pcs.map(p=>`<li><b>${esc(p.name)}</b> <span class="hint">${esc(p.player||'')} · TP ${p.hp}/${p.max}</span></li>`).join('')}</ul>`:'<p class="hint" style="margin:0">Noch keine Spielercharaktere. Trag sie unter <a href="#charaktere">Charaktere</a> ein.</p>'}
  <h2 style="margin-top:14px">Fraktionsuhren</h2>${clockMini()}</article></div>
 <div class="ch" style="margin-top:22px"><h2>Sitzungen</h2><button class="btn" data-a="new" style="margin-left:auto">+ Neue Sitzung</button></div><div class="sgrid">${cards}</div>`}
function find(el){const s=cur(),c=el.dataset.c;
 if(c==='S')return S;if(c==='s')return s;if(c==='p')return S.party;if(c==='clocks')return (S.clocks||[]).find(x=>x.id===el.dataset.id);if(c==='an'){const ss=S.sessions.find(x=>x.id===el.dataset.s);return ss&&ss.npcs.find(x=>x.id===el.dataset.id)}if(c==='pcs')return S.pcs.find(x=>x.id===el.dataset.id);
 if(c==='cr'||c==='hz'){const e=s.encounters.find(x=>x.id===el.dataset.e);return e&&e[c==='cr'?'creatures':'hazards'].find(x=>x.id===el.dataset.id)}
 return (s[c]||[]).find(x=>x.id===el.dataset.id)}
const app=$('app');
app.addEventListener('input',ev=>{const el=ev.target;
 if(el.id==='catq'){catQ=el.value;$('catlist').innerHTML='<table class="rows"><tbody>'+catRows()+'</tbody></table>';return}
 if(el.id==='zq'){refQ=el.value;$('cref').innerHTML=refRows();return}
 if(el.id==='rqt'){rqText=el.value;rqUpd();return}
 if(el.id==='rqc'){rqCtx=el.checked;rqUpd();return}
 if(el.id==='arq'){arQ=el.value;render();const q=$('arq');if(q){q.focus();q.setSelectionRange(q.value.length,q.value.length)}return}
 if(el.id==='nq'){npcF.q=el.value;$('nlist').innerHTML=npcCards();return}
 if(el.dataset.vol){aud.volume=+el.value;return}
 if(!el.dataset.f)return;const o=find(el);if(!o)return;
 const f=el.dataset.f;o[f]=el.type==='checkbox'?el.checked:el.type==='number'?(el.value===''?'':+el.value):f==='adj'?+el.value:el.value;touch();msg='';
 const h=document.querySelector(`[data-h="${el.dataset.id}"]`);if(h&&(f==='title'||f==='name'))h.textContent=el.value;
 if(el.dataset.e)sumEnc(cur().encounters.find(x=>x.id===el.dataset.e));
 if(el.dataset.c==='pcs'){for(const c of K().list)if(c.pc===o.id){if(f==='hp')c.hp=Math.max(0,+o.hp||0);if(f==='tmp')c.tmp=+o.tmp||0}syncFromSheets();try{localStorage.setItem(FKEY,JSON.stringify({t:Date.now(),f:S.fight}))}catch(e){}pushTV()}
 if(el.dataset.c==='loot'&&f==='value'){const t=$('ltot');if(t)t.textContent=cur().loot.reduce((a,l)=>a+(+l.value||0),0).toLocaleString('de-DE')+' GM'}});
app.addEventListener('change',ev=>{const el=ev.target;
 if(el.dataset.up){upload(el);return}
 if(el.dataset.link){const v=el.value.trim(),sc=cur().scenes.find(x=>x.id===el.dataset.id);if(!sc)return;
  if(v&&!/^https?:\/\//.test(v)){msg='Bitte einen Link mit https:// einfügen.';status();return}
  if(el.dataset.link==='img'){sc.img=v?{kind:'url',ref:v,name:v}:null}else if(v){let n=v;try{n=new URL(v).hostname.replace(/^www\./,'')}catch(e){}sc.music.push({kind:'url',ref:v,name:n})}
  touch();render();return}
 if(el.dataset.pcadd&&el.value){const p=S.pcs.find(x=>x.id===el.dataset.pcadd),d=CM[el.value];if(p&&d){p.cond[el.value]=d[3]?(p.cond[el.value]||0)+1:1;for(const c of K().list)if(c.pc===p.id)c.cond={...p.cond};touch();render()}return}
 if(el.dataset.cal){const c=S.cal;c[el.dataset.cal]=+el.value||0;c.m=Math.max(0,Math.min(11,c.m));c.d=Math.max(1,Math.min(gDays(c.y,c.m),c.d||1));cur().golarion=gStr(c);touch();render();return}
 if(el.id==='tvdate'){S.tvDate=el.checked;touch();render();return}
 if(el.dataset.c==='clocks'&&el.dataset.f==='segs'){const k=find(el);k.segs=+el.value;k.fill=Math.min(k.fill,k.segs);touch();render();return}
 if(el.id==='dtanc'){dtAnc=el.value;dtRes=null;render();return}
 if(el.id==='dtter'){dtTer=el.value;dtRes=null;render();return}
 if(el.id==='dtthr'){dtThr=+el.value;dtRes=null;render();return}
 if(el.dataset.nf){npcF[el.dataset.nf]=el.value;$('nlist').innerHTML=npcCards();return}
 if(el.dataset.c==='an'&&el.tagName==='SELECT'){render();return}
 if(el.id==='pick'){S.current=el.value;armed=null;playScene=null;sugg=[];render();return}
 if(el.dataset.c==='p'||(el.dataset.c==='s'&&el.dataset.f==='level')){sugg=[];render()}else if((el.dataset.c==='s'&&(el.dataset.f==='title'||el.dataset.f==='played'))||el.dataset.f==='done'||(el.dataset.c==='pcs'&&el.type==='number'))render();
 const art0=el.closest('.c');if(!art0)return;const c=K().list[+art0.dataset.i];
 if(el.dataset.fi==='ini'){snap();c.ini=el.value===''?null:+el.value;saveF()}
 if(el.dataset.x==='addc'&&el.value){snap();const d=CM[el.value];c.cond[el.value]=d[3]?(c.cond[el.value]||0)+1:1;flog(`${c.name}: ${d[1]}${d[3]?' '+c.cond[el.value]:''}.`);saveF();render()}});
app.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='qn'){e.preventDefault();qnAdd(e.target.value);return}if(e.key==='Enter'&&e.target.matches('.linkin')){e.preventDefault();e.target.blur();return}if(e.key==='Enter'&&e.target.matches('.hpv')){e.preventDefault();dmg(K().list[+e.target.closest('.c').dataset.i],+e.target.value||0)}});
app.addEventListener('submit',e=>{if(e.target.id!=='addf')return;e.preventDefault();snap();const n=Math.max(1,Math.min(12,+$('fc').value||1)),base=$('fn').value.trim();
 for(let j=1;j<=n;j++)K().list.push(mk(n>1?`${base} ${j}`:base,$('ft').value,+$('fl').value||0,$('fi').value===''?null:+$('fi').value,Math.max(1,+$('fh').value||1),+$('fa').value||10,+$('fp').value||0));
 flog(`${n}× ${base} hinzugefügt.`);saveF();render()});
app.addEventListener('click',ev=>{
 const x=ev.target.closest('[data-x]');
 if(x&&x.tagName==='BUTTON'){const art0=x.closest('.c'),i=+art0.dataset.i,c=K().list[i],a=x.dataset.x,kk=x.dataset.k,val=+art0.querySelector('.hpv').value||0;
  if(a==='dmg')return dmg(c,val);if(a==='heal')return heal(c,val);snap();
  if(a==='tmp'){c.tmp=Math.max(c.tmp,val);flog(`${c.name} erhält ${val} temporäre TP.`)}
  if(a==='act'){const n=+x.dataset.n;if(n<c.avail)c.used=c.used===n+1?n:n+1}
  if(a==='re')c.react=!c.react;
  if(a==='tv')c.tvoff=!c.tvoff;
  if(a==='cp')c.cond[kk]++;
  if(a==='cm'){c.cond[kk]--;if(c.cond[kk]<=0)delete c.cond[kk]}
  if(a==='cx'){delete c.cond[kk];flog(`${c.name}: ${CM[kk][1]} entfernt.`)}
  const L1=K().list,t=fcur();
  if(a==='up'&&i>0){[L1[i-1],L1[i]]=[L1[i],L1[i-1]];K().turn=L1.indexOf(t)}
  if(a==='dn'&&i<L1.length-1){[L1[i+1],L1[i]]=[L1[i],L1[i+1]];K().turn=L1.indexOf(t)}
  if(a==='del'){L1.splice(i,1);flog(`${c.name} entfernt.`);K().turn=Math.max(0,L1.indexOf(t))}
  if(kk&&c.cond.sterbend)chkDeath(c);saveF();render();return}
 {const ln=ev.target.closest('a.off');if(ln){ev.preventDefault();const q=$('rqt');if(q)q.focus();return}}
 const b=ev.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,s=cur(),c=b.dataset.c,id=b.dataset.id;
 const list=c&&s[c],i=list?list.findIndex(x=>x.id===id):-1,enc=b.dataset.e&&s.encounters.find(x=>x.id===b.dataset.e);
 const keep=armed;if(!['del','delpc','endfight','fightsel','clkdel','arapply'].includes(a))armed=null;
 if(a==='add'){const it={id:uid(),canon:true,...NEW[c]()};list.push(it);openSet.add(it.id)}
 else if(a==='tgl'){if(openSet.has(id))openSet.delete(id);else openSet.add(id);render();return}
 else if(a==='tglall'){const L1=c==='pcs'?S.pcs:s[c];for(const x of L1){if(b.dataset.v==='1')openSet.add(x.id);else openSet.delete(x.id)}render();return}
 else if(a==='del'){if(keep!==id){armed=id;render();return}list.splice(i,1);armed=null}
 else if(a==='up'&&i>0){[list[i-1],list[i]]=[list[i],list[i-1]]}
 else if(a==='down'&&i<list.length-1){[list[i+1],list[i]]=[list[i],list[i+1]]}
 else if(a==='canon'){list[i].canon=list[i].canon===false}
 else if(a==='addcr')enc.creatures.push({id:uid(),name:'',level:L(),count:1,adj:0});
 else if(a==='addhz')enc.hazards.push({id:uid(),name:'',level:L(),type:'einfach'});
 else if(a==='delcr')enc.creatures=enc.creatures.filter(x=>x.id!==id);
 else if(a==='delhz')enc.hazards=enc.hazards.filter(x=>x.id!==id);
 else if(a==='addpc'){const nid=uid();openSet.add(nid);S.pcs.push({id:nid,name:'Neuer SC',player:'',cls:'',lvl:L(),hp:20,max:20,tmp:0,ac:16,per:5,fort:'',ref:'',will:'',speed:7.5,dc:'',cond:{},notes:''})}
 else if(a==='pcc'){const p=S.pcs.find(x=>x.id===id),kk=b.dataset.k,op=b.dataset.op;if(!p)return;if(op==='p')p.cond[kk]++;else if(op==='m'){p.cond[kk]--;if(p.cond[kk]<=0)delete p.cond[kk]}else delete p.cond[kk];for(const c of K().list)if(c.pc===p.id)c.cond={...p.cond}}
 else if(a==='tvopen'){openTV();return}
 else if(a==='tvm'){tvMode=b.dataset.m;render();return}
 else if(a==='tvtext'){tvText=!tvText;render();return}
 else if(a==='play'){const sc=s.scenes.find(x=>x.id===id),m=sc&&sc.music[+b.dataset.i];if(m)playTrack(m);return}
 else if(a==='deltrk'){const sc=s.scenes.find(x=>x.id===id);if(sc)sc.music.splice(+b.dataset.i,1)}
 else if(a==='imgdel'){const sc=s.scenes.find(x=>x.id===id);if(sc)sc.img=null}
 else if(a==='audtg'){if(aud.paused)aud.play().catch(()=>{});else aud.pause();return}
 else if(a==='audstop'){aud.pause();aud.currentTime=0;audName='';audRef='';upMini();return}
 else if(a==='delpc'){if(keep!==id){armed=id;render();return}S.pcs=S.pcs.filter(x=>x.id!==id);armed=null}
 else if(a==='fullhp'){S.pcs.forEach(p=>p.hp=p.max);for(const c of K().list)if(c.pc){const p=S.pcs.find(x=>x.id===c.pc);if(p)c.hp=+p.max}saveF()}
 else if(a==='new'){const n=newSess();S.sessions.push(n);S.current=n.id;location.hash='szenen'}
 else if(a==='delsess'){if(!confirm(`Sitzung „${s.title||'ohne Titel'}“ mit allen Szenen, NSCs, Begegnungen und Notizen löschen?\n\nDas lässt sich nicht rückgängig machen (außer über eine Sicherungsdatei).`))return;armed=null;S.sessions=S.sessions.filter(x=>x.id!==s.id);if(!S.sessions.length)S.sessions.push(newSess());S.current=S.sessions[0].id}
 else if(a==='unsample'){delete s.sample}
 else if(a==='roll'){roll();render();return}
 else if(a==='take'||a==='takeall'){const its=a==='takeall'?sugg:[(b.dataset.src==='s'?sugg:CAT)[+b.dataset.i]];
  for(const it of its)s.loot.push({id:uid(),canon:false,name:`${it[4]} (${it[3]})`,level:it[0],kind:it[2]==='p'?'perm':'cons',value:it[1],where:'',given:false});
  msg=its.length+' Gegenstand'+(its.length>1?'e':'')+' übernommen.'}
 else if(a==='restore'){const ds=draftOffer.s,ids=new Set(ds.sessions.map(x=>x.id));S={...ds,fight:S.fight,current:S.current,sessions:[...S.sessions.map(x=>ds.sessions.find(y=>y.id===x.id)||x),...ds.sessions.filter(y=>!S.sessions.some(x=>x.id===y.id))]};norm();draftOffer=null;touch();render();return}
 else if(a==='discard'){draftOffer=null;try{localStorage.removeItem(KEY)}catch(e){}render();return}
 else if(a==='save'){save();return}
 else if(a==='md'||a==='json'){copy(a==='md'?md(s):JSON.stringify(S,null,1));return}
 else if(a==='mddl'){download((s.title||'sitzung').replace(/[^\wäöüÄÖÜß -]/g,'').trim().replace(/\s+/g,'_')+'.md',md(s),'text/markdown');return}
 else if(a==='offline'){backup();return}
 else if(a==='imp'){try{const n=JSON.parse($('imp').value);
   if(Array.isArray(n.sessions)){const f=n.fight||S.fight;S={...n,fight:f};norm();msg='Sicherung eingelesen. Speichern nicht vergessen.'}
   else if(Array.isArray(n.list)){snap();S.fight={...blankFight(),...n};saveF();msg='Kampfstand eingelesen.'}else throw 0}catch(e){msg='Das war kein gültiges Sicherungs-JSON.'}touch();render();return}
 else if(a==='pscene'){playScene=id;if(tvMode==='aus')tvMode='szene';render();return}
 else if(a==='fightnew'||a==='fightadd'){encToFight(b.dataset.e,a==='fightnew'?'new':'add');return}
 else if(a==='fightsel'){const m=b.dataset.m,eid=$('encsel').value;if(m==='new'&&K().list.some(c=>c.type!=='s')&&keep!=='newfight'){armed='newfight';render();return}armed=null;encToFight(eid,m);return}
 else if(a==='endfight'){if(keep!=='endfight'){armed='endfight';render();return}armed=null;endFight();return}
 else if(a==='next'){nextTurn();return}else if(a==='undo'){undo();return}else if(a==='sort'){sortIni();return}
 else if(a==='side'){side=b.dataset.t;refQ='';render();return}
 else if(a==='cref'){side='zu';refQ=CM[b.dataset.k]?CM[b.dataset.k][1]:'';render();const z=$('zq');if(z)z.scrollIntoView({block:'center'});return}
 else if(a==='rq'){rqOpen=!rqOpen;dtOpen=false;render();const q=$('rqt');if(q)q.focus();return}
 else if(a==='rqx'){rqOpen=false;render();return}
 else if(a==='rqcopy'){navigator.clipboard.writeText(rqPrompt()).then(()=>{$('rqout').innerHTML='<p class="hint">Kopiert. In Claude einfügen.</p>'},()=>{$('rqout').innerHTML='<p class="hint warn">Kopieren ging nicht.</p>'});return}
 else if(a==='calset'){S.cal={y:4725,m:8,d:1};cur().golarion=gStr(S.cal)}
 else if(a==='calmv'){gMove(+b.dataset.n)}
 else if(a==='clkadd'){S.clocks.push({id:uid(),name:'Neue Uhr',segs:6,fill:0,tick:'',full:'',canon:true})}
 else if(a==='clk'){const k=S.clocks.find(x=>x.id===id);if(k)k.fill=Math.max(0,Math.min(+k.segs,(+k.fill||0)+ +b.dataset.n))}
 else if(a==='clkcanon'){const k=S.clocks.find(x=>x.id===id);if(k)k.canon=k.canon===false}
 else if(a==='clkdel'){if(keep!==id){armed=id;render();return}S.clocks=S.clocks.filter(x=>x.id!==id);armed=null}
 else if(a==='dt'){dtOpen=!dtOpen;rqOpen=false;render();return}
 else if(a==='dtx'){dtOpen=false;render();return}
 else if(a==='dttab'){dtTab=b.dataset.t;dtRes=null;render();return}
 else if(a==='dtroll'){dtRoll();render();return}
 else if(a==='dtnpc'){const n=dtRes[+b.dataset.i];s.npcs.push({id:uid(),canon:false,...NEW.npcs(),name:n,role:dtAnc});msg=`${n} als NSC-Vorschlag angelegt.`;dtRes.splice(+b.dataset.i,1)}
 else if(a==='dtloot'){const k=b.dataset.k,r=dtRes;if(k==='item'&&r.item)s.loot.push({id:uid(),canon:false,name:`${r.item[4]} (${r.item[3]})`,level:r.item[0],kind:r.item[2]==='p'?'perm':'cons',value:r.item[1],where:'',given:false});
  if(k==='coins')s.loot.push({id:uid(),canon:false,name:'Münzen',level:0,kind:'cur',value:r.coins,where:'',given:false});
  if(k==='trink')s.loot.push({id:uid(),canon:false,name:r.trink,level:0,kind:'perm',value:0,where:'Kuriosität',given:false});msg='Zur Beute übernommen (Vorschlag).'}
 else if(a==='dtenc'){const r=dtRes;s.encounters.push({id:uid(),canon:false,title:`Zufallsbegegnung: ${dtTer}`,scene:'',tactic:'',creatures:r.list.map(o=>({id:uid(),name:o.c[0],level:o.c[1],count:o.n,adj:0,hp:o.c[2],ac:o.c[3],per:o.c[4]})),hazards:[]});msg='Begegnung als Vorschlag angelegt.'}
 else if(a==='arcon'){arConnect();return}
 else if(a==='arrecon'){arReconnect();return}
 else if(a==='arview'){arView=arView===b.dataset.p?null:b.dataset.p;render();return}
 else if(a==='arapply'){const i=+b.dataset.i,r=arDiff&&arDiff[i];if(!r)return;if(b.dataset.d==='archiv'&&!r.missing&&r.av&&keep!=='ar'+i){armed='ar'+i;render();return}armed=null;arApply(i,b.dataset.d);return}
 else if(a==='splayed'){const x=S.sessions.find(y=>y.id===b.dataset.s);if(x)x.played=!x.played}
 else if(a==='sgo'){S.current=b.dataset.s;playScene=null;sugg=[];location.hash=b.dataset.v;return}
 else if(a==='npcgo'){S.current=b.dataset.s;location.hash='nsc';return}
 else return;
 touch();render()});
addEventListener('keydown',e=>{if(e.key==='Escape'&&(rqOpen||dtOpen)){rqOpen=false;dtOpen=false;render();return}if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'){e.preventDefault();save();return}
 if(view!=='kampf'||e.target.matches('input,select,textarea'))return;
 if(e.code==='Space'){e.preventDefault();nextTurn()}if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();undo()}});
function route(){const h=location.hash.slice(1);const ok=v=>PREP.some(t=>t[0]===v)||v==='spielen'||v==='kampf'||v==='charaktere'||v==='personen'||v==='start';if(h==='gruppe'){location.hash='charaktere';return}let sv=null;try{sv=localStorage.getItem(VKEY)}catch(e){}view=ok(h)?h:'start';
 if(PREP.some(t=>t[0]===view))lastPrep=view;try{localStorage.setItem(VKEY,view)}catch(e){}armed=null;render();scrollTo(0,0)}
// Entwürfe aus diesem Browser
try{const d=JSON.parse(localStorage.getItem(KEY)||'null');if(d&&d.t)lastEdit=d.t;if(d&&d.s&&Array.isArray(d.s.sessions)&&d.t>(S.savedAt||0)){if(LOCAL){S={...d.s,fight:S.fight};norm()}else if(d.base===S.savedAt&&JSON.stringify(d.s)!==JSON.stringify(prepOnly()))draftOffer=d}}catch(e){}
try{const d=JSON.parse(localStorage.getItem(FKEY)||'null');if(d&&d.f&&Array.isArray(d.f.list)&&d.t>(S.savedAt||0))S.fight=d.f}catch(e){}
if(location.hash==='#tv'){tvInit()}else{
try{tvMode=JSON.parse(localStorage.getItem(TVKEY)||'{}').mode||'szene'}catch(e){}
{const t=document.createElement('div');t.id='toast';t.className='toast';t.setAttribute('role','status');t.hidden=true;document.body.append(t)}
document.addEventListener('click',e=>{document.querySelectorAll('details.menu[open]').forEach(d=>{if(!d.contains(e.target))d.open=false})});
addEventListener('hashchange',route);addEventListener('beforeunload',e=>{if(dirty)e.preventDefault()});
route();
if(window.claude&&window.claude.use){window.claude.use('artifact').then(a=>{art=a;noArt=!a;status()}).catch(()=>{noArt=true;status()});window.claude.use('downloads').then(d=>{dlc=d}).catch(()=>{})}
else if(!LOCAL){let tries=0;(function hook(){if(window.claude&&window.claude.use){window.claude.use('artifact').then(a=>{art=a;noArt=!a;status()}).catch(()=>{noArt=true;status()});window.claude.use('downloads').then(d=>{dlc=d}).catch(()=>{})}else if(++tries<20)setTimeout(hook,250);else{noArt=true;status()}})()}
}
}
