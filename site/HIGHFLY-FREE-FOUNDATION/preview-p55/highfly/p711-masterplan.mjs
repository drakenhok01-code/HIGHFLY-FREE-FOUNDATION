// First executable planning stage, no GLB or terrain edits.
import {DESIGN} from './p711-registry.mjs';
const half=180, plaza=38, coreZones=['central','comercio','artesanal','residencial','defensa','religioso'];
const zoneDirs={central:[0,-1],comercio:[-1,0],artesanal:[1,0],residencial:[0,1],defensa:[0,0],religioso:[0,-1]};
function intersects(a,b){return Math.abs(a.x-b.x)<(a.width+b.width)/2+4&&Math.abs(a.z-b.z)<(a.depth+b.depth)/2+4}
function survey(H,x,z,w,d){let lo=Infinity,hi=-Infinity;for(let i=0;i<=4;i++)for(let j=0;j<=4;j++){const h=H(x-w/2+i*w/4,z-d/2+j*d/4);if(!Number.isFinite(h))return null;lo=Math.min(lo,h);hi=Math.max(hi,h)}return {lo,hi,relief:hi-lo}}
export function planCore({heightAt:H,blocked=()=>false,center=DESIGN.city.candidate}){
 const c=center,a=survey(H,c.x,c.z,76,76);if(!a||a.lo<1.5||a.relief>9||blocked(c.x,c.z,76,76))throw Error('Plaza parcel rejected');
 const guild=DESIGN.entries.find(e=>e.id==='guild-b'),plots=[{...guild,x:c.x,z:c.z,y:a.hi+1.8,plot:a,facing:1}],missing=[];
 const options=[];
 for(let x=-150;x<=150;x+=6)for(let z=-150;z<=150;z+=6){if(Math.abs(Math.abs(x)-Math.abs(z))<24)continue;const h=H(c.x+x,c.z+z);if(h>1.5&&h<60)options.push({x,z,h})}
 const entries=DESIGN.entries.filter(e=>e.id!=='guild-b'&&coreZones.includes(e.zone)&&!['city-wall-b','city-gate-b'].includes(e.id)).sort((a,b)=>b.width*b.depth-a.width*a.depth);
 for(const e of entries){
  const [vx,vz]=zoneDirs[e.zone],opts=options.map(o=>({...o,score:Math.abs(Math.hypot(o.x,o.z)-(e.zone==='defensa'?140:e.zone==='residencial'?115:75))*.3-(vx*o.x+vz*o.z)*.12})).sort((a,b)=>a.score-b.score);
  let p=null;
  for(const o of opts){const dx=o.x,dz=o.z,wx=e.width/2,wz=e.depth/2,x=c.x+dx,z=c.z+dz;
   if(Math.abs(dx)+wx>half-10||Math.abs(dz)+wz>half-10||Math.abs(dx)<plaza+wx+8&&Math.abs(dz)<plaza+wz+8||Math.abs(dx-dz)<wx+wz+12||Math.abs(dx+dz)<wx+wz+12)continue;
   const v={...e,x,z};if(plots.some(q=>intersects(v,q))||blocked(x,z,e.width,e.depth))continue;
   const s=survey(H,x,z,e.width+1,e.depth+1);if(!s||s.lo<1.5||s.relief>4.5)continue;
   p={...v,y:s.hi+.18,plot:s,facing:dz>0?-1:1};break
  }
  if(p)plots.push(p);else missing.push(e.code)
 }
 const gates=[[-1,-1,'granja'],[1,-1,'bosque'],[-1,1,'puerto'],[1,1,'mina']].map(([dx,dz,zone])=>({zone,x:c.x+dx*166,z:c.z+dz*166}));
 return {center:{x:c.x,z:c.z},plots,missing,gates,plaza:{x:c.x,z:c.z,y:a.hi+.2,width:76,depth:76},stage:'survey-only'}
}
// Sample longitudinal grade, preserving natural terrain. The resulting
// support heights require engineering review and native collision tests.
export function routeProfile(H,A,B,rail=false){
 const length=Math.hypot(B.x-A.x,B.z-A.z);if(!Number.isFinite(length)||length<1)throw Error('Invalid route');
 const n=Math.ceil(length/5),step=length/n,maxGrade=rail?.045:.12;
 const points=Array.from({length:n+1},(_,i)=>{const t=i/n,x=A.x+(B.x-A.x)*t,z=A.z+(B.z-A.z)*t,h=H(x,z);return {x,z,h,y:Math.max(h+.12,2.5)}});
 for(let i=1;i<=n;i++)points[i].y=Math.max(points[i].y,points[i-1].y-step*maxGrade);
 for(let i=n-1;i>=0;i--)points[i].y=Math.max(points[i].y,points[i+1].y-step*maxGrade);
 return {length,points,grade:Math.max(...points.slice(1).map((p,i)=>Math.abs(p.y-points[i].y)/step)),wetSamples:points.filter(p=>p.h<1.2).length,maxSupport:Math.max(...points.map(p=>p.y-p.h)),engineeringPending:true}
}
export function plazaPulse(distance,elapsed){return Math.max(0,Math.min(1,1-distance/38))*(.8+.2*Math.sin(elapsed*2.2))}
export function fountainJet(t,angle){const r=1+2.7*t;return {x:Math.cos(angle)*r,y:1.8+5.4*t-7*t*t,z:Math.sin(angle)*r}}
export function railSample(profile,distance){const t=Math.max(0,Math.min(1,distance/profile.length))*(profile.points.length-1),i=Math.min(profile.points.length-2,Math.floor(t)),f=t-i,a=profile.points[i],b=profile.points[i+1];return {x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f,z:a.z+(b.z-a.z)*f}}
