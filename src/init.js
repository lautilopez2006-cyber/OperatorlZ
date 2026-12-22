/* En iPhone, tocar un campo de texto chico hace zoom y la pantalla queda corrida: lo evitamos (igual se puede hacer zoom con dos dedos) */
if(/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)){ const vm=document.querySelector('meta[name=viewport]'); if(vm&&!/maximum-scale/.test(vm.content)) vm.content+=',maximum-scale=1'; }
/* ===== Arranque ===== */
const VIEWS={mesa:vMesa,combate:vCombate,personajes:vPersonajes,pnj:vPNJ,mapas:vMapas,wiki:vWiki,bestiario:vMonstruos,hechizos:vHechizos,especies:vEspecies,clases:vClases,dotes:vDotesW,objetos:vObjetos,reglas:vReglas,biblioteca:vBiblioteca,campana:vCampana,jugador:vJugador,ficha:vFicha,unirse:vUnirse,machete:vMachete,taller:vTaller,leer:vLeer,notas:vNotas,encuentros:vEncuentros,improvisar:vImprovisar};
/* En modo jugador, las secciones del DM y los monstruos muestran un aviso */
for(const k of DM_ONLY_ROUTES){ const f=VIEWS[k]; if(f) VIEWS[k]=v=>isPlayer()?vDMOnly(v,k):f(v); }
for(const k of Object.keys(VIEWS)){ const f=VIEWS[k]; VIEWS[k]=v=>{ const r=f(v); decorateView(v); return r; }; }
(async()=>{ await BigDB.load('notes');
Store.init(); shell(); Ambient.init();
WIKI.load().then(()=>{ if(WIKI.count()&&['wiki','bestiario','hechizos','objetos','especies'].includes(route)) render(true); counts(); });
(()=>{ const p=planeById((Store.docs.settings||{}).plane||lsGet('oz:plane','material')); curPlane=p.id; document.documentElement.dataset.plane=p.id; Ambient.set(p.fx,p.c); render(); })();
setTimeout(()=>{ if(Store.list('manuals').some(m=>m.ocr&&m.ocr.done<m.ocr.total&&!m.ocrFail)) OCR.kick(); },3000);
})();
/* Instalable y sin conexión: sw.js guarda la última versión que se abrió */
if('serviceWorker' in navigator&&location.protocol!=='file:') addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
