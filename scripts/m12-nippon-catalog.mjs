// NIPPON architectural catalog: historical inspiration, original HIGHFLY designs.
// Source facts are paraphrased; no external images, plans or textures redistributed.
export const SOURCES={
horyuji:{name:'Hōryū-ji',url:'https://whc.unesco.org/en/list/660/',lesson:'Entramados de madera, crujías, columnas y ménsulas bajo cubiertas pesadas.'},
himeji:{name:'Himeji-jō',url:'https://whc.unesco.org/en/list/661/',lesson:'Volúmenes escalonados, yeso blanco, techumbres múltiples y conjunto defensivo.'},
kyoto:{name:'Kyoto histórico',url:'https://whc.unesco.org/en/list/688/',lesson:'Arquitectura religiosa y secular y jardines integrados.'},
shishinden:{name:'Shishinden · Palacio Imperial de Kyoto',url:'https://kyoto-gosho.kunaicho.go.jp/en/building/2A1',lesson:'Sala ceremonial axial, núcleo moya, galerías hisashi, madera natural y cubierta irimoya.'},
traditions:{name:'JNTO · Templos y santuarios',url:'https://www.japan.travel/en/guide/shrine-and-temple-traditions/',lesson:'Torii para santuarios sintoístas; sanmon para templos budistas.'},
leon:{name:'Golden Temple · Leon Lin',url:'https://github.com/Leonxlnx/golden-temple/tree/97fd9ec35ee5c0f02769addb4e35cb5e22f951dd',lesson:'Implementación procedural MIT: cubiertas, ménsulas, tallados y materiales.'}};
export const TIERS={T1:{name:'Mediano',footprint:1,detail:1},T2:{name:'Grande',footprint:1.30,detail:1.15},T3:{name:'Monumental',footprint:1.65,detail:1.3}};
const f=(name,refs,roof,palette,rooms,access,detail)=>({name,refs,roof,palette,rooms,access,detail});
export const FAMILIES={
hondo:f('Templo imperial',['horyuji','shishinden','leon'],'Irimoya + mokoshi','Bermellón, oro envejecido, teja oscura',['Nave','Altar del Fénix','Archivo superior'],'Y ceremonial interior: dos brazos, descanso y tramo común','Columnas torneadas, tallado, artesonado y galerías'),
dojo:f('Dojo',['kyoto','leon'],'Kirizuma / irimoya sobrio','Madera natural, negro, bronce',['Entrenamiento','Armería','Descanso'],'Entrada frontal despejada','Vigas, celosías y tatami'),
pavilion:f('Pabellón ceremonial',['shishinden','leon'],'Irimoya','Madera, rojo moderado, oro selectivo',['Sala de consejo','Veranda'],'Escalones frontales','Carpintería y paneles florales'),
pagoda:f('Pagoda de cinco niveles',['horyuji','leon'],'Cinco cubiertas con sori','Rojo, teja oscura, bronce',['Cinco niveles jugables HIGHFLY'],'Escaleras interiores','Aleros, ménsulas, sōrin'),
castle:f('Castillo del Shogun',['himeji'],'Tenshu + frontones','Yeso blanco, piedra, madera oscura',['Recepción','Armería','Archivo','Consejo','Salón del Fénix'],'Acceso de piedra y escaleras interiores','Ishigaki, torres y vanos defensivos'),
tower:f('Yagura',['himeji'],'Cubierta escalonada','Piedra, blanco, madera',['Vigilancia','Guardia'],'Acceso interior','Aleros y estructura defensiva'),
cherry:f('Santuario del Cerezo',['traditions','kyoto','leon'],'Cubierta ceremonial','Bermellón, madera y piedra',['Santuario','Ofrendas','Galerías'],'Torii y senderos','Árbol, faroles, puentes y relieves'),
gate:f('Puerta monumental',['himeji','traditions'],'Romon / sanmon según recinto','Madera y teja',['Paso'],'Paso libre','Ménsulas y remates'),
torii:f('Torii',['traditions'],'Kasagi','Bermellón o madera',['Umbral'],'Paso libre','Pilares y dintel'),
bridge:f('Puente Hashi',['kyoto','leon'],'Sin cubierta / variante cubierta','Madera, rojo y bronce',['Tablero'],'Dos orillas conectadas','Pasamanos curvo y giboshi'),
house:f('Casa machiya',['kyoto'],'Kirizuma','Madera, yeso, teja',['Habitación','Área de trabajo','Patio opcional'],'Entrada frontal','Entramado y aleros'),
shop:f('Comercio machiya',['kyoto'],'Kirizuma + marquesina','Madera, yeso, bronce',['Venta','Depósito'],'Entrada frontal','Mostrador, celosías, mercancías'),
workshop:f('Taller artesanal',['kyoto'],'Kirizuma','Madera, piedra, hierro',['Trabajo','Depósito'],'Acceso amplio','Herramientas, mostrador y entramado'),
garden:f('Jardín ceremonial',['kyoto','leon'],'No aplica','Piedra, grava, vegetación',['Senderos','Estanque','Contemplación'],'Circuito abierto','Faroles Kasuga, piedras y árboles')};
export function familyOf(b){if(b.id==='temple')return 'hondo';if(b.id==='dojo')return 'dojo';if(b.id.startsWith('island')||b.id==='forest-shrine')return 'cherry';if(b.type==='temple')return 'pavilion';return b.type}
export function catalogFor(plan){const counts={};for(const b of plan.buildings){const k=familyOf(b);if(!FAMILIES[k])throw Error('Nippon family '+k);counts[k]=(counts[k]||0)+1}counts.gate=plan.gates.length;counts.torii=plan.torii.length;return {version:'M1.2',sources:SOURCES,tiers:TIERS,families:FAMILIES,counts,scope:'Familias y tamaños paramétricos de diseño; no representan 42 modelos independientes ya fabricados. Escalera Y y pisos explorables son ficción HIGHFLY.'}}
