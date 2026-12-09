/* Prueba del inventario y la sincronización de fichas.
   Cómo correrla:
   1. npx wrangler dev --port 8787 --local --persist-to <carpeta temporal>
   2. Abrí http://127.0.0.1:8787 SIN sesión iniciada (crea una cuenta de prueba nueva).
   3. Pegá este archivo entero en la consola del navegador. Al final imprime una tabla con cada caso y si pasó.
   "Recargar" se comprueba de dos formas: lo que quedó en el servidor (lo que ve otro dispositivo o una recarga)
   y lo que quedó guardado en este navegador (localStorage). */
(async()=>{
 const wait=ms=>new Promise(k=>setTimeout(k,ms));
 const until=async(f,ms=12000)=>{ const t=Date.now(); while(Date.now()-t<ms){ if(f()) return true; await wait(100); } return false; };
 const settled=()=>until(()=>!Object.keys(Sync.dirty).length&&!Sync.pushing);
 const res=[]; const ok=(caso,cond,det)=>res.push({caso,pasó:cond?'sí':'NO',detalle:det||''});
 const names=a=>(a||[]).map(i=>i.n).sort().join(',');
 const server=async id=>{ const r=await api('/poll?since=0&full=1'); const c=(r.chars||[]).find(x=>x.id===id); return c&&c.data; };
 const saved=id=>(lsGet('oz:characters',{})||{})[id];
 const edit=(id,fn)=>{ const c=Store.get('characters',id); fn(c); applyDerived(c,charRules(c)); Store.put('characters',c); };

 if(!Auth.on){ const s=Date.now().toString(36).slice(-6); await doLogin('/register',{user:'inv'+s,pass:'prueba123',name:'Prueba inventario'}); }

 /* Equipo inicial: una sola vez, al crear */
 const c=newChar({name:'Prueba inventario',cls:'Druida',species:'Hada',level:2}); starterKit(c);
 const kit=names(c.items); Store.put('characters',c); await settled();
 ok('Equipo inicial al crear',c.kitDone&&c.items.length>0,kit);
 ok('El equipo inicial no se vuelve a agregar',starterKit(Store.get('characters',c.id))===false&&names(Store.get('characters',c.id).items)===kit);

 /* Agregar → recargar */
 edit(c.id,x=>{ x.items=[...x.items,{id:uid(),n:'Cuerda de seda',q:1}]; }); await settled();
 let s=await server(c.id);
 ok('Agregar objeto → recargar: sigue ahí',names(s.items).includes('Cuerda de seda')&&names(saved(c.id).items).includes('Cuerda de seda'),names(s.items));

 /* Borrar → recargar */
 const first=Store.get('characters',c.id).items[0].n;
 edit(c.id,x=>{ x.items=x.items.slice(1); }); await settled();
 s=await server(c.id);
 ok('Borrar objeto → recargar: no vuelve',!names(s.items).split(',').includes(first)&&!names(saved(c.id).items).split(',').includes(first),'borrado: '+first);

 /* Subir de nivel y cambiar de clase */
 const before=names(Store.get('characters',c.id).items);
 levelUp(Store.get('characters',c.id)); await settled();
 edit(c.id,x=>{ x.cls='Mago'; x.sub=''; }); await settled();
 s=await server(c.id);
 ok('Subir de nivel y cambiar de clase: el inventario no cambia',names(s.items)===before&&names(Store.get('characters',c.id).items)===before,before);

 /* Cambios mientras un guardado está viajando (red lenta) */
 const real=window.api; window.api=async(p,o)=>{ if(p==='/chars') await wait(1500); return real(p,o); };
 edit(c.id,x=>{ x.items=[...x.items,{id:uid(),n:'Linterna',q:1}]; });
 await wait(1200);
 edit(c.id,x=>{ x.items=[...x.items.filter(i=>i.n!=='Cuerda de seda'),{id:uid(),n:'Mapa viejo',q:1}]; });
 await wait(300); await settled(); await wait(1800); window.api=real; await settled();
 s=await server(c.id);
 ok('Cambios durante un guardado lento: el servidor queda igual que la ficha',names(s.items)===names(Store.get('characters',c.id).items),'servidor: '+names(s.items)+' · ficha: '+names(Store.get('characters',c.id).items));

 /* Ficha abierta mientras llega una versión nueva de otro dispositivo */
 const ref=Store.get('characters',c.id);
 const other=Object.assign(clone(Sync.strip(ref)),{items:[...ref.items,{id:uid(),n:'Anillo',q:1}]});
 await real('/chars',{body:{chars:[{id:c.id,camp:ref.camp||null,data:other,updated:Date.now()+5}]}});
 await Sync.pull(); await settled();
 ok('Llega un cambio de otro dispositivo: la ficha abierta lo ve',ref===Store.get('characters',c.id)&&names(ref.items).includes('Anillo'));
 ref.items=ref.items.filter(i=>i.n!=='Linterna'); applyDerived(ref,charRules(ref)); Store.put('characters',ref); await settled();
 s=await server(c.id);
 ok('Editar después de eso no pisa lo que llegó',names(s.items).includes('Anillo')&&!names(s.items).includes('Linterna'),names(s.items));

 /* Ids únicos */
 const dup={id:'x1',n:'Copia',q:1}; const t=newChar({name:'ids'}); t.v=2; t.items=[dup,{...dup},{n:'Sin id',q:1}]; fixInvIds(t);
 ok('Cada objeto tiene un id único',new Set(t.items.map(i=>i.id)).size===3&&t.items.every(i=>i.id));

 console.table(res); return res;
})();
