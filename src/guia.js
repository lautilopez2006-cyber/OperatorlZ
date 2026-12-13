/* ===== Guía para jugadores: explica especies y clases al crear y al jugar =====
   GUIA.sp y GUIA.cl tienen guías detalladas (las del grupo de Lau). Para el resto se arma una guía corta con los datos de la app.
   La guía aparece: 1) al crear el personaje, debajo de especie y clase; 2) en Editar, con el botón "Guía" junto a cada campo;
   3) en Jugar y Hoja, con el botón "Cómo se juega". */
const GUIA={
 sp:{
  'Aasimar':{en:'Aasimar',
   uno:'Una persona común con una chispa del cielo adentro: la tocó un poder celestial y eso se nota.',
   juego:'Sirve para cualquier clase. Cura una vez por día con las manos, aguanta el daño necrótico y radiante, y desde el nivel 3 se transforma un minuto para pegar más fuerte.',
   tiene:[
    ['Resistencia celestial','Recibís la mitad del daño necrótico y del radiante. La app no lo descuenta sola: cuando te peguen con esos tipos de daño, restá la mitad.'],
    ['Visión en la oscuridad · 18 m','En la oscuridad ves como si hubiera poca luz, en blanco y negro, hasta 18 m.'],
    ['Manos curativas','Una vez por descanso largo, como acción, tocás a alguien y lo curás: tirás tantos d4 como tu bono de competencia (a nivel 1 son 2d4). Tiralo desde los dados.'],
    ['Portador de luz','Sabés el truco Luz. Ya está en tus trucos con la marca «siempre preparado» y no ocupa lugar.'],
    ['Revelación celestial · desde nivel 3','Acción adicional, dura 1 minuto, una vez por descanso largo. Cada vez elegís una forma: Alas celestiales (volás a tu velocidad), Resplandor interior (al final de cada turno tuyo, las criaturas a 3 m reciben daño radiante igual a tu competencia) o Manto necrótico (las criaturas a 3 m hacen una salvación de Carisma o quedan asustadas). Con cualquiera de las tres, una vez por turno sumás a un ataque o conjuro daño extra igual a tu competencia.']],
   elegir:[['Al crear','El tamaño: Mediano o Pequeño (Editar → Personaje → Tamaño).'],['Nivel 3','Nada fijo: la forma de la Revelación la elegís cada vez que la usás.']],
   ojo:['Manos curativas y Revelación celestial vuelven con un descanso largo. Si las usaste, anotalo en «Notas de rasgos» para no olvidarte.','Queda muy bien con Clérigo y Paladín, pero funciona con todas las clases.']},
  'Enano':{en:'Dwarf',
   uno:'Robusto, terco y duro de matar. Se crio entre la piedra y las forjas.',
   juego:'Tiene más vida que cualquier otra especie y casi no lo afecta el veneno. Es la especie más fácil para empezar porque casi todo funciona solo.',
   tiene:[
    ['Dureza enana','+1 PG máximo por cada nivel. La app ya lo suma: lo ves en «De dónde salen los PG».'],
    ['Resistencia enana','Recibís la mitad del daño de veneno y tenés ventaja en las salvaciones para no quedar envenenado (tirás dos d20 y te quedás con el más alto).'],
    ['Visión en la oscuridad · 36 m','La mejor visión en la oscuridad: el doble que la mayoría.'],
    ['Conocimiento de la piedra','Acción adicional: durante 10 minutos sentís por la vibración a las criaturas que estén a 18 m, si vos estás sobre piedra o la tocás. Lo usás tantas veces como tu bono de competencia por descanso largo.']],
   elegir:[['Al crear','Nada: todo se aplica solo.']],
   ojo:['Le sienta bien a las clases que van adelante: Paladín, Clérigo, Monje o un Druida guardián.']},
  'Hombre lagarto':{en:'Lizardfolk',
   uno:'Reptil práctico y frío, que ve el mundo en términos de comida, peligro y supervivencia.',
   juego:'Tiene una CA alta sin armadura, nada, muerde, y al morder recupera un poco de aguante. Rinde mucho en clases que no usan armadura pesada.',
   tiene:[
    ['Armadura natural','Sin armadura, tu CA es 13 + Destreza. Podés usar escudo. La app elige sola la CA más alta entre tu piel y la armadura que tengas.'],
    ['Mordisco','Ataque natural cuerpo a cuerpo: para pegar sumás Fuerza + competencia y hacés 1d6 + Fuerza de daño perforante. Aparece en «Ataques» en la vista Jugar.'],
    ['Mandíbulas famélicas','Acción adicional: hacés un ataque de Mordisco; si pega, ganás PG temporales iguales a tu bono de competencia. Usos: tu bono de competencia por descanso largo.'],
    ['Contener la respiración','Aguantás hasta 15 minutos bajo el agua.'],
    ['Nadar · 9 m','Nadás tan rápido como caminás.'],
    ['Saber de la naturaleza','Competencia en 2 de estas habilidades: Trato con animales, Medicina, Naturaleza, Percepción, Sigilo o Supervivencia.']],
   elegir:[['Al crear','Las 2 habilidades de «Saber de la naturaleza» (Editar → Habilidades, en el recuadro dorado que dice cuántas faltan).']],
   ojo:['Si una armadura te da menos que 13 + Destreza, no te la pongas: ya estás mejor protegido sin ella.','Los PG temporales no se acumulan: si ya tenés, te quedás con el número más alto.']},
  'Forjado':{en:'Warforged',
   uno:'Un constructo con vida, fabricado para la guerra, que ahora busca su lugar en un mundo en paz.',
   juego:'Muy resistente: +1 a la CA, no come, no respira, no se enferma y casi no lo afecta el veneno.',
   tiene:[
    ['Protección integrada','+1 a la CA siempre. La app ya lo suma (lo ves en el detalle de la CA). Ponerte o sacarte una armadura te lleva 1 hora, porque se integra a tu cuerpo.'],
    ['Resiliencia de constructo','Ventaja contra quedar envenenado, mitad de daño de veneno e inmunidad a las enfermedades. No necesitás comer, beber, respirar ni dormir, y la magia no te puede dormir.'],
    ['Descanso de centinela','El descanso largo lo hacés en 6 horas quieto pero consciente: ves y escuchás lo que pasa alrededor.'],
    ['Diseño especializado','Competencia en una habilidad y en una herramienta, las que quieras.']],
   elegir:[['Al crear','1 habilidad (Editar → Habilidades, recuadro dorado).'],['Al crear','1 herramienta: anotala en Editar → «Notas de rasgos».']],
   ojo:['Como descansás 6 horas despierto, podés hacer guardia mientras el grupo duerme.','Tu tipo de criatura es Constructo, no Humanoide: algunos conjuros que dicen «humanoide» (como Hechizar persona) no te afectan.']},
  'Sirena':{en:'Siren',
   uno:'Criatura del mar y del aire, de voz encantadora.',
   juego:'Vuela desde el nivel 1, respira bajo el agua y tiene un poco de magia para caer bien. Es una especie muy móvil.',
   tiene:[
    ['Vuelo · 9 m','Volás 9 m por turno, más de lo que caminás (7,5 m). No podés volar con armadura intermedia ni pesada; si te ponés una, la app te avisa.'],
    ['Nadar · 9 m y anfibia','Nadás rápido y respirás tanto aire como agua.'],
    ['Canto de sirena','Sabés el truco Amistad (te ayuda a caerle bien a alguien un rato, pero después se da cuenta de que usaste magia). Además, una vez por descanso largo lanzás Hechizar persona sin gastar espacio de conjuro.']],
   elegir:[['Al crear','Nada.']],
   ojo:['Volar es muy fuerte: hablá con tu DM sobre techos bajos, viento o cuevas.','Si quedás derribada o inconsciente mientras volás, caés.','Caminás un poco más lento que el resto: en combate, conviene volar.']},
  'Reencarnado':{en:'Reborn',
   uno:'Alguien que murió y volvió, con recuerdos sueltos de una vida que ya no es la suya.',
   juego:'Es muy difícil de matar y tiene un pequeño empujón en las pruebas gracias a lo que recuerda de su otra vida.',
   tiene:[
    ['Naturaleza sin muerte','Ventaja en las salvaciones de muerte (cuando estás a 0 PG) y contra enfermedades y veneno; mitad de daño de veneno. No necesitás comer, beber, respirar ni dormir, y la magia no te puede dormir. El descanso largo lo hacés en 4 horas quieto pero consciente.'],
    ['Conocimiento de otra vida','Cuando hacés una prueba de habilidad, podés sumarle 1d6. Lo usás tantas veces como tu bono de competencia por descanso largo.'],
    ['Visión en la oscuridad · 18 m','Ves en la oscuridad como si hubiera poca luz, hasta 18 m.'],
    ['Legado ancestral','Competencia en 2 habilidades, las que quieras.']],
   elegir:[['Al crear','Las 2 habilidades de «Legado ancestral» (Editar → Habilidades, recuadro dorado).'],['Al crear','El tamaño: Mediano o Pequeño (Editar → Personaje → Tamaño).']],
   ojo:['Pensá con tu DM quién fuiste antes de morir: es un gancho buenísimo para la historia. Escribilo en Lore.']}
 },
 cl:{
  'Brujo':{en:'Warlock',
   uno:'Hiciste un pacto con un ser poderoso (un demonio, un hada, algo de otro mundo) que te presta su magia.',
   cars:'Carisma primero: con eso lanzás conjuros y pegás con magia. Después Constitución (vida) y Destreza (CA).',
   juego:'Tenés pocos espacios de conjuro, pero son siempre del nivel más alto que podés lanzar y vuelven con un descanso corto (1 hora). Tu daño de todos los días sale del truco Descarga sobrenatural.',
   tiene:[
    ['Magia de pacto','1 espacio a nivel 1 y 2 desde el nivel 2. Vuelven con descanso corto: pedile al grupo que paren a descansar. En Jugar, tocá el cuadradito para marcar que lo gastaste.'],
    ['Invocaciones sobrenaturales','Poderes permanentes que elegís vos. A nivel 1 tenés una. Buenas opciones: Armadura de sombras (Armadura de mago gratis, para la CA), Pacto del filo (pegás con un arma usando Carisma), Pacto del tomo (más trucos y rituales) o Pacto de la cadena (un familiar). Desde nivel 2 casi siempre conviene Descarga agonizante: sumás tu Carisma al daño de Descarga sobrenatural.'],
    ['Astucia mística · nivel 2','Una vez por descanso largo, con un rito de 1 minuto, recuperás la mitad de tus espacios de pacto.'],
    ['Patrón sobrenatural · nivel 3','Tu subclase: Infernal, Archihada, Celestial o Gran Antiguo. Te da conjuros extra que siempre tenés preparados.']],
   elegir:[['Nivel 1','Tu invocación (Editar → Personaje, campo «Invocaciones»).'],['Nivel 1','Trucos y conjuros (Editar → Conjuros → Elegir). La app te dice cuántos te faltan. Descarga sobrenatural es casi obligatorio.'],['Nivel 3','El patrón (Editar → Personaje → Subclase).']],
   turno:'Al empezar el combate: Maleficio sobre el enemigo más peligroso (acción adicional, usa tu espacio). Después, cada turno: Descarga sobrenatural (acción). Si muere el objetivo, pasás el Maleficio a otro como acción adicional.',
   ojo:['Maleficio suma 1d6 a cada impacto y dura mucho: lanzalo temprano y cuidá la concentración.','Tus espacios vuelven con descanso corto: no los guardes «por las dudas».']},
  'Clérigo':{en:'Cleric',
   uno:'Elegido de un dios: cura, protege y castiga con magia divina.',
   cars:'Sabiduría primero. Después Constitución y Fuerza (o Destreza, si no vas adelante).',
   juego:'Sanador y apoyo del grupo, pero también aguanta golpes con armadura intermedia y escudo. Cada día elegís qué conjuros preparar de toda la lista de clérigo.',
   tiene:[
    ['Conjuros preparados','Después de cada descanso largo podés cambiar los conjuros que tenés preparados, eligiéndolos de toda la lista de clérigo. Los de tu dominio vienen marcados «siempre preparado» y no cuentan para el límite.'],
    ['Orden divina · nivel 1','Protector (armadura pesada y armas marciales, para ir adelante) o Taumaturgo (un truco más y sumás tu Sabiduría a Arcanos y Religión, para tirar más magia).'],
    ['Canalizar divinidad · nivel 2','Usos por descanso: con un descanso corto recuperás uno y con uno largo, todos. Sirve para Chispa divina (curar o dañar 1d8 + Sabiduría) o para Expulsar muertos vivientes.'],
    ['Dominio divino · nivel 3','Tu subclase: Vida, Luz, Engaño o Guerra.']],
   elegir:[['Nivel 1','Orden divina (Editar → Personaje).'],['Nivel 1','Trucos y conjuros preparados (Editar → Conjuros → Elegir). La app te dice cuántos te faltan.'],['Nivel 3','Dominio (Editar → Personaje → Subclase).']],
   turno:'Al empezar: Bendición sobre el grupo (concentración). Después, Llama sagrada contra un enemigo. Si alguien cae a 0 PG: Palabra de curación como acción adicional, desde lejos.',
   ojo:['Levantar a alguien que cayó a 0 PG vale más que curar mucho: Palabra de curación es tu mejor amiga.','Solo podés mantener un conjuro de concentración a la vez.']},
  'Mago':{en:'Wizard',
   uno:'Estudioso de la magia: aprende sus conjuros de un libro y tiene la lista más grande del juego.',
   cars:'Inteligencia primero. Después Constitución y Destreza.',
   juego:'Frágil (poca vida y sin armadura), pero tiene una solución para casi todo. Su libro guarda todos los conjuros que aprendió y cada día prepara una parte.',
   tiene:[
    ['Libro de conjuros','Empezás con 6 conjuros de nivel 1 en el libro y sumás 2 cada vez que subís de nivel. Los que encuentres en aventuras los podés copiar (cuesta oro y tiempo).'],
    ['Ritualista','Los conjuros con la marca R (ritual) los lanzás desde el libro sin prepararlos y sin gastar espacio, tardando 10 minutos más.'],
    ['Recuperación arcana','Una vez por día, en un descanso corto, recuperás espacios gastados que sumen hasta la mitad de tu nivel (redondeando para arriba).'],
    ['Erudito · nivel 2','Pericia (el doble de competencia) en una habilidad de estudio: Arcanos, Historia, Investigación, Medicina, Naturaleza o Religión.'],
    ['Tradición arcana · nivel 3','Tu subclase: Abjurador, Adivino, Evocador o Ilusionista.']],
   elegir:[['Nivel 1','Trucos y conjuros preparados (Editar → Conjuros → Elegir). La app te dice cuántos te faltan.'],['Nivel 2','Erudito: una habilidad con pericia.'],['Nivel 3','Tradición arcana (Editar → Personaje → Subclase).']],
   turno:'Quedate atrás. Cada turno: un truco de daño (Descarga de fuego o Rayo de escarcha). Si necesitás pegar sí o sí: Proyectil mágico, que no falla. Si te van a pegar: Escudo como reacción (+5 a la CA).',
   ojo:['Antes de salir lanzá Armadura de mago: tu CA pasa a 13 + Destreza durante 8 horas.','Escudo te salva la vida: guardá siempre un espacio para él.']},
  'Paladín':{en:'Paladin',
   uno:'Guerrero sagrado unido a un juramento: pega fuerte, protege y cura.',
   cars:'Fuerza (o Destreza) y Carisma. Después Constitución.',
   juego:'Va en primera fila con armadura pesada. Cuando pega puede gastar espacios de conjuro para hacer muchísimo daño, y cura con las manos.',
   tiene:[
    ['Imposición de manos','Reserva de curación de 5 × tu nivel (5 a nivel 1). Acción adicional: tocás a alguien y lo curás los puntos que quieras de la reserva. Con 5 puntos le sacás el envenenamiento. Se llena con descanso largo.'],
    ['Maestría con armas','Con 2 armas que elegís usás su propiedad de maestría (por ejemplo derribar o ralentizar). Lo ves en el detalle de cada arma.'],
    ['Estilo de combate · nivel 2','Un estilo que te mejora en combate, por ejemplo Defensa (+1 CA) o Armas a dos manos.'],
    ['Castigo divino · nivel 2','Lo tenés siempre preparado. Cuando pegás con un arma, lo lanzás como acción adicional y sumás 2d8 de daño radiante (+1d8 por cada nivel de espacio extra). Una vez por día es gratis.'],
    ['Juramento sagrado · nivel 3','Tu subclase: Devoción, Gloria, de los Antiguos o Venganza.'],
    ['Aura de protección · nivel 6','Vos y tus aliados a 3 m suman tu Carisma a las salvaciones.']],
   elegir:[['Nivel 1','Conjuros preparados (Editar → Conjuros → Elegir).'],['Nivel 2','Estilo de combate (Editar → Personaje).'],['Nivel 3','Juramento (Editar → Personaje → Subclase).']],
   turno:'Moverte hasta el enemigo y Atacar. Si pegás y vale la pena, Castigo divino. En combates difíciles, Bendición al empezar. Si un aliado cae, Imposición de manos.',
   ojo:['Castigo divino se decide después de saber que pegaste: guardalo para los críticos (los dados del castigo también se duplican).','Desde nivel 6 quedate cerca del grupo: tu aura los protege.']},
  'Druida':{en:'Druid',
   uno:'Guardián de la naturaleza: magia de los elementos y el poder de transformarse en animales.',
   cars:'Sabiduría primero. Después Constitución y Destreza.',
   juego:'Muy versátil: cura, controla el terreno, invoca la naturaleza y desde el nivel 2 se transforma en bestias.',
   tiene:[
    ['Druídico','Un idioma secreto de los druidas. Además siempre tenés preparado Hablar con los animales.'],
    ['Orden primigenia · nivel 1','Mago (un truco más y sumás tu Sabiduría a Arcanos y Naturaleza) o Guardián (armas marciales y armadura intermedia, para ir adelante).'],
    ['Forma salvaje · nivel 2','Acción adicional, 2 usos (con descanso corto recuperás uno; con largo, todos). Te transformás en una bestia que conozcas: 4 formas a nivel 2, de VD 1/4 como máximo y sin vuelo. Pensás igual que siempre, ganás PG temporales iguales a tu nivel de druida y no podés lanzar conjuros, pero mantenés la concentración.'],
    ['Compañero salvaje · nivel 2','Gastás un uso de Forma salvaje para lanzar Encontrar familiar sin componentes.'],
    ['Círculo druídico · nivel 3','Tu subclase: Tierra, Luna, Mar o Estrellas.']],
   elegir:[['Nivel 1','Orden primigenia (Editar → Personaje).'],['Nivel 1','Trucos y conjuros preparados (Editar → Conjuros → Elegir).'],['Nivel 2','Tus 4 formas de bestia: anotalas en «Notas de rasgos».'],['Nivel 3','Círculo (Editar → Personaje → Subclase).']],
   turno:'Al empezar: Enmarañar sobre un grupo de enemigos (concentración). Después, un truco de daño (Producir llama). Si alguien cae: Palabra de curación como acción adicional. Transformate cuando necesites aguantar golpes o explorar.',
   ojo:['Enmarañar, Fuego feérico y otros piden concentración: no podés mantener dos a la vez.','Explorar en forma de animal pequeño es tu superpoder fuera del combate.']},
  'Monje':{en:'Monk',
   uno:'Artista marcial: pelea con las manos y los pies, con velocidad y disciplina.',
   cars:'Destreza y Sabiduría (las dos suman a tu CA). Después Constitución.',
   juego:'Muy rápido, varios golpes por turno y sin armadura. Desde el nivel 2 gasta puntos de concentración para golpear más, esquivar o moverse.',
   tiene:[
    ['Artes marciales','Tus golpes sin armas y las armas de monje usan Destreza y un dado de daño propio (d6 a nivel 1). Además podés dar un golpe sin armas como acción adicional.'],
    ['Defensa sin armadura','Sin armadura ni escudo, tu CA es 10 + Destreza + Sabiduría. La app la calcula: no te pongas armadura.'],
    ['Concentración del monje · nivel 2','Tantos puntos como tu nivel; vuelven con descanso corto. Ráfaga de golpes (1 punto: dos golpes sin armas como acción adicional), Defensa paciente (Destrabarte gratis; con 1 punto también Esquivar) y Paso del viento (Correr gratis; con 1 punto también Destrabarte y saltar el doble).'],
    ['Movimiento sin armadura · nivel 2','+3 m de velocidad (y sigue subiendo).'],
    ['Desviar ataques · nivel 3','Reacción: reducís el daño de un golpe que te pegan.'],
    ['Tradición monástica · nivel 3','Tu subclase: Mano abierta, Sombra, Elementos o Misericordia.']],
   elegir:[['Nivel 1','Nada de magia: solo las habilidades y el equipo.'],['Nivel 3','Tradición monástica (Editar → Personaje → Subclase).']],
   turno:'Atacar (acción) y después un golpe sin armas como acción adicional. Desde nivel 2, en vez de ese golpe: Ráfaga de golpes (1 punto, dos golpes). Si te rodean: Defensa paciente.',
   ojo:['Nada de escudo ni armadura: perdés la Defensa sin armadura y las Artes marciales.','Desde nivel 5, Golpe aturdidor: gastás 1 punto al pegar y el enemigo puede quedar aturdido.']}
 }
};
const GUIA_EN_EXTRA={'Sirena':'Siren','Enano':'Dwarf'};
function guiaEn(kind,name){ if(!name) return '';
 const g=GUIA[kind][name]; if(g) return g.en;
 if(kind==='cl'){ const c=typeof classByName==='function'&&classByName(name); return c&&c.en&&c.en!==name?c.en:''; }
 if(GUIA_EN_EXTRA[name]) return GUIA_EN_EXTRA[name];
 const s=(typeof allSpecies==='function'?allSpecies():[]).find(x=>x.name===name); return s&&s.en&&s.en!==name?s.en:''; }
/* Guía corta para especies y clases sin guía detallada, con los datos que ya tiene la app */
function guiaAuto(kind,name){
 if(kind==='cl'){ const c=typeof classByName==='function'&&classByName(name); if(!c) return null;
  return {en:c.en,uno:c.blurb||'',cars:c.primary?`${c.primary} primero.`:'',juego:[c.hd?`Dado de golpe d${c.hd}.`:'',c.armor?`Armadura: ${c.armor}.`:'',c.saves?`Salvaciones: ${c.saves}.`:''].filter(Boolean).join(' '),
   tiene:(c.feats||[]).filter(f=>f[0]<=3).map(f=>[`${f[1]} · nivel ${f[0]}`,f[2]]),elegir:[],auto:1}; }
 const t=typeof speciesTraits==='function'?speciesTraits(name):[]; if(!t.length) return null;
 const r=typeof speciesRule==='function'?speciesRule(name):null;
 return {en:guiaEn('sp',name),uno:'',juego:r?[r.size?`Tamaño: ${r.size}.`:'',r.spd&&r.spd.w?`Velocidad: ${String(r.spd.w).replace('.',',')} m.`:''].filter(Boolean).join(' '):'',tiene:t.map(x=>[x[0],x[1]]),elegir:[],auto:1}; }
function guiaGet(kind,name){ return name?(GUIA[kind][name]||guiaAuto(kind,name)):null; }
/* HTML de una guía. open: qué secciones arrancan abiertas */
function guiaHTML(kind,name,o={}){ const g=guiaGet(kind,name); if(!g) return '';
 const sec=(id,t,body)=>body?`<details class="gu-sec" ${(o.open||[]).includes(id)?'open':''}><summary>${t}</summary><div class="gu-bd">${body}</div></details>`:'';
 const dl=l=>l&&l.length?`<dl class="gu-dl">${l.map(([a,b])=>`<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('')}</dl>`:'';
 return `<div class="guia" data-guia="${kind}:${esc(name)}">
  <div class="gu-h"><span class="eyebrow">${kind==='sp'?'Especie':'Clase'}</span><h4 class="gu-t">${esc(name)}${g.en&&norm(g.en)!==norm(name)?` <small>${esc(g.en)}</small>`:''}</h4></div>
  ${g.uno?`<p class="gu-uno">${esc(g.uno)}</p>`:''}${g.juego?`<p class="gu-p">${esc(g.juego)}</p>`:''}
  ${g.cars?`<p class="gu-p"><span class="gu-k">Características</span> ${esc(g.cars)}</p>`:''}
  ${sec('tiene',g.auto?'Lo que te da':'Lo que te da, explicado',dl(g.tiene))}
  ${sec('elegir','Qué tenés que elegir',g.elegir&&g.elegir.length?`<ol class="gu-ol">${g.elegir.map(([a,b])=>`<li><span class="gu-k">${esc(a)}</span> ${esc(b)}</li>`).join('')}</ol>`:'')}
  ${sec('turno','Tu turno en combate',g.turno?`<p class="gu-p">${esc(g.turno)}</p>`:'')}
  ${sec('ojo','Consejos',g.ojo&&g.ojo.length?`<ul class="gu-ul">${g.ojo.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'')}
  ${g.auto?'<p class="gu-nota">Resumen armado con los datos de la app. Las guías completas son para las especies y clases del grupo.</p>':''}
 </div>`; }
/* Ventana con la guía de un personaje (especie + clase) y una mini explicación de la app */
function guiaModal(ch,only){ const parts=[];
 if((!only||only==='sp')&&ch.species) parts.push(guiaHTML('sp',ch.species,{open:['tiene','elegir']}));
 if((!only||only==='cl')&&ch.cls) parts.push(guiaHTML('cl',ch.cls,{open:['tiene','elegir','turno']}));
 const app=!only?`<details class="gu-sec gu-app"><summary>Cómo usar la ficha</summary><div class="gu-bd"><ul class="gu-ul">
  <li><b>Editar</b>: armás el personaje. Lo que está con borde dorado es una elección pendiente.</li>
  <li><b>Jugar</b>: la vista para la mesa. Tocá cualquier número subrayado para tirarlo (ataques, salvaciones, habilidades).</li>
  <li><b>PG</b>: escribí la cantidad y tocá Daño o Curar. Los descansos corto y largo recuperan lo que corresponde.</li>
  <li><b>Conjuros</b>: tocá Lanzar y la app gasta el espacio. En Jugar, los cuadraditos son tus espacios.</li>
  <li><b>Hoja</b>: la hoja clásica de una página, para mirar todo junto o descargarla en PDF.</li>
  <li><b>¿No sabés qué tirar?</b> En Compendio → <a href="#machete">Machete</a> está qué habilidad va con cada característica y qué tirar en cada situación.</li></ul></div></details>`:'';
 modal({title:only?'Guía':`Cómo se juega ${ch.name||'tu personaje'}`,wide:true,cls:'gu-modal',body:(parts.join('')||'<p class="muted">Elegí especie y clase para ver la guía.</p>')+app});
}
/* ---- Enganches en la interfaz ---- */
const GUIA_SEL='select[name=species],select[name=cls],select[data-f=species],select[data-f=cls]';
function guiaLabelOpts(s){ if(s.dataset.guiaLbl===String(s.options.length)) return; const kind=/species/.test(s.name||s.dataset.f)?'sp':'cl';
 for(const o of s.options){ if(!o.value||o.value.startsWith('__')||o.dataset.en) continue; const en=guiaEn(kind,o.value); o.dataset.en=1; o.value=o.value; if(en&&norm(en)!==norm(o.value)&&!o.text.includes('('+en+')')&&!/homebrew/.test(o.text)) o.text=`${o.text} (${en})`; }
 s.dataset.guiaLbl=String(s.options.length); }
function guiaEnhance(){
 $$(GUIA_SEL).forEach(guiaLabelOpts);
 /* Crear personaje: guía debajo de especie y clase */
 for(const md of $$('.modal-bg')){ const sp=$('select[name=species]',md), cl=$('select[name=cls]',md); if(!sp||!cl||$('.gu-live',md)) continue;
  const box=document.createElement('div'); box.className='gu-live'; const note=$('.bd>p.muted',md); if(note) note.before(box); else sp.closest('.grid2').after(box);
  const draw=()=>{ const a=sp.value&&!sp.value.startsWith('__')?sp.value:'', b=cl.value&&!cl.value.startsWith('__')?cl.value:'';
   box.innerHTML=a||b?guiaHTML('sp',a)+guiaHTML('cl',b):`<p class="gu-vacio">Elegí una especie y una clase y acá te explico qué hace cada una, qué vas a tener que elegir y cómo se juega.</p>`; };
  sp.addEventListener('change',draw); cl.addEventListener('change',draw); draw(); }
 /* Editar: botón Guía junto a especie y clase */
 for(const s of $$('select[data-f=species],select[data-f=cls]')){ const lab=s.closest('label'); if(!lab||lab.querySelector('.gu-btn')) continue; const v=s.value; if(!v) continue;
  const b=document.createElement('button'); b.type='button'; b.className='btn sm ghost gu-btn'; b.dataset.guiaOne=s.dataset.f==='species'?'sp':'cl'; b.textContent=`Guía de ${v}`; lab.append(b); }
 /* Jugar y Hoja: botón Cómo se juega */
 const act=$('.view .sh-act'); if(act&&!act.querySelector('[data-guia-all]')&&typeof FICHA!=='undefined'){ const ch=Store.data.characters[FICHA.id]; if(ch&&(ch.species||ch.cls)){
  const b=document.createElement('button'); b.type='button'; b.className='btn sm'; b.dataset.guiaAll=1; b.innerHTML=`${I.book||''} Cómo se juega`; act.append(b); } }
}
document.addEventListener('click',e=>{ const a=e.target.closest('[data-guia-all],[data-guia-one]'); if(!a) return; e.preventDefault(); e.stopPropagation();
 const ch=typeof FICHA!=='undefined'&&Store.data.characters[FICHA.id]; if(!ch) return;
 guiaModal(ch,a.dataset.guiaOne||null); },true);
{ let pend=0; new MutationObserver(()=>{ if(pend) return; pend=requestAnimationFrame(()=>{ pend=0; try{ guiaEnhance(); }catch(err){ console.error(err); } }); }).observe(document.body,{childList:true,subtree:true}); }

/* ---- Mordisco del hombre lagarto como ataque en la vista Jugar ---- */
attackRows=(f=>function(ch,R){ const out=f(ch,R); const sp=typeof speciesRule==='function'&&speciesRule(ch.species);
 if(sp&&sp.name==='Hombre lagarto'){ const m=R.ab.str.mod; out.push({name:'Mordisco',sub:'',title:'Mordisco (basado en FUE)',atk:m+R.pb,dmg:[{die:'1d6',m,label:''}],type:'perforante',first:true,notes:['Ataque natural. Con Mandíbulas famélicas lo hacés como acción adicional y ganás PG temporales.']}); }
 return out; })(attackRows);
