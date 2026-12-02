/* ===== Conjuros de expansiones: listas de clase, lanzamiento y resumen propio =====
   en|clases|tiempo|alcance|banderas(C concentración, R ritual)|resumen
   Letras: B bardo, C clérigo, D druida, P paladín, E explorador, H hechicero, W brujo, M mago, A artífice */
SPELL_CLASSES.A='Artífice';
const SPELL_EXT=`Blade Ward|BHWM|A|Yo|C|Mientras dure, quien te ataque resta 1d4 a su tirada.
Friends|BHWM|A|3 m|C|Ventaja en pruebas de Carisma contra una criatura; después se da cuenta.
Chromatic Orb|HM|A|27 m||3d8 de ácido, frío, fuego, rayo, veneno o trueno; puede saltar a otra criatura.
Witch Bolt|HWM|A|18 m|C|2d12 de rayo; en turnos siguientes, acción adicional para 1d12 más.
Armor of Agathys|W|AA|Yo||5 PG temporales; quien te golpee cuerpo a cuerpo recibe 5 de frío.
Arms of Hadar|W|A|Yo (3 m)||2d6 necrótico a tu alrededor; los afectados no pueden reaccionar.
Hex|W|AA|27 m|C|+1d6 necrótico a tus impactos contra el objetivo y desventaja en una característica.
Dissonant Whispers|B|A|18 m||3d6 psíquico y el objetivo se aleja de vos usando su reacción.
Ensnaring Strike|E|AA|Yo|C|Tu próximo impacto enreda al objetivo en espinas: apresado y 1d6 perforante por turno.
Hail of Thorns|E|AA|Yo||Tu próximo impacto a distancia estalla en espinas: 1d10 perforante en 1,5 m.
Compelled Duel|P|AA|9 m|C|El objetivo tiene desventaja contra otros y le cuesta alejarse de vos.
Searing Smite|P|AA|Yo||Al impactar: +1d6 de fuego y el objetivo arde 1d6 por turno.
Thunderous Smite|P|AA|Yo||Al impactar: +2d6 de trueno; salvación de Fue o empujado 3 m y derribado.
Wrathful Smite|P|AA|Yo||Al impactar: +1d6 psíquico; salvación de Sab o asustado.
Cloud of Daggers|BHWM|A|18 m|C|Cubo de 1,5 m lleno de dagas: 4d4 cortante.
Crown of Madness|BHWM|A|36 m|C|Hechizás a un humanoide y lo obligás a atacar a otra criatura.
Phantasmal Force|BHWM|A|18 m|C|Una ilusión en la mente del objetivo que puede hacer 2d8 psíquico.
Beast Sense|DE|A|Toque|CR|Ves y oís a través de una bestia dispuesta.
Cordon of Arrows|E|A|1,5 m||Cuatro flechas vigilan un área y disparan a intrusos (1d6).
Aura of Vitality|CDP|AA|Yo|C|Aura de 9 m: cada turno, acción adicional para curar 2d6.
Blinding Smite|P|AA|Yo||Al impactar: +3d8 radiante y el objetivo queda cegado.
Conjure Barrage|E|A|Yo (cono 18 m)||Lluvia de armas: 5d8 del tipo de tu arma.
Crusader's Mantle|CP|A|Yo|C|Aliados a 9 m hacen +1d4 radiante al impactar con armas.
Elemental Weapon|DEP|A|Toque|C|Un arma gana +1 al ataque y +1d4 de daño elemental.
Feign Death|BCDM|A|Toque|R|Una criatura parece muerta; resiste todo daño salvo psíquico.
Hunger of Hadar|W|A|45 m|C|Esfera de vacío helado: 2d6 de frío y 2d6 de ácido.
Lightning Arrow|E|AA|Yo||Tu próximo ataque a distancia se vuelve un rayo: 4d8 y 2d8 a su alrededor.
Aura of Life|CP|A|Yo|C|Aliados resisten necrótico y los que están a 0 PG recuperan 1.
Aura of Purity|CP|A|Yo|C|Aliados resisten veneno y tienen ventaja contra varios estados.
Grasping Vine|DE|AA|9 m|C|Una enredadera atrae criaturas 9 m hacia ella.
Staggering Smite|P|AA|Yo||Al impactar: +4d6 psíquico; desventaja y sin reacciones.
Banishing Smite|P|AA|Yo|C|Al impactar: +5d10 de fuerza; con 50 PG o menos es desterrado.
Circle of Power|CP|A|Yo|C|Aliados a 9 m tienen ventaja en salvaciones contra magia.
Conjure Volley|E|A|45 m||Cilindro de 12 m: 8d8 del tipo de tu munición.
Destructive Wave|P|A|Yo (9 m)||5d6 de trueno y 5d6 radiante o necrótico; derriba.
Swift Quiver|E|AA|Toque|C|Dos ataques con arma a distancia como acción adicional cada turno.
Arcane Gate|HWM|A|150 m|C|Dos portales conectados.
Telepathy|M|A|Ilimitado||Vínculo telepático con una criatura que conozcas.
Power Word Heal|BC|A|Toque||Cura todos los PG y quita varios estados.
Control Flames|DHM|A|18 m||Manipulás llamas pequeñas.
Create Bonfire|DHWMA|A|18 m|C|Hoguera de 1,5 m: 1d8 de fuego.
Frostbite|DHWMA|A|18 m||1d6 de frío y desventaja en su próximo ataque con arma.
Gust|DHM|A|9 m||Empujás a una criatura 1,5 m o movés un objeto.
Infestation|DHWM|A|9 m||1d6 de veneno y el objetivo se mueve 1,5 m al azar.
Magic Stone|DWA|AA|Toque||Hasta tres piedras mágicas: 1d6 + mod. contundente.
Mold Earth|DHM|A|9 m||Excavás o movés tierra suelta.
Primal Savagery|D|A|Yo||Ataque cuerpo a cuerpo con garras o colmillos: 1d10 de ácido.
Shape Water|DHM|A|9 m||Moldeás agua.
Thunderclap|BDHWMA|A|Yo (1,5 m)||1d6 de trueno a las criaturas a tu alrededor.
Toll the Dead|CWM|A|18 m||1d8 necrótico, o 1d12 si ya está herido.
Word of Radiance|C|A|1,5 m||1d6 radiante a las criaturas que elijas a tu alrededor.
Absorb Elements|DEHMA|R|Yo||Resistencia al daño elemental recibido y +1d6 en tu próximo ataque.
Beast Bond|DE|A|Toque|C|Vínculo telepático con una bestia.
Catapult|HMA|A|18 m||Lanzás un objeto: 3d8 contundente.
Cause Fear|WM|A|18 m|C|Una criatura queda asustada.
Ceremony|CP|1 h|Toque|R|Rituales religiosos: bendecir agua, casamientos, funerales…
Chaos Bolt|H|A|36 m||2d8 + 1d6 de tipo aleatorio; si los d8 coinciden, salta a otra criatura.
Earth Tremor|BDHM|A|3 m||1d6 contundente, derriba y deja terreno difícil.
Ice Knife|DHM|A|18 m||1d10 perforante y después 2d6 de frío a su alrededor.
Snare|DEMA|1 min|Toque||Trampa mágica que deja a la criatura colgando.
Zephyr Strike|E|AA|Yo|C|Te movés sin provocar ataques y un ataque hace +1d8 de fuerza.
Aganazzar's Scorcher|HM|A|9 m||Línea de 9 m: 3d8 de fuego.
Dragon's Breath|HMA|AA|Toque|C|Una criatura puede exhalar un cono: 3d6 del tipo elegido.
Dust Devil|DHM|A|18 m|C|Torbellino de polvo: 1d8 contundente y empuja.
Earthbind|DHWM|A|90 m|C|Una criatura voladora pierde vuelo.
Healing Spirit|DE|AA|18 m|C|Un espíritu cura 1d6 a quien pase por su espacio.
Mind Spike|HWM|A|18 m|C|3d8 psíquico y sabés dónde está el objetivo.
Maximilian's Earthen Grasp|HM|A|9 m|C|Una mano de tierra apresa: 2d6 contundente.
Pyrotechnics|BHMA|A|18 m||Fuegos artificiales que ciegan o una nube de humo.
Shadow Blade|HWM|AA|Yo|C|Espada de sombra: 2d8 psíquico; ventaja en penumbra.
Skywrite|BDMA|A|Visión|CR|Escribís en las nubes.
Snilloc's Snowball Swarm|HM|A|27 m||Bolas de nieve: 3d6 de frío en 1,5 m.
Warding Wind|BDHM|A|Yo|C|Viento fuerte a tu alrededor que desvía proyectiles.
Catnap|BHMA|A|9 m||Criaturas duermen 10 minutos con el beneficio de un descanso corto.
Enemies Abound|BHWM|A|36 m|C|El objetivo confunde amigos con enemigos.
Erupting Earth|DHM|A|36 m||Cubo de 6 m: 3d12 contundente y terreno difícil.
Flame Arrows|DEHMA|A|Toque|C|Hasta 12 proyectiles hacen +1d6 de fuego.
Life Transference|CM|A|9 m||Recibís 4d8 necrótico y curás el doble a otra criatura.
Melf's Minute Meteors|HM|A|Yo|C|Seis meteoros que lanzás de a dos: 2d6 de fuego cada uno.
Summon Lesser Demons|WM|A|18 m|C|Invocás demonios menores hostiles a todos.
Thunder Step|HWM|A|27 m||Te teletransportás 27 m; donde estabas, 3d10 de trueno.
Tidal Wave|DHM|A|36 m||Una ola: 4d8 contundente y derriba.
Tiny Servant|MA|1 min|Toque||Un objeto pequeño cobra vida y te sirve.
Wall of Sand|M|A|27 m|C|Muro de arena que ciega y ralentiza.
Wall of Water|DHM|A|18 m|C|Muro de agua que frena proyectiles y fuego.
Charm Monster|BDHWM|A|9 m||Hechizás a cualquier criatura.
Elemental Bane|DWMA|A|27 m|C|Pierde resistencia a un tipo de daño y recibe +2d6 de ese tipo.
Find Greater Steed|P|10 min|9 m||Una montura espiritual poderosa.
Guardian of Nature|DE|AA|Yo|C|Te transformás en bestia primigenia o árbol guardián.
Sickening Radiance|HWM|A|36 m|C|Luz que causa 4d10 radiante y agotamiento.
Storm Sphere|HM|A|45 m|C|Esfera tormentosa: 2d6 contundente y rayos de 4d6.
Summon Greater Demon|WM|A|18 m|C|Invocás un demonio poderoso.
Vitriolic Sphere|HM|A|45 m||Esfera de ácido: 10d4 y 5d4 al turno siguiente.
Watery Sphere|DHM|A|27 m|C|Esfera de agua que atrapa criaturas.
Control Winds|DHM|A|90 m|C|Controlás el viento en un cubo de 30 m.
Danse Macabre|WM|A|18 m|C|Hasta cinco cadáveres se alzan como zombis o esqueletos.
Dawn|CM|A|18 m|C|Cilindro de luz solar: 4d10 radiante.
Enervation|HWM|A|18 m|C|4d8 necrótico por turno y te curás la mitad.
Far Step|HWM|AA|Yo|C|Teletransporte de 18 m cada turno.
Holy Weapon|CP|AA|Toque|C|Un arma hace +2d8 radiante; al terminar puede estallar.
Immolation|HM|A|27 m|C|8d6 de fuego y sigue ardiendo.
Infernal Calling|W|1 min|27 m|C|Invocás a un diablo.
Negative Energy Flood|WM|A|18 m||5d12 necrótico; si muere, se alza como zombi.
Skill Empowerment|BHMA|A|Toque|C|Pericia en una habilidad.
Steel Wind Strike|EM|A|9 m||Atacás a hasta cinco criaturas: 6d10 de fuerza.
Synaptic Static|BHWM|A|36 m||8d6 psíquico en 6 m y −1d4 a sus tiradas.
Transmute Rock|MA|A|36 m||Convertís roca en barro o barro en roca.
Wall of Light|HWM|A|36 m|C|Muro de luz: 4d8 radiante y ciega.
Wrath of Nature|DE|A|36 m|C|La naturaleza ataca en un cubo de 18 m.
Bones of the Earth|D|A|36 m||Pilares de roca que levantan y aplastan criaturas.
Create Homunculus|M|1 h|Toque||Creás un homúnculo leal.
Investiture of Flame|DHWM|A|Yo|C|Te envolvés en llamas: resistencia al fuego y línea de 4d8.
Investiture of Ice|DHWM|A|Yo|C|Te envolvés en hielo: inmunidad al frío y cono de 4d6.
Investiture of Stone|DHWM|A|Yo|C|Te envolvés en piedra: resistencia física y te movés por la tierra.
Investiture of Wind|DHWM|A|Yo|C|Te envolvés en viento: vuelo y ráfagas de 2d10.
Mental Prison|HWM|A|18 m|C|Prisión ilusoria: 5d10 psíquico y 10d10 si intenta salir.
Primordial Ward|D|A|Yo|C|Resistencia a ácido, frío, fuego, rayo y trueno.
Scatter|HWM|A|9 m||Teletransportás hasta cinco criaturas.
Soul Cage|WM|R|18 m||Atrapás el alma de un humanoide que acaba de morir.
Tenser's Transformation|M|A|Yo|C|Te volvés un guerrero formidable.
Crown of Stars|HWM|A|Yo||Siete motas de luz: 4d12 radiante cada una.
Power Word Pain|HWM|A|18 m||Dolor paralizante si tiene 100 PG o menos.
Temple of the Gods|C|1 h|36 m||Un templo divino temporal.
Whirlwind|DM|A|90 m|C|Torbellino: 10d6 contundente y atrapa criaturas.
Abi-Dalzim's Horrid Wilting|HM|A|45 m||12d8 necrótico en un cubo de 9 m.
Illusory Dragon|M|A|36 m|C|Dragón ilusorio que asusta y exhala 7d6.
Maddening Darkness|WM|A|45 m|C|Oscuridad: 8d8 psíquico por turno.
Mighty Fortress|M|1 min|1,5 km||Una fortaleza de piedra.
Invulnerability|M|A|Yo|C|Inmunidad a todo daño.
Mass Polymorph|BHM|A|36 m|C|Transformás hasta diez criaturas.
Psychic Scream|BHWM|A|27 m||14d6 psíquico a hasta diez criaturas y aturdidas.
Booming Blade|HWMA|A|Yo (1,5 m)||Ataque con arma; si el objetivo se mueve, 1d8 de trueno.
Green-Flame Blade|HWMA|A|Yo (1,5 m)||Ataque con arma y el fuego salta a otra criatura.
Lightning Lure|HWMA|A|Yo (4,5 m)||Atraés 3 m a una criatura y 1d8 de rayo.
Mind Sliver|HWM|A|18 m||1d6 psíquico y −1d4 a su próxima salvación.
Sword Burst|HWMA|A|Yo (1,5 m)||1d6 de fuerza a las criaturas a tu alrededor.
Tasha's Caustic Brew|HMA|A|Yo (línea 9 m)|C|Ácido: 2d4 por turno.
Tasha's Mind Whip|HM|A|27 m||3d6 psíquico y el objetivo queda limitado en su turno.
Summon Beast|DE|A|27 m|C|Un espíritu bestial de tierra, aire o agua.
Intellect Fortress|BHWMA|A|9 m|C|Resistencia psíquica y ventaja en salvaciones de Int, Sab y Car.
Spirit Shroud|CPWM|AA|Yo|C|+1d8 radiante, necrótico o de frío en tus ataques.
Summon Fey|DEWM|A|27 m|C|Un espíritu feérico.
Summon Shadowspawn|WM|A|27 m|C|Un espíritu de sombra.
Summon Undead|WM|A|27 m|C|Un espíritu no muerto.
Summon Aberration|WM|A|27 m|C|Un espíritu aberrante.
Summon Construct|MA|A|27 m|C|Un espíritu de constructo.
Summon Elemental|DEMA|A|27 m|C|Un espíritu elemental.
Summon Celestial|CP|A|27 m|C|Un espíritu celestial.
Summon Fiend|WM|A|27 m|C|Un espíritu infernal.
Tasha's Otherworldly Guise|HWM|AA|Yo|C|Forma de otro plano: vuelo, inmunidades y ataques mágicos.
Dream of the Blue Veil|BHWM|10 min|6 m||Viajás a otro mundo del Plano Material.
Blade of Disaster|HWM|AA|18 m|C|Una grieta con filo: 4d12 de fuerza.
Nathair's Mischief|BHM|A|18 m|C|Cubo de efectos feéricos al azar.
Rime's Binding Ice|HM|A|Yo (cono 9 m)||3d8 de frío y velocidad 0.
Ashardalon's Stride|EHM|AA|Yo|C|+6 m de velocidad y fuego al pasar junto a criaturas.
Raulothim's Psychic Lance|BHWM|A|36 m||7d6 psíquico e incapacitado.
Summon Draconic Spirit|DHM|A|18 m|C|Un espíritu dracónico.
Fizban's Platinum Shield|HM|AA|18 m|C|Cobertura media y resistencia elemental.
Draconic Transformation|DHM|AA|Yo|C|Alas, vista ciega y aliento de 6d8 de fuerza.
Elementalism|DHM|A|9 m||Pequeños efectos de aire, tierra, fuego y agua.
Sorcerous Burst|H|A|36 m||1d8 del tipo elegido; cada 8 suma otro d8.
Starry Wisp|BD|A|18 m||1d8 radiante y el objetivo brilla y no puede ser invisible.
Arcane Vigor|HM|AA|Yo||Gastás dados de golpe para curarte.
Shining Smite|P|AA|Yo|C|Al impactar: +2d6 radiante y ventaja en los ataques contra el objetivo.
Fount of Moonlight|BD|A|Yo|C|Resistencia radiante, +2d6 radiante y ceguera a quien te golpee.
Jallarzi's Storm of Radiance|WM|A|36 m|C|Cilindro de luz: 2d10 radiante y 2d10 de trueno.
Yolande's Regal Presence|BM|A|Yo|C|Aura de 3 m: 4d6 psíquico y empuja.
Summon Dragon|M|A|18 m|C|Un espíritu de dragón.
Tasha's Bubbling Cauldron|WM|A|1,5 m||Un caldero que produce pociones.
Power Word Fortify|BC|A|18 m||Repartís 120 PG temporales entre hasta seis criaturas.`;
const SPELL_NEW=`Látigo de espinas|Thorn Whip|0|t|DA|A|9 m||1d6 perforante y acercás al objetivo 3 m.
Castigo divino|Divine Smite|1|v|P|AA|Yo||Al impactar: +2d8 radiante (+1d8 contra infernales y no muertos).`;
{
 const byEn=new Map(SPELL_CAT.map(s=>[norm(s.en),s]));
 const T=t=>t==='A'?'1 acción':t==='AA'?'1 acción adicional':t==='R'?'1 reacción':t;
 for(const l of SPELL_EXT.split('\n')){ const [en,cls,t,range,fl,desc]=l.split('|'); const s=byEn.get(norm(en)); if(!s) continue;
  Object.assign(s,{classes:[...cls].map(c=>SPELL_CLASSES[c]),time:T(t),range,conc:fl.includes('C'),ritual:fl.includes('R'),desc}); }
 for(const l of SPELL_NEW.split('\n')){ const [name,en,lv,sc,cls,t,range,fl,desc]=l.split('|');
  SPELL_CAT.push({id:'spx-'+en.toLowerCase().replace(/[^a-z]+/g,'-'),name,en,level:+lv,school:SCHOOLS[sc],source:en==='Divine Smite'?'PHB24':'PHB14',classes:[...cls].map(c=>SPELL_CLASSES[c]),time:T(t),range,conc:fl.includes('C'),ritual:fl.includes('R'),desc,full:false}); }
}
/* Artífice en las listas del reglamento básico */
{
 const ART=['Acid Splash','Dancing Lights','Fire Bolt','Guidance','Light','Mage Hand','Mending','Message','Poison Spray','Prestidigitation','Ray of Frost','Resistance','Shocking Grasp','Spare the Dying','Alarm','Cure Wounds','Detect Magic','Disguise Self','Expeditious Retreat','Faerie Fire','False Life','Feather Fall','Grease','Identify','Jump','Longstrider','Purify Food and Drink','Sanctuary','Aid','Alter Self','Arcane Lock','Blur','Continual Flame','Darkvision','Enhance Ability','Enlarge/Reduce','Heat Metal','Invisibility','Lesser Restoration','Levitate','Magic Mouth','Magic Weapon','Protection from Poison','Rope Trick','See Invisibility','Spider Climb','Blink','Create Food and Water','Dispel Magic','Fly','Glyph of Warding','Haste','Protection from Energy','Revivify','Water Breathing','Water Walk','Arcane Eye','Fabricate','Freedom of Movement','Leomund\'s Secret Chest','Mordenkainen\'s Faithful Hound','Mordenkainen\'s Private Sanctum','Otiluke\'s Resilient Sphere','Stone Shape','Stoneskin','Animate Objects','Bigby\'s Hand','Creation','Greater Restoration','Wall of Stone'].map(norm);
 for(const s of SPELLS) if(ART.includes(norm(s.en))&&!s.classes.includes('Artífice')) s.classes.push('Artífice');
}
