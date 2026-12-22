/* ===== Reglas para la ficha de personaje (2024 y expansiones) =====
   Datos mecánicos y resúmenes propios. Todo se calcula en charRules(c). */
const AB_KEYS=['str','dex','con','int','wis','cha'];
const AB_SHORT={str:'FUE',dex:'DES',con:'CON',int:'INT',wis:'SAB',cha:'CAR'};
const AB_NAME={str:'Fuerza',dex:'Destreza',con:'Constitución',int:'Inteligencia',wis:'Sabiduría',cha:'Carisma'};
const AB_BY_NAME={Fuerza:'str',Destreza:'dex',Constitución:'con',Inteligencia:'int',Sabiduría:'wis',Carisma:'cha'};
const SK_NAME=Object.fromEntries(SKILLS.map(([k,n])=>[k,n]));
const SK_BY_NAME=Object.fromEntries(SKILLS.map(([k,n])=>[n,k]));
const ALL_SK=SKILLS.map(s=>s[0]);
const sgn=n=>(n>=0?'+':'−')+Math.abs(n);
const mtr=n=>String(Math.round(n*10)/10).replace('.',',')+' m';

/* ---- Armas: id|nombre|categoría(s/m)+tipo(c cuerpo a cuerpo, d distancia)|daño|tipo de daño|propiedades|versátil|maestría|alcance ---- */
const WEAPON_SRC=`garrote|Garrote|sc|1d4|contundente|l||Ralentizar|
daga|Daga|sc|1d4|perforante|flt||Mella|6/18 m
granclava|Gran clava|sc|1d8|contundente|2||Empujar|
hachamano|Hacha de mano|sc|1d6|cortante|lt||Vejar|6/18 m
jabalina|Jabalina|sc|1d6|perforante|t||Ralentizar|9/36 m
martilloligero|Martillo ligero|sc|1d4|contundente|lt||Mella|6/18 m
maza|Maza|sc|1d6|contundente|||Debilitar|
baston|Bastón|sc|1d6|contundente|v|1d8|Derribar|
hoz|Hoz|sc|1d4|cortante|l||Mella|
lanza|Lanza|sc|1d6|perforante|tv|1d8|Debilitar|6/18 m
dardo|Dardo|sd|1d4|perforante|ft||Vejar|6/18 m
ballestaligera|Ballesta ligera|sd|1d8|perforante|aL2||Ralentizar|24/96 m
arcocorto|Arco corto|sd|1d6|perforante|a2||Vejar|24/96 m
honda|Honda|sd|1d4|contundente|a||Ralentizar|9/36 m
hachabatalla|Hacha de batalla|mc|1d8|cortante|v|1d10|Derribar|
mangual|Mangual|mc|1d8|contundente|||Debilitar|
guja|Guja|mc|1d10|cortante|hr2||Rozar|
granhacha|Gran hacha|mc|1d12|cortante|h2||Hendir|
espadon|Espadón|mc|2d6|cortante|h2||Rozar|
alabarda|Alabarda|mc|1d10|cortante|hr2||Hendir|
lanzacab|Lanza de caballería|mc|1d10|perforante|hr2||Derribar|
espadalarga|Espada larga|mc|1d8|cortante|v|1d10|Debilitar|
mazo|Mazo|mc|2d6|contundente|h2||Derribar|
lucero|Lucero del alba|mc|1d8|perforante|||Debilitar|
pica|Pica|mc|1d10|perforante|hr2||Empujar|
estoque|Estoque|mc|1d8|perforante|f||Vejar|
cimitarra|Cimitarra|mc|1d6|cortante|fl||Mella|
espadacorta|Espada corta|mc|1d6|perforante|fl||Vejar|
tridente|Tridente|mc|1d8|perforante|tv|1d10|Derribar|6/18 m
picoguerra|Pico de guerra|mc|1d8|perforante|v|1d10|Debilitar|
martilloguerra|Martillo de guerra|mc|1d8|contundente|v|1d10|Empujar|
latigo|Látigo|mc|1d4|cortante|fr||Ralentizar|
cerbatana|Cerbatana|md|1|perforante|aL||Vejar|7,5/30 m
ballestamano|Ballesta de mano|md|1d6|perforante|alL||Vejar|9/36 m
ballestapesada|Ballesta pesada|md|1d10|perforante|ahL2||Empujar|30/120 m
arcolargo|Arco largo|md|1d8|perforante|ah2||Ralentizar|45/180 m
mosquete|Mosquete|md|1d12|perforante|aL2||Ralentizar|12/36 m
pistola|Pistola|md|1d10|perforante|aL||Vejar|9/27 m`;
const WEAPONS=Object.fromEntries(WEAPON_SRC.split('\n').map(l=>{ const [id,name,ck,dmg,type,p,vers,mastery,range]=l.split('|'); return [id,{id,name,cat:ck[0],kind:ck[1],dmg,type,props:p,vers,mastery,range}]; }));
const PROP_NAME={f:'Sutil',l:'Ligera',h:'Pesada',2:'A dos manos',r:'Alcance',t:'Arrojadiza',a:'Munición',L:'Recarga',v:'Versátil'};
const MASTERY={Hendir:'Si impactás, podés hacer un segundo ataque a otra criatura a 1,5 m del objetivo (sin sumar el modificador al daño). Una vez por turno.',
 Mella:'El ataque extra con la otra arma ligera forma parte de la acción de Atacar, no gasta tu acción adicional. Una vez por turno.',
 Empujar:'Si impactás, empujás al objetivo hasta 3 m si es Grande o menor.',
 Debilitar:'Si impactás, el objetivo tiene desventaja en su próxima tirada de ataque antes de tu siguiente turno.',
 Ralentizar:'Si impactás y hacés daño, la velocidad del objetivo baja 3 m hasta tu próximo turno.',
 Derribar:'Si impactás, el objetivo hace una salvación de Constitución (CD 8 + mod. del ataque + competencia) o queda derribado.',
 Vejar:'Si impactás y hacés daño, tenés ventaja en tu próximo ataque contra esa criatura antes del final de tu siguiente turno.',
 Rozar:'Si fallás, igual hacés daño igual al modificador de característica del ataque.'};

/* ---- Armaduras ---- */
const ARMOR={
 acolchada:{name:'Acolchada',t:'l',ac:11,max:99,sig:1}, cuero:{name:'Cuero',t:'l',ac:11,max:99}, tachonado:{name:'Cuero tachonado',t:'l',ac:12,max:99},
 pieles:{name:'Pieles',t:'m',ac:12,max:2}, camisote:{name:'Camisote de mallas',t:'m',ac:13,max:2}, escamas:{name:'Cota de escamas',t:'m',ac:14,max:2,sig:1}, coraza:{name:'Coraza',t:'m',ac:14,max:2}, media:{name:'Media armadura',t:'m',ac:15,max:2,sig:1},
 anillas:{name:'Cota de anillas',t:'h',ac:14,max:0,sig:1}, malla:{name:'Cota de mallas',t:'h',ac:16,max:0,str:13,sig:1}, bandas:{name:'Armadura de bandas',t:'h',ac:17,max:0,str:15,sig:1}, placas:{name:'Armadura de placas',t:'h',ac:18,max:0,str:15,sig:1}};
const ARMOR_T={l:'ligera',m:'intermedia',h:'pesada'};

/* ---- Trasfondos 2024: características | dote de origen | habilidades | herramienta ---- */
const BACKGROUNDS=Object.fromEntries(`Acólito|int,wis,cha|Iniciado en la magia (Clérigo)|insi,reli|Útiles de calígrafo
Artesano|str,dex,int|Artesano|inve,pers|Herramientas de artesano (una)
Charlatán|dex,con,cha|Habilidoso|enga,mano|Kit de falsificación
Criminal|dex,con,int|Alerta|mano,sigi|Herramientas de ladrón
Animador|str,dex,cha|Músico|acro,perf|Instrumento musical (uno)
Granjero|str,con,wis|Duro|anim,natu|Herramientas de carpintero
Guardia|str,int,wis|Alerta|atle,perc|Juego (uno)
Guía|dex,con,wis|Iniciado en la magia (Druida)|sigi,surv|Herramientas de cartógrafo
Ermitaño|con,wis,cha|Curandero|medi,reli|Kit de herboristería
Mercader|con,int,cha|Afortunado|anim,pers|Herramientas de navegante
Noble|str,int,cha|Habilidoso|hist,pers|Juego (uno)
Sabio|con,int,wis|Iniciado en la magia (Mago)|arca,hist|Útiles de calígrafo
Marinero|str,dex,wis|Atacante salvaje|acro,perc|Herramientas de navegante
Escriba|dex,int,wis|Habilidoso|inve,perc|Útiles de calígrafo
Soldado|str,dex,con|Atacante salvaje|atle,inti|Juego (uno)
Vagabundo|dex,wis,cha|Afortunado|insi,sigi|Herramientas de ladrón`.split('\n').map(l=>{ const [n,ab,feat,sk,tool]=l.split('|'); return [n,{name:n,ab:ab.split(','),feat,sk:sk.split(','),tool}]; }));
/* ---- Alineamientos ---- */
const ALIGN_DESC={'Legal bueno':'Hace lo correcto respetando las reglas y la palabra dada.','Neutral bueno':'Hace el bien sin atarse demasiado a leyes ni a rebeldías.','Caótico bueno':'Sigue su conciencia aunque rompa las reglas.','Legal neutral':'Lo guían la ley, la tradición o un código personal.','Neutral':'Evita tomar partido; actúa según la situación.','Caótico neutral':'Valora su libertad por encima de todo.','Legal malvado':'Usa las reglas y el orden para conseguir lo que quiere a costa de otros.','Neutral malvado':'Hace lo que le conviene sin importarle a quién lastima.','Caótico malvado':'Actúa con violencia y crueldad según su capricho.','Sin alineamiento':'No tiene una moral propia (como muchas bestias o constructos).'};
const ALIGNMENTS=Object.keys(ALIGN_DESC);
/* Qué fue tu personaje antes de aventurar y con qué equipo arranca (o 50 po en su lugar). Resúmenes propios. */
const BG_INFO={
 'Acólito':['Serviste en un templo: rituales, oraciones y el cuidado de los fieles.','Útiles de calígrafo, libro de oraciones, símbolo sagrado, pergamino (10 hojas), túnica y 8 po'],
 'Artesano':['Aprendiste un oficio en un taller y sabés lo que vale un trabajo bien hecho.','Herramientas de artesano, 2 bolsas, ropa de viaje y 32 po'],
 'Charlatán':['Vivías de estafas, disfraces y promesas que nunca cumplías.','Kit de falsificación, disfraz, ropa fina y 15 po'],
 'Criminal':['Te ganabas la vida en las sombras: robos, contrabando o algo peor.','2 dagas, herramientas de ladrón, 2 bolsas, palanca, ropa de viaje y 16 po'],
 'Animador':['Actuabas en plazas y tabernas: música, acrobacias o teatro.','Instrumento musical, 2 disfraces, espejo, perfume, ropa de viaje y 11 po'],
 'Granjero':['Creciste trabajando la tierra y cuidando animales.','Hoz, herramientas de carpintero, kit de sanador, olla de hierro, pala, ropa de viaje y 30 po'],
 'Guardia':['Vigilabas murallas, puertas o caravanas; no se te escapa nada.','Lanza, ballesta ligera, 20 virotes, juego, linterna sorda, grilletes, carcaj, ropa de viaje y 12 po'],
 'Guía':['Conocés caminos, bosques y montañas, y llevabas viajeros por ellos.','Arco corto, 20 flechas, herramientas de cartógrafo, saco de dormir, carcaj, tienda, ropa de viaje y 3 po'],
 'Ermitaño':['Viviste apartado del mundo, entre plantas medicinales y meditación.','Bastón, kit de herboristería, saco de dormir, libro de filosofía, lámpara, 3 frascos de aceite, ropa de viaje y 16 po'],
 'Mercader':['Comerciabas en caravanas o barcos y sabés negociar.','Herramientas de navegante, 2 bolsas, ropa de viaje y 22 po'],
 'Noble':['Naciste en una familia con título, tierras y obligaciones.','Juego, ropa fina, perfume y 29 po'],
 'Sabio':['Pasaste años estudiando en bibliotecas y academias.','Bastón, útiles de calígrafo, libro de historia, pergamino (8 hojas), túnica y 8 po'],
 'Marinero':['Viviste en barcos: tormentas, puertos y peleas de taberna.','Daga, herramientas de navegante, cuerda, ropa de viaje y 20 po'],
 'Escriba':['Copiabas documentos y llevabas registros; tu letra es impecable.','Útiles de calígrafo, ropa fina, lámpara, 3 frascos de aceite, pergamino (12 hojas) y 23 po'],
 'Soldado':['Te entrenaste para la guerra y peleaste en un ejército.','Lanza, arco corto, 20 flechas, juego, kit de sanador, carcaj, ropa de viaje y 14 po'],
 'Vagabundo':['Creciste en la calle, sobreviviendo con lo que encontrabas.','2 dagas, herramientas de ladrón, juego, saco de dormir, 2 bolsas, ropa de viaje y 16 po']};
for(const [n,[desc,equip]] of Object.entries(BG_INFO)) if(BACKGROUNDS[n]) Object.assign(BACKGROUNDS[n],{desc,equip});
BACKGROUNDS['Marinero'].feat='Pendenciero de taberna';
const ORIGIN_FEATS=['Alerta','Artesano','Curandero','Afortunado','Iniciado en la magia (Clérigo)','Iniciado en la magia (Druida)','Iniciado en la magia (Mago)','Músico','Atacante salvaje','Habilidoso','Pendenciero de taberna','Duro'];
const featDesc=n=>{ const base=String(n||'').replace(/\s*\(.*\)$/,''); const L=typeof allFeats==='function'?allFeats():FEATS; const f=L.find(x=>(x.name||x[0])===n)||L.find(x=>(x.name||x[0])===base)||L.find(x=>norm(x.name||x[0]||'')===norm(base)); return f?(f.desc||f[4]||''):''; };
/* Niveles de mejora de característica (donde se puede elegir una dote general) y del don épico */
function asiLevels(cl){ if(!cl) return []; const f=(cl.feats||[]).find(x=>/^Mejora de característica/.test(x[1])); if(!f) return []; const l=[f[0],...(String(f[2]).match(/\d+/g)||[]).map(Number)]; if((cl.feats||[]).some(x=>x[0]===19&&/^Don épico/.test(x[1]))) l.push(19); return [...new Set(l)].filter(n=>n>=1&&n<=20).sort((a,b)=>a-b); }

/* ---- Estilos de combate (resumen propio) ---- */
const FIGHT_STYLES={
 'Arquería':'+2 a las tiradas de ataque con armas a distancia.',
 'Defensa':'+1 a la CA mientras llevás armadura.',
 'Duelo':'+2 al daño con un arma cuerpo a cuerpo en una mano si no empuñás otra arma.',
 'Combate con armas grandes':'Con armas a dos manos o versátiles a dos manos, los 1 y 2 en los dados de daño cuentan como 3.',
 'Combate con dos armas':'Sumás el modificador de característica al daño del ataque extra con arma ligera.',
 'Protección':'Con escudo, como reacción imponés desventaja a un ataque contra un aliado a 1,5 m.',
 'Lucha a ciegas':'Vista ciega a 3 m.',
 'Interceptación':'Reacción: reducís el daño a un aliado a 1,5 m en 1d10 + tu competencia.',
 'Armas arrojadizas':'+2 al daño al lanzar un arma arrojadiza.',
 'Lucha sin armas':'Golpe sin armas 1d6 + Fue (1d8 si no empuñás armas ni escudo); 1d4 al inicio de tu turno a quien tengas agarrado.',
 'Guerrero bendecido':'Aprendés dos trucos de clérigo; usan Carisma.',
 'Guerrero druídico':'Aprendés dos trucos de druida; usan Sabiduría.'};
const STYLE_LIST={Guerrero:Object.keys(FIGHT_STYLES).slice(0,10),Paladín:[...Object.keys(FIGHT_STYLES).slice(0,10),'Guerrero bendecido'],Explorador:[...Object.keys(FIGHT_STYLES).slice(0,10),'Guerrero druídico'],'Cazador de sangre':['Arquería','Defensa','Duelo','Combate con armas grandes','Combate con dos armas']};

/* ---- Artífice (Tasha) para la ficha ---- */
const ARTIFICER={id:'artifice',name:'Artífice',en:'Artificer',hd:8,primary:'Inteligencia',saves:'Constitución, Inteligencia',armor:'Ligera, intermedia, escudos',weapons:'Sencillas',caster:'half',ability:'Inteligencia',
 subs:['Alquimista','Armero','Artillero','Herrero de batalla'],
 feats:[[1,'Retoques mágicos','Con herramientas de ladrón o de artesano, das a un objeto diminuto una propiedad mágica menor (luz, mensaje grabado, olor, imagen).'],[1,'Lanzamiento de conjuros','Medio lanzador con Inteligencia; foco: herramientas o un objeto infundido.'],[2,'Infundir objetos','Conocés infusiones y las aplicás a objetos tras un descanso largo.'],[3,'Especialidad de artífice','Elige subclase.'],[3,'La herramienta adecuada','Creás herramientas de artesano en una hora.'],[4,'Mejora de característica','También a niveles 8, 12, 16 y 19.'],[6,'Pericia con herramientas','Doble competencia con herramientas.'],[7,'Destello de genio','Reacción: sumás tu mod. de Inteligencia a una prueba o salvación (usos = mod. de Int).'],[10,'Adepto de objetos mágicos','Sintonizás hasta 4 objetos y fabricás objetos comunes e infrecuentes más rápido.'],[11,'Objeto que guarda conjuros','Guardás un conjuro de nivel 1 o 2 en un objeto para que otros lo usen.'],[14,'Sabio de objetos mágicos','Sintonizás hasta 5 objetos e ignorás requisitos de clase, especie y nivel.'],[18,'Maestro de objetos mágicos','Sintonizás hasta 6 objetos.'],[20,'Alma de artificio','+1 a salvaciones por objeto sintonizado; podés terminar una infusión para quedar a 1 PG.']]};
/* ---- Cazador de sangre (contenido de Critical Role publicado en D&D Beyond) ---- */
const BLOOD_HUNTER={id:'cazador',name:'Cazador de sangre',en:'Blood Hunter',hd:10,primary:'Fuerza o Destreza, e Inteligencia',saves:'Destreza, Inteligencia',armor:'Ligera, intermedia, escudos',weapons:'Sencillas y marciales',ability:'Inteligencia',book:'Critical Role (D&D Beyond)',
 subs:['Orden del Cazafantasmas','Orden del Licántropo','Orden del Mutante','Orden del Alma Profana'],
 feats:[[1,'Perdición del cazador','Ventaja en Supervivencia para rastrear feéricos, infernales y no muertos, y en Inteligencia para recordar datos sobre ellos.'],[1,'Maldición de sangre','Conocés una maldición de sangre (2 a nv 6, 3 a nv 10, 4 a nv 14, 5 a nv 18). La usás una vez por descanso (2 a nv 6, 3 a nv 13, 4 a nv 17); amplificarla te cuesta PG.'],[2,'Estilo de combate','Elegí un estilo de combate.'],[2,'Rito carmesí','Acción adicional: tu arma hace +1d4 de daño elemental (1d6 a nv 5, 1d8 a nv 11, 1d10 a nv 17). Activarlo cuesta un dado de golpe en PG.'],[3,'Orden de cazadores','Elige subclase.'],[4,'Mejora de característica','También a niveles 8, 12, 16 y 19.'],[5,'Ataque extra','Atacás dos veces con la acción de Atacar.'],[6,'Marca de castigo','Al dañar con una maldición, marcás a la criatura: recibe daño psíquico si te ataca y sabés dónde está.'],[7,'Psicometría siniestra','Ventaja en Inteligencia para saber el pasado oscuro de un objeto o lugar.'],[9,'Aumento oscuro','Sumás tu mod. de Inteligencia a salvaciones de Fuerza, Destreza y Constitución, y +1,5 m de velocidad.'],[11,'Marca de anclaje','La marca impide teletransportarse y daña al intentarlo.'],[14,'Alma endurecida','Ventaja contra asustado y hechizado.'],[18,'Maestría sanguínea','Volvés a tirar un dado de maldición o de rito por turno y recuperás un uso al hacer un crítico.'],[20,'Rasgo final de orden','Según tu orden.']]};
const SHEET_CLASSES=[...CLASSES,ARTIFICER,BLOOD_HUNTER];
const classByName=n=>SHEET_CLASSES.find(k=>k.name===n)||(n&&typeof hbClass==='function'?hbClass(n):undefined);
/* ---- Reglas por clase ---- */
const FULL_SLOTS=[[2],[3],[4,2],[4,3],[4,3,2],[4,3,3],[4,3,3,1],[4,3,3,2],[4,3,3,3,1],[4,3,3,3,2],[4,3,3,3,2,1],[4,3,3,3,2,1],[4,3,3,3,2,1,1],[4,3,3,3,2,1,1],[4,3,3,3,2,1,1,1],[4,3,3,3,2,1,1,1],[4,3,3,3,2,1,1,1,1],[4,3,3,3,3,1,1,1,1],[4,3,3,3,3,2,1,1,1],[4,3,3,3,3,2,2,1,1]];
const HALF_SLOTS=[[2],[2],[3],[3],[4,2],[4,2],[4,3],[4,3],[4,3,2],[4,3,2],[4,3,3],[4,3,3],[4,3,3,1],[4,3,3,1],[4,3,3,2],[4,3,3,2],[4,3,3,3,1],[4,3,3,3,1],[4,3,3,3,2],[4,3,3,3,2]];
const PACT=[[1,1],[2,1],[2,2],[2,2],[2,3],[2,3],[2,4],[2,4],[2,5],[2,5],[3,5],[3,5],[3,5],[3,5],[3,5],[3,5],[4,5],[4,5],[4,5],[4,5]];
const PREP_FULL=[4,5,6,7,9,10,11,12,14,15,16,16,17,17,18,18,19,20,21,22];
const PREP_HALF=[2,3,4,5,6,6,7,7,9,9,10,10,11,11,12,12,14,14,15,15];
const byLvl=(arr,l)=>arr[clamp(l,1,20)-1];
const tiers=(a,b,c)=>l=>l>=10?c:l>=4?b:a;
const CLASS_RULES={
 'Bárbaro':{sk:[2,['anim','atle','inti','natu','perc','surv']],wpn:'all',arm:'lms',mastery:1,unarm:'con',order:['str','con','dex','wis','cha','int'],
  equip:{w:['granhacha','hachamano'],items:[['Hachas de mano',4],['Paquete de explorador',1]],gp:15}},
 'Bardo':{sk:[3,ALL_SK],wpn:'simple',arm:'l',cast:'full',cantrips:tiers(2,3,4),prep:PREP_FULL,exp:l=>l>=9?4:l>=2?2:0,expFrom:'Pericia (Bardo)',order:['cha','dex','con','wis','int','str'],
  equip:{armor:'cuero',w:['daga','daga'],items:[['Instrumento musical',1],['Paquete de artista',1]],gp:19}},
 'Clérigo':{sk:[2,['hist','insi','medi','pers','reli']],wpn:'simple',arm:'lms',cast:'full',cantrips:tiers(3,4,5),prep:PREP_FULL,order:['wis','con','str','dex','cha','int'],
  choice:{lvl:1,name:'Orden divina',opts:{Protector:'Entrenamiento con armas marciales y armadura pesada.',Taumaturgo:'Un truco de clérigo extra y sumás tu mod. de Sabiduría (mínimo +1) a Arcanos y Religión.'}},
  equip:{armor:'camisote',shield:1,w:['maza'],items:[['Símbolo sagrado',1],['Paquete de sacerdote',1]],gp:7}},
 'Druida':{sk:[2,['arca','anim','insi','medi','natu','perc','reli','surv']],wpn:'simple',arm:'ls',cast:'full',cantrips:tiers(2,3,4),prep:PREP_FULL,order:['wis','con','dex','int','cha','str'],langs:'Druídico',
  choice:{lvl:1,name:'Orden primigenia',opts:{Mago:'Un truco de druida extra y sumás tu mod. de Sabiduría (mínimo +1) a Arcanos y Naturaleza.',Guardián:'Entrenamiento con armas marciales y armadura intermedia.'}},
  equip:{armor:'cuero',shield:1,w:['hoz','baston'],items:[['Foco druídico (el bastón)',1],['Paquete de explorador',1],['Kit de herboristería',1]],gp:9}},
 'Guerrero':{sk:[2,['acro','anim','atle','hist','insi','inti','pers','perc','surv']],wpn:'all',arm:'lmhs',mastery:1,style:1,order:['str','con','dex','wis','cha','int'],
  equip:{armor:'malla',w:['espadon','mangual','jabalina'],items:[['Jabalinas',8],['Paquete de explorador de mazmorras',1]],gp:4}},
 'Monje':{sk:[2,['acro','atle','hist','insi','reli','sigi']],wpn:'monk',arm:'',unarm:'wis',monk:1,order:['dex','wis','con','str','int','cha'],
  equip:{w:['lanza','daga'],items:[['Dagas',5],['Herramientas de artesano o instrumento',1],['Paquete de explorador',1]],gp:11}},
 'Paladín':{sk:[2,['atle','insi','inti','medi','pers','reli']],wpn:'all',arm:'lmhs',mastery:1,style:2,cast:'half',prep:PREP_HALF,order:['str','cha','con','wis','dex','int'],
  equip:{armor:'malla',shield:1,w:['espadalarga','jabalina'],items:[['Jabalinas',6],['Símbolo sagrado',1],['Paquete de sacerdote',1]],gp:9}},
 'Explorador':{sk:[3,['anim','atle','insi','inve','natu','perc','sigi','surv']],wpn:'all',arm:'lms',mastery:1,style:2,cast:'half',prep:PREP_HALF,exp:l=>l>=9?3:l>=2?1:0,expFrom:'Explorador experto',order:['dex','wis','con','str','int','cha'],
  equip:{armor:'tachonado',w:['cimitarra','espadacorta','arcolargo'],items:[['Flechas',20],['Carcaj',1],['Foco druídico (ramita de muérdago)',1],['Paquete de explorador',1]],gp:7}},
 'Pícaro':{sk:[4,['acro','atle','enga','insi','inti','inve','perc','pers','mano','sigi']],wpn:'rogue',arm:'l',mastery:1,exp:l=>l>=6?4:2,expFrom:'Pericia (Pícaro)',order:['dex','con','int','wis','cha','str'],langs:'Jerga de ladrones',
  equip:{armor:'cuero',w:['daga','espadacorta','arcocorto'],items:[['Dagas',2],['Flechas',20],['Carcaj',1],['Herramientas de ladrón',1],['Paquete de ladrón',1]],gp:8}},
 'Hechicero':{sk:[2,['arca','enga','insi','inti','pers','reli']],wpn:'simple',arm:'',cast:'full',cantrips:tiers(4,5,6),prep:[2,4,6,7,9,10,11,12,14,15,16,16,17,17,18,18,19,20,21,22],order:['cha','con','dex','wis','int','str'],
  equip:{w:['lanza','daga'],items:[['Dagas',2],['Foco arcano (cristal)',1],['Paquete de explorador de mazmorras',1]],gp:28}},
 'Brujo':{sk:[2,['arca','enga','hist','inti','inve','natu','reli']],wpn:'simple',arm:'l',cast:'pact',cantrips:tiers(2,3,4),prep:[2,3,4,5,6,7,8,9,10,10,11,11,12,12,13,13,14,14,15,15],order:['cha','con','dex','wis','int','str'],
  choice:{lvl:1,name:'Invocaciones sobrenaturales',free:1,count:l=>l>=18?10:l>=15?9:l>=12?8:l>=9?7:l>=7?6:l>=5?5:l>=2?3:1},
  equip:{armor:'cuero',w:['hoz','daga'],items:[['Dagas',2],['Foco arcano (orbe)',1],['Libro de saber oculto',1],['Paquete de erudito',1]],gp:15}},
 'Artífice':{sk:[2,['arca','hist','inve','medi','natu','perc','mano']],wpn:'simple',arm:'lms',cast:'half',cantrips:l=>l>=14?4:l>=10?3:2,prep:(l,R)=>Math.max(1,R.ab.int.mod+Math.floor(l/2)),order:['int','con','dex','wis','cha','str'],
  equip:{armor:'tachonado',w:['ballestaligera','daga'],items:[['Virotes',20],['Herramientas de ladrón',1],['Paquete de explorador de mazmorras',1]],gp:0}},
 'Cazador de sangre':{sk:[3,['acro','arca','atle','hist','insi','inve','reli','surv']],wpn:'all',arm:'lms',style:2,order:['str','con','int','dex','wis','cha'],
  equip:{armor:'tachonado',w:['espadalarga','ballestaligera'],items:[['Virotes',20],['Herramientas de alquimista',1],['Paquete de explorador',1]],gp:10}},
 'Mago':{sk:[2,['arca','hist','insi','inve','medi','natu','reli']],wpn:'simple',arm:'',cast:'full',cantrips:tiers(3,4,5),prep:[4,5,6,7,9,10,11,12,14,15,16,16,17,18,19,21,22,23,24,25],order:['int','con','dex','wis','cha','str'],
  equip:{w:['daga'],items:[['Dagas',2],['Foco arcano (bastón)',1],['Túnica',1],['Libro de conjuros',1],['Paquete de erudito',1]],gp:5}}
};
const SPELL_LETTER={Artífice:'Artífice',Bardo:'Bardo',Clérigo:'Clérigo',Druida:'Druida',Paladín:'Paladín',Explorador:'Explorador',Hechicero:'Hechicero',Brujo:'Brujo',Mago:'Mago'};

/* ---- Especies: 2024 y expansiones (resúmenes propios) ----
   id: nombre, tipo, tamaño, velocidades {w,s,f,c} en metros, rasgos, opciones */
const SPECIES_RULES={
 'Aasimar':{type:'Humanoide',size:'Mediano o Pequeño',spd:{w:9},dv:18},
 'Dracónido':{type:'Humanoide',size:'Mediano',spd:{w:9},dv:18,lin:{name:'Ascendencia dracónica',opts:{Negro:'ácido',Azul:'rayo',Latón:'fuego',Bronce:'rayo',Cobre:'ácido',Oro:'fuego',Verde:'veneno',Rojo:'fuego',Plata:'frío',Blanco:'frío'},fmt:(k,v)=>`Dragón ${k.toLowerCase()}: aliento y resistencia de ${v}.`}},
 'Enano':{type:'Humanoide',size:'Mediano',spd:{w:9},dv:36,hpLvl:1},
 'Elfo':{type:'Humanoide',size:'Mediano',spd:{w:9},dv:18,skOpt:[1,['insi','perc','surv'],'Sentidos agudos (Elfo)'],
  lin:{name:'Linaje élfico',opts:{'Drow':'Visión en la oscuridad 36 m y el truco Luces danzantes; Fuego feérico a nivel 3 y Oscuridad a nivel 5.','Alto elfo':'El truco Prestidigitación (podés cambiarlo tras un descanso largo); Detectar magia a nivel 3 y Paso brumoso a nivel 5.','Elfo de los bosques':'Velocidad 10,5 m y el truco Druidismo; Zancada prodigiosa a nivel 3 y Pasar sin rastro a nivel 5.'}}},
 'Gnomo':{type:'Humanoide',size:'Pequeño',spd:{w:9},dv:18,lin:{name:'Linaje gnomo',opts:{'Gnomo de los bosques':'El truco Ilusión menor y Hablar con los animales siempre preparado.','Gnomo de las rocas':'Los trucos Reparar y Prestidigitación; podés armar pequeños mecanismos.'}}},
 'Goliat':{type:'Humanoide',size:'Mediano',spd:{w:10.5},lin:{name:'Ascendencia gigante',opts:{Nube:'Paso de nube: teletransporte de 9 m como acción adicional.',Fuego:'Quemadura de fuego: +1d10 de fuego al impactar.',Escarcha:'Frío de escarcha: +1d6 de frío y −3 m de velocidad al objetivo.',Colina:'Caída de colina: derribás a una criatura Grande o menor al impactar.',Piedra:'Aguante de piedra: reacción para reducir el daño 1d12 + Con.',Tormenta:'Trueno de tormenta: reacción, 1d8 de trueno a quien te dañe a 18 m.'},fmt:(k,v)=>v+' Usos = competencia por descanso largo.'}},
 'Mediano':{type:'Humanoide',size:'Pequeño',spd:{w:9}},
 'Humano':{type:'Humanoide',size:'Mediano o Pequeño',spd:{w:9},skOpt:[1,ALL_SK,'Habilidoso (Humano)'],feat2:1},
 'Orco':{type:'Humanoide',size:'Mediano',spd:{w:9},dv:36},
 'Tiefling':{type:'Humanoide',size:'Mediano o Pequeño',spd:{w:9},dv:18,lin:{name:'Legado infernal',opts:{Abisal:'Resistencia al veneno y el truco Rociada venenosa; Rayo debilitante a nivel 3 y Apresar a nivel 5.',Ctónico:'Resistencia necrótica y el truco Toque helado; Falsa vida a nivel 3 y Rayo debilitante a nivel 5.',Infernal:'Resistencia al fuego y el truco Descarga de fuego; Reprensión infernal a nivel 3 y Oscuridad a nivel 5.'}}},
 'Aarakocra':{type:'Humanoide',size:'Mediano',spd:{w:9,f:9},noArmor:'mh',traits:[['Vuelo','Velocidad de vuelo igual a la de caminar; no podés volar con armadura intermedia o pesada.'],['Garras','Tus golpes sin armas hacen 1d6 cortante.'],['Viento','Desde nivel 3 lanzás Ráfaga de viento una vez por descanso largo (o con espacios).']]},
 'Osgo':{type:'Humanoide',size:'Mediano',spd:{w:9},dv:18,sk:['sigi'],traits:[['Ascendencia feérica','Ventaja en salvaciones para evitar o terminar el estado hechizado.'],['Brazos largos','En tu turno, tu alcance cuerpo a cuerpo es 1,5 m mayor.'],['Constitución poderosa','Contás como un tamaño más grande para cargar y empujar.'],['Ataque sorpresa','Si impactás a una criatura sorprendida, +2d6 de daño (una vez por combate).'],['Sigiloso','Competencia en Sigilo.']]},
 'Centauro':{type:'Feérico',size:'Mediano',spd:{w:12},skOpt:[1,['anim','medi','natu','surv'],'Afinidad natural (Centauro)'],traits:[['Carga','Si te movés 9 m en línea recta y atacás cuerpo a cuerpo, podés patear con las pezuñas como acción adicional.'],['Pezuñas','Ataque natural: 1d6 + Fue contundente.'],['Equino','Contás como un tamaño más grande para cargar; trepar te cuesta 1,2 m extra por cada 30 cm.']]},
 'Cambiante':{type:'Feérico',size:'Mediano o Pequeño',spd:{w:9},skOpt:[2,['enga','insi','inti','perf','pers'],'Instintos cambiantes'],traits:[['Cambiar de forma','Acción: cambiás tu apariencia y tu voz; ventaja en Carisma para pasar desapercibido.']]},
 'Gnomo de las profundidades':{type:'Humanoide',size:'Pequeño',spd:{w:9},dv:36,traits:[['Astucia gnoma','Ventaja en salvaciones de Inteligencia, Sabiduría y Carisma.'],['Magia de las profundidades','Disfrazarse a nivel 3 y Pasar sin rastro a nivel 5, una vez por descanso largo cada uno.'],['Camuflaje de la Infraoscuridad','Ventaja en Sigilo; usos = competencia por descanso largo.']]},
 'Duergar':{type:'Humanoide',size:'Mediano',spd:{w:9},dv:36,traits:[['Magia duergar','Agrandar/reducir a nivel 3 e Invisibilidad a nivel 5, una vez por descanso largo cada uno.'],['Resiliencia enana','Resistencia al veneno y ventaja contra quedar envenenado.'],['Fortaleza psiónica','Ventaja contra hechizado y aturdido.']]},
 'Eladrin':{type:'Humanoide',size:'Mediano',spd:{w:9},dv:18,skOpt:[1,['insi','perc','surv'],'Sentidos agudos (Eladrin)'],traits:[['Ascendencia feérica','Ventaja contra hechizado.'],['Paso feérico','Acción adicional: teletransporte de 9 m. Usos = competencia. Desde nivel 3 suma un efecto según tu estación.'],['Trance','Descansás largo en 4 horas de meditación consciente.']]},
 'Hada':{type:'Feérico',size:'Pequeño',spd:{w:9,f:9},noArmor:'mh',traits:[['Magia feérica','Conocés Druidismo; desde nivel 3, Fuego feérico, y desde nivel 5, Agrandar/reducir, una vez por descanso largo cada uno (o con espacios). Característica a elección: Int, Sab o Car.'],['Vuelo','Velocidad de vuelo igual a la de caminar; no podés volar con armadura intermedia o pesada.']]},
 'Firbolg':{type:'Humanoide',size:'Mediano',spd:{w:9},traits:[['Magia firbolg','Detectar magia y Disfrazarse una vez por descanso largo cada uno.'],['Paso oculto','Acción adicional: invisible hasta tu próximo turno. Usos = competencia.'],['Constitución poderosa','Contás como un tamaño más grande para cargar.'],['Habla de bestias y hojas','Te comunicás de forma simple con bestias y plantas.']]},
 'Genasi de aire':{type:'Humanoide',size:'Mediano o Pequeño',spd:{w:10.5},dv:18,traits:[['Resistencia al rayo','Resistencia al daño de rayo.'],['Respiración ilimitada','Podés aguantar la respiración indefinidamente.'],['Mezcla con el viento','Truco Agarre electrizante; Caída de pluma a nivel 3 y Levitar a nivel 5.']]},
 'Genasi de tierra':{type:'Humanoide',size:'Mediano o Pequeño',spd:{w:9},dv:18,traits:[['Caminar por la tierra','El terreno difícil de tierra o piedra no te frena.'],['Fusión con la piedra','Truco Protección contra armas como acción adicional (usos = competencia); Pasar sin rastro a nivel 5.']]},
 'Genasi de fuego':{type:'Humanoide',size:'Mediano o Pequeño',spd:{w:9},dv:18,traits:[['Resistencia al fuego','Resistencia al daño de fuego.'],['Alcanzar la llama','Truco Producir llama; Manos ardientes a nivel 3 y Hoja de fuego a nivel 5.']]},
 'Genasi de agua':{type:'Humanoide',size:'Mediano o Pequeño',spd:{w:9,s:9},dv:18,traits:[['Resistencia al ácido','Resistencia al daño de ácido.'],['Anfibio','Respirás aire y agua.'],['Llamar a la ola','Truco Salpicadura de ácido; Crear o destruir agua a nivel 3 y Caminar sobre el agua a nivel 5.']]},
 'Githyanki':{type:'Humanoide',size:'Mediano',spd:{w:9},traits:[['Saber astral','Tras un descanso largo ganás competencia en una habilidad y una herramienta a elección.'],['Magia githyanki','Mano de mago (invisible); Saltar a nivel 3 y Paso brumoso a nivel 5.'],['Resiliencia psíquica','Resistencia al daño psíquico.']]},
 'Githzerai':{type:'Humanoide',size:'Mediano',spd:{w:9},traits:[['Disciplina mental','Ventaja contra quedar asustado.'],['Magia githzerai','Mano de mago (invisible); Escudo a nivel 3 y Detectar pensamientos a nivel 5.'],['Resiliencia psíquica','Resistencia al daño psíquico.']]},
 'Goblin':{type:'Humanoide',size:'Pequeño',spd:{w:9},dv:18,traits:[['Ascendencia feérica','Ventaja contra hechizado.'],['Furia de los pequeños','Una vez por turno sumás tu competencia al daño contra alguien más grande. Usos = competencia.'],['Escape ágil','Destrabarse o Esconderse como acción adicional.']]},
 'Hobgoblin':{type:'Humanoide',size:'Mediano',spd:{w:9},dv:18,traits:[['Ascendencia feérica','Ventaja contra hechizado.'],['Don feérico','Ayudar como acción adicional, con un beneficio extra. Usos = competencia.'],['Fortuna de los muchos','Si fallás una tirada d20, sumás +1 por aliado visible a 9 m (máx. +3). Una vez por descanso largo.']]},
 'Kenku':{type:'Humanoide',size:'Mediano o Pequeño',spd:{w:9},skOpt:[2,['acro','enga','sigi','mano'],'Entrenamiento kenku'],traits:[['Destellos de memoria','Ventaja en una prueba de Inteligencia. Usos = competencia.'],['Mímica','Imitás sonidos y voces que escuchaste.']]},
 'Kóbold':{type:'Humanoide',size:'Pequeño',spd:{w:9},dv:18,traits:[['Rugido dracónico','Acción adicional: enemigos a 3 m te dan ventaja en ataques contra ellos. Usos = competencia.'],['Legado kóbold','Elegí: Astucia artesana (competencia en Arcanos, Investigación, Medicina, Juego de manos o Supervivencia), Desafío (ventaja contra asustado) o Hechicería dracónica (un truco de hechicero).']]},
 'Hombre lagarto':{type:'Humanoide',size:'Mediano',spd:{w:9,s:9},nat:{base:13,dex:1,name:'Armadura natural'},skOpt:[2,['anim','medi','natu','perc','sigi','surv'],'Saber de la naturaleza'],traits:[['Mordisco','Ataque natural: 1d6 + Fue perforante.'],['Mandíbulas famélicas','Acción adicional: mordés y ganás PG temporales iguales a tu competencia. Usos = competencia.'],['Contener la respiración','Hasta 15 minutos.']]},
 'Minotauro':{type:'Humanoide',size:'Mediano',spd:{w:9},traits:[['Cuernos','Ataque natural: 1d6 + Fue perforante.'],['Embestida','Si te movés 6 m en línea recta, podés empujar con los cuernos como acción adicional.'],['Golpe martilleante','Tras impactar con Atacar, podés empujar al objetivo 3 m.'],['Memoria laberíntica','Siempre sabés hacia dónde está el norte y recordás caminos.']]},
 'Sátiro':{type:'Feérico',size:'Mediano',spd:{w:10.5},sk:['perf','pers'],traits:[['Embestida','Ataque natural: 1d6 + Fue contundente.'],['Resistencia mágica','Ventaja en salvaciones contra conjuros.'],['Salto alegre','Al saltar sumás 1d8 × 30 cm.'],['Juerguista','Competencia en Interpretación, Persuasión y un instrumento.']]},
 'Elfo marino':{type:'Humanoide',size:'Mediano',spd:{w:9,s:9},dv:18,skOpt:[1,['insi','perc','surv'],'Sentidos agudos (Elfo marino)'],traits:[['Hijo del mar','Respirás aire y agua; resistencia al frío.'],['Ascendencia feérica','Ventaja contra hechizado.'],['Amigo del mar','Te comunicás de forma simple con bestias acuáticas.'],['Trance','Descanso largo en 4 horas.']]},
 'Shadar-kai':{type:'Humanoide',size:'Mediano',spd:{w:9},dv:18,skOpt:[1,['insi','perc','surv'],'Sentidos agudos (Shadar-kai)'],traits:[['Ascendencia feérica','Ventaja contra hechizado.'],['Resistencia necrótica','Resistencia al daño necrótico.'],['Bendición de la Reina Cuervo','Acción adicional: teletransporte de 9 m. Usos = competencia.'],['Trance','Descanso largo en 4 horas.']]},
 'Cambiaformas':{type:'Humanoide',size:'Mediano',spd:{w:9},dv:18,skOpt:[1,['acro','atle','inti','surv'],'Instintos bestiales'],traits:[['Transformación','Acción adicional durante 1 minuto: PG temporales = 2 × competencia y un beneficio según tu linaje (bestial, piel dura, rapidez o colmillos). Usos = competencia.']]},
 'Tabaxi':{type:'Humanoide',size:'Mediano o Pequeño',spd:{w:9,c:9},dv:18,sk:['perc','sigi'],traits:[['Garras','Golpes sin armas 1d6 cortante.'],['Agilidad felina','Duplicás tu velocidad un turno; se recarga si no te movés un turno.'],['Talento felino','Competencia en Percepción y Sigilo.']]},
 'Tortuga':{type:'Humanoide',size:'Mediano o Pequeño',spd:{w:9},nat:{base:17,dex:0,name:'Armadura natural (caparazón)'},skOpt:[1,['anim','medi','natu','perc','sigi','surv'],'Instinto de supervivencia'],traits:[['Garras','Golpes sin armas 1d6 cortante.'],['Contener la respiración','Hasta 1 hora.'],['Defensa de caparazón','Acción: te escondés en el caparazón (+4 CA, ventaja en Fue y Con).']]},
 'Tritón':{type:'Humanoide',size:'Mediano',spd:{w:9,s:9},dv:18,traits:[['Anfibio','Respirás aire y agua.'],['Control de aire y agua','Bruma a nivel 1, Ráfaga de viento a nivel 3 y Muro de agua a nivel 5.'],['Emisario del mar','Te comunicás con bestias acuáticas.'],['Guardián de las profundidades','Resistencia al frío.']]},
 'Yuan-ti':{type:'Humanoide',size:'Mediano o Pequeño',spd:{w:9},dv:18,traits:[['Resistencia mágica','Ventaja en salvaciones contra conjuros.'],['Resiliencia al veneno','Resistencia al veneno y ventaja contra envenenado.'],['Magia serpentina','Truco Rociada venenosa; Amistad con animales (serpientes) siempre y Sugestión a nivel 3.']]},
 'Liebrel':{type:'Humanoide',size:'Mediano o Pequeño',spd:{w:9},sk:['perc'],initPB:1,traits:[['Gatillo de liebre','Sumás tu competencia a la iniciativa.'],['Sentidos de liebre','Competencia en Percepción.'],['Pies afortunados','Reacción: +1d4 a una salvación de Destreza.'],['Salto de conejo','Acción adicional: saltás 1,5 m × competencia.']]},
 'Búho':{type:'Humanoide',size:'Mediano o Pequeño',spd:{w:9,f:9},dv:36,noArmor:'mh',sk:['sigi'],traits:[['Vuelo','Velocidad de vuelo igual a la de caminar; no con armadura intermedia o pesada.'],['Plumas silenciosas','Competencia en Sigilo.']]}
};
const SPECIES_ALIAS={'Bugbear':'Osgo','Shifter':'Cambiaformas','Tortle':'Tortuga','Harengon':'Liebrel','Owlin':'Búho','Changeling':'Cambiante','Fairy':'Hada','Lizardfolk':'Hombre lagarto','Satyr':'Sátiro','Sea Elf':'Elfo marino','Triton':'Tritón','Kobold':'Kóbold','Deep Gnome':'Gnomo de las profundidades','Air Genasi':'Genasi de aire','Earth Genasi':'Genasi de tierra','Fire Genasi':'Genasi de fuego','Water Genasi':'Genasi de agua'};
/* ---- Más especies oficiales (resúmenes propios). Así ninguna queda sin velocidad ni rasgos al crear la ficha ---- */
Object.assign(SPECIES_RULES,{
 'Autognomo':{type:'Constructo',size:'Pequeño',spd:{w:9},nat:{base:13,dex:1,name:'Carcasa blindada'},traits:[['Carcasa blindada','Sin armadura, tu CA es 13 + Destreza.'],['Hecho para triunfar','Sumás 1d4 a una tirada de ataque, prueba o salvación. Usos = competencia por descanso largo.'],['Máquina reparable','Los conjuros Reparar y similares te curan; los de curación también funcionan.'],['Naturaleza mecánica','Resistencia al veneno, ventaja contra envenenado y enfermedades; no necesitás comer, beber ni respirar.'],['Descanso de centinela','Hacés el descanso largo en 6 horas de inactividad, consciente de lo que pasa.'],['Diseño especializado','Competencia con dos herramientas a elección.']]},
 'Elfo astral':{type:'Humanoide',size:'Mediano',spd:{w:9},dv:18,skOpt:[1,['insi','perc','surv'],'Sentidos agudos (Elfo astral)'],traits:[['Fuego astral','Conocés un truco a elección: Luces danzantes, Luz o Llama sagrada.'],['Ascendencia feérica','Ventaja contra hechizado.'],['Paso de luz estelar','Acción adicional: teletransporte de 9 m. Usos = competencia por descanso largo.'],['Trance astral','Descanso largo en 4 horas; al terminar ganás una competencia en una habilidad y en un arma o herramienta hasta el próximo.']]},
 'Giff':{type:'Humanoide',size:'Mediano',spd:{w:9,s:9},traits:[['Chispa astral','Una vez por turno, al impactar con un arma sencilla o marcial sumás tu competencia como daño de fuerza. Usos = competencia.'],['Maestría con armas de fuego','Sin desventaja a larga distancia ni por recarga con armas de fuego.'],['Complexión de hipopótamo','Ventaja en pruebas y salvaciones de Fuerza; contás como una talla más grande para cargar.'],['Embestida de cabeza','Si te movés 6 m en línea recta e impactás, +1d6 contundente. Usos = competencia.']]},
 'Hadozee':{type:'Humanoide',size:'Mediano o Pequeño',spd:{w:9,c:9},traits:[['Pies hábiles','Acción adicional: usar un objeto.'],['Planeo','Si no estás incapacitado, al caer avanzás 1,5 m en horizontal por cada 30 cm y no recibís daño por caída.'],['Esquiva hadozee','Reacción al recibir daño: lo reducís en 1d6 + competencia. Usos = competencia.']]},
 'Plasmoide':{type:'Limo',size:'Mediano o Pequeño',spd:{w:9},dv:18,traits:[['Amorfo','Pasás por huecos de 2,5 cm sin equipo; ventaja para escapar de agarres.'],['Aguantar la respiración','Hasta 1 hora.'],['Resiliencia natural','Resistencia al ácido y al veneno; ventaja contra envenenado.'],['Moldearte','Acción: formás un seudópodo de 3 m que manipula objetos y cambiás de forma a voluntad.']]},
 'Thri-kreen':{type:'Monstruosidad',size:'Mediano o Pequeño',spd:{w:9},dv:18,nat:{base:13,dex:1,name:'Caparazón camaleónico'},traits:[['Caparazón camaleónico','Sin armadura, CA 13 + Destreza; podés cambiar de color para tener ventaja en Sigilo.'],['Brazos secundarios','Dos brazos extra para objetos ligeros (no armas ni escudos).'],['Sin sueño','No dormís; el descanso largo es en reposo ligero.'],['Telepatía thri-kreen','Hablás mentalmente con una criatura a 36 m que veas.']]},
 'Kalashtar':{type:'Humanoide',size:'Mediano',spd:{w:9},traits:[['Mente dual','Ventaja en salvaciones de Sabiduría.'],['Disciplina mental','Resistencia al daño psíquico.'],['Vínculo mental','Telepatía con una criatura a 3 m × tu nivel que entienda un idioma.'],['Apartado de los sueños','No soñás y sos inmune a la magia que necesita que duermas.']]},
 'Forjado':{type:'Constructo',size:'Mediano',spd:{w:9},skOpt:[1,ALL_SK,'Diseño especializado (Forjado)'],traits:[['Resiliencia de constructo','Ventaja contra envenenado, resistencia al veneno, inmune a enfermedades; no necesitás comer, beber ni respirar.'],['Descanso de centinela','Descanso largo en 6 horas de inactividad, consciente.'],['Protección integrada','+1 a la CA (ya está sumado). Ponerte o quitarte armadura lleva 1 hora.'],['Diseño especializado','Competencia en una habilidad y una herramienta a elección.']]},
 'Loxodonte':{type:'Humanoide',size:'Mediano',spd:{w:9},nat:{base:12,con:1,name:'Armadura natural'},traits:[['Armadura natural','Sin armadura, CA 12 + Constitución.'],['Serenidad loxodonte','Ventaja contra hechizado y asustado.'],['Olfato agudo','Ventaja en Percepción, Supervivencia e Investigación que usen el olfato.'],['Trompa','Agarra y manipula objetos livianos; podés respirar bajo el agua con ella.'],['Complexión poderosa','Contás como una talla más grande para cargar, empujar y levantar.']]},
 'Híbrido Simic':{type:'Humanoide',size:'Mediano',spd:{w:9},dv:18,lin:{name:'Mejora animal',opts:{'Planeo de manta':'Nivel 1: planeás 1,5 m por cada 30 cm de caída.','Trepador ágil':'Nivel 1: velocidad de trepar igual a la de caminar.','Adaptación acuática':'Nivel 1: respirás bajo el agua y nadás a tu velocidad.','Apéndices de agarre':'Nivel 5: dos apéndices que atacan (1d6 + Fue) y agarran.','Caparazón':'Nivel 5: +1 a la CA sin armadura pesada.','Escupir ácido':'Nivel 5: línea de ácido 2d10 (crece con el nivel), salvación de Destreza.'}},traits:[['Mejora animal','Una mejora a nivel 1 y otra a nivel 5.']]},
 'Vedalken':{type:'Humanoide',size:'Mediano',spd:{w:9},traits:[['Desapego vedalken','Ventaja en salvaciones de Inteligencia, Sabiduría y Carisma.'],['Precisión incansable','Competencia en una habilidad y una herramienta; sumás 1d4 a esas pruebas.'],['Parcialmente anfibio','Respirás bajo el agua hasta 1 hora por descanso largo.']]},
 'Leonino':{type:'Humanoide',size:'Mediano',spd:{w:10.5},dv:18,skOpt:[1,['atle','inti','perc','surv'],'Instintos de cazador (Leonino)'],traits:[['Garras','Golpes sin armas 1d4 cortante.'],['Instintos de cazador','Competencia en Atletismo, Intimidación, Percepción o Supervivencia.'],['Rugido intimidante','Acción adicional: criaturas a 3 m hacen salvación de Sabiduría o quedan asustadas hasta tu próximo turno. Una vez por descanso.']]},
 'Kender':{type:'Humanoide',size:'Pequeño',spd:{w:9},skOpt:[1,['insi','inve','mano','sigi','surv'],'Aptitud kender'],traits:[['Intrépido','Ventaja contra asustado; una vez por descanso largo convertís un fallo en éxito contra miedo.'],['Aptitud kender','Competencia en Perspicacia, Investigación, Juego de manos, Sigilo o Supervivencia.'],['Burla','Acción adicional: una criatura a 18 m tiene desventaja contra otros que no seas vos. Usos = competencia.']]},
 'Semielfo':{type:'Humanoide',size:'Mediano',spd:{w:9},dv:18,skOpt:[2,ALL_SK,'Versatilidad (Semielfo)'],traits:[['Ascendencia feérica','Ventaja contra hechizado; la magia no te duerme.'],['Versatilidad','Competencia en dos habilidades a elección.']]},
 'Semiorco':{type:'Humanoide',size:'Mediano',spd:{w:9},dv:18,sk:['inti'],traits:[['Amenazante','Competencia en Intimidación.'],['Aguante implacable','Si caés a 0 PG sin morir, quedás con 1. Una vez por descanso largo.'],['Ataques salvajes','En un crítico con arma cuerpo a cuerpo tirás un dado de daño extra.']]},
 'Dhampiro':{type:'Humanoide',size:'Mediano o Pequeño',spd:{w:10.5,c:10.5},dv:18,skOpt:[2,ALL_SK,'Legado ancestral (Dhampiro)'],traits:[['Naturaleza sin muerte','No necesitás respirar.'],['Trepar como araña','Velocidad de trepar igual a caminar; desde nivel 3, por techos y paredes con las manos libres.'],['Mordisco vampírico','Ataque natural 1d4 + Con perforante; al impactar te curás o ganás un bono a tu próxima tirada. Usos = competencia.']]},
 'Hexblood':{type:'Feérico',size:'Mediano o Pequeño',spd:{w:9},dv:18,skOpt:[2,ALL_SK,'Legado ancestral (Hexblood)'],traits:[['Prenda inquietante','Te arrancás un mechón o una uña para mandar mensajes o ver a través de ella.'],['Magia maldita','Disfrazarse y Maleficio una vez por descanso largo cada uno (o con espacios).']]},
 'Reencarnado':{type:'Humanoide',size:'Mediano o Pequeño',spd:{w:9},dv:18,skOpt:[2,ALL_SK,'Legado ancestral (Reencarnado)'],traits:[['Naturaleza sin muerte','Ventaja en salvaciones de muerte y contra enfermedades y veneno; resistencia al veneno; no necesitás comer, beber ni respirar.'],['Conocimiento de otra vida','Sumás 1d6 a una prueba de habilidad. Usos = competencia.']]},
 'Verdan':{type:'Humanoide',size:'Pequeño o Mediano',spd:{w:9},sk:['pers'],traits:[['Sangre negra curativa','Al gastar dados de golpe, volvés a tirar los 1 y 2.'],['Telepatía limitada','Hablás mentalmente con criaturas a 9 m que entiendan un idioma.'],['Persuasivo','Competencia en Persuasión.'],['Perspicacia telepática','Ventaja en salvaciones de Sabiduría y Carisma.']]},
 'Locathah':{type:'Humanoide',size:'Mediano',spd:{w:9,s:9},nat:{base:12,dex:1,name:'Armadura natural'},sk:['atle','perc'],traits:[['Armadura natural','Sin armadura, CA 12 + Destreza.'],['Atento y atlético','Competencia en Atletismo y Percepción.'],['Voluntad de leviatán','Ventaja contra hechizado, asustado, paralizado, envenenado, aturdido y sueño mágico.'],['Anfibio limitado','Respirás aire y agua, pero necesitás sumergirte cada 4 horas.']]},
 'Grung':{type:'Humanoide',size:'Pequeño',spd:{w:7.5,c:7.5},sk:['perc'],traits:[['Alerta arbórea','Competencia en Percepción.'],['Anfibio','Respirás aire y agua.'],['Inmunidad al veneno','Inmune al daño de veneno y a envenenado.'],['Piel venenosa','Quien te toca o te agarra hace salvación de Constitución o queda envenenado.'],['Salto','Saltás 7,5 m de largo y 4,5 m de alto con impulso.'],['Dependencia del agua','Sin sumergirte 1 hora al día, ganás agotamiento.']]},
 'Aetherborn':{type:'Humanoide',size:'Mediano',spd:{w:9},dv:18,sk:['inti'],traits:[['Nacido del éter','Resistencia al daño necrótico.'],['Amenazante','Competencia en Intimidación.'],['Drenar vida','Al impactar, +1d6 necrótico y PG temporales. Una vez por descanso.']]},
 'Aven':{type:'Humanoide',size:'Mediano',spd:{w:7.5,f:9},noArmor:'mh',skOpt:[1,['perc','hist'],'Linaje aven'],traits:[['Vuelo','Velocidad de vuelo 9 m; no con armadura intermedia o pesada.'],['Linaje','Cabeza de halcón (Percepción, sin desventaja a larga distancia) o de ibis (Historia y conocimiento).']]},
 'Khenra':{type:'Humanoide',size:'Mediano',spd:{w:10.5},traits:[['Entrenamiento khenra','Competencia con khopesh, lanza y jabalina.'],['Gemelos khenra','Si tu gemelo vive, no podés quedar asustado; si murió, ganás bonos en combate.']]},
 'Kor':{type:'Humanoide',size:'Mediano',spd:{w:9,c:9},sk:['atle','acro'],traits:[['Escalada kor','Competencia en Atletismo y Acrobacias; velocidad de trepar.'],['Afortunado','Volvés a tirar los 1 naturales en ataques, pruebas y salvaciones.']]},
 'Tritón de Ixalan':{type:'Humanoide',size:'Mediano',spd:{w:9,s:9},traits:[['Anfibio','Respirás aire y agua.'],['Linaje','Según tu linaje: magia de agua, de viento o de conocimiento.']]},
 'Naga':{type:'Humanoide',size:'Mediano',spd:{w:9},traits:[['Ráfaga de velocidad','Acción adicional en terreno normal: +1,5 m de velocidad.'],['Constreñir','Agarrás a una criatura Mediana o menor y la retenés.'],['Armas naturales','Mordisco 1d4 + Fue perforante con veneno.'],['Inmunidad al veneno','Inmune al daño de veneno y a envenenado.']]},
 'Sirena':{type:'Humanoide',size:'Mediano',spd:{w:7.5,s:9,f:9},noArmor:'mh',traits:[['Canto de sirena','Conocés Amistad; Hechizar persona una vez por descanso largo.'],['Anfibio','Respirás aire y agua.'],['Vuelo','No con armadura intermedia o pesada.']]},
 'Vampiro de Ixalan':{type:'Humanoide',size:'Mediano',spd:{w:9},dv:18,traits:[['Resistencia vampírica','Resistencia al daño necrótico.'],['Sed de sangre','Al morder a una criatura agarrada, la drenás y te curás.']]}
});
/* Nombres en otros idiomas o variantes que apuntan a la misma especie */
Object.assign(SPECIES_ALIAS,{'Genasí de aire':'Genasi de aire','Genasí de tierra':'Genasi de tierra','Genasí de fuego':'Genasi de fuego','Genasí de agua':'Genasi de agua','Cambiapieles':'Cambiaformas','Búhoide':'Búho','Harengon':'Liebrel','Autognome':'Autognomo','Astral Elf':'Elfo astral','Plasmoid':'Plasmoide','Warforged':'Forjado','Loxodon':'Loxodonte','Simic Hybrid':'Híbrido Simic','Leonin':'Leonino','Half-Elf':'Semielfo','Half-Orc':'Semiorco','Dhampir':'Dhampiro','Reborn':'Reencarnado'});
/* Libro de cada especie, para agruparlas en la selección */
const SPECIES_BOOK=[
 ['Manual del jugador 2024',['Aasimar','Dracónido','Enano','Elfo','Gnomo','Goliat','Mediano','Humano','Orco','Tiefling']],
 ['Monstruos del Multiverso',['Aarakocra','Osgo','Centauro','Cambiante','Gnomo de las profundidades','Duergar','Eladrin','Hada','Firbolg','Genasi de aire','Genasi de tierra','Genasi de fuego','Genasi de agua','Githyanki','Githzerai','Goblin','Liebrel','Hobgoblin','Kenku','Kóbold','Hombre lagarto','Minotauro','Sátiro','Elfo marino','Shadar-kai','Cambiaformas','Tabaxi','Tortuga','Tritón','Yuan-ti']],
 ['Eberron',['Kalashtar','Forjado']],
 ['Ravnica',['Loxodonte','Híbrido Simic','Vedalken']],
 ['Theros',['Leonino']],
 ['Strixhaven',['Búho']],
 ['Spelljammer',['Autognomo','Elfo astral','Giff','Hadozee','Plasmoide','Thri-kreen']],
 ['Dragonlance',['Kender']],
 ['Ravenloft (linajes)',['Dhampiro','Hexblood','Reencarnado']],
 ['Otros libros oficiales',['Verdan','Locathah','Grung']],
 ['Manual del jugador 2014',['Semielfo','Semiorco']],
 ['Plane Shift (suplementos gratuitos)',['Aetherborn','Aven','Khenra','Kor','Tritón de Ixalan','Naga','Sirena','Vampiro de Ixalan']]
];
function speciesRule(name){ if(!name) return null; const n=SPECIES_ALIAS[name]||name; let r=null; if(SPECIES_RULES[n]) r=Object.assign({name:n},SPECIES_RULES[n]); else { const k=Object.keys(SPECIES_RULES).find(x=>norm(x)===norm(n)); if(k) r=Object.assign({name:k},SPECIES_RULES[k]); }
 if(!r&&typeof hbSpeciesRule==='function') r=hbSpeciesRule(name);
 return r&&typeof hbAddLineages==='function'?hbAddLineages(r):r; }
function speciesTraits(name){ const r=speciesRule(name); if(r&&r.traits) return r.traits; const s=SPECIES.find(x=>x.name===(r?r.name:name)||norm(x.name)===norm(name)); if(s) return s.traits||[]; const imp=(typeof allSpecies==='function'?allSpecies():[]).find(x=>norm(x.name)===norm(name)); return imp&&imp.traits?imp.traits:[]; }
function speciesNames(){ const inBook=new Set(SPECIES_BOOK.flatMap(b=>b[1])), canon=n=>SPECIES_ALIAS[n]||n;
 const extra=(typeof allSpecies==='function'?allSpecies():[]).map(s=>canon(s.name)).filter(n=>!inBook.has(n)&&!Object.keys(SPECIES_RULES).some(k=>norm(k)===norm(n)));
 const other=[...new Set(extra)].sort((a,b)=>a.localeCompare(b));
 return {groups:SPECIES_BOOK.map(([b,l])=>[b,l.filter(n=>SPECIES_RULES[n])]),other,main:SPECIES_BOOK[0][1],exp:SPECIES_BOOK.slice(1).flatMap(b=>b[1]),all:[...inBook,...other]}; }
/* Opciones del selector de especie: por libro, lo de tus manuales y "Otra" para homebrew */
function speciesOptions(cur,first){ const sn=speciesNames(), o=(v,t)=>`<option value="${esc(v)}" ${v===(cur||'')?'selected':''}>${esc(t||v)}</option>`;
 const known=!cur||sn.all.includes(cur);
 return o('',first||'Elegí una especie')+sn.groups.map(([b,l])=>`<optgroup label="${esc(b)}">${l.map(n=>o(n)).join('')}</optgroup>`).join('')
  +(sn.other.length?`<optgroup label="Tus manuales">${sn.other.map(n=>o(n)).join('')}</optgroup>`:'')
  +`<optgroup label="Homebrew">${(typeof hbList==='function'?hbList('species'):[]).filter(d=>!sn.all.includes(d.name)).map(d=>o(d.name,d.name+' (homebrew)')).join('')}${known||(typeof hbList==='function'&&hbList('species').some(d=>d.name===cur))?'':o(cur,cur+' (homebrew)')}<option value="__otra">Crear especie homebrew…</option></optgroup>`; }
/* Pide el nombre de una especie o clase que no está en la lista */
function askOther(title,label,cb){ const md=modal({title,body:`${fld(label,'n','')}<p class="muted" style="margin:0;font-size:.86rem">No tengo sus reglas: la velocidad, los rasgos y lo demás lo completás a mano en la ficha.</p>`,foot:`<button class="btn" data-c>Cancelar</button><button class="btn pri" data-s>Listo</button>`});
 const ok=()=>{ const n=vals(md.el).n.trim(); if(!n){ $('[name=n]',md.el).focus(); return; } md.close(); cb(n); };
 $('[data-c]',md.el).onclick=()=>{ md.close(); cb(null); }; $('[data-s]',md.el).onclick=ok; $('[name=n]',md.el).addEventListener('keydown',e=>{ if(e.key==='Enter') ok(); }); setTimeout(()=>$('[name=n]',md.el)?.focus(),50); }

/* ---- Sugerencias al crear ---- */
function suggestAbilities(cls){ const order=(CLASS_RULES[cls]||{}).order||['str','dex','con','int','wis','cha']; const arr=[15,14,13,12,10,8], o={}; order.forEach((k,i)=>o[k]=arr[i]); return o; }
function suggestBgAsi(cls,bg,c){ const b=bg==='Personalizado'?{ab:(c&&c.cbAb)||[]}:BACKGROUNDS[bg]; if(b&&b.ab.length<2) return {}; if(!b) return {}; const order=(CLASS_RULES[cls]||{}).order||AB_KEYS; const pick=b.ab.slice().sort((x,y)=>order.indexOf(x)-order.indexOf(y)); return {[pick[0]]:2,[pick[1]]:1}; }

/* ===== Cálculo completo de la ficha ===== */
function charRules(c){
 const L=clamp(Number(c.level)||1,1,20), pb=profBonus(L), cl=classByName(c.cls), cr=CLASS_RULES[c.cls]||(typeof hbClassRule==='function'&&hbClassRule(c.cls))||{};
 const sp=speciesRule(c.species), bg=c.bg==='Personalizado'?{name:'Personalizado',custom:1,ab:(c.cbAb||[]).slice(0,3),feat:c.feat||'',sk:(c.cbSk||[]).slice(0,2),tool:c.cbTool||'A elección'}:bgWith(BACKGROUNDS[c.bg],c);
 const R={L,pb,cl,cr,sp,bg,notes:[]};
 /* características */
 const base=c.base||{}, bgA=c.bgAsi||{}, imp=c.asi||{};
 R.ab={}; for(const k of AB_KEYS){ const b=Number(base[k])||10, t=Number(bgA[k])||0, m=Number(imp[k])||0; R.ab[k]={base:b,bg:t,imp:m,total:b+t+m,mod:mod(b+t+m)}; }
 const M=k=>R.ab[k].mod;
 /* salvaciones */
 const saveProf=new Set((cl?cl.saves:'').split(',').map(s=>AB_BY_NAME[s.trim()]).filter(Boolean));
 R.saves={}; for(const k of AB_KEYS){ const p=saveProf.has(k); R.saves[k]={prof:p,val:M(k)+(p?pb:0)}; }
 /* elecciones de clase */
 R.choice=cr.choice&&L>=cr.choice.lvl?cr.choice:null; const opt=R.choice&&!R.choice.free?c.clsOpt:null;
 R.styleOn=cr.style&&L>=cr.style; R.style=R.styleOn?c.style:'';
 /* dotes */
 R.feats=[]; if(bg&&bg.custom){ if(c.feat) R.feats.push({name:c.feat,from:'Trasfondo personalizado'}); } else if(c.feat&&(!bg||c.feat!==bg.feat)) R.feats.push({name:c.feat,from:bg&&bg.feat?'Dote de origen elegida (en lugar de '+bg.feat+')':bg?'Trasfondo ('+bg.name+')':'Dote de origen'}); else if(bg&&bg.feat) R.feats.push({name:bg.feat,from:'Trasfondo ('+bg.name+')'}); if(sp&&sp.feat2&&c.feat2) R.feats.push({name:c.feat2,from:'Versátil (Humano)'}); for(const lv of asiLevels(cl)) if(lv<=L&&c.gfeats&&c.gfeats[lv]) R.feats.push({name:c.gfeats[lv],from:lv===19?'Don épico (nivel 19)':'Nivel '+lv});
 const hasFeat=n=>R.feats.some(f=>f.name.startsWith(n));
 /* entrenamiento */
 let wpn=cr.wpn||'simple', arm=cr.arm||''; if(opt==='Protector'){ wpn=wpn==='simple'?'simple+m':wpn; arm+='h'; } if(opt==='Guardián'){ wpn=wpn==='simple'?'simple+m':wpn; arm+='m'; }
 R.wpnTrain=wpn; R.armTrain=arm;
 R.wpnText={all:'Armas sencillas y marciales',simple:'Armas sencillas','simple+m':'Armas sencillas y marciales',monk:'Armas sencillas y marciales con la propiedad Ligera',rogue:'Armas sencillas y marciales con Sutil o Ligera'}[wpn];
 R.armText=[arm.includes('l')&&'ligera',arm.includes('m')&&'intermedia',arm.includes('h')&&'pesada'].filter(Boolean).join(', ')+(arm.includes('s')?(arm.replace('s','')?' y escudos':'escudos'):'')||'Ninguna';
 /* habilidades: fuentes */
 R.sk={}; const addSk=(k,from)=>{ if(!k) return; (R.sk[k]=R.sk[k]||[]).push(from); };
 if(bg) for(const k of bg.sk) addSk(k,'Trasfondo ('+bg.name+')');
 for(const k of (c.clsSk||[])) addSk(k,'Clase ('+c.cls+')');
 if(sp&&sp.sk) for(const k of sp.sk) addSk(k,'Especie ('+sp.name+')');
 if(sp&&sp.skOpt) for(const k of (c.spSk||[])) addSk(k,sp.skOpt[2]);
 if(hasFeat('Habilidoso')) for(const k of (c.featSk||[])) addSk(k,'Dote Habilidoso');
 for(const k of (c.xSk||[])) addSk(k,'Otra fuente');
 R.exp=new Set((c.exp||[]).filter(k=>R.sk[k]));
 R.expMax=cr.exp?cr.exp(L):0;
 const wisBonus=Math.max(1,M('wis'));
 R.skills={}; for(const [k,n,a] of SKILLS){ let v=M(a), parts=[`${AB_SHORT[a]} ${sgn(M(a))}`];
  if(R.sk[k]){ const e=R.exp.has(k); v+=pb*(e?2:1); parts.push(e?`Pericia +${pb*2}`:`Competencia +${pb}`); }
  if(opt==='Mago'&&(k==='arca'||k==='natu')){ v+=wisBonus; parts.push(`Orden primigenia (Mago) +${wisBonus}`); }
  if(opt==='Taumaturgo'&&(k==='arca'||k==='reli')){ v+=wisBonus; parts.push(`Orden divina (Taumaturgo) +${wisBonus}`); }
  R.skills[k]={val:v,parts,prof:!!R.sk[k],exp:R.exp.has(k)}; }
 R.pp=10+R.skills.perc.val;
 /* PG */
 const hd=cl?cl.hd:8, con=M('con'), hpParts=[];
 let max=hd; hpParts.push(`${hd} dado de golpe del ${c.cls||'personaje'} (nivel 1, máximo)`);
 if(L>1){ const avg=hd/2+1; max+=avg*(L-1); hpParts.push(`+${avg*(L-1)} por los niveles 2–${L} (${avg} por nivel, promedio del d${hd})`); }
 max+=con*L; hpParts.push(`${sgn(con*L)} Constitución (${sgn(con)} × ${L} nivel${L>1?'es':''})`);
 if(sp&&sp.hpLvl){ max+=L; hpParts.push(`+${L} Dureza enana (+1 por nivel)`); }
 if(hasFeat('Duro')){ max+=2*L; hpParts.push(`+${2*L} dote Duro (+2 por nivel)`); }
 if(c.hpAdj){ max+=Number(c.hpAdj); hpParts.push(`${sgn(Number(c.hpAdj))} ajuste manual`); }
 R.maxAuto=Math.max(1,max); R.hpParts=hpParts; R.max=c.maxO?Number(c.maxO):R.maxAuto;
 /* CA */
 const ar=ARMOR[c.armor], dex=M('dex'), acOpts=[];
 if(ar){ const d=Math.min(dex,ar.max); acOpts.push({v:ar.ac+(ar.max?d:0),parts:[`${ar.name} ${ar.ac}`,...(ar.max?[`Destreza ${sgn(d)}${ar.max<99&&dex>ar.max?' (máx. +2)':''}`]:[])]}); }
 else {
  acOpts.push({v:10+dex,parts:['Sin armadura 10',`Destreza ${sgn(dex)}`]});
  if(cr.unarm){ const u=cr.unarm; acOpts.push({v:10+dex+M(u),parts:['Defensa sin armadura 10',`Destreza ${sgn(dex)}`,`${AB_NAME[u]} ${sgn(M(u))}`],noShield:cr.monk}); }
  if(sp&&sp.nat) acOpts.push({v:sp.nat.base+(sp.nat.dex?dex:0)+(sp.nat.con?M('con'):0),parts:[`${sp.nat.name} ${sp.nat.base}`,...(sp.nat.dex?[`Destreza ${sgn(dex)}`]:[]),...(sp.nat.con?[`Constitución ${sgn(M('con'))}`]:[])]});
 }
 const best=acOpts.reduce((a,b)=>b.v>a.v?b:a,acOpts[0]);
 let acNo=best.v; const acParts=best.parts.slice();
 if(ar&&R.style==='Defensa'){ acNo+=1; acParts.push('Estilo Defensa +1'); }
 if(sp&&sp.name==='Forjado'){ acNo+=1; acParts.push('Protección integrada +1'); }
 if(c.acAdj){ acNo+=Number(c.acAdj); acParts.push(`Otros ${sgn(Number(c.acAdj))}`); }
 const shieldOk=!best.noShield; R.acNo=acNo; R.acShield=shieldOk?acNo+2:null; R.acParts=acParts;
 R.ac=c.acO?Number(c.acO):(c.shieldOn&&shieldOk?acNo+2:acNo);
 if(ar&&!arm.includes(ar.t)) R.notes.push(`No tenés entrenamiento con armadura ${ARMOR_T[ar.t]}: desventaja en pruebas y ataques de Fue y Des, y no podés lanzar conjuros.`);
 if(ar&&ar.str&&R.ab.str.total<ar.str) R.notes.push(`${ar.name} pide Fuerza ${ar.str}: tu velocidad baja 3 m.`);
 if(ar&&sp&&sp.noArmor&&sp.noArmor.includes(ar.t)) R.notes.push(`Con armadura ${ARMOR_T[ar.t]} no podés volar.`);
 if(c.shieldOn&&!arm.includes('s')) R.notes.push('No tenés entrenamiento con escudos.');
 /* velocidad */
 const spd=Object.assign({w:9},sp?sp.spd:{}); if(c.lineage==='Elfo de los bosques') spd.w=10.5;
 if(ar&&ar.str&&R.ab.str.total<ar.str) spd.w-=3;
 if(cr.monk&&L>=2&&!ar){ const b=L>=18?9:L>=14?7.5:L>=10?6:L>=6?4.5:3; spd.w+=b; R.notes.push(`Movimiento sin armadura (Monje): +${mtr(b)} incluido.`); }
 R.spdAuto={w:spd.w,s:spd.s||0,f:spd.f||0,c:spd.c||0}; R.spd={w:c.spdW||spd.w,s:c.spdS||spd.s||0,f:c.spdF||spd.f||0,c:c.spdC||spd.c||0};
 R.size=c.size||(sp?sp.size:''); R.type=c.ctype||(sp?sp.type:'');
 R.dv=c.lineage==='Drow'?36:(sp&&sp.dv)||0;
 /* iniciativa */
 R.init=dex; R.initParts=[`Destreza ${sgn(dex)}`];
 if(hasFeat('Alerta')){ R.init+=pb; R.initParts.push(`Alerta +${pb}`); }
 if(sp&&sp.initPB){ R.init+=pb; R.initParts.push(`Gatillo de liebre +${pb}`); }
 /* conjuros */
 R.castAb=cl&&cl.ability?AB_BY_NAME[cl.ability]:null;
 if(!R.castAb&&R.style==='Guerrero bendecido') R.castAb='cha'; if(!R.castAb&&R.style==='Guerrero druídico') R.castAb='wis';
 if(R.castAb){ R.spAtk=pb+M(R.castAb); R.spDC=8+pb+M(R.castAb); }
 R.slots=[]; R.pact=null;
 if(cr.cast==='full') R.slots=byLvl(FULL_SLOTS,L); else if(cr.cast==='half') R.slots=byLvl(HALF_SLOTS,L); else if(cr.cast==='pact'){ const [n,lv]=byLvl(PACT,L); R.pact={n,lv}; }
 R.maxSpellLvl=R.pact?R.pact.lv:R.slots.length;
 R.cantripMax=(cr.cantrips?cr.cantrips(L):0)+((opt==='Mago'||opt==='Taumaturgo')?1:0)+(R.style==='Guerrero bendecido'||R.style==='Guerrero druídico'?2:0);
 R.prepMax=(typeof cr.prep==='function'?cr.prep(L,R):cr.prep?byLvl(cr.prep,L):0);
 R.spellList=SPELL_LETTER[c.cls]||null;
 /* ataques extra de clase */
 R.martial=cr.monk?(L>=17?'1d12':L>=11?'1d10':L>=5?'1d8':'1d6'):null;
 R.sneak=c.cls==='Pícaro'?Math.ceil(L/2):0;
 R.rage=c.cls==='Bárbaro'?(L>=16?4:L>=9?3:2):0;
 R.extraAttack=(['Guerrero','Paladín','Explorador','Bárbaro','Monje'].includes(c.cls)&&L>=5)?(c.cls==='Guerrero'?(L>=20?4:L>=11?3:2):2):1;
 return R;
}
function weaponProf(R,w){ const t=R.wpnTrain; if(t==='all'||t==='simple+m') return true; if(w.cat==='s') return true; if(t==='monk') return w.props.includes('l'); if(t==='rogue') return w.props.includes('f')||w.props.includes('l'); return false; }
function shillelaghDie(L){ return L>=17?'2d6':L>=11?'1d12':L>=5?'1d10':'1d8'; }
function dmgStr(die,m){ return m?`${die} ${m>0?'+':'−'} ${Math.abs(m)}`:die; }
function rollExpr(die,m){ return String(die).replace(/\s/g,'')+(m?(m>0?'+':'')+m:''); }
/* Desglose de cada arma: líneas tipo "Ataque básico (basado en FUE): +3 a impactar | 1d6 + 1 daño contundente" */
function weaponLines(c,R,entry){
 const w=WEAPONS[entry.w]; if(!w) return null;
 const prof=weaponProf(R,w), mb=Number(entry.mb)||0, M=k=>R.ab[k].mod, lines=[], notes=[];
 const ranged=w.kind==='d', fin=w.props.includes('f');
 let ab=ranged?'dex':'str'; let why='';
 if(fin&&M('dex')>M('str')){ ab='dex'; why=' (sutil)'; }
 const monkW=R.martial&&!ranged&&(w.cat==='s'||w.props.includes('l'));
 if(monkW&&M('dex')>M(ab)){ ab='dex'; why=' (artes marciales)'; }
 let die=w.dmg; if(monkW&&dieAvg(R.martial)>dieAvg(die)){ die=R.martial; notes.push(`Usás el dado de artes marciales (${R.martial}).`); }
 const atk=M(ab)+(prof?R.pb:0)+mb+(ranged&&R.style==='Arquería'?2:0);
 const one=M(ab)+mb, duel=(!ranged&&!w.props.includes('2')&&R.style==='Duelo')?2:0;
 const parts=[`${AB_SHORT[ab]} ${sgn(M(ab))}`]; if(prof) parts.push(`competencia +${R.pb}`); else notes.push('Sin competencia con esta arma: no sumás tu bonificador de competencia.'); if(mb) parts.push(`mágica ${sgn(mb)}`); if(ranged&&R.style==='Arquería') parts.push('Arquería +2');
 const dmg=[{die,m:one+duel,label:w.vers?'una mano':w.props.includes('2')?'dos manos':''}]; if(w.vers) dmg.push({die:w.vers,m:one,label:'dos manos'});
 lines.push({title:`Ataque básico (basado en ${AB_SHORT[ab]}${why})`,atk,parts,dmg,type:w.type});
 if(w.props.includes('t')&&!ranged){ const td=R.style==='Armas arrojadizas'?2:0; lines.push({title:`Lanzada (${w.range}, basado en ${AB_SHORT[ab]})`,atk,parts,dmg:[{die:w.dmg,m:one+td,label:''}],type:w.type}); }
 const shil=(c.cantrips||[]).some(n=>/shillelagh|garrote m[aá]gico/i.test(n));
 if(shil&&(w.id==='garrote'||w.id==='baston')){ const sa=R.castAb||'wis', sm=M(sa); lines.push({title:`Bajo el efecto de Garrote mágico / Shillelagh (basado en ${AB_SHORT[sa]})`,atk:sm+R.pb+mb,parts:[`${AB_SHORT[sa]} ${sgn(sm)}`,`competencia +${R.pb}`,...(mb?[`mágica ${sgn(mb)}`]:[])],dmg:[{die:shillelaghDie(R.L),m:sm+mb,label:''}],type:'de fuerza (o contundente)'}); }
 if(R.rage&&!ranged&&ab==='str') notes.push(`En furia: +${R.rage} al daño con este ataque.`);
 if(R.sneak&&(fin||ranged)) notes.push(`Ataque furtivo: +${R.sneak}d6 una vez por turno si tenés ventaja o un aliado al lado del objetivo.`);
 if(w.props.includes('l')) notes.push(R.style==='Combate con dos armas'?'Ataque extra con otra arma ligera (acción adicional) sumando el modificador al daño.':'Podés atacar con otra arma ligera en la otra mano como acción adicional, sin sumar el modificador al daño.');
 if(R.extraAttack>1) notes.push(`Ataque extra: ${R.extraAttack} ataques por acción de Atacar.`);
 if(R.cr.mastery&&w.mastery) notes.push(`Maestría — ${w.mastery}: ${MASTERY[w.mastery]}`);
 const props=[...w.props].map(p=>p==='v'?`Versátil (${w.vers})`:p==='t'||p==='a'?`${PROP_NAME[p]} (${w.range})`:PROP_NAME[p]).join(', ');
 return {w,name:entry.n||w.name,prof,lines,notes,props};
}
function dieAvg(d){ const m=String(d).match(/(\d*)d(\d+)/); if(!m) return Number(d)||0; return (Number(m[1])||1)*(Number(m[2])+1)/2; }
