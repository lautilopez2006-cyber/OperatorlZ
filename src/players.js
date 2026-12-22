/* ===== Fichas de personaje, campañas y sección de jugadores ===== */
I.user=ic('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>');
I.link=ic('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>');
I.key=ic('<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9M17 6l3 3M15 8l2 2"/>');
I.logout=ic('<path d="M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4"/><path d="M10 17l-5-5 5-5M5 12h11"/>');
I.gear=ic('<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>');
I.swap=ic('<path d="M7 4 3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7"/>');
I.check=ic('<path d="m5 12 5 5 9-10"/>');
I.flag=ic('<path d="M5 21V4h11l-1.5 4L16 12H5"/>');

const SKILLS=[['acro','Acrobacias','dex'],['anim','Trato con animales','wis'],['arca','Arcanos','int'],['atle','Atletismo','str'],['enga','Engaño','cha'],['hist','Historia','int'],['insi','Perspicacia','wis'],['inti','Intimidación','cha'],['inve','Investigación','int'],['medi','Medicina','wis'],['natu','Naturaleza','int'],['perc','Percepción','wis'],['perf','Interpretación','cha'],['pers','Persuasión','cha'],['reli','Religión','int'],['sigi','Sigilo','dex'],['mano','Juego de manos','dex'],['surv','Supervivencia','wis']];
const ABS=[['str','FUE','Fuerza'],['dex','DES','Destreza'],['con','CON','Constitución'],['int','INT','Inteligencia'],['wis','SAB','Sabiduría'],['cha','CAR','Carisma']];
const COINS=[['pc','PC'],['pp','PP'],['pe','PE'],['po','PO'],['ppt','PPT']];
function newChar(o={}){ return Object.assign({id:uid(),name:'',player:'',species:'',cls:'',sub:'',level:1,bg:'',align:'',ac:12,max:10,hp:10,tmp:0,speed:'9 m',str:10,dex:10,con:10,int:10,wis:10,cha:10,saves:{},sk:{},skills:'',pp:'',langs:'',feats:'',gear:'',traits:'',story:'',hooks:'',attacks:[],slots:{},spells:'',spAb:'',coins:{},conds:[],exh:0,ds:{s:0,f:0},insp:false,color:PC_COLORS[Store.listAll?Store.listAll('characters').length%8:0]},o); }
function charCalc(c){
 const pb=profBonus(c.level), m={}; for(const [k] of ABS) m[k]=mod(c[k]);
 const sv={}; for(const [k] of ABS) sv[k]=m[k]+(c.saves&&c.saves[k]?pb:0);
 const sk={}; for(const [k,,a] of SKILLS){ const p=(c.sk&&c.sk[k])||0; sk[k]=m[a]+pb*p; }
 const cl=CLASSES.find(k=>k.name===c.cls), spAbName=c.spAb||(cl&&cl.ability)||'';
 const spAb=(ABS.find(a=>a[2]===spAbName)||[])[0];
 return {pb,m,sv,sk,init:m.dex,pp:c.pp?Number(c.pp):10+sk.perc,spAb,spDC:spAb?8+pb+m[spAb]:null,spAtk:spAb?pb+m[spAb]:null};
}
const campName=id=>{ const c=id&&Auth.camp(id); return c?c.name:''; };
const ownerLabel=c=>{ if(!Auth.on||!c.owner) return c.player||''; if(c.owner===Auth.user.id) return c.player||'Vos'; return c.ownerName||c.player||''; };
const charRoute=id=>'ficha/'+id;

/* ----- Ficha completa (la usan el DM y el jugador) ----- */
const FICHA={id:null};
function vFicha(v){
 viewDeps=['characters'];
 const c=Store.data.characters[FICHA.id];
 if(!c){ v.innerHTML=`<div class="wrap"><div class="empty"><div class="h3">Ficha no encontrada.</div>Se borró o ya no estás en esa campaña.<div style="margin-top:12px"><button class="btn" data-go="${Auth.on&&lsGet('oz:mode','dm')==='player'?'jugador':'personajes'}">${I.back} Volver</button></div></div></div>`; return; }
 if(c._lvl==='sum'){ v.innerHTML=`<div class="wrap"><div class="panel sh-sum"><div class="av" style="background:${esc(c.color||'#d6a44c')};width:64px;height:64px;font-size:1.8rem">${avIn(c)}</div><div><h2 class="h2">${esc(c.name||'Sin nombre')}</h2><div class="muted">${esc([c.species,c.cls&&(c.cls+(c.sub?' · '+c.sub:'')),'Nivel '+(c.level||1)].filter(Boolean).join(' · '))}</div><div class="muted" style="font-size:.85rem">Jugador: ${esc(c.ownerName||'')}</div><p class="muted" style="font-size:.88rem">Solo su jugador y el DM ven la ficha completa.</p><button class="btn" data-go="jugador">${I.back} Volver</button></div></div></div>`; return; }
 const ed=Camp.canEdit(c), x=charCalc(c), back=Camp.isMine(c)?'jugador':'personajes';
 const camp=c.camp&&Auth.camp(c.camp), isDM=camp&&camp.role==='dm';
 const inp=(f,val,extra='',type='text')=>`<input class="inp" data-f="${f}" type="${type}" value="${esc(val??'')}" ${extra}>`;
 const hpPct=c.max?clamp((c.hp??c.max)/c.max*100,0,100):100;
 const slotRow=l=>{ const s=(c.slots||{})[l]||{m:0,u:0}; return `<div class="slot"><span class="muted mono">${l}</span><input class="inp mono" data-slot="${l}" type="number" min="0" max="9" value="${s.m||''}" placeholder="0" aria-label="Espacios de nivel ${l}"><span class="pips">${Array.from({length:s.m||0},(_,i)=>`<button class="pip ${i<(s.u||0)?'used':''}" data-pip="${l}:${i}" aria-label="Usar espacio"></button>`).join('')}</span></div>`; };
 const spellChips=()=>{ const names=String(c.spells||'').split(/[\n,;]+/).map(s=>s.trim()).filter(Boolean); if(!names.length) return ''; const all=allSpells();
  return `<div class="row" style="gap:6px;margin-top:8px">${names.map(n=>{ const s=all.find(z=>norm(z.name)===norm(n)||norm(z.en||'')===norm(n)); return s?`<span class="chip" data-entry="spell:${esc(s.id)}">${esc(s.name)}</span>`:`<span class="chip st">${esc(n)}</span>`; }).join('')}</div>`; };
 v.innerHTML=`<div class="wrap sheet">
 <div class="panel sh-head">
  <button class="btn ghost icon" data-go="${back}" aria-label="Volver">${I.back}</button>
  <div class="av sh-av" style="background:${esc(c.color||'#d6a44c')}">${avIn(c)}</div>
  <div class="sh-id"><input class="sh-name" data-f="name" value="${esc(c.name||'')}" placeholder="Nombre del personaje" aria-label="Nombre">
   <div class="sh-line">${inp('species',c.species,'placeholder="Especie" list="dl-sp" aria-label="Especie"')}<select class="sel" data-f="cls" aria-label="Clase">${[['','Clase'],...CLASSES.map(k=>[k.name,k.name]),['Otra','Otra']].map(([a,b])=>`<option value="${esc(a)}" ${a===(c.cls||'')?'selected':''}>${esc(b)}</option>`).join('')}</select>${inp('sub',c.sub,'placeholder="Subclase" aria-label="Subclase"')}<label class="sh-lvl">Nivel ${inp('level',c.level,'min="1" max="20" aria-label="Nivel"','number')}</label></div>
   <div class="sh-meta">${ownerLabel(c)?`<span>${I.user} ${esc(ownerLabel(c))}</span>`:''}${camp?`<span>${I.flag} ${esc(camp.name)}${isDM?' · sos el DM':''}</span>`:''}${!ed?'<span class="tag ix">Solo lectura</span>':''}<span class="sh-saved muted" id="shSaved"></span></div></div>
  <div class="sh-act">${isDM||Camp.isParty(c)?`<button class="btn sm" id="shCombat">${I.swords} Al combate</button>`:''}${ed?`<button class="btn sm" id="shMore" aria-haspopup="true">${I.more} Opciones</button>`:''}</div>
 </div>
 <datalist id="dl-sp">${allSpecies().filter(s=>s.full!==false).map(s=>`<option value="${esc(s.name)}">`).join('')}</datalist>
 <fieldset class="sh-body" ${ed?'':'disabled'}>
 <div class="sh-stats">
  <div class="stat"><small>CA</small>${inp('ac',c.ac,'aria-label="Clase de armadura"','number')}</div>
  <div class="stat"><small>Iniciativa</small><b class="roll" data-roll="1d20${x.init>=0?'+':''}${x.init}" data-label="Iniciativa · ${esc(c.name||'')}" data-d="init">${fm(x.init)}</b></div>
  <div class="stat"><small>Velocidad</small>${inp('speed',c.speed,'aria-label="Velocidad"')}</div>
  <div class="stat"><small>Competencia</small><b data-d="pb">+${x.pb}</b></div>
  <div class="stat"><small>Percepción pasiva</small><b data-d="pp">${x.pp}</b></div>
  <div class="stat"><small>Inspiración</small><button class="insp ${c.insp?'on':''}" id="shInsp" aria-pressed="${!!c.insp}" aria-label="Inspiración">${I.star}</button></div>
 </div>
 <div class="sh-grid">
  <div class="sh-col">
   <section class="panel sh-hp"><div class="phead"><h3 class="h3">Puntos de golpe</h3><span class="muted mono" style="font-size:.8rem">Dado de golpe d${(CLASSES.find(k=>k.name===c.cls)||{}).hd||'?'}</span></div>
    <div class="hpbig"><input class="inp mono" data-f="hp" type="number" value="${esc(c.hp??c.max??'')}" aria-label="PG actuales"><span>/</span><input class="inp mono" data-f="max" type="number" value="${esc(c.max??'')}" aria-label="PG máximos"><label class="tmp">Temp ${inp('tmp',c.tmp||'','aria-label="PG temporales" placeholder="0"','number')}</label></div>
    <div class="hpbar" style="height:9px;margin:10px 0"><i data-d="hpbar" style="width:${hpPct}%;background:${hpPct<30?'var(--bad)':hpPct<60?'var(--warn)':'var(--ok)'}"></i></div>
    <div class="row" style="flex-wrap:nowrap"><input class="inp mono" id="hpAmt" type="number" min="0" placeholder="Cant." style="width:84px" aria-label="Cantidad"><button class="btn sm danger" data-hp="dmg">Daño</button><button class="btn sm" data-hp="heal">Curar</button><button class="btn sm ghost" data-hp="tmp">Temp</button></div>
    <div class="ds"><span class="muted" style="font-size:.8rem">Salvaciones de muerte</span><div class="row" style="gap:4px">${[0,1,2].map(i=>`<button class="dsb ok ${(c.ds&&c.ds.s>i)?'on':''}" data-ds="s:${i}" aria-label="Éxito ${i+1}"></button>`).join('')}<span class="muted" style="margin:0 6px">·</span>${[0,1,2].map(i=>`<button class="dsb bad ${(c.ds&&c.ds.f>i)?'on':''}" data-ds="f:${i}" aria-label="Fallo ${i+1}"></button>`).join('')}<span class="roll chip st" data-roll="1d20" data-label="Salvación de muerte" style="margin-left:auto;cursor:pointer">Tirar</span></div></div>
   </section>
   <section class="panel"><div class="phead"><h3 class="h3">Características</h3><span class="muted" style="font-size:.78rem">Tocá un modificador para tirar</span></div>
    <div class="abs">${ABS.map(([k,t,n])=>`<div class="ab"><small title="${n}">${t}</small><b class="roll" data-roll="1d20${x.m[k]>=0?'+':''}${x.m[k]}" data-label="Prueba de ${n}" data-d="m_${k}">${fm(x.m[k])}</b><input class="inp mono" data-f="${k}" type="number" min="1" max="30" value="${esc(c[k]??10)}" aria-label="${n}">
     <label class="svp"><input type="checkbox" data-save="${k}" ${c.saves&&c.saves[k]?'checked':''}><span class="roll" data-roll="1d20${x.sv[k]>=0?'+':''}${x.sv[k]}" data-label="Salvación de ${n}" data-d="sv_${k}">Salv. ${fm(x.sv[k])}</span></label></div>`).join('')}</div>
   </section>
   <section class="panel"><div class="phead"><h3 class="h3">Habilidades</h3><span class="muted" style="font-size:.78rem">○ sin · ● competencia · ◉ pericia</span></div>
    <div class="skills">${SKILLS.map(([k,n,a])=>{ const p=(c.sk&&c.sk[k])||0; return `<div class="skl"><button class="skp p${p}" data-sk="${k}" aria-label="Competencia en ${n}">${['○','●','◉'][p]}</button><span class="nm">${n} <small class="muted">${ABS.find(z=>z[0]===a)[1]}</small></span><b class="roll mono" data-roll="1d20${x.sk[k]>=0?'+':''}${x.sk[k]}" data-label="${n}" data-d="sk_${k}">${fm(x.sk[k])}</b></div>`; }).join('')}</div>
    <label class="f" style="margin-top:10px"><span>Otras competencias (herramientas, armas, armaduras)</span>${inp('skills',c.skills)}</label>
   </section>
  </div>
  <div class="sh-col">
   <section class="panel"><div class="phead"><h3 class="h3">Ataques</h3><button class="btn sm" id="atkAdd">${I.plus} Ataque</button></div>
    <div class="atks">${(c.attacks||[]).map((a,i)=>`<div class="atk"><input class="inp" data-atk="${i}:n" value="${esc(a.n||'')}" placeholder="Arma o ataque"><input class="inp mono" data-atk="${i}:b" value="${esc(a.b||'')}" placeholder="+5" style="width:62px"><input class="inp mono" data-atk="${i}:d" value="${esc(a.d||'')}" placeholder="1d8+3" style="width:96px">
     <span class="roll chip st" data-roll="1d20${/^[+-]/.test(a.b||'')?a.b:'+'+(Number(a.b)||0)}" data-label="${esc(a.n||'Ataque')}">d20</span>${a.d?`<span class="roll chip st" data-roll="${esc(String(a.d).replace(/\s/g,''))}" data-label="Daño · ${esc(a.n||'')}">Daño</span>`:''}<button class="btn ghost icon sm" data-atkdel="${i}" aria-label="Quitar">${I.x}</button></div>`).join('')||'<p class="muted" style="margin:0;font-size:.9rem">Agregá tus armas y ataques para tirarlos con un toque.</p>'}</div>
   </section>
   <section class="panel"><div class="phead"><h3 class="h3">Conjuros</h3><select class="sel" data-f="spAb" style="width:auto" aria-label="Característica de lanzamiento"><option value="">${x.spAb?'Automática':'Sin conjuros'}</option>${ABS.slice(3).map(a=>`<option value="${a[2]}" ${c.spAb===a[2]?'selected':''}>${a[2]}</option>`).join('')}</select></div>
    <div class="row mono" style="font-size:.9rem;margin-bottom:10px"><span>CD <b data-d="spdc">${x.spDC??'—'}</b></span><span>Ataque <b class="roll" data-roll="1d20+${x.spAtk||0}" data-label="Ataque de conjuro" data-d="spatk">${x.spAtk!=null?fm(x.spAtk):'—'}</b></span></div>
    <div class="slots">${[1,2,3,4,5,6,7,8,9].map(slotRow).join('')}</div>
    <label class="f" style="margin-top:10px"><span>Conjuros conocidos o preparados (uno por línea)</span><textarea class="inp" data-f="spells" rows="4">${esc(c.spells||'')}</textarea></label>
    <div id="spChips">${spellChips()}</div>
   </section>
   <section class="panel"><div class="phead"><h3 class="h3">Estados</h3><label class="row" style="gap:6px;font-size:.86rem">Agotamiento <input class="inp mono" data-f="exh" type="number" min="0" max="6" value="${esc(c.exh||0)}" style="width:62px"></label></div>
    <div class="row" style="gap:6px">${CONDITIONS.map(k=>`<span class="chip ${(c.conds||[]).includes(k[0])?'on':''}" data-cond="${esc(k[0])}" title="${esc(k[1])}">${k[0]}</span>`).join('')}</div>
   </section>
   <section class="panel"><div class="phead"><h3 class="h3">Equipo</h3></div>
    <div class="coins">${COINS.map(([k,t])=>`<label><small>${t}</small><input class="inp mono" data-coin="${k}" type="number" min="0" value="${esc((c.coins||{})[k]||'')}" placeholder="0"></label>`).join('')}</div>
    <textarea class="inp" data-f="gear" rows="5" placeholder="Armas, armadura, objetos mágicos, provisiones…" style="margin-top:10px">${esc(c.gear||'')}</textarea>
   </section>
  </div>
 </div>
 <div class="grid2 sh-texts">
  <section class="panel"><h3 class="h3">Rasgos de clase y especie</h3><textarea class="inp" data-f="traits" rows="6">${esc(c.traits||'')}</textarea></section>
  <section class="panel"><h3 class="h3">Dotes, idiomas y trasfondo</h3><div class="grid2" style="margin-bottom:8px">${inp('bg',c.bg,'placeholder="Trasfondo"')}${inp('align',c.align,'placeholder="Alineamiento"')}</div>${inp('langs',c.langs,'placeholder="Idiomas"')}<textarea class="inp" data-f="feats" rows="3" placeholder="Dotes" style="margin-top:8px">${esc(c.feats||'')}</textarea></section>
  <section class="panel"><h3 class="h3">Historia y personalidad</h3><textarea class="inp" data-f="story" rows="6">${esc(c.story||'')}</textarea></section>
  <section class="panel"><h3 class="h3">Objetivos y notas</h3><textarea class="inp" data-f="hooks" rows="6">${esc(c.hooks||'')}</textarea></section>
 </div>
 </fieldset></div>`;
 /* guardar */
 const saved=()=>{ const s=$('#shSaved'); if(s){ s.textContent=Auth.on?'Guardando…':'Guardado'; clearTimeout(saved.t); saved.t=setTimeout(()=>{ if(s.isConnected) s.textContent=Auth.on?'Guardado en tu cuenta':'Guardado'; },1400); } };
 const put=()=>{ Store.put('characters',c); saved(); };
 const derive=()=>{ const y=charCalc(c), set=(k,t,r)=>{ const el=$(`[data-d="${k}"]`,v); if(!el) return; el.textContent=t; if(r!=null) el.dataset.roll='1d20'+(r>=0?'+':'')+r; };
  set('init',fm(y.init),y.init); set('pb','+'+y.pb); set('pp',y.pp); set('spdc',y.spDC??'—'); set('spatk',y.spAtk!=null?fm(y.spAtk):'—',y.spAtk||0);
  for(const [k] of ABS){ set('m_'+k,fm(y.m[k]),y.m[k]); const el=$(`[data-d="sv_${k}"]`,v); if(el){ el.textContent='Salv. '+fm(y.sv[k]); el.dataset.roll='1d20'+(y.sv[k]>=0?'+':'')+y.sv[k]; } }
  for(const [k] of SKILLS) set('sk_'+k,fm(y.sk[k]),y.sk[k]);
  const pct=c.max?clamp((c.hp??c.max)/c.max*100,0,100):100, b=$('[data-d="hpbar"]',v); if(b){ b.style.width=pct+'%'; b.style.background=pct<30?'var(--bad)':pct<60?'var(--warn)':'var(--ok)'; }
  $('.sh-av',v).textContent=(c.name||'?')[0]; };
 if(!ed) return;
 const root=$('.sheet',v);
 root.addEventListener('input',e=>{ const t=e.target;
  if(t.dataset.f){ const f=t.dataset.f; c[f]=t.type==='number'?(t.value===''?'':Number(t.value)):t.value; if(f==='spells'){ debounce('spchips',()=>{ const sc=$('#spChips'); if(sc) sc.innerHTML=spellChips(); },500); } }
  else if(t.dataset.save){ c.saves=Object.assign({},c.saves,{[t.dataset.save]:t.checked}); }
  else if(t.dataset.atk){ const [i,k]=t.dataset.atk.split(':'); c.attacks=c.attacks.map((a,j)=>j==+i?Object.assign({},a,{[k]:t.value}):a); }
  else if(t.dataset.coin){ c.coins=Object.assign({},c.coins,{[t.dataset.coin]:t.value===''?'':Number(t.value)}); }
  else if(t.dataset.slot){ const l=t.dataset.slot, m=clamp(Number(t.value)||0,0,9); c.slots=Object.assign({},c.slots,{[l]:{m,u:Math.min(((c.slots||{})[l]||{}).u||0,m)}}); const row=t.parentNode.querySelector('.pips'); row.innerHTML=Array.from({length:m},(_,i)=>`<button class="pip ${i<c.slots[l].u?'used':''}" data-pip="${l}:${i}" aria-label="Usar espacio"></button>`).join(''); }
  else return;
  derive(); put(); });
 root.addEventListener('change',e=>{ if(e.target.dataset.f==='cls'){ derive(); } });
 root.addEventListener('click',e=>{ const t=e.target.closest('button,[data-cond]'); if(!t) return;
  if(t.dataset.sk){ const k=t.dataset.sk, p=(((c.sk||{})[k]||0)+1)%3; c.sk=Object.assign({},c.sk,{[k]:p}); t.className='skp p'+p; t.textContent=['○','●','◉'][p]; derive(); put(); }
  else if(t.dataset.pip){ const [l,i]=t.dataset.pip.split(':'), s=Object.assign({m:0,u:0},(c.slots||{})[l]); s.u=(+i<s.u)?+i:+i+1; c.slots=Object.assign({},c.slots,{[l]:s}); $$(`[data-pip^="${l}:"]`,v).forEach((p,j)=>p.classList.toggle('used',j<s.u)); put(); }
  else if(t.dataset.ds){ const [k,i]=t.dataset.ds.split(':'), d=Object.assign({s:0,f:0},c.ds); d[k]=(d[k]>+i)?+i:+i+1; c.ds=d; $$(`[data-ds^="${k}:"]`,v).forEach((p,j)=>p.classList.toggle('on',j<d[k])); put(); if(d.s===3) toast(`${c.name||'El personaje'} se estabiliza.`); if(d.f===3) toast(`${c.name||'El personaje'} ha muerto.`,'bad'); }
  else if(t.dataset.cond){ const n=t.dataset.cond, l=c.conds||[]; c.conds=l.includes(n)?l.filter(z=>z!==n):[...l,n]; t.classList.toggle('on'); put(); }
  else if(t.dataset.hp){ const n=Number($('#hpAmt').value)||0; if(!n){ $('#hpAmt').focus(); return; } const a=t.dataset.hp; let hp=Number(c.hp??c.max)||0, tmp=Number(c.tmp)||0;
   if(a==='dmg'){ let d=n; if(tmp){ const u=Math.min(tmp,d); tmp-=u; d-=u; } hp=Math.max(0,hp-d); }
   else if(a==='heal'){ hp=Math.min(Number(c.max)||hp+n,hp+n); if(hp>0) c.ds={s:0,f:0}; } else tmp=Math.max(tmp,n);
   c.hp=hp; c.tmp=tmp; $('[data-f="hp"]',v).value=hp; $('[data-f="tmp"]',v).value=tmp||''; $('#hpAmt').value=''; derive(); put(); syncCombatHP(c); }
  else if(t.id==='shInsp'){ c.insp=!c.insp; t.classList.toggle('on',c.insp); t.setAttribute('aria-pressed',c.insp); put(); }
  else if(t.id==='atkAdd'){ c.attacks=[...(c.attacks||[]),{n:'',b:'',d:''}]; put(); render(true); setTimeout(()=>{ const l=$$('[data-atk$=":n"]',v).pop(); l&&l.focus(); },30); }
  else if(t.dataset.atkdel){ c.attacks=c.attacks.filter((_,j)=>j!=+t.dataset.atkdel); put(); render(true); }
  else if(t.id==='shMore') sheetMenu(c,t);
 });
 $('#shCombat')?.addEventListener('click',()=>{ const cs=CS(); if(cs.list.find(k=>k.ref===c.id)){ toast('Ya está en el combate.'); return; } cs.list.push({id:uid(),name:c.name||'PJ',kind:'pj',ref:c.id,init:null,dex:mod(c.dex),ac:Number(c.ac)||10,hp:c.hp??c.max??10,max:c.max||10,tmp:c.tmp||0,conds:[],conc:false,ds:{s:0,f:0},level:c.level||1}); clog(`Se une ${c.name}`); saveCombat(); toast(`${c.name} entra al combate.`); });
}
function syncCombatHP(c){ const cs=Store.docs.combat; if(!cs||!cs.list) return; const x=cs.list.find(k=>k.ref===c.id); if(x&&(x.hp!==c.hp||x.tmp!==c.tmp)){ x.hp=c.hp; x.tmp=c.tmp||0; saveCombat(); } }
function sheetMenu(c,btn){
 const ex=$('.pop-menu'); if(ex){ ex.remove(); return; }
 const isOwner=!Auth.on||!c.owner||c.owner===Auth.user.id;
 const camps=Auth.on?Auth.camps.filter(k=>isOwner||k.id===c.camp):[];
 const m=document.createElement('div'); m.className='pop-menu';
 m.innerHTML=`<div class="eyebrow" style="padding:6px 10px">Color</div><div class="row" style="padding:0 10px 8px;gap:6px">${PC_COLORS.map(col=>`<button class="colb" data-col="${col}" style="background:${col}" aria-label="Color"></button>`).join('')}</div>
  ${Auth.on&&isOwner?`<div class="eyebrow" style="padding:6px 10px">Campaña</div><button data-camp="">${!c.camp?I.check:'<i class="sp"></i>'} Sin campaña</button>${camps.map(k=>`<button data-camp="${k.id}">${c.camp===k.id?I.check:'<i class="sp"></i>'} ${esc(k.name)} <small class="muted">${k.role==='dm'?'DM':'jugador'}</small></button>`).join('')}<hr>`:''}
  <button data-act="dup">${I.copy} Duplicar</button>${isOwner?`<button data-act="del" class="dg">${I.trash} Eliminar ficha</button>`:Camp.dmUnlinkable(c)?`<button data-act="out" class="dg">${I.x} Sacar de la campaña</button>`:''}`;
 btn.parentNode.style.position='relative'; btn.parentNode.append(m);
 m.onclick=e=>{ const b=e.target.closest('button'); if(!b) return;
  if(b.dataset.col){ c.color=b.dataset.col; Store.put('characters',c); m.remove(); render(true); return; }
  if(b.dataset.camp!==undefined){ const nc=b.dataset.camp||null; const k=nc&&Auth.camp(nc); c.camp=nc; if(k) c.party=k.role==='dm'; else c.party=!Camp.isMine(c)&&c.party; Store.put('characters',c); m.remove(); toast(nc?`Ficha movida a ${k.name}.`:'La ficha ya no está en ninguna campaña.'); render(true); return; }
  if(b.dataset.act==='dup'){ const d=clone(c); for(const k of Object.keys(d)) if(k[0]==='_'||k==='owner'||k==='ownerName') delete d[k]; d.id=uid(); d.name=(c.name||'')+' (copia)'; Store.put('characters',d); m.remove(); go(charRoute(d.id)); return; }
  if(b.dataset.act==='out'){ m.remove(); dmUnlinkAsk(c,()=>go('personajes')); return; }
  if(b.dataset.act==='del'){ m.remove(); if(!isOwner) return; confirmBox(`¿Eliminar la ficha de ${c.name||'este personaje'}? No se puede deshacer.`,()=>{ Store.del('characters',c.id); go(Camp.isMine(c)?'jugador':'personajes'); }); } };
 setTimeout(()=>document.addEventListener('click',function off(ev){ if(!m.contains(ev.target)&&ev.target!==btn){ m.remove(); document.removeEventListener('click',off); } }),0);
}
function quickChar(opts={}){
 const camps=Auth.on?(opts.player?Auth.playerCamps():Auth.dmCamps()):[];
 const md=modal({title:opts.player?'Nuevo personaje':'Nuevo personaje del grupo',body:`
  ${fld('Nombre','name','')}<div class="grid2">${fld('Especie','species','','text','list="dl-sp2"')}${sel('Clase','cls','',[['','—'],...CLASSES.map(c=>c.name),'Otra'])}</div>
  <div class="grid2">${fld('Nivel','level',1,'number','min="1" max="20"')}${opts.player?'':fld('Jugador (opcional)','player','')}</div>
  ${camps.length?sel('Campaña','camp',opts.camp??(opts.player?camps[0].id:Camp.active),[['','Sin campaña'],...camps.map(c=>[c.id,c.name])]):''}
  <datalist id="dl-sp2">${allSpecies().filter(s=>s.full!==false).map(s=>`<option value="${esc(s.name)}">`).join('')}</datalist>
  <p class="muted" style="margin:0;font-size:.86rem">Después completás el resto de la ficha: características, habilidades, ataques y conjuros.</p>`,
  foot:`<button class="btn" data-c>Cancelar</button><button class="btn pri" data-s>${I.plus} Crear y abrir ficha</button>`});
 $('[data-c]',md.el).onclick=md.close;
 const ok=()=>{ const f=vals(md.el); const c=newChar({name:f.name.trim()||'Sin nombre',species:f.species,cls:f.cls,level:Number(f.level)||1,player:f.player||''});
  const cl=CLASSES.find(k=>k.name===c.cls); if(cl){ c.max=c.hp=cl.hd+Math.max(0,(c.level-1))*(cl.hd/2+1); const sv=(cl.saves||'').split(',').map(s=>s.trim()); for(const [k,,n] of ABS) if(sv.includes(n)) c.saves[k]=true; }
  if(opts.player) c.party=false; if(f.camp!==undefined) c.camp=f.camp||null;
  if(Auth.on){ c.owner=Auth.user.id; if(c.camp){ const k=Auth.camp(c.camp); c.party=k&&k.role==='dm'; } }
  Store.put('characters',c); md.close(); toast('Personaje creado. Completá su ficha.'); go(charRoute(c.id)); };
 $('[data-s]',md.el).onclick=ok; md.el.addEventListener('keydown',e=>{ if(e.key==='Enter'&&e.target.tagName==='INPUT') ok(); });
}
editPC=function(p){ if(!p){ quickChar(); return; } go(charRoute(p.id)); };

/* ----- Personajes (vista del DM) ----- */
function campPicker(){
 if(!Auth.on||!Auth.dmCamps().length) return '';
 const act=Camp.active, loose=Store.listAll('characters').filter(c=>!c.camp&&(c.owner||Auth.user.id)===Auth.user.id&&c.party!==false).length;
 return `<label class="camp-pick">${I.flag}<select class="sel" id="campSel" aria-label="Campaña activa">${Auth.dmCamps().map(c=>`<option value="${c.id}" ${c.id===act?'selected':''}>${esc(c.name)}</option>`).join('')}<option value="" ${!act?'selected':''}>Sin campaña${loose?` (${loose})`:''}</option></select></label>${act&&Camp.groups(act).length?`<label class="camp-pick">${I.users}<select class="sel" id="grpSel" aria-label="Grupo"><option value="">Todos los grupos</option>${Camp.groups(act).map(g=>`<option value="${g.id}" ${g.id===Camp.group?'selected':''}>${esc(g.name)}</option>`).join('')}</select></label>`:''}`;
}
function bindCampPicker(v){ $('#grpSel',v)?.addEventListener('change',e=>{ Camp.group=e.target.value; toast(e.target.value?`Mostrando ${Camp.groupName(Camp.active,e.target.value)}.`:'Mostrando todos los grupos.'); render(true); counts(); }); $('#campSel',v)?.addEventListener('change',e=>{ Camp.active=e.target.value; toast(e.target.value?`Campaña activa: ${campName(e.target.value)}.`:'Mostrando personajes sin campaña.'); render(true); counts(); }); }
vPersonajes=function(v){
 viewDeps=['characters'];
 const l=Store.list('characters').sort((a,b)=>(a.name||'').localeCompare(b.name||''));
 const camp=Auth.on&&Camp.active?Auth.camp(Camp.active):null;
 v.innerHTML=`<div class="wrap"><div class="toolbar" style="margin:0"><div><span class="eyebrow">${camp?esc(camp.name)+(Camp.group?' · '+esc(Camp.groupName(camp.id,Camp.group)):''):'Grupo'}</span><h2 class="h2">${l.length} aventurero${l.length===1?'':'s'}</h2></div><div style="flex:1"></div>${campPicker()}${camp&&l.some(c=>(Number(c.level)||1)<20)?`<button class="btn" id="pclvl">${I.level} Subir de nivel a todos</button>`:''}<button class="btn" id="pccomb">${I.swords} Llevar al combate</button><button class="btn pri" id="pcnew">${I.plus} Nuevo personaje</button></div>
 ${camp?`<div class="invite"><span>${I.link}</span><div><b>Invitá a tus jugadores</b><div class="muted" style="font-size:.86rem">Con el código <b class="mono code">${esc(camp.code||'')}</b> se unen a <i>${esc(camp.name)}</i>, crean o toman su ficha y la ves acá en vivo.</div></div><button class="btn sm" id="cpLink">${I.copy} Copiar enlace</button><button class="btn sm ghost" data-go="campana">Administrar</button></div>`
  :!Auth.on?`<div class="invite"><span>${I.users}</span><div><b>Fichas en el celular de cada jugador</b><div class="muted" style="font-size:.9rem">Con cuenta: campaña, código y cada uno edita la suya.</div></div><button class="btn sm pri" data-auth="register">Crear cuenta</button></div>`
  :!Auth.dmCamps().length?`<div class="invite"><span>${I.users}</span><div><b>Compartí las fichas con tus jugadores</b><div class="muted" style="font-size:.86rem">Creá una campaña y pasales el código para que se unan desde su cuenta.</div></div><button class="btn sm pri" data-go="campana">Crear campaña</button></div>`:''}
 ${l.length?`<div class="cards">${l.map((c,i)=>{ const pct=c.max?clamp((c.hp??c.max)/c.max*100,0,100):100; const who=ownerLabel(c); const claim=Auth.on&&c.camp&&c.owner===Auth.user.id;
  return `<div class="card pcard" style="--i:${i}" data-id="${c.id}"><div class="row" style="flex-wrap:nowrap;align-items:flex-start"><div class="av" style="background:${esc(c.color||PC_COLORS[i%8])};width:52px;height:52px;font-size:1.5rem">${avIn(c)}</div>
   <div style="min-width:0;flex:1"><div class="h3">${esc(c.name||'Sin nombre')}</div><div class="muted" style="font-size:.85rem">${esc([c.species,c.cls&&(c.cls+(c.sub?' · '+c.sub:'')),'Nivel '+(c.level||1)].filter(Boolean).join(' · '))}</div>
   <div class="who">${Auth.on&&c.owner&&c.owner!==Auth.user.id?`<span class="tag live">${esc(c.ownerName||'Jugador')}</span>`:claim?'<span class="tag ix">Sin jugador</span>':who?`<span class="muted">Jugador: ${esc(who)}</span>`:''}</div></div></div>
   <div class="hpbar" style="height:8px;margin-top:12px"><i style="width:${pct}%;background:${pct<30?'var(--bad)':pct<60?'var(--warn)':'var(--ok)'}"></i></div>
   <div class="row mono" style="justify-content:space-between;margin-top:10px;font-size:.88rem"><span>PG <b>${c.hp??c.max??'—'}</b>/${c.max||'—'}</span><span>CA <b>${c.ac||'—'}</b></span><span>Ini <b>${fm(mod(c.dex))}</b></span><span>PP <b>${charCalc(c).pp}</b></span></div>
   ${(c.conds||[]).length?`<div class="row" style="gap:4px;margin-top:8px">${c.conds.map(k=>`<span class="tag">${esc(k)}</span>`).join('')}</div>`:''}</div>`; }).join('')}</div>`
 :`<div class="empty"><div class="h3">Sin personajes.</div>${camp?'Aparecen cuando los jugadores se unan con el código.':''}<div style="margin-top:12px"><button class="btn pri" id="pcnew2">${I.plus} Nuevo personaje</button></div></div>`}</div>`;
 v.onclick=e=>{ const cd=e.target.closest('.card[data-id]'); if(cd) charMenu(Store.data.characters[cd.dataset.id],cd,e); };
 $('#pcnew',v).onclick=()=>quickChar(); $('#pcnew2',v)?.addEventListener('click',()=>quickChar());
 $('#pccomb',v).onclick=()=>{ const n=addPCsToCombat(); toast(n?`${n} personajes añadidos al combate.`:'Ya están en el combate.'); };
 $('#pclvl',v)?.addEventListener('click',()=>levelUpAsk(l,`Subir de nivel · ${camp.name}`));
 $('#cpLink',v)?.addEventListener('click',()=>copyInvite(camp));
 bindCampPicker(v);
};
const inviteURL=c=>location.origin+location.pathname+'#unirse/'+c.code;
async function copyInvite(c){ const t=`Unite a mi campaña "${c.name}" en OperatorlZ: ${inviteURL(c)} (código ${c.code})`;
 try{ await navigator.clipboard.writeText(t); toast('Enlace de invitación copiado.'); }catch(e){ modal({title:'Invitación',body:`<p class="muted" style="margin-top:0">Copiá este texto y mandáselo a tus jugadores:</p><textarea class="inp" rows="3" readonly>${esc(t)}</textarea>`}); } }

/* ----- Campañas (DM) ----- */
function needAccount(v,title,text){
 v.innerHTML=`<div class="wrap"><div class="panel hero-acc"><span class="eyebrow">Cuenta</span><h2 class="h1">${title}</h2><p class="muted" style="max-width:60ch">${text}</p>
  <div class="row"><button class="btn pri" data-auth="register">${I.user} Crear cuenta</button><button class="btn" data-auth="login">Ya tengo cuenta</button></div></div></div>`;
}
function vCampana(v){
 viewDeps=['characters','citems'];
 if(!Auth.on){ needAccount(v,'Campañas compartidas','Con una cuenta armás una campaña, compartís un código y tus jugadores entran desde su celular o compu. Cada uno edita su ficha y vos la ves al instante, también en combate.'); return; }
 const dm=Auth.dmCamps(), act=Camp.active, all=Store.listAll('characters');
 const loose=all.filter(c=>!c.camp&&(c.owner||Auth.user.id)===Auth.user.id&&c.party!==false);
 v.innerHTML=`<div class="wrap"><div class="toolbar" style="margin:0"><div><span class="eyebrow">Sos el DM</span><h2 class="h2">Tus campañas</h2></div><div style="flex:1"></div><button class="btn pri" id="cNew">${I.plus} Nueva campaña</button></div>
 ${dm.length?dm.map(c=>{ const chars=all.filter(x=>x.camp===c.id); const players=c.members.filter(m=>m.role!=='dm'), gs=c.groups||[];
  return `<section class="panel camp ${c.id===act?'on':''}" data-camp="${c.id}">
   <div class="phead"><div><h3 class="h2">${esc(c.name)}</h3><div class="muted" style="font-size:.86rem">${players.length} jugador${players.length===1?'':'es'} · ${chars.length} ficha${chars.length===1?'':'s'}</div></div>
    <div class="row">${c.id===act?`<span class="tag live">Activa</span>`:`<button class="btn sm" data-cact="use">Usar en la mesa</button>`}<button class="btn sm ghost" data-cact="rename">${I.edit} Renombrar</button><button class="btn sm ghost danger" data-cact="delete">${I.trash}</button></div></div>
   <div class="codebox"><div><small class="muted">Código de invitación</small><b class="mono code big">${esc(c.code)}</b></div><button class="btn" data-cact="link">${I.copy} Copiar enlace</button><button class="btn ghost sm" data-cact="code" title="Genera un código nuevo; el anterior deja de funcionar">Cambiar código</button></div>
   <div class="grp-sec"><div class="phead" style="margin:14px 0 8px"><div><div class="eyebrow">Grupos</div><div class="muted" style="font-size:.84rem">${gs.length?'Cada jugador ve solo a los de su grupo. Elegí el grupo de cada uno en la lista de jugadores.':'¿Varias mesas en esta campaña? Armá grupos: cada jugador ve solo a los de su grupo.'}</div></div><button class="btn sm" data-cact="gadd">${I.plus} Nuevo grupo</button></div>
    ${gs.length?`<div class="grp-list">${gs.map(g=>{ const n=players.filter(m=>m.group===g.id).length, nc=chars.filter(x=>Camp.charGroup(x)===g.id).length; return `<div class="grp" data-g="${g.id}"><span class="grp-n"><b>${esc(g.name)}</b><small class="muted">${n} jugador${n===1?'':'es'} · ${nc} ficha${nc===1?'':'s'}</small></span><button class="btn ghost icon sm" data-gact="lvl" title="Subir de nivel a este grupo" aria-label="Subir de nivel a ${esc(g.name)}">${I.level}</button><button class="btn ghost icon sm" data-gact="ren" aria-label="Renombrar ${esc(g.name)}">${I.edit}</button><button class="btn ghost icon sm danger" data-gact="del" aria-label="Borrar ${esc(g.name)}">${I.trash}</button></div>`; }).join('')}${players.some(m=>!m.group)?`<div class="grp none"><span class="grp-n"><b>Sin grupo</b><small class="muted">${players.filter(m=>!m.group).length} jugador${players.filter(m=>!m.group).length===1?'':'es'} · se ven entre ellos</small></span></div>`:''}</div>`:''}</div>
   <div class="grid2" style="margin-top:14px">
    <div><div class="eyebrow" style="margin-bottom:8px">Jugadores</div>${players.length?players.map(m=>`<div class="mem"><span class="av sm" style="background:var(--panel2);color:var(--ink)">${esc((m.name||'?')[0])}</span><span>${esc(m.name)} <small class="muted">@${esc(m.uname)}</small></span>${gs.length?`<select class="sel sm mem-grp" data-asg="${m.id}" aria-label="Grupo de ${esc(m.name)}"><option value="">Sin grupo</option>${gs.map(g=>`<option value="${g.id}" ${m.group===g.id?'selected':''}>${esc(g.name)}</option>`).join('')}</select>`:''}<button class="btn ghost sm" data-kick="${m.id}" aria-label="Quitar de la campaña">${I.x}</button></div>`).join(''):'<p class="muted" style="margin:0;font-size:.9rem">Nadie se unió todavía. Pasales el código.</p>'}</div>
    <div><div class="eyebrow" style="margin-bottom:8px">Fichas</div>${chars.length?chars.map(x=>`<div class="mem link" data-open="${x.id}"><span class="av sm" style="background:${esc(x.color||'#d6a44c')}">${avIn(x)}</span><span>${esc(x.name||'Sin nombre')} <small class="muted">${x.owner===Auth.user.id?'sin jugador · la puede tomar un jugador':esc(x.ownerName||'')}${gs.length?' · '+esc(Camp.groupName(c.id,Camp.charGroup(x))||(x.owner===Auth.user.id?'todos los grupos':'sin grupo')):''}</small></span></div>`).join(''):'<p class="muted" style="margin:0;font-size:.9rem">Sin fichas todavía.</p>'}
     ${chars.some(x=>(Number(x.level)||1)<20)?`<button class="btn sm" data-cact="lvl" style="margin-top:8px">${I.level} Subir de nivel a todos</button> `:''}${loose.length?`<button class="btn sm" data-cact="move" style="margin-top:8px">${I.users} Mover ${loose.length} personaje${loose.length===1?'':'s'} sin campaña acá</button>`:''}</div></div>
   <div class="ci-sec"><div class="phead" style="margin:16px 0 8px"><div><div class="eyebrow">Material de la campaña</div><div class="muted" style="font-size:.84rem">PNJ, mapas, PDF, archivos, enlaces y notas. Vos elegís qué ven los jugadores.</div></div><button class="btn sm pri" data-cact="add">${I.plus} Agregar</button></div>${campItemsHTML(c.id,true)}</div>
  </section>`; }).join(''):`<div class="empty"><div class="h3">Sin campañas.</div>Creá una e invitá con un código.<div style="margin-top:12px"><button class="btn pri" id="cNew2">${I.plus} Crear mi primera campaña</button></div></div>`}
 ${Auth.playerCamps().length?`<div class="panel"><div class="phead"><h3 class="h3">Campañas donde jugás</h3><button class="btn sm" data-go="jugador">Ir a mis personajes</button></div><div class="row">${Auth.playerCamps().map(c=>`<span class="chip st">${esc(c.name)} · DM ${esc(c.dm?c.dm.name:'')}</span>`).join('')}</div></div>`:''}
 </div>`;
 const create=()=>{ const md=modal({title:'Nueva campaña',body:`${fld('Nombre de la campaña','name','')}${loose.length?`<label class="chip" style="cursor:pointer"><input type="checkbox" name="move" checked> Mover los ${loose.length} personajes actuales a esta campaña</label>`:''}`,foot:`<button class="btn" data-c>Cancelar</button><button class="btn pri" data-s>Crear</button>`});
  $('[data-c]',md.el).onclick=md.close;
  $('[data-s]',md.el).onclick=async()=>{ const f=vals(md.el); try{ const r=await campOp('create',{name:f.name}); Camp.active=r.id; if(f.move) moveLoose(r.id); md.close(); toast('Campaña creada. Compartí el código con tus jugadores.'); render(true); }catch(e){ toast(e.message,'bad'); } }; };
 $$('[data-camp]',v).forEach(sec=>bindCampItems(sec,sec.dataset.camp,true));
 v.onchange=async e=>{ const s=e.target.closest('[data-asg]'); if(!s) return; const sec=s.closest('[data-camp]'), c=Auth.camp(sec.dataset.camp), m=c&&c.members.find(x=>x.id===s.dataset.asg); if(!m) return; s.disabled=true;
  try{ await campOp('assign',{id:c.id,uid:m.id,gid:s.value}); toast(s.value?`${m.name} ahora está en ${Camp.groupName(c.id,s.value)}.`:`${m.name} quedó sin grupo.`); render(true); }catch(er){ toast(er.message,'bad'); s.disabled=false; } };
 $('#cNew',v).onclick=create; $('#cNew2',v)?.addEventListener('click',create);
 v.onclick=async e=>{ const sec=e.target.closest('[data-camp]'); if(!sec) return; const c=Auth.camp(sec.dataset.camp); if(!c) return;
  const o=e.target.closest('[data-open]'); if(o){ charMenu(Store.data.characters[o.dataset.open],o,e); return; }
  const ga=e.target.closest('[data-gact]'); if(ga){ const g=(c.groups||[]).find(x=>x.id===ga.closest('[data-g]').dataset.g); if(!g) return; const act=ga.dataset.gact;
   if(act==='lvl') levelUpAsk(all.filter(x=>x.camp===c.id&&Camp.charGroup(x)===g.id),`Subir de nivel · ${g.name}`);
   else if(act==='ren'){ const md=modal({title:'Renombrar grupo',body:fld('Nombre','name',g.name),foot:'<button class="btn pri" data-s>Guardar</button>'}); $('[data-s]',md.el).onclick=async()=>{ try{ await campOp('group',{id:c.id,act:'rename',gid:g.id,name:vals(md.el).name}); md.close(); render(true); }catch(er){ toast(er.message,'bad'); } }; }
   else if(act==='del') confirmBox(`¿Borrar el grupo ${g.name}? Sus jugadores quedan sin grupo (se ven con los demás que no tienen grupo). Las fichas no se borran.`,async()=>{ try{ await campOp('group',{id:c.id,act:'del',gid:g.id}); if(Camp.active===c.id&&Camp.group===g.id) Camp.group=''; toast('Grupo borrado.'); render(true); }catch(er){ toast(er.message,'bad'); } },'Borrar');
   return; }
  const k=e.target.closest('[data-kick]'); if(k){ const m=c.members.find(x=>x.id===k.dataset.kick); confirmBox(`¿Quitar a ${m.name} de ${c.name}? Su ficha queda en su cuenta, fuera de la campaña.`,async()=>{ try{ await campOp('kick',{id:c.id,uid:m.id}); toast(`${m.name} ya no está en la campaña.`); render(true); }catch(er){ toast(er.message,'bad'); } },'Quitar'); return; }
  const b=e.target.closest('[data-cact]'); if(!b) return; const a=b.dataset.cact;
  try{
   if(a==='use'){ Camp.active=c.id; toast(`Campaña activa: ${c.name}.`); render(true); counts(); }
   else if(a==='link') copyInvite(c);
   else if(a==='code'){ await campOp('code',{id:c.id}); toast('Código nuevo listo. El anterior ya no sirve.'); render(true); }
   else if(a==='rename'){ const md=modal({title:'Renombrar campaña',body:fld('Nombre','name',c.name),foot:`<button class="btn pri" data-s>Guardar</button>`}); $('[data-s]',md.el).onclick=async()=>{ try{ await campOp('rename',{id:c.id,name:vals(md.el).name}); md.close(); render(true); }catch(er){ toast(er.message,'bad'); } }; }
   else if(a==='lvl') levelUpAsk(all.filter(x=>x.camp===c.id),`Subir de nivel · ${c.name}`);
   else if(a==='gadd'){ const md=modal({title:'Nuevo grupo',body:`${fld('Nombre del grupo','name','',`text`,'placeholder="Ej.: Mesa del martes"')}<p class="muted" style="margin:0;font-size:.86rem">Después elegí en qué grupo está cada jugador. Los jugadores solo ven las fichas de su grupo.</p>`,foot:`<button class="btn" data-c>Cancelar</button><button class="btn pri" data-s>Crear</button>`}); $('[data-c]',md.el).onclick=md.close;
    $('[data-s]',md.el).onclick=async()=>{ try{ await campOp('group',{id:c.id,act:'add',name:vals(md.el).name}); md.close(); toast('Grupo creado. Ahora elegí el grupo de cada jugador.'); render(true); }catch(er){ toast(er.message,'bad'); } }; }
   else if(a==='add') campAdd(c.id);
   else if(a==='move'){ moveLoose(c.id); toast('Personajes movidos a la campaña.'); render(true); }
   else if(a==='delete') confirmBox(`¿Borrar la campaña ${c.name}? Las fichas no se borran: quedan en la cuenta de cada uno.`,async()=>{ try{ await campOp('delete',{id:c.id}); if(Camp.active===c.id) Camp.active=''; toast('Campaña borrada.'); render(true); }catch(er){ toast(er.message,'bad'); } },'Borrar');
  }catch(er){ toast(er.message,'bad'); } };
}
function moveLoose(cid){ for(const c of Store.listAll('characters')) if(!c.camp&&(c.owner||Auth.user.id)===Auth.user.id&&c.party!==false){ c.camp=cid; c.party=true; Store.put('characters',c); } }

/* ----- Jugadores ----- */
function vJugador(v){
 viewDeps=['characters','citems'];
 if(!Auth.on){ needAccount(v,'Tu personaje, en cualquier dispositivo','Creá una cuenta, uníte a la campaña de tu DM con su código y llevá tu hoja de personaje: PG, tiradas con un toque, conjuros, equipo e historia. Tu DM la ve al instante.'); return; }
 const all=Store.listAll('characters'), mine=all.filter(c=>Camp.isMine(c)).sort((a,b)=>(a.name||'').localeCompare(b.name||''));
 const pc=Auth.playerCamps();
 v.innerHTML=`<div class="wrap"><div class="toolbar" style="margin:0"><div><span class="eyebrow">Jugador</span><h2 class="h2">Mis personajes</h2></div><div style="flex:1"></div><button class="btn pri" id="jNew">${I.plus} Nuevo personaje</button></div>
 <div class="panel joinbox"><div><b>¿Tu DM te pasó un código?</b><div class="muted" style="font-size:.86rem">Uníte a su campaña para que vea tu ficha.</div></div><form class="row" id="joinF" style="flex-wrap:nowrap"><input class="inp mono" id="joinC" placeholder="ABC123" maxlength="12" autocomplete="off" aria-label="Código de campaña" style="text-transform:uppercase;width:130px"><button class="btn pri">Unirme</button></form></div>
 ${mine.length?`<div class="cards">${mine.map((c,i)=>{ const pct=c.max?clamp((c.hp??c.max)/c.max*100,0,100):100; return `<div class="card pcard" data-id="${c.id}"><div class="row" style="flex-wrap:nowrap;align-items:flex-start"><div class="av" style="background:${esc(c.color||PC_COLORS[i%8])};width:52px;height:52px;font-size:1.5rem">${avIn(c)}</div><div style="min-width:0;flex:1"><div class="h3">${esc(c.name||'Sin nombre')}</div><div class="muted" style="font-size:.85rem">${esc([c.species,c.cls,'Nivel '+(c.level||1)].filter(Boolean).join(' · '))}</div><div class="who">${c.camp?`<span class="tag live">${esc(campName(c.camp)||'Campaña')}</span>`:'<span class="tag">Sin campaña</span>'}</div></div></div>
  <div class="hpbar" style="height:8px;margin-top:12px"><i style="width:${pct}%;background:${pct<30?'var(--bad)':pct<60?'var(--warn)':'var(--ok)'}"></i></div><div class="row mono" style="justify-content:space-between;margin-top:10px;font-size:.88rem"><span>PG <b>${c.hp??c.max??'—'}</b>/${c.max||'—'}</span><span>CA <b>${c.ac||'—'}</b></span><span>PP <b>${charCalc(c).pp}</b></span></div></div>`; }).join('')}</div>`
  :`<div class="empty"><div class="h3">Sin personajes.</div>Creá tu ficha${pc.length?' o tomá una que tu DM ya preparó':''}.<div style="margin-top:12px"><button class="btn pri" id="jNew2">${I.plus} Crear mi personaje</button></div></div>`}
 ${pc.map(c=>{ const party=all.filter(x=>x.camp===c.id); const free=party.filter(x=>c.dm&&x.owner===c.dm.id);
  return `<section class="panel" data-pcamp="${c.id}"><div class="phead"><div><span class="eyebrow">Campaña</span><h3 class="h2">${esc(c.name)}</h3><div class="muted" style="font-size:.86rem">DM: ${esc(c.dm?c.dm.name:'')}${c.group?` · Grupo <b>${esc(c.group.name)}</b>`:''} · ${c.members.length-1} jugador${c.members.length-1===1?'':'es'}${c.group?' en tu grupo':''}</div></div><button class="btn sm ghost danger" data-leave="${c.id}">Salir de la campaña</button></div>
   <div class="eyebrow" style="margin-bottom:8px">El grupo</div><div class="party">${party.filter(x=>!free.includes(x)).map(x=>`<div class="pc ${x.owner===Auth.user.id?'me':''}" ${x.owner===Auth.user.id?`data-open="${x.id}"`:''}><div class="av" style="background:${esc(x.color||'#d6a44c')}">${avIn(x)}</div><div style="min-width:0"><div style="font-weight:600">${esc(x.name||'')}</div><div class="muted" style="font-size:.8rem">${esc([x.species,x.cls,x.level?'Nv '+x.level:''].filter(Boolean).join(' · '))} · ${x.owner===Auth.user.id?'vos':esc(x.ownerName||'')}</div></div></div>`).join('')||'<p class="muted" style="margin:0">Todavía nadie tiene ficha en esta campaña.</p>'}</div>
   <div class="eyebrow" style="margin:14px 0 8px">Material de la campaña</div>${campItemsHTML(c.id,false)}
   ${free.length?`<div class="eyebrow" style="margin:14px 0 8px">Fichas que preparó tu DM</div><div class="row">${free.map(x=>`<button class="btn" data-claim="${x.id}">${I.user} Tomar a ${esc(x.name||'este personaje')}</button>`).join('')}</div>`:''}
  </section>`; }).join('')}
 </div>`;
 $$('[data-pcamp]',v).forEach(sec=>bindCampItems(sec,sec.dataset.pcamp,false));
 const nw=()=>quickChar({player:true}); $('#jNew',v).onclick=nw; $('#jNew2',v)?.addEventListener('click',nw);
 $('#joinF',v).onsubmit=async e=>{ e.preventDefault(); const code=$('#joinC').value.trim(); if(!code){ $('#joinC').focus(); return; } await joinCamp(code); };
 v.onclick=async e=>{ const cd=e.target.closest('.card[data-id]'); if(cd){ charMenu(Store.data.characters[cd.dataset.id],cd,e); return; } const op=e.target.closest('[data-open]'); if(op){ charMenu(Store.data.characters[op.dataset.open],op,e); return; }
  const cl=e.target.closest('[data-claim]'); if(cl){ try{ await api('/chars/claim',{body:{id:cl.dataset.claim}}); Sync.charFull=true; await Sync.pull(); toast('¡Listo! Esa ficha ahora es tuya.'); go(charRoute(cl.dataset.claim)); }catch(er){ toast(er.message,'bad'); } return; }
  const lv=e.target.closest('[data-leave]'); if(lv){ const c=Auth.camp(lv.dataset.leave); confirmBox(`¿Salir de ${c.name}? Tus fichas siguen en tu cuenta, fuera de la campaña.`,async()=>{ try{ await campOp('leave',{id:c.id}); toast('Saliste de la campaña.'); render(true); }catch(er){ toast(er.message,'bad'); } },'Salir'); } };
}
async function joinCamp(code){
 try{ const r=await campOp('join',{code}); const c=Auth.camp(r.id); lsSet('oz:pendingJoin',null);
  toast(`Te uniste a ${c?c.name:'la campaña'}.`); setMode('player');
  const mine=Store.listAll('characters').filter(x=>Camp.isMine(x)&&!x.camp);
  if(mine.length===1&&c){ const x=mine[0]; confirmBox(`¿Querés llevar a ${x.name} a ${c.name}?`,()=>{ x.camp=c.id; x.party=false; Store.put('characters',x); render(true); },'Llevarlo'); }
  go('jugador'); render(true);
 }catch(e){ toast(e.message,'bad'); }
}
function vUnirse(v){ const code=FICHA.arg||''; v.innerHTML=`<div class="wrap"><div class="panel hero-acc"><span class="eyebrow">Invitación</span><h2 class="h1">Unite a la campaña</h2><p class="muted">Código <b class="mono code">${esc(code)}</b></p><div class="row" id="ujRow"></div></div></div>`;
 if(Auth.on){ $('#ujRow',v).innerHTML=`<button class="btn pri" id="ujGo">Unirme ahora</button>`; $('#ujGo').onclick=()=>joinCamp(code); }
 else { lsSet('oz:pendingJoin',code); $('#ujRow',v).innerHTML=`<button class="btn pri" data-auth="register">Crear cuenta y unirme</button><button class="btn" data-auth="login">Ya tengo cuenta</button>`; }
}
Auth.on_(()=>{ const p=lsGet('oz:pendingJoin',null); if(p&&Auth.on){ lsSet('oz:pendingJoin',null); joinCamp(p); } });

/* ----- Ventanas de cuenta ----- */
function authModal(mode='login',note){
 const md=modal({title:'Tu cuenta',cls:'auth',body:`<div class="seg" role="tablist"><button data-m="login">Ingresar</button><button data-m="register">Crear cuenta</button><button data-m="recover">Olvidé la contraseña</button></div><div id="aBody"></div>`});
 const draw=m=>{ mode=m; $$('.seg [data-m]',md.el).forEach(b=>b.classList.toggle('on',b.dataset.m===m));
  $('#aBody',md.el).innerHTML=`${note?`<p class="note">${esc(note)}</p>`:''}<form id="aF" class="aform" autocomplete="on">
   ${fld('Usuario','user','','text','autocomplete="username" autocapitalize="none" spellcheck="false" required')}
   ${m==='register'?fld('Tu nombre (lo ven tu DM y tu grupo)','name','','text','autocomplete="nickname"'):''}
   ${m==='recover'?fld('Código de recuperación','code','','text','placeholder="XXXX-XXXX-XXXX" autocapitalize="characters"'):''}
   ${fld(m==='recover'?'Contraseña nueva':'Contraseña','pass','','password',`autocomplete="${m==='login'?'current-password':'new-password'}" minlength="6" required`)}
   <div class="aerr" id="aErr" role="alert"></div>
   <button class="btn pri wide" type="submit">${m==='login'?'Ingresar':m==='register'?'Crear cuenta':'Cambiar contraseña'}</button>
   <p class="muted" style="font-size:.84rem;margin:2px 0 0">${m==='register'?'Si ya usabas OperatorlZ en este navegador, tus personajes, PNJ, mapas y wiki importada se suben a tu cuenta.':m==='login'?'Tus datos se sincronizan entre todos tus dispositivos.':'Usá el código de recuperación que te dimos al crear la cuenta.'}</p></form>`;
  const f=$('#aF',md.el); setTimeout(()=>$('input',f).focus(),40);
  f.onsubmit=async e=>{ e.preventDefault(); const d=vals(f), btn=$('button[type=submit]',f); btn.disabled=true; $('#aErr',md.el).textContent='';
   try{ const r=await doLogin('/'+m,d); md.close();
    if(r.recovery) showRecovery(r.recovery,m==='register');
    else toast(`Hola, ${Auth.user.name}. Sincronizando tus datos…`);
    render(true); }
   catch(er){ $('#aErr',md.el).textContent=er.code==='offline'?'No hay conexión con el servidor. Probá de nuevo en un rato.':er.message; btn.disabled=false; } }; };
 $$('.seg [data-m]',md.el).forEach(b=>b.onclick=()=>draw(b.dataset.m)); draw(mode);
}
function showRecovery(code,isNew){
 const md=modal({title:isNew?'¡Cuenta creada!':'Código de recuperación nuevo',body:`<p style="margin-top:0">${isNew?'Guardá este código en un lugar seguro.':'Tu código anterior ya no sirve.'} Es la única forma de recuperar tu cuenta si olvidás la contraseña.</p><div class="reccode mono">${esc(code)}</div>`,foot:`<button class="btn" data-cp>${I.copy} Copiar</button><button class="btn pri" data-ok>Ya lo guardé</button>`});
 $('[data-cp]',md.el).onclick=async()=>{ try{ await navigator.clipboard.writeText(code); toast('Código copiado.'); }catch(e){} };
 $('[data-ok]',md.el).onclick=md.close;
}
function accountModal(){
 const u=Auth.user; const md=modal({title:'Mi cuenta',body:`<p class="muted" style="margin-top:0">Usuario <b>@${esc(u.uname)}</b></p>${fld('Nombre visible','name',u.name)}
  <details><summary>Cambiar contraseña</summary><div style="display:grid;gap:10px;margin-top:10px">${fld('Contraseña actual','pass','','password','autocomplete="current-password"')}${fld('Contraseña nueva','newPass','','password','autocomplete="new-password" minlength="6"')}</div></details>
  <div class="aerr" id="aErr"></div>`,foot:`<button class="btn ghost" data-rec>${I.key} Nuevo código de recuperación</button><button class="btn" data-out>Cerrar sesión en otros dispositivos</button><button class="btn pri" data-s>Guardar</button>`});
 $('[data-s]',md.el).onclick=async()=>{ const f=vals(md.el); try{ const r=await api('/account',{body:f.newPass?{name:f.name,pass:f.pass,newPass:f.newPass}:{name:f.name}}); if(f.newPass) await api('/account',{body:{name:f.name}}); const r2=await api('/me'); Auth.user=r2.user; Auth.save(); Auth.emit(); md.close(); toast('Cuenta actualizada.'); if(r.recovery) showRecovery(r.recovery,false); }catch(e){ $('#aErr',md.el).textContent=e.message; } };
 $('[data-out]',md.el).onclick=async()=>{ try{ await api('/logout-all',{body:{}}); toast('Cerraste la sesión en tus otros dispositivos.'); }catch(e){ toast(e.message,'bad'); } };
 $('[data-rec]',md.el).onclick=()=>{ const m2=modal({title:'Nuevo código de recuperación',body:fld('Tu contraseña','pass','','password'),foot:`<button class="btn pri" data-s>Generar</button>`}); $('[data-s]',m2.el).onclick=async()=>{ try{ const r=await api('/account',{body:{newRecovery:1,pass:vals(m2.el).pass}}); m2.close(); showRecovery(r.recovery,false); }catch(e){ toast(e.message,'bad'); } }; };
}
function logoutDialog(){
 const md=modal({title:'Cerrar sesión',body:`<p style="margin-top:0">Tus datos quedan guardados en tu cuenta.</p><label class="chip" style="cursor:pointer;white-space:normal"><input type="checkbox" name="wipe"> Borrar también lo guardado en este navegador (recomendado si la compu no es tuya)</label><p class="muted" style="margin:10px 0 0;font-size:.88rem">Los PDF de tus manuales están solo en este dispositivo: si marcás esta opción, también se borran.</p>`,foot:`<button class="btn" data-c>Cancelar</button><button class="btn pri" data-s>${I.logout} Cerrar sesión</button>`});
 $('[data-c]',md.el).onclick=md.close; $('[data-s]',md.el).onclick=async()=>{ const w=vals(md.el).wipe; md.close(); await doLogout(w); toast('Sesión cerrada.'); };
}
document.addEventListener('click',e=>{ const a=e.target.closest('[data-auth]'); if(a){ e.preventDefault(); authModal(a.dataset.auth); } });

/* ----- Menú al tocar un personaje: editar, subir de nivel, campaña (agregar o quitar) y eliminar.
   Click derecho (o mantener apretado en el celular) abre la ficha directo. ----- */
function charMenu(c,card,ev){
 if(!c) return; $('.cm-menu')?.remove();
 const own=!Auth.on||!c.owner||c.owner===Auth.user.id, ed=Camp.canEdit(c), lv=Camp.canLevel(c)&&(Number(c.level)||1)<20;
 const cur=c.camp&&Auth.on?Auth.camp(c.camp):null, camps=Auth.on?Auth.camps.filter(k=>k.id!==c.camp):[];
 const m=document.createElement('div'); m.className='pop-menu cm-menu'; m.setAttribute('role','menu');
 m.innerHTML=`<div class="cm-h"><span class="av sm" style="background:${esc(c.color||'#d6a44c')}">${avIn(c)}</span><b>${esc(c.name||'Sin nombre')}</b></div>
  ${ed?`<button data-a="edit" role="menuitem">${I.edit} Editar personaje</button>`:`<button data-a="view" role="menuitem">${I.book} Ver ficha</button><div class="muted cm-note">Es la ficha de ${esc(c.ownerName||'un jugador')}: podés verla, pero solo su dueño la edita.</div>`}
  ${own&&cur&&cur.role==='dm'&&(cur.groups||[]).length?`<button data-a="grp" role="menuitem">${I.users} Grupo: ${esc(Camp.groupName(cur.id,c.grp)||'todos')}</button>`:''}
  ${lv?`<button data-a="lvl" role="menuitem">${I.level} Subir de nivel <small class="muted">${Number(c.level)||1} → ${(Number(c.level)||1)+1}</small></button>`:''}<hr>
  ${own?(Auth.on?`<div class="eyebrow" style="padding:4px 10px">Campaña</div>
   ${cur?`<button data-a="out" role="menuitem">${I.x||I.close||'<i class="sp"></i>'} Quitar de ${esc(cur.name)}</button>`:''}
   ${camps.map(k=>`<button data-camp="${k.id}" role="menuitem">${I.plus} ${cur?'Mover a':'Agregar a'} ${esc(k.name)} <small class="muted">${k.role==='dm'?'DM':'jugador'}</small></button>`).join('')}
   ${!cur&&!camps.length?`<div class="muted cm-note">Todavía no estás en ninguna campaña. Creá una o uníte con el código de tu DM.</div>`:''}`
   :`<div class="muted cm-note">Para agregarlo a una campaña necesitás una cuenta.</div><button data-a="acc" role="menuitem">${I.user} Crear cuenta o ingresar</button>`)+'<hr>':''}
  ${own?`<button data-a="del" class="dg" role="menuitem">${I.trash} Eliminar personaje</button>`:Camp.dmUnlinkable(c)?`<hr><button data-a="dmout" class="dg" role="menuitem">${I.x} Sacar de la campaña</button>`:''}
  <div class="muted cm-tip">${matchMedia('(hover:hover)').matches?'Click derecho':'Mantené apretado'} sobre el personaje para abrir la ficha directo.</div>`;
 document.body.append(m);
 if(innerWidth>640){ const r=card.getBoundingClientRect(), x=ev&&ev.clientX?ev.clientX:r.left+20, y=ev&&ev.clientY?ev.clientY:r.top+20, mw=m.offsetWidth, mh=m.offsetHeight;
  m.style.left=Math.max(8,Math.min(x,innerWidth-mw-8))+'px'; m.style.top=Math.max(8,Math.min(y,innerHeight-mh-8))+'px'; }
 else m.classList.add('sheet');
 const close=()=>{ m.remove(); document.removeEventListener('click',off,true); document.removeEventListener('keydown',esc_); };
 const off=e=>{ if(!m.contains(e.target)){ e.stopPropagation(); e.preventDefault(); close(); } };
 const esc_=e=>{ if(e.key==='Escape') close(); };
 setTimeout(()=>{ document.addEventListener('click',off,true); document.addEventListener('keydown',esc_); },0);
 m.onclick=e=>{ const b=e.target.closest('button'); if(!b) return; close(); const a=b.dataset.a;
  if(a==='edit') go(charRoute(c.id)+'/editar');
  else if(a==='view') go(charRoute(c.id));
  else if(a==='lvl') levelUpAsk([c]);
  else if(a==='grp'){ const gs=cur.groups||[]; const md=modal({title:'¿Qué grupo ve esta ficha?',body:`<p class="muted" style="margin-top:0">Es una ficha que preparaste vos. Elegí qué grupo la ve (y la puede tomar).</p><label class="f"><span>Grupo</span><select class="sel" id="chG"><option value="">Todos los grupos</option>${gs.map(g=>`<option value="${g.id}" ${g.id===c.grp?'selected':''}>${esc(g.name)}</option>`).join('')}</select></label>`,foot:'<button class="btn pri" data-s>Guardar</button>'});
   $('[data-s]',md.el).onclick=()=>{ c.grp=$('#chG',md.el).value||''; Store.put('characters',c); md.close(); toast(c.grp?`Solo la ve ${Camp.groupName(cur.id,c.grp)}.`:'La ven todos los grupos.'); render(true); }; }
  else if(a==='acc') authModal('login');
  else if(a==='out'){ const n=cur.name; c.camp=null; c.party=!Camp.isMine(c)&&c.party; Store.put('characters',c); toast(`${c.name||'El personaje'} ya no está en ${n}.`); render(true); }
  else if(b.dataset.camp){ const k=Auth.camp(b.dataset.camp); c.camp=k.id; c.party=k.role==='dm'; Store.put('characters',c); toast(`${c.name||'El personaje'} ahora está en ${k.name}.`); render(true); }
  else if(a==='dmout') dmUnlinkAsk(c,()=>render(true));
  else if(a==='del'&&own) confirmBox(`¿Eliminar a ${c.name||'este personaje'}? Se borra su ficha y no se puede deshacer.`,()=>{ Store.del('characters',c.id); toast('Personaje eliminado.'); render(true); }); };
}
/* El DM saca de su campaña la ficha de un jugador (no la borra: sigue en la cuenta del jugador) */
Camp.dmUnlinkable=c=>!!(Auth.on&&c&&c.camp&&c.owner&&c.owner!==Auth.user.id&&(Auth.camp(c.camp)||{}).role==='dm');
function dmUnlinkAsk(c,after){
 const k=Auth.camp(c.camp)||{name:'la campaña'};
 confirmBox(`¿Sacar a ${c.name||'este personaje'} de ${k.name}? La ficha no se borra: sigue en la cuenta de ${c.ownerName||'su jugador'}.`,async()=>{
  try{ await api('/chars/unlink',{body:{id:c.id}}); Sync.charFull=true; await Sync.pull(); if(Store.data.characters[c.id]){ delete Store.data.characters[c.id]; lsSet('oz:characters',Store.data.characters); Store.emit('characters','remote'); } toast(`${c.name||'El personaje'} ya no está en ${k.name}.`); after&&after(); }
  catch(e){ toast(e.message||'No se pudo sacar la ficha.','bad'); } },'Sacar de la campaña');
}
/* Click derecho y "mantener apretado" sobre cualquier personaje ([data-id] en tarjetas, [data-open] en listas): abre la ficha */
(()=>{ const target=e=>{ const el=e.target.closest('.card.pcard[data-id],[data-open]'); if(!el||el.closest('.cm-menu')) return null; const id=el.dataset.id||el.dataset.open; return Store.data.characters&&Store.data.characters[id]?id:null; };
 document.addEventListener('contextmenu',e=>{ const id=target(e); if(!id) return; e.preventDefault(); $('.cm-menu')?.remove(); go(charRoute(id)+'/hoja'); });
 let t=null, sx=0, sy=0, fired=false;
 document.addEventListener('touchstart',e=>{ const id=target(e); fired=false; clearTimeout(t); if(!id||e.touches.length>1) return; sx=e.touches[0].clientX; sy=e.touches[0].clientY;
  t=setTimeout(()=>{ fired=true; if(navigator.vibrate) navigator.vibrate(12); $('.cm-menu')?.remove(); go(charRoute(id)+'/hoja'); },550); },{passive:true});
 document.addEventListener('touchmove',e=>{ if(t&&(Math.abs(e.touches[0].clientX-sx)>10||Math.abs(e.touches[0].clientY-sy)>10)){ clearTimeout(t); t=null; } },{passive:true});
 document.addEventListener('touchend',e=>{ clearTimeout(t); t=null; if(fired){ fired=false; e.preventDefault(); } });
 document.addEventListener('touchcancel',()=>{ clearTimeout(t); t=null; });
})();

/* ----- Subir de nivel: a un personaje o a todo el grupo de una campaña ----- */
function levelUp(ch){
 if(!ch||!Camp.canLevel(ch)) return false; const from=clamp(Number(ch.level)||1,1,20); if(from>=20) return false;
 const before=charRules(ch).max||0; ch.level=from+1; const R=charRules(ch); applyDerived(ch,R);
 const gain=Math.max(0,(R.max||0)-before); if(ch.hp!==''&&ch.hp!=null) ch.hp=Math.min(R.max,Number(ch.hp)+gain);
 ch.lvlUp={from,to:ch.level,by:Auth.on&&ch.owner&&ch.owner!==Auth.user.id?(Auth.user.name||'Tu DM'):'',at:Date.now()};
 Store.put('characters',ch); return true; }
function levelUpAsk(list,title){
 list=list.filter(c=>c&&Camp.canLevel(c)&&(Number(c.level)||1)<20);
 if(!list.length){ toast('No hay personajes para subir de nivel (ya están en nivel 20 o no podés cambiarlos).'); return; }
 const one=list.length===1, c0=list[0];
 const body=one?`<p style="margin-top:0"><b>${esc(c0.name||'Este personaje')}</b> pasa de nivel ${Number(c0.level)||1} a <b>${(Number(c0.level)||1)+1}</b>.</p>`
  :`<p style="margin-top:0">Suben un nivel:</p><div class="lvl-list">${list.map(c=>`<div class="mem"><span class="av sm" style="background:${esc(c.color||'#d6a44c')}">${avIn(c)}</span><span>${esc(c.name||'Sin nombre')} <small class="muted">${Number(c.level)||1} → ${(Number(c.level)||1)+1}</small></span></div>`).join('')}</div>`;
 const md=modal({title:title||(one?'Subir de nivel':'Subir de nivel a todos'),body:body+`<p class="muted" style="font-size:.88rem">Se recalculan los PG máximos y el bonificador de competencia, y los PG actuales suben lo mismo que el máximo. ${list.some(c=>Auth.on&&c.owner&&c.owner!==Auth.user.id)?'Cada jugador ve un aviso en su ficha para elegir lo nuevo de su clase (rasgos, conjuros, dotes).':'Después revisá en la ficha lo nuevo de la clase: rasgos, conjuros o dotes.'}</p>`,
  foot:`<button class="btn" data-c>Cancelar</button><button class="btn pri" data-s>${I.level} Subir de nivel</button>`});
 $('[data-c]',md.el).onclick=md.close;
 $('[data-s]',md.el).onclick=()=>{ md.close(); let n=0; for(const c of list) if(levelUp(c)) n++;
  toast(one?`${c0.name||'El personaje'} ahora es nivel ${c0.level}.`:`${n} personaje${n===1?'':'s'} subieron de nivel.`); render(true); };
}
/* Aviso en la ficha del dueño cuando subió de nivel (por ejemplo, porque lo subió el DM) */
function lvlUpNotice(ch){ const u=ch&&ch.lvlUp; if(!u||!Camp.canEdit(ch)) return '';
 return `<div class="lvl-note" role="status">${I.level}<div><b>¡Subiste a nivel ${u.to}!</b><div class="muted" style="font-size:.86rem">${u.by?esc(u.by)+' subió de nivel a tu personaje. ':''}Los PG y la competencia ya están al día. Revisá lo nuevo de tu clase${u.to===4||u.to===8||u.to===12||u.to===16||u.to===19?' (en este nivel ganás una dote o mejora de característica)':''}${u.to===3?' (en nivel 3 elegís subclase)':''}.</div></div><button class="btn sm" data-lvlok>Entendido</button></div>`; }
document.addEventListener('click',e=>{ const b=e.target.closest('[data-lvlok]'); if(!b) return; const ch=Store.data.characters[FICHA.id]; if(!ch) return; delete ch.lvlUp; ch.lvlUp=null; Store.put('characters',ch); b.closest('.lvl-note')?.remove(); });
