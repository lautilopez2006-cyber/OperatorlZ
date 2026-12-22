/* ===== Biblioteca: identificar cada documento, sincronizar PDF y descargar todo en zip ===== */
/* código|nombre en español|nombre en inglés|edición|año|tipo|contenido|palabras clave extra */
const OFFICIAL_SRC=`PHB24|Manual del jugador (2024)|Player's Handbook (2024)|5.5e|2024|Reglas básicas|Clases,Subclases,Especies,Trasfondos,Dotes,Hechizos,Equipo,Reglas|
PHB14|Manual del jugador (2014)|Player's Handbook (2014)|5e|2014|Reglas básicas|Clases,Subclases,Especies,Trasfondos,Dotes,Hechizos,Equipo,Reglas|
DMG24|Guía del Dungeon Master (2024)|Dungeon Master's Guide (2024)|5.5e|2024|Reglas básicas|Reglas para el DM,Objetos mágicos,Escenario,Bastiones|
DMG|Guía del Dungeon Master (2014)|Dungeon Master's Guide (2014)|5e|2014|Reglas básicas|Reglas para el DM,Objetos mágicos,Escenario|
MM25|Manual de monstruos (2025)|Monster Manual (2025)|5.5e|2025|Bestiario|Monstruos|
MM14|Manual de monstruos (2014)|Monster Manual (2014)|5e|2014|Bestiario|Monstruos|
XGE|Guía de Xanathar para todo|Xanathar's Guide to Everything|5e|2017|Suplemento de reglas|Subclases,Hechizos,Dotes,Objetos mágicos,Reglas|xanathar
TCE|Caldero de Tasha para todo|Tasha's Cauldron of Everything|5e|2020|Suplemento de reglas|Clases,Subclases,Hechizos,Dotes,Objetos mágicos,Reglas|tasha
VGM|Guía de Volo para monstruos|Volo's Guide to Monsters|5e|2016|Bestiario|Monstruos,Especies|volo
MTF|Tomo de enemigos de Mordenkainen|Mordenkainen's Tome of Foes|5e|2018|Bestiario|Monstruos,Especies,Escenario|tome of foes|tomo de enemigos
MPMM|Mordenkainen presenta: Monstruos del multiverso|Mordenkainen Presents: Monsters of the Multiverse|5e|2022|Bestiario|Monstruos,Especies|monsters of the multiverse|monstruos del multiverso
FTD|Tesoro de dragones de Fizban|Fizban's Treasury of Dragons|5e|2021|Suplemento de reglas|Monstruos,Especies,Subclases,Hechizos,Dotes,Objetos mágicos|fizban
BMT|El libro de las muchas cosas|The Book of Many Things|5e|2023|Suplemento de reglas|Objetos mágicos,Monstruos,Dotes,Especies,Escenario|book of many things|libro de las muchas cosas
BGG|Bigby presenta: La gloria de los gigantes|Bigby Presents: Glory of the Giants|5e|2023|Suplemento de reglas|Monstruos,Subclases,Dotes,Objetos mágicos|bigby|glory of the giants
SCAG|Guía del aventurero de la Costa de la Espada|Sword Coast Adventurer's Guide|5e|2015|Escenario de campaña|Escenario,Subclases,Trasfondos,Especies|sword coast|costa de la espada
ERLW|Eberron: Renacido de la última guerra|Eberron: Rising from the Last War|5e|2019|Escenario de campaña|Escenario,Clases,Especies,Objetos mágicos,Aventura|rising from the last war|ultima guerra
EFA|Eberron: La forja del artífice|Eberron: Forge of the Artificer|5.5e|2025|Suplemento de reglas|Clases,Subclases,Objetos mágicos|forge of the artificer|forja del artifice
GGR|Guía de gremios de Rávnica|Guildmasters' Guide to Ravnica|5e|2018|Escenario de campaña|Escenario,Especies,Subclases,Trasfondos,Monstruos|ravnica
MOT|Odiseas míticas de Theros|Mythic Odysseys of Theros|5e|2020|Escenario de campaña|Escenario,Especies,Subclases,Monstruos|theros
EGW|Guía del explorador de Wildemount|Explorer's Guide to Wildemount|5e|2020|Escenario de campaña|Escenario,Subclases,Hechizos,Aventura|wildemount
VRGR|Guía de Van Richten sobre Ravenloft|Van Richten's Guide to Ravenloft|5e|2021|Escenario de campaña|Escenario,Especies,Subclases,Monstruos|ravenloft|van richten
SCC|Strixhaven: Un currículo del caos|Strixhaven: A Curriculum of Chaos|5e|2021|Escenario de campaña|Escenario,Aventura,Monstruos,Dotes|strixhaven
SAiS|Spelljammer: Aventuras en el espacio|Spelljammer: Adventures in Space|5e|2022|Escenario de campaña|Escenario,Especies,Monstruos,Aventura|spelljammer
PAitM|Planescape: Aventuras en el multiverso|Planescape: Adventures in the Multiverse|5e|2023|Escenario de campaña|Escenario,Monstruos,Aventura|planescape
HoF|Reinos Olvidados: Héroes de Faerûn|Forgotten Realms: Heroes of Faerûn|5.5e|2025|Escenario de campaña|Escenario,Subclases,Trasfondos,Dotes,Hechizos|heroes of faerun|heroes de faerun
AiF|Reinos Olvidados: Aventuras en Faerûn|Forgotten Realms: Adventures in Faerûn|5.5e|2025|Escenario de campaña|Escenario,Aventura,Monstruos|adventures in faerun|aventuras en faerun
AI|Acquisitions Incorporated|Acquisitions Incorporated|5e|2019|Suplemento de reglas|Escenario,Subclases,Aventura|acquisitions incorporated
DSotDQ|Dragonlance: La sombra de la Reina Dragón|Dragonlance: Shadow of the Dragon Queen|5e|2022|Aventura|Aventura,Escenario,Especies|dragonlance
WBtW|Más allá de la Luz de las Brujas|The Wild Beyond the Witchlight|5e|2021|Aventura|Aventura,Especies,Trasfondos|witchlight
CoS|La maldición de Strahd|Curse of Strahd|5e|2016|Aventura|Aventura,Monstruos|strahd
ToA|La tumba de la aniquilación|Tomb of Annihilation|5e|2017|Aventura|Aventura|tomb of annihilation|tumba de la aniquilacion
SKT|El trueno del rey de la tormenta|Storm King's Thunder|5e|2016|Aventura|Aventura|storm king|rey de la tormenta
OotA|Fuera del abismo|Out of the Abyss|5e|2015|Aventura|Aventura|out of the abyss|fuera del abismo
PotA|Príncipes del apocalipsis|Princes of the Apocalypse|5e|2015|Aventura|Aventura|princes of the apocalypse|principes del apocalipsis
HotDQ|El tesoro de la Reina Dragón|Hoard of the Dragon Queen|5e|2014|Aventura|Aventura|hoard of the dragon queen|tesoro de la reina dragon
RoT|El alzamiento de Tiamat|The Rise of Tiamat|5e|2014|Aventura|Aventura|rise of tiamat|alzamiento de tiamat
TftYP|Relatos del Portal Bostezante|Tales from the Yawning Portal|5e|2017|Antología de aventuras|Aventura|yawning portal|portal bostezante
WDH|Waterdeep: El golpe de los dragones|Waterdeep: Dragon Heist|5e|2018|Aventura|Aventura,Escenario|dragon heist
WDMM|Waterdeep: La mazmorra del mago loco|Waterdeep: Dungeon of the Mad Mage|5e|2018|Aventura|Aventura|mad mage|mago loco
GoS|Fantasmas de Saltmarsh|Ghosts of Saltmarsh|5e|2019|Antología de aventuras|Aventura|saltmarsh
BGDiA|Baldur's Gate: Descenso a Avernus|Baldur's Gate: Descent into Avernus|5e|2019|Aventura|Aventura|avernus
IDRotF|Valle del Viento Helado: La doncella de escarcha|Icewind Dale: Rime of the Frostmaiden|5e|2020|Aventura|Aventura|frostmaiden|icewind dale|viento helado
CM|Misterios de Candlekeep|Candlekeep Mysteries|5e|2021|Antología de aventuras|Aventura|candlekeep
JttRC|Viajes por la Ciudadela Radiante|Journeys through the Radiant Citadel|5e|2022|Antología de aventuras|Aventura|radiant citadel|ciudadela radiante
KftGV|Llaves de la Cámara Dorada|Keys from the Golden Vault|5e|2023|Antología de aventuras|Aventura|golden vault|camara dorada
PaBTSO|Phandelver y más abajo: El obelisco destrozado|Phandelver and Below: The Shattered Obelisk|5e|2023|Aventura|Aventura|shattered obelisk|obelisco
LMoP|La mina perdida de Phandelver|Lost Mine of Phandelver|5e|2014|Caja de inicio|Aventura|lost mine of phandelver|mina perdida
DoIP|El dragón del Pico Helado|Dragon of Icespire Peak|5e|2019|Caja de inicio|Aventura|icespire|pico helado
VEoR|Vecna: La víspera de la ruina|Vecna: Eve of Ruin|5e|2024|Aventura|Aventura|eve of ruin|vispera de la ruina
QftIS|Misiones de la escalera infinita|Quests from the Infinite Staircase|5e|2024|Antología de aventuras|Aventura|infinite staircase|escalera infinita
SRD52|Documento de referencia del sistema 5.2|System Reference Document 5.2|5.5e|2025|Documento de referencia|Clases,Especies,Trasfondos,Dotes,Hechizos,Monstruos,Objetos mágicos,Reglas|srd 5.2|srd 5 2|system reference document 5.2
SRD51|Documento de referencia del sistema 5.1|System Reference Document 5.1|5e|2016|Documento de referencia|Clases,Especies,Hechizos,Monstruos,Objetos mágicos,Reglas|srd 5.1|srd 5 1|system reference document|documento de referencia`;
const OFFICIAL=OFFICIAL_SRC.split('\n').map(l=>{ const [code,es,en,ed,year,kind,cont,kw]=l.split('|'); return {code,es,en,ed,year:+year,kind,cont:cont.split(','),kw:(kw||'').split('|').filter(Boolean)}; });
for(const o of OFFICIAL) if(!BOOKS[o.code]) BOOKS[o.code]=o.es;
const EDITIONS=['5.5e','5e','4e','3.5e','AD&D','Pathfinder','Otro sistema','Desconocida'];
const ED_LABEL={'5.5e':'D&D 5.5 (2024)','5e':'D&D 5 (2014)','4e':'D&D 4','3.5e':'D&D 3.5','AD&D':'AD&D','Pathfinder':'Pathfinder','Otro sistema':'Otro sistema','Desconocida':'Edición desconocida'};
const ORIGINS={oficial:'Oficial',terceros:'De terceros',homebrew:'Homebrew'};
const CONTENTS=['Clases','Subclases','Especies','Trasfondos','Dotes','Hechizos','Objetos mágicos','Equipo','Monstruos','Reglas','Reglas para el DM','Aventura','Escenario','PNJ','Bastiones'];
const HB_KINDS=['Clase','Subclases','Especies','Compendio de objetos','Bestiario','Compendio de hechizos','Dotes y trasfondos','Aventura o campaña','Escenario o ambientación','Reglas variantes','Suplemento mixto','Hoja o ayuda de juego'];
const ID_V=3;
const cnt=(s,re)=>{ const m=s.match(re); return m?m.length:0; };
/* Identifica un manual a partir del título, el nombre del archivo, los metadatos y el texto */
function identifyManual(m,content){
 const pages=(content&&content.pages)||[];
 const head=norm([m.title,m.file,m.pdfTitle,m.pdfAuthor,m.pdfSubject].filter(Boolean).join(' · ').replace(/[_\-.]+/g,' '));
 const firstTxt=norm(pages.slice(0,8).map(p=>p.map(b=>b[1]).join(' ')).join(' ')).slice(0,40000);
 let all=''; for(const p of pages){ for(const b of p) all+=b[1]+'\n'; if(all.length>1600000) break; } const a=norm(all);
 const per=x=>x/Math.max(1,a.length/10000);
 /* edición por marcas del texto */
 const m24=cnt(a,/\b(weapon mastery|maestria (con|de) armas|origin feat|dote de origen|heroic inspiration|inspiracion heroica|bastion)\b/g)+cnt(a,/\bspecies\b|\bespecies?\b/g)/4;
 const m14=cnt(a,/\b(subrace|subraza|racial traits|rasgos raciales|ability score increase|aumento de (la )?puntuacion de caracteristica)\b/g)+cnt(a,/\brace\b|\braza\b/g)/4;
 const old={'AD&D':cnt(a,/\bthac0\b/g),'3.5e':cnt(a,/\b(base attack bonus|bonificador de ataque base|flat.footed|desprevenido|attacks of opportunity)\b/g)/3,'4e':cnt(a,/\b(healing surge|oleada curativa|at.will power|poder a voluntad|encounter power|poder de encuentro)\b/g),'Pathfinder':cnt(a,/\bpathfinder\b/g)};
 const dnd5=cnt(a,/\b(armor class|clase de armadura|hit points|puntos de golpe|saving throw|tirada de salvacion|proficiency bonus|bonificador (por|de) competencia)\b/g);
 const yearT=(head+' '+firstTxt).match(/\b(2014|2015|2016|2017|2018|2019|2020|2021|2022|2023|2024|2025|2026)\b/g);
 const copy=firstTxt.match(/(?:©|copyright|\(c\))\s*(20\d\d)[^a-z]{0,20}wizards/);
 let edition='Desconocida';
 const oldTop=Object.entries(old).sort((x,y)=>y[1]-x[1])[0];
 if(oldTop[1]>=3&&oldTop[1]>dnd5/20) edition=oldTop[0];
 else if(dnd5>=3||/\b5e\b|5th edition|quinta edicion|5\.5|\b5,5\b|\bd&d 2024\b/.test(head+' '+firstTxt)) edition=(m24>m14*1.2||/\b(5\.5|5,5|2024|2025)\b/.test(head))?'5.5e':'5e';
 /* oficial */
 const official=/wizards of the coast|\bwotc\b/.test(firstTxt+' '+head);
 let match=null, best=0;
 for(const o of OFFICIAL){ const keys=[o.kw.length?null:norm(o.en.replace(/\s*\(\d{4}\)/,'')),o.kw.length?null:norm(o.es.replace(/\s*\(\d{4}\)/,'')),...o.kw.map(norm)].filter(Boolean);
  let sc=0; for(const k of keys){ if(head.includes(k)) sc=Math.max(sc,3); else if(firstTxt.includes(k)) sc=Math.max(sc,official?2:1); }
  if(sc>best){ best=sc; match=o; } }
 /* manuales base: 2014 o 2024 */
 const core={phb:/player.?s handbook|manual del jugador|\bphb\b/,dmg:/dungeon master.?s guide|guia del (dungeon master|dm)|\bdmg\b/,mm:/monster manual|manual de (los )?monstruos|\bmm\b/};
 for(const [k,re] of Object.entries(core)){ if(re.test(head)||(official&&re.test(firstTxt.slice(0,4000)))){ const is24=/\b(2024|2025|5\.5|5,5)\b/.test(head)||(copy&&+copy[1]>=2024)||(!/\b2014\b/.test(head)&&m24>m14*1.2&&m24>=5);
   const code=k==='phb'?(is24?'PHB24':'PHB14'):k==='dmg'?(is24?'DMG24':'DMG'):(is24?'MM25':'MM14'); const o=OFFICIAL.find(x=>x.code===code); if(re.test(head)||!match||best<3){ match=o; best=3; } break; } }
 /* contenido */
 const n={
  Monstruos:Math.min(cnt(a,/\b(hit points|puntos de golpe)\s*\d/g),cnt(a,/\b(challenge|desafio|valor de desafio|\bvd)\s*\d/g)+cnt(a,/\bcr\s*\d/g)),
  Hechizos:cnt(a,/\b(casting time|tiempo de (lanzamiento|conjuracion))\b/g),
  'Objetos mágicos':cnt(a,/\b(wondrous item|objeto maravilloso|requires attunement|requiere sintonizacion|\b(uncommon|very rare|legendary)\b \(|(infrecuente|muy raro|legendario) \()/g),
  Clases:cnt(a,/\b(hit (dice|die|point die)|dados? de golpe)\b[^\n]{0,40}\b(per|por) (\w+ )?(level|nivel)/g)+cnt(a,/\b(class features|rasgos de clase)\b/g),
  Subclases:cnt(a,/\b(subclass|subclase|primal path|senda primigenia|sacred oath|juramento sagrado|arcane tradition|tradicion arcana|otherworldly patron|patron de otro mundo|divine domain|dominio divino|druid circle|circulo druidico|martial archetype|arquetipo marcial|bard college|colegio de bardo|roguish archetype|arquetipo de picaro|sorcerous origin|origen hechiceril|monastic tradition|tradicion monastica|ranger archetype|conclave)\b/g),
  Especies:cnt(a,/\b(species traits|rasgos de (la )?especie|racial traits|rasgos raciales|creature type|tipo de criatura)\b/g)+cnt(a,/\b(ability score increase|aumento de puntuacion)\b/g),
  Dotes:cnt(a,/\b(prerequisite|requisito|prerrequisito)s?\s*:/g)+cnt(a,/\b(origin feat|general feat|dote de origen|dote general)\b/g),
  Trasfondos:cnt(a,/\b(skill proficiencies|competencias en habilidades)\b[^\n]{0,200}/g)>=2?cnt(a,/\b(tool proficienc|competencia con herramientas|equipment|equipo)\b/g)/3:0,
  Aventura:per(cnt(a,/\b(read aloud|leer en voz alta|read the following|lee lo siguiente|the characters|los personajes|los aventureros|the adventurers|adventure hook|gancho de aventura|encounter|encuentro|treasure|tesoro|area \d|zona \d)\b/g)),
  Escenario:cnt(a,/\b(campaign setting|escenario de campana|ambientacion|gazetteer|pantheon|panteon|history of|historia de)\b/g),
  Reglas:cnt(a,/\b(optional rule|regla opcional|variant rule|regla variante|regla alternativa)\b/g),
  Equipo:cnt(a,/\b(martial weapons|armas marciales|simple weapons|armas sencillas|light armor|armadura ligera)\b/g)
 };
 const th={Monstruos:3,Hechizos:4,'Objetos mágicos':4,Clases:1,Subclases:3,Especies:2,Dotes:3,Trasfondos:2,Aventura:8,Escenario:3,Reglas:2,Equipo:4};
 let contents=Object.keys(th).filter(k=>n[k]>=th[k]);
 let origin, kind, code=null, offName='';
 if(match&&best>=2||(match&&best>=1&&official)){ origin='oficial'; code=match.code; offName=match.es; kind=match.kind; edition=match.ed; contents=[...new Set([...match.cont,...contents.filter(c=>c!=='Aventura'||match.cont.includes('Aventura'))])]; }
 else {
  const third=(head+' '+firstTxt).match(/kobold press|mcdm|ghostfire|green ronin|critical role|darrington press|loot tavern|hit point press|griffon.?s saddlebag|eldritch|legendary games|frog god|nord games|mage hand press|arcadia/);
  const hb=/dmsguild|dms guild|dungeon masters guild|homebrewery|gm ?binder|homebrew|casero|fan.?made/.test(head+' '+firstTxt);
  origin=official&&!hb?'oficial':third&&!hb?'terceros':'homebrew';
  if(origin==='oficial'){ kind='Oficial sin identificar'; }
  const top=Object.entries({Clases:n.Clases>=1&&n.Subclases<=8?n.Clases*10:0,Subclases:n.Subclases,Especies:n.Especies,'Objetos mágicos':n['Objetos mágicos'],Monstruos:n.Monstruos,Hechizos:n.Hechizos,Dotes:n.Dotes+n.Trasfondos,Aventura:n.Aventura,Escenario:n.Escenario,Reglas:n.Reglas*3}).sort((x,y)=>y[1]-x[1]);
  const MAP={Clases:'Clase',Subclases:'Subclases',Especies:'Especies','Objetos mágicos':'Compendio de objetos',Monstruos:'Bestiario',Hechizos:'Compendio de hechizos',Dotes:'Dotes y trasfondos',Aventura:'Aventura o campaña',Escenario:'Escenario o ambientación',Reglas:'Reglas variantes'};
  if(origin!=='oficial') kind=contents.length>=4?'Suplemento mixto':top[0][1]>0?MAP[top[0][0]]:pages.length<=4?'Hoja o ayuda de juego':'Suplemento mixto';
  if(edition==='Desconocida'&&dnd5>=1) edition=m24>m14?'5.5e':'5e';
 }
 contents=CONTENTS.filter(c=>contents.includes(c));
 return {v:ID_V,origin,edition,code,offName,kind,contents,auto:true,conf:origin==='oficial'?(best>=3?'alta':'media'):'media'};
}
const identLine=m=>{ const d=m.ident; if(!d) return ''; return [ED_LABEL[d.edition]||d.edition,ORIGINS[d.origin]||d.origin,d.kind].filter(Boolean).join(' · '); };
function identHTML(m,big){ const d=m.ident; if(!d) return `<div class="bid muted">Analizando…</div>`;
 return `<div class="bid ${big?'big':''}">${d.offName&&norm(d.offName)!==norm(m.title)?`<div class="boff">${esc(d.offName)}</div>`:''}<div class="bmeta"><span class="ed">${esc(ED_LABEL[d.edition]||d.edition)}</span><span class="org ${d.origin}">${esc(ORIGINS[d.origin]||d.origin)}</span>${d.kind?`<span>${esc(d.kind)}</span>`:''}</div>${d.contents&&d.contents.length?`<div class="bcont">${d.contents.map(c=>`<i>${esc(c)}</i>`).join('')}</div>`:''}</div>`; }
const identQueue=new Set(); let identBusy=false;
async function identPending(){ if(identBusy) return; identBusy=true;
 try{ for(const m of Store.list('manuals')){ if(m.ident&&(m.ident.v>=ID_V||!m.ident.auto)) continue; const c=await manualContent(m); if(!c) continue;
   m.ident=identifyManual(m,c); Store.put('manuals',m); await new Promise(r=>setTimeout(r,20)); if(route==='biblioteca'&&!LB.open) refreshIdent(m); } }
 finally{ identBusy=false; } }
function refreshIdent(m){ const el=$(`[data-bid="${m.id}"]`); if(el) el.innerHTML=identHTML(m); }
function identEdit(m){
 const d=m.ident||{origin:'homebrew',edition:'5e',contents:[]};
 const md=modal({title:'Ficha del documento',wide:true,body:`<p class="muted" style="margin-top:0">La app lo detecta sola; acá podés corregirlo.</p>
  <div class="grid2">${sel('Origen','origin',d.origin,Object.entries(ORIGINS))}${sel('Edición','edition',d.edition,EDITIONS.map(e=>[e,ED_LABEL[e]]))}</div>
  <div class="grid2">${sel('Documento oficial','code',d.code||'',[['','— No es un libro oficial —'],...OFFICIAL.map(o=>[o.code,o.es])])}${sel('Tipo de documento','kind',d.kind||'',[['',''],...[...new Set([...OFFICIAL.map(o=>o.kind),...HB_KINDS])].map(k=>[k,k])])}</div>
  <div class="f"><span>Contenido</span><div class="row" style="gap:6px">${CONTENTS.map(c=>`<label class="chip" style="cursor:pointer"><input type="checkbox" name="c_${esc(c)}" ${(d.contents||[]).includes(c)?'checked':''}> ${c}</label>`).join('')}</div></div>`,
  foot:`<button class="btn ghost" data-auto>Volver a detectar</button><button class="btn pri" data-s>Guardar</button>`});
 $('[name=code]',md.el).onchange=e=>{ const o=OFFICIAL.find(x=>x.code===e.target.value); if(!o) return; $('[name=origin]',md.el).value='oficial'; $('[name=edition]',md.el).value=o.ed; $('[name=kind]',md.el).value=o.kind; for(const c of CONTENTS){ const cb=$(`[name="c_${c}"]`,md.el); if(cb) cb.checked=o.cont.includes(c); } };
 $('[data-s]',md.el).onclick=()=>{ const f=vals(md.el); const o=OFFICIAL.find(x=>x.code===f.code);
  m.ident={v:ID_V,auto:false,origin:f.origin,edition:f.edition,code:f.code||null,offName:o?o.es:'',kind:f.kind,contents:CONTENTS.filter(c=>f['c_'+c])}; Store.put('manuals',m); md.close(); render(true); toast('Ficha del documento guardada.'); };
 $('[data-auto]',md.el).onclick=async()=>{ const c=await manualContent(m); if(!c){ toast('El texto de este manual no está en este dispositivo.','bad'); return; } m.ident=identifyManual(m,c); Store.put('manuals',m); md.close(); render(true); };
}

/* ----- Tras el OCR se vuelve a identificar con el texto completo ----- */
const _ocrRunID=OCR.run;
OCR.run=async function(m){ await _ocrRunID.call(OCR,m); const mm=Store.get('manuals',m.id); if(mm&&mm.ocr&&mm.ocr.done>=mm.ocr.total&&(!mm.ident||mm.ident.auto)){ const c=await manualContent(mm); if(c){ mm.ident=identifyManual(mm,c); Store.put('manuals',mm); } } };
/* el wiki usa el código oficial detectado */
const _guessBook=guessBook;
guessBook=function(t){ const m=Store.list('manuals').find(x=>x.title===t); if(m&&m.ident&&m.ident.code) return m.ident.code; return _guessBook(t); };

/* ----- Estado de sincronización de cada PDF ----- */
function syncTag(m){ if(!Auth.on) return ''; if(!m.hasPdf) return '<span class="stag ok" title="El texto está en tu cuenta">En tu cuenta</span>';
 const s=Blobs.state('pdfs',m.id);
 return s.s==='up'?`<span class="stag up">Subiendo ${s.pct}%</span>`:s.s==='down'?`<span class="stag up">Descargando ${s.pct}%</span>`:s.s==='queued'?'<span class="stag up">En cola para subir</span>':s.s==='synced'?'<span class="stag ok">En este dispositivo y en la nube</span>':s.s==='remote'?'<span class="stag cl">En la nube · se descarga al abrir</span>':s.s==='local'?'<span class="stag ok">En este dispositivo</span>':Blobs.locOk?'<span class="stag lo">Falta el PDF acá</span>':''; }
Blobs.subs.add(key=>{ if(!key.startsWith('pdfs:')) return; const id=key.slice(5), m=Store.get('manuals',id); if(!m) return; const el=$(`[data-sync="${id}"]`); if(el) el.innerHTML=syncTag(m);
 const dl=$('#pdfdl'); const p=Blobs.prog[key]; if(dl&&p&&p.down) dl.textContent=`Descargando el PDF desde tu cuenta… ${Math.round(p.done/p.total*100)}%`; });
/* Antes de abrir un PDF que solo está en la nube, mostramos el progreso */
const _vReaderID=vReader;
vReader=async function(v,m){
 if(Auth.on&&m.hasPdf&&Blobs.state('pdfs',m.id).s==='remote'&&!(await _idbGet(m.id,'pdfs'))){
  v.innerHTML=`<div class="wrap"><div class="rbar"><button class="btn ghost" id="rback">${I.back} Manuales</button><h2 class="h2">${esc(m.title)}</h2></div><div class="empty"><div class="h3" id="pdfdl">Descargando el PDF desde tu cuenta…</div>La primera vez en este dispositivo tarda un poco; después queda guardado.</div></div>`;
  $('#rback').onclick=()=>{ LB.open=null; render(); };
  try{ await Blobs.fetchNow('pdfs:'+m.id); }catch(e){ toast('No pude descargar el PDF: '+e.message,'bad'); }
  if(route==='biblioteca'&&LB.open===m.id) return _vReaderID(v,m); return; }
 await _vReaderID(v,m);
 if(Auth.on&&m.hasPdf&&!Blobs.loc.has(m.id)&&Blobs.locOk&&$('.rbar',v)){ $('.rbar',v).insertAdjacentHTML('afterend',`<div class="ixnote pdf-no" style="margin-bottom:14px">El PDF de este manual está en otro dispositivo. Acá podés leer y buscar en su texto. <button class="btn sm" id="pdfHere">${I.upload} Agregar el PDF acá</button></div>`); $('#pdfHere',v).onclick=()=>pickFile('.pdf',async f=>{ const put=async()=>{ if(await IDB.set(m.id,f,'pdfs')){ LB.mode=null; toast('PDF guardado en este dispositivo.'); render(true); OCR.kick(); } else toast('No hay espacio en el navegador para guardarlo.','bad'); }; if(m.size&&f.size!==m.size) confirmBox(`“${f.name}” no pesa lo mismo que el original. ¿Es el mismo manual?`,put,'Sí, usarlo'); else put(); }); }
 const h=$('.rbar h2',v); if(h&&m.ident) h.insertAdjacentHTML('afterend',`<div class="rid" style="flex-basis:100%;order:2">${identHTML(m,true)}</div>`);
};

/* ----- Zip sin compresión (los PDF ya vienen comprimidos) ----- */
const CRC_T=(()=>{ const t=new Uint32Array(256); for(let n=0;n<256;n++){ let c=n; for(let k=0;k<8;k++) c=c&1?0xEDB88320^(c>>>1):c>>>1; t[n]=c>>>0; } return t; })();
function crc32(u8,c=0xFFFFFFFF){ for(let i=0;i<u8.length;i++) c=CRC_T[(c^u8[i])&255]^(c>>>8); return c; }
async function makeZip(files,prog){ const enc=new TextEncoder(), parts=[], central=[]; let off=0, done=0; const total=files.reduce((a,f)=>a+(f.raw||f.blob).size,0);
 const dt=new Date(), dosT=(dt.getHours()<<11)|(dt.getMinutes()<<5)|(dt.getSeconds()>>1), dosD=((dt.getFullYear()-1980)<<9)|((dt.getMonth()+1)<<5)|dt.getDate();
 for(const f of files){ const name=enc.encode(f.name); let c=0xFFFFFFFF; const CH=8*1024*1024;
  const raw=f.raw||f.blob, met=f.raw?8:0; /* raw: original sin comprimir, cuando blob ya viene comprimido */
  for(let i=0;i<raw.size;i+=CH){ c=crc32(new Uint8Array(await raw.slice(i,i+CH).arrayBuffer()),c); done+=Math.min(CH,raw.size-i); prog&&prog(done/total,f.name); await new Promise(r=>setTimeout(r)); }
  const crc=(c^0xFFFFFFFF)>>>0, size=f.blob.size;
  const lh=new DataView(new ArrayBuffer(30)); lh.setUint32(0,0x04034b50,true); lh.setUint16(4,20,true); lh.setUint16(6,0x0800,true); lh.setUint16(8,met,true); lh.setUint16(10,dosT,true); lh.setUint16(12,dosD,true); lh.setUint32(14,crc,true); lh.setUint32(18,size,true); lh.setUint32(22,raw.size,true); lh.setUint16(26,name.length,true); lh.setUint16(28,0,true);
  parts.push(lh.buffer,name,f.blob);
  const ch=new DataView(new ArrayBuffer(46)); ch.setUint32(0,0x02014b50,true); ch.setUint16(4,20,true); ch.setUint16(6,20,true); ch.setUint16(8,0x0800,true); ch.setUint16(10,met,true); ch.setUint16(12,dosT,true); ch.setUint16(14,dosD,true); ch.setUint32(16,crc,true); ch.setUint32(20,size,true); ch.setUint32(24,raw.size,true); ch.setUint16(28,name.length,true); ch.setUint32(42,off,true);
  central.push(ch.buffer,name); off+=30+name.length+size; }
 const cs=central.reduce((a,b)=>a+(b.byteLength||b.length),0);
 const end=new DataView(new ArrayBuffer(22)); end.setUint32(0,0x06054b50,true); end.setUint16(8,files.length,true); end.setUint16(10,files.length,true); end.setUint32(12,cs,true); end.setUint32(16,off,true);
 return new Blob([...parts,...central,end.buffer],{type:'application/zip'}); }
const safeName=s=>String(s||'sin título').replace(/[\\/:*?"<>|]+/g,' ').replace(/\s+/g,' ').trim().slice(0,120)||'sin título';
async function downloadLibrary(){
 const l=Store.list('manuals').sort((a,b)=>a.title.localeCompare(b.title)); if(!l.length){ toast('La biblioteca está vacía.'); return; }
 const md=modal({title:'Descargar biblioteca',body:`<p style="margin-top:0">Armo un zip con tus ${l.length} manuales: los PDF originales, el texto de los que no son PDF y una lista con la ficha de cada uno.</p><div class="prog"><i id="zpb"></i></div><p class="muted" id="zpt" style="font-size:.88rem;margin-bottom:0">Preparando…</p>`});
 const set=(p,t)=>{ const b=$('#zpb',md.el), x=$('#zpt',md.el); if(b) b.style.width=Math.round(p*100)+'%'; if(x) x.textContent=t; if(p>=1) Tasks.end('zip'); else Tasks.set('zip',{label:'Zip de la biblioteca',sub:t,pct:p}); };
 try{ const files=[], used=new Set(), uniq=n=>{ let x=n, i=2; while(used.has(x.toLowerCase())){ x=n.replace(/(\.[^.]+)$/,` (${i++})$1`); } used.add(x.toLowerCase()); return x; };
  const missing=[];
  for(let i=0;i<l.length;i++){ const m=l[i]; set(i/l.length*.5,`Reuniendo ${m.title}…`);
   const folder=(m.ident&&m.ident.origin==='oficial'?'Oficiales':m.ident&&m.ident.origin==='terceros'?'De terceros':'Homebrew')+'/';
   let pdf=null; if(m.hasPdf){ try{ pdf=await IDB.get(m.id,'pdfs'); }catch(e){} }
   if(pdf){ files.push({name:uniq(folder+safeName(m.title)+'.pdf'),blob:pdf}); continue; }
   const c=await manualContent(m); if(c){ const md2=c.pages.map((p,j)=>`<!-- página ${j+1} -->\n`+p.map(([t,s])=>t==='h'?'## '+s:s).join('\n\n')).join('\n\n'); files.push({name:uniq(folder+safeName(m.title)+(m.hasPdf?' (solo texto)':'')+'.md'),blob:new Blob([`# ${m.title}\n\n`+md2],{type:'text/markdown'})}); if(m.hasPdf) missing.push(m.title); }
   else missing.push(m.title); }
  const list=l.map(m=>({titulo:m.title,archivo:m.file||'',paginas:m.pages,idioma:m.lang||'',edicion:m.ident?ED_LABEL[m.ident.edition]||m.ident.edition:'',origen:m.ident?ORIGINS[m.ident.origin]:'',documento_oficial:m.ident&&m.ident.offName||'',tipo:m.ident&&m.ident.kind||'',contenido:m.ident?m.ident.contents:[],agregado:new Date(m.added||0).toISOString().slice(0,10)}));
  files.push({name:'biblioteca.json',blob:new Blob([JSON.stringify(list,null,2)],{type:'application/json'})});
  files.push({name:'LEEME.txt',blob:new Blob([`Biblioteca de OperatorlZ — ${new Date().toLocaleString('es-AR')}\n\n${l.length} manuales.\nLos PDF están en las carpetas Oficiales, De terceros y Homebrew. biblioteca.json tiene la ficha de cada uno (edición, origen y contenido).${missing.length?`\n\nNo encontré el PDF original de: ${missing.join(', ')}. Se incluyó su texto.`:''}\n`])});
  const total=files.reduce((a,f)=>a+f.blob.size,0); if(total>3.9*1024**3){ set(1,'La biblioteca supera los 4 GB; un solo zip no alcanza.'); toast('La biblioteca supera los 4 GB. Descargá los manuales por partes.','bad'); return; }
  const zip=await makeZip(files,(p,n)=>set(.5+p*.5,`Empaquetando ${n}…`));
  const a=document.createElement('a'); a.href=URL.createObjectURL(zip); a.download=`Biblioteca OperatorlZ ${new Date().toISOString().slice(0,10)}.zip`; document.body.append(a); a.click(); setTimeout(()=>{ URL.revokeObjectURL(a.href); a.remove(); },60000);
  set(1,`Listo: ${(zip.size/1048576).toFixed(1)} MB.${missing.length?` Faltaban ${missing.length} PDF; incluí su texto.`:''}`); setTimeout(md.close,2500);
 }catch(e){ console.error(e); set(1,'No pude armar el zip: '+(e.message||e)); }
 finally{ Tasks.end('zip'); }
}

/* ----- Vista de la biblioteca: ficha bajo el título, estado en la nube y descarga ----- */
const _vBibliotecaID=vBiblioteca;
vBiblioteca=function(v){ _vBibliotecaID(v); if(LB.open) return;
 for(const m of Store.list('manuals')){ const card=$(`.bookc[data-b="${m.id}"]`,v); if(!card) continue; const bt=$('.bt',card);
  bt.insertAdjacentHTML('afterend',`<div data-bid="${m.id}">${identHTML(m)}</div>`);
  const tags=$(`[data-ocr="${m.id}"]`,card); if(tags) tags.insertAdjacentHTML('afterend',`<div data-sync="${m.id}" class="row" style="gap:4px;margin-top:4px">${syncTag(m)}</div>`);
  const acts=$('.bacts',card); if(acts) acts.insertAdjacentHTML('afterbegin',`<button class="btn sm icon" data-idedit="${m.id}" title="Ficha del documento" aria-label="Ficha del documento">${I.flag}</button>`); }
 const hdr=$('#delAll'); const holder=hdr?hdr.parentElement:null;
 if(holder){ const b=document.createElement('button'); b.className='btn sm'; b.id='libZip'; b.innerHTML=`${I.download||I.upload} Descargar biblioteca`; holder.prepend(b); b.onclick=downloadLibrary; }
 if(Auth.on){ const intro=$('.wrap>div p.muted',v); if(intro) intro.insertAdjacentHTML('beforeend',' <b>Los PDF se guardan en este dispositivo</b>; el texto, la ficha y la tapa van a tu cuenta, así buscás en todos desde cualquier lado. Guardá una copia de tus PDF: si se borran los datos del navegador, se pierden.'); }
 if(!v._idBound){ v._idBound=true; v.addEventListener('click',e=>{ const b=e.target.closest('[data-idedit]'); if(b&&route==='biblioteca'){ e.stopPropagation(); identEdit(Store.get('manuals',b.dataset.idedit)); } },true); }
 identPending(); libSpace(true);
};
if(!I.download) I.download=ic('<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>');

/* ----- Dónde está cada PDF, espacio usado y «Liberar la nube» ----- */
const gbTxt=n=>n>=1e9?(n/1073741824).toLocaleString('es',{maximumFractionDigits:2})+' GB':Math.round(n/1048576).toLocaleString('es')+' MB';
async function libSpace(fresh){ if(fresh||!Blobs.locOk) await Blobs.scanPdfs(); if(fresh) await Blobs.cloudPdfs(); const el=$('#libSp'); if(!el||LB.open) return; const l=Store.list('manuals').filter(m=>m.hasPdf), here=l.filter(m=>Blobs.loc.has(m.id)), up=l.filter(m=>['synced','remote'].includes(Blobs.state('pdfs',m.id).s)), s=Blobs.space;
 el.innerHTML=l.length?`${here.length} de ${l.length} PDF en este dispositivo (${gbTxt(here.reduce((a,m)=>a+(m.size||0),0))})${Auth.on&&s?` · Nube: ${gbTxt(s.used)} de ${gbTxt(s.quota)}`:''}${Auth.on&&up.length?` <button class="btn sm" id="libFree">Sacar PDF de la nube (${up.length})</button>`:''}`:''; const b=$('#libFree',el); if(b) b.onclick=freeCloud;
 $$('[data-sync]').forEach(x=>{ const m=Store.get('manuals',x.dataset.sync); if(m) x.innerHTML=syncTag(m); }); }
async function freeCloud(){ await Blobs.scanPdfs(); await Blobs.cloudPdfs(); const l=Store.list('manuals').filter(m=>m.hasPdf), up=l.filter(m=>['synced','remote'].includes(Blobs.state('pdfs',m.id).s)), rb=m=>Sync.remoteB['pdfs:'+m.id], sum=a=>a.reduce((n,m)=>n+rb(m).size,0), miss=up.filter(m=>!Blobs.loc.has(m.id));
 const md=modal({title:'Sacar los PDF de la nube',body:`<p style="margin-top:0">Quedan guardados en este dispositivo y liberás ${gbTxt(sum(up))}. En tus otros dispositivos vas a seguir viendo el texto, pero el PDF solo si ya lo tenían descargado.</p>${miss.length?`<p>${miss.length===1?'Hay 1 que todavía no está':`Hay ${miss.length} que todavía no están`} acá: primero ${miss.length===1?'lo':'los'} descargo (${gbTxt(sum(miss))}).</p>`:''}<p class="muted" style="margin-bottom:0">Los que compartís con una campaña se quedan en la nube.</p>`,foot:'<button class="btn" data-c>Cancelar</button><button class="btn pri" data-s>Sacarlos de la nube</button>'});
 $('[data-c]',md.el).onclick=md.close; $('[data-s]',md.el).onclick=async()=>{ md.close(); try{ navigator.storage&&navigator.storage.persist&&await navigator.storage.persist(); }catch(e){} let ok=0,n=0,shared=0,bad=0; for(const m of up){ Tasks.set('free',{label:'Sacando PDF de la nube',sub:m.title,done:n,total:up.length}); n++; const size=rb(m)&&rb(m).size;
   try{ let v=await _idbGet(m.id,'pdfs'); if(!v){ await Blobs.fetchNow('pdfs:'+m.id); v=await _idbGet(m.id,'pdfs'); } /* solo se saca si la copia de acá está completa */ if(!v||!size||v.size!==size){ bad++; continue; } await Blobs.dropCloud(m.id); ok++; }catch(e){ if(e.code==='enuso') shared++; else bad++; } }
  Tasks.end('free'); toast(`${ok} PDF fuera de la nube.${shared?` ${shared} compartidos con campañas siguen ahí.`:''}${bad?` ${bad} quedaron en la nube porque no pude guardar una copia completa acá.`:''}`,bad?'bad':''); libSpace(true); }; }
Blobs.scanPdfs().then(()=>{ libSpace(); setTimeout(()=>OCR.kick(),4000); });

/* ----- Filtros y orden de la biblioteca (se aplican sin volver a dibujar la lista) ----- */
const LBF=Object.assign({q:'',ed:'',org:'',kind:'',cont:'',lang:'',st:'',sort:'new'},lsGet('oz:libf',{}));
const LBF_SORT=[['new','Más recientes'],['old','Más antiguos'],['az','Título (A-Z)'],['za','Título (Z-A)'],['pages','Más páginas'],['size','Más pesados'],['ed','Edición']];
const ED_ORDER=['5.5e','5e','4e','3.5e','AD&D','Pathfinder','Otro sistema','Desconocida'];
const lbfActive=()=>Object.entries(LBF).some(([k,x])=>k!=='sort'&&x);
function libFilterBar(l){
 const uniq=f=>[...new Set(l.flatMap(f).filter(Boolean))];
 const eds=uniq(m=>m.ident?[m.ident.edition]:[]).sort((a,b)=>ED_ORDER.indexOf(a)-ED_ORDER.indexOf(b)), orgs=uniq(m=>m.ident?[m.ident.origin]:[]), kinds=uniq(m=>m.ident?[m.ident.kind]:[]).sort(), conts=CONTENTS.filter(c=>l.some(m=>m.ident&&(m.ident.contents||[]).includes(c)));
 const opt=(v,t,cur)=>`<option value="${esc(v)}" ${v===cur?'selected':''}>${esc(t)}</option>`;
 const s=(k,label,all,list)=>`<select class="sel sm" data-lbf="${k}" aria-label="${label}">${all?opt('',all,LBF[k]):''}${list.map(([v,t])=>opt(v,t,LBF[k])).join('')}</select>`;
 return `<div class="libf" style="--i:2"><div class="search libf-q">${I.search}<input class="inp" data-lbf="q" placeholder="Filtrar por título…" value="${esc(LBF.q)}" aria-label="Filtrar manuales por título"></div>
  ${eds.length>1||LBF.ed?s('ed','Edición','Todas las ediciones',eds.map(e=>[e,ED_LABEL[e]||e])):''}
  ${orgs.length>1||LBF.org?s('org','Origen','Oficial y homebrew',orgs.map(o=>[o,ORIGINS[o]||o])):''}
  ${kinds.length>1||LBF.kind?s('kind','Tipo','Todos los tipos',kinds.map(k=>[k,k])):''}
  ${conts.length?s('cont','Contenido','Cualquier contenido',conts.map(c=>[c,'Trae '+c.toLowerCase()])):''}
  ${(l.some(m=>m.lang==='en')&&l.some(m=>m.lang!=='en'))||LBF.lang?s('lang','Idioma','Cualquier idioma',[['es','En español'],['en','En inglés']]):''}
  ${s('st','Estado','Cualquier estado',[['ocr','Leyendo con OCR'],['ready','Texto listo'],['wiki','Ya en la wiki'],['nowiki','Sin pasar a la wiki'],...(Auth.on?[['cloud','PDF en la nube'],['local','PDF en este dispositivo'],['none','Falta el PDF acá']]:[])])}
  ${s('sort','Ordenar','',LBF_SORT)}
  <button class="btn sm ghost" data-lbf-clear ${lbfActive()?'':'hidden'}>Limpiar filtros</button><span class="muted libf-n" aria-live="polite"></span></div>`; }
function libMatch(m){ const d=m.ident||{};
 if(LBF.q){ const q=norm(LBF.q); if(!norm([m.title,d.offName,d.kind].filter(Boolean).join(' ')).includes(q)) return false; }
 if(LBF.ed&&d.edition!==LBF.ed) return false; if(LBF.org&&d.origin!==LBF.org) return false; if(LBF.kind&&d.kind!==LBF.kind) return false;
 if(LBF.cont&&!(d.contents||[]).includes(LBF.cont)) return false;
 if(LBF.lang&&(LBF.lang==='en')!==(m.lang==='en')) return false;
 const ocr=m.ocr&&m.ocr.done<m.ocr.total;
 if(LBF.st==='ocr'&&!ocr) return false; if(LBF.st==='ready'&&ocr) return false;
 if(LBF.st==='wiki'&&!m.wiki) return false; if(LBF.st==='nowiki'&&m.wiki) return false;
 if(LBF.st==='cloud'||LBF.st==='local'){ const s=Blobs.state('pdfs',m.id).s, inC=s==='synced'||s==='remote'; if(LBF.st==='cloud'?!inC:!Blobs.loc.has(m.id)) return false; }
 if(LBF.st==='none'&&(!m.hasPdf||Blobs.state('pdfs',m.id).s!=='none')) return false;
 return true; }
function libSort(a,b){ switch(LBF.sort){
 case 'old': return (a.added||0)-(b.added||0); case 'az': return (a.title||'').localeCompare(b.title||''); case 'za': return (b.title||'').localeCompare(a.title||'');
 case 'pages': return (b.pages||0)-(a.pages||0); case 'size': return (b.size||0)-(a.size||0);
 case 'ed': return ED_ORDER.indexOf((a.ident||{}).edition||'Desconocida')-ED_ORDER.indexOf((b.ident||{}).edition||'Desconocida')||(a.title||'').localeCompare(b.title||'');
 default: return (b.added||0)-(a.added||0); } }
function libApply(v){ const box=$('.books',v); if(!box) return; const l=Store.list('manuals').sort(libSort); let n=0;
 const cards=new Map($$('.bookc[data-b]',box).map(c=>[c.dataset.b,c])), frag=document.createDocumentFragment();
 for(const m of l){ const c=cards.get(m.id); if(!c) continue; const ok=libMatch(m); c.hidden=!ok; if(ok) n++; frag.append(c); }
 box.append(frag);
 const ne=$('.libf-n',v); if(ne) ne.textContent=n===l.length?'':`${n} de ${l.length}`;
 const cl=$('.libf [data-lbf-clear]',v); if(cl) cl.hidden=!lbfActive();
 const em=$('.libf-empty',v); if(!n&&l.length){ if(!em) box.insertAdjacentHTML('afterend','<div class="empty libf-empty">Ningún manual coincide con los filtros. <button class="btn sm" data-lbf-clear>Limpiar filtros</button></div>'); } else if(em) em.parentNode.removeChild(em); }
const _vBibliotecaF=vBiblioteca;
vBiblioteca=function(v){ _vBibliotecaF(v); if(LB.open) return; const box=$('.books',v); if(!box) return;
 box.insertAdjacentHTML('beforebegin',libFilterBar(Store.list('manuals'))); libApply(v);
 const save=()=>{ lsSet('oz:libf',LBF); $$('.bookc',v).forEach(c=>c.style.animation='none'); libApply(v); };
 $$('[data-lbf]',v).forEach(el=>{ el.addEventListener(el.tagName==='INPUT'?'input':'change',()=>{ LBF[el.dataset.lbf]=el.value; if(el.tagName==='INPUT') debounce('libf',save,120); else save(); }); });
 if(!v._lbfBound){ v._lbfBound=true; v.addEventListener('click',e=>{ if(route!=='biblioteca'||!e.target.closest('[data-lbf-clear]')) return; Object.assign(LBF,{q:'',ed:'',org:'',kind:'',cont:'',lang:'',st:''}); lsSet('oz:libf',LBF); $$('[data-lbf]',v).forEach(el=>{ if(el.dataset.lbf!=='sort') el.value=''; }); libApply(v); }); }
};
