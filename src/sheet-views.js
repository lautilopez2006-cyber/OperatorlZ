/* ===== Tres versiones de la ficha: Editar, Jugar (guía compacta) y Hoja clásica ===== */
const SHEET_MODES=[['editar','Editar',()=>I.edit],['jugar','Jugar',()=>I.d20],['hoja','Hoja clásica',()=>I.book]];
function modeSeg(ch,mode,ed){ return `<div class="mseg" role="tablist" aria-label="Versión de la ficha">${SHEET_MODES.filter(m=>ed||m[0]!=='editar').map(([k,t,ic])=>`<a href="#ficha/${ch.id}/${k}" class="${k===mode?'on':''}" role="tab" aria-selected="${k===mode}">${ic()}<span>${t}</span></a>`).join('')}</div>`; }
const _vFichaEdit=vFicha;
vFicha=function(v){
 const sub=(FICHA.arg||'').split('/')[1]||'';
 const ch=Store.data.characters[FICHA.id];
 if(!ch||ch._lvl==='sum'||sub==='lore') return _vFichaEdit(v);
 const ed=Camp.canEdit(ch);
 let mode=['editar','jugar','hoja'].includes(sub)?sub:lsGet('oz:sheetMode:'+ch.id,ed?'editar':'jugar');
 if(!ed&&mode==='editar') mode='jugar';
 lsSet('oz:sheetMode:'+ch.id,mode);
 if(mode==='editar'){ _vFichaEdit(v); const act=$('.sh-act',v); if(act) act.insertAdjacentHTML('afterbegin',modeSeg(ch,mode,ed)); return; }
 if(migrateChar(ch)&&ed){ applyDerived(ch,charRules(ch)); Store.put('characters',ch); }
 const R=charRules(ch); applyDerived(ch,R);
 if(mode==='jugar') vPlay(v,ch,R,ed); else vClassic(v,ch,R,ed);
};
const rollB=(expr,label,txt,cls='')=>`<b class="roll ${cls}" data-roll="${esc(expr)}" data-label="${esc(label)}">${txt}</b>`;
const d20=n=>'1d20'+(n>=0?'+':'')+n;
function spellOf(n){ return allSpells().find(s=>s.name===n)||{name:n}; }
function attackRows(ch,R){ const out=[];
 for(const e of ch.weapons||[]){ const x=weaponLines(ch,R,e); if(!x) continue; const name=e.n||x.w.name;
  x.lines.forEach((l,i)=>out.push({name,sub:i===0?'':l.title.replace(/\s*\(.*$/,'').replace('Bajo el efecto de ','').replace(/ \/ Shillelagh/,''),title:l.title,atk:l.atk,dmg:l.dmg,type:l.type,first:i===0,notes:i===0?x.notes:[]})); }
 const ua=R.martial&&R.ab.dex.mod>R.ab.str.mod?'dex':'str', ud=R.martial||(R.style==='Lucha sin armas'?'1d6':'1');
 out.push({name:'Golpe sin armas',sub:'',title:`Golpe (basado en ${AB_SHORT[ua]})`,atk:R.ab[ua].mod+R.pb,dmg:[{die:ud,m:R.ab[ua].mod,label:''}],type:'contundente',first:true,notes:[]});
 for(const a of (ch.attacks||[]).filter(a=>a.n)) out.push({name:a.n,sub:'',title:a.n,atk:Number(String(a.b||'0').replace('+',''))||0,dmg:a.d?[{die:a.d,m:0,label:''}]:[],type:'',first:true,notes:[],raw:1});
 return out; }
function sheetHeadView(ch,R,mode,ed){
 const camp=ch.camp&&Auth.camp(ch.camp), isDM=camp&&camp.role==='dm', back=Camp.isMine(ch)?'jugador':'personajes';
 return `<div class="panel sh-head pv-head"><button class="btn ghost icon" data-go="${back}" aria-label="Volver">${I.back}</button><div class="av sh-av" style="background:${esc(ch.color||'#d6a44c')}">${esc((ch.name||'?')[0])}</div>
  <div class="sh-id"><h2 class="pv-name">${esc(ch.name||'Sin nombre')}${ch.nick?` <small>“${esc(ch.nick)}”</small>`:''}</h2><div class="sh-meta"><span>${esc([ch.species,R.cl&&`${ch.cls} ${R.L}${ch.sub?' · '+ch.sub:''}`,ch.bg].filter(Boolean).join(' · '))}</span>${ownerLabel(ch)?`<span>${I.user} ${esc(ownerLabel(ch))}</span>`:''}${camp?`<span>${I.flag} ${esc(camp.name)}${isDM?' · sos el DM':''}</span>`:''}</div></div>
  <div class="sh-act">${modeSeg(ch,mode,ed)}<button class="btn sm" data-go="ficha/${ch.id}/lore">${I.book} Lore</button>${mode==='hoja'?`<button class="btn sm" id="csPrint">${I.download||''} Imprimir o PDF</button>`:''}${(isDM||Camp.isParty(ch))&&mode==='jugar'?`<button class="btn sm" id="shCombat">${I.swords} Al combate</button>`:''}</div></div>`;
}

/* ---------- Jugar: guía compacta para la mesa ---------- */
function vPlay(v,ch,R,ed){
 const hp=Number(ch.hp??R.max), pct=clamp(hp/R.max*100,0,100), col=pct<30?'var(--bad)':pct<60?'var(--warn)':'var(--ok)';
 const spd=[['w','camina'],['f','vuela'],['s','nada'],['c','trepa']].filter(([k])=>R.spd[k]).map(([k,t],i)=>i?`${t} ${mtr(R.spd[k])}`:mtr(R.spd[k])).join(' · ');
 const atks=attackRows(ch,R);
 const slotPips=R.pact?`<div class="pl-slot"><span>Pacto nv ${R.pact.lv}</span>${Array.from({length:R.pact.n},(_,i)=>`<button class="pip ${i<(ch.pactU||0)?'used':''}" data-pact="${i}" ${ed?'':'disabled'} aria-label="Espacio de pacto"></button>`).join('')}</div>`
  :R.slots.map((n,i)=>{ const l=i+1,u=(ch.slotsU||{})[l]||0; return `<div class="pl-slot"><span>Nv ${l}</span>${Array.from({length:n},(_,j)=>`<button class="pip ${j<u?'used':''}" data-slot="${l}:${j}" ${ed?'':'disabled'} aria-label="Espacio de nivel ${l}"></button>`).join('')}</div>`; }).join('');
 const cantrips=(ch.cantrips||[]).map(n=>{ const s=spellOf(n), dice=(s.desc||'').match(/\b\d+d\d+/); return `<span class="pl-sp" ${s.id?`data-entry="spell:${esc(s.id)}"`:''}><b>${esc(n)}</b>${dice?rollB(dice[0],n,dice[0],'mini'):''}</span>`; }).join('');
 const byLv={}; for(const n of ch.spellsL||[]){ const s=spellOf(n); (byLv[s.level||1]=byLv[s.level||1]||[]).push(s); }
 const clsFeats=R.cl?R.cl.feats.filter(f=>f[0]<=R.L&&!/^Elige subclase/.test(f[2])):[];
 const subFeats=R.cl&&R.cl.sub&&ch.sub===R.cl.sub.name?R.cl.sub.feats.filter(f=>f[0]<=R.L):[];
 const traits=[...(R.choice&&ch.clsOpt&&!R.choice.free?[[`${R.choice.name}: ${ch.clsOpt}`,R.choice.opts[ch.clsOpt],ch.cls]]:[]),...(R.style?[[`Estilo: ${R.style}`,FIGHT_STYLES[R.style],ch.cls]]:[]),
  ...clsFeats.filter(f=>!(R.choice&&f[1]===R.choice.name)&&!/^Mejora de característica/.test(f[1])).map(f=>[f[1],f[2],`${ch.cls} ${f[0]}`]),...subFeats.map(f=>[f[1],f[2],ch.sub]),
  ...(ch.lineage&&R.sp&&R.sp.lin?[[ch.lineage,R.sp.lin.fmt?R.sp.lin.fmt(ch.lineage,R.sp.lin.opts[ch.lineage]):R.sp.lin.opts[ch.lineage],ch.species]]:[]),
  ...speciesTraits(ch.species).filter(t=>!/^Linaje|^Legado|^Ascendencia (dracónica|gigante)/.test(t[0])).map(t=>[t[0],t[1],ch.species]),...R.feats.map(f=>[f.name,featDesc(f.name),'Dote'])];
 v.innerHTML=`<div class="wrap sheet play">${sheetHeadView(ch,R,'jugar',ed)}
 <div class="pl-top">
  <section class="pl-hp panel"><div class="pl-hp-n"><span class="mono" style="color:${col}">${hp}</span><small>/ ${R.max}</small>${ch.tmp?`<em>+${ch.tmp} temp</em>`:''}</div>
   <div class="hpbar" style="height:8px"><i style="width:${pct}%;background:${col}"></i></div>
   ${ed?`<div class="pl-hp-b"><input class="inp mono" id="hpAmt" type="number" min="0" placeholder="0" aria-label="Cantidad"><button class="btn sm danger" data-hp="dmg">Daño</button><button class="btn sm" data-hp="heal">Curar</button><button class="btn sm ghost" data-hp="tmp">Temp</button></div>
   <div class="pl-rest"><button class="btn sm ghost" data-rest="short">Desc. corto</button><button class="btn sm ghost" data-rest="long">Desc. largo</button></div>`:''}
   ${hp<=0?`<div class="pl-ds"><span>Muerte</span>${[0,1,2].map(i=>`<button class="dsb ok ${(ch.ds&&ch.ds.s>i)?'on':''}" data-ds="s:${i}" ${ed?'':'disabled'}></button>`).join('')}<i></i>${[0,1,2].map(i=>`<button class="dsb bad ${(ch.ds&&ch.ds.f>i)?'on':''}" data-ds="f:${i}" ${ed?'':'disabled'}></button>`).join('')}${rollB('1d20','Salvación de muerte','d20','mini')}</div>`:''}
  </section>
  <div class="pl-tiles">
   <div class="pl-t big"><small>CA</small><b class="mono">${R.ac}</b>${R.acShield!=null&&!ch.acO?`<em>${ch.shieldOn?`sin escudo ${R.acNo}`:`con escudo ${R.acShield}`}</em>`:''}</div>
   <div class="pl-t"><small>Iniciativa</small>${rollB(d20(R.init),'Iniciativa · '+(ch.name||''),sgn(R.init),'mono')}</div>
   <div class="pl-t"><small>Velocidad</small><b class="mono sm">${spd}</b></div>
   <div class="pl-t"><small>Competencia</small><b class="mono">+${R.pb}</b></div>
   <div class="pl-t"><small>Percepción pasiva</small><b class="mono">${R.pp}</b></div>
   ${R.castAb?`<div class="pl-t"><small>CD conjuros</small><b class="mono">${R.spDC}</b></div><div class="pl-t"><small>Ataque conjuro</small>${rollB(d20(R.spAtk),'Ataque de conjuro',sgn(R.spAtk),'mono')}</div>`:''}
   <button class="pl-t pl-insp ${ch.insp?'on':''}" id="shInsp" ${ed?'':'disabled'} aria-pressed="${!!ch.insp}"><small>Inspiración</small>${I.star}</button>
  </div>
 </div>
 <div class="pl-abs">${AB_KEYS.map(k=>{ const a=R.ab[k], s=R.saves[k]; return `<div class="pl-ab"><small>${AB_SHORT[k]}</small>${rollB(d20(a.mod),'Prueba de '+AB_NAME[k],sgn(a.mod),'mono')}<span class="sc">${a.total}</span>${rollB(d20(s.val),'Salvación de '+AB_NAME[k],`${s.prof?'●':'○'} salv ${sgn(s.val)}`,'sv '+(s.prof?'p':''))}</div>`; }).join('')}</div>
 ${(ch.conds||[]).length||ed?`<div class="pl-conds">${CONDITIONS.filter(k=>ed||(ch.conds||[]).includes(k[0])).map(k=>`<button class="chip sm ${(ch.conds||[]).includes(k[0])?'on':''}" data-cond="${esc(k[0])}" title="${esc(k[1])}" ${ed?'':'disabled'}>${k[0]}</button>`).join('')}${ch.exh?`<span class="tag">Agotamiento ${ch.exh}</span>`:''}</div>`:''}
 <div class="pl-grid">
  <div class="pl-col">
   <section class="panel"><h3 class="h3">Ataques</h3><div class="pl-atks">${atks.map(a=>`<div class="pl-atk ${a.first?'':'alt'}"><div class="pl-an">${a.first?`<b>${esc(a.name)}</b>`:`<span class="muted">↳ ${esc(a.sub)}</span>`}</div>${rollB(d20(a.atk),a.name,sgn(a.atk),'hit')}<div class="pl-dm">${a.dmg.map(dm=>`${rollB(rollExpr(dm.die,dm.m),'Daño · '+a.name,dmgStr(dm.die,dm.m),'dmg')}${dm.label?`<small>${dm.label}</small>`:''}`).join('<span class="muted">/</span>')} <small class="muted">${esc(a.type.replace(/^de /,''))}</small></div></div>`).join('')}</div></section>
   <section class="panel"><h3 class="h3">Habilidades</h3><div class="pl-sks">${SKILLS.map(([k,n,ab])=>{ const s=R.skills[k]; return `<div class="pl-sk ${s.prof?'p':''} ${s.exp?'e':''}" title="${esc(s.parts.join(', '))}"><span>${s.exp?'◉':s.prof?'●':'○'}</span><span class="nm">${n}</span>${rollB(d20(s.val),n,sgn(s.val),'mono')}</div>`; }).join('')}</div></section>
  </div>
  <div class="pl-col">
   ${R.cantripMax||R.prepMax||(ch.cantrips||[]).length||(ch.spellsL||[]).length?`<section class="panel"><div class="phead"><h3 class="h3">Conjuros</h3>${R.castAb?`<span class="muted mono" style="font-size:.85rem">CD ${R.spDC} · ${sgn(R.spAtk)}</span>`:''}</div>
    ${slotPips?`<div class="pl-slots">${slotPips}</div>`:''}
    ${cantrips?`<div class="eyebrow">Trucos</div><div class="pl-sps">${cantrips}</div>`:''}
    ${Object.keys(byLv).sort((a,b)=>a-b).map(l=>`<div class="eyebrow">Nivel ${l}</div><div class="pl-sps">${byLv[l].map(s=>`<span class="pl-sp" ${s.id?`data-entry="spell:${esc(s.id)}"`:''}><b>${esc(s.name)}</b>${s.conc?'<small>C</small>':''}${s.ritual?'<small>R</small>':''}${ed?`<button class="btn sm ghost" data-cast="${esc(s.name)}" data-lv="${s.level||1}">Lanzar</button>`:''}</span>`).join('')}</div>`).join('')}
   </section>`:''}
   <section class="panel"><h3 class="h3">Rasgos</h3><div class="pl-trs">${traits.map(([n,d,src])=>`<details><summary><b>${esc(n)}</b> <small class="src">${esc(src||'')}</small></summary><div>${esc(d||'')}</div></details>`).join('')||'<p class="muted">Sin rasgos cargados.</p>'}</div></section>
   <section class="panel"><h3 class="h3">Equipo</h3><div class="pl-coins">${COINS.filter(([k])=>(ch.coins||{})[k]).map(([k,t])=>`<span><b class="mono">${ch.coins[k]}</b> ${t}</span>`).join('')||'<span class="muted">Sin monedas</span>'}</div>
    <div class="pl-items">${[...(ch.armor?[[ARMOR[ch.armor].name,1,'puesta']]:[]),...(ch.hasShield?[['Escudo',1,ch.shieldOn?'empuñado':'']]:[]),...(ch.items||[]).filter(i=>i.n).map(i=>[i.n,i.q,i.note])].map(([n,q,no])=>`<span>${q&&q!=1?`<b>${q}×</b> `:''}${esc(n)}${no?` <small class="muted">${esc(no)}</small>`:''}</span>`).join('')}</div></section>
  </div>
 </div></div>`;
 bindViewActions(v,ch,R,ed);
}
function bindViewActions(v,ch,R,ed){
 const root=$('.sheet',v);
 $('#csPrint',v)?.addEventListener('click',()=>window.print());
 $('#shCombat',v)?.addEventListener('click',()=>{ const cs=CS(); if(cs.list.find(k=>k.ref===ch.id)){ toast('Ya está en el combate.'); return; } cs.list.push({id:uid(),name:ch.name||'PJ',kind:'pj',ref:ch.id,init:null,dex:R.ab.dex.mod,ac:R.ac,hp:ch.hp??R.max,max:R.max,tmp:ch.tmp||0,conds:[],conc:false,ds:{s:0,f:0},level:R.L}); clog(`Se une ${ch.name}`); saveCombat(); toast(`${ch.name} entra al combate.`); });
 if(!ed) return;
 const rr=()=>{ const y=window.scrollY; applyDerived(ch,charRules(ch)); Store.put('characters',ch); render(true); requestAnimationFrame(()=>window.scrollTo(0,y)); };
 root.addEventListener('click',e=>{ const t=e.target.closest('button'); if(!t||t.disabled) return; if(t.dataset.cast) e.stopPropagation(); sheetAct(t,ch,R,rr,root); });
 root.addEventListener('keydown',e=>{ if(e.target.id==='hpAmt'&&e.key==='Enter'){ e.preventDefault(); $('[data-hp="dmg"]',root).click(); } });
}

/* ---------- Hoja clásica ---------- */
function vClassic(v,ch,R,ed){
 const f=(label,val,cls='')=>`<div class="cs-f ${cls}"><div class="cs-v">${val||'&nbsp;'}</div><label>${label}</label></div>`;
 const bub=on=>`<i class="cs-b ${on?'on':''}"></i>`;
 const box=(title,body,cls='')=>`<div class="cs-box ${cls}"><div class="cs-bd">${body}</div><label>${title}</label></div>`;
 const atks=attackRows(ch,R).filter(a=>!a.raw||a.name);
 const spd=mtr(R.spd.w)+(R.spd.f?` · vuelo ${mtr(R.spd.f)}`:'')+(R.spd.s?` · nado ${mtr(R.spd.s)}`:'')+(R.spd.c?` · trepar ${mtr(R.spd.c)}`:'');
 const clsFeats=R.cl?R.cl.feats.filter(x=>x[0]<=R.L&&!/^Elige subclase|^Mejora de característica/.test(x[1]+x[2])):[];
 const subFeats=R.cl&&R.cl.sub&&ch.sub===R.cl.sub.name?R.cl.sub.feats.filter(x=>x[0]<=R.L):[];
 const feats=[...(R.choice&&ch.clsOpt&&!R.choice.free?[[`${R.choice.name}: ${ch.clsOpt}`,R.choice.opts[ch.clsOpt]]]:[]),...(R.style?[[`Estilo de combate: ${R.style}`,FIGHT_STYLES[R.style]]]:[]),...clsFeats.filter(x=>!(R.choice&&x[1]===R.choice.name)).map(x=>[x[1],x[2]]),...subFeats.map(x=>[x[1],x[2]]),
  ...(ch.lineage&&R.sp&&R.sp.lin?[[ch.lineage,R.sp.lin.opts[ch.lineage]]]:[]),...speciesTraits(ch.species).filter(t=>!/^Linaje|^Legado|^Ascendencia (dracónica|gigante)/.test(t[0])),...R.feats.map(x=>[`Dote: ${x.name}`,featDesc(x.name)]),...(ch.traits?[['Notas',ch.traits]]:[])];
 const other=[`<b>Armaduras:</b> ${esc(R.armText)}`,`<b>Armas:</b> ${esc(R.wpnText||'—')}`,...(R.bg?[`<b>Herramientas:</b> ${esc(R.bg.tool)}`]:[]),`<b>Idiomas:</b> ${esc(ch.langs||'Común')}`,...(R.dv?[`<b>Visión en la oscuridad:</b> ${R.dv} m`]:[]),`<b>Tipo:</b> ${esc(R.type||'—')} · <b>Tamaño:</b> ${esc(R.size||'—')}`];
 const items=[...(ch.armor?[ARMOR[ch.armor].name]:[]),...(ch.hasShield?['Escudo']:[]),...(ch.weapons||[]).map(e=>e.n||(WEAPONS[e.w]||{}).name).filter(Boolean),...(ch.items||[]).filter(i=>i.n).map(i=>(i.q&&i.q!=1?i.q+'× ':'')+i.n)];
 const isCaster=R.cantripMax||R.prepMax||(ch.cantrips||[]).length||(ch.spellsL||[]).length;
 const byLv={}; for(const n of ch.spellsL||[]){ const s=spellOf(n); (byLv[s.level||1]=byLv[s.level||1]||[]).push(s.name); }
 const slotsFor=l=>R.pact?(l===R.pact.lv?R.pact.n:0):(R.slots[l-1]||0);
 const usedFor=l=>R.pact?(l===R.pact.lv?(ch.pactU||0):0):((ch.slotsU||{})[l]||0);
 v.innerHTML=`<div class="wrap sheet classic">${sheetHeadView(ch,R,'hoja',ed)}
 <div class="cs-wrap">
 <div class="cs-page">
  <header class="cs-top">
   <div class="cs-namebox"><div class="cs-v cs-name">${esc(ch.name||'')}</div><label>Nombre del personaje${ch.nick?` · “${esc(ch.nick)}”`:''}</label></div>
   <div class="cs-info">${f('Clase y nivel',esc(`${ch.cls||''} ${R.L}${ch.sub?' ('+ch.sub+')':''}`))}${f('Trasfondo',esc(ch.bg||''))}${f('Jugador',esc(ownerLabel(ch)||ch.player||''))}${f('Especie',esc((ch.species||'')+(ch.lineage?' ('+ch.lineage+')':'')))}${f('Alineamiento',esc(ch.align||''))}${f('Dote de origen',esc(R.feats.map(x=>x.name).join(', ')))}</div>
  </header>
  <div class="cs-cols">
   <div class="cs-c1">
    <div class="cs-abwrap">
     <div class="cs-abs">${AB_KEYS.map(k=>`<div class="cs-ab"><label>${AB_NAME[k]}</label><div class="cs-mod">${rollB(d20(R.ab[k].mod),'Prueba de '+AB_NAME[k],sgn(R.ab[k].mod))}</div><div class="cs-score">${R.ab[k].total}</div></div>`).join('')}</div>
     <div class="cs-mid">
      <div class="cs-pill"><span class="cs-circ">${ch.insp?'★':''}</span><label>Inspiración</label></div>
      <div class="cs-pill"><span class="cs-circ">+${R.pb}</span><label>Bonificador por competencia</label></div>
      ${box('Tiradas de salvación',AB_KEYS.map(k=>`<div class="cs-li">${bub(R.saves[k].prof)}<u>${rollB(d20(R.saves[k].val),'Salvación de '+AB_NAME[k],sgn(R.saves[k].val))}</u><span>${AB_NAME[k]}</span></div>`).join(''))}
      ${box('Habilidades',SKILLS.map(([k,n,a])=>`<div class="cs-li">${bub(R.skills[k].prof)}${R.skills[k].exp?'<i class="cs-b on x"></i>':''}<u>${rollB(d20(R.skills[k].val),n,sgn(R.skills[k].val))}</u><span>${n} <small>(${AB_SHORT[a]})</small></span></div>`).join(''))}
     </div>
    </div>
    <div class="cs-pill wide"><span class="cs-circ">${R.pp}</span><label>Sabiduría (Percepción) pasiva</label></div>
    ${box('Otras competencias e idiomas',other.map(x=>`<p>${x}</p>`).join(''),'grow')}
   </div>
   <div class="cs-c2">
    <div class="cs-trio"><div class="cs-shield"><div class="cs-v">${R.ac}</div><label>Clase de armadura</label>${R.acShield!=null&&!ch.acO?`<small>${ch.shieldOn?'con escudo':'+2 con escudo'}</small>`:''}</div>
     <div class="cs-sq"><div class="cs-v">${rollB(d20(R.init),'Iniciativa',sgn(R.init))}</div><label>Iniciativa</label></div>
     <div class="cs-sq"><div class="cs-v sm">${spd}</div><label>Velocidad</label></div></div>
    <div class="cs-box cs-hp"><div class="cs-hpmax">Puntos de golpe máximos <b>${R.max}</b></div><div class="cs-bd big">${Number(ch.hp??R.max)}</div><label>Puntos de golpe actuales</label></div>
    <div class="cs-box cs-hp sm"><div class="cs-bd">${ch.tmp||'&nbsp;'}</div><label>Puntos de golpe temporales</label></div>
    <div class="cs-duo">${box('Dados de golpe',`<div class="cs-hd">Total <b>${R.L}d${R.cl?R.cl.hd:8}</b></div>`)}
     ${box('Salvaciones de muerte',`<div class="cs-ds"><span>Éxitos</span>${[0,1,2].map(i=>bub(ch.ds&&ch.ds.s>i)).join('')}</div><div class="cs-ds"><span>Fallos</span>${[0,1,2].map(i=>bub(ch.ds&&ch.ds.f>i)).join('')}</div>`)}</div>
    ${box('Ataques y lanzamiento de conjuros',`<table class="cs-atk"><thead><tr><th>Nombre</th><th>Bon. ataque</th><th>Daño / tipo</th></tr></thead><tbody>${atks.slice(0,9).map(a=>`<tr><td>${esc(a.first?a.name:'↳ '+a.sub)}</td><td>${rollB(d20(a.atk),a.name,sgn(a.atk))}</td><td>${a.dmg.map(dm=>rollB(rollExpr(dm.die,dm.m),'Daño · '+a.name,dmgStr(dm.die,dm.m))+(dm.label?` <small>(${dm.label})</small>`:'')).join(' / ')} ${esc(a.type.replace(/^de /,''))}</td></tr>`).join('')}</tbody></table>
     ${R.castAb?`<p class="cs-note">Conjuros: CD ${R.spDC}, ataque ${sgn(R.spAtk)} (${AB_NAME[R.castAb]}).${(ch.cantrips||[]).length?' Trucos: '+esc(ch.cantrips.join(', '))+'.':''}</p>`:''}`,'grow')}
    ${box('Equipo',`<div class="cs-eq"><div class="cs-coins">${COINS.map(([k,t])=>`<div><label>${t}</label><span>${(ch.coins||{})[k]||0}</span></div>`).join('')}</div><div class="cs-items">${items.map(esc).join(', ')||'&nbsp;'}</div></div>`,'grow')}
   </div>
   <div class="cs-c3">
    ${box('Rasgos de personalidad',esc(ch.pers||''),'txt')}${box('Ideales',esc(ch.ideals||''),'txt s')}${box('Vínculos',esc(ch.bonds||''),'txt s')}${box('Defectos',esc(ch.flaws||''),'txt s')}
    ${box('Rasgos y atributos',feats.map(([n,d])=>`<p><b>${esc(n)}.</b> ${esc(d||'')}</p>`).join(''),'grow feats')}
   </div>
  </div>
 </div>
 <div class="cs-page cs-p2">
  <header class="cs-top">
   <div class="cs-namebox"><div class="cs-v cs-name">${esc(ch.name||'')}</div><label>Nombre del personaje</label></div>
   <div class="cs-info">${f('Edad',esc(ch.age||''))}${f('Altura',esc(ch.height||''))}${f('Peso',esc(ch.weight||''))}${f('Ojos',esc(ch.eyes||''))}${f('Piel',esc(ch.skin||''))}${f('Pelo',esc(ch.hair||''))}</div>
  </header>
  <div class="cs-p2g">
   ${box('Apariencia',esc(ch.look||''),'txt tall')}${box('Aliados y organizaciones',esc(ch.allies||''),'txt tall')}
   ${box('Historia del personaje',esc(ch.story||''),'txt story')}
   ${box('Objetivos y notas',esc(ch.lNotes||''),'txt tall')}${box('Tesoro y otros objetos',esc([...(ch.items||[]).filter(i=>i.note).map(i=>i.n+': '+i.note),ch.invNotes||''].filter(Boolean).join(' · ')),'txt tall')}
  </div>
 </div>
 ${isCaster?`<div class="cs-page cs-p3">
  <header class="cs-top">
   <div class="cs-namebox"><div class="cs-v cs-name">${esc(ch.cls||'')}</div><label>Clase lanzadora de conjuros</label></div>
   <div class="cs-info three">${f('Característica',R.castAb?AB_NAME[R.castAb]:'—')}${f('CD de salvación',R.spDC??'—')}${f('Bonificador de ataque',R.spAtk!=null?sgn(R.spAtk):'—')}</div>
  </header>
  <div class="cs-spg">
   ${[0,1,2,3,4,5,6,7,8,9].map(l=>{ const list=l?(byLv[l]||[]):(ch.cantrips||[]); const tot=l?slotsFor(l):0; if(l>1&&!tot&&!list.length) return ''; return `<div class="cs-spl"><div class="cs-splh"><span class="cs-lv">${l}</span><span>${l?`Espacios ${tot}${tot?' · gastados '+usedFor(l):''}`:'Trucos'}</span></div>${list.map(n=>`<div class="cs-spi">${l?bub(true):''}<span>${esc(n)}</span></div>`).join('')}${Array.from({length:Math.max(0,(l?4:3)-list.length)},()=>`<div class="cs-spi blank">${l?bub(false):''}<span>&nbsp;</span></div>`).join('')}</div>`; }).join('')}
  </div>
 </div>`:''}
 </div></div>`;
 bindViewActions(v,ch,R,false);
}
