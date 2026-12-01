import {terrainHeight,riverAt,waterSd,LAKE,ISLAND,PLACES} from './sakura/world/layout.js';import {smoothstep} from './sakura/lib/math.js';
export const SHIFT=1150, CORE=3072,REGION=8192,RES=1024;
export const places=PLACES.map((p,i)=>({...p,name:['Bruma del Alba','Valle Sakura','Puente Carmesí','Aldea de la Pagoda','Desfiladero de Bambú','Sendero Torii','Lago Sagrado'][i],z:p.z+SHIFT}));
export const lake={x:LAKE.x,z:LAKE.z+SHIFT,r:LAKE.r},island={x:ISLAND.x,z:ISLAND.z+SHIFT,r:ISLAND.r};
export function roadX(z,side=1){const r=riverAt(z-SHIFT);return r.x+side*(r.w+11)}
export const bridgeZ=[510,330,-300,-550];
export function rawHeight(x,z){const dz=z-SHIFT;let y=terrainHeight(x,dz);if(dz>-2040&&dz<260){const w=1-smoothstep(4,10,Math.min(Math.abs(x-roadX(z,1)),Math.abs(x-roadX(z,-1))));const r=riverAt(dz);const road=1.55+0.22*Math.sin(z*.016);if(w>0&&waterSd(x,dz)>1)y=y*(1-w)+road*w;}return y}
export function roadPaths(){return [-1,1].map(side=>Array.from({length:45},(_,i)=>{const z=1250-i*47;return [roadX(z,side),z]}))}
export function bridgeData(terrain){return bridgeZ.map(z=>{const a=roadX(z,-1),b=roadX(z,1),ya=terrain.heightAt(a,z),yb=terrain.heightAt(b,z);return {a,b,z,ya,yb,w:4.5,top:Math.max(ya,yb)+.75}})}
export function deckAt(b,x,z){if(x<b.a||x>b.b||Math.abs(z-b.z)>b.w/2-.12)return null;const t=(x-b.a)/(b.b-b.a);return b.ya*(1-t)+b.yb*t+.75*Math.sin(Math.PI*t)}
