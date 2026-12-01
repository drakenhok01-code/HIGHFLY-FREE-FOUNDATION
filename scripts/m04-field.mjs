// HIGHFLY original geography. No donor map or external assets.
export const CORE=3072,REGION=8192,RES=1024,SHIFT=0;
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t;
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
export function rng(seed){let s=seed>>>0;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296}}
const hash=(x,z)=>{let n=Math.imul(x,374761393)^Math.imul(z,668265263);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295};
function noise(x,z){const a=Math.floor(x),b=Math.floor(z),u=smooth(0,1,x-a),v=smooth(0,1,z-b);return mix(mix(hash(a,b),hash(a+1,b),u),mix(hash(a,b+1),hash(a+1,b+1),u),v)}
function fb(x,z){return .57*noise(x,z)+.28*noise(x*2.13+7,z*2.13-5)+.15*noise(x*4.1-9,z*4.1+8)}
export function riverAt(z){return {x:85+72*Math.sin(z*.0027)+26*Math.sin(z*.006),w:22+6*Math.sin(z*.0042),v:100}}
export const lake={x:70,z:-910,r:164},island={x:55,z:-935,r:41};
export const sites=[{id:'capital',name:'Capital del Shogun',x:-160,z:410,w:158,d:140,y:4,kind:'Castillo, murallas y barrios'},{id:'shrine',name:'Santuario Celestial',x:-190,z:-420,w:96,d:90,y:6,kind:'Templo, pagoda y jardines'},{id:'village',name:'Aldea de los Artesanos',x:230,z:40,w:104,d:85,y:4,kind:'Casas y talleres'},{id:'farm',name:'Campos de Inari',x:-130,z:850,w:105,d:94,y:3.5,kind:'Arrozales y granjas'},{id:'fortress',name:'Fortaleza del Samurai',x:275,z:670,w:92,d:86,y:5,kind:'Dojo y torres'},{id:'sakura',name:'Bosque de los Kami',x:-170,z:40,w:65,d:65,y:3.5,kind:'Cerezos y torii'}];
export const places=[...sites.map(s=>({...s,x:s.x,z:s.z+s.d/2+14})),{id:'lake',name:'Lago del Sol Naciente',x:-125,z:-910,kind:'Mirador y puente hacia la isla'},{id:'island',name:'Isla del Árbol Sagrado',x:38,z:-916,kind:'Cerezo ancestral · recinto ceremonial'}];
export function roadX(z,side=1){const r=riverAt(z),base=r.x+side*(r.w+16);const detour=smooth(-610,-755,z)*smooth(-1260,-1100,z);return mix(base,side<0?-125:265,detour)}
export const bridgeZ=[410,40,670,-420];export const gardenPond={x:-220,z:-390,r:9,level:5};
export function waterSd(x,z){const r=riverAt(z),channel=Math.abs(x-r.x)-r.w,lsd=Math.max(Math.hypot(x-lake.x,z-lake.z)-lake.r,island.r-Math.hypot(x-island.x,z-island.z));const water=Math.min(channel,lsd),di=Math.hypot(x-island.x,z-island.z);return di<island.r?Math.max(water,island.r-di):water}
const distanceRect=(x,z,s)=>Math.max(Math.abs(x-s.x)-s.w/2,Math.abs(z-s.z)-s.d/2);
export function connector(s){const side=s.x<riverAt(s.z).x?-1:1,z=s.z+s.d/2+14;return [[s.x,z],[roadX(z,side),z]]}
export function rawHeight(x,z){const sd=waterSd(x,z),r=riverAt(z),a=fb(x*.007,z*.007),m=fb(x*.0024+4,z*.0024-9);let y=sd<0?-Math.min(5.5,.22+(-sd)*.16):.35+2.9*smooth(0,22,sd)+(a-.5)*1.4*smooth(0,14,sd)+smooth(58,390,Math.abs(x-r.x))*(60+220*m)+smooth(1100,1750,Math.abs(z))*(25+75*m);
if(sd>0){const dx=Math.min(Math.abs(x-roadX(z,1)),Math.abs(x-roadX(z,-1)));y=mix(y,3.1+(a-.5)*.22,1-smooth(4,13,dx));for(const s of sites){const d=distanceRect(x,z,s);y=mix(y,s.y,1-smooth(10,34,d));const [p,q]=connector(s);const d2=Math.hypot(x-clamp(x,Math.min(p[0],q[0]),Math.max(p[0],q[0])),z-p[1]);y=mix(y,3.1,1-smooth(4,12,d2));}}
if(sd>0)y=mix(y,4.1,1-smooth(9,24,Math.hypot(x+125,z+910)));if(Math.hypot(x-island.x,z-island.z)<island.r-3)y=mix(y,3.2,1-smooth(island.r-9,island.r-3,Math.hypot(x-island.x,z-island.z)));const gp=Math.hypot(x-gardenPond.x,z-gardenPond.z);if(gp<gardenPond.r+4)y=mix(3.85,y,smooth(5,gardenPond.r+4,gp));// Cut the causeway corridor under the bridge; keep both landing heights and smooth banks.
if(x>=-134&&x<=39){const t=clamp((x+125)/155,0,1),lateral=1-smooth(8,19,Math.abs(z+916)),end=smooth(-134,-125,x)*(1-smooth(30,39,x));const ceiling=mix(4.1,3.2,t)-.75*Math.sin(Math.PI*t);y=mix(y,Math.min(y,ceiling),lateral*end)}return y}
export function roadPaths(){return [...[-1,1].map(side=>Array.from({length:38},(_,i)=>{const z=1250-i*65;return [roadX(z,side),z]})),...sites.map(connector),[[-125,-916],[-125,-910]],[[30,-916],[42,-916],[42,-899]]]}
export function bridgeData(terrain){const all=bridgeZ.map(z=>{const a=roadX(z,-1),b=roadX(z,1),ya=terrain.heightAt(a,z),yb=terrain.heightAt(b,z);return {a,b,z,ya,yb,w:5,top:Math.max(ya,yb)+1.2}});const a=gardenPond.x-13,b=gardenPond.x+13,z=gardenPond.z;all.push({a,b,z,ya:terrain.heightAt(a,z),yb:terrain.heightAt(b,z),w:3.5,top:7,garden:true});all.push({a:-125,b:30,z:-916,ya:terrain.heightAt(-125,-916),yb:terrain.heightAt(30,-916),w:6,top:7,sacred:true});return all}
export function deckAt(b,x,z){if(x<b.a||x>b.b||Math.abs(z-b.z)>b.w/2-.12)return null;const t=(x-b.a)/(b.b-b.a);return mix(b.ya,b.yb,t)+1.2*Math.sin(Math.PI*t)}
export function inSite(x,z,pad=8){return sites.some(s=>distanceRect(x,z,s)<pad)}
