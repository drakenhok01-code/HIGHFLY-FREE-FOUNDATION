// Supplement the original geometry, not a second collision engine.
// The donor has a separate temple podium staircase, outside the 17-segment grand stair.
export function installGreekIntegrity(g,data,portal){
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
 const topLanding=grand.segs[0],joinEnd=Math.max(z1+.8,topLanding.z1+.38),joinStart=z1-.025;
 // The old donor skips the top landing when forecourt paving is enabled. Its
 // terrain-height mask can leave a green gap at the lip of the podium staircase.
 const joinMin=Math.min(X-hw+.15,grand.x-topLanding.w/2+.35),joinMax=Math.max(X+hw-.15,grand.x+topLanding.w/2-.35),upperHalf=hw-.15,upperStart=z0-2.15;
 const inJoin=(x,z)=>x>=joinMin&&x<=joinMax&&z>=joinStart&&z<=joinEnd;
 const inUpper=(x,z)=>Math.abs(x-X)<=upperHalf&&z>=upperStart&&z<=z0+.015;
 const joinY=z=>foot+(topLanding.y0-foot)*Math.max(0,Math.min(1,(z-z1)/Math.max(.1,joinEnd-z1)));
 const surface=(x,z)=>inside(x,z)?slope(z):inUpper(x,z)?top:inJoin(x,z)?joinY(z):null;
 // Visible matching native marble geometry, not an invisible collision bridge.
 const ring=portal.children.find(c=>c.geometry?.type==='TorusGeometry'),glyph=portal.children.find(c=>c.isInstancedMesh);
 if(!ring||!glyph)throw Error('No existing mesh constructors for masonry');
 const Mesh=ring.constructor,Box=glyph.geometry.constructor,scene=g.pipe.scene;
 let marble=null;for(const root of data.e.moduleRoots.acropolis??[]){root.traverse(o=>{if(!marble&&o.isMesh&&!Array.isArray(o.material)&&o.material?.isShaderMaterial&&/acro:(?:paving|tread)\|/.test(o.name))marble=o.material})}
 if(!marble)throw Error('Missing native Greek marble shader');
 const masonry=new portal.constructor();masonry.name='HF653_MARBLE_STAIR_BATCHES';let slabs=0;const sectors=new Map();
 function slab(cx,cz,width,length,y){const geo=new Box(width,.32,length),p=geo.attributes.position,A=p.constructor;
  if(marble.vertexColors)geo.setAttribute('color',new A(new Float32Array(p.count*3).fill(.92),3));
  if(marble.defines?.HF_AUX)geo.setAttribute('aux',new A(new Float32Array(p.count*4),4));
  geo.translate(cx,y-.16+.012,cz);const key=Math.floor(cz/10);if(!sectors.has(key))sectors.set(key,[]);sectors.get(key).push(geo);slabs++;
 }
 // Narrow continuous platform, extend into the landing by 38cm; leave both
 // cheek walls and surrounding architecture untouched.
 const rows=Math.max(1,Math.ceil((joinEnd-joinStart)/.62));
 for(let i=0;i<rows;i++){const a=joinStart+(joinEnd-joinStart)*i/rows,b=joinStart+(joinEnd-joinStart)*(i+1)/rows;for(let j=0;j<12;j++){const width=(joinMax-joinMin)/12;slab(joinMin+(j+.5)*width,(a+b)/2,width-.008,b-a-.008,joinY((a+b)/2))}}
 // A small real marble lip across the upper arrival, where the old analytical
 // grand stair could report the low forecourt below the temple floor.
 for(let j=0;j<4;j++){const width=upperHalf*2/4;slab(X-upperHalf+(j+.5)*width,(upperStart+z0)/2,width-.008,z0-upperStart+.03,top)}
 // Add narrow matching stone lips at every authored segment boundary. They
 // sit below the nosing and do not introduce a new invisible collision surface.
 let seams=0;for(let i=1;i<grand.segs.length;i++){const a=grand.segs[i-1],b=grand.segs[i],z=b.z0;if(Math.abs(a.z1-z)>.05)continue;const y=Math.min(a.y1,b.y0)-.035,width=Math.min(a.w,b.w)-.32;if(width<=0)continue;
  for(let j=0;j<8;j++){const part=width/8;slab(grand.x-width/2+(j+.5)*part,z,part-.008,.24,y);seams++}}
 // Batch only identical native marble shader attributes, preserve world
 // coordinates, normals, UVs, color, aux, all indices and triangle counts.
 const Geometry=Object.getPrototypeOf(Box.prototype).constructor;let triangles=0;
 for(const [sector,parts] of sectors){const merged=new Geometry(),attrs=Object.keys(parts[0].attributes),count=parts.reduce((a,p)=>a+p.attributes.position.count,0);
  for(const name of attrs){const a=parts[0].attributes[name],ArrayType=a.array.constructor,combined=new ArrayType(count*a.itemSize);let offset=0;for(const geo of parts){const at=geo.attributes[name];if(!at||at.itemSize!==a.itemSize)throw Error('Masonry attribute mismatch '+name);combined.set(at.array,offset);offset+=at.array.length}merged.setAttribute(name,new a.constructor(combined,a.itemSize,a.normalized))}
  const index=[];let offset=0;for(const geo of parts){for(let i=0;i<geo.index.count;i++)index.push(geo.index.getX(i)+offset);offset+=geo.attributes.position.count;geo.dispose()}merged.setIndex(index);triangles+=index.length/3;merged.computeBoundingBox();merged.computeBoundingSphere();const mesh=new Mesh(merged,marble);mesh.name='HF653_MARBLE_'+sector;mesh.frustumCulled=true;masonry.add(mesh)
 }
 const batches=masonry.children.length;if(triangles!==slabs*12||batches>=slabs/4)throw Error('Marble batch parity failure');
 scene.add(masonry);masonry.updateWorldMatrix(true,true);
 let joinDraws=0;for(const m of masonry.children)m.onAfterRender=(renderer,sc)=>{if(sc===scene)joinDraws++};
 let removed=0,filtered=0,recoveries=0,landingRemoved=0,passageMeshes=0,passageFaces=0,passageFragments=0;
 // R6 contact evidence: a long wall collider crosses the level-2 bastion corridor.
 // Identify by actual world vertices, not a mutable BVH array index. Cut a local opening,
 // preserving the remainder of each triangle even when its vertices lie far outside.
 const obstruction=grand.segs.find(s=>s.bastion&&Math.abs(s.y0-20.7)<.04&&Math.abs(s.z0-53.91)<.1);
 if(!obstruction)throw Error('R6 bastion geometry changed');
 const fingerprint=[[-158.752,22.25,62.188],[28.633,22.25,59.817],[28.428,22.25,54.701]];
 const bounds=[{axis:0,value:grand.x-3.65,sign:1},{axis:0,value:grand.x+3.65,sign:-1},{axis:1,value:obstruction.y0-.48,sign:1},{axis:1,value:obstruction.y0+2.45,sign:-1},{axis:2,value:obstruction.z0-.75,sign:1},{axis:2,value:obstruction.z1+.75,sign:-1}];
 const vAt=(p,i)=>[p.getX(i),p.getY(i),p.getZ(i)];
 function hasFingerprint(p){
  let mask=0;for(let i=0;i<p.count&&mask!==7;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);for(let j=0;j<3;j++){if(mask&(1<<j))continue;const f=fingerprint[j];if(Math.abs(x-f[0])<.055&&Math.abs(y-f[1])<.055&&Math.abs(z-f[2])<.055)mask|=1<<j}}return mask===7;
 }
 function cutPolygon(poly,plane){
  const inside=[],outside=[],dist=v=>(v[plane.axis]-plane.value)*plane.sign;
  for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],da=dist(a),db=dist(b),ina=da>=-1e-7,inb=db>=-1e-7;
   (ina?inside:outside).push(a);
   if(ina!==inb){const t=da/(da-db),v=a.map((x,k)=>x+(b[k]-x)*t);inside.push(v);outside.push(v)}
  }return {inside,outside};
 }
 function cutTriangle(v){
  let p=v;const outside=[];
  for(const plane of bounds){if(p.length<3)break;const split=cutPolygon(p,plane);if(split.outside.length>=3)outside.push(split.outside);p=split.inside}
  return p.length>=3?outside:null
 }
 function openPassage(geo){
  const p=geo.attributes.position;if(!p||!hasFingerprint(p))return geo;
  const idx=geo.index,count=idx?.count??p.count,xyz=[];let n=0,fragments=0;
  const emit=(a,b,c)=>{const u=b.map((x,i)=>x-a[i]),v=c.map((x,i)=>x-a[i]);const area=Math.hypot(u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]);if(area>1e-7){xyz.push(...a,...b,...c);return 1}return 0};
  for(let i=0;i<count;i+=3){const tri=[0,1,2].map(j=>vAt(p,idx?idx.getX(i+j):i+j)),parts=cutTriangle(tri);if(parts===null){emit(...tri);continue}n++;for(const poly of parts)for(let j=1;j<poly.length-1;j++)fragments+=emit(poly[0],poly[j],poly[j+1])}
  if(!n)throw Error('Matched obstruction but passage did not intersect');
  const out=new geo.constructor();out.setAttribute('position',new p.constructor(new Float32Array(xyz),3));geo.dispose();passageMeshes++;passageFaces+=n;passageFragments+=fragments;removed+=n;
  console.info('P650_BASTION_OPEN '+JSON.stringify({n,fragments,opening:bounds}));return out;
 }
 const landings=grand.segs.filter(s=>s.kind!=='flight');
 const onLandingSlab=(pos,ids)=>landings.some(s=>ids.every(j=>Math.abs(pos.getX(j)-grand.x)<=s.w/2+.12&&pos.getZ(j)>=s.z0-.18&&pos.getZ(j)<=s.z1+.18&&pos.getY(j)>=s.y0-.42&&pos.getY(j)<=s.y0+.075));
 const intersectsLanding=(x,z,r)=>landings.some(s=>Math.abs(x-grand.x)<=r+s.w/2+1&&z+r>=s.z0-.3&&z-r<=s.z1+.3);
 function filter(geo){if(!geo)return geo;geo=openPassage(geo);const pos=geo.attributes.position;if(!pos)return geo;const idx=geo.index,count=idx?.count??pos.count,keep=[];let n=0;
  for(let i=0;i<count;i+=3){const ids=[idx?idx.getX(i):i,idx?idx.getX(i+1):i+1,idx?idx.getX(i+2):i+2];
   const tread=ids.every(j=>inside(pos.getX(j),pos.getZ(j),-.13)&&Math.abs(pos.getY(j)-slope(pos.getZ(j)))<.56);
   const flat=onLandingSlab(pos,ids);if(flat)landingRemoved++;if(tread||flat)n++;else keep.push(...ids)
  }if(!n)return geo;removed+=n;filtered++;if(!keep.length)return null;geo.setIndex(keep);return geo
 }
 // Filter the treads only inside the central stair corridor. Keep walls, rails and lateral meshes.
 for(const l of world.lazy){if((Math.abs(l.cx-X)>l.r+hw+2||l.cz+l.r<z0-1||l.cz-l.r>z1+1)&&!intersectsLanding(l.cx,l.cz,l.r))continue;const build=l.build;l.build=()=>filter(build());}
 // Some podium BVHs may have been streamed for the foot-height probe. Rebuild only matching geometry.
 const oldSolids=[...world.solids];
 for(const s of oldSolids){if(!s.box)continue;const bx=(s.box.min.x+s.box.max.x)/2,bz=(s.box.min.z+s.box.max.z)/2,br=Math.hypot(s.box.max.x-s.box.min.x,s.box.max.z-s.box.min.z)/2;if((s.box.max.x<X-hw||s.box.min.x>X+hw||s.box.max.z<z0||s.box.min.z>z1)&&!intersectsLanding(bx,bz,br))continue;
  const geo=s.bvh?.geometry;if(!geo)continue;const clone=geo.clone(),prior=removed,out=filter(clone);if(removed===prior){clone.dispose();continue}const at=world.solids.indexOf(s);if(at>=0)world.solids.splice(at,1);if(out)world.addGeometry(out)
 }
 world.groundHeight=(x,z)=>surface(x,z)??nativeGround(x,z);
 world.floorBelow=(x,y,z,d=60)=>{const s=surface(x,z);return s!=null&&s<=y+.01&&y-s<=d?s:nativeFloor(x,y,z,d)};
 world.waterLevel=(x,z)=>surface(x,z)!=null?-Infinity:nativeWater(x,z);
 world.resolveCapsule=(p,r,h,v)=>{const y=surface(p.x,p.z);if(y!=null&&p.y<y-.72&&p.y>=y-7){p.y=y+.025;recoveries++;return true}return nativeResolve(p,r,h,v)};
 // Report actual nearby collision geometry when traversal stalls. A real wall is not silently made intangible.
 function contacts(p,dir){
  const out=[],x=p.pos.x,y=p.pos.y,z=p.pos.z,box=world.solids[0]?.box.clone();if(!box)return out;
  box.min.set(x-.65,y-.25,z-.65+dir*.25);box.max.set(x+.65,y+1.9,z+.65+dir*.25);
  for(const [index,s] of world.solids.entries()){if(!s.box.intersectsBox(box))continue;let count=0;const samples=[];
   s.bvh.shapecast({intersectsBounds:b=>b.intersectsBox(box),intersectsTriangle:t=>{
    const bounds=box.clone().setFromPoints([t.a,t.b,t.c]);if(!bounds.intersectsBox(box))return false;count++;
    if(samples.length<10)samples.push([t.a,t.b,t.c].map(v=>[v.x,v.y,v.z].map(n=>+n.toFixed(3))));return false;
   }});if(count)out.push({index,count,box:[s.box.min.toArray(),s.box.max.toArray()],samples});
  }
  return out.slice(0,20)
 }
 // Actual native Player traverses every main-stair segment and separate podium staircase.
 function walk(x,a,b,floor){
  for(let i=0;i<10;i++)world.stream(x,a,8);
  const p=new g.player.constructor(world),y=floor(x,a);p.spawn(x,y+.025,a,b<a?Math.PI:0);p.grounded=true;
  const input={move:{x:0,y:1},look:{x:0,y:0},held:new Set(),pressed:new Set()},yaw=b<a?Math.PI:0,trace=[];
  let n=0,minY=Infinity,maxY=-Infinity;for(;n<3600&&Math.abs(p.pos.z-b)>.42;n++){world.stream(p.pos.x,p.pos.z,2);p.update(1/60,input,yaw);minY=Math.min(minY,p.pos.y);maxY=Math.max(maxY,p.pos.y);if(n%120===0)trace.push({z:p.pos.z,y:p.pos.y,x:p.pos.x,grounded:p.grounded});if(!Number.isFinite(p.pos.y)||p.state==='dead'||Math.abs(p.pos.x-x)>2.5)break;if((b<a&&p.pos.z<b)||(b>a&&p.pos.z>b))break}
  const reached=Math.abs(p.pos.z-b)<.65;return {from:a,to:b,end:p.pos.z,y:p.pos.y,frames:n,minY,maxY,grounded:p.grounded,reached,trace,...(!reached?{position:p.pos.toArray(),terrain: data.adapter.heightAt(p.pos.x,p.pos.z),floor:world.groundHeight(p.pos.x,p.pos.z),segment:grand.segs.find(s=>p.pos.z>=s.z0&&p.pos.z<=s.z1),contacts:contacts(p,b<a?-1:1)}:{})}
 }
 function continuous(reverse=false,offset=0){
  const bot=grand.segs.at(-1).z1-.65,turnZ=joinEnd-.13,topZ=z0-1.65;
  const route=[[grand.x+offset,bot],[grand.x+offset,turnZ],[X+offset,turnZ],[X+offset,topZ]];
  if(reverse)route.reverse();const p=new g.player.constructor(world),[ax,az]=route[0];for(let i=0;i<10;i++)world.stream(ax,az,8);
  const y=world.groundHeight(ax,az);p.spawn(ax,y+.025,az,0);p.grounded=true;
  const input={move:{x:0,y:1},look:{x:0,y:0},held:new Set(),pressed:new Set()};
  const checkpoints=[],trace=[];let frames=0,failed=null,airFrames=0,lowest=Infinity,maxError=0;
  for(const [tx,tz] of route.slice(1)){let steps=0;for(;steps<4400&&Math.hypot(tx-p.pos.x,tz-p.pos.z)>.35;steps++,frames++){const yaw=Math.atan2(tx-p.pos.x,tz-p.pos.z);world.stream(p.pos.x,p.pos.z,2);p.update(1/60,input,yaw);lowest=Math.min(lowest,p.pos.y);if(!p.grounded)airFrames++;maxError=Math.max(maxError,Math.abs(p.pos.y-world.groundHeight(p.pos.x,p.pos.z)));if(frames%180===0)trace.push(p.pos.toArray());if(!Number.isFinite(p.pos.y)||p.state==='dead'||p.pos.y<-.8)break}
   const distance=Math.hypot(tx-p.pos.x,tz-p.pos.z);checkpoints.push({target:[tx,tz],actual:p.pos.toArray(),distance,steps});if(distance>.65){failed={target:[tx,tz],actual:p.pos.toArray(),contacts:contacts(p,tz<p.pos.z?-1:1)};break}}
  return {reached:!failed,reverse,offset,frames,airFrames,lowest,maxError,checkpoints,trace,failed}
 }
 function probe(){const seg=grand.segs,topZ=seg[0].z0+.65,botZ=seg.at(-1).z1-.65;
  return {grandUp:walk(grand.x,botZ,topZ,world.groundHeight),grandDown:walk(grand.x,topZ,botZ,world.groundHeight),podiumUp:walk(X,z1-.16,z0+.16,world.groundHeight),podiumDown:walk(X,z0+.16,z1-.16,world.groundHeight),continuousUp:continuous(false),continuousDown:continuous(true),offsetUp:continuous(false,1.2),offsetDown:continuous(true,1.2),segments:seg.length,foot,top,removed,landingRemoved,filtered,recoveries,passageMeshes,passageFaces,passageFragments,join:{slabs,batches,triangles,seams,joinMin,joinMax,joinStart,joinEnd,upperStart,draws:joinDraws}}
 }
 const api={probe,measure:()=>({foot,top,z0,z1,removed,landingRemoved,filtered,recoveries,passageMeshes,passageFaces,passageFragments,segments:grand.segs.length,join:{slabs,batches,triangles,seams,joinMin,joinMax,draws:joinDraws,attached:masonry.parent===scene}})};window.__hf650Greek=api;return api;
}
