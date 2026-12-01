/* ===== Arranque ===== */
const VIEWS={mesa:vMesa,combate:vCombate,personajes:vPersonajes,pnj:vPNJ,mapas:vMapas,wiki:vWiki,bestiario:vMonstruos,hechizos:vHechizos,especies:vEspecies,clases:vClases,dotes:vDotesW,objetos:vObjetos,reglas:vReglas,biblioteca:vBiblioteca,campana:vCampana,jugador:vJugador,ficha:vFicha,unirse:vUnirse};
for(const k of Object.keys(VIEWS)){ const f=VIEWS[k]; VIEWS[k]=v=>{ const r=f(v); decorateView(v); return r; }; }
Store.init(); shell(); Ambient.init();
WIKI.load().then(()=>{ if(WIKI.count()&&['wiki','bestiario','hechizos','objetos','especies'].includes(route)) render(true); counts(); });
(()=>{ const p=planeById((Store.docs.settings||{}).plane||lsGet('oz:plane','material')); curPlane=p.id; document.documentElement.dataset.plane=p.id; $('#plName').textContent=p.name; Ambient.set(p.fx,p.c); render(); })();
setTimeout(()=>{ if(Store.list('manuals').some(m=>m.ocr&&m.ocr.done<m.ocr.total&&!m.ocrFail)) OCR.kick(); },3000);
