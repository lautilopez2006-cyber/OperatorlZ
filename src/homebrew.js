/* ===== Homebrew: especies, clases, subclases, linajes y rasgos de combate propios =====
   Se guardan en la colección "homebrew" (tu biblioteca, se sincroniza con tu cuenta).
   Cada ficha que usa algo homebrew lleva una copia en ch.hb, así el DM la ve igual aunque no tenga tu biblioteca. */
const HBX_KINDS={species:'Especie',cls:'Clase',sub:'Subclase',lineage:'Linaje',feat:'Rasgo de combate'};
const CF_SECS=[['traits','Rasgo'],['actions','Acción'],['bonus','Acción adicional'],['reactions','Reacción'],['legendary','Acción legendaria']];
const CF_SEC=Object.fromEntries(CF_SECS);
const SIZES=['Diminuto','Pequeño','Mediano','Grande','Enorme','Gargantuesco'];

let _hbIdx=null; Store.on(c=>{ if(c==='homebrew'||c==='characters') _hbIdx=null; });
function hbKey(d){ return d.kind+'|'+norm(d.name||'')+(d.kind==='sub'?'|'+norm(d.cls||''):d.kind==='lineage'?'|'+norm(d.species||''):''); }
function hbIndex(){ if(_hbIdx) return _hbIdx; const ix={};
 const add=(d,lib)=>{ if(!d||!d.kind||!d.name) return; const k=hbKey(d); if(!ix[k]||lib) ix[k]=lib?d:Object.assign({_emb:true},d); };
 for(const c of Object.values(Store.data.characters||{})) for(const d of c.hb||[]) add(d,false);
 for(const d of Object.values(Store.data.homebrew||{})) add(d,true);
 return _hbIdx=ix; }
function hbList(kind,f){ return Object.values(hbIndex()).filter(d=>d.kind===kind&&(!f||f(d))).sort((a,b)=>a.name.localeCompare(b.name)); }
function hbLib(kind){ return Object.values(Store.data.homebrew||{}).filter(d=>!kind||d.kind===kind).sort((a,b)=>a.name.localeCompare(b.name)); }
function hbGet(kind,name,ctx){ if(!name) return null; const ix=hbIndex(), n=norm(name);
 if(ctx!=null&&(kind==='sub'||kind==='lineage')){ const d=ix[kind+'|'+n+'|'+norm(ctx)]; if(d) return d; }
 return Object.values(ix).find(d=>d.kind===kind&&norm(d.name)===n)||null; }
function hbStrip(d){ const o={}; for(const k in d) if(k[0]!=='_'&&k!=='updated') o[k]=d[k]; return o; }

/* ---- Reglas a partir de lo homebrew (las usan classByName, charRules y speciesRule) ---- */
function hbClass(name){ const d=hbGet('cls',name); if(!d) return null;
 return {id:'hb-'+d.id,name:d.name,hd:Number(d.hd)||8,primary:(d.saves||[]).map(k=>AB_NAME[k]).join(', '),saves:(d.saves||[]).map(k=>AB_NAME[k]).join(', '),ability:d.cast&&d.castAb?AB_NAME[d.castAb]:'',caster:d.cast||null,
  feats:(d.feats||[]).map(f=>[Number(f.lvl)||1,f.name,f.desc||'']),sub:null,subs:[],subLvl:Number(d.subLvl)||3,blurb:d.desc||'',hb:true}; }
function hbClassRule(name){ const d=hbGet('cls',name); if(!d) return null; const cast=d.cast||'';
 return {sk:[Number(d.skN)||2,(d.skL&&d.skL.length)?d.skL:ALL_SK],wpn:d.wpn||'simple',arm:d.arm||'',cast,
  cantrips:cast&&Number(d.cantrips)?(()=>Number(d.cantrips)):null,
  prep:cast==='full'?PREP_FULL:cast==='half'?PREP_HALF:cast==='pact'?(L=>Math.min(15,L+1)):0,
  order:d.castAb?[d.castAb,...AB_KEYS.filter(k=>k!==d.castAb)]:undefined}; }
function hbSpeciesRule(name){ const d=hbGet('species',name); if(!d) return null; const spd={w:Number(d.w)||9}; for(const k of ['f','s','c']) if(Number(d[k])) spd[k]=Number(d[k]);
 return {name:d.name,type:d.type||'Humanoide',size:d.size||'Mediano',spd,dv:Number(d.dv)||0,traits:(d.traits||[]).map(t=>[t.name,t.desc||'']),hb:true}; }
function hbAddLineages(r,orig){ const names=new Set([norm(r.name),norm(orig||'')]); const ls=hbList('lineage',l=>names.has(norm(l.species||''))); if(!ls.length) return r;
 const lin=r.lin?Object.assign({},r.lin,{opts:Object.assign({},r.lin.opts)}):{name:'Linaje',opts:{},optional:true}; const own=new Set();
 for(const l of ls){ lin.opts[l.name]=l.desc||'Linaje homebrew.'; own.add(l.name); }
 if(r.lin&&r.lin.fmt){ const f=r.lin.fmt; lin.fmt=(k,v)=>own.has(k)?v:f(k,v); }
 return Object.assign({},r,{lin}); }
function subFeatsOf(ch,R){ const cl=R.cl; if(!cl||!ch.sub) return []; if(cl.sub&&ch.sub===cl.sub.name) return cl.sub.feats.filter(f=>f[0]<=R.L);
 const d=hbGet('sub',ch.sub,cl.name); return d?(d.feats||[]).filter(f=>(Number(f.lvl)||1)<=R.L).map(f=>[Number(f.lvl)||1,f.name,f.desc||'']):[]; }
function hbSubNames(clsName){ return hbList('sub',d=>!d.cls||norm(d.cls)===norm(clsName)).map(d=>d.name); }
function cfeatRows(ch){ return (ch.cfeats||[]).map(f=>[f.name,f.desc||'',CF_SEC[f.sec]||'Rasgo de combate']); }

/* La ficha guarda una copia de lo homebrew que usa (especie, clase, subclase, linaje) */
function hbEmbed(ch){ if(!ch||ch._lvl==='sum') return; if(typeof Camp!=='undefined'&&Camp.canEdit&&!Camp.canEdit(ch)) return;
 const want=[], take=(k,n,ctx)=>{ if(!n) return; const d=hbGet(k,n,ctx); if(d) want.push(hbStrip(d)); };
 take('species',ch.species); take('cls',ch.cls); take('sub',ch.sub,ch.cls); take('lineage',ch.lineage,ch.species);
 if(JSON.stringify(want)!==JSON.stringify(ch.hb||[])){ if(want.length) ch.hb=want; else delete ch.hb; } }
{ const _put=Store.put; Store.put=function(c,o,ms){ if(c==='characters'&&o) try{ hbEmbed(o); }catch(e){ console.error(e); } return _put.call(this,c,o,ms); }; }

/* ---- Texto "Nombre: descripción" por línea, con nivel opcional al principio ---- */
function hbParseLines(txt,withLvl){ return String(txt||'').split('\n').map(s=>s.trim()).filter(Boolean).map(s=>{ let lvl=1;
 if(withLvl){ const m=s.match(/^(?:nv\.?|nivel)?\s*(\d{1,2})\s*[·|.\-):]?\s+(.+)$/i); if(m){ lvl=clamp(Number(m[1]),1,20); s=m[2]; } }
 const i=s.indexOf(':'); const o=i>0&&i<80?{name:s.slice(0,i).trim(),desc:s.slice(i+1).trim()}:{name:s.replace(/\.$/,''),desc:''}; if(withLvl) o.lvl=lvl; return o; }); }
function hbLines(arr,withLvl){ return (arr||[]).map(f=>(withLvl?(f.lvl||1)+' · ':'')+f.name+(f.desc?': '+f.desc:'')).join('\n'); }
const chipBoxes=(name,opts,cur)=>`<div class="row" style="gap:6px">${opts.map(([k,t])=>`<label class="chip" style="cursor:pointer"><input type="checkbox" data-cbx="${name}" value="${esc(k)}" ${(cur||[]).includes(k)?'checked':''}> ${esc(t)}</label>`).join('')}</div>`;
const cbxVals=(root,name)=>$$(`[data-cbx="${name}"]`,root).filter(x=>x.checked).map(x=>x.value);

/* ---- Editor de cualquier cosa homebrew ---- */
function hbEditor(kind,d,ctx,onSave){ ctx=ctx||{}; const isNew=!d; d=d?clone(d):{id:'hb'+uid(),kind,name:ctx.name||''};
 delete d._emb; delete d._cloud;
 const hint=t=>`<p class="muted" style="margin:0;font-size:.85rem">${t}</p>`;
 let body='';
 if(kind==='species') body=`<div class="grid2">${fld('Nombre','name',d.name)}${fld('Tipo de criatura','type',d.type||'Humanoide')}</div>
  <div class="grid2">${sel('Tamaño','size',d.size||'Mediano',[...SIZES,'Pequeño o Mediano'])}${fld('Visión en la oscuridad (m, 0 = no tiene)','dv',d.dv??0,'number','min="0" step="1.5"')}</div>
  <div class="grid4">${fld('Camina (m)','w',d.w??9,'number','min="0" step="1.5"')}${fld('Vuela (m)','f',d.f||'','number','min="0" step="1.5"')}${fld('Nada (m)','s',d.s||'','number','min="0" step="1.5"')}${fld('Trepa (m)','c',d.c||'','number','min="0" step="1.5"')}</div>
  ${area('Descripción (opcional)','desc',d.desc||'',2)}
  ${area('Rasgos de la especie','traits',hbLines(d.traits),5)}${hint('Un rasgo por línea: <span class="mono">Nombre: qué hace</span>.')}`;
 else if(kind==='cls') body=`<div class="grid3">${fld('Nombre','name',d.name)}${sel('Dado de golpe','hd',d.hd||8,[[6,'d6'],[8,'d8'],[10,'d10'],[12,'d12']])}${fld('Subclase a nivel','subLvl',d.subLvl||3,'number','min="1" max="20"')}</div>
  <div class="f"><span>Salvaciones con competencia</span>${chipBoxes('saves',AB_KEYS.map(k=>[k,AB_NAME[k]]),d.saves||[])}</div>
  <div class="grid2">${fld('Cuántas habilidades elige','skN',d.skN||2,'number','min="0" max="18"')}${sel('Armas','wpn',d.wpn||'simple',[['simple','Sencillas'],['all','Sencillas y marciales']])}</div>
  <div class="f"><span>Habilidades para elegir (ninguna marcada = todas)</span>${chipBoxes('skL',SKILLS.map(([k,n])=>[k,n]),d.skL||[])}</div>
  <div class="f"><span>Armaduras</span>${chipBoxes('arm',[['l','Ligera'],['m','Intermedia'],['h','Pesada'],['s','Escudos']],(d.arm||'').split(''))}</div>
  <div class="grid3">${sel('Magia','cast',d.cast||'',[['','No lanza conjuros'],['full','Lanzador completo'],['half','Medio lanzador'],['pact','Magia de pacto']])}${sel('Característica para conjuros','castAb',d.castAb||'',[['','—'],...AB_KEYS.map(k=>[k,AB_NAME[k]])])}${fld('Trucos','cantrips',d.cantrips||0,'number','min="0" max="10"')}</div>
  ${area('Descripción (opcional)','desc',d.desc||'',2)}
  ${area('Rasgos por nivel','feats',hbLines(d.feats,true),7)}${hint('Uno por línea con el nivel adelante: <span class="mono">1 · Furia arcana: qué hace</span>. Con eso la ficha muestra cada rasgo al llegar a su nivel.')}`;
 else if(kind==='sub') body=`<div class="grid2">${fld('Nombre','name',d.name)}${fld('Clase','cls',d.cls??ctx.cls??'','text','list="dl-hbcls"')}</div>
  <datalist id="dl-hbcls">${[...SHEET_CLASSES.map(c=>c.name),...hbList('cls').map(c=>c.name)].map(n=>`<option value="${esc(n)}">`).join('')}</datalist>
  ${area('Descripción (opcional)','desc',d.desc||'',2)}
  ${area('Rasgos por nivel','feats',hbLines(d.feats,true),6)}${hint('Uno por línea con el nivel adelante: <span class="mono">3 · Golpe de marea: qué hace</span>.')}`;
 else if(kind==='lineage') body=`<div class="grid2">${fld('Nombre','name',d.name)}${fld('Especie','species',d.species??ctx.species??'','text','list="dl-hbsp"')}</div>
  <datalist id="dl-hbsp">${speciesNames().all.concat(hbList('species').map(s=>s.name)).map(n=>`<option value="${esc(n)}">`).join('')}</datalist>
  ${area('Qué te da','desc',d.desc||'',5)}${hint('Por ejemplo: “Visión en la oscuridad 36 m y el truco Luces danzantes; a nivel 3, Fuego feérico.”')}`;
 else if(kind==='feat') body=`<div class="grid2">${fld('Nombre','name',d.name)}${sel('Tipo','sec',d.sec||ctx.sec||'traits',CF_SECS)}</div>
  <details class="f" ${d.atk||d.dmg?'open':''}><summary style="cursor:pointer"><b>Es un ataque</b> <small class="muted">(opcional: arma el texto con tiradas clicables)</small></summary>
   <div class="grid2" style="margin-top:8px">${sel('Clase de ataque','akind',d.akind||'melee',[['melee','Cuerpo a cuerpo'],['ranged','A distancia'],['spell','Con conjuro'],['save','Pide salvación']])}${fld('Bonificador o CD','atk',d.atk||'','text','placeholder="+5 o CD 14"')}</div>
   <div class="grid3">${fld('Alcance','reach',d.reach||'','text','placeholder="1,5 m"')}${fld('Daño','dmg',d.dmg||'','text','placeholder="2d6+3"')}${fld('Tipo de daño','dtype',d.dtype||'','text','placeholder="cortante"')}</div></details>
  ${area('Descripción','desc',d.desc||'',4)}${hint('Escribí “+5 al impacto” y “2d6+3” y quedan como tiradas clicables.')}`;
 const md=modal({title:(isNew?{species:'Nueva especie',cls:'Nueva clase',sub:'Nueva subclase',lineage:'Nuevo linaje',feat:'Nuevo rasgo de combate'}[kind]:'Editar '+HBX_KINDS[kind].toLowerCase())+' homebrew',wide:kind!=='lineage',body:body+`<p class="muted hb-note" style="margin:0;font-size:.82rem">${I.sparkle} Se guarda en tu biblioteca de homebrew para usarlo en otras fichas.</p>`,
  foot:`${!isNew&&Store.get('homebrew',d.id)?`<button class="btn danger" data-del>${I.trash}</button>`:''}<span style="flex:1"></span><button class="btn" data-c>Cancelar</button><button class="btn pri" data-s>${I.save} Guardar</button>`});
 $('[data-c]',md.el).onclick=()=>{ md.close(); onSave&&onSave(null); };
 $('[data-del]',md.el)?.addEventListener('click',()=>confirmBox(`¿Borrar ${d.name} de tu homebrew? Las fichas que ya lo usan guardan su copia.`,()=>{ Store.del('homebrew',d.id); md.close(); toast('Borrado.'); if(route==='ficha') render(true); }));
 setTimeout(()=>$('[name=name]',md.el)?.focus(),60);
 $('[data-s]',md.el).onclick=()=>{ const f=vals(md.el); const name=(f.name||'').trim(); if(!name){ $('[name=name]',md.el).focus(); toast('Poné un nombre.','bad'); return; }
  const o={id:d.id,kind,name};
  if(kind==='species'){ Object.assign(o,{type:f.type.trim()||'Humanoide',size:f.size,dv:Number(f.dv)||0,w:Number(f.w)||9,f:Number(f.f)||0,s:Number(f.s)||0,c:Number(f.c)||0,desc:f.desc.trim(),traits:hbParseLines(f.traits)}); }
  else if(kind==='cls'){ Object.assign(o,{hd:Number(f.hd)||8,subLvl:clamp(Number(f.subLvl)||3,1,20),saves:cbxVals(md.el,'saves'),skN:Number(f.skN)||0,skL:cbxVals(md.el,'skL'),wpn:f.wpn,arm:cbxVals(md.el,'arm').join(''),cast:f.cast,castAb:f.cast?(f.castAb||'int'):'',cantrips:Number(f.cantrips)||0,desc:f.desc.trim(),feats:hbParseLines(f.feats,true).sort((a,b)=>a.lvl-b.lvl)}); }
  else if(kind==='sub'){ Object.assign(o,{cls:f.cls.trim(),desc:f.desc.trim(),feats:hbParseLines(f.feats,true).sort((a,b)=>a.lvl-b.lvl)}); }
  else if(kind==='lineage'){ Object.assign(o,{species:f.species.trim(),desc:f.desc.trim()}); }
  else if(kind==='feat'){ let desc=f.desc.trim(); Object.assign(o,{sec:f.sec,akind:f.akind,atk:f.atk.trim(),reach:f.reach.trim(),dmg:f.dmg.trim(),dtype:f.dtype.trim()});
   if((o.atk||o.dmg)&&!/al impacto|CD \d/.test(desc)) desc=cfAttackText(o)+(desc?' '+desc:''); o.desc=desc; }
  Store.put('homebrew',o); md.close(); toast(`${name} quedó guardado en tu homebrew.`); onSave&&onSave(o); };
 return md; }
function cfAttackText(o){ const a=String(o.atk||'').trim(), dm=String(o.dmg||'').replace(/\s/g,''), dt=o.dtype?' '+o.dtype:'';
 const reach=o.reach?(o.akind==='ranged'?`, alcance ${o.reach}`:o.akind==='save'?`, ${o.reach}`:`, alcance ${o.reach}`):'';
 if(o.akind==='save'){ const cd=/\d/.test(a)?(/cd/i.test(a)?a.toUpperCase().replace('CD','CD '):'CD '+a.replace(/[^\d]/g,'')).replace(/\s+/g,' '):'CD ?'; return `Salvación ${cd}${reach}.${dm?` Si falla: ${dm} de daño${dt}; si tiene éxito, la mitad.`:''}`; }
 const kind={melee:'Ataque cuerpo a cuerpo',ranged:'Ataque a distancia',spell:'Ataque de conjuro'}[o.akind]||'Ataque';
 const b=a?(/^[+\-−]/.test(a)?a:'+'+a.replace(/[^\d]/g,'')):''; return `${kind}: ${b?b+' al impacto':''}${reach}.${dm?` Impacto: ${dm} de daño${dt}.`:''}`; }

/* ---- Biblioteca de rasgos de combate: los de las criaturas oficiales + los tuyos ---- */
let _cfBase=null;
function cfBase(){ if(_cfBase) return _cfBase; const by={}, extra=[
  ['traits','Ataque múltiple','Hace dos ataques en su turno con la acción de Atacar.'],['actions','Ataque múltiple','Hace dos ataques: uno con su arma principal y otro con la secundaria.'],
  ['traits','Resistencia legendaria (3/día)','Si falla una salvación, puede elegir tener éxito.'],['traits','Resistencia mágica','Ventaja en salvaciones contra conjuros y otros efectos mágicos.'],
  ['traits','Tácticas de manada','Ventaja al atacar si un aliado no incapacitado está a 1,5 m del objetivo.'],['traits','Emboscador','Ventaja en ataques contra criaturas a las que sorprende.'],
  ['traits','Fuga','Cuando recibe un ataque de oportunidad, puede moverse sin provocar más ataques ese turno.'],['bonus','Desenganche ágil','Puede Destrabarse o Esconderse como acción adicional.'],
  ['reactions','Parada','+2 a la CA contra un ataque cuerpo a cuerpo que lo impactaría, si ve al atacante y empuña un arma.'],['reactions','Represalia','Cuando una criatura a 1,5 m lo daña, le hace un ataque cuerpo a cuerpo.'],
  ['legendary','Ataque','Hace un ataque con un arma.'],['legendary','Movimiento','Se mueve hasta la mitad de su velocidad sin provocar ataques de oportunidad.'],
  ['actions','Aliento (recarga 5–6)','Cono de 9 m: salvación de Destreza CD 13, 6d6 de daño de fuego si falla o la mitad si tiene éxito.'],['actions','Grito aterrador','Cada criatura a 9 m que lo oiga hace salvación de Sabiduría CD 13 o queda asustada 1 minuto.']];
 const add=(sec,name,desc)=>{ name=String(name||'').trim().replace(/\.$/,''); if(!name) return; const k=sec+'|'+norm(name); const cur=by[k]; if(!cur||(desc||'').length>(cur.desc||'').length) by[k]={sec,name,desc:desc||'',base:1}; };
 for(const [s,n,d] of extra) add(s,n,d);
 for(const m of (typeof SRD_MONSTERS!=='undefined'?SRD_MONSTERS:[])) for(const [sec] of CF_SECS) for(const e of m[sec]||[]){ const i=e.indexOf(':'); if(i>0&&i<70) add(sec,e.slice(0,i),e.slice(i+1).trim()); else add(sec,e,''); }
 return _cfBase=Object.values(by).filter(x=>x.desc).sort((a,b)=>a.name.localeCompare(b.name)); }
function cfPicker(onPick,opts={}){ let tab=opts.tab||'base', sec=opts.sec||'', q='';
 const md=modal({title:opts.title||'Agregar rasgo de combate',wide:true,body:`<div class="row" style="gap:6px;margin-bottom:8px">${[['base','Predeterminados'],['hb','Mis homebrew']].map(([k,t])=>`<span class="chip ${tab===k?'on':''}" data-tab="${k}">${t}</span>`).join('')}<span style="flex:1"></span><button class="btn sm pri" data-new>${I.plus} Crear homebrew</button></div>
  <input class="inp" id="cfQ" placeholder="Buscar rasgo, acción o reacción…" style="margin-bottom:8px">
  <div class="row" style="gap:6px;margin-bottom:10px">${[['','Todos'],...CF_SECS].map(([k,t])=>`<span class="chip sm ${sec===k?'on':''}" data-sec="${k}">${t}</span>`).join('')}</div>
  <div class="list cf-list" id="cfL" style="max-height:52vh"></div>`});
 const draw=()=>{ const src=tab==='hb'?hbLib('feat'):cfBase(), nq=norm(q);
  const l=src.filter(x=>(!sec||x.sec===sec)&&(!nq||norm(x.name+' '+x.desc).includes(nq))).slice(0,250);
  $('#cfL',md.el).innerHTML=l.map((x,i)=>`<div class="li cf-li" data-i="${i}"><div style="min-width:0;flex:1"><div><b>${esc(x.name)}</b> <span class="tag">${esc(CF_SEC[x.sec]||'Rasgo')}</span></div><div class="muted" style="font-size:.84rem;overflow:hidden;text-overflow:ellipsis;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical">${esc(x.desc)}</div></div>${tab==='hb'?`<button class="btn sm ghost icon" data-ed="${esc(x.id)}" aria-label="Editar">${I.edit}</button>`:''}<span class="btn sm">${I.plus}</span></div>`).join('')
   ||`<div class="empty">${tab==='hb'?'Todavía no creaste rasgos de combate. Tocá “Crear homebrew”.':'Ningún rasgo coincide.'}</div>`;
  md.list=l; };
 $('#cfQ',md.el).oninput=e=>{ q=e.target.value; draw(); };
 md.el.addEventListener('click',e=>{ const t=e.target.closest('[data-tab]'); if(t){ tab=t.dataset.tab; $$('[data-tab]',md.el).forEach(x=>x.classList.toggle('on',x===t)); draw(); return; }
  const s=e.target.closest('[data-sec]'); if(s){ sec=s.dataset.sec; $$('[data-sec]',md.el).forEach(x=>x.classList.toggle('on',x===s)); draw(); return; }
  const ed=e.target.closest('[data-ed]'); if(ed){ e.stopPropagation(); hbEditor('feat',Store.get('homebrew',ed.dataset.ed),{},()=>draw()); return; }
  if(e.target.closest('[data-new]')){ hbEditor('feat',null,{sec:sec||'traits',name:q},o=>{ if(o){ md.close(); onPick({name:o.name,sec:o.sec,desc:o.desc}); } }); return; }
  const li=e.target.closest('[data-i]'); if(li){ const x=md.list[Number(li.dataset.i)]; md.close(); onPick({name:x.name,sec:x.sec,desc:x.desc}); } });
 draw(); return md; }

/* ---- Administrar mi homebrew ---- */
function hbManager(){ const md=modal({title:'Mi homebrew',wide:true,body:`<p class="muted" style="margin:0 0 10px">Lo que creás acá aparece en los selectores de la ficha (especie, clase, subclase y linaje) y en los rasgos de combate de criaturas, PNJ y personajes.</p>
  <div class="row" style="gap:6px;margin-bottom:12px">${Object.entries(HBX_KINDS).map(([k,t])=>`<button class="btn sm" data-new="${k}">${I.plus} ${t}</button>`).join('')}</div><div id="hbM"></div>`});
 const draw=()=>{ $('#hbM',md.el).innerHTML=Object.entries(HBX_KINDS).map(([k,t])=>{ const l=hbLib(k); return l.length?`<div class="eyebrow" style="margin:10px 0 4px">${t}${l.length>1?'s':''}</div><div class="list">${l.map(d=>`<div class="li" data-ed="${esc(d.id)}"><span class="nm">${esc(d.name)}</span><span class="muted" style="font-size:.82rem">${esc(k==='sub'?d.cls||'':k==='lineage'?d.species||'':k==='feat'?CF_SEC[d.sec]||'':k==='cls'?'d'+(d.hd||8):d.size||'')}</span><span class="btn sm ghost icon">${I.edit}</span></div>`).join('')}</div>`:''; }).join('')||'<div class="empty">Todavía no creaste nada homebrew.</div>'; };
 md.el.addEventListener('click',e=>{ const n=e.target.closest('[data-new]'); if(n){ hbEditor(n.dataset.new,null,{},()=>draw()); return; } const ed=e.target.closest('[data-ed]'); if(ed) hbEditor(Store.get('homebrew',ed.dataset.ed).kind,Store.get('homebrew',ed.dataset.ed),{},()=>draw()); });
 draw(); }

/* ---- Imágenes de PNJ: se achican (lado mayor 480 px) para que viajen con el PNJ ---- */
function pickImage(cb,max=480){ const inp=document.createElement('input'); inp.type='file'; inp.accept='image/*';
 inp.onchange=()=>{ const f=inp.files&&inp.files[0]; if(!f) return; if(!/^image\//.test(f.type)){ toast('Elegí una imagen.','bad'); return; }
  const url=URL.createObjectURL(f), img=new Image();
  img.onload=()=>{ const s=Math.min(1,max/Math.max(img.width,img.height)), cv=document.createElement('canvas'); cv.width=Math.round(img.width*s); cv.height=Math.round(img.height*s);
   const g=cv.getContext('2d'); g.imageSmoothingQuality='high'; g.fillStyle='#111'; g.fillRect(0,0,cv.width,cv.height); g.drawImage(img,0,0,cv.width,cv.height); URL.revokeObjectURL(url); cb(cv.toDataURL('image/jpeg',.82)); };
  img.onerror=()=>{ URL.revokeObjectURL(url); toast('No pude abrir esa imagen.','bad'); }; img.src=url; };
 inp.click(); }
const safeImg=u=>/^(data:image\/|https?:\/\/)/i.test(String(u||''))?String(u):'';

/* ===== Importar desde Homebrewery ===== */
const HBW_SIZE={tiny:'Diminuto',small:'Pequeño',medium:'Mediano',large:'Grande',huge:'Enorme',gargantuan:'Gargantuesco',diminuto:'Diminuto','pequeño':'Pequeño',pequeno:'Pequeño',mediano:'Mediano',grande:'Grande',enorme:'Enorme',gargantuesco:'Gargantuesco'};
const HBW_TYPE={humanoid:'Humanoide',beast:'Bestia',undead:'Muerto viviente',fiend:'Infernal',monstrosity:'Monstruosidad',dragon:'Dragón',giant:'Gigante',aberration:'Aberración',celestial:'Celestial',construct:'Constructo',elemental:'Elemental',fey:'Feérico',ooze:'Cieno',plant:'Planta',swarm:'Enjambre'};
const HBW_ALIGN={'lawful good':'Legal bueno','neutral good':'Neutral bueno','chaotic good':'Caótico bueno','lawful neutral':'Legal neutral','true neutral':'Neutral','neutral':'Neutral','chaotic neutral':'Caótico neutral','lawful evil':'Legal malvado','neutral evil':'Neutral malvado','chaotic evil':'Caótico malvado','unaligned':'Sin alineamiento','any alignment':'Cualquier alineamiento'};
const HBW_AB={str:'str',fue:'str',for:'str',dex:'dex',des:'dex',con:'con',int:'int',wis:'wis',sab:'wis',cha:'cha',car:'cha'};
function ftToM(s){ return String(s||'').replace(/(\d+(?:[.,]\d+)?)\s*(?:-|\s)?(?:ft\b|feet\b|foot\b|pies\b|pie\b)/gi,(m,n)=>{ const v=Math.round(parseFloat(n.replace(',','.'))*0.3*2)/2; return String(v).replace('.',',')+' m'; }).replace(/ m\.(?=[,;)]|\s*$)/g,' m'); }
function hbwText(s){ return ftToM(String(s||'').replace(/<[^>]+>/g,'').replace(/\*\*\*|\*\*|__|(^|\s)\*(?=\S)|(?<=\S)\*(?=[\s.,;:]|$)|\\/g,'$1').replace(/\s+/g,' ').trim())
 .replace(/([+\-−]\d+)\s+to hit/gi,'$1 al impacto').replace(/(Attack Roll|Tirada de ataque[^:]*):\s*([+\-−]\d+)(?!\s*al impacto)/gi,'$1: $2 al impacto').replace(/\((\d+d\d+(?:\s*[+\-−]\s*\d+)?)\)/g,'($1)'); }
function hbwBlocks(text){ const out=[]; let m;
 const re=/\{\{\s*monster[^\n]*\n([\s\S]*?)\n\s*\}\}/g; while((m=re.exec(text))) out.push({body:m[1],at:m.index});
 const isSB=b=>/^\s*#{1,3}\s*\S/m.test(b)&&/(armor class|clase de armadura|\*\*\s*(AC|CA)\s*\*\*|hit points|puntos de golpe)/i.test(b);
 { const rest=text.replace(/\{\{\s*monster[^\n]*\n[\s\S]*?\n\s*\}\}/g,x=>x.replace(/[^\n]/g,' ')); const lines=rest.split('\n'); let cur=null; text=rest;
  lines.forEach((l,i)=>{ if(/^\s*>/.test(l)){ if(!cur) cur={body:[],at:text.split('\n').slice(0,i).join('\n').length}; cur.body.push(l.replace(/^\s*>\s?/,'')); } else if(cur&&l.trim()===''&&lines[i+1]&&/^\s*>/.test(lines[i+1])){ cur.body.push(''); } else if(cur){ out.push({body:cur.body.join('\n'),at:cur.at}); cur=null; } });
  if(cur) out.push({body:cur.body.join('\n'),at:cur.at}); }
 let res=out.filter(b=>isSB(b.body));
 if(!res.length){ let pos=0; for(const ch of text.split(/\n(?=#{1,2}\s)/)){ if(isSB(ch)) res.push({body:ch,at:pos}); pos+=ch.length+1; } }
 /* bloques con varias criaturas seguidas: se separan por cada "## Nombre" que tenga su propia CA */
 const split=[]; for(const b of res){ const parts=b.body.split(/\n(?=##\s)/); const ok=parts.filter(isSB); if(ok.length>1) ok.forEach(p=>split.push({body:p,at:b.at})); else split.push(b); }
 return split; }
function hbwImg(text,b){ const inside=b.body.match(/!\[[^\]]*\]\(\s*([^)\s]+)|<img[^>]+src=["']([^"']+)/i); if(inside) return safeImg(inside[1]||inside[2]);
 let pre=text.slice(Math.max(0,b.at-1500),b.at); const pg=pre.lastIndexOf('\\page'); if(pg>=0) pre=pre.slice(pg);
 const all=[...pre.matchAll(/!\[[^\]]*\]\(\s*([^)\s]+)|<img[^>]+src=["']([^"']+)/gi)]; const l=all.pop(); return l?safeImg(l[1]||l[2]):''; }
function hbwMonster(body){
 const m={id:'hb-'+uid(),name:'',en:'',size:'Mediano',type:'',align:'',ac:10,acNote:'',hp:10,hpDice:'',speed:'9 m',str:10,dex:10,con:10,int:10,wis:10,cha:10,cr:'1',saves:'',skills:'',vuln:'',res:'',imm:'',condImm:'',senses:'',lang:'—',traits:[],actions:[],bonus:[],reactions:[],legendary:[],source:'Homebrewery',tags:['Homebrewery'],notes:''};
 const L=body.split('\n').map(l=>l.replace(/<[^>]+>/g,'').replace(/^\s*[-•]\s+/,'').trim());
 let sec='traits', last=null, abHead=null;
 const kvSet=(k,v)=>{ k=norm(k).replace(/[:.]/g,'').trim(); v=v.replace(/^\s*:+\s*/,'').trim(); const t=hbwText(v);
  if(/^(armor class|clase de armadura|ac|ca)$/.test(k)){ const n=v.match(/\d+/); if(n) m.ac=Number(n[0]); const note=v.match(/\(([^)]+)\)/); if(note) m.acNote=hbwText(note[1]); return true; }
  if(/^(hit points|puntos de golpe|hp|pg)$/.test(k)){ const n=v.match(/\d+/); if(n) m.hp=Number(n[0]); const d=v.match(/\d+d\d+(?:\s*[+\-−]\s*\d+)?/); if(d) m.hpDice=d[0].replace(/\s/g,'').replace('−','-'); return true; }
  if(/^(speed|velocidad)$/.test(k)){ m.speed=t; return true; }
  if(/^(saving throws|salvaciones|tiradas de salvacion)$/.test(k)){ m.saves=t; return true; }
  if(/^(skills|habilidades)$/.test(k)){ m.skills=t; return true; }
  if(/vulnerab/.test(k)){ m.vuln=t; return true; }
  if(/^(damage )?resistan|^resistencias?/.test(k)){ m.res=t; return true; }
  if(/condition immun|inmunidades? a (estados|condiciones)/.test(k)){ m.condImm=t; return true; }
  if(/immun|inmunidad/.test(k)){ m.imm=t; return true; }
  if(/^(senses|sentidos)$/.test(k)){ m.senses=t.replace(/passive perception/i,'Percepción pasiva').replace(/darkvision/i,'visión en la oscuridad').replace(/blindsight/i,'vista ciega').replace(/truesight/i,'visión verdadera'); return true; }
  if(/^(languages|idiomas|lenguas)$/.test(k)){ m.lang=t||'—'; return true; }
  if(/^(challenge|desafio|valor de desafio|cr|vd)$/.test(k)){ const c=v.match(/\d+\/\d+|\d+/); if(c) m.cr=c[0]; return true; }
  if(/^(proficiency bonus|bonificador de competencia|bono de competencia|pb|initiative|iniciativa|gear|equipo)$/.test(k)) return true;
  return false; };
 for(let i=0;i<L.length;i++){ let l=L[i]; if(!l||/^(_{3,}|-{3,}|:+|\\column|\\page|\{\{.*|\}\}|\\pagebreak)$/i.test(l)) continue;
  const h=l.match(/^(#{1,4})\s*(.+)$/);
  if(h){ const t=hbwText(h[2]); if(!m.name){ m.name=t; continue; } const n=norm(t);
   sec=/legendar|mitic|mythic/.test(n)?'legendary':/adicional|bonus/.test(n)?'bonus':/reacci|reaction/.test(n)?'reactions':/acci|action/.test(n)?'actions':'traits'; last=null; continue; }
  if(/^\|/.test(l)){ const cells=l.split('|').slice(1,-1).map(c=>c.replace(/[*_]/g,'').trim());
   if(cells.every(c=>/^:?-+:?$/.test(c))) continue;
   const heads=cells.map(c=>HBW_AB[norm(c).slice(0,3)]&&/^[a-zA-Z]{3}$/.test(c)?HBW_AB[norm(c).slice(0,3)]:null);
   if(heads.filter(Boolean).length>=3&&!cells.some(c=>/^\d+/.test(c))){ abHead=heads; continue; }
   if(abHead){ cells.forEach((c,j)=>{ const k=abHead[j], n=c.match(/^\d{1,2}/); if(k&&n) m[k]=Number(n[0]); }); abHead=null; continue; }
   for(let j=0;j<cells.length-1;j++){ const k=HBW_AB[norm(cells[j]).slice(0,3)]; if(k&&/^[a-zA-Z]{3}$/.test(cells[j])&&/^\d{1,2}$/.test(cells[j+1])) m[k]=Number(cells[j+1]); }
   continue; }
  if(!m.type&&/^[*_][^*_].*[*_]$/.test(l)){ const t=hbwText(l.replace(/^[*_]+|[*_]+$/g,'')); const [a,...rest]=t.split(','); const words=a.split(/\s+/); let size='', ty=[];
   for(const w of words){ const s=HBW_SIZE[norm(w)]; if(s&&!size) size=s; else ty.push(w); }
   if(size||rest.length){ if(size) m.size=size; let tt=ty.join(' ').trim(); const base=norm(tt.split('(')[0].trim()); if(HBW_TYPE[base]) tt=HBW_TYPE[base]+tt.slice(tt.split('(')[0].trim().length); m.type=tt.charAt(0).toUpperCase()+tt.slice(1); const al=rest.join(',').trim(); m.align=HBW_ALIGN[norm(al)]||(al.charAt(0).toUpperCase()+al.slice(1)); continue; } }
  /* pares **Clave** valor (pueden venir varios en una línea, como en las fichas 2024) */
  const kv=[...l.matchAll(/\*\*([^*]+?)\*\*\s*((?:(?!\*\*).)*)/g)];
  if(kv.length&&/^\*\*[^*]/.test(l)){ let any=false; for(const [,k,v] of kv) if(kvSet(k,v)) any=true; if(any) continue; }
  /* rasgos: ***Nombre.*** texto  |  **Nombre.** texto  |  *Nombre.* texto */
  const tr=l.match(/^(\*{1,3}|_{1,3})\s*([^*_]{1,80}?)[.:]?\s*\1\s*[.:]?\s*(.*)$/);
  if(tr&&tr[2]){ last={name:hbwText(tr[2]).replace(/\.$/,''),desc:hbwText(tr[3])}; m[sec].push(last); continue; }
  if(last){ last.desc=(last.desc+' '+hbwText(l)).trim(); }
  else if(m.name) m[sec].push({name:'',desc:hbwText(l)}); }
 for(const [s] of CF_SECS) m[s]=m[s].map(x=>x.name?(x.desc?`${x.name}: ${x.desc}`:x.name+'.'):x.desc).filter(Boolean);
 if(!m.type) m.type='Monstruosidad'; if(!CR_XP[m.cr]) m.cr=String(m.cr||'1');
 return m.name?m:null; }
function hbwParse(text){ text=String(text||'').replace(/\r/g,''); return hbwBlocks(text).map(b=>{ const m=hbwMonster(b.body); return m?{m,img:hbwImg(text,b)}:null; }).filter(Boolean); }
function hbwId(s){ const u=String(s||'').trim(); const m=u.match(/homebrewery\.naturalcrit\.com\/(?:share|print|source|download|api\/fetch)\/([A-Za-z0-9_-]{6,64})/i)||u.match(/^([A-Za-z0-9_-]{10,64})$/); return m?m[1]:''; }
async function hbwFetch(id){ const r=await fetch(API_BASE+'/hb?id='+encodeURIComponent(id)); let j=null; try{ j=await r.json(); }catch(e){} if(!r.ok||!j||typeof j.text!=='string') throw new Error((j&&j.error)||'No pude bajar ese brew.'); return j; }
function hbwImport(dest){ dest=dest==='npc'?'npc':'mon'; let found=[];
 const md=modal({title:'Importar desde Homebrewery',wide:true,body:`<p class="muted" style="margin:0 0 8px">Pegá el enlace para <b>compartir</b> del brew (el que tiene <span class="mono">/share/</span>) o directamente el texto. Busco los bloques de estadísticas de criaturas y PNJ.</p>
  <textarea class="inp" id="hbwIn" rows="4" placeholder="https://homebrewery.naturalcrit.com/share/…  o el texto del brew"></textarea>
  <div class="row" style="margin-top:8px"><button class="btn pri" id="hbwGo">${I.search} Buscar criaturas</button><span class="muted" id="hbwMsg" style="font-size:.86rem"></span></div>
  <div id="hbwRes" style="margin-top:12px"></div>`,
  foot:`<button class="btn" data-c>Cancelar</button><button class="btn pri" data-s disabled>${I.download||I.plus} Importar</button>`});
 const msg=t=>$('#hbwMsg',md.el).textContent=t||'';
 $('[data-c]',md.el).onclick=md.close;
 const draw=()=>{ $('#hbwRes',md.el).innerHTML=found.length?`<div class="row" style="justify-content:space-between;margin-bottom:6px"><b>${found.length} encontrada${found.length===1?'':'s'}</b><label class="muted" style="font-size:.85rem">Todas como <select class="sel" id="hbwAll" style="width:auto;padding:4px 8px"><option value="">—</option><option value="mon">Criatura</option><option value="npc">PNJ</option></select></label></div>
   <div class="list hbw-list">${found.map((x,i)=>`<div class="li hbw-li"><input type="checkbox" data-hk="${i}" ${x.on?'checked':''} aria-label="Importar ${esc(x.m.name)}">${x.img?`<img src="${esc(x.img)}" alt="" class="hbw-img" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">`:''}<div style="min-width:0;flex:1"><b>${esc(x.m.name)}</b><div class="muted" style="font-size:.82rem">${esc(x.m.size)} ${esc(x.m.type.toLowerCase())} · VD ${esc(x.m.cr)} · CA ${x.m.ac} · ${x.m.hp} PG · ${x.m.actions.length} acciones</div></div><select class="sel" data-hd="${i}" style="width:auto" aria-label="Importar como"><option value="mon" ${x.dest==='mon'?'selected':''}>Criatura</option><option value="npc" ${x.dest==='npc'?'selected':''}>PNJ</option></select></div>`).join('')}</div>
   <p class="muted" style="font-size:.82rem;margin:8px 0 0">Los PNJ se crean con su ficha de combate (queda también en el bestiario como homebrew) y con la imagen que tenga el brew. Las distancias en pies se pasan a metros.</p>`:''; $('[data-s]',md.el).disabled=!found.some(x=>x.on); };
 $('#hbwGo',md.el).onclick=async()=>{ const raw=$('#hbwIn',md.el).value.trim(); if(!raw){ $('#hbwIn',md.el).focus(); return; }
  let text=raw; const id=hbwId(raw);
  if(id){ msg('Bajando el brew…'); try{ const j=await hbwFetch(id); text=j.text; }catch(e){ msg(''); found=[]; draw(); $('#hbwRes',md.el).innerHTML=`<div class="empty" style="text-align:left"><b>No pude bajarlo.</b> ${esc(e.message)}<br>Otra forma: en Homebrewery abrí el brew, tocá <b>Compartir → Ver fuente</b>, copiá todo el texto y pegalo acá.</div>`; return; } }
  else if(/^https?:\/\//i.test(raw)){ msg('Ese enlace no es de Homebrewery. Usá el de compartir o pegá el texto.'); return; }
  found=hbwParse(text).map(x=>Object.assign(x,{on:true,dest})); msg(found.length?'':'No encontré bloques de estadísticas en ese texto.'); draw(); };
 md.el.addEventListener('change',e=>{ const t=e.target; if(t.dataset.hk!=null){ found[+t.dataset.hk].on=t.checked; draw(); } else if(t.dataset.hd!=null) found[+t.dataset.hd].dest=t.value; else if(t.id==='hbwAll'&&t.value){ found.forEach(x=>x.dest=t.value); draw(); } });
 $('[data-s]',md.el).onclick=()=>{ const sel=found.filter(x=>x.on); let nm=0, nn=0;
  for(const x of sel){ const m=x.m; if(x.img) m.img=x.img; if(x.dest==='npc') m.tags=[...m.tags,'PNJ']; Store.put('monsters',m); nm++;
   if(x.dest==='npc'){ Store.put('npcs',{id:uid(),name:m.name,species:m.type.split('(')[0].trim(),role:'',att:'neutral',location:'',faction:'',appearance:'',personality:'',quirk:'',motive:'',secret:'',notes:'Importado de Homebrewery.',template:m.id,fav:false,img:x.img||''}); nn++; } }
  md.close(); toast(nn?`Importé ${nn} PNJ${nm>nn?` y ${nm-nn} criatura${nm-nn===1?'':'s'}`:''}.`:`Importé ${nm} criatura${nm===1?'':'s'} al bestiario.`); counts&&counts(); render(true); };
 setTimeout(()=>$('#hbwIn',md.el)?.focus(),60); }
