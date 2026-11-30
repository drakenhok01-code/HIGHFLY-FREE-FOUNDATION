// Supplement the original geometry, not a second collision engine.
// The donor has a separate temple podium staircase, outside the 17-segment grand stair.
export function installGreekIntegrity(g,data){
 if(window.__hf650Greek)return window.__hf650Greek;
 const world=g.world,reg=data.e.registry.acropolis,grand=reg?.stair,pod=reg?.podium;
 if(!grand?.segs?.length||!pod||![pod.cx,pod.zS,pod.stairFootZ,pod.top,pod.stairW].every(Number.isFinite))throw Error('Plan de escaleras griego incompleto');
 const X=pod.cx,z0=pod.zS,z1=pod.stairFootZ,top=pod.top,hw=pod.stairW/2;
 for(let i=0;i<12;i++)world.stream(X,z1+.8,12);
 const nativeFloor=world.floorBelow.bind(world),nativeGround=world.groundHeight.bind(world),nativeResolve=world.resolveCapsule.bind(world),nativeWater=world.waterLevel.bind(world);
 // Donor podium tread height: exact authored geometry at the foot, not raw terrain height.
 const foot=nativeFloor(X,top+.1,z1+.72,40);
 if(!Number.isFinite(foot)||foot>=top-.4||top-foot>30)throw Error('Altura de pie del podio no válida: '+foot);
 const slope=(z)=>top+(foot-top)*Math.max(0,Math.min(1,(z-z0)/(z1-z0)));
 const inside=(x,z,margin=.15)=>Math.abs(x-X)<=hw-margin&&z>=z0-.22&&z<=z1+.35;
 const surface=(x,z)=>inside(x,z)?slope(z):null;
 let removed=0,filtered=0,recoveries=0;
 function filter(geo){if(!geo)return geo;const pos=geo.attributes.position,idx=geo.index,count=idx?.count??pos.count;if(!pos)return geo;const keep=[];let n=0;
  for(let i=0;i<count;i+=3){const ids=[idx?idx.getX(i):i,idx?idx.getX(i+1):i+1,idx?idx.getX(i+2):i+2];
   const tread=ids.every(j=>inside(pos.getX(j),pos.getZ(j),-.13)&&Math.abs(pos.getY(j)-slope(pos.getZ(j)))<.56);
   if(tread)n++;else keep.push(...ids)
  }if(!n)return geo;removed+=n;filtered++;if(!keep.length)return null;geo.setIndex(keep);return geo
 }
 // Filter the treads only inside the central stair corridor. Keep walls, rails and lateral meshes.
 for(const l of world.lazy){if(Math.abs(l.cx-X)>l.r+hw+2||l.cz+l.r<z0-1||l.cz-l.r>z1+1)continue;const build=l.build;l.build=()=>filter(build());}
 // Some podium BVHs may have been streamed for the foot-height probe. Rebuild only matching geometry.
 const oldSolids=[...world.solids];
 for(const s of oldSolids){if(!s.box||s.box.max.x<X-hw||s.box.min.x>X+hw||s.box.max.z<z0||s.box.min.z>z1)continue;
  const geo=s.bvh?.geometry;if(!geo)continue;const clone=geo.clone(),prior=removed,out=filter(clone);if(removed===prior){clone.dispose();continue}const at=world.solids.indexOf(s);if(at>=0)world.solids.splice(at,1);if(out)world.addGeometry(out)
 }
 world.groundHeight=(x,z)=>surface(x,z)??nativeGround(x,z);
 world.floorBelow=(x,y,z,d=60)=>{const s=surface(x,z);return s!=null&&s<=y+.01&&y-s<=d?s:nativeFloor(x,y,z,d)};
 world.waterLevel=(x,z)=>surface(x,z)!=null?-Infinity:nativeWater(x,z);
 world.resolveCapsule=(p,r,h,v)=>{const y=surface(p.x,p.z);if(y!=null&&p.y<y-.72&&p.y>=y-7){p.y=y+.025;recoveries++;return true}return nativeResolve(p,r,h,v)};
 // Actual native Player traverses every main-stair segment and separate podium staircase.
 function walk(x,a,b,floor){
  for(let i=0;i<10;i++)world.stream(x,a,8);
  const p=new g.player.constructor(world),y=floor(x,a);p.spawn(x,y+.025,a,b<a?Math.PI:0);p.grounded=true;
  const input={move:{x:0,y:1},look:{x:0,y:0},held:new Set(),pressed:new Set()},yaw=b<a?Math.PI:0,trace=[];
  let n=0,minY=Infinity,maxY=-Infinity;for(;n<3600&&Math.abs(p.pos.z-b)>.42;n++){world.stream(p.pos.x,p.pos.z,2);p.update(1/60,input,yaw);minY=Math.min(minY,p.pos.y);maxY=Math.max(maxY,p.pos.y);if(n%120===0)trace.push({z:p.pos.z,y:p.pos.y,x:p.pos.x,grounded:p.grounded});if(!Number.isFinite(p.pos.y)||p.state==='dead'||Math.abs(p.pos.x-x)>2.5)break;if((b<a&&p.pos.z<b)||(b>a&&p.pos.z>b))break}
  return {from:a,to:b,end:p.pos.z,y:p.pos.y,frames:n,minY,maxY,grounded:p.grounded,reached:Math.abs(p.pos.z-b)<.65,trace}
 }
 function probe(){const seg=grand.segs,topZ=seg[0].z0+.65,botZ=seg.at(-1).z1-.65;
  return {grandUp:walk(grand.x,botZ,topZ,world.groundHeight),grandDown:walk(grand.x,topZ,botZ,world.groundHeight),podiumUp:walk(X,z1-.16,z0+.16,world.groundHeight),podiumDown:walk(X,z0+.16,z1-.16,world.groundHeight),segments:seg.length,foot,top,removed,filtered,recoveries}
 }
 const api={probe,measure:()=>({foot,top,z0,z1,removed,filtered,recoveries,segments:grand.segs.length})};window.__hf650Greek=api;return api;
}
