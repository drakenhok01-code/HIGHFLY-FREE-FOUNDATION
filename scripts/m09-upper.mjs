// M1.1: shared geometry records; two rear-left flights and a level turning landing.
// Uniform overall enlargement plus upper-body vertical expansion (baked mesh and physics).
export const HALL_SCALE=1.08,UPPER_STRETCH=1.35;
export const heightMap=y=>y<=10.4?y:10.4+(y-10.4)*UPPER_STRETCH;
export const UPPER={y0:2.10,y1:10.40,w:2.12,steps:23,flights:[{x:-7.65,z0:1.6,z1:-5.7,y0:2.1,y1:6.25},{x:-4.55,z0:-5.7,z1:1.2,y0:6.25,y1:10.4}],landingZ:-6.2,exitZ:1.85};
const L=UPPER;
export const HOLE={x0:-5.74,x1:-3.36,z0:-5.85,z1:1.2};
function rect(x0,x1,z0,z1,y,t,key){return {key,x:(x0+x1)/2,y:y-t/2,z:(z0+z1)/2,w:x1-x0,h:t,d:z1-z0}}
export function slabRecords(x0,x1,z0,z1,y,t,key){const h={x0:Math.max(x0,HOLE.x0),x1:Math.min(x1,HOLE.x1),z0:Math.max(z0,HOLE.z0),z1:Math.min(z1,HOLE.z1)};return [rect(x0,h.x0,z0,z1,y,t,key),rect(h.x1,x1,z0,z1,y,t,key),rect(h.x0,h.x1,z0,h.z0,y,t,key),rect(h.x0,h.x1,h.z1,z1,y,t,key)].filter(q=>q.w>0&&q.d>0)}
export function ceilingRecords(){return slabRecords(-13,13,-8.5,8.5,9.32,.12,'intCeil')}
export function clearCoffer(x,z){return x+.78>HOLE.x0&&x-.78<HOLE.x1&&z+.78>HOLE.z0&&z-.78<HOLE.z1}
export function keepColumn(x,z){return !(x<0&&z===-5.8)}
export function upperRecords(){const out=slabRecords(-9.2857,9.2857,-4.8,4.8,L.y1,.20,'intFloor');
out.push(rect(-8.82,-3.38,-6.84,-5.69,6.25,.25,'woodDark'));
for(const f of L.flights){const depth=Math.abs(f.z1-f.z0)/L.steps;for(let i=0;i<L.steps;i++){const t=(i+1)/L.steps,top=f.y0+(f.y1-f.y0)*t;out.push({key:'woodDark',x:f.x,y:(top+2.04)/2,z:f.z0+(f.z1-f.z0)*(i+.5)/L.steps,w:L.w,h:top-2.04,d:depth+.012})}}
for(const x of [-9.2857,9.2857])out.push({key:'redDark',x,y:11.65,z:0,w:.15,h:2.50,d:9.6});for(const z of [-4.8,4.8])out.push({key:'redDark',x:0,y:11.65,z,w:18.57,h:2.50,d:.15});
for(const x of [HOLE.x0-.035,HOLE.x1+.035])out.push({key:'red',x,y:10.84,z:(-4.8+HOLE.z1)/2,w:.10,h:.88,d:HOLE.z1+4.8});
return out}
