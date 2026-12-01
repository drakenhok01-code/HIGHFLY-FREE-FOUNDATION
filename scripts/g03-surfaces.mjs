import * as THREE from 'three';
import {L} from './golden/layout.js';import {HB} from './golden/world/hall-body.js';
import {Player} from './game/player.js';
const offset=-L.pond.waterY, B=L.bridge,H=L.hall,C=H.center,S=HB.stair,F=HB.frontSteps;
const x0=B.north[0],za=B.north[2],zb=B.south[2],zc=(za+zb)/2,h=(zb-za)/2,R=(h*h+B.rise*B.rise)/(2*B.rise);
const sz=C[2]+HB.pod.hz,top=HB.pod.h;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
export function installGoldenSurfaces(world,terrain){
 const floor=world.floorBelow.bind(world),ground=world.groundHeight.bind(world),water=world.waterLevel.bind(world);
 function deck(x,z){if(Math.abs(x-x0)>B.width/2-.18||z<za||z>zb)return null;return offset+B.rise-R+Math.sqrt(Math.max(0,R*R-(z-zc)**2));}
 function stair(x,z){if(Math.abs(x-C[0])>S.hw-.12)return null;const lz=z-C[2];
 if(z>=sz-.15&&z<=sz+S.n*S.run)return offset+clamp(top-(z-sz)*S.rise/S.run,0,top);
 if(lz>=F.z0&&lz<=F.z0+F.n*F.run)return offset+top+(HB.floorY-top)*clamp(1-(lz-F.z0)/(F.n*F.run),0,1);
 return null}
 function podium(x,z){const lx=x-C[0],lz=z-C[2];if(Math.abs(lx)>HB.pod.hx-.02||Math.abs(lz)>HB.pod.hz+.02)return null;return offset+(Math.abs(lx)<HB.ver.x-.3&&Math.abs(lz)<HB.ver.z-.02?HB.floorY:top)}
 function surface(x,z){return deck(x,z)??stair(x,z)??podium(x,z)}
 // Physical proxy walls only at actual retaining edges, door/stair gap preserved.
 function box(cx,cy,cz,w,h,d){const g=new THREE.BoxGeometry(w,h,d);g.translate(cx,cy,cz);world.addGeometry(g)}
 const side=(HB.pod.hx-S.hw)/2;
 box(C[0]-S.hw-side,offset+top/2,sz-.16,side*2,top,.32);
 box(C[0]+S.hw+side,offset+top/2,sz-.16,side*2,top,.32);
 box(C[0],offset+top/2,C[2]-HB.pod.hz+.16,HB.pod.hx*2,top,.32);
 for(const x of [-HB.pod.hx,HB.pod.hx])box(C[0]+x,offset+top/2,C[2],.32,top,HB.pod.hz*2);
 // Bridge side rails as short boxes following the actual arch. No blockers over deck.
 for(const sign of [-1,1])for(let z=za+.45;z<zb;z+=.9){const y=deck(x0,z);if(y!==null)box(x0+sign*(B.width/2-.09),y+.48,z,.14,.96,.92)}
 for(const t of L.trees){const [x,z]=t.at,y=terrain.heightAt(x,z);if(Number.isFinite(y))world.addCapsule([x,y,z],[x,y+Math.min(t.h*.55,5),z],Math.max(.12,t.h*.035))}
 world.floorBelow=(x,y,z,d=60)=>{const v=surface(x,z),f=floor(x,y,z,d);return v!==null&&v<=y+.06&&y-v<=d?Math.max(v,f??-Infinity):f};
 // Only bridge deck and main stair can act like a smooth terrain slope. Platforms use floorBelow.
 world.groundHeight=(x,z)=>deck(x,z)??stair(x,z)??ground(x,z);
 world.waterLevel=(x,z)=>surface(x,z)!==null?-Infinity:water(x,z);
 const spawn={x:10,z:42,y:ground(10,42)};
 const adapter={worldId:'golden-temple-reborn-g03',heightAt:(x,z)=>terrain.heightAt(x,z),surfaceAt:(x,z)=>surface(x,z)??ground(x,z),waterDepthAt:(x,z)=>Math.max(0,-terrain.heightAt(x,z)),spawnSafe:()=>({...spawn}),resolveCollision:(...a)=>world.resolveCapsule(...a)};
 function run(a,b){const [ax,az]=a,[bx,bz]=b,dir=Math.atan2(bx-ax,bz-az),p=new Player(world);for(let i=0;i<8;i++)world.stream(ax,az,8);p.spawn(ax,adapter.surfaceAt(ax,az)+.025,az,dir);p.grounded=true;const input={move:{x:0,y:1},look:{x:0,y:0},held:new Set(),pressed:new Set()};let frames=0,maxY=p.pos.y,minY=p.pos.y;const total=Math.hypot(bx-ax,bz-az);while(frames++<1800){const dist=Math.hypot(p.pos.x-bx,p.pos.z-bz);if(dist<.5)break;world.stream(p.pos.x,p.pos.z,2);p.update(1/60,input,dir);maxY=Math.max(maxY,p.pos.y);minY=Math.min(minY,p.pos.y);if(!Number.isFinite(p.pos.y)||p.state==='dead')break;if((p.pos.x-ax)*Math.sin(dir)+(p.pos.z-az)*Math.cos(dir)>total+.5)break}const distance=Math.hypot(p.pos.x-bx,p.pos.z-bz);return {start:a,target:b,end:[+p.pos.x.toFixed(3),+p.pos.y.toFixed(3),+p.pos.z.toFixed(3)],seconds:+(frames/60).toFixed(2),error:+distance.toFixed(3),minY:+minY.toFixed(3),maxY:+maxY.toFixed(3),reached:distance<.75,alive:p.state!=='dead'};}
 function walkProbe(){return {up:run([10,25],[10,7]),down:run([10,7],[10,25]),hallUp:run([10,sz+S.n*S.run+.3],[10,sz-.55]),hallDown:run([10,sz-.55],[10,sz+S.n*S.run+.3]),entry:run([10,42],[10,35]),plaza:run([10,4],[10,-3])}}
 return {spawn,adapter,walkProbe};
}
