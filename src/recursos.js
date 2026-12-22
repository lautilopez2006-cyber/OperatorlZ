/* ===== Recursos del personaje: usos de clase, especie y dotes, dados de golpe y Forma salvaje =====
   Se calculan solos según la clase y el nivel (reglas 2024). Lo gastado se guarda en ch.resU = {clave: usados}; la forma elegida, en ch.wild, y las conocidas, en ch.wforms. */
const byLv=(L,...p)=>{ let v=0; for(const [l,n] of p) if(L>=l) v=n; return v; };
function charRes(ch,R){ const L=R.L, c=ch.cls, o=[], cha=Math.max(1,R.ab.cha.mod), add=(k,n,max,s,note='',x={})=>{ if(max>0) o.push(Object.assign({k,n,max,s,note},x)); }; /* s: lo que vuelve con un descanso corto (número o 'todo') */
 if(c==='Bárbaro') add('furia','Furia',byLv(L,[1,2],[3,3],[6,4],[12,5],[17,6]),1,`+${L<9?2:L<16?3:4} al daño y resistencia a contundente, cortante y perforante`);
 if(c==='Bardo') add('insp','Inspiración bárdica',cha,L>=5?'todo':0,`d${L<5?6:L<10?8:L<15?10:12}`);
 if(c==='Clérigo'&&L>1) add('canal','Canalizar divinidad',byLv(L,[2,2],[6,3],[18,4]),1);
 if(c==='Druida'&&L>1) add('salvaje','Forma salvaje',byLv(L,[2,2],[6,3],[17,4]),1);
 if(c==='Guerrero'){ add('aliento','Tomar aliento',byLv(L,[1,2],[4,3],[10,4]),1,`1d10+${L} PG`,{heal:`1d10+${L}`}); add('oleada','Oleada de acción',byLv(L,[2,1],[17,2]),'todo'); add('indom','Indómito',byLv(L,[9,1],[13,2],[17,3]),0,`Repetí una salvación con +${L}`); }
 if(c==='Monje'&&L>1) add('conc','Puntos de concentración',L,'todo');
 if(c==='Paladín'){ add('manos','Imposición de manos',5*L,0,'Reserva de PG',{pool:1}); if(L>2) add('canal','Canalizar divinidad',byLv(L,[3,2],[11,3]),1); }
 if(c==='Explorador') add('marca','Marca del cazador gratis',byLv(L,[1,2],[5,3],[9,4],[13,5],[17,6]),0);
 if(c==='Hechicero'){ add('innata','Hechicería innata',2,0,'1 minuto: +1 a la CD y ventaja en ataques de conjuro'); if(L>1) add('puntos','Puntos de hechicería',L,0); }
 if(c==='Brujo'&&L>1) add('astucia','Astucia mágica',1,0,'Recuperás la mitad de los espacios de pacto');
 if(c==='Mago') add('recup','Recuperación arcana',1,0,`Tras un descanso corto recuperás hasta ${Math.ceil(L/2)} niveles de espacios`);
 const sp=norm(ch.species||''), pb=R.pb;
 if(/aasimar/.test(sp)){ add('sanar','Manos curativas',1,0,`${pb}d4 PG`,{heal:`${pb}d4`}); if(L>2) add('revel','Revelación celestial',1,0); }
 if(/draconido|dragonborn/.test(sp)) add('soplo','Ataque de aliento',pb,0,`${byLv(L,[1,1],[5,2],[11,3],[17,4])}d10 · CD ${8+pb+R.ab.con.mod}`);
 if(/^orco|semiorco/.test(sp)) { add('adren','Subidón de adrenalina',pb,'todo',`Corrés y ganás ${pb} PG temporales`); add('implac','Resistencia implacable',1,0,'Al caer a 0 PG quedás con 1'); }
 if(/^enano/.test(sp)) add('piedra','Afinidad con la piedra',pb,0,'Sentido de la vibración 18 m, 10 minutos');
 if(/goliat/.test(sp)) add('gigante','Ascendencia de gigante',pb,0);
 if((R.feats||[]).some(f=>/^Afortunad/.test(f.name))) add('suerte','Puntos de suerte',pb,0);
 return o; }
const resUsed=(ch,r)=>clamp(Number((ch.resU||{})[r.k])||0,0,r.max), hdUsed=(ch,R)=>clamp(Number(ch.hdU)||0,0,R.L);
function resPanel(ch,R,ed){ const l=charRes(ch,R), hd=R.cl?R.cl.hd:8, left=R.L-hdUsed(ch,R), dis=ed?'':'disabled';
 const row=r=>{ const u=resUsed(ch,r), q=r.max-u, big=r.max>6; return `<div class="rs-r"><div class="rs-n"><b>${esc(r.n)}</b>${r.note?`<small>${esc(r.note)}</small>`:''}</div>${big?`<div class="rs-c"><button class="btn sm icon" data-res="${r.k}:1" ${dis} aria-label="Gastar ${esc(r.n)}">−</button><span class="mono"><b>${q}</b>/${r.max}</span><button class="btn sm icon" data-res="${r.k}:-1" ${dis} aria-label="Recuperar ${esc(r.n)}">+</button></div>`:`<div class="rs-p">${Array.from({length:r.max},(_,i)=>`<button class="pip ${i<u?'used':''}" data-resp="${r.k}:${i}" ${dis} aria-label="${esc(r.n)}: uso ${i+1}${i<u?', gastado':''}"></button>`).join('')}</div>`}</div>`; };
 return `<section class="panel rs"><div class="phead"><h3 class="h3">Recursos</h3></div>${l.map(row).join('')}<div class="rs-r"><div class="rs-n"><b>Dados de golpe</b><small>d${hd}${R.ab.con.mod?' '+sgn(R.ab.con.mod):''} para curarte en un descanso corto</small></div><div class="rs-c"><span class="mono"><b>${left}</b>/${R.L}</span>${ed?`<button class="btn sm" data-hdie ${left?'':'disabled'}>Gastar uno</button>`:''}</div></div></section>`; }

/* ---- Forma salvaje ---- */
const wsMoon=ch=>/luna/i.test(ch.sub||''), wsMaxCR=(ch,R)=>wsMoon(ch)&&R.L>2?Math.max(1,Math.floor(R.L/3)):R.L>=8?1:R.L>=4?.5:.25, wsKnown=R=>byLv(R.L,[2,4],[4,6],[8,8]);
const wsBeasts=(ch,R)=>allMonsters().filter(m=>/^Bestia/.test(m.type)&&!/enjambre/i.test(m.type+m.name)&&crNum(m.cr)<=wsMaxCR(ch,R)&&(R.L>=8||!/volar/.test(m.speed)));
const wsForm=ch=>ch.wild&&allMonsters().find(m=>m.id===ch.wild), wsAC=(ch,R,m)=>Math.max(Number(m.ac)||10,wsMoon(ch)?13+R.ab.wis.mod:0);
function wildPanel(ch,R,ed){ if(ch.cls!=='Druida'||R.L<2) return ''; const cur=wsForm(ch), kn=(ch.wforms||[]).map(id=>allMonsters().find(m=>m.id===id)).filter(Boolean), left=(()=>{ const r=charRes(ch,R).find(x=>x.k==='salvaje'); return r?r.max-resUsed(ch,r):0; })();
 if(cur) return `<section class="panel rs ws"><div class="phead"><h3 class="h3">Sos: ${esc(cur.name)}</h3>${ed?'<button class="btn sm" data-wback>Volver a mi forma</button>':''}</div><p class="ws-t">Conservás tus PG, tus dados de golpe, tu Inteligencia, tu Sabiduría, tu Carisma, tus competencias y tu habla. No podés lanzar conjuros, pero sí mantener la concentración.${wsAC(ch,R,cur)>cur.ac?` Tu CA es <b>${wsAC(ch,R,cur)}</b> por el Círculo de la Luna.`:''}</p>${statblock(cur,true)}</section>`;
 return `<section class="panel rs ws"><div class="phead"><h3 class="h3">Forma salvaje</h3>${ed?'<button class="btn sm" data-wpick>Elegir formas</button>':''}</div>${kn.length?kn.map(m=>`<div class="rs-r"><button class="ws-m" data-wsee="${esc(m.id)}"><b>${esc(m.name)}</b><small>VD ${esc(m.cr)} · CA ${wsAC(ch,R,m)} · ${esc(m.speed)}</small></button>${ed?`<button class="btn sm" data-wgo="${esc(m.id)}" ${left?'':'disabled'}>Transformarme</button>`:''}</div>`).join(''):`<p class="muted" style="margin:0">Elegí las ${wsKnown(R)} bestias que conocés (VD ${wsMaxCR(ch,R)===.25?'1/4':wsMaxCR(ch,R)===.5?'1/2':wsMaxCR(ch,R)} como máximo${R.L<8?', sin vuelo':''}).</p>`}</section>`; }
function wildPick(ch,R,done){ const all=wsBeasts(ch,R).sort((a,b)=>crNum(b.cr)-crNum(a.cr)||a.name.localeCompare(b.name)), sel=new Set((ch.wforms||[]).filter(id=>all.some(m=>m.id===id))), max=wsKnown(R);
 const md=modal({title:'Formas que conocés',wide:true,body:`<div class="row" style="flex-wrap:nowrap;margin-bottom:8px"><input class="inp" id="wsq" placeholder="Buscar por nombre, velocidad o rasgo…" aria-label="Buscar bestias"><b class="mono" id="wsn" style="white-space:nowrap"></b></div><div id="wsl"></div>`,foot:'<button class="btn" data-c>Cancelar</button><button class="btn pri" data-s>Guardar</button>'});
 const draw=()=>{ const q=norm($('#wsq',md.el).value); $('#wsn',md.el).textContent=`${sel.size} de ${max}`; $('#wsl',md.el).innerHTML=all.filter(m=>!q||norm([m.name,m.en,m.speed,...m.traits,...m.actions].join(' ')).includes(q)).map(m=>`<div class="rs-r"><label class="ws-k"><input type="checkbox" value="${esc(m.id)}" ${sel.has(m.id)?'checked':''}><span><b>${esc(m.name)}</b><small>VD ${esc(m.cr)} · CA ${m.ac} · ${esc(m.speed)}${m.traits.length?' · '+esc(m.traits.map(t=>t.split(':')[0]).join(', ')):''}</small></span></label><button class="btn sm ghost" data-wsee="${esc(m.id)}">Ficha</button></div>`).join('')||'<p class="muted">Ninguna coincide.</p>'; }; draw(); $('#wsq',md.el).oninput=draw;
 $('#wsl',md.el).onchange=e=>{ const id=e.target.value; if(e.target.checked){ if(sel.size>=max){ e.target.checked=false; toast(`A tu nivel conocés ${max} formas. Sacá una para elegir otra.`); return; } sel.add(id); } else sel.delete(id); $('#wsn',md.el).textContent=`${sel.size} de ${max}`; };
 $('[data-c]',md.el).onclick=md.close; $('[data-s]',md.el).onclick=()=>{ ch.wforms=[...sel]; md.close(); done(); }; }
document.addEventListener('click',e=>{ const b=e.target.closest&&e.target.closest('[data-wsee]'); if(!b) return; const m=allMonsters().find(x=>x.id===b.dataset.wsee); m&&modal({title:m.name,wide:true,body:statblock(m,true)}); });

/* ---- Acciones: se suman a las de la ficha ---- */
const _sheetActRes=sheetAct;
sheetAct=function(t,ch,R,rr,root){ const d=t.dataset, set=(k,n)=>{ ch.resU=Object.assign({},ch.resU,{[k]:n}); }, L=charRes(ch,R);
 if(d.res){ const [k,n]=d.res.split(':'), r=L.find(x=>x.k===k); if(r){ let q=Number(n); if(r.pool&&q>0){ const a=Number(prompt(`¿Cuántos PG curás? Te quedan ${r.max-resUsed(ch,r)}.`,'5')); if(!a) return true; q=a; } set(k,clamp(resUsed(ch,r)+q,0,r.max)); rr(); } return true; }
 if(d.resp){ const [k,i]=d.resp.split(':'), r=L.find(x=>x.k===k), u=resUsed(ch,r); set(k,+i<u?+i:+i+1); if(+i>=u&&r.heal&&k==='aliento'){ const x=roll(r.heal); ch.hp=Math.min(R.max,(Number(ch.hp??R.max)||0)+x.total); toast(`Tomar aliento: recuperás ${x.total} PG.`); } rr(); syncCombatHP(ch); return true; }
 if('hdie' in d){ const hd=R.cl?R.cl.hd:8, x=roll(`1d${hd}`), n=Math.max(1,x.total+R.ab.con.mod); ch.hdU=hdUsed(ch,R)+1; ch.hp=Math.min(R.max,(Number(ch.hp??R.max)||0)+n); toast(`Dado de golpe: ${x.total}${R.ab.con.mod?' '+sgn(R.ab.con.mod):''} = recuperás ${n} PG.`); rr(); syncCombatHP(ch); return true; }
 if('wpick' in d){ wildPick(ch,R,rr); return true; }
 if(d.wgo){ const r=L.find(x=>x.k==='salvaje'), m=allMonsters().find(x=>x.id===d.wgo); if(!r||resUsed(ch,r)>=r.max){ toast('No te quedan usos de Forma salvaje.','bad'); return true; } set('salvaje',resUsed(ch,r)+1); ch.wild=d.wgo; const tp=R.L*(wsMoon(ch)&&R.L>2?3:1); ch.tmp=Math.max(Number(ch.tmp)||0,tp); toast(`Te transformás en ${m.name}: ${tp} PG temporales.`); rr(); syncCombatHP(ch); return true; }
 if('wback' in d){ ch.wild=''; toast('Volvés a tu forma.'); rr(); return true; }
 if(d.rest){ if(d.rest==='long'){ ch.resU={}; ch.hdU=0; ch.wild=''; } else for(const r of L) if(r.s){ const u=resUsed(ch,r); set(r.k,r.s==='todo'?0:Math.max(0,u-r.s)); } }
 return _sheetActRes(t,ch,R,rr,root); };
{ const _p=vPlay, _c=vClassic; vPlay=function(v,ch,R,ed){ _p(v,ch,R,ed); $('.pl-col',v)?.insertAdjacentHTML('afterbegin',wildPanel(ch,R,ed)+resPanel(ch,R,ed)); }; vClassic=function(v,ch,R,ed){ _c(v,ch,R,ed); $('.cs-wrap',v)?.insertAdjacentHTML('beforebegin',`<div class="rs-duo">${resPanel(ch,R,ed)}${wildPanel(ch,R,ed)}</div>`); }; }
