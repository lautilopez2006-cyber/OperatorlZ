/* ===== Ficha de personaje v2: todo se calcula a partir de clase, nivel, especie y trasfondo ===== */
I.camera=ic('<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>'); I.level=ic('<path d="M12 19V5M5 12l7-7 7 7"/>');
/* Cada objeto y arma tiene un id único y estable: sin id, o con id repetido, borrar o editar uno tocaba a otro */
function fixInvIds(c){ let ch=false; for(const k of ['items','weapons']){ if(!Array.isArray(c[k])) continue; const seen=new Set(); c[k]=c[k].map(x=>{ if(!x||typeof x!=='object') return x; if(!x.id||seen.has(x.id)){ ch=true; x=Object.assign({},x,{id:uid()}); } seen.add(x.id); return x; }); } return ch; }
function migrateChar(c){
 const idf=fixInvIds(c);
 if(c.v===2) return idf;
 c.base=c.base||{}; for(const k of AB_KEYS) if(c.base[k]==null) c.base[k]=Number(c[k])||10;
 c.bgAsi=c.bgAsi||{}; c.cantrips=c.cantrips||[]; c.spellsL=c.spellsL||[]; c.weapons=c.weapons||[]; c.items=c.items||[];
 if(c.sk){ c.xSk=Object.keys(c.sk).filter(k=>c.sk[k]>0); c.exp=Object.keys(c.sk).filter(k=>c.sk[k]>1); delete c.sk; }
 if(c.max&&!c.maxO&&!c.v) c.maxO=Number(c.max)||'';
 if(c.ac&&!c.acO&&!c.v&&!c.armor) c.acO=Number(c.ac)||'';
 if(c.spells&&!c.spellNotes){ c.spellNotes=c.spells; delete c.spells; }
 if(c.gear&&!c.invNotes){ c.invNotes=c.gear; delete c.gear; }
 if(c.hooks&&!c.lNotes){ c.lNotes=c.hooks; delete c.hooks; }
 c.v=2; return true;
}
function applyDerived(c,R){ c.ac=R.ac; c.max=R.max; for(const k of AB_KEYS) c[k]=R.ab[k].total; c.saves=Object.fromEntries(AB_KEYS.map(k=>[k,R.saves[k].prof])); c.speed=mtr(R.spd.w); if(c.hp===''||c.hp==null) c.hp=R.max; }
function newChar(o={}){ return Object.assign({id:uid(),v:2,name:'',nick:'',player:'',species:'',lineage:'',cls:'',sub:'',clsOpt:'',style:'',level:1,bg:'',feat:'',feat2:'',base:{str:10,dex:10,con:10,int:10,wis:10,cha:10},bgAsi:{},asi:{},clsSk:[],spSk:[],featSk:[],xSk:[],exp:[],hp:'',tmp:0,hpAdj:0,armor:'',shieldOn:false,hasShield:false,acAdj:0,weapons:[],items:[],coins:{},cantrips:[],spellsL:[],slotsU:{},pactU:0,conds:[],exh:0,ds:{s:0,f:0},insp:false,langs:'',color:PC_COLORS[(Store.listAll?Store.listAll('characters').length:0)%8]},o); }
charCalc=function(c){ try{ const R=charRules(c); return {pp:R.pp,pb:R.pb}; }catch(e){ return {pp:10,pb:2}; } };
/* El equipo inicial se agrega una sola vez (al crear el personaje). Queda marcado en kitDone. */
function starterKit(c){ const e=(CLASS_RULES[c.cls]||{}).equip; if(!e||c.kitDone) return false; c.kitDone=true;
 if(e.armor&&!c.armor) c.armor=e.armor; if(e.shield){ c.hasShield=true; c.shieldOn=true; }
 const have=new Set((c.weapons||[]).map(w=>w.w)); c.weapons=[...(c.weapons||[]),...e.w.filter((w,i,a)=>a.indexOf(w)===i&&!have.has(w)).map(w=>({id:uid(),w,mb:0}))];
 c.items=[...(c.items||[]),...e.items.map(([n,q])=>({id:uid(),n,q}))]; c.coins=Object.assign({},c.coins,{po:(Number((c.coins||{}).po)||0)+e.gp});
 return true; }

/* ----- Crear personaje: 1) quién es (especie, clase, nivel)  2) de dónde viene (trasfondo) ----- */
const classOptions=cur=>`<option value="">Elegí una clase</option><optgroup label="Manual del jugador">${CLASSES.map(k=>`<option ${k.name===cur?'selected':''}>${esc(k.name)}</option>`).join('')}</optgroup><optgroup label="Expansiones">${[ARTIFICER,BLOOD_HUNTER].map(k=>`<option ${k.name===cur?'selected':''}>${esc(k.name)}</option>`).join('')}</optgroup><optgroup label="Homebrew">${hbList('cls').map(k=>`<option value="${esc(k.name)}" ${k.name===cur?'selected':''}>${esc(k.name)} (homebrew)</option>`).join('')}${cur&&!classByName(cur)?`<option selected>${esc(cur)}</option>`:''}<option value="__otra">Crear clase homebrew…</option></optgroup>`;
/* Si eligen "Otra…" en especie o clase, pido el nombre y lo agrego como opción */
function bindOther(selEl,title,label){ let prev=selEl.value; selEl.addEventListener('change',()=>{ if(selEl.value!=='__otra'){ prev=selEl.value; return; }
 hbEditor(selEl.name==='cls'?'cls':'species',null,{},hd=>{ const n=hd&&hd.name; if(!n){ selEl.value=prev; return; } let o=[...selEl.options].find(x=>x.value===n); if(!o){ o=new Option(n+' (homebrew)',n); selEl.querySelector('option[value="__otra"]').before(o); } selEl.value=n; prev=n; selEl.dispatchEvent(new Event('change',{bubbles:true})); }); }); }
/* Tarjeta con todo lo que da un trasfondo */
function bgCard(n,on){ const b=BACKGROUNDS[n]; if(!b) return '';
 return `<button type="button" class="bgc ${on?'on':''}" data-bg="${esc(n)}"><b class="bgc-n">${esc(n)}</b><span class="bgc-d">${esc(b.desc||'')}</span>
  <span class="bgc-r"><i>Características</i> ${b.old?'Las que quieras':b.ab.map(k=>AB_NAME[k]).join(', ')} <small class="muted">(+2 y +1, o +1 a las tres)</small></span>
  <span class="bgc-r"><i>Dote de origen</i> ${b.feat?`${esc(b.feat)}<small class="muted"> · ${esc(featDesc(b.feat))}</small>`:'La que quieras'}</span>
  <span class="bgc-r"><i>Habilidades</i> ${bgSkText(b)}</span>
  <span class="bgc-r"><i>Herramienta</i> ${esc(b.tool)}</span>${b.langs?`
  <span class="bgc-r"><i>Idiomas</i> ${esc(b.langs)}</span>`:''}${b.trait?`
  <span class="bgc-r"><i>Rasgo</i> ${esc(b.trait[0])}<small class="muted"> · ${esc(b.trait[1])}</small></span>`:''}
  <span class="bgc-r"><i>Equipo</i> ${esc(b.equip||'')} <small class="muted">(o 50 po)</small></span></button>`; }
/* Fila corta para los de 5e: son muchos, el detalle completo se ve en Editar al elegirlo */
function bgRow(n,on){ const b=BACKGROUNDS[n]; return `<button type="button" class="bgr ${on?'on':''}" data-bg="${esc(n)}"><span class="bgr-h"><b>${esc(n)}</b> <small>${esc(b.en)}</small></span><span class="bgr-d">${esc(b.desc)}</span><span class="bgr-s">${bgSkText(b)}${b.tool!=='Ninguna'?' · '+esc(b.tool):''}</span></button>`; }
function bgPicker(cur,onPick,opts={}){
 const md=modal({title:opts.title||'Elegí el trasfondo',wide:true,body:`<p class="muted" style="margin:0 0 10px">El trasfondo es lo que hacía tu personaje antes de ser aventurero. Te da mejoras de características, una dote de origen, dos habilidades, una herramienta y equipo.</p>
  <input class="inp" id="bgQ" placeholder="Buscar trasfondo, habilidad o dote…" style="margin-bottom:8px"><div class="row bgf" id="bgF">${[['','Todos'],['24','Manual 2024'],['5e','5e y expansiones']].map(([k,t])=>`<button type="button" class="chip ${k?'':'on'}" data-bgf="${k}">${t}</button>`).join('')}</div><div id="bgL"></div>
  <button type="button" class="bgc ${cur==='Personalizado'?'on':''}" data-bg="Personalizado" style="margin-top:10px"><b class="bgc-n">Personalizado</b><span class="bgc-d">Lo armás vos: elegís tres características, una dote de origen, dos habilidades y una herramienta. Ideal para trasfondos de otros libros o de tu campaña.</span></button>`,
  foot:`${opts.back?`<button class="btn" data-b>${I.back} Volver</button>`:''}<span style="flex:1"></span>${opts.skip?`<button class="btn ghost" data-k>Elegirlo más tarde</button>`:''}`});
 let fil='';
 const draw=()=>{ const q=norm($('#bgQ',md.el).value||''), hit=Object.keys(BACKGROUNDS).filter(n=>{ const b=BACKGROUNDS[n]; if(fil&&(fil==='5e')!==!!b.old) return false; return !q||norm([n,b.en,b.feat,b.tool,b.desc,b.book?BOOKS[b.book]:'',...b.sk.map(k=>SK_NAME[k]),...(b.pick?b.pick.from.map(k=>SK_NAME[k]):[]),...(b.old?[]:b.ab.map(k=>AB_NAME[k]))].join(' ')).includes(q); });
  const nu=hit.filter(n=>!BACKGROUNDS[n].old), old=hit.filter(n=>BACKGROUNDS[n].old), books=[...new Set(old.map(n=>BACKGROUNDS[n].book))].sort((x,y)=>(y==='PHB14')-(x==='PHB14'));
  $('#bgL',md.el).innerHTML=((nu.length?`<h4 class="bgh">Manual del jugador (2024)</h4><div class="bgcs">${nu.map(n=>bgCard(n,n===cur)).join('')}</div>`:'')
   +(old.length?`<h4 class="bgh">5e y expansiones</h4><p class="muted bgn">Dan sus habilidades, herramientas, idiomas y rasgo de siempre. Las mejoras de características y la dote de origen las elegís vos.</p>`+books.map(b=>`<div class="bgb">${esc(BOOKS[b]||b)}</div>${old.filter(n=>BACKGROUNDS[n].book===b).map(n=>bgRow(n,n===cur)).join('')}`).join(''):''))||'<p class="muted">Ningún trasfondo coincide.</p>'; };
 draw(); $('#bgQ',md.el).oninput=draw;
 $('#bgF',md.el).onclick=e=>{ const b=e.target.closest('[data-bgf]'); if(!b) return; fil=b.dataset.bgf; $$('[data-bgf]',md.el).forEach(x=>x.classList.toggle('on',x===b)); draw(); };
 md.el.addEventListener('click',e=>{ const b=e.target.closest('[data-bg]'); if(b){ md.close(); onPick(b.dataset.bg); return; }
  if(e.target.closest('[data-k]')){ md.close(); onPick(''); } if(e.target.closest('[data-b]')){ md.close(); opts.back(); } });
 return md; }
quickChar=function(opts={},prev){
 const camps=Auth.on?(opts.player?Auth.playerCamps():Auth.dmCamps()):[], p=prev||{};
 const md=modal({title:opts.player?'Nuevo personaje':'Nuevo personaje del grupo',body:`
  <div class="steps"><span class="on">1 · Quién es</span><span>2 · Trasfondo</span></div>
  <div class="grid2">${fld('Nombre','name',p.name||'')}${fld('Apodo','nick',p.nick||'')}</div>
  <div class="grid2"><label class="f"><span>Especie</span><select class="sel" name="species">${speciesOptions(p.species||'')}</select></label><label class="f"><span>Clase</span><select class="sel" name="cls">${classOptions(p.cls||'')}</select></label></div>
  <div class="grid2">${fld('Nivel','level',p.level||1,'number','min="1" max="20"')}${opts.player?'':fld('Jugador (opcional)','player',p.player||'')}</div>
  ${camps.length?sel('Campaña','camp',p.camp??opts.camp??(opts.player?camps[0].id:Camp.active),[['','Sin campaña'],...camps.map(c=>[c.id,c.name])]):''}
  <p class="muted" style="margin:0;font-size:.86rem">Con esto la ficha calcula sola velocidad, tamaño, características sugeridas, salvaciones, PG, CA, competencias, equipo inicial y espacios de conjuro. En el paso siguiente elegís el trasfondo.</p>`,
  foot:`<button class="btn" data-c>Cancelar</button><button class="btn pri" data-s>Siguiente: trasfondo ${I.next||'→'}</button>`});
 bindOther($('[name=species]',md.el),'Otra especie','Nombre de la especie'); bindOther($('[name=cls]',md.el),'Otra clase','Nombre de la clase');
 $('[data-c]',md.el).onclick=md.close;
 const create=(f,bg)=>{ const c=newChar({name:f.name.trim(),nick:f.nick.trim(),species:f.species,cls:f.cls,bg,level:clamp(Number(f.level)||1,1,20),player:f.player||''});
  if(c.cls) c.base=suggestAbilities(c.cls); if(c.bg&&BACKGROUNDS[c.bg]){ c.bgAsi=suggestBgAsi(c.cls,c.bg); c.feat=BACKGROUNDS[c.bg].feat; }
  const sp=speciesRule(c.species); if(sp&&sp.size&&!sp.size.includes(' o ')) c.size=sp.size;
  starterKit(c);
  if(opts.player) c.party=false; if(f.camp!==undefined) c.camp=f.camp||null;
  if(Auth.on){ c.owner=Auth.user.id; if(c.camp){ const k=Auth.camp(c.camp); c.party=k&&k.role==='dm'; } }
  const R=charRules(c); c.hp=R.max; applyDerived(c,R);
  Store.put('characters',c); toast(bg?'Personaje creado. Revisá las elecciones marcadas en dorado.':'Personaje creado. Cuando quieras, elegí el trasfondo en Editar.'); go(charRoute(c.id)+'/editar'); };
 const next=()=>{ const f=vals(md.el); if(!f.name.trim()){ $('[name=name]',md.el).focus(); toast('Poné un nombre.','bad'); return; } if(f.species==='__otra') f.species=''; if(f.cls==='__otra') f.cls='';
  md.close(); bgPicker('',bg=>create(f,bg),{title:`Trasfondo de ${f.name.trim()}`,skip:true,back:()=>quickChar(opts,f)}); };
 $('[data-s]',md.el).onclick=next; md.el.addEventListener('keydown',e=>{ if(e.key==='Enter'&&e.target.tagName==='INPUT') next(); });
};

function sheetAct(t,ch,R,rr,root){ const d=t.dataset;
  if(d.cast){ const lv=Number(d.lv)||1;
   if(R.pact){ if(lv>R.pact.lv){ toast('Ese conjuro es de nivel más alto que tus espacios de pacto.','bad'); return true; } if((ch.pactU||0)>=R.pact.n){ toast('No te quedan espacios de pacto. Recuperalos con un descanso corto.','bad'); return true; } ch.pactU=(ch.pactU||0)+1; toast(`Lanzaste ${d.cast} (espacio de pacto de nivel ${R.pact.lv}).`); rr(); return true; }
   const su=Object.assign({},ch.slotsU); let used=0; for(let l=lv;l<=R.slots.length;l++){ if((su[l]||0)<R.slots[l-1]){ su[l]=(su[l]||0)+1; used=l; break; } }
   if(!used){ toast('No te quedan espacios de ese nivel o superior.','bad'); return true; } ch.slotsU=su; toast(`Lanzaste ${d.cast} con un espacio de nivel ${used}.`); rr(); }
  else if(d.slot){ const [l,j]=d.slot.split(':').map(Number), u=(ch.slotsU||{})[l]||0; ch.slotsU=Object.assign({},ch.slotsU,{[l]:j<u?j:j+1}); rr(); }
  else if(d.pact!==undefined){ const j=Number(d.pact), u=ch.pactU||0; ch.pactU=j<u?j:j+1; rr(); }
  else if(d.rest){ if(d.rest==='long'){ ch.hp=R.max; ch.tmp=0; ch.ds={s:0,f:0}; ch.slotsU={}; ch.pactU=0; ch.exh=Math.max(0,(Number(ch.exh)||0)-1); toast('Descanso largo: PG y espacios recuperados.'); } else { ch.pactU=0; toast(R.pact?'Descanso corto: espacios de pacto recuperados. Podés gastar dados de golpe para curarte.':'Descanso corto: podés gastar dados de golpe para curarte.'); } rr(); syncCombatHP(ch); }
  else if(d.ds){ const [k,i]=d.ds.split(':'), s=Object.assign({s:0,f:0},ch.ds); s[k]=(s[k]>+i)?+i:+i+1; ch.ds=s; rr(); if(s.s===3) toast(`${ch.name||'El personaje'} se estabiliza.`); if(s.f===3) toast(`${ch.name||'El personaje'} ha muerto.`,'bad'); }
  else if(d.cond){ const n=d.cond, l=ch.conds||[]; ch.conds=l.includes(n)?l.filter(z=>z!==n):[...l,n]; rr(); }
  else if(d.hp){ const n=Number($('#hpAmt',root).value)||0; if(!n){ $('#hpAmt',root).focus(); return true; } let hp=Number(ch.hp??R.max)||0, tmp=Number(ch.tmp)||0;
   if(d.hp==='dmg'){ let x=n; if(tmp){ const u=Math.min(tmp,x); tmp-=u; x-=u; } hp=Math.max(0,hp-x); } else if(d.hp==='heal'){ hp=Math.min(R.max,hp+n); if(hp>0) ch.ds={s:0,f:0}; } else tmp=Math.max(tmp,n);
   ch.hp=hp; ch.tmp=tmp; rr(); syncCombatHP(ch); }
  else if(t.id==='shInsp'){ ch.insp=!ch.insp; rr(); }
  else return false;
  return true;
}
/* ----- Foto del personaje: se recorta cuadrada y se achica (unos 30 KB) para que viaje con la ficha ----- */
function pickPortrait(cb){
 const inp=document.createElement('input'); inp.type='file'; inp.accept='image/*';
 inp.onchange=()=>{ const f=inp.files&&inp.files[0]; if(!f) return; if(!/^image\//.test(f.type)){ toast('Elegí una imagen.','bad'); return; }
  const url=URL.createObjectURL(f), img=new Image();
  img.onload=()=>{ const S=320, s=Math.min(img.width,img.height), cv=document.createElement('canvas'); cv.width=cv.height=S;
   const g=cv.getContext('2d'); g.imageSmoothingQuality='high'; g.drawImage(img,(img.width-s)/2,(img.height-s)/2,s,s,0,0,S,S); URL.revokeObjectURL(url); cb(cv.toDataURL('image/jpeg',.82)); };
  img.onerror=()=>{ URL.revokeObjectURL(url); toast('No pude abrir esa imagen.','bad'); }; img.src=url; };
 inp.click(); }
/* ----- Selector de conjuros ----- */
function spellPicker(c,R,kind,onDone){
 const isC=kind==='c', key=isC?'cantrips':'spellsL', cur=new Set(c[key]||[]);
 let all=!R.spellList, q='';
 const md=modal({title:isC?'Elegir trucos':'Elegir conjuros',wide:true,body:`<div class="row" style="flex-wrap:nowrap;margin-bottom:10px"><input class="inp" id="spQ" placeholder="Buscar conjuro…"><label class="chip" style="cursor:pointer;flex:none"><input type="checkbox" id="spAll" ${all?'checked':''}> Todas las listas</label></div><div class="muted" id="spCnt" style="font-size:.86rem;margin-bottom:8px"></div><div class="splist" id="spL"></div>`,foot:`<button class="btn pri" data-ok>Listo</button>`});
 const draw=()=>{ const lst=allSpells().filter(s=>(isC?s.level===0:(s.level>=1&&s.level<=Math.max(1,R.maxSpellLvl||1)))&&(all||(s.classes&&s.classes.includes(R.spellList)))&&(!q||norm(s.name+' '+(s.en||'')).includes(norm(q)))).sort((a,b)=>a.level-b.level||a.name.localeCompare(b.name));
  $('#spCnt',md.el).textContent=`${cur.size} elegido${cur.size===1?'':'s'}${isC?` · tu máximo de trucos: ${R.cantripMax}`:` · podés preparar ${R.prepMax}`}`;
  $('#spL',md.el).innerHTML=lst.slice(0,300).map(s=>`<button class="spi ${cur.has(s.name)?'on':''}" data-n="${esc(s.name)}"><span class="ck">${cur.has(s.name)?I.check:''}</span><span><b>${esc(s.name)}</b> <small class="muted">${s.level?'Nv '+s.level:'Truco'}${s.school?' · '+esc(s.school):''}${s.classes&&s.classes.length?' · '+esc(s.classes.join(', ')):''}</small><br><small>${esc((s.desc||'').slice(0,140))}</small></span></button>`).join('')||'<p class="muted">No hay conjuros con ese filtro.</p>'; };
 $('#spQ',md.el).oninput=e=>{ q=e.target.value; draw(); }; $('#spAll',md.el).onchange=e=>{ all=e.target.checked; draw(); };
 $('#spL',md.el).onclick=e=>{ const b=e.target.closest('[data-n]'); if(!b) return; const n=b.dataset.n; cur.has(n)?cur.delete(n):cur.add(n); draw(); };
 $('[data-ok]',md.el).onclick=()=>{ c[key]=[...cur]; md.close(); onDone(); };
 draw();
}

/* ----- Vista de la ficha ----- */
vFicha=function(v){
 viewDeps=['characters'];
 const loreMode=/\/lore$/.test(FICHA.arg||'');
 const ch=Store.data.characters[FICHA.id];
 if(!ch||ch._lvl==='sum'){ return vFichaOld(v); }
 const ed=Camp.canEdit(ch);
 if(migrateChar(ch)&&ed){ const R0=charRules(ch); applyDerived(ch,R0); Store.put('characters',ch); }
 if(loreMode) return vLore(v,ch,ed);
 const R=charRules(ch); applyDerived(ch,R);
 const camp=ch.camp&&Auth.camp(ch.camp), isDM=camp&&camp.role==='dm', back=Camp.isMine(ch)?'jugador':'personajes';
 const cl=R.cl, cr=R.cr, sp=R.sp, bg=R.bg;
 const opt=(v,t,cur)=>`<option value="${esc(v)}" ${String(v)===String(cur??'')?'selected':''}>${esc(t??v)}</option>`;
 const roll=(expr,label,txt)=>`<b class="roll" data-roll="${esc(expr)}" data-label="${esc(label)}">${txt}</b>`;
 const need=t=>`<span class="need">${t}</span>`;
 /* subclases */
 const subOpts=cl?[...new Set([cl.sub&&cl.sub.name,...(cl.subs||[]),...String(SUBCLASS_CAT[cl.id]||'').split(';').filter(Boolean).map(s=>s.split('|')[0]),...hbSubNames(cl.name)].filter(Boolean))]:[];
 const sn=speciesNames();
 const traits=speciesTraits(ch.species);
 /* habilidades elegibles */
 const clsSkN=cr.sk?cr.sk[0]:0, clsSkL=cr.sk?cr.sk[1]:[], clsSel=(ch.clsSk||[]).filter(k=>clsSkL.includes(k));
 const spSkN=sp&&sp.skOpt?sp.skOpt[0]:0, spSel=ch.spSk||[];
 const featSk=R.feats.some(f=>f.name.startsWith('Habilidoso')), featSel=ch.featSk||[];
 const skPick=(attr,list,selArr,max,label)=>`<div class="pick"><div class="pick-h"><b>${label}</b> <span class="${selArr.length<max?'need':'muted'}">${selArr.length}/${max}</span></div><div class="row" style="gap:6px">${list.map(k=>{ const on=selArr.includes(k); const other=!on&&R.sk[k]; const otherSrc=other?R.sk[k].filter(x=>!x.startsWith(attr==='clsSk'?'Clase':attr==='featSk'?'Dote':'§')).join(', '):''; return `<button class="chip ${on?'on':''} ${other&&attr!=='exp'?'have':''}" data-pick="${attr}" data-k="${k}" ${!on&&selArr.length>=max?'data-full="1"':''} ${other&&attr!=='exp'?`data-have="${esc(otherSrc)}"`:''} title="${other?'Ya la tenés por '+esc(otherSrc):''}">${SK_NAME[k]}${other&&attr!=='exp'?` <small>(ya por ${esc(otherSrc.replace(/ \(.*\)/,''))})</small>`:''}</button>`; }).join('')}</div></div>`;
 /* características */
 const bgAb=bg?bg.ab:[]; const asiSum=Object.values(ch.bgAsi||{}).reduce((a,b)=>a+(Number(b)||0),0);
 const bgOk=!bg||(asiSum===3&&Object.entries(ch.bgAsi||{}).every(([k,v])=>!v||bgAb.includes(k)));
 const showImp=R.L>=4||AB_KEYS.some(k=>R.ab[k].imp);
 /* armas */
 const wl=(ch.weapons||[]).map(e=>({e,x:weaponLines(ch,R,e)})).filter(o=>o.x);
 const unarmedDie=R.martial||(R.style==='Lucha sin armas'?'1d6':'1');
 const unarmedAb=R.martial&&R.ab.dex.mod>R.ab.str.mod?'dex':'str';
 const lineHTML=(l,name)=>`<li><span class="wl-t">${esc(l.title)}:</span> ${roll('1d20'+(l.atk>=0?'+':'')+l.atk,name,sgn(l.atk)+' a impactar')} <span class="wl-sep">|</span> ${l.dmg.map(d=>`${roll(rollExpr(d.die,d.m),'Daño · '+name,dmgStr(d.die,d.m))} daño ${esc(l.type)}${d.label?` (${d.label})`:''}`).join(' / ')}.<div class="wl-why">${l.parts.map(esc).join(' · ')}</div></li>`;
 /* conjuros */
 const spByName=spellByName;
 const spellRow=(n,lv)=>{ const s=spByName(n)||{name:n}; const dice=(s.desc||'').match(/\b\d+d\d+(\s*\+\s*\d+)?/); return `<div class="spr"><div class="spr-h"><span ${s.id?`data-entry="spell:${esc(s.id)}"`:''} class="${s.id?'lnk':''}"><b>${esc(s.name)}</b></span><small class="muted">${s.level?'Nv '+s.level:'Truco'}${s.school?' · '+esc(s.school):''}${s.time?' · '+esc(s.time):''}${s.range?' · '+esc(s.range):''}${s.conc?' · Concentración':''}${s.ritual?' · Ritual':''}</small><span style="flex:1"></span>${dice?roll(dice[0].replace(/\s/g,''),s.name,dice[0]):''}${lv?`<button class="btn sm" data-cast="${esc(n)}" data-lv="${s.level||1}">Lanzar</button>`:''}${ed?`<button class="btn ghost icon sm" data-spdel="${lv?'spellsL':'cantrips'}" data-n="${esc(n)}" aria-label="Quitar">${I.x}</button>`:''}</div>${s.desc?`<div class="spr-d">${esc(s.desc)}</div>`:''}</div>`; };
 const AN=R.autoNames||new Set(), myC=(ch.cantrips||[]).filter(n=>!AN.has(n)), myS=(ch.spellsL||[]).filter(n=>!AN.has(n)), autoC=(R.auto||[]).filter(x=>!x.level), autoS=(R.auto||[]).filter(x=>x.level);
 const miOpts=(cls,lv,cur)=>{ const l=allSpells().filter(s=>!s._imp&&s.level===lv&&(cls?(s.classes||[]).includes(cls):(s.classes||[]).some(k=>['Clérigo','Druida','Mago'].includes(k)))).sort((a,b)=>a.name.localeCompare(b.name,'es')); return opt('','Elegí…',cur)+l.map(s=>opt(s.name,s.name,cur)).join(''); };
 const miHTML=miFeats(R).map(f=>{ const v=(ch.mi||{})[f.name]||{}; return `<div class="mi-pick"><div class="eyebrow">${esc(f.name)}</div><div class="mi-row"><select class="sel" data-mi="${esc(f.name)}|c0" aria-label="Primer truco">${miOpts(f.cls,0,(v.c||[])[0])}</select><select class="sel" data-mi="${esc(f.name)}|c1" aria-label="Segundo truco">${miOpts(f.cls,0,(v.c||[])[1])}</select><select class="sel" data-mi="${esc(f.name)}|s" aria-label="Conjuro de nivel 1">${miOpts(f.cls,1,v.s)}</select></div></div>`; }).join('');
 const landHTML=ch.sub==='Círculo de la Tierra'&&R.L>=3?`<label class="f mi-pick"><span>Terreno del círculo</span><select class="sel ${ch.landT?'':'needsel'}" data-f="landT">${opt('','Elegí…',ch.landT)}${Object.keys(LAND_TERRAINS).map(k=>opt(k,k,ch.landT)).join('')}</select></label>`:'';
 const slotsHTML=R.pact?`<div class="slotrow"><span>Pacto · nivel ${R.pact.lv}</span><span class="pips">${Array.from({length:R.pact.n},(_,i)=>`<button class="pip ${i<(ch.pactU||0)?'used':''}" data-pact="${i}" aria-label="Espacio de pacto"></button>`).join('')}</span><small class="muted">se recuperan en descanso corto</small></div>`
  :R.slots.map((n,i)=>{ const l=i+1, u=(ch.slotsU||{})[l]||0; return `<div class="slotrow"><span>Nivel ${l}</span><span class="pips">${Array.from({length:n},(_,j)=>`<button class="pip ${j<u?'used':''}" data-slot="${l}:${j}" aria-label="Espacio de nivel ${l}"></button>`).join('')}</span><small class="muted">${n-u} de ${n}</small></div>`; }).join('');
 const featsList=R.feats.map(f=>`<div class="tr"><b>${esc(f.name)}</b> <small class="src">${esc(f.from)}</small><div>${esc(featDesc(f.name))}</div></div>`).join('');
 const clsFeats=cl?cl.feats.filter(f=>f[0]<=R.L&&!/^Elige subclase/.test(f[2])):[];
 const subFeats=subFeatsOf(ch,R);
 const lin=sp&&sp.lin?sp.lin:(ch.species?{name:'Linaje',opts:{},optional:true}:null);
 const hbBtn=(k,n,ctx)=>ed&&n&&hbGet(k,n,ctx)?`<button type="button" class="btn sm ghost hb-ed" data-hbedit="${k}">${I.edit} Editar homebrew</button>`:'';
 v.innerHTML=`<div class="wrap sheet sheet2">
 <div class="panel sh-head">
  <button class="btn ghost icon" data-go="${back}" aria-label="Volver">${I.back}</button>
  ${ed?`<button class="av sh-av av-pick" data-photo="pick" style="background:${esc(ch.color||'#d6a44c')}" title="Cambiar foto" aria-label="Cambiar foto">${avIn(ch)}<span class="av-cam">${I.camera||I.edit}</span></button>`:`<div class="av sh-av" style="background:${esc(ch.color||'#d6a44c')}">${avIn(ch)}</div>`}
  <div class="sh-id"><input class="sh-name" data-t="name" value="${esc(ch.name||'')}" placeholder="Nombre del personaje" aria-label="Nombre">
   <input class="sh-nick" data-t="nick" value="${esc(ch.nick||'')}" placeholder="Apodo" aria-label="Apodo">
   <div class="sh-meta"><span>${esc([ch.species,ch.cls&&(ch.cls+' '+R.L)].filter(Boolean).join(' · '))}</span>${ownerLabel(ch)?`<span>${I.user} ${esc(ownerLabel(ch))}</span>`:''}${camp?`<span>${I.flag} ${esc(camp.name)}${isDM?' · sos el DM':''}</span>`:''}${!ed?'<span class="tag ix">Solo lectura</span>':''}<span class="sh-saved muted" id="shSaved"></span></div></div>
  <div class="sh-act"><button class="btn sm" data-go="ficha/${ch.id}/lore">${I.book} Lore</button>${isDM||Camp.isParty(ch)?`<button class="btn sm" id="shCombat">${I.swords} Al combate</button>`:''}${ed?`<button class="btn sm" id="shMore" aria-label="Más opciones de la ficha">${I.more}</button>`:''}</div>
 </div>
 <nav class="sh-tabs">${[['s-id','Personaje'],['s-ab','Características'],['s-cb','Combate'],['s-wp','Armas'],['s-sk','Habilidades y rasgos'],['s-inv','Inventario'],...(R.cantripMax||R.prepMax||(ch.cantrips||[]).length?[['s-sp','Conjuros']]:[])].map(([id,t])=>`<a href="#" data-jump="${id}">${t}</a>`).join('')}<a href="#ficha/${ch.id}/lore">Lore ↗</a></nav>
 <fieldset class="sh-body" ${ed?'':'disabled'}>
 <section class="panel" id="s-id"><div class="phead"><h3 class="h3">Personaje</h3><span class="pbadge">Bono de competencia <b>+${R.pb}</b></span></div>
  <div class="idgrid">
   <label class="f"><span>Clase</span><select class="sel" data-f="cls" data-other="clase">${classOptions(ch.cls)}</select>${hbBtn('cls',ch.cls)}</label>
   <label class="f"><span>Nivel</span><input class="inp" type="number" min="1" max="20" data-n="level" value="${R.L}"></label>
   ${R.choice?(R.choice.free?`<label class="f wide"><span>${esc(R.choice.name)} (${R.choice.count(R.L)})</span><input class="inp" data-t="clsOpt" value="${esc(ch.clsOpt||'')}" placeholder="Escribí tus invocaciones"></label>`
    :`<label class="f"><span>${esc(R.choice.name)}</span><select class="sel ${ch.clsOpt?'':'needsel'}" data-f="clsOpt">${opt('','Elegí…',ch.clsOpt)}${Object.keys(R.choice.opts).map(o=>opt(o,o,ch.clsOpt)).join('')}</select>${ch.clsOpt?`<small class="muted">${esc(R.choice.opts[ch.clsOpt]||'')}</small>`:''}</label>`):''}
   ${R.styleOn?`<label class="f"><span>Estilo de combate</span><select class="sel ${ch.style?'':'needsel'}" data-f="style">${opt('','Elegí…',ch.style)}${(STYLE_LIST[ch.cls]||[]).map(o=>opt(o,o,ch.style)).join('')}</select>${ch.style?`<small class="muted">${esc(FIGHT_STYLES[ch.style]||'')}</small>`:''}</label>`:''}
   ${R.L>=(cl&&cl.subLvl||3)&&cl?`<label class="f"><span>Subclase</span><select class="sel ${ch.sub?'':'needsel'}" data-f="sub">${opt('','Elegí…',ch.sub)}${subOpts.map(o=>opt(o,o+(hbGet('sub',o,cl.name)&&!(cl.sub&&cl.sub.name===o)?' (homebrew)':''),ch.sub)).join('')}${ch.sub&&!subOpts.includes(ch.sub)?opt(ch.sub,ch.sub,ch.sub):''}<option value="__hb">Crear subclase homebrew…</option></select>${hbBtn('sub',ch.sub,ch.cls)}</label>`:''}
  </div>
  <div class="idgrid">
   <label class="f"><span>Especie</span><select class="sel" data-f="species" data-other="especie">${speciesOptions(ch.species,'—')}</select>${hbBtn('species',ch.species)}</label>
   ${lin?`<label class="f"><span>${esc(lin.name)}${lin.optional?' <small class="muted">· opcional</small>':''}</span><select class="sel ${ch.lineage||lin.optional?'':'needsel'}" data-f="lineage">${opt('',lin.optional?'Ninguno':'Elegí…',ch.lineage)}${Object.keys(lin.opts).map(o=>opt(o,o+(hbGet('lineage',o,ch.species)?' (homebrew)':''),ch.lineage)).join('')}${ch.lineage&&!(ch.lineage in lin.opts)?opt(ch.lineage,ch.lineage,ch.lineage):''}<option value="__hb">Crear linaje homebrew…</option></select>${hbBtn('lineage',ch.lineage,ch.species)}</label>`:''}
   <label class="f"><span>Tipo de criatura${ch.ctype?'':' <small class="muted">· automático</small>'}</span><input class="inp" data-auto="ctype" data-def="${esc(sp?sp.type:'')}" value="${esc(R.type||'')}" placeholder="Escribilo"></label>
   <label class="f"><span>Tamaño</span>${sp&&sp.size&&sp.size.includes(' o ')?`<select class="sel ${ch.size?'':'needsel'}" data-f="size">${opt('','Elegí…',ch.size)}${sp.size.split(' o ').map(o=>opt(o,o,ch.size)).join('')}</select>`:`<input class="inp" data-auto="size" data-def="${esc(sp?sp.size:'')}" value="${esc(R.size||'')}" placeholder="Escribilo">`}</label>
  </div>
  <div class="spd"><span class="lbl">Velocidad</span>${[['w','Caminando','spdW'],['s','Nadando','spdS'],['f','Volando','spdF'],['c','Trepando','spdC']].map(([k,t,f])=>`<label class="spdb ${R.spd[k]?'':'off'} ${ch[f]?'man':''}" title="${ch[f]?'Valor a mano; borralo para volver al automático':'Calculado según tu especie'}"><small>${t}${ch[f]?' · a mano':''}</small><span><input class="inp mono" data-spd="${f}" data-def="${R.spdAuto[k]||0}" type="number" step="1.5" min="0" value="${R.spd[k]||''}" placeholder="—"> m</span></label>`).join('')}${R.dv?`<span class="spdb"><small>Visión en la oscuridad</small><span class="mono">${R.dv} m</span></span>`:''}</div>
  ${traits.length||(sp&&sp.lin&&ch.lineage&&sp.lin.opts[ch.lineage]!=null)?`<div class="traits"><div class="eyebrow">Características de especie${ch.species?' · '+esc(ch.species):''}</div>${sp&&sp.lin&&ch.lineage&&sp.lin.opts[ch.lineage]!=null?`<div class="tr"><b>${esc(sp.lin.name)}: ${esc(ch.lineage)}</b><div>${esc(sp.lin.fmt?sp.lin.fmt(ch.lineage,sp.lin.opts[ch.lineage]):sp.lin.opts[ch.lineage])}</div></div>`:''}${traits.filter(t=>!sp||!sp.lin||t[0]!==sp.lin.name&&!/^Linaje|^Legado|^Ascendencia (dracónica|gigante)/.test(t[0])).map(t=>`<div class="tr"><b>${esc(t[0])}</b><div>${esc(t[1])}</div></div>`).join('')}</div>`:ch.species?`<p class="muted" style="font-size:.88rem">No tengo los rasgos de esta especie cargados. Escribilos en “Notas de rasgos”, más abajo.</p>`:''}
  <div class="idgrid" style="margin-top:12px">
   <label class="f"><span>Alineamiento</span><select class="sel" data-f="align">${opt('','Sin elegir',ch.align)}${ALIGNMENTS.map(a=>opt(a,a,ch.align)).join('')}${ch.align&&!ALIGNMENTS.includes(ch.align)?opt(ch.align,ch.align,ch.align):''}</select>${ch.align&&ALIGN_DESC[ch.align]?`<small class="muted">${esc(ALIGN_DESC[ch.align])}</small>`:''}</label>
   <div class="f"><span>Foto</span><div class="photo-row"><span class="av" style="background:${esc(ch.color||'#d6a44c')}">${avIn(ch)}</span><button class="btn sm" data-photo="pick">${I.camera||I.edit} ${ch.portrait?'Cambiar foto':'Elegir foto'}</button>${ch.portrait?`<button class="btn sm ghost" data-photo="del">${I.x} Quitar</button>`:''}</div></div>
  </div>
  <div class="bgsel"><div class="eyebrow">Trasfondo</div>${bg&&!bg.custom?bgCard(ch.bg,true).replace('<button type="button" class="bgc on"','<div class="bgc on static"').replace(/<\/button>$/,'</div>'):`<p class="${ch.bg?'muted':'need'}" style="margin:4px 0">${ch.bg==='Personalizado'?'Trasfondo personalizado: armalo abajo.':'Todavía no elegiste el trasfondo.'}</p>`}<button class="btn sm ${ch.bg?'':'pri'}" data-bgpick>${ch.bg?'Cambiar trasfondo':'Elegir trasfondo'}</button></div>
  <div class="idgrid" style="margin-top:12px">
   ${bg&&bg.custom?`<div class="f wide cbg"><span>Trasfondo personalizado</span>
     <div class="pick"><div class="pick-h"><b>Tres características</b> <span class="${(ch.cbAb||[]).length<3?'need':'muted'}">${(ch.cbAb||[]).length}/3</span></div><div class="row" style="gap:6px">${AB_KEYS.map(k=>`<button class="chip ${(ch.cbAb||[]).includes(k)?'on':''}" data-cb="cbAb" data-k="${k}" data-max="3">${AB_NAME[k]}</button>`).join('')}</div></div>
     <div class="pick"><div class="pick-h"><b>Dos habilidades</b> <span class="${(ch.cbSk||[]).length<2?'need':'muted'}">${(ch.cbSk||[]).length}/2</span></div><div class="row" style="gap:6px">${ALL_SK.map(k=>`<button class="chip ${(ch.cbSk||[]).includes(k)?'on':''}" data-cb="cbSk" data-k="${k}" data-max="2">${SK_NAME[k]}</button>`).join('')}</div></div>
     <input class="inp" data-t="cbTool" value="${esc(ch.cbTool||'')}" placeholder="Herramienta (por ejemplo, Herramientas de carpintero)"></div>`:''}
   ${bg&&bg.pick?(()=>{ const f=bg.pick.from, on=(ch.bgSk||[]).filter(k=>f.includes(k)); return `<div class="f wide cbg"><span>Habilidades del trasfondo</span><div class="pick"><div class="pick-h"><b>Elegí ${bg.pick.n}</b> <span class="${on.length<bg.pick.n?'need':'muted'}">${on.length}/${bg.pick.n}</span></div><div class="row" style="gap:6px">${f.map(k=>`<button class="chip ${on.includes(k)?'on':''}" data-cb="bgSk" data-k="${k}" data-max="${bg.pick.n}">${SK_NAME[k]}</button>`).join('')}</div></div></div>`; })():''}
   <label class="f"><span>Dote de origen</span><select class="sel ${bg&&(bg.custom||bg.old)&&!ch.feat?'needsel':''}" data-f="feat">${opt('',bg&&bg.feat&&!bg.custom?bg.feat+' (del trasfondo)':'Elegí…',ch.feat===(bg&&bg.feat)?'':ch.feat)}${ORIGIN_FEATS.filter(f=>!bg||bg.custom||f!==bg.feat).map(o=>opt(o,o,ch.feat)).join('')}</select><small class="muted">${esc(featDesc(ch.feat||(bg&&bg.feat)))}</small></label>
   ${sp&&sp.feat2?`<label class="f"><span>Dote extra (Humano: Versátil)</span><select class="sel ${ch.feat2?'':'needsel'}" data-f="feat2">${opt('','Elegí…',ch.feat2)}${ORIGIN_FEATS.map(o=>opt(o,o,ch.feat2)).join('')}</select></label>`:''}
   ${asiLevels(cl).filter(lv=>lv<=R.L).map(lv=>{ const v=(ch.gfeats||{})[lv]||''; const pool=[...new Map(allFeats().filter(f=>f.cat==='general'||(lv===19&&f.cat==='epico')).map(f=>[f.name,f])).values()].sort((a,b)=>a.name.localeCompare(b.name,'es')); return `<label class="f"><span>${lv===19?'Nivel 19: don épico o mejora':'Nivel '+lv+': mejora o dote general'}</span><select class="sel" data-gf="${lv}">${opt('','Mejora de característica (usá la columna Mejoras)',v)}${lv===19?`<optgroup label="Dones épicos">${pool.filter(f=>f.cat==='epico').map(f=>opt(f.name,f.name,v)).join('')}</optgroup>`:''}<optgroup label="Dotes generales">${pool.filter(f=>f.cat==='general').map(f=>opt(f.name,f.name+(f.pre?' · '+f.pre.slice(0,40):''),v)).join('')}</optgroup></select>${v?`<small class="muted">${esc(featDesc(v).slice(0,300))}</small>`:''}</label>`; }).join('')}
  </div>
 </section>

 <section class="panel" id="s-ab"><div class="phead"><h3 class="h3">Características y tiradas de salvación</h3>${ed?`<button class="btn sm ghost" id="abStd" title="15, 14, 13, 12, 10, 8 ordenados para tu clase">Arreglo estándar sugerido</button>`:''}</div>
  ${bg&&!bgOk?`<p class="need" style="margin:0 0 8px">Repartí el bono del trasfondo: +2 a una y +1 a otra, o +1 a las tres (${bg.old?'las que quieras':bg.ab.map(k=>AB_SHORT[k]).join(', ')}).</p>`:''}
  <div class="tblw"><table class="abt"><thead><tr><th><span class="hl">Característica</span><span class="hs"></span></th><th><span class="hl">Número base</span><span class="hs">Base</span></th><th><span class="hl">Trasfondo</span><span class="hs">Trasf.</span></th>${showImp?'<th><span class="hl">Mejoras</span><span class="hs">Mej.</span></th>':''}<th><span class="hl">Total</span><span class="hs">Total</span></th><th><span class="hl">Salvación</span><span class="hs">Salv.</span></th><th><span class="hl">Modificador</span><span class="hs">Mod.</span></th></tr></thead><tbody>
  ${AB_KEYS.map(k=>{ const a=R.ab[k], s=R.saves[k]; return `<tr><th><span class="abn">${AB_NAME[k]} </span><small class="muted">${AB_SHORT[k]}</small></th><td><input class="inp mono" type="number" min="1" max="30" data-base="${k}" aria-label="${AB_NAME[k]}" value="${a.base}"></td>
   <td>${bgAb.includes(k)?`<select class="sel mono" data-bga="${k}">${[0,1,2].map(n=>opt(n,n?'+'+n:'—',a.bg)).join('')}</select>`:'<span class="muted">—</span>'}</td>
   ${showImp?`<td><input class="inp mono" type="number" min="0" max="10" data-asi="${k}" value="${a.imp||''}" placeholder="0"></td>`:''}
   <td class="mono tot">${a.total}</td><td>${roll('1d20'+(s.val>=0?'+':'')+s.val,'Salvación de '+AB_NAME[k],`<span class="sv ${s.prof?'p':''}">${s.prof?'●':'○'} ${sgn(s.val)}</span>`)}${s.prof?`<small class="src">competente (${esc(ch.cls)})</small>`:''}</td><td>${roll('1d20'+(a.mod>=0?'+':'')+a.mod,'Prueba de '+AB_NAME[k],`<span class="modb">${sgn(a.mod)}</span>`)}</td></tr>`; }).join('')}
  </tbody></table></div>
 </section>

 <div class="grid2" id="s-cb">
  <section class="panel"><div class="phead"><h3 class="h3">Puntos de golpe</h3><div class="row" style="gap:6px"><button class="btn sm ghost" data-rest="short">Descanso corto</button><button class="btn sm ghost" data-rest="long">Descanso largo</button></div></div>
   <div class="hp3"><label><small>Actuales</small><input class="inp mono" type="number" data-n="hp" value="${esc(ch.hp??R.max)}"></label><label><small>Temporales</small><input class="inp mono" type="number" min="0" data-n="tmp" value="${esc(ch.tmp||'')}" placeholder="0"></label><div><small>Totales</small><b class="mono">${R.max}</b>${ch.maxO?'<small class="tag ix">manual</small>':''}</div></div>
   <div class="hpbar" style="height:9px;margin:10px 0"><i style="width:${clamp((Number(ch.hp??R.max))/R.max*100,0,100)}%;background:${(ch.hp??R.max)/R.max<.3?'var(--bad)':(ch.hp??R.max)/R.max<.6?'var(--warn)':'var(--ok)'}"></i></div>
   <div class="row" style="flex-wrap:nowrap"><input class="inp mono" id="hpAmt" type="number" min="0" placeholder="Cant." style="width:84px" aria-label="Cantidad"><button class="btn sm danger" data-hp="dmg">Daño</button><button class="btn sm" data-hp="heal">Curar</button><button class="btn sm ghost" data-hp="tmp">Temp</button></div>
   <details class="why" open><summary>De dónde salen los ${R.max} PG</summary><ul>${(ch.maxO?[`Total fijado a mano en ${ch.maxO} (el cálculo daría ${R.maxAuto}).`]:R.hpParts).map(p=>`<li>${esc(p)}</li>`).join('')}</ul><div class="row" style="gap:6px;margin-top:6px"><label class="mini">Ajuste <input class="inp mono" type="number" data-n="hpAdj" value="${ch.hpAdj||''}" placeholder="0" title="Por ejemplo si tirás los dados de golpe"></label><label class="mini">Fijar total <input class="inp mono" type="number" data-n="maxO" value="${ch.maxO||''}" placeholder="auto"></label></div></details>
   <div class="ds"><span class="muted" style="font-size:.8rem">Salvaciones de muerte</span><div class="row" style="gap:4px">${[0,1,2].map(i=>`<button class="dsb ok ${(ch.ds&&ch.ds.s>i)?'on':''}" data-ds="s:${i}" aria-label="Éxito ${i+1}"></button>`).join('')}<span class="muted" style="margin:0 6px">·</span>${[0,1,2].map(i=>`<button class="dsb bad ${(ch.ds&&ch.ds.f>i)?'on':''}" data-ds="f:${i}" aria-label="Fallo ${i+1}"></button>`).join('')}<span class="roll chip st" data-roll="1d20" data-label="Salvación de muerte" style="margin-left:auto">Tirar</span></div></div>
  </section>
  <section class="panel"><div class="phead"><h3 class="h3">Defensa e iniciativa</h3><button class="insp ${ch.insp?'on':''}" id="shInsp" aria-pressed="${!!ch.insp}" title="Inspiración heroica">${I.star}</button></div>
   <div class="cbx"><div class="big"><small>CA</small><b class="mono">${R.ac}</b>${ch.acO?'<small class="tag ix">manual</small>':''}</div><div class="exp">${ch.acO?`Fijada a mano en ${ch.acO}.`:esc(R.acParts.join(' · '))+(R.acShield!=null?` <span class="muted">· ${ch.shieldOn?`sin escudo: ${R.acNo}`:`al empuñar escudo: ${R.acShield} (+2)`}</span>`:'')}</div></div>
   <div class="row" style="gap:8px;margin:6px 0 12px"><select class="sel" data-f="armor" style="width:auto">${opt('','Sin armadura',ch.armor)}${['l','m','h'].map(t=>`<optgroup label="Armadura ${ARMOR_T[t]}">${Object.entries(ARMOR).filter(([,a])=>a.t===t).map(([id,a])=>opt(id,`${a.name} (${a.ac}${a.max?a.max<99?' + Des máx. 2':' + Des':''})`,ch.armor)).join('')}</optgroup>`).join('')}</select>
    <label class="chip" style="cursor:pointer"><input type="checkbox" data-c="shieldOn" ${ch.shieldOn?'checked':''}> Empuñar escudo</label><label class="mini">Otros <input class="inp mono" type="number" data-n="acAdj" value="${ch.acAdj||''}" placeholder="0"></label><label class="mini">Fijar <input class="inp mono" type="number" data-n="acO" value="${ch.acO||''}" placeholder="auto"></label></div>
   <div class="cbx"><div class="big"><small>Iniciativa</small>${roll('1d20'+(R.init>=0?'+':'')+R.init,'Iniciativa · '+(ch.name||''),`<span class="mono">${sgn(R.init)}</span>`)}</div><div class="exp">${esc(R.initParts.join(' · '))}</div></div>
   ${R.castAb?`<div class="cbx"><div class="big"><small>Ataque de conjuro</small>${roll('1d20+'+R.spAtk,'Ataque de conjuro',`<span class="mono">${sgn(R.spAtk)}</span>`)}</div><div class="exp">${AB_NAME[R.castAb]} ${sgn(R.ab[R.castAb].mod)} · competencia +${R.pb}</div></div>
   <div class="cbx"><div class="big"><small>CD de conjuros</small><b class="mono">${R.spDC}</b></div><div class="exp">8 · ${AB_NAME[R.castAb]} ${sgn(R.ab[R.castAb].mod)} · competencia +${R.pb}</div></div>`:''}
   <div class="cbx"><div class="big"><small>Percepción pasiva</small><b class="mono">${R.pp}</b></div><div class="exp">10 + Percepción ${sgn(R.skills.perc.val)}</div></div>
   ${R.notes.length?`<div class="warnbox">${R.notes.map(n=>`<div>${esc(n)}</div>`).join('')}</div>`:''}
   <div style="margin-top:10px"><div class="row" style="gap:6px">${CONDITIONS.map(k=>`<span class="chip sm ${(ch.conds||[]).includes(k[0])?'on':''}" data-cond="${esc(k[0])}" title="${esc(k[1])}">${k[0]}</span>`).join('')}</div><label class="mini" style="margin-top:8px">Agotamiento <input class="inp mono" type="number" min="0" max="6" data-n="exh" value="${ch.exh||0}"></label></div>
  </section>
 </div>

 <section class="panel" id="s-wp"><div class="phead"><h3 class="h3">Armas</h3>${ed?`<div class="row" style="gap:6px;flex-wrap:nowrap"><select class="sel" id="wAdd" style="width:auto"><option value="">Agregar arma…</option>${['s','m'].map(cat=>`<optgroup label="${cat==='s'?'Sencillas':'Marciales'}">${Object.values(WEAPONS).filter(w=>w.cat===cat).map(w=>`<option value="${w.id}">${esc(w.name)} (${w.dmg} ${w.type})</option>`).join('')}</optgroup>`).join('')}</select></div>`:''}</div>
  <p class="muted" style="margin:-4px 0 10px;font-size:.86rem">Entrenamiento: ${esc(R.wpnText||'—')}.</p>
  <div class="wlist">${wl.map(({e,x})=>`<div class="wcard"><div class="wc-h"><label class="wn-l"><small>Nombre en tu campaña</small><span class="wn-in">${I.edit}<input class="inp wname" data-wn="${e.id}" value="${esc(e.n||x.w.name)}" placeholder="${esc(x.w.name)}"></span></label>
   <label class="wn-l"><small>Estadísticas de</small><select class="sel" data-wbase="${e.id}">${['s','m'].map(cat=>`<optgroup label="${cat==='s'?'Sencillas':'Marciales'}">${Object.values(WEAPONS).filter(w=>w.cat===cat).map(w=>opt(w.id,w.name,e.w)).join('')}</optgroup>`).join('')}</select></label>
   <label class="wn-l"><small>Bono mágico</small><input class="inp mono" type="number" min="0" max="3" data-wmb="${e.id}" value="${e.mb||''}" placeholder="+0" style="width:70px"></label><span style="flex:1"></span>${ed?`<button class="btn ghost icon sm" data-wdel="${e.id}" aria-label="Quitar arma">${I.x}</button>`:''}</div>
   <div class="wprops muted">${x.w.cat==='s'?'Arma sencilla':'Arma marcial'} · ${esc(x.props||'sin propiedades')} · ${x.w.dmg} ${esc(x.w.type)}</div>
   <ul class="wl">${x.lines.map(l=>lineHTML(l,e.n||x.w.name)).join('')}</ul>${x.notes.length?`<div class="wnotes">${x.notes.map(n=>`<div>${esc(n)}</div>`).join('')}</div>`:''}</div>`).join('')}
   <div class="wcard un"><div class="wc-h"><b>Golpe sin armas</b><small class="muted">${R.martial?'Artes marciales':'puñetazo, patada o cabezazo'}</small></div><ul class="wl">${lineHTML({title:`Golpe (basado en ${AB_SHORT[unarmedAb]})`,atk:R.ab[unarmedAb].mod+R.pb,parts:[`${AB_SHORT[unarmedAb]} ${sgn(R.ab[unarmedAb].mod)}`,`competencia +${R.pb}`],dmg:[{die:unarmedDie,m:R.ab[unarmedAb].mod,label:''}],type:'contundente'},'Golpe sin armas')}</ul></div>
   ${(ch.attacks||[]).filter(a=>a.n).length?`<div class="wcard"><div class="wc-h"><b>Otros ataques</b></div><ul class="wl">${ch.attacks.filter(a=>a.n).map(a=>`<li><span class="wl-t">${esc(a.n)}:</span> ${roll('1d20'+(/^[+-]/.test(a.b||'')?a.b:'+'+(Number(a.b)||0)),a.n,esc(a.b||'+0')+' a impactar')}${a.d?` | ${roll(String(a.d).replace(/\s/g,''),'Daño · '+a.n,esc(a.d))} daño`:''}</li>`).join('')}</ul></div>`:''}
  </div>
 </section>

 <section class="panel" id="s-sk"><div class="phead"><h3 class="h3">Habilidades competentes y rasgos especiales</h3></div>
  ${ed?`<div class="picks">${clsSkN?skPick('clsSk',clsSkL,clsSel,clsSkN,`Habilidades de ${ch.cls}`):''}${spSkN?skPick('spSk',sp.skOpt[1],spSel,spSkN,sp.skOpt[2]):''}${featSk?skPick('featSk',ALL_SK,featSel,3,'Dote Habilidoso'):''}${R.expMax?skPick('exp',Object.keys(R.sk),(ch.exp||[]).filter(k=>R.sk[k]),R.expMax,cr.expFrom||'Pericia'):''}</div>`:''}
  <div class="sklist">${Object.keys(R.sk).length?[...Object.keys(R.sk),...ALL_SK.filter(k=>!R.sk[k]&&R.skills[k].parts.length>1)].sort((a,b)=>SK_NAME[a].localeCompare(SK_NAME[b])).map(k=>{ const s=R.skills[k]; return `<div class="skr">${roll('1d20'+(s.val>=0?'+':'')+s.val,SK_NAME[k],`<span class="mono">${sgn(s.val)}</span>`)}<div><b>${SK_NAME[k]}</b>${s.exp?' <span class="tag">Pericia</span>':''}${!R.sk[k]?' <span class="tag ix">Sin competencia, con bono</span>':''}<div class="src">${R.sk[k]?esc(R.sk[k].join(' · '))+' — ':''}${esc(s.parts.join(', '))}</div></div></div>`; }).join(''):`<p class="muted">${need('Todavía no tenés habilidades competentes: elegí las de tu clase arriba.')}</p>`}</div>
  <details class="why"><summary>Todas las habilidades</summary><div class="skills">${SKILLS.map(([k,n,a])=>`<div class="skl"><span class="nm">${n} <small class="muted">${AB_SHORT[a]}</small></span>${R.skills[k].prof?'<span class="muted">●</span>':''}${roll('1d20'+(R.skills[k].val>=0?'+':'')+R.skills[k].val,n,`<span class="mono">${sgn(R.skills[k].val)}</span>`)}</div>`).join('')}</div></details>
  <div class="grid2" style="margin-top:12px">
   <div class="trbox"><div class="eyebrow">Otras competencias</div>
    <div class="tr"><b>Tiradas de salvación</b> <small class="src">Clase (${esc(ch.cls||'—')})</small><div>${AB_KEYS.filter(k=>R.saves[k].prof).map(k=>AB_NAME[k]).join(', ')||'—'}</div></div>
    <div class="tr"><b>Armas</b> <small class="src">Clase${ch.clsOpt&&/Protector|Guardián/.test(ch.clsOpt)?' + '+esc(R.choice.name)+' ('+esc(ch.clsOpt)+')':''}</small><div>${esc(R.wpnText||'—')}</div></div>
    <div class="tr"><b>Armaduras</b> <small class="src">Clase</small><div>${esc(R.armText)}</div></div>
    ${bg?`<div class="tr"><b>Herramientas</b> <small class="src">Trasfondo (${esc(bg.name)})</small><div>${esc(bg.tool)}</div></div>`:''}
    <label class="f" style="margin-top:6px"><span>Idiomas <small class="muted">Común + 2 a elección${cr.langs?' + '+cr.langs+' (clase)':''}${bg&&bg.langs?' · tu trasfondo da: '+esc(bg.langs):''}</small></span><input class="inp" data-t="langs" value="${esc(ch.langs||'')}" placeholder="Común, Élfico, Silvano${cr.langs?', '+cr.langs:''}"></label>
   </div>
   <div class="trbox"><div class="eyebrow">Dotes</div>${featsList||'<p class="muted">Sin dotes todavía.</p>'}</div>
  </div>
  <div class="trbox" style="margin-top:12px"><div class="eyebrow">Rasgos de clase${cl?` · ${esc(cl.name)} nivel ${R.L}`:''}</div>
   ${R.choice&&ch.clsOpt&&!R.choice.free?`<div class="tr"><b>${esc(R.choice.name)}: ${esc(ch.clsOpt)}</b> <small class="src">${esc(cl.name)} nv ${R.choice.lvl}</small><div>${esc(R.choice.opts[ch.clsOpt])}</div></div>`:''}
   ${R.style?`<div class="tr"><b>Estilo de combate: ${esc(R.style)}</b> <small class="src">${esc(cl.name)} nv ${cr.style}</small><div>${esc(FIGHT_STYLES[R.style])}</div></div>`:''}
   ${clsFeats.filter(f=>!(R.choice&&f[1]===R.choice.name&&ch.clsOpt)).map(f=>`<div class="tr"><b>${esc(f[1])}</b> <small class="src">${esc(cl.name)} nv ${f[0]}</small><div>${esc(f[2])}</div></div>`).join('')||(!cl?'<p class="muted">Elegí una clase para ver sus rasgos.</p>':'')}
   ${subFeats.map(f=>`<div class="tr"><b>${esc(f[1])}</b> <small class="src">${esc(ch.sub)} nv ${f[0]}</small><div>${esc(f[2])}</div></div>`).join('')}
   ${ch.sub&&!subFeats.length?`<p class="muted" style="font-size:.88rem">Los rasgos de ${esc(ch.sub)} no están cargados; anotalos abajo.</p>`:''}
   <label class="f" style="margin-top:8px"><span>Notas de rasgos</span><textarea class="inp" data-t="traits" rows="3" placeholder="Rasgos de subclase, invocaciones, dones, objetos especiales…">${esc(ch.traits||'')}</textarea></label>
  </div>
  <div class="trbox" style="margin-top:12px"><div class="row" style="justify-content:space-between"><div class="eyebrow">Rasgos de combate propios</div>${ed?`<button class="btn sm" data-cfadd>${I.plus} Agregar</button>`:''}</div>
   ${(ch.cfeats||[]).map((f,i)=>`<div class="tr"><b>${esc(f.name)}</b> <small class="src">${esc(CF_SEC[f.sec]||'Rasgo')}</small>${ed?` <button class="btn ghost icon sm" data-cfdel="${i}" aria-label="Quitar ${esc(f.name)}" style="float:right">${I.x}</button>`:''}<div>${rollify(f.desc||'')}</div></div>`).join('')||'<p class="muted" style="margin:4px 0 0;font-size:.88rem">Elegí de los predeterminados (los de las criaturas oficiales) o creá los tuyos: ataques, reacciones, auras…</p>'}
  </div>
 </section>

 <section class="panel" id="s-inv"><div class="phead"><h3 class="h3">Inventario</h3>${ed?`<div class="row" style="gap:6px">${cr.equip&&!ch.kitDone&&!(ch.items||[]).length&&!(ch.weapons||[]).length?`<button class="btn sm ghost" id="invKit">Agregar equipo inicial de ${esc(ch.cls)}</button>`:''}<button class="btn sm" id="invAdd">${I.plus} Objeto</button></div>`:''}</div>
  <div class="coins">${COINS.map(([k,t])=>`<label><small>${t}</small><input class="inp mono" data-coin="${k}" type="number" min="0" value="${esc((ch.coins||{})[k]||'')}" placeholder="0"></label>`).join('')}</div>
  <div class="inv">${(ch.items||[]).map(it=>`<div class="invr"><input class="inp mono" type="number" min="0" data-iq="${it.id}" value="${esc(it.q??1)}" style="width:62px" aria-label="Cantidad"><input class="inp" data-in="${it.id}" value="${esc(it.n||'')}" placeholder="Objeto"><input class="inp" data-inote="${it.id}" value="${esc(it.note||'')}" placeholder="Notas"><button class="btn ghost icon sm" data-idel="${it.id}" aria-label="Quitar">${I.x}</button></div>`).join('')||'<p class="muted" style="margin:0">Sin objetos.</p>'}</div>
  <p class="muted" style="font-size:.84rem;margin:10px 0 0">La armadura y las armas que usás se eligen en Defensa y en Armas.${bg?` Tu trasfondo te da su equipo o 50 po; anotalo acá.`:''}</p>
  ${ch.invNotes?`<label class="f" style="margin-top:8px"><span>Notas de equipo anteriores</span><textarea class="inp" data-t="invNotes" rows="3">${esc(ch.invNotes)}</textarea></label>`:''}
 </section>

 ${R.cantripMax||R.prepMax||(ch.cantrips||[]).length||(ch.spellsL||[]).length||(R.auto||[]).length?`<div class="grid2" id="s-sp">
  <section class="panel"><div class="phead"><h3 class="h3">Trucos</h3><span class="${myC.length<R.cantripMax?'need':'muted'}">${myC.length}/${R.cantripMax}</span>${ed?`<button class="btn sm" data-pickspell="c">${I.plus} Elegir</button>`:''}</div>
   ${R.castAb?`<p class="muted" style="margin:-4px 0 8px;font-size:.86rem">Usan ${AB_NAME[R.castAb]}: ataque ${sgn(R.spAtk)}, CD ${R.spDC}. Se usan sin gastar espacios.</p>`:''}
   ${autoC.map(autoSpellRow).join('')}${myC.map(n=>spellRow(n,0)).join('')||(autoC.length?'':'<p class="muted" style="margin:0">Sin trucos.</p>')}</section>
  <section class="panel"><div class="phead"><h3 class="h3">Conjuros</h3><span class="${myS.length<R.prepMax?'need':'muted'}">${myS.length}/${R.prepMax} preparados${autoS.length?` · ${autoS.length} siempre preparado${autoS.length===1?'':'s'}`:''}</span>${ed?`<button class="btn sm" data-pickspell="s">${I.plus} Elegir</button>`:''}</div>
   <div class="slots2">${slotsHTML||'<p class="muted" style="margin:0">Todavía no tenés espacios de conjuro.</p>'}</div>
   ${landHTML}${miHTML}
   ${[1,2,3,4,5,6,7,8,9].map(l=>{ const au=autoS.filter(x=>x.level===l), ls=myS.filter(n=>((spByName(n)||{}).level||1)===l); return au.length||ls.length?`<div class="eyebrow" style="margin:12px 0 4px">Nivel ${l}</div>${au.map(autoSpellRow).join('')}${ls.map(n=>spellRow(n,l)).join('')}`:''; }).join('')||'<p class="muted" style="margin:8px 0 0">Sin conjuros preparados.</p>'}
   ${ch.spellNotes?`<label class="f" style="margin-top:8px"><span>Notas de conjuros anteriores</span><textarea class="inp" data-t="spellNotes" rows="3">${esc(ch.spellNotes)}</textarea></label>`:''}
  </section></div>`:''}
 </fieldset></div>`;
 /* ---- eventos ---- */
 const root=$('.sheet',v);
 root.querySelectorAll('[data-jump]').forEach(a=>a.onclick=e=>{ e.preventDefault(); $('#'+a.dataset.jump)?.scrollIntoView({behavior:'smooth',block:'start'}); });
 if(!ed) return;
 const saved=()=>{ const s=$('#shSaved'); if(s){ s.textContent=Auth.on?'Guardando…':'Guardado'; clearTimeout(saved.t); saved.t=setTimeout(()=>{ if(s.isConnected) s.textContent=Auth.on?'Guardado en tu cuenta':'Guardado'; },1400); } };
 const save=()=>{ applyDerived(ch,charRules(ch)); Store.put('characters',ch); saved(); };
 const rr=()=>{ const y=window.scrollY; save(); render(true); requestAnimationFrame(()=>window.scrollTo(0,y)); };
 const byId=(arr,id)=>(arr||[]).find(x=>x.id===id);
 root.addEventListener('input',e=>{ const t=e.target, d=t.dataset;
  if(d.t){ ch[d.t]=t.value; if(d.t==='name'&&!ch.portrait){ const a=$('.sh-av',root); if(a&&a.firstChild&&a.firstChild.nodeType===3) a.firstChild.nodeValue=(t.value||'?')[0]; } save(); }
  else if(d.wn){ const w=byId(ch.weapons,d.wn); if(w){ w.n=t.value.trim()===(WEAPONS[w.w]||{}).name?'':t.value; save(); } }
  else if(d.in){ const it=byId(ch.items,d.in); if(it){ it.n=t.value; save(); } }
  else if(d.inote){ const it=byId(ch.items,d.inote); if(it){ it.note=t.value; save(); } }
  else if(d.coin){ ch.coins=Object.assign({},ch.coins,{[d.coin]:t.value===''?'':Number(t.value)}); save(); }
  else if(d.iq){ const it=byId(ch.items,d.iq); if(it){ it.q=t.value===''?'':Number(t.value); save(); } } });
 root.addEventListener('change',e=>{ const t=e.target, d=t.dataset;
  if(d.mi){ const [fn,slot]=d.mi.split('|'); const mi=Object.assign({},ch.mi), v=Object.assign({c:[]},mi[fn]); v.c=[...(v.c||[])]; if(slot==='s') v.s=t.value; else v.c[slot==='c0'?0:1]=t.value; mi[fn]=v; ch.mi=mi; rr(); return; }
  if(d.gf){ const g=Object.assign({},ch.gfeats); if(t.value) g[d.gf]=t.value; else delete g[d.gf]; ch.gfeats=g; rr(); return; }
  if((t.value==='__otra'||t.value==='__hb')&&d.f){ const f=d.f, kind={cls:'cls',species:'species',sub:'sub',lineage:'lineage'}[f]; t.value=ch[f]||'';
   hbEditor(kind,null,{cls:ch.cls,species:ch.species},o=>{ if(!o) return; const old=ch[f]; ch[f]=o.name;
    if(f==='cls'){ ch.clsOpt=''; ch.style=''; ch.sub=''; ch.clsSk=[]; if(AB_KEYS.every(k=>Number((ch.base||{})[k]||10)===10)||JSON.stringify(ch.base||{})===JSON.stringify(suggestAbilities(old))) ch.base=suggestAbilities(o.name); }
    if(f==='species'){ ch.lineage=''; ch.spSk=[]; ch.ctype=''; ch.size=o.size&&!o.size.includes(' o ')?o.size:''; }
    rr(); }); return; }
  if(d.f){ const f=d.f, old=ch[f]; ch[f]=t.value;
   if(f==='bg'){ ch.bgSk=[]; ch.bgAsi=suggestBgAsi(ch.cls,t.value,ch); if(!ch.feat||ch.feat===(BACKGROUNDS[old]||{}).feat) ch.feat=''; }
   if(f==='feat'&&!t.value) ch.feat='';
   if(f==='cls'){ ch.clsOpt=''; ch.style=''; ch.sub=''; ch.clsSk=[]; const b=JSON.stringify(ch.base||{}); if(b===JSON.stringify(suggestAbilities(old))||AB_KEYS.every(k=>Number((ch.base||{})[k]||10)===10)){ ch.base=suggestAbilities(t.value); if(ch.bg) ch.bgAsi=suggestBgAsi(t.value,ch.bg); toast('Reordené las características para '+t.value+'.'); } }
   if(f==='species'){ ch.lineage=''; ch.size=''; ch.spSk=[]; ch.ctype=''; const sp2=speciesRule(t.value); if(sp2&&sp2.size&&!sp2.size.includes(' o ')) ch.size=sp2.size; }
   if(f==='armor'&&!t.value) ch.armor='';
   rr(); }
  else if(d.n){ const v2=t.value===''?'':Number(t.value); ch[d.n]=d.n==='level'?clamp(Number(t.value)||1,1,20):v2; if(d.n==='hp'||d.n==='tmp'){ save(); syncCombatHP(ch); } else rr(); }
  else if(d.c){ ch[d.c]=t.checked; if(d.c==='shieldOn'&&t.checked) ch.hasShield=true; rr(); }
  else if(d.base){ ch.base=Object.assign({},ch.base,{[d.base]:clamp(Number(t.value)||10,1,30)}); rr(); }
  else if(d.bga){ ch.bgAsi=Object.assign({},ch.bgAsi,{[d.bga]:Number(t.value)||0}); rr(); }
  else if(d.asi){ ch.asi=Object.assign({},ch.asi,{[d.asi]:Number(t.value)||0}); rr(); }
  else if(d.wmb){ const w=byId(ch.weapons,d.wmb); if(w){ w.mb=Number(t.value)||0; rr(); } }
  else if(d.wbase){ const w=byId(ch.weapons,d.wbase); if(w){ const oldName=(WEAPONS[w.w]||{}).name; if(!w.n||w.n===oldName) w.n=''; w.w=t.value; rr(); } }
  else if(d.auto){ ch[d.auto]=t.value.trim()===d.def?'':t.value.trim(); rr(); }
  else if(d.spd){ const v3=Number(t.value)||0; ch[d.spd]=(v3===Number(d.def))?'':v3; rr(); }
  else if(t.id==='wAdd'&&t.value){ ch.weapons=[...(ch.weapons||[]),{id:uid(),w:t.value,mb:0}]; rr(); } });
 root.addEventListener('click',e=>{ const t=e.target.closest('button,[data-cond]'); if(!t) return; const d=t.dataset;
  if(d.cb){ const arr=(ch[d.cb]||[]).slice(), i=arr.indexOf(d.k); if(i>=0) arr.splice(i,1); else { if(arr.length>=Number(d.max)){ toast('Ya elegiste el máximo; quitá una primero.'); return; } arr.push(d.k); } ch[d.cb]=arr; if(d.cb==='cbAb') ch.bgAsi=arr.length===3?suggestBgAsi(ch.cls,'Personalizado',ch):{}; rr(); return; }
  if(d.pick&&d.have!==undefined&&!(ch[d.pick]||[]).includes(d.k)){ toast(`Ya tenés ${SK_NAME[d.k]} por ${d.have}. Elegí otra.`); return; }
  if(d.pick){ const arr=(d.pick==='exp'?(ch.exp||[]).filter(k=>R.sk[k]):(ch[d.pick]||[])).slice(), k=d.k, i=arr.indexOf(k); if(i>=0) arr.splice(i,1); else { if(d.full){ toast('Ya elegiste el máximo; quitá una primero.'); return; } arr.push(k); } ch[d.pick]=arr; rr(); }
  else if(d.wdel){ ch.weapons=ch.weapons.filter(w=>w.id!==d.wdel); rr(); }
  else if(d.idel){ ch.items=ch.items.filter(w=>w.id!==d.idel); rr(); }
  else if(t.id==='invAdd'){ ch.items=[...(ch.items||[]),{id:uid(),n:'',q:1}]; rr(); setTimeout(()=>{ const l=$$('[data-in]',v).pop(); l&&l.focus(); },60); }
  else if(t.id==='invKit'){ if(starterKit(ch)){ rr(); toast('Equipo inicial agregado.'); } }
  else if(t.id==='abStd'){ ch.base=suggestAbilities(ch.cls); if(ch.bg) ch.bgAsi=suggestBgAsi(ch.cls,ch.bg); rr(); toast('Características ordenadas para '+(ch.cls||'tu clase')+'.'); }
  else if(d.pickspell){ spellPicker(ch,R,d.pickspell,rr); }
  else if(d.spdel){ ch[d.spdel]=(ch[d.spdel]||[]).filter(n=>n!==d.n); rr(); }
  else if(d.bgpick!==undefined){ bgPicker(ch.bg,n=>{ if(n===ch.bg) return; const old=ch.bg; ch.bg=n; ch.bgSk=[]; ch.bgAsi=suggestBgAsi(ch.cls,n,ch); if(!ch.feat||ch.feat===(BACKGROUNDS[old]||{}).feat) ch.feat=''; rr(); toast(n?`Trasfondo: ${n}.`:'Trasfondo quitado.'); }); }
  else if(d.hbedit){ const k=d.hbedit, f=k, cur=hbGet(k,ch[f],k==='sub'?ch.cls:k==='lineage'?ch.species:undefined); if(cur) hbEditor(k,cur,{},o=>{ if(o){ ch[f]=o.name; rr(); } }); }
  else if(d.cfadd!==undefined){ cfPicker(f=>{ ch.cfeats=[...(ch.cfeats||[]),f]; rr(); toast(`${f.name} agregado.`); }); }
  else if(d.cfdel!==undefined){ ch.cfeats=(ch.cfeats||[]).filter((x,i)=>i!==Number(d.cfdel)); rr(); }
  else if(d.photo==='pick'){ pickPortrait(url=>{ ch.portrait=url; rr(); toast('Foto guardada.'); }); }
  else if(d.photo==='del'){ delete ch.portrait; rr(); }
  else if(sheetAct(t,ch,R,rr,root)) return;
  else if(t.id==='shMore') sheetMenu(ch,t); });
 $('#shCombat')?.addEventListener('click',()=>{ const cs=CS(); if(cs.list.find(k=>k.ref===ch.id)){ toast('Ya está en el combate.'); return; } cs.list.push({id:uid(),name:ch.name||'PJ',kind:'pj',ref:ch.id,init:null,dex:R.ab.dex.mod,ac:R.ac,hp:ch.hp??R.max,max:R.max,tmp:ch.tmp||0,conds:[],conc:false,ds:{s:0,f:0},level:R.L}); clog(`Se une ${ch.name}`); saveCombat(); toast(`${ch.name} entra al combate.`); });
};
function vFichaOld(v){ const c=Store.data.characters[FICHA.id];
 if(!c){ v.innerHTML=`<div class="wrap"><div class="empty"><div class="h3">Ficha no encontrada.</div>Se borró o ya no estás en esa campaña.<div style="margin-top:12px"><button class="btn" data-go="${getMode()==='player'?'jugador':'personajes'}">${I.back} Volver</button></div></div></div>`; return; }
 v.innerHTML=`<div class="wrap"><div class="panel sh-sum"><div class="av" style="background:${esc(c.color||'#d6a44c')};width:64px;height:64px;font-size:1.8rem">${avIn(c)}</div><div><h2 class="h2">${esc(c.name||'Sin nombre')}</h2><div class="muted">${esc([c.species,c.cls&&(c.cls+(c.sub?' · '+c.sub:'')),'Nivel '+(c.level||1)].filter(Boolean).join(' · '))}</div><div class="muted" style="font-size:.85rem">Jugador: ${esc(c.ownerName||'')}</div><p class="muted" style="font-size:.88rem">Solo su jugador y el DM ven la ficha completa.</p><button class="btn" data-go="jugador">${I.back} Volver</button></div></div></div>`; }
/* ----- Lore, en su propia vista ----- */
const LORE_FIELDS=[['look','Apariencia',4,'Cómo se ve: rasgos, ropa, marcas…'],['pers','Rasgos de personalidad',3,''],['ideals','Ideales',2,''],['bonds','Vínculos',2,''],['flaws','Defectos',2,''],['story','Historia',10,'De dónde viene, qué le pasó, por qué se hizo aventurero…'],['allies','Aliados, enemigos y organizaciones',4,''],['lNotes','Objetivos y notas',5,'']];
function vLore(v,ch,ed){
 const back='ficha/'+ch.id;
 v.innerHTML=`<div class="wrap sheet lore"><div class="panel sh-head"><button class="btn ghost icon" data-go="${back}" aria-label="Volver a la hoja">${I.back}</button><div class="av sh-av" style="background:${esc(ch.color||'#d6a44c')}">${avIn(ch)}</div><div class="sh-id"><span class="eyebrow">Lore</span><h2 class="h1" style="margin:0">${esc(ch.name||'Sin nombre')}${ch.nick?` <small class="muted" style="font-size:.5em">“${esc(ch.nick)}”</small>`:''}</h2><div class="sh-meta"><span>${esc([ch.species,ch.cls,ch.bg].filter(Boolean).join(' · '))}</span><span class="sh-saved muted" id="shSaved"></span></div></div><div class="sh-act"><button class="btn sm" data-go="${back}">Volver a la hoja</button></div></div>
 <fieldset class="sh-body" ${ed?'':'disabled'}>
  <section class="panel"><div class="lore-mini">${[['align','Alineamiento'],['age','Edad'],['height','Altura'],['weight','Peso'],['eyes','Ojos'],['hair','Pelo'],['skin','Piel'],['faith','Fe o deidad']].map(([k,t])=>k==='align'?`<label class="f"><span>${t}</span><select class="sel" data-t="align"><option value="">Sin elegir</option>${[...ALIGNMENTS,...(ch.align&&!ALIGNMENTS.includes(ch.align)?[ch.align]:[])].map(a=>`<option ${a===ch.align?'selected':''}>${esc(a)}</option>`).join('')}</select></label>`:`<label class="f"><span>${t}</span><input class="inp" data-t="${k}" value="${esc(ch[k]||'')}"></label>`).join('')}</div></section>
  <div class="grid2">${LORE_FIELDS.map(([k,t,r,ph])=>`<section class="panel ${k==='story'?'span2':''}"><h3 class="h3">${t}</h3><textarea class="inp" data-t="${k}" rows="${r}" placeholder="${esc(ph)}">${esc(ch[k]||'')}</textarea></section>`).join('')}</div>
 </fieldset></div>`;
 if(!ed) return;
 $('.lore',v).addEventListener('input',e=>{ const d=e.target.dataset; if(!d.t) return; ch[d.t]=e.target.value; Store.put('characters',ch); const s=$('#shSaved'); if(s){ s.textContent='Guardado'; } });
}
