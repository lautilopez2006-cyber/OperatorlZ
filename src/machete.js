/* ===== Machete: qué característica va con cada habilidad (como en la hoja), qué tirar en cada situación y las CD =====
   Ruta #machete, dentro del Compendio. Si elegís un personaje, muestra sus números y se puede tirar tocándolos. */
ROUTES.machete={t:'Machete',s:'Características, habilidades y qué tirar',i:'scale',sec:'Wiki',parent:'wiki'};
WIKI_TABS.splice(1,0,'machete');
const MACH_AB={
 str:{mide:'Fuerza física: empujar, levantar, romper.',mas:'Ataques cuerpo a cuerpo con armas comunes y su daño, cuánto cargás, saltar.'},
 dex:{mide:'Agilidad, reflejos y equilibrio.',mas:'Iniciativa, CA con armadura ligera o sin armadura, ataques a distancia y con armas sutiles.'},
 con:{mide:'Salud y aguante.',mas:'Tus PG (se suma en cada nivel) y mantener la concentración de un conjuro cuando te pegan. No tiene habilidades propias: se usa sobre todo en salvaciones.'},
 int:{mide:'Memoria, razonamiento y estudio.',mas:'Conjuros de mago y artífice.'},
 wis:{mide:'Atención, intuición y sentido común.',mas:'Conjuros de clérigo, druida y explorador; la CA del monje.'},
 cha:{mide:'Presencia, carisma y fuerza de voluntad.',mas:'Conjuros de bardo, brujo, hechicero y paladín.'}
};
const MACH_SK={
 atle:'Trepar, nadar, saltar lejos, empujar o agarrar a alguien, romper una puerta.',
 acro:'Mantener el equilibrio, caer bien, hacer piruetas, zafarte de un agarre.',
 sigi:'Esconderte, moverte sin hacer ruido, seguir a alguien sin que te vea.',
 mano:'Robar un bolsillo, esconder algo encima, trucos de manos.',
 arca:'Saber de magia, conjuros, objetos mágicos, otros planos y criaturas mágicas.',
 hist:'Recordar hechos, guerras, reinos, personajes famosos y ruinas antiguas.',
 inve:'Buscar pistas a propósito, deducir, encontrar el mecanismo de una trampa.',
 natu:'Saber de animales, plantas, clima y terreno.',
 reli:'Saber de dioses, cultos, ritos, no muertos e infernales.',
 anim:'Calmar a un animal, montar, saber qué siente una bestia.',
 insi:'Darte cuenta de si alguien miente o qué intención tiene.',
 medi:'Estabilizar a un compañero a 0 PG, diagnosticar una enfermedad.',
 perc:'Ver, oír u oler algo: notar una emboscada o una puerta escondida.',
 surv:'Rastrear, cazar, orientarte, encontrar refugio, prever el clima.',
 enga:'Mentir, disfrazarte, engañar con palabras o gestos.',
 inti:'Asustar o presionar a alguien con amenazas.',
 perf:'Actuar, cantar, tocar música, contar una historia, distraer.',
 pers:'Convencer con buenas razones, negociar, pedir un favor.'
};
const MACH_SIT=[
 ['Trepar, nadar o saltar','atle'],['Empujar, derribar o agarrar a alguien','atle'],['Zafarte de un agarre','acro','o Atletismo, a tu elección'],['Mantener el equilibrio','acro'],
 ['Esconderte o pasar sin ruido','sigi'],['Robar o esconder algo encima','mano'],['Abrir una cerradura o desarmar una trampa','',"Herramientas de ladrón (Destreza)"],
 ['Notar algo sin buscarlo: una emboscada, un ruido','perc'],['Revisar un lugar o deducir una pista','inve'],['Rastrear o no perderte','surv'],
 ['Saber si alguien miente','insi'],['Mentir o disfrazarte','enga'],['Convencer o negociar','pers'],['Asustar o presionar','inti'],['Actuar o distraer a alguien','perf'],
 ['Calmar o montar un animal','anim'],['Estabilizar a alguien a 0 PG','medi'],
 ['Recordar algo de un monstruo','','Depende del tipo: Arcanos para aberraciones, constructos y elementales; Naturaleza para bestias y plantas; Religión para no muertos, celestiales e infernales. Ante la duda, preguntale al DM'],
 ['Recordar historia, reinos o ruinas','hist'],['Reconocer magia o un objeto mágico','arca'],['Saber de dioses o cultos','reli'],['Saber de plantas, animales o clima','natu'],
 ['Aguantar veneno, frío o cansancio','',"Salvación de Constitución"],['Esquivar una explosión o una trampa','',"Salvación de Destreza"],['Resistir que te controlen la mente','',"Salvación de Sabiduría"]
];
const MACH_CD=[['Muy fácil',5],['Fácil',10],['Media',15],['Difícil',20],['Muy difícil',25],['Casi imposible',30]];
function vMachete(v){
 viewDeps=['characters'];
 const chars=Store.list('characters').filter(c=>c.v===2||c.cls), sel=lsGet('oz:machete-pj','');
 const ch=chars.find(c=>c.id===sel)||null; let R=null; if(ch){ try{ R=charRules(ch); }catch(e){ R=null; } }
 const ab=k=>AB_NAME[k], abs=k=>AB_SHORT[k];
 const num=(val,label,prof)=>R?`<b class="mc-n roll ${prof?'prof':''}" data-roll="${esc(d20(val))}" data-label="${esc(label)}">${sgn(val)}</b>`:'';
 const skRow=([k,n,a])=>`<div class="mc-sk" data-q="${esc(norm(n+' '+MACH_SK[k]))}"><div class="mc-skn"><b>${esc(n)}</b>${R&&R.skills[k].prof?`<small>${R.skills[k].exp?'pericia':'competente'}</small>`:''}</div><div class="mc-skd">${esc(MACH_SK[k])}</div>${R?num(R.skills[k].val,n,R.skills[k].prof):''}</div>`;
 v.innerHTML=`<div class="wrap mach">
  <div><span class="eyebrow">Compendio</span><h2 class="h1">Machete</h2><p class="muted" style="margin:6px 0 0;max-width:70ch">Qué característica va con cada habilidad, igual que en la hoja de personaje, y qué tirar en cada situación.</p></div>
  <div class="mc-bar"><input class="inp" id="mcQ" placeholder="Buscá: trepar, mentir, esconderse…" aria-label="Buscar en el machete">
   ${chars.length?`<label class="mc-pj"><span>Con los números de</span><select class="sel" id="mcPj"><option value="">Nadie (solo el machete)</option>${chars.map(c=>`<option value="${esc(c.id)}" ${c.id===sel?'selected':''}>${esc(c.name||'Sin nombre')}</option>`).join('')}</select></label>`:''}</div>
  ${R?`<p class="mc-tip">Tocá un número para tirarlo. <b>Competente</b> = ya suma tu bono de competencia (+${R.pb}).</p>`:''}
  <section class="mc-sec"><h3 class="h2">Características y sus habilidades</h3>
  <div class="mc-abs">${AB_KEYS.map(k=>{ const sks=SKILLS.filter(s=>s[2]===k);
   return `<div class="mc-ab" data-ab="${k}"><div class="mc-abh"><span class="mc-abbr">${abs(k)}</span><h4>${ab(k)}</h4>${R?`<span class="mc-mod">${sgn(R.ab[k].mod)}</span>`:''}</div>
    <p class="mc-mide">${esc(MACH_AB[k].mide)}</p><p class="mc-mas"><span class="gu-k">Además</span> ${esc(MACH_AB[k].mas)}</p>
    <div class="mc-sk mc-save" data-q="${esc(norm('salvacion '+ab(k)))}"><div class="mc-skn"><b>Salvación de ${ab(k)}</b>${R&&R.saves[k].prof?'<small>competente</small>':''}</div><div class="mc-skd">Cuando algo te afecta y tenés que resistirlo.</div>${R?num(R.saves[k].val,'Salvación de '+ab(k),R.saves[k].prof):''}</div>
    ${sks.map(skRow).join('')||''}</div>`; }).join('')}</div></section>
  <section class="mc-sec"><h3 class="h2">¿Qué tiro?</h3>
   <div class="mc-sits">${MACH_SIT.map(([s,k,alt])=>{ const sk=k&&SKILLS.find(x=>x[0]===k); const what=sk?`${sk[1]} <small>(${ab(sk[2])})</small>${alt?` <small>${esc(alt)}</small>`:''}`:esc(alt);
    return `<div class="mc-sit" data-q="${esc(norm(s+' '+(sk?sk[1]:'')+' '+(alt||'')))}"><span>${esc(s)}</span><b>${what}</b>${R&&sk?num(R.skills[k].val,sk[1],R.skills[k].prof):''}</div>`; }).join('')}</div></section>
  <section class="mc-sec mc-cols"><div><h3 class="h2">Dificultad (CD)</h3><p class="muted" style="margin:4px 0 8px">Lo que tenés que igualar o superar con la tirada. La decide el DM.</p>
   <div class="mc-cd">${MACH_CD.map(([n,c])=>`<div><span>${n}</span><b>${c}</b></div>`).join('')}</div></div>
   <div><h3 class="h2">Para no confundirse</h3><ul class="gu-ul" style="margin-top:8px">
    <li><b>Prueba de habilidad</b>: la hacés vos para intentar algo. d20 + habilidad.</li>
    <li><b>Salvación</b>: la hacés para resistir algo que te pasa. d20 + salvación.</li>
    <li><b>Ventaja</b>: tirás dos d20 y te quedás con el más alto. <b>Desventaja</b>: con el más bajo. Si tenés las dos, se anulan.</li>
    <li><b>Pasiva</b> (por ejemplo Percepción pasiva): 10 + tu bono. El DM la usa para ver si notás algo sin tirar.</li>
    <li>Un 20 natural en una prueba no es éxito automático; en un ataque sí, y es crítico.</li></ul></div></section>
 </div>`;
 const q=$('#mcQ',v); q.oninput=()=>{ const t=norm(q.value.trim());
  $$('[data-q]',v).forEach(e=>e.classList.toggle('mc-hide',!!t&&!e.dataset.q.includes(t)));
  $$('.mc-ab',v).forEach(b=>b.classList.toggle('mc-hide',!!t&&!$$('[data-q]',b).some(e=>!e.classList.contains('mc-hide'))&&!norm(b.querySelector('h4').textContent).includes(t)));
  if(t) $$('.mc-ab',v).forEach(b=>{ if(norm(b.querySelector('h4').textContent).includes(t)) $$('[data-q]',b).forEach(e=>e.classList.remove('mc-hide')); }); };
 const ps=$('#mcPj',v); if(ps) ps.onchange=()=>{ lsSet('oz:machete-pj',ps.value); const t=q.value; render(true); const nq=$('#mcQ'); if(nq&&t){ nq.value=t; nq.oninput(); } };
}
/* Acceso desde el índice del Compendio */
{ const _vWikiM=vWiki; vWiki=function(v){ _vWikiM(v); const t=$('.tiles',v); if(t&&!$('[data-go="machete"]',t)) t.insertAdjacentHTML('afterbegin',`<div class="card tile" data-go="machete"><span class="ico">${I.scale}</span><div class="h3">Machete</div><div class="muted" style="font-size:.88rem">Qué habilidad va con cada característica y qué tirar en cada situación.</div><b class="n">18</b></div>`); }; }
