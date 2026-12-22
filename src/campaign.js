/* ===== Material de campaña =====
   El DM agrega PNJ, mapas, PDF, archivos, enlaces y notas a una campaña y elige si los jugadores los ven.
   Se guarda en el servidor (tabla citems); los archivos quedan en el espacio del DM y se sirven con /api/cblob. */
I.eye=ic('<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>');
I.eyeOff=ic('<path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6C3.9 8.4 2 12 2 12s3.6 7 10 7a9.7 9.7 0 0 0 5.4-1.6M9.9 9.9a3 3 0 0 0 4.2 4.2"/>');
I.file=ic('<path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5"/>');
const CI_KINDS={npc:['PNJ','mask'],map:['Mapa','map'],pdf:['PDF','book'],file:['Archivo','file'],link:['Enlace','link'],note:['Nota','edit']};
const NPC_PUBLIC=['name','species','role','att','location','faction','appearance','personality','quirk','img'];
const isImg=it=>/^image\//.test(it.mime||'')||it.kind==='map';
const fmtMB=n=>n>=1048576?(n/1048576).toFixed(1).replace('.',',')+' MB':Math.max(1,Math.round(n/1024))+' KB';

const CampShare={
 data:lsGet('oz:citems',{}),
 save(){ debounce('citems',()=>lsSet('oz:citems',this.data),300); },
 list(camp){ return Object.values(this.data[camp]||{}).sort((a,b)=>(b.created||0)-(a.created||0)); },
 /* filas que llegan del servidor */
 recent:{}, /* lo que se acaba de agregar: una recarga completa que ya venía en camino no tiene que borrarlo */
 apply(rows,full){ let ch=false; if(full&&Object.keys(this.data).length){ this.data={}; ch=true; for(const [id,[camp,it,t]] of Object.entries(this.recent)) if(Date.now()-t<15000) (this.data[camp]=this.data[camp]||{})[id]=it; else delete this.recent[id]; }
  for(const r of rows){ const m=this.data[r.camp]=this.data[r.camp]||{};
   if(r.del){ if(m[r.id]){ delete m[r.id]; ch=true; } continue; }
   m[r.id]=Object.assign({},r.data,{vis:r.vis,updated:r.updated}); ch=true; }
  if(ch) this.save(); return ch; },
 err(e){ toast(e.status===404&&/desconocida|No existe/.test(e.message)?'Tu servidor todavía no tiene esta función: falta publicar la versión nueva.':e.message,'bad'); },
 async put(camp,it){ it.updated=Date.now(); this.recent[it.id]=[camp,it,Date.now()]; (this.data[camp]=this.data[camp]||{})[it.id]=it; this.save(); Store.emit('citems','local');
  try{ const r=await api('/camp/item',{body:{id:camp,item:it}}); it.updated=r.updated; this.save(); return true; }catch(e){ delete this.recent[it.id]; this.err(e); return false; } },
 async del(camp,id){ delete this.recent[id]; const m=this.data[camp]||{}, it=m[id]; delete m[id]; this.save(); Store.emit('citems','local');
  try{ await api('/camp/item',{body:{id:camp,item:{id,del:1}}}); if(it&&it.blob&&it.blob.startsWith('cf:')) api('/blob?k='+encodeURIComponent(it.blob),{method:'DELETE'}).catch(()=>{});
   /* un PDF que se dejó de compartir vuelve a estar solo en el dispositivo */
   if(it&&it.man&&it.blob==='pdfs:'+it.man&&Blobs.loc.has(it.man)) Blobs.dropCloud(it.man).catch(()=>{}); }catch(e){ this.err(e); } },
 /* sube un archivo al espacio del DM y lo agrega como elemento */
 async addBlob(camp,blob,o){ const id='ci'+uid(), key='cf:'+id;
  try{ await Blobs.putChunked(key,blob,'blob:'+(blob.type||''),Date.now()); delete Blobs.prog[key]; Blobs.emitP(key); }
  catch(e){ delete Blobs.prog[key]; Blobs.emitP(key); toast(e.message||'No pude subir el archivo.','bad'); return null; }
  const it=Object.assign({id,created:Date.now(),blob:key,size:blob.size,mime:blob.type||''},o); await this.put(camp,it); return it; },
 /* baja el archivo de un elemento (en partes, con progreso) */
 async fetchBlob(camp,it){ const q=`camp=${encodeURIComponent(camp)}&item=${encodeURIComponent(it.id)}`, tid='cf-'+it.id;
  try{ const info=await api('/cblob?info=1&'+q); const out=[]; let got=0;
   for(let i=0;i<info.parts;i+=4){ Tasks.set(tid,{label:`Descargando · ${it.title||'archivo'}`,sub:`${fmtMB(got)} de ${fmtMB(info.size)}`,done:got,total:info.size});
    const r=await api(`/cblob?${q}&from=${i}&to=${Math.min(info.parts-1,i+3)}`,{blob:true}); const b=await r.blob(); out.push(b); got+=b.size; }
   const t=(info.type||'').replace(/^blob:/,'')||it.mime||''; return new Blob(out,{type:t}); }
  finally{ Tasks.end(tid); } },
 async open(camp,it){
  if(it.kind==='link'){ window.open(it.url,'_blank','noopener'); return; }
  if(it.kind==='note'){ modal({title:it.title||'Nota',body:`<div style="white-space:pre-wrap;line-height:1.5">${esc(it.text||'')}</div>`}); return; }
  if(it.kind==='npc'){ const n=it.npc||{}; modal({title:n.name||it.title,body:`${safeImg(n.img)?`<img src="${esc(safeImg(n.img))}" alt="" class="npc-big" referrerpolicy="no-referrer">`:''}<div class="muted" style="margin-bottom:8px">${esc([n.species,n.role].filter(Boolean).join(' · '))}${n.att?` · <span class="att ${esc(n.att)}">${esc(n.att)}</span>`:''}</div>
   ${[['location','Lugar'],['faction','Facción'],['appearance','Apariencia'],['personality','Personalidad'],['quirk','Manía o voz']].filter(([k])=>n[k]).map(([k,t])=>`<div class="tr"><b>${t}</b><div>${esc(n[k])}</div></div>`).join('')||'<p class="muted">Sin más datos.</p>'}`}); return; }
  if(it.kind==='pdf'&&camp&&Auth.camp(camp)?.role==='dm'&&it.man&&Store.get('manuals',it.man)){ LB.open=it.man; LB.page=0; go('biblioteca'); return; }
  try{ const b=await this.fetchBlob(camp,it), url=URL.createObjectURL(b);
   if(isImg(it)){ const md=modal({title:it.title||'Imagen',wide:true,body:`<img src="${url}" alt="${esc(it.title||'')}" style="width:100%;height:auto;border-radius:3px;display:block"><div class="row" style="margin-top:10px"><a class="btn" href="${url}" download="${esc((it.title||'imagen').replace(/[\\/:*?"<>|]+/g,' '))}.${(b.type.split('/')[1]||'png').replace('jpeg','jpg')}">${I.download||''} Descargar</a></div>`}); return; }
   const w=window.open(url,'_blank'); if(!w){ const a=document.createElement('a'); a.href=url; a.download=it.fname||it.title||'archivo'; document.body.append(a); a.click(); a.remove(); }
   setTimeout(()=>URL.revokeObjectURL(url),120000); }
  catch(e){ toast(e.message||'No pude abrir ese archivo.','bad'); } },
 /* PNJ compartidos: si el DM los edita, la copia que ven los jugadores se actualiza sola */
 refreshNPCs(){ if(!Auth.on) return; for(const c of Auth.dmCamps()) for(const it of this.list(c.id)){ if(it.kind!=='npc'||!it.ref) continue; const n=Store.get('npcs',it.ref); if(!n) continue;
   const snap=Object.fromEntries(NPC_PUBLIC.map(k=>[k,n[k]||''])); if(JSON.stringify(snap)!==JSON.stringify(it.npc)){ it.npc=snap; it.title=n.name||it.title; this.put(c.id,it); } } }
};
Store.on((c,origin)=>{ if(c==='npcs'&&origin==='local') debounce('ciNpc',()=>CampShare.refreshNPCs(),1500); });

/* ----- Agregar material (DM) ----- */
function campAdd(camp){
 const c=Auth.camp(camp); if(!c) return;
 const md=modal({title:`Agregar a ${c.name}`,body:`<div class="ci-add">${[['npc','PNJ','De tu lista de PNJ (sin sus secretos ni notas)'],['map','Mapa','Una imagen del mapa'],['pdf','PDF','Uno de tus manuales'],['file','Archivo','Imagen, PDF, documento… (hasta 100 MB)'],['link','Enlace','Una página web'],['note','Nota','Texto: un resumen, una carta, una pista']].map(([k,t,s])=>`<button class="ci-opt" data-k="${k}">${I[CI_KINDS[k][1]]||''}<b>${t}</b><small>${s}</small></button>`).join('')}</div>
  <label class="chip" style="cursor:pointer;margin-top:12px"><input type="checkbox" id="ciVis"> Que los jugadores lo vean desde ya</label>${grpSelect(camp,'',' id="ciGrp"')}`});
 md.el.addEventListener('click',e=>{ const b=e.target.closest('[data-k]'); if(!b) return; const vis=$('#ciVis',md.el).checked?1:0, grp=$('#ciGrp',md.el)?.value||''; md.close(); campAddKind(camp,b.dataset.k,vis,grp); });
}
function campAddKind(camp,k,vis,grp){
 const base={id:'ci'+uid(),created:Date.now(),kind:k,vis,grp:grp||''};
 if(k==='npc'){ const l=Store.list('npcs').sort((a,b)=>(a.name||'').localeCompare(b.name||''));
  if(!l.length){ toast('Todavía no tenés PNJ. Crealos en la sección PNJ.'); return; }
  const md=modal({title:'Elegí PNJ',body:`<input class="inp" id="ciQ" placeholder="Buscar…" style="margin-bottom:8px"><div class="ci-pick" id="ciL"></div>`,foot:`<button class="btn pri" data-s>Agregar</button>`}); const sel=new Set();
  const draw=q=>{ q=norm(q||''); $('#ciL',md.el).innerHTML=l.filter(n=>!q||norm([n.name,n.role,n.species].join(' ')).includes(q)).map(n=>`<label class="ci-row"><input type="checkbox" value="${n.id}" ${sel.has(n.id)?'checked':''}><span><b>${esc(n.name||'Sin nombre')}</b> <small class="muted">${esc([n.species,n.role].filter(Boolean).join(' · '))}</small></span></label>`).join(''); };
  draw(''); $('#ciQ',md.el).oninput=e=>draw(e.target.value); $('#ciL',md.el).onchange=e=>{ e.target.checked?sel.add(e.target.value):sel.delete(e.target.value); };
  $('[data-s]',md.el).onclick=async()=>{ if(!sel.size){ toast('Marcá al menos uno.'); return; } md.close(); for(const id of sel){ const n=Store.get('npcs',id); await CampShare.put(camp,Object.assign({},base,{id:'ci'+uid(),title:n.name,ref:id,npc:Object.fromEntries(NPC_PUBLIC.map(f=>[f,n[f]||'']))})); } toast(sel.size===1?'PNJ agregado.':`${sel.size} PNJ agregados.`); }; return; }
 if(k==='pdf'){ const l=Store.list('manuals').filter(m=>m.hasPdf).sort((a,b)=>(a.title||'').localeCompare(b.title||''));
  if(!l.length){ toast('No tenés manuales con PDF guardado. Subilos en Manuales.'); return; }
  const md=modal({title:'Elegí un manual',body:`<input class="inp" id="ciQ" placeholder="Buscar…" style="margin-bottom:8px"><div class="ci-pick" id="ciL"></div>`});
  const draw=q=>{ q=norm(q||''); $('#ciL',md.el).innerHTML=l.filter(m=>!q||norm(m.title).includes(q)).map(m=>{ const st=Blobs.state('pdfs',m.id).s; return `<button class="ci-row" data-m="${m.id}"><span><b>${esc(m.title)}</b> <small class="muted">${st==='synced'||st==='remote'?'ya está en la nube':st==='none'?'el PDF no está en este dispositivo':`se sube para tus jugadores${m.size?' · '+fmtMB(m.size):''}`}</small></span></button>`; }).join(''); };
  draw(''); $('#ciQ',md.el).oninput=e=>draw(e.target.value);
  $('#ciL',md.el).onclick=async e=>{ const b=e.target.closest('[data-m]'); if(!b) return; const m=Store.get('manuals',b.dataset.m); md.close();
   const st=Blobs.state('pdfs',m.id).s; if(st==='none'){ toast('Ese PDF no está en este dispositivo. Compartilo desde donde lo tengas guardado.','bad'); return; } if(m.size>100*1048576){ toast('Ese PDF supera los 100 MB y no se puede compartir.','bad'); return; } if(st==='local'){ const v=await _idbGet(m.id,'pdfs'); if(v) Blobs.share(m.id,v); }
   await CampShare.put(camp,Object.assign(base,{title:m.title,man:m.id,blob:'pdfs:'+m.id,mime:'application/pdf'})); toast(`${m.title} agregado. Los jugadores lo descargan desde su campaña.`); }; return; }
 if(k==='map'){ const md=modal({title:'Compartir un mapa',body:`<p style="margin-top:0">Hay dos formas:</p><div class="ci-add"><button class="ci-opt" data-w="ed">${I.map}<b>Desde el editor de mapas</b><small>Abrí el mapa, tocá Exportar y después “Compartir con la campaña”. Sale con la mejor calidad y sin tus notas de DM.</small></button><button class="ci-opt" data-w="up">${I.file}<b>Subir una imagen</b><small>Un mapa que tengas como imagen (JPG, PNG, WebP).</small></button></div>`});
  md.el.addEventListener('click',e=>{ const w=e.target.closest('[data-w]'); if(!w) return; md.close(); if(w.dataset.w==='ed') go('mapas'); else pickFile('image/*',f=>campUpload(camp,f,Object.assign(base,{kind:'map'}))); }); return; }
 if(k==='file'){ pickFile('',f=>campUpload(camp,f,base)); return; }
 if(k==='link'||k==='note'){ const md=modal({title:k==='link'?'Agregar enlace':'Agregar nota',body:`${fld('Título','title','')}${k==='link'?fld('Dirección','url','','url','placeholder="https://…"'):area('Texto','text','',8)}`,foot:`<button class="btn" data-c>Cancelar</button><button class="btn pri" data-s>Agregar</button>`});
  $('[data-c]',md.el).onclick=md.close;
  $('[data-s]',md.el).onclick=async()=>{ const f=vals(md.el); let url=(f.url||'').trim(); if(k==='link'){ if(!url){ $('[name=url]',md.el).focus(); return; } if(!/^https?:\/\//i.test(url)) url='https://'+url; }
   if(k==='note'&&!f.text.trim()){ $('[name=text]',md.el).focus(); return; }
   md.close(); await CampShare.put(camp,Object.assign(base,{title:f.title.trim()||(k==='link'?url.replace(/^https?:\/\//,''):'Nota'),url,text:f.text})); toast(k==='link'?'Enlace agregado.':'Nota agregada.'); }; }
}
function pickFile(accept,cb){ const i=document.createElement('input'); i.type='file'; if(accept) i.accept=accept; i.onchange=()=>{ if(i.files&&i.files[0]) cb(i.files[0]); }; i.click(); }
async function campUpload(camp,f,base){ if(f.size>100*1048576){ toast('El archivo supera los 100 MB.','bad'); return; }
 toast(`Subiendo ${f.name}…`); const it=await CampShare.addBlob(camp,f,Object.assign({},base,{title:base.title||f.name.replace(/\.[^.]+$/,''),fname:f.name}));
 if(it) toast(`${f.name} agregado a la campaña.`); }

/* ----- Lista del material (DM: con controles; jugador: solo lo visible) ----- */
function campItemsHTML(camp,dm){
 const l=CampShare.list(camp).filter(it=>dm||it.vis);
 if(!l.length) return `<p class="muted" style="margin:0;font-size:.9rem">${dm?'Todavía no agregaste material. Sumá PNJ, mapas, PDF, archivos, enlaces o notas, y elegí qué ven tus jugadores.':'Tu DM todavía no compartió material.'}</p>`;
 return `<div class="ci-list">${l.map(it=>{ const [t,ic]=CI_KINDS[it.kind]||['Elemento','file'];
  return `<div class="ci-item ${dm&&!it.vis?'hid':''}" data-ci="${esc(it.id)}"><button class="ci-main" data-ci-open>${I[ic]||''}<span><b>${esc(it.title||t)}</b><small class="muted">${t}${it.grp&&Camp.groupName(camp,it.grp)?' · '+esc(Camp.groupName(camp,it.grp)):''}${it.size?' · '+fmtMB(it.size):''}${it.kind==='link'?' · '+esc((it.url||'').replace(/^https?:\/\//,'').slice(0,40)):''}</small></span></button>
   ${dm&&Camp.groups(camp).length?`<button class="btn ghost icon sm" data-ci-grp aria-label="Elegir para qué grupo" title="Para: ${esc(Camp.groupName(camp,it.grp)||'todos los grupos')}">${I.users}</button>`:''}${dm?`<button class="btn sm ${it.vis?'':'ghost'} ci-vis" data-ci-vis title="${it.vis?'Los jugadores lo ven. Tocá para ocultarlo.':'Oculto para los jugadores. Tocá para mostrarlo.'}">${it.vis?I.eye+' Visible':I.eyeOff+' Oculto'}</button><button class="btn ghost icon sm" data-ci-del aria-label="Quitar de la campaña">${I.trash}</button>`:''}</div>`; }).join('')}</div>`; }
function bindCampItems(root,camp,dm){
 root.addEventListener('click',e=>{ const row=e.target.closest('[data-ci]'); if(!row||!root.contains(row)) return; const it=(CampShare.data[camp]||{})[row.dataset.ci]; if(!it) return; e.stopPropagation();
  if(e.target.closest('[data-ci-open]')) CampShare.open(camp,it);
  else if(dm&&e.target.closest('[data-ci-vis]')){ it.vis=it.vis?0:1; CampShare.put(camp,it); toast(it.vis?'Ahora los jugadores lo ven.':'Oculto para los jugadores.'); }
  else if(dm&&e.target.closest('[data-ci-grp]')){ const md=modal({title:'¿Para qué grupo?',body:`<p class="muted" style="margin-top:0">${esc(it.title||'')}</p>${grpSelect(camp,it.grp||'',' id="ciG2"')}`,foot:`<button class="btn pri" data-s>Guardar</button>`}); $('[data-s]',md.el).onclick=()=>{ it.grp=$('#ciG2',md.el).value; md.close(); CampShare.put(camp,it); toast(it.grp?`Ahora lo ve solo ${Camp.groupName(camp,it.grp)}.`:'Ahora lo ven todos los grupos.'); }; }
  else if(dm&&e.target.closest('[data-ci-del]')) confirmBox(`¿Quitar “${it.title}” de la campaña?${it.blob&&it.blob.startsWith('cf:')?' El archivo se borra de tu espacio.':''}`,()=>CampShare.del(camp,it.id),'Quitar'); }); }

const grpSelect=(camp,cur,attr)=>{ const gs=Camp.groups(camp); return gs.length?`<label class="f" style="margin-top:10px"><span>Para</span><select class="sel"${attr}><option value="">Todos los grupos</option>${gs.map(g=>`<option value="${esc(g.id)}" ${g.id===cur?'selected':''}>Solo ${esc(g.name)}</option>`).join('')}</select></label>`:''; };
/* ----- Compartir el mapa abierto en el editor ----- */
async function shareMapToCamp(blob,title){
 const camps=Auth.dmCamps(); if(!camps.length){ toast('Creá una campaña primero.','bad'); return; }
 const md=modal({title:'Compartir con la campaña',body:`${sel('Campaña','camp',Camp.active||camps[0].id,camps.map(c=>[c.id,c.name]))}${fld('Título','title',title||'Mapa')}<label class="chip" style="cursor:pointer"><input type="checkbox" name="vis"> Que los jugadores lo vean desde ya</label>`,foot:`<button class="btn" data-c>Cancelar</button><button class="btn pri" data-s>Compartir</button>`});
 $('[data-c]',md.el).onclick=md.close;
 $('[data-s]',md.el).onclick=async()=>{ const f=vals(md.el); md.close(); toast('Subiendo el mapa…'); const it=await CampShare.addBlob(f.camp,blob,{kind:'map',title:f.title||title||'Mapa',vis:f.vis?1:0,fname:(f.title||'mapa')+'.jpg'}); if(it) toast(`Mapa agregado a ${Auth.camp(f.camp).name}.`); }; }
