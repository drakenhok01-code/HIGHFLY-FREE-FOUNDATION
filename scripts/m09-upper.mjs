// M1.2 Imperial Y: symmetrical lower arms, common landing and upper stem.
// Shared geometry for collision and rendering. Original fantasy design, not historical claim.
export const HALL_SCALE=1.08,UPPER_STRETCH=1.35;
export const heightMap=y=>y<=10.4?y:10.4+(y-10.4)*UPPER_STRETCH;
export const ALTAR={x:0,z:.35,w:6.8,d:2.8};
export const UPPER={y0:2.10,y1:10.40,w:2.18,steps:23,flights:[{id:'Left',x:-6.6,z0:3.25,z1:-3.05,y0:2.1,y1:6.25},{id:'Right',x:6.6,z0:3.25,z1:-3.05,y0:2.1,y1:6.25},{id:'Stem',x:0,z0:-3.05,z1:3.15,y0:6.25,y1:10.4}],landingZ:-3.78,exitZ:3.88};
const L=UPPER;
export const HOLE={x0:-1.23,x1:1.23,z0:-3.10,z1:3.15};
function rect(x0,x1,z0,z1,y,t,key){return {key,x:(x0+x1)/2,y:y-t/2,z:(z0+z1)/2,w:x1-x0,h:t,d:z1-z0}}
export function slabRecords(x0,x1,z0,z1,y,t,key){const h={x0:Math.max(x0,HOLE.x0),x1:Math.min(x1,HOLE.x1),z0:Math.max(z0,HOLE.z0),z1:Math.min(z1,HOLE.z1)};return [rect(x0,h.x0,z0,z1,y,t,key),rect(h.x1,x1,z0,z1,y,t,key),rect(h.x0,h.x1,z0,h.z0,y,t,key),rect(h.x0,h.x1,h.z1,z1,y,t,key)].filter(q=>q.w>0&&q.d>0)}
export function ceilingRecords(){return slabRecords(-13,13,-8.5,8.5,9.32,.12,'intCeil')}
export function clearCoffer(x,z){return x+.78>HOLE.x0&&x-.78<HOLE.x1&&z+.78>HOLE.z0&&z-.78<HOLE.z1}
export function keepColumn(x,z){return Math.abs(x)>8.5}
export function upperRecords(){const out=slabRecords(-9.2857,9.2857,-4.8,4.8,L.y1,.20,'intFloor');
out.push(rect(-7.78,7.78,-4.55,-3.04,6.25,.25,'woodDark'));
for(const f of L.flights){const depth=Math.abs(f.z1-f.z0)/L.steps;for(let i=0;i<L.steps;i++){const t=(i+1)/L.steps,top=f.y0+(f.y1-f.y0)*t;out.push({key:'woodDark',x:f.x,y:top-.12,z:f.z0+(f.z1-f.z0)*(i+.5)/L.steps,w:L.w,h:.24,d:depth+.018})}}
for(const x of [-9.2857,9.2857])out.push({key:'redDark',x,y:11.65,z:0,w:.15,h:2.50,d:9.6});for(const z of [-4.8,4.8])out.push({key:'redDark',x:0,y:11.65,z,w:18.57,h:2.50,d:.15});
// rails around the opening, and rear edge of the mid landing.
for(const x of [HOLE.x0-.055,HOLE.x1+.055])out.push({key:'red',x,y:10.84,z:(HOLE.z0+HOLE.z1)/2,w:.10,h:.88,d:HOLE.z1-HOLE.z0});
out.push({key:'red',x:0,y:10.84,z:HOLE.z0-.055,w:2.46,h:.88,d:.10});
out.push({key:'red',x:0,y:6.69,z:-4.49,w:15.56,h:.88,d:.10});
for(const x of [-4.8,4.8])out.push({key:'red',x,y:6.69,z:-3.10,w:2.0,h:.88,d:.10});
return out}
