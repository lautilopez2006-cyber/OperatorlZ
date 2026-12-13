/* ===== Pulido: ir al combate al sumar a alguien, y comodidad en el celular ===== */
/* Al tocar "Al combate" (o "Llevar al combate") en cualquier lado, después de sumar a la criatura o al personaje
   se cierra la ventana abierta y se va a la pestaña Combate. En modo jugador no: el combate lo maneja el DM. */
document.addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b||b.disabled) return;
 const t=b.textContent.replace(/\s+/g,' ').trim(); if(!/^(Al combate|Llevar al combate)$/.test(t)) return;
 if(typeof isPlayer==='function'&&isPlayer()) return;
 setTimeout(()=>{ for(const m of $$('.modal-bg')) { const x=$('[data-x]',m); if(x) x.click(); else m.remove(); }
  if($('.drawer')&&typeof closeDrawer==='function') closeDrawer(true);
  if(route!=='combate') go('combate'); else render(true); },0); });

/* Celular: el botón de dados se esconde mientras bajás y vuelve al subir, para no tapar campos ni botones */
(()=>{ let y=scrollY, hid=false; const mq=matchMedia('(max-width:900px)');
 addEventListener('scroll',()=>{ const f=$('.fab'); if(!f) return; if(!mq.matches){ if(hid){ f.classList.remove('fab-off'); hid=false; } return; }
  const ny=scrollY, d=ny-y; if(Math.abs(d)<8) return; const off=d>0&&ny>120; if(off!==hid){ f.classList.toggle('fab-off',off); hid=off; } y=ny; },{passive:true}); })();

/* Buscador más corto en el celular (la barra se arma después, por eso se revisa cuando cambia la página) */
{ const mq=matchMedia('(max-width:640px)'); const set=()=>{ const q=$('#gq'); if(!q) return; if(!q.dataset.full) q.dataset.full=q.placeholder; const p=mq.matches?'Buscar…':q.dataset.full; if(q.placeholder!==p) q.placeholder=p; };
 setTimeout(set,0); mq.addEventListener?.('change',set); addEventListener('hashchange',()=>setTimeout(set,0)); }

/* Ficha en Editar: marca en la barra de secciones en cuál estás */
(()=>{ let pend=0; addEventListener('scroll',()=>{ if(pend) return; pend=requestAnimationFrame(()=>{ pend=0; const nav=$('.sh-tabs'); if(!nav) return;
  const links=$$('[data-jump]',nav); let cur=null; const lim=(nav.getBoundingClientRect().bottom||0)+24;
  for(const a of links){ const s=document.getElementById(a.dataset.jump); if(s&&s.getBoundingClientRect().top<=lim) cur=a; }
  for(const a of links) a.classList.toggle('on',a===cur);
  if(cur&&nav.scrollWidth>nav.clientWidth){ const l=cur.offsetLeft-nav.clientWidth/2+cur.offsetWidth/2; nav.scrollLeft=Math.max(0,l); } }); },{passive:true}); })();
