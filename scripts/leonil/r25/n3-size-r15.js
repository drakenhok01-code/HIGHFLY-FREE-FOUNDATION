import * as T from 'three';
// World units are metres. Normalize by family, not by thumbnail extent.
const rules=[
 [/bookcase|biblioteca|bookshelf|cabinet|wardrobe|armario/, 'h',2.05, .55, 2.55],
 [/shelves|shelf|estanter/, 'w',1.30,.35,2.60],
 [/chair|silla|throne|trono/, 'h',1.02,.62,2.0],
 [/stool|taburete/, 'h',.49,.25,.85],
 [/bench|banco|pew/, 'w',1.65,.7,4.2],
 [/bed|cama/, 'w',2.10,1.6,3.0],
 [/table|mesa|desk|escritorio|counter|mostrador|workbench/, 'w',1.75,.65,3.8],
 [/bottle|botella|potion|pocion|flask|frasco/, 'h',.27,.085,.50],
 [/cup|taza|mug|goblet|copa|tankard/, 'h',.14,.065,.25],
 [/plate|plato|bowl|cuenco/, 'w',.26,.10,.46],
 [/scroll|pergamino|book(?!case)|libro|blueprint|plano|mapa/, 'w',.30,.10,.65],
 [/candle|vela|candlestick/, 'h',.23,.06,.55],
 [/lantern|farol/, 'h',.42,.15,.82],
 [/barrel|barril|keg/, 'h',.85,.27,1.5],
 [/crate|caja|chest|cofre/, 'w',.82,.25,1.8],
 [/sword|espada|spear|lanza|axe|hacha|shield|escudo|bow|arco|hammer|martillo|dagger|daga/, 'm',.92,.16,2.5],
 [/fish|pescado/, 'm',.32,.08,.80],
 [/apple|manzana|cookie|galleta|berries|bayas/, 'm',.09,.025,.23],
 [/bread|pan|cheese|queso/, 'm',.30,.10,.65],
 [/gem|crystal|cristal|coin|moneda/, 'm',.15,.025,.55],
 [/anvil|yunque/, 'w',.70,.36,1.25],
 [/furnace|forge|horno|fragua/, 'h',1.65,.75,4],
 [/thermos|termo/, 'h',.29,.17,.43],
 [/mate(?!rial)/, 'h',.13,.06,.23],
 [/bucket|cubo|balde/, 'h',.38,.15,.75],
 [/basket|cesto|canasta/, 'w',.45,.15,.9],
 [/rope|cuerda/, 'w',.38,.10,.9],
 [/scarecrow|espantap/, 'h',1.8,1,2.7],
 [/tent|tienda/, 'h',2.2,1.2,4.2]
];
export function sizing(path,dim){if(String(path).startsWith('n3:r23-'))return {scale:1,policy:'research-metric'};if(String(path).startsWith('n3:r20-'))return {scale:1,policy:'exact-building-catalog'};if(String(path).startsWith('n3:r19-floor-emblem-'))return {scale:1,policy:'exact-building-catalog'};if(String(path).startsWith('n3:r18-rug-'))return {scale:1,policy:'exact-building-catalog'};if(/^n3:r17-(library|lantern)-/.test(path)||String(path).startsWith('n3:r16-guild-table-'))return {scale:1,policy:'exact-building-catalog'};let name=String(path).split('/').pop().toLowerCase().replace(/\.gltf$|\.glb$/,'').replace(/^n3:r\d+-/,'');if(/^(building_|wall|floor|roof|stairs|column|pillar|barrier|fence|arch_|ceiling|door|hex|path|tile|ship|boat|tree|mountain)/.test(name))return {scale:1,policy:'native-architecture'};
if(/bookcase|biblioteca|bookshelf/.test(name)){let h=/small|mini|low|half|short/.test(name)?1.25:2.15;return {scale:h/Math.max(dim.y,1e-6),policy:'canonical-height'}}
if(/lantern|farol|walllamp/.test(name)){let h=/street|standing|post/.test(name)?2.6:/mini/.test(name)?.20:/table/.test(name)?.36:/hanging/.test(name)?.72:.60;return {scale:h/Math.max(dim.y,1e-6),policy:'canonical-height'}}
if(/chair|silla/.test(name)&&!/throne|trono|stool|taburete/.test(name)){let h=/small|mini|child/.test(name)?.80:/large|noble|royal/.test(name)?1.13:1.05;return {scale:h/Math.max(dim.y,1e-6),policy:'canonical-height'}}
// Dungeon props have a consistent source scale within each family; use the same factor for decorated and plain variants.
let dungeon=/dungeon/i.test(path),isN3=String(path).startsWith('n3:');
if(dungeon&&!isN3){let exact=[[/^table_/, .80],[/^bookcase_/, .70],[/^bed_/, .70],[/^chair_large_/, .53],[/^chair$/, .85],[/^bench(?:_|$)/,.92],[/^shelf_/,.75],[/^barrel_large/,.48],[/^barrel_small/,.70],[/^bottle_/,.30]];let match=exact.find(([rx])=>rx.test(name));if(match)return {scale:match[1],policy:'family-metre',family:match[0].source}}
let rule=rules.find(r=>r[0].test(name));if(!rule)return {scale:1,policy:'native-review'};let [,axis,target,lo,hi]=rule;let actual=axis==='h'?dim.y:axis==='w'?Math.max(dim.x,dim.z):Math.max(dim.x,dim.y,dim.z);if(!Number.isFinite(actual)||actual<1e-6)return {scale:1,policy:'invalid'};
let factor=actual<lo||actual>hi?target/actual:1;
// Small/large remain distinct, decorated variants do not use total height as tabletop height.
if(factor!==1){if(/small|mini|pequen/.test(name))factor*=.78;if(/large|long|double|great|master/.test(name))factor*=1.20}
return {scale:factor,policy:'family-metre',family:rule[0].source}}
export function standardize(model,path){if(model.userData.hfStandardPath===path)return model;model.updateMatrixWorld(true);let b=new T.Box3().setFromObject(model),d=b.getSize(new T.Vector3()),r=sizing(path,d);if(r.scale!==1)model.scale.multiplyScalar(r.scale);model.updateMatrixWorld(true);model.userData.hfStandardPath=path;model.userData.hfScalePolicy=r.policy;model.userData.hfScaleFactor=r.scale;return model}
