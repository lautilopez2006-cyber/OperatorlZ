/* ===== Grimorio de papel: sin efectos decorativos =====
   Apaga el fondo animado, las partículas, el dado 3D, los carteles del combate, la entrada y la bienvenida.
   Lo único que se anima es lo que informa: un destacado corto al cambiar el turno y cuando alguien queda en 0 PG. */
Object.defineProperty(FX,'low',{get:()=>true,configurable:true});
for(const k of ['init','start','draw','setPlane','portal','loop']) if(typeof GL[k]==='function') GL[k]=()=>{};
Ambient.init=()=>{}; Ambient.set=()=>{};
diceFX=()=>{}; turnBanner=()=>{}; vignette=()=>{}; intro=()=>{}; countUps=()=>{}; navInd=()=>{}; flipPlay=()=>{}; fxProbe=()=>{}; tiltStep=()=>{};
welcome=()=>{};
applyPlane=function(id,save){ curPlane='material'; document.documentElement.dataset.plane='material'; };
const _shellG=shell;
shell=function(){ _shellG(); for(const s of ['.nebula','.grain','#ambient','#portal','#fxq','.nav-ind']) $$(s).forEach(e=>e.remove());
 const b=$('.brand'); if(b){ b.innerHTML=`<span class="logo" aria-hidden="true">${D20_ICON}</span><div><b>OperatorlZ</b><small>${getMode()==="player"?"Modo jugador":"Pantalla del DM"}</small></div>`; } };
const D20_ICON='<svg viewBox="0 0 40 40" width="26" height="26" fill="none" stroke="currentColor" stroke-linejoin="round"><path d="M20 3 35 11.5v17L20 37 5 28.5v-17z" stroke-width="2.2"/><path d="M20 3 11.5 19h17zM11.5 19 20 37l8.5-18M5 11.5l6.5 7.5M35 11.5l-6.5 7.5M5 28.5l6.5-9.5M35 28.5l-6.5-9.5" stroke-width="1.4"/></svg>';
/* Destacado breve (informativo) */
function flashEl(el){ if(!el||reduced) return; el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash'); setTimeout(()=>el.classList.remove('flash'),220); }
const _nextTurnG=nextTurn;
nextTurn=function(){ _nextTurnG(); requestAnimationFrame(()=>flashEl($('.cmb.cur'))); };
const _hpChangeG=hpChange;
hpChange=function(id,a){ _hpChangeG(id,a); const x=CS().list.find(k=>k.id===id); if(x&&x.hp<=0) requestAnimationFrame(()=>flashEl($(`.cmb[data-cid="${id}"]`))); };
const _vCombateG=vCombate; vCombate=function(v){ _vCombateG(v); $$('.tl-strip',v).forEach(e=>e.remove()); };
/* Dotes: filas desplegables */
document.addEventListener('click',e=>{ const f=e.target.closest('.card.feat'); if(!f||e.target.closest('button,a,[data-roll]')) return; f.classList.toggle('open'); f.setAttribute('aria-expanded',f.classList.contains('open')); });
