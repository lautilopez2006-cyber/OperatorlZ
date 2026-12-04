/* ===== Tareas en segundo plano: barra abajo a la izquierda con progreso y pausa ===== */
const Tasks={
 m:new Map(), open:false, el:null, _raf:0,
 /* o: {label, sub, done, total, pct (0-1), paused, pause(), resume()} */
 set(id,o){ this.m.set(id,Object.assign(this.m.get(id)||{id,t0:Date.now()},o)); this.draw(); },
 end(id){ if(this.m.delete(id)) this.draw(); },
 pctOf(t){ return t.pct!=null?clamp(t.pct,0,1):t.total?clamp(t.done/t.total,0,1):null; },
 draw(){ if(this._raf) return; this._raf=requestAnimationFrame(()=>{ this._raf=0; this.render(); }); },
 mount(){ if(this.el) return this.el; const el=document.createElement('div'); el.id='bgt'; el.className='bgt'; el.setAttribute('role','status'); el.setAttribute('aria-live','polite'); document.body.append(el); this.el=el;
  el.addEventListener('click',e=>{ const b=e.target.closest('[data-tk]'); if(b){ e.stopPropagation(); const t=this.m.get(b.dataset.tk); if(!t) return; if(t.paused) t.resume&&t.resume(); else t.pause&&t.pause(); return; }
   if(e.target.closest('.bgt-pill')){ e.stopPropagation(); this.open=!this.open; this.render(); } });
  document.addEventListener('click',e=>{ if(this.open&&this.el&&e.target.isConnected&&!this.el.contains(e.target)){ this.open=false; this.render(); } });
  addEventListener('resize',()=>this.place()); return el; },
 place(){ const el=this.el; if(!el) return; const foot=$('.rail-foot'), wide=innerWidth>900&&foot&&foot.offsetParent;
  if(wide){ const r=foot.getBoundingClientRect(), rail=foot.closest('.rail')?.getBoundingClientRect(); el.style.bottom=Math.max(12,innerHeight-r.top+6)+'px'; el.style.left=((rail?rail.left:0)+12)+'px'; el.style.width=((rail?rail.width:250)-24)+'px'; el.classList.remove('mob'); }
  else { el.style.bottom=''; el.style.left=''; el.style.width=''; el.classList.add('mob'); } },
 row(t){ const p=this.pctOf(t), pc=p==null?'':Math.round(p*100)+'%';
  return `<div class="bgt-row ${t.paused?'paused':''}"><div class="bgt-rh"><b>${esc(t.label)}</b>${t.pause?`<button class="btn sm ${t.paused?'':'ghost'}" data-tk="${esc(t.id)}">${t.paused?'Reanudar':'Pausar'}</button>`:''}</div>
   <div class="bgt-bar ${p==null&&!t.paused?'ind':''}"><i style="width:${p==null?100:p*100}%"></i></div><small>${t.paused?'En pausa · ':''}${esc(t.sub||'')}${t.sub&&pc?' · ':''}${pc}</small></div>`; },
 render(){ const el=this.mount(), L=[...this.m.values()];
  if(!L.length){ el.classList.remove('on','open'); el.innerHTML=''; this.open=false; return; }
  const run=L.filter(t=>!t.paused), main=run[0]||L[0], p=this.pctOf(main), all=L.every(t=>t.paused);
  el.classList.add('on'); el.classList.toggle('open',this.open); el.classList.toggle('paused',all);
  el.innerHTML=`${this.open?`<div class="bgt-list"><div class="bgt-lh">Tareas en segundo plano</div>${L.map(t=>this.row(t)).join('')}</div>`:''}
   <button class="bgt-pill" aria-expanded="${this.open}" aria-label="Tareas en segundo plano: ${esc(main.label)}"><span class="bgt-ic ${all?'':'spin'}">${all?'❚❚':''}</span>
    <span class="bgt-tx"><b>${esc(main.label)}</b><small>${all?'En pausa':esc(main.sub||'Trabajando…')}${p!=null?' · '+Math.round(p*100)+'%':''}</small></span>${L.length>1?`<span class="bgt-n">+${L.length-1}</span>`:''}
    <span class="bgt-bar ${p==null&&!all?'ind':''}"><i style="width:${p==null?100:p*100}%"></i></span></button>`;
  this.place(); }
};
