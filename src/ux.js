/* ===== Interfaz: modos DM / jugador, menú más corto, cuenta, ajustes y bienvenida ===== */
for(const r of Object.values(ROUTES)) if(r.sec==='Wiki') r.parent='wiki';
const MODE_NAV={
 dm:[['Partida',['mesa','combate']],['Campaña',['campana','personajes','pnj','mapas']],['Consulta',['wiki','biblioteca']]],
 player:[['Jugador',['jugador']],['Consulta',['wiki','biblioteca']]]
};
const MODE_TABS={dm:['mesa','combate','personajes','wiki'],player:['jugador','wiki']};
const getMode=()=>lsGet('oz:mode','dm')==='player'?'player':'dm';
function homeRoute(){ return getMode()==='player'?'jugador':'mesa'; }
function setMode(m){ if(getMode()===m) return; lsSet('oz:mode',m); buildNav(); const r=ROUTES[route]; if(m==='player'&&['mesa','combate','campana','personajes','pnj','mapas'].includes(route)) go('jugador'); else if(m==='dm'&&route==='jugador') go('mesa'); else render(true); }
const WIKI_TABS=['wiki','bestiario','hechizos','especies','clases','dotes','objetos','reglas'];
function wikiSubnav(){ const el=document.createElement('nav'); el.className='subnav'; el.setAttribute('aria-label','Secciones del compendio');
 el.innerHTML=WIKI_TABS.filter(k=>ROUTES[k]).map(k=>`<a href="#${k}" class="${k===route?'on':''}">${k==='wiki'?'Inicio':ROUTES[k].t}</a>`).join(''); return el; }

function buildNav(){
 const m=getMode(), nav=$('.nav'); if(!nav) return;
 nav.innerHTML=MODE_NAV[m].map(([s,ks])=>`<div class="nav-sec">${s}</div>`+ks.filter(k=>ROUTES[k]).map(k=>`<a href="#${k}" data-r="${k}">${I[ROUTES[k].i]}<span>${ROUTES[k].t}</span><span class="cnt" data-cnt="${k}"></span></a>`).join('')).join('');
 const tb=$('.tabbar'); if(tb){ const tabs=MODE_TABS[m];
  tb.style.gridTemplateColumns=`repeat(${tabs.length+(m==='player'?2:1)},1fr)`;
  tb.innerHTML=tabs.map(k=>`<a href="#${k}" data-t="${k}">${I[ROUTES[k].i]}${k==='mesa'?'Inicio':k==='jugador'?'Personajes':ROUTES[k].t}</a>`).join('')+(m==='player'?`<button id="tbDice">${I.d20}Dados</button>`:'')+`<button id="moreBtn">${I.more}Más</button>`;
  $('#moreBtn').onclick=()=>$('#rail').classList.toggle('open'); $('#tbDice')?.addEventListener('click',diceTray); }
 const sw=$('#modeSw'); if(sw) $$('button',sw).forEach(b=>{ b.classList.toggle('on',b.dataset.mode===m); b.setAttribute('aria-pressed',b.dataset.mode===m); });
 const bs=$('.brand small'); if(bs) bs.textContent=m==='player'?'Modo jugador':'Pantalla del DM';
 document.documentElement.dataset.mode=m;
 const fab=$('#fab'); if(fab){ if(!fab._wheel) fab._wheel=fab.onclick; fab.onclick=m==='player'?diceTray:fab._wheel; fab.title=m==='player'?'Dados (D)':'Rueda de mando (Q)'; }
 counts(); if(typeof navInd==='function') setTimeout(navInd,0);
 $$('.nav a').forEach(a=>a.classList.toggle('on',a.dataset.r===(ROUTES[route]&&ROUTES[route].parent||route)));
}
function acctBtn(){ const b=$('#acct'); if(!b) return;
 if(Auth.on){ b.className='acct on'; b.innerHTML=`<span class="acav">${esc((Auth.user.name||Auth.user.uname||'?')[0].toUpperCase())}</span><span class="acn">${esc(Auth.user.name||Auth.user.uname)}</span>`; b.title='Tu cuenta'; }
 else { b.className='acct'; b.innerHTML=`${I.user}<span class="acn">Ingresar</span>`; b.title='Ingresar o crear cuenta'; } }
function acctMenu(){
 const ex=$('.acct-menu'); if(ex){ ex.remove(); return; }
 const m=document.createElement('div'); m.className='pop-menu acct-menu'; const mode=getMode();
 m.innerHTML=Auth.on?`<div class="am-head"><span class="acav lg">${esc((Auth.user.name||'?')[0].toUpperCase())}</span><div><b>${esc(Auth.user.name)}</b><small class="muted">@${esc(Auth.user.uname)}</small></div></div>
  <div class="am-sync" id="amSync"></div>
  <button data-a="mode">${I.swap} Cambiar a modo ${mode==='dm'?'jugador':'DM'}</button>
  <button data-a="jugador">${I.user} Mis personajes${Auth.playerCamps().length?` <small class="muted">${Auth.playerCamps().length} campaña${Auth.playerCamps().length===1?'':'s'}</small>`:''}</button>
  <button data-a="campana">${I.flag} Campañas que dirijo${Auth.dmCamps().length?` <small class="muted">${Auth.dmCamps().length}</small>`:''}</button>
  <hr><button data-a="account">${I.key} Cuenta y contraseña</button><button data-a="settings">${I.gear} Ajustes</button><button data-a="logout">${I.logout} Cerrar sesión</button>`
 :`<div class="am-head"><div><b>Sin cuenta</b><small class="muted">Todo se guarda solo en este navegador</small></div></div>
  <button data-a="login">${I.user} Ingresar</button><button data-a="register">${I.plus} Crear cuenta gratis</button><hr>
  <button data-a="mode">${I.swap} Cambiar a modo ${mode==='dm'?'jugador':'DM'}</button><button data-a="settings">${I.gear} Ajustes</button>`;
 $('.topbtns').append(m);
 const sy=$('#amSync',m); if(sy){ const s=$('#sync'); sy.innerHTML=s?s.innerHTML:''; sy.className='am-sync '+(s?s.className:''); }
 m.onclick=e=>{ const b=e.target.closest('[data-a]'); if(!b) return; m.remove(); const a=b.dataset.a;
  if(a==='mode') setMode(mode==='dm'?'player':'dm'); else if(a==='login'||a==='register') authModal(a); else if(a==='account') accountModal(); else if(a==='settings') settingsModal(); else if(a==='logout') logoutDialog(); else go(a); };
 setTimeout(()=>document.addEventListener('click',function off(ev){ if(!m.contains(ev.target)&&!ev.target.closest('#acct')){ m.remove(); document.removeEventListener('click',off); } }),0);
}
function settingsModal(){
 const q=FX.q==='alto'?'alto':'bajo';
 const md=modal({title:'Ajustes',body:`
  <div class="set"><div><b>Animaciones</b><small class="muted">Las completas suman fondo en movimiento, transiciones y efectos 3D. Usan más batería.</small></div><div class="seg sm"><button data-fx="bajo" class="${q==='bajo'?'on':''}">Livianas</button><button data-fx="alto" class="${q==='alto'?'on':''}">Completas</button></div></div>
  <div class="set set-theme"><div><b>Tema</b><small class="muted">Cambia los colores y el fondo de la app.</small></div><div class="themes">${PLANES.map(p=>`<button data-theme="${p.id}" class="${p.id===curPlane?'on':''}" title="${esc(p.sub)}"><i style="background:${p.c}"></i>${esc(p.name)}</button>`).join('')}</div></div>
  <div class="set"><div><b>Modo</b><small class="muted">El modo jugador muestra solo tus personajes, el compendio y los manuales.</small></div><div class="seg sm"><button data-md="dm" class="${getMode()==='dm'?'on':''}">DM</button><button data-md="player" class="${getMode()==='player'?'on':''}">Jugador</button></div></div>
  <div class="set"><div><b>Atajos de teclado</b><small class="muted"><kbd>/</kbd> buscar · <kbd>D</kbd> dados · <kbd>N</kbd> siguiente turno · <kbd>Q</kbd> rueda de mando · <kbd>Ctrl</kbd>+<kbd>K</kbd> buscar</small></div></div>
  <div class="set"><div><b>Datos</b><small class="muted">${Auth.on?`Sincronizado con la cuenta @${esc(Auth.user.uname)}.`:'Sin cuenta: todo queda en este navegador. Creá una cuenta para usarlo en otros dispositivos.'}</small></div>${Auth.on?'':`<button class="btn sm pri" data-auth="register">Crear cuenta</button>`}</div>`});
 $$('[data-fx]',md.el).forEach(b=>b.onclick=()=>{ FX.q=b.dataset.fx; FX.auto=false; lsSet('oz:fxq',FX.q); fxApply(); GL.start(); GL.draw(); $$('[data-fx]',md.el).forEach(x=>x.classList.toggle('on',x===b)); });
 $$('[data-theme]',md.el).forEach(b=>b.onclick=()=>{ applyPlane(b.dataset.theme,true); $$('[data-theme]',md.el).forEach(x=>x.classList.toggle('on',x===b)); });
 $$('[data-md]',md.el).forEach(b=>b.onclick=()=>{ setMode(b.dataset.md); $$('[data-md]',md.el).forEach(x=>x.classList.toggle('on',x===b)); });
}
function welcome(){
 if(Auth.on||lsGet('oz:welcomed',0)) return;
 const has=COLS.some(c=>Object.keys(Store.data[c]||{}).length);
 lsSet('oz:welcomed',1);
 if(has) return; lsSet('oz:newsAcc',1);
 const el=document.createElement('div'); el.className='welcome';
 el.innerHTML=`<div class="wl-box"><div class="wl-sig">${SIGIL}</div><span class="eyebrow">Bienvenido a</span><h1 class="h1">OperatorlZ</h1><p class="muted">Tu mesa de D&amp;D en cualquier dispositivo. ¿Cómo vas a usarla?</p>
  <div class="wl-roles"><button class="wl-role" data-role="dm">${I.crown}<b>Soy DM</b><span>Combate, personajes, PNJ, mapas, compendio y tus manuales.</span></button><button class="wl-role" data-role="player">${I.user}<b>Soy jugador</b><span>Tu hoja de personaje y la campaña de tu DM.</span></button></div>
  <div class="row" style="justify-content:center"><button class="btn ghost" data-w="login">Ya tengo cuenta</button><button class="btn ghost" data-w="skip">Probar sin cuenta</button></div></div>`;
 document.body.append(el);
 const close=()=>{ el.classList.add('out'); setTimeout(()=>el.remove(),300); };
 el.onclick=e=>{ const r=e.target.closest('[data-role]'), w=e.target.closest('[data-w]');
  if(r){ lsSet('oz:mode',r.dataset.role); buildNav(); go(homeRoute()); close(); authModal('register',r.dataset.role==='player'?'Creá tu cuenta para unirte a la campaña de tu DM y llevar tu ficha.':'Creá tu cuenta para tener tu mesa en todos tus dispositivos y compartir fichas con tus jugadores.'); }
  else if(w){ close(); if(w.dataset.w==='login') authModal('login'); } };
}

/* Montaje sobre la estructura existente */
const _shellUX=shell;
shell=function(){ _shellUX();
 const rail=$('#rail');
 $('.brand',rail).insertAdjacentHTML('afterend',`<div class="mode-sw" id="modeSw" role="group" aria-label="Modo"><button data-mode="dm">${I.crown} DM</button><button data-mode="player">${I.user} Jugador</button></div>`);
 $('#modeSw').onclick=e=>{ const b=e.target.closest('[data-mode]'); if(b) setMode(b.dataset.mode); };
 const foot=$('.rail-foot'); foot.innerHTML=`<div id="sync" class="sync local"><i></i><span>Guardado en este navegador</span></div><button class="fxq" id="setBtn">${I.gear} Ajustes y atajos</button>`;
 $('#setBtn').onclick=settingsModal;
 const tb=$('.topbtns'); tb.insertAdjacentHTML('beforeend',`<button class="acct" id="acct" aria-haspopup="true"></button>`);
 $('#acct').onclick=e=>{ e.stopPropagation(); if(!Auth.on&&!$('.acct-menu')){ acctMenu(); return; } acctMenu(); };
 acctBtn(); buildNav(); Sync.status(Auth.on?(Sync.state==='idle'?'saving':Sync.state):'local');
 Auth.on_(()=>{ acctBtn(); buildNav(); });
 setTimeout(welcome,400);
};
/* Título de la ficha y pestañas del compendio */
function decorateView(v){
 if(route==='ficha'){ const c=Store.data.characters[FICHA.id]; if(c){ $('#ttl').textContent=c.name||'Sin nombre'; $('#sub').textContent='Hoja de personaje'; document.title='OperatorlZ · '+(c.name||'Ficha'); } }
 if(WIKI_TABS.includes(route)){ const sn=wikiSubnav(); if(getMode()==='player') sn.querySelector('[href="#bestiario"],[data-go="bestiario"]')?.remove(); v.prepend(sn); }
}
const _countsUX=counts;
counts=function(){ _countsUX(); const el=$('[data-cnt="jugador"]'); if(el) el.textContent=Auth.on?Store.listAll('characters').filter(c=>Camp.isMine(c)).length||'':''; const cp=$('[data-cnt="campana"]'); if(cp) cp.textContent=Auth.on?Auth.dmCamps().length||'':''; };

/* Novedad para quien ya usaba la app sin cuenta */
const _vMesaUX=vMesa;
vMesa=function(v){ _vMesaUX(v);
 const w=$('.wrap',v), hero=$('.hero',w), grp=hero&&hero.nextElementSibling; if(hero&&grp) w.insertBefore(grp,hero);
 if(Auth.on||lsGet('oz:newsAcc',0)) return;
 const n=document.createElement('div'); n.className='panel news'; n.style.setProperty('--i',0);
 n.innerHTML=`<span class="ico">${I.users}</span><div><b>Nuevo: cuentas y fichas compartidas</b><div class="muted" style="font-size:.9rem">Creá una cuenta y todo lo que tenés acá (personajes, PNJ, mapas, wiki importada) pasa a estar en todos tus dispositivos. Después invitá a tus jugadores con un código para que cada uno lleve su ficha.</div></div><div class="row" style="flex-wrap:nowrap"><button class="btn pri sm" data-auth="register">Crear cuenta</button><button class="btn ghost sm" id="newsX" aria-label="Cerrar">${I.x}</button></div>`;
 $('.wrap',v).prepend(n); $('#newsX',n).onclick=()=>{ lsSet('oz:newsAcc',1); n.remove(); };
};

/* ----- Modo jugador: sin estadísticas de monstruos ni secciones del DM ----- */
const isPlayer=()=>getMode()==='player';
const DM_ONLY_ROUTES=['mesa','combate','personajes','pnj','mapas','campana','bestiario'];
function vDMOnly(v,k){
 v.innerHTML=`<div class="wrap"><div class="empty"><div class="h3">${k==='bestiario'?'Los monstruos los ve solo el DM':'Esta sección es del DM'}</div>${k==='bestiario'?'En modo jugador no se muestran las estadísticas de los monstruos, para no arruinar las sorpresas de la mesa.':'En modo jugador tenés tus personajes, el compendio y los manuales.'}
  <div class="row" style="justify-content:center;margin-top:12px"><button class="btn pri" data-go="jugador">${I.user} Mis personajes</button><button class="btn" data-go="wiki">${I.compass} Compendio</button></div></div></div>`; }
Object.defineProperty(ROUTES.wiki,'s',{get(){ return isPlayer()?'Hechizos, especies, clases y reglas':'Monstruos, hechizos, clases y reglas'; },configurable:true});
const _findEntryPM=findEntry;
findEntry=function(k,id){ if(k==='monster'&&isPlayer()) return null; return _findEntryPM(k,id); };
const _openEntryPM=openEntry;
openEntry=function(k,id,push){ if(k==='monster'&&isPlayer()){ toast('Las estadísticas de los monstruos las ve solo el DM.'); return; } return _openEntryPM(k,id,push); };
const _searchIndexPM=searchIndex;
searchIndex=function(){ const it=_searchIndexPM(); if(!isPlayer()) return it;
 const dmSec=new Set(DM_ONLY_ROUTES.map(k=>ROUTES[k]&&ROUTES[k].t));
 return it.filter(i=>i.g!=='Monstruos'&&!(i.g==='Secciones'&&dmSec.has(i.t))&&!(i.g==='Campaña'&&!/^(Personaje|Manual)/.test(i.s||''))); };
const _vWikiPM=vWiki;
vWiki=function(v){ _vWikiPM(v); if(!isPlayer()) return; $('.tile[data-go="bestiario"]',v)?.remove(); };
const _openWheelPM=openWheel;
openWheel=function(...a){ if(isPlayer()){ diceTray(); return; } return _openWheelPM(...a); };
