/* ===== Cuentas y sincronización con el servidor (/api) =====
   Todo se guarda primero en el navegador y se sube en segundo plano.
   Sin cuenta, la app funciona igual que antes (solo en este navegador). */
const API_OK=/^https?:$/.test(location.protocol);
const Auth={
 token:lsGet('oz:tok',null), user:lsGet('oz:user',null), camps:lsGet('oz:camps',[]),
 get on(){ return !!(this.token&&this.user&&API_OK); },
 camp(id){ return this.camps.find(c=>c.id===id)||null; },
 dmCamps(){ return this.camps.filter(c=>c.role==='dm'); },
 playerCamps(){ return this.camps.filter(c=>c.role==='player'); },
 save(){ lsSet('oz:tok',this.token); lsSet('oz:user',this.user); lsSet('oz:camps',this.camps); },
 subs:new Set(), on_(f){ this.subs.add(f); }, emit(){ for(const f of this.subs) try{f()}catch(e){console.error(e)} }
};
const API_BASE=(location.protocol==='http:'||location.protocol==='https:')?'/api':'https://operatorlz.lautilopez2006.workers.dev/api';
async function api(path,o={}){
 const h=Object.assign({},o.headers||{}); if(Auth.token) h.Authorization='Bearer '+Auth.token;
 let body=o.body; if(body!==undefined&&!o.raw){ h['Content-Type']='application/json'; body=JSON.stringify(body); }
 let r; try{ r=await fetch(API_BASE+path,{method:o.method||(body!==undefined?'POST':'GET'),headers:h,body}); }
 catch(e){ const er=new Error('Sin conexión con el servidor.'); er.code='offline'; throw er; }
 if(!r.ok){ let e={}; try{ e=await r.json(); }catch(_){}
  const er=new Error(e.error||('Error '+r.status)); er.code=e.code||'http'; er.status=r.status;
  if(r.status===401&&e.code==='auth'&&Auth.token) Sync.expired();
  throw er; }
 return o.blob?r:r.json();
}

/* Qué personajes forman "el grupo" del DM en las vistas de mesa, combate y personajes */
const Camp={
 get active(){ const id=lsGet('oz:activeCamp:'+(Auth.user&&Auth.user.id),undefined); if(id!==undefined&&(id===''||Auth.dmCamps().some(c=>c.id===id))) return id; const d=Auth.dmCamps()[0]; return d?d.id:''; },
 set active(v){ lsSet('oz:activeCamp:'+(Auth.user&&Auth.user.id),v||''); },
 isParty(ch){ if(!Auth.on) return true; const me=Auth.user.id;
  if(ch.camp){ const c=Auth.camp(ch.camp); if(!c||c.role!=='dm'||ch.camp!==this.active) return false; const g=this.group; if(!g) return true; const cg=this.charGroup(ch); return cg===g||(!cg&&!!c.dm&&ch.owner===c.dm.id); }
  return (ch.owner||me)===me&&ch.party!==false&&!this.active; },
 isMine(ch){ if(!Auth.on) return false; const me=Auth.user.id; if((ch.owner||me)!==me) return false;
  if(ch.camp){ const c=Auth.camp(ch.camp); return !c||c.role==='player'; } return ch.party===false; },
 /* Solo el dueño edita su ficha. El DM ve las de sus jugadores, pero no las cambia (salvo subirlas de nivel) */
 canEdit(ch){ if(!Auth.on) return true; if(ch._lvl==='sum') return false; const me=Auth.user.id; return (ch.owner||me)===me; },
 isDMOf(ch){ if(!Auth.on||!ch.camp) return false; const c=Auth.camp(ch.camp); return !!c&&c.role==='dm'; },
 canLevel(ch){ return this.canEdit(ch)||this.isDMOf(ch); },
 /* Grupos dentro de una campaña */
 groups(cid){ const c=Auth.camp(cid); return c&&c.groups||[]; },
 groupName(cid,gid){ const g=this.groups(cid).find(x=>x.id===gid); return g?g.name:''; },
 charGroup(ch){ const c=ch&&ch.camp&&Auth.camp(ch.camp); if(!c) return null; if(c.dm&&ch.owner===c.dm.id) return ch.grp||null; const m=c.members.find(x=>x.id===ch.owner); return m?m.group||null:null; },
 get group(){ const a=this.active; if(!a) return ''; const g=lsGet('oz:actGrp:'+a,''); return g&&this.groups(a).some(x=>x.id===g)?g:''; },
 set group(v){ const a=this.active; if(a) lsSet('oz:actGrp:'+a,v||''); }
};

const SYNC_COLS=COLS.filter(c=>c!=='characters');
const BLOB_ST={maps:1,wiki:1,manuals:1,pdfs:1};
const BIG=6*1024*1024;
const Sync={
 seq:0, dirty:{}, base:{}, bmeta:{}, remoteB:{}, timer:0, busy:false, pushing:false, campSig:'', charFull:false, state:'idle', firstDone:false,
 k(n){ return 'oz:'+n+':'+Auth.user.id; },
 load(){ this.seq=lsGet(this.k('seq'),0); this.dirty=lsGet(this.k('dirty'),{}); this.base=lsGet(this.k('cbase'),{}); this.bmeta=lsGet(this.k('bmeta'),{}); this.campSig=this.sig(Auth.camps); },
 persist(){ lsSet(this.k('seq'),this.seq); lsSet(this.k('dirty'),this.dirty); },
 persistBase(){ debounce('cbase',()=>lsSet(this.k('cbase'),this.base),600); },
 sig(cs){ return JSON.stringify((cs||[]).map(c=>[c.id,c.role,c.members.map(m=>m.id+':'+(m.group||'')).join(','),c.group?c.group.id:''])); },
 status(s){ this.state=s; const el=$('#sync'); if(!el) return;
  const t={ok:'Sincronizado',saving:'Guardando…',offline:'Sin conexión · se sube al volver',local:'Guardado en este navegador',err:'No se pudo sincronizar'}[s]||'';
  el.className='sync '+(s==='ok'||s==='saving'?'cloud':s==='local'?'local':'warn'); if(el.lastElementChild) el.lastElementChild.textContent=t; },
 mark(c,id){ this.dirty[c+'/'+id]=1; this.persist(); this.status('saving'); debounce('push',()=>this.push(),c==='state'?700:900); },
 /* ---- subir ---- */
 strip(o){ const r={}; for(const k in o){ if(k[0]==='_'||k==='owner'||k==='ownerName') continue; r[k]=o[k]; } return r; },
 async push(){
  if(!Auth.on) return; if(this.pushing){ this.again=true; return; } this.pushing=true; this.again=false;
  try{
   const keys=Object.keys(this.dirty); if(!keys.length){ this.status('ok'); return; }
   const docs=[], chars=[], sent={}, snap={}; /* snap: lo que de verdad se mandó de cada ficha (no lo que hay ahora) */
   for(const key of keys){ const i=key.indexOf('/'), c=key.slice(0,i), id=key.slice(i+1);
    if(c==='characters'){ const o=Store.data.characters[id];
     if(!o){ chars.push({id,del:1,updated:Date.now()}); sent[key]=-1; continue; }
     if(o._lvl==='sum'){ delete this.dirty[key]; continue; }
     const cur=this.strip(o), b=this.base[id];
     if(b&&o.owner){ const patch={}, unset=[]; for(const f in cur) if(JSON.stringify(cur[f])!==JSON.stringify(b[f])) patch[f]=cur[f]; for(const f in b) if(!(f in cur)) unset.push(f);
      chars.push({id,camp:o.camp||null,patch,unset,updated:o.updated||Date.now()}); const sn=Object.assign({},b,JSON.parse(JSON.stringify(patch))); for(const f of unset) delete sn[f]; snap[id]=sn; }
     else { chars.push({id,camp:o.camp||null,data:cur,updated:o.updated||Date.now()}); snap[id]=JSON.parse(JSON.stringify(cur)); }
     sent[key]=o.updated||0; }
    else if(c==='state'){ const v=Store.docs[id]; if(v){ docs.push({c,id,data:this.strip(v),updated:v.updated||Date.now()}); sent[key]=v.updated||0; } else delete this.dirty[key]; }
    else { const o=(Store.data[c]||{})[id]; if(o){ docs.push({c,id,data:this.strip(o),updated:o.updated||Date.now()}); sent[key]=o.updated||0; } else { docs.push({c,id,del:1,updated:Date.now()}); sent[key]=-1; } } }
   let rej=[];
   for(let i=0;i<docs.length;i+=200){ const r=await api('/sync',{body:{docs:docs.slice(i,i+200)}}); rej=rej.concat(r.rej||[]);
    for(const a of r.acc||[]){ const key=a.c+'/'+a.id; this.ack(key,sent[key],a,a.c); } for(const x of r.rej||[]) delete this.dirty[x.c+'/'+x.id]; }
   for(let i=0;i<chars.length;i+=100){ const r=await api('/chars',{body:{chars:chars.slice(i,i+100)}}); rej=rej.concat(r.rej||[]);
    for(const a of r.acc||[]){ const key='characters/'+a.id; if(!a.stale&&snap[a.id]) this.base[a.id]=snap[a.id]; this.ack(key,sent[key],a,'characters'); }
    for(const x of r.rej||[]) delete this.dirty['characters/'+x.id]; }
   this.persistBase(); this.persist();
   if(rej.length){ const w=rej[0].why; toast(w==='grande'?'Un elemento es demasiado grande para la nube y quedó solo en este navegador.':w==='cuota'?'Tu cuenta llegó al límite de espacio.':w==='permiso'?'No tenés permiso para editar esa ficha.':'Algunos cambios no se pudieron subir.','bad'); }
   this.status(Object.keys(this.dirty).length?'saving':'ok');
  }catch(e){ this.status(e.code==='offline'?'offline':'err'); clearTimeout(this.retry); this.retry=setTimeout(()=>this.push(),e.code==='offline'?8000:15000); }
  finally{ this.pushing=false; if(this.again) setTimeout(()=>this.push(),50); }
 },
 ack(key,sentUpd,a,c){ const id=key.slice(key.indexOf('/')+1);
  let cur; if(c==='state') cur=Store.docs[id]; else cur=(Store.data[c]||{})[id];
  const curUpd=cur?(cur.updated||0):-1;
  if(curUpd===sentUpd||(sentUpd===-1&&!cur)){ delete this.dirty[key]; if(cur&&a.updated) cur.updated=a.updated; } },
 /* ---- bajar ---- */
 async pull(opts={}){
  if(!Auth.on||this.busy) return; this.busy=true;
  try{
   let more=true, guard=0;
   while(more&&guard++<50){
    const full=this.charFull; this.charFull=false;
    const r=await api('/poll?since='+this.seq+(full?'&full=1':''));
    this.apply(r,full); more=r.more; }
   if(Object.keys(this.dirty).length) this.push(); else if(this.state!=='saving') this.status('ok');
  }catch(e){ if(e.code!=='auth') this.status(e.code==='offline'?'offline':'err'); }
  finally{ this.busy=false; this.schedule(); }
 },
 /* Fichas de otras personas: nada de lo que traen puede actuar como código en esta pantalla */
 safe(o,d=0){ const NUM=/^(hp|max|temp|ac|level|str|dex|con|int|wis|cha|xp|pp|gp|ep|sp|cp|q|qty|used|cur|speed|init|exh|lvl|bonus|weight)$/, KEY=/^(id|cls|species|sub|subclass|lineage|background|bg|size|type|kind|ref|template|owner|camp|k)$/;
  if(!o||typeof o!=='object'||d>8) return o; for(const k of Object.keys(o)){ const v=o[k]; if(/[<>"'&]/.test(k)&&/<[a-z!\/]|"/i.test(k)){ delete o[k]; continue; }
   if(typeof v==='string'){ let s=v.replace(/<(?=[a-z!\/?])/gi,'‹'); if(NUM.test(k)&&s!==''&&s.length>12) s=parseFloat(s)||0; else if(KEY.test(k)||NUM.test(k)) s=s.replace(/["`]/g,''); o[k]=s; } else if(v&&typeof v==='object') this.safe(v,d+1); }
  if(!d&&o.armor&&!ARMOR[o.armor]) o.armor=''; return o; },
 apply(r,full){
  const changed=new Set(), me=Auth.user.id;
  const first=!this.firstDone&&!this.seq;
  for(const d of r.docs||[]){ const key=d.c+'/'+d.id;
   if(d.c==='state'){ if(this.dirty[key]){ const loc=Store.docs[d.id]; if(this.adopt&&loc&&(loc.updated||0)<=d.updated){ delete this.dirty[key]; } else continue; }
    if(d.del) continue; d.data.updated=d.updated; Store.docs[d.id]=d.data; lsSet('oz:doc:'+d.id,d.data); changed.add(d.id); continue; }
   if(!Store.data[d.c]) Store.data[d.c]={};
   if(this.dirty[key]){ const loc=Store.data[d.c][d.id]; if(this.adopt&&loc&&(loc.updated||0)<=d.updated){ delete this.dirty[key]; } else continue; }
   if(d.del){ if(Store.data[d.c][d.id]){ delete Store.data[d.c][d.id]; changed.add(d.c); } continue; }
   d.data.updated=d.updated; Store.data[d.c][d.id]=d.data; changed.add(d.c); }
  if(full){ for(const [id,o] of Object.entries(Store.data.characters)) if(o.owner&&o.owner!==me&&!this.dirty['characters/'+id]) delete Store.data.characters[id]; changed.add('characters'); }
  for(const ch of r.chars||[]){ const key='characters/'+ch.id, loc=Store.data.characters[ch.id];
   if(ch.del){ if(loc&&!this.dirty[key]){ delete Store.data.characters[ch.id]; delete this.base[ch.id]; changed.add('characters'); } continue; }
   if(ch.owner!==me) this.safe(ch.data);
   const meta={id:ch.id,owner:ch.owner,ownerName:ch.ownerName,camp:ch.camp||null,updated:ch.updated,_lvl:ch.lvl};
   if(this.dirty[key]&&loc&&ch.lvl==='full'){ const b=this.base[ch.id]||{}, mine={}; for(const f in loc){ if(f[0]==='_'||f==='owner'||f==='ownerName') continue; if(JSON.stringify(loc[f])!==JSON.stringify(b[f])) mine[f]=loc[f]; }
    setChar(ch.id,Object.assign({},ch.data,mine,meta,{updated:loc.updated})); this.base[ch.id]=Object.assign({},ch.data,{camp:ch.camp||null}); changed.add('characters'); continue; }
   setChar(ch.id,Object.assign({},ch.data,meta)); if(ch.lvl==='full') this.base[ch.id]=this.strip(Store.data.characters[ch.id]); changed.add('characters'); }
  for(const b of r.blobs||[]) this.remoteB[b.k]=b;
  if(r.citems&&(r.citems.length||full||first)&&typeof CampShare!=='undefined'&&CampShare.apply(r.citems,full||first)) changed.add('citems');
  if(r.camps){ const s=this.sig(r.camps); const was=this.campSig; Auth.camps=r.camps; Auth.save(); if(s!==was){ this.campSig=s; if(!full&&this.firstDone) this.charFull=true; Auth.emit(); } }
  this.seq=r.seq; this.persist(); this.persistBase();
  for(const d of r.docs||[]) if(d.c==='manuals'&&d.del&&!Store.data.manuals[d.id]) Blobs.dropLocal(d.id);
  for(const c of changed){ if(SYNC_COLS.includes(c)||c==='characters') lsSet('oz:'+c,Store.data[c]); Store.emit(c,'remote'); }
  if(r.blobs&&r.blobs.length) Blobs.pullNewer();
  if(this.charFull) setTimeout(()=>this.pull(),20);
 },
 schedule(){ clearTimeout(this.timer); if(!Auth.on||document.hidden) return;
  const live=Auth.camps.length>0&&['mesa','combate','personajes','jugador','ficha','campana'].includes(route);
  this.timer=setTimeout(()=>this.pull(),live?4000:20000); },
 /* ---- primera vez en este navegador con esta cuenta ---- */
 async start(){
  this.load(); this.status('saving');
  const owner=lsGet('oz:owner',null), me=Auth.user.id;
  if(owner&&owner!==me) await wipeLocal();
  const adopting=owner!==me;
  if(adopting){ this.seq=0; this.adopt=true;
   for(const c of SYNC_COLS) for(const id of Object.keys(Store.data[c]||{})) this.dirty[c+'/'+id]=1;
   for(const d of ['combat','settings']) if(Store.docs[d]) this.dirty['state/'+d]=1;
   for(const [id,o] of Object.entries(Store.data.characters||{})){ if(!o.owner){ o.owner=me; if(o.party===undefined) o.party=true; } this.dirty['characters/'+id]=1; } }
  await this.pull(); this.adopt=false; this.firstDone=true;
  if(adopting){ lsSet('oz:owner',me); await this.push(); Blobs.uploadLocal(); }
  else Blobs.pullNewer();
  render(true);
 },
 expired(){ Auth.token=null; Auth.save(); this.status('local'); toast('Tu sesión expiró. Volvé a ingresar para sincronizar.','bad'); Auth.emit(); }
};
/* Los PDF viven solo en el dispositivo: cambiar de cuenta no los borra; solo si se pide al cerrar sesión (pdfs=true) */
async function wipeLocal(pdfs){
 for(const c of COLS){ Store.data[c]={}; lsSet('oz:'+c,{}); }
 Store.docs.combat=null; Store.docs.settings={}; lsSet('oz:doc:combat',null); lsSet('oz:doc:settings',{});
 try{ const db=await IDB.open(); for(const st of ['maps','wiki','manuals','trans',...(pdfs===true?['pdfs']:[])]) db.transaction(st,'readwrite').objectStore(st).clear(); }catch(e){}
 manualCache.clear(); if(typeof WIKI!=='undefined'){ WIKI.mon=[];WIKI.spl=[];WIKI.itm=[];WIKI.sec=[];WIKI.feat=[]; WIKI.reindex(); }
 lsSet('oz:owner',null);
}

/* ===== Archivos: capas de mapas, wiki importada y texto de los manuales ===== */
const _idbSet=IDB.set.bind(IDB), _idbGet=IDB.get.bind(IDB), _idbDel=IDB.del.bind(IDB);
const Blobs={
 q:new Map(), running:false, prog:{}, subs:new Set(), paused:false,
 emitP(key){ for(const f of this.subs) try{ f(key) }catch(e){} this.task(); },
 task(){ if(typeof Tasks==='undefined') return; const e=Object.entries(this.prog).find(([,p])=>p.up||p.down); if(!e){ Tasks.end('sync'); return; }
  const [key,p]=e, i=key.indexOf(':'), st=key.slice(0,i), id=key.slice(i+1), m=st==='pdfs'||st==='manuals'?Store.get('manuals',id):null, name=m?m.title:'archivo', mb=n=>(n/1048576).toFixed(1);
  const q=[...this.q.keys()].filter(k=>k!==key).length;
  Tasks.set('sync',{label:`${p.up?'Subiendo':'Descargando'} ${st==='pdfs'?'PDF':'datos'} · ${name}`,sub:`${mb(p.done)} de ${mb(p.total)} MB${q?` · ${q} en cola`:''}`,done:p.done,total:p.total,paused:this.paused,
   pause:()=>{ this.paused=true; this.task(); }, resume:()=>{ this.paused=false; this.task(); }}); },
 async hold(){ while(this.paused) await new Promise(r=>setTimeout(r,400)); },
 key(st,k){ return st+':'+k; },
 async encode(v){
  if(v instanceof Blob) return {body:v,type:'blob:'+(v.type||'')};
  const txt=JSON.stringify(v);
  if(typeof CompressionStream!=='undefined'){ try{ const s=new Blob([txt]).stream().pipeThrough(new CompressionStream('gzip')); return {body:await new Response(s).blob(),type:'json+gzip'}; }catch(e){} }
  return {body:new Blob([txt]),type:'json'};
 },
 async decode(r){ const t=r.headers.get('X-Type')||'', b=await r.blob();
  if(t.startsWith('blob:')) return new Blob([b],{type:t.slice(5)});
  if(t==='json+gzip'){ const s=b.stream().pipeThrough(new DecompressionStream('gzip')); return JSON.parse(await new Response(s).text()); }
  return JSON.parse(await b.text()); },
 /* ---- PDF: se guardan en el dispositivo. A la nube va solo el que se comparte con una campaña ---- */
 loc:new Set(), locOk:false, space:null,
 async scanPdfs(){ try{ const db=await IDB.open(); const l=await new Promise((r,j)=>{ const q=db.transaction('pdfs').objectStore('pdfs').getAllKeys(); q.onsuccess=()=>r(q.result||[]); q.onerror=()=>j(q.error); }); this.loc=new Set(l.map(String)); this.locOk=true; }catch(e){} return this.loc; },
 async cloudPdfs(){ if(!Auth.on) return null; try{ const r=await api('/pdfs'); for(const k of Object.keys(Sync.remoteB)) if(k.startsWith('pdfs:')) delete Sync.remoteB[k]; for(const b of r.pdfs) Sync.remoteB[b.k]=b; this.space={used:r.used,quota:r.quota,n:r.pdfs.length}; return r; }catch(e){ return null; } },
 async dropLocal(id){ this.loc.delete(String(id)); await _idbDel(id,'pdfs'); },
 async dropCloud(id){ const key='pdfs:'+id; for(let i=0,r={more:1};r.more&&i<60;i++) r=await api('/blob?drop=1&k='+encodeURIComponent(key),{method:'DELETE'}); delete Sync.remoteB[key]; this.emitP(key); },
 share(id,v){ this.up('pdfs',id,v,true); },
 up(st,k,v,force){ if(!Auth.on||!BLOB_ST[st]||(st==='pdfs'&&!force)) return; const key=this.key(st,k); this.bmetaSet(key,Date.now());
  debounce('blob:'+key,()=>{ this.q.set(key,{op:'put',st,k}); this.emitP(key); this.run(); },st==='manuals'?6000:st==='pdfs'?300:2500); },
 del(st,k){ if(!Auth.on||!BLOB_ST[st]) return; const key=this.key(st,k); delete Sync.bmeta[key]; lsSet(Sync.k('bmeta'),Sync.bmeta); this.q.set(key,{op:'del',st,k}); this.run(); },
 bmetaSet(key,t){ Sync.bmeta[key]=t; lsSet(Sync.k('bmeta'),Sync.bmeta); },
 async run(){ if(this.running) return; this.running=true;
  try{ while(this.q.size&&Auth.on){ const [key,job]=this.q.entries().next().value; this.q.delete(key);
    try{
     if(job.op==='put'){ const v=await _idbGet(job.k,job.st); if(v==null) continue; const e=await this.encode(v); const t=Sync.bmeta[key]||Date.now();
      if(e.body.size>BIG||job.st==='pdfs') await this.putChunked(key,e.body,e.type,t);
      else await api('/blob?k='+encodeURIComponent(key),{method:'PUT',raw:true,body:e.body,headers:{'X-Type':e.type,'X-Updated':String(t)}});
      this.bmetaSet(key,t); Sync.remoteB[key]={k:key,type:e.type,size:e.body.size,updated:t,del:0}; delete this.prog[key]; this.emitP(key); }
     else if(job.op==='del') await api('/blob?k='+encodeURIComponent(key),{method:'DELETE'});
     else if(job.op==='get') await this.fetchNow(key);
    }catch(e){ if(e.code==='offline'){ this.q.set(key,job); await new Promise(r=>setTimeout(r,10000)); } else if(e.code==='grande'||e.code==='cuota') toast(e.message,'bad'); } } }
  finally{ this.running=false; } },
 async putChunked(key,blob,type,t){ const total=blob.size, CH=4*1536*1024; let off=0;
  do{ await this.hold(); const part=blob.slice(off,off+CH), fin=off+CH>=total; this.prog[key]={up:1,done:off,total}; this.emitP(key);
   await api(`/blob?k=${encodeURIComponent(key)}&off=${off}&total=${total}${fin?'&final=1':''}`,{method:'PUT',raw:true,body:part,headers:{'X-Type':type,'X-Updated':String(t)}}); off+=CH; } while(off<total);
  this.prog[key]={up:1,done:total,total}; this.emitP(key); },
 async getChunked(key){ const info=await api('/blob?info=1&k='+encodeURIComponent(key)); const out=[]; const step=4; let got=0;
  for(let i=0;i<info.parts;i+=step){ await this.hold(); const r=await api(`/blob?k=${encodeURIComponent(key)}&from=${i}&to=${Math.min(info.parts-1,i+step-1)}`,{blob:true}); const b=await r.blob(); out.push(b); got+=b.size; this.prog[key]={down:1,done:got,total:info.size}; this.emitP(key); }
  delete this.prog[key]; this.emitP(key);
  return {blob:new Blob(out),type:info.type,updated:info.updated}; },
 async fetchNow(key){ const rb=Sync.remoteB[key];
  if(key.startsWith('pdfs:')||(rb&&rb.size>BIG)){ const g=await this.getChunked(key); const t=g.type||'';
   let v; if(t.startsWith('blob:')) v=new Blob([g.blob],{type:t.slice(5)}); else if(t==='json+gzip'){ v=JSON.parse(await new Response(g.blob.stream().pipeThrough(new DecompressionStream('gzip'))).text()); } else v=JSON.parse(await g.blob.text());
   const i=key.indexOf(':'), st=key.slice(0,i), k=key.slice(i+1); await _idbSet(k,v,st); if(st==='pdfs') this.loc.add(k); this.bmetaSet(key,g.updated||Date.now()); this.after(st,k); return v; }
  const r=await api('/blob?k='+encodeURIComponent(key),{blob:true}); const v=await this.decode(r);
  const i=key.indexOf(':'), st=key.slice(0,i), k=key.slice(i+1); await _idbSet(k,v,st); this.bmetaSet(key,Number(r.headers.get('X-Updated'))||(rb&&rb.updated)||Date.now());
  this.after(st,k); return v; },
 async after(st,k){
  if(st==='wiki'&&typeof WIKI!=='undefined'){ await WIKI.load(); if(typeof counts==='function') counts(); if(['wiki','bestiario','hechizos','objetos','especies','clases','dotes'].includes(route)) render(true); }
  if(st==='manuals'){ manualCache.delete(k); if(route==='biblioteca'&&!LB.open) render(true); } },
 state(st,k){ const key=st+':'+k, p=this.prog[key], rb=Sync.remoteB[key];
  if(p&&p.up) return {s:'up',pct:Math.round(p.done/p.total*100)}; if(p&&p.down) return {s:'down',pct:Math.round(p.done/p.total*100)};
  if(this.q.has(key)) return {s:'queued'};
  if(st==='pdfs'){ const c=rb&&!rb.del, l=this.loc.has(String(k)); return {s:c?(l?'synced':'remote'):l?'local':'none'}; }
  if(rb&&!rb.del) return {s:Sync.bmeta[key]?'synced':'remote'}; return {s:'local'}; },
 newer(key){ const rb=Sync.remoteB[key]; return rb&&!rb.del&&rb.updated>(Sync.bmeta[key]||0); },
 pullNewer(){ for(const [key,rb] of Object.entries(Sync.remoteB)){
   if(rb.del&&key.startsWith('pdfs:')){ delete Sync.bmeta[key]; continue; }
   if(rb.del){ if(Sync.bmeta[key]&&rb.updated>=Sync.bmeta[key]){ const i=key.indexOf(':'); _idbDel(key.slice(i+1),key.slice(0,i)); delete Sync.bmeta[key]; } continue; }
   if(key.startsWith('pdfs:')||key.startsWith('cf:')) continue;
   if(this.newer(key)&&!this.q.has(key)) this.q.set(key,{op:'get'}); }
  lsSet(Sync.k('bmeta'),Sync.bmeta); this.run(); },
 async uploadLocal(){ try{ const db=await IDB.open();
  for(const st of Object.keys(BLOB_ST).filter(s=>s!=='pdfs')){ const keys=await new Promise(r=>{ const q=db.transaction(st).objectStore(st).getAllKeys(); q.onsuccess=()=>r(q.result||[]); q.onerror=()=>r([]); });
   for(const k of keys){ const key=this.key(st,String(k)); if(Sync.remoteB[key]&&!Sync.remoteB[key].del) continue; if(!Sync.bmeta[key]) this.bmetaSet(key,Date.now()); this.q.set(key,{op:'put',st,k:String(k)}); } }
  this.run(); }catch(e){} }
};
IDB.set=async function(k,v,st='manuals'){ const ok=await _idbSet(k,v,st); if(ok&&st==='pdfs') Blobs.loc.add(String(k)); if(ok) Blobs.up(st,String(k),v); return ok; };
IDB.del=async function(k,st='manuals'){ await _idbDel(k,st); if(st==='pdfs') Blobs.loc.delete(String(k)); Blobs.del(st,String(k)); };
IDB.get=async function(k,st='manuals'){ const key=st+':'+k; if(st==='pdfs'){ const v=await _idbGet(k,st); if(v||!Auth.on||Blobs.state(st,k).s!=='remote') return v; } if(Auth.on&&BLOB_ST[st]&&Blobs.newer(key)){ try{ return await Blobs.fetchNow(key); }catch(e){} } return _idbGet(k,st); };

/* ===== Store conectado a la cuenta ===== */
{
 const _connect=Store.connect.bind(Store), _put=Store.put.bind(Store), _del=Store.del.bind(Store), _setDoc=Store.setDoc.bind(Store), _list=Store.list.bind(Store);
 Store.connect=function(){ if(Auth.on){ this.setMode('cloud'); Sync.start(); } else _connect(); };
 Store.put=function(c,obj,ms=0){
  if(!Auth.on) return _put(c,obj,ms);
  if(c==='characters'&&!obj.owner){ obj.owner=Auth.user.id; if(obj.party===undefined) obj.party=true; if(obj.party&&obj.camp===undefined&&Camp.active) obj.camp=Camp.active; }
  obj.updated=Date.now(); if(!this.data[c]) this.data[c]={}; this.data[c][obj.id]=obj; this.emit(c,'local');
  debounce('ls:'+c,()=>lsSet('oz:'+c,this.data[c]),400); Sync.mark(c,obj.id); };
 Store.del=function(c,id){ if(!Auth.on) return _del(c,id); delete this.data[c][id]; lsSet('oz:'+c,this.data[c]); this.emit(c,'local'); Sync.mark(c,id); };
 Store.setDoc=function(d,v,ms=500){ if(!Auth.on) return _setDoc(d,v,ms); v.updated=Date.now(); this.docs[d]=v; debounce('ls:doc:'+d,()=>lsSet('oz:doc:'+d,v),300); Sync.mark('state',d); };
 Store.list=function(c){ const l=_list(c); return c==='characters'&&Auth.on?l.filter(x=>Camp.isParty(x)):l; };
 Store.listAll=function(c){ return _list(c); };
 Store.setMode=function(m){ this.mode=m; if(m==='cloud') Sync.status(Sync.state==='idle'?'saving':Sync.state); else Sync.status('local'); };
}
document.addEventListener('visibilitychange',()=>{ if(!document.hidden&&Auth.on){ Sync.pull(); } else clearTimeout(Sync.timer); });
addEventListener('online',()=>{ if(Auth.on){ Sync.push(); Sync.pull(); Blobs.run(); } });
addEventListener('hashchange',()=>{ if(Auth.on) Sync.schedule(); });

/* ===== Acciones de cuenta ===== */
async function doLogin(path,body){
 const r=await api(path,{body});
 Auth.token=r.token; Auth.user=r.user; Auth.camps=r.camps||[]; Auth.save();
 Store.setMode('cloud'); await Sync.start(); Auth.emit();
 return r;
}
async function doLogout(wipe){
 try{ await Sync.push(); }catch(e){}
 try{ await api('/logout',{body:{}}); }catch(e){}
 Auth.token=null; Auth.user=null; Auth.camps=[]; Auth.save(); clearTimeout(Sync.timer); if(typeof CampShare!=='undefined'){ CampShare.data={}; lsSet('oz:citems',{}); }
 if(wipe) await wipeLocal(true);
 Store.setMode('local'); Auth.emit(); render();
}
async function campOp(op,body){ const r=await api('/camp/'+op,{body}); Auth.camps=r.camps; Auth.save(); Sync.campSig=Sync.sig(r.camps); Sync.charFull=true; await Sync.pull(); Auth.emit(); return r; }
/* Reemplaza una ficha conservando el mismo objeto: si la ficha está abierta (por ejemplo, mientras escribís en un campo),
   la vista sigue apuntando a los datos nuevos y el próximo guardado no pisa lo que llegó con una versión vieja */
function setChar(id,obj){ const L=Store.data.characters, l=L[id]; if(!l||l===obj){ L[id]=obj; return; } for(const k of Object.keys(l)) if(!(k in obj)) delete l[k]; Object.assign(l,obj); }
/* La misma ficha abierta en dos pestañas: cuando la otra pestaña guarda una versión más nueva, esta la adopta
   (así un guardado con datos viejos no pisa lo que se cambió en la otra) */
addEventListener('storage',e=>{ if(e.key!=='oz:characters'||!e.newValue) return; let d; try{ d=JSON.parse(e.newValue); }catch(err){ return; }
 let ch=false; const L=Store.data.characters||(Store.data.characters={});
 for(const [id,o] of Object.entries(d||{})){ const l=L[id]; if(o&&(!l||(o.updated||0)>(l.updated||0))){ setChar(id,o); ch=true; } }
 if(ch){ Store.emit('characters','remote'); if(typeof route!=='undefined'&&route==='ficha'&&!/INPUT|TEXTAREA|SELECT/.test((document.activeElement||{}).tagName||'')) render(true); } });
