// HIGHFLY N3 extension: playable upper chamber in the Golden Hondo.
// Local coordinates from donor HB. Shared records for rendering and physics.
export const UPPER={x:-4.15,w:2.35,z0:7.15,z1:-3.55,y0:2.10,y1:10.40,steps:46,landing:-4.08};
const L=UPPER;
export const HOLE={x0:L.x-L.w/2-.13,x1:L.x+L.w/2+.13,z0:L.z1,z1:4.10};
function rect(x0,x1,z0,z1,y,t,key){return {key,x:(x0+x1)/2,y:y-t/2,z:(z0+z1)/2,w:x1-x0,h:t,d:z1-z0}}
export function slabRecords(x0,x1,z0,z1,y,t,key){const h=HOLE;return [rect(x0,h.x0,z0,z1,y,t,key),rect(h.x1,x1,z0,z1,y,t,key),rect(h.x0,h.x1,z0,h.z0,y,t,key),rect(h.x0,h.x1,h.z1,z1,y,t,key)].filter(q=>q.w>0&&q.d>0)}
export function ceilingRecords(){return slabRecords(-13,13,-8.5,8.5,9.32,.12,'intCeil')}
export function clearCoffer(x,z){return x+.78>HOLE.x0&&x-.78<HOLE.x1&&z+.78>HOLE.z0&&z-.78<HOLE.z1}
export function upperRecords(){const out=slabRecords(-9.2857,9.2857,-4.8,4.8,L.y1,.20,'intFloor');
for(let i=0;i<L.steps;i++){const t=(i+1)/L.steps,top=L.y0+(L.y1-L.y0)*t,depth=(L.z0-L.z1)/L.steps;out.push({key:'woodDark',x:L.x,y:(top+L.y0-.06)/2,z:L.z0-(i+.5)*depth,w:L.w,h:top-L.y0+.06,d:depth+.012})}
for(const x of [-9.2857,9.2857])out.push({key:'redDark',x,y:11.65,z:0,w:.15,h:2.50,d:9.6});for(const z of [-4.8,4.8])out.push({key:'redDark',x:0,y:11.65,z,w:18.57,h:2.50,d:.15});
// Low rail around the open stair well, leaving top landing clear.
for(const x of [HOLE.x0-.035,HOLE.x1+.035])out.push({key:'red',x,y:10.84,z:(HOLE.z0+HOLE.z1)/2,w:.10,h:.88,d:HOLE.z1-HOLE.z0});out.push({key:'red',x:L.x,y:10.84,z:HOLE.z1+.05,w:HOLE.x1-HOLE.x0,h:.88,d:.10});
return out}
