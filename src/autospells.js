/* ===== Conjuros que vienen preparados solos =====
   Los dan la clase, la subclase, la especie (linaje) o una dote. Se calculan a partir de la ficha
   (clase, subclase, nivel, especie, linaje y dotes), no cuentan para el límite de preparados y no se pueden despreparar.
   Cada entrada: [nivel del personaje desde el que se obtiene, nombre en inglés, nombre en español, usos propios (opcional)].
   Datos del Documento de referencia 5.2 (reglas 2024) y de Monstruos del Multiverso (Hada). */
const LR1='1 vez por descanso largo sin gastar espacio';
const AUTO_CLASS={
 'Druida':{from:'Druídico',list:[[1,'Speak with Animals','Hablar con los animales']]},
 'Paladín':{from:'Rasgo de paladín',list:[[2,'Divine Smite','Castigo divino',LR1],[5,'Find Steed','Encontrar montura',LR1]]},
 'Explorador':{from:'Enemigo predilecto',list:[[1,"Hunter's Mark",'Marca del cazador',L=>`${L>=17?6:L>=13?5:L>=9?4:L>=5?3:2} veces por descanso largo sin gastar espacio`]]}
};
const AUTO_SUB={
 'Dominio de la Vida':[[3,'Aid','Ayuda'],[3,'Bless','Bendición'],[3,'Cure Wounds','Curar heridas'],[3,'Lesser Restoration','Restablecimiento menor'],[5,'Mass Healing Word','Palabra curativa en masa'],[5,'Revivify','Revivir'],[7,'Aura of Life','Aura de vida'],[7,'Death Ward','Custodia contra la muerte'],[9,'Greater Restoration','Restablecimiento mayor'],[9,'Mass Cure Wounds','Curar heridas en masa']],
 'Juramento de Devoción':[[3,'Protection from Evil and Good','Protección contra el bien y el mal'],[3,'Shield of Faith','Escudo de la fe'],[5,'Aid','Ayuda'],[5,'Zone of Truth','Zona de verdad'],[9,'Beacon of Hope','Faro de esperanza'],[9,'Dispel Magic','Disipar magia'],[13,'Freedom of Movement','Libertad de movimiento'],[13,'Guardian of Faith','Guardián de la fe'],[17,'Commune','Comunión'],[17,'Flame Strike','Columna de llamas']],
 'Patrón Infernal':[[3,'Burning Hands','Manos ardientes'],[3,'Command','Orden imperiosa'],[3,'Scorching Ray','Rayo abrasador'],[3,'Suggestion','Sugestión'],[5,'Fireball','Bola de fuego'],[5,'Stinking Cloud','Nube apestosa'],[7,'Fire Shield','Escudo de fuego'],[7,'Wall of Fire','Muro de fuego'],[9,'Geas','Geas'],[9,'Insect Plague','Plaga de insectos']],
 'Hechicería dracónica':[[3,'Alter Self','Alterar el propio aspecto'],[3,'Chromatic Orb','Orbe cromático'],[3,'Command','Orden imperiosa'],[3,"Dragon's Breath",'Aliento de dragón'],[5,'Fear','Miedo'],[5,'Fly','Volar'],[7,'Arcane Eye','Ojo arcano'],[7,'Charm Monster','Hechizar monstruo'],[9,'Legend Lore','Conocimiento de leyendas'],[9,'Summon Dragon','Invocar dragón']]
};
/* Círculo de la Tierra: depende del terreno elegido */
const LAND_TERRAINS={
 'Árido':[[3,'Blur','Desenfocar'],[3,'Burning Hands','Manos ardientes'],[3,'Fire Bolt','Descarga de fuego'],[5,'Fireball','Bola de fuego'],[7,'Blight','Marchitar'],[9,'Wall of Stone','Muro de piedra']],
 'Polar':[[3,'Fog Cloud','Nube de niebla'],[3,'Hold Person','Inmovilizar persona'],[3,'Ray of Frost','Rayo de escarcha'],[5,'Sleet Storm','Tormenta de aguanieve'],[7,'Ice Storm','Tormenta de hielo'],[9,'Cone of Cold','Cono de frío']],
 'Templado':[[3,'Misty Step','Paso brumoso'],[3,'Shocking Grasp','Agarre electrizante'],[3,'Sleep','Dormir'],[5,'Lightning Bolt','Relámpago'],[7,'Freedom of Movement','Libertad de movimiento'],[9,'Tree Stride','Caminar por los árboles']],
 'Tropical':[[3,'Acid Splash','Salpicadura de ácido'],[3,'Ray of Sickness','Rayo nauseabundo'],[3,'Web','Telaraña'],[5,'Stinking Cloud','Nube apestosa'],[7,'Polymorph','Polimorfar'],[9,'Insect Plague','Plaga de insectos']]
};
/* Especies y linajes: el truco desde nivel 1; los de nivel 3 y 5, una vez por descanso largo sin espacio */
const AUTO_SPECIES={
 'Hada':{from:'Magia feérica',list:[[1,'Druidcraft','Druidismo'],[3,'Faerie Fire','Fuego feérico',LR1],[5,'Enlarge/Reduce','Agrandar/reducir',LR1]]},
 'Aasimar':{from:'Portador de luz',list:[[1,'Light','Luz']]},
 'Tiefling':{from:'Presencia sobrenatural',list:[[1,'Thaumaturgy','Taumaturgia']]}
};
const AUTO_LINEAGE={
 'Drow':[[1,'Dancing Lights','Luces danzantes'],[3,'Faerie Fire','Fuego feérico',LR1],[5,'Darkness','Oscuridad',LR1]],
 'Alto elfo':[[1,'Prestidigitation','Prestidigitación'],[3,'Detect Magic','Detectar magia',LR1],[5,'Misty Step','Paso brumoso',LR1]],
 'Elfo de los bosques':[[1,'Druidcraft','Druidismo'],[3,'Longstrider','Zancada prodigiosa',LR1],[5,'Pass without Trace','Pasar sin rastro',LR1]],
 'Gnomo de los bosques':[[1,'Minor Illusion','Ilusión menor'],[1,'Speak with Animals','Hablar con los animales',L=>`${2+Math.floor((Math.max(1,L)-1)/4)} veces por descanso largo sin gastar espacio`]],
 'Gnomo de las rocas':[[1,'Mending','Reparar'],[1,'Prestidigitation','Prestidigitación']],
 'Abisal':[[1,'Poison Spray','Rociada venenosa'],[3,'Ray of Sickness','Rayo nauseabundo',LR1],[5,'Hold Person','Inmovilizar persona',LR1]],
 'Ctónico':[[1,'Chill Touch','Toque helado'],[3,'False Life','Falsa vida',LR1],[5,'Ray of Enfeeblement','Rayo debilitante',LR1]],
 'Infernal':[[1,'Fire Bolt','Descarga de fuego'],[3,'Hellish Rebuke','Reprensión infernal',LR1],[5,'Darkness','Oscuridad',LR1]]
};

/* Iniciado en la magia: dos trucos y un conjuro de nivel 1 elegidos de la lista de la clase del paréntesis */
const MI_RE=/^Iniciado en la magia(?: \((Clérigo|Druida|Mago)\))?/;
function spellByEn(en){ const k=norm(en); return allSpells().find(s=>norm(s.en||'')===k&&!s._imp)||allSpells().find(s=>norm(s.en||'')===k); }
function autoSpells(c,R){
 const L=R.L||1, out=[], seen=new Set();
 const add=(lv,en,es,uses,from)=>{ if(L<lv) return; const s=spellByEn(en); const name=s?s.name:es; const key=norm(name);
  if(seen.has(key)){ const ex=out.find(x=>norm(x.name)===key); if(ex&&!ex.from.includes(from)) ex.from+=' · '+from; return; } seen.add(key);
  out.push({name,en,level:s?s.level:(/^(Druidcraft|Light|Thaumaturgy|Dancing Lights|Prestidigitation|Minor Illusion|Mending|Poison Spray|Chill Touch|Fire Bolt|Ray of Frost|Shocking Grasp|Acid Splash)$/.test(en)?0:1),from,uses:typeof uses==='function'?uses(L):uses||''}); };
 const cls=R.cl?R.cl.name:c.cls, ac=AUTO_CLASS[cls]; if(ac) for(const [lv,en,es,u] of ac.list) add(lv,en,es,u,ac.from);
 const sub=c.sub||''; if(AUTO_SUB[sub]) for(const [lv,en,es,u] of AUTO_SUB[sub]) add(lv,en,es,u,sub);
 if(sub==='Círculo de la Tierra'&&LAND_TERRAINS[c.landT]) for(const [lv,en,es,u] of LAND_TERRAINS[c.landT]) add(lv,en,es,u,'Círculo de la Tierra ('+c.landT.toLowerCase()+')');
 const spN=R.sp&&R.sp.name||c.species, as=AUTO_SPECIES[spN]||AUTO_SPECIES[(SPECIES_ALIAS||{})[spN]]; if(as) for(const [lv,en,es,u] of as.list) add(lv,en,es,u,as.from);
 const ln=AUTO_LINEAGE[c.lineage]; if(ln) for(const [lv,en,es,u] of ln) add(lv,en,es,u,'Linaje: '+c.lineage);
 for(const f of R.feats||[]){ const m=f.name.match(MI_RE); if(!m) continue; const ch=(c.mi||{})[f.name]||{};
  for(const n of (ch.c||[]).filter(Boolean)){ const s=spellByName(n); if(s) add(1,s.en||n,n,'', 'Dote: '+f.name); }
  if(ch.s){ const s=spellByName(ch.s); if(s) add(1,s.en||ch.s,ch.s,LR1,'Dote: '+f.name); } }
 return out;
}
/* Dotes de Iniciado en la magia que tiene la ficha, con la clase de su lista */
function miFeats(R){ return (R.feats||[]).map(f=>{ const m=f.name.match(MI_RE); return m?{name:f.name,cls:m[1]||''}:null; }).filter(Boolean); }
const _crAuto=charRules;
charRules=function(c){ const R=_crAuto(c); try{ R.auto=autoSpells(c,R); }catch(e){ console.error(e); R.auto=[]; } R.autoNames=new Set(R.auto.map(x=>x.name)); return R; };
/* Fila de un conjuro automático: marca "Siempre preparado", de dónde viene y los usos propios */
function autoSpellRow(x){ const s=spellByName(x.name)||{};
 return `<div class="spr auto"><div class="spr-h"><span ${s.id?`data-entry="spell:${esc(s.id)}"`:''} class="${s.id?'lnk':''}"><b>${esc(x.name)}</b></span><small class="muted">${x.level?'Nv '+x.level:'Truco'}${s.school?' · '+esc(s.school):''}${s.time?' · '+esc(s.time):''}</small></div><div class="spr-auto"><span class="sp-always">Siempre preparado</span> · ${esc(x.from)}${x.uses?`<span class="sp-uses">${esc(x.uses)}</span>`:''}</div></div>`; }
