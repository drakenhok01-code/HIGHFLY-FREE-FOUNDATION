from pathlib import Path
p=Path('candidate/game.js');s=p.read_text()
def edit(a,b):
 global s
 assert s.count(a)==1,(a,s.count(a))
 s=s.replace(a,b)
edit("function p06Wall(name){return /(?:wall|fence)-[^/]*straight$/.test(name)&&!/gate|corner/.test(name)}","function p06Wall(name){return name==='kenney-castle/wall'||/(?:wall|fence)-[^/]*straight$/.test(name)&&!/gate|corner/.test(name)}")
# Use the real wall model's world bounds for QA; no fabricated test geometry.
edit("window.__p06={ready:true","window.__p06={ready:true,qa:P06Q.has('hfqa')?{wallPlan:p06QAPlan,wallBounds:p06QABounds,transfer:sourceTransfer,camera:()=>camera.position.toArray(),busy:()=>edBusy,catalog:()=>edCatalogue.map(({id,kind})=>({id,kind}))}:null")
extra=r'''
async function p06QAPlan(){
 let id='kenney-castle/wall',m=await model(id),box=new T.Box3().setFromObject(m),sz=box.getSize(new T.Vector3()),L=Math.max(sz.x,sz.z),dist=L*4.2;
 if(!(L>.1&&L<60))throw Error('Invalid wall size '+L);
 let best=null;
 for(let x=-180;x<=180;x+=5)for(let z=-180;z<=180;z+=5){
  let ys=Array.from({length:10},(_,i)=>surface(x+i*L*.5,z));
  let spread=Math.max(...ys)-Math.min(...ys);
  if(Math.min(...ys)<1||spread>.16)continue;
  let score=Math.hypot(x,z)+spread*100;if(!best||score<best.score)best={x,z,score};
 }
 if(!best)throw Error('No flat native terrain found for wall test');
 let a=new T.Vector3(best.x,surface(best.x,best.z),best.z),bx=best.x+dist,b=new T.Vector3(bx,surface(bx,best.z),best.z);
 let t=a.clone().lerp(b,.5),d=Math.max(14,L*10);edOrbit.enableDamping=false;
 edOrbit.target.copy(t);camera.position.copy(t).add(new T.Vector3(0,d,d*.48));edOrbit.update();camera.updateMatrixWorld(true);
 edPending=edCatalogue.find(x=>x.id===id);edSetMode('add');
 let rect=renderer.domElement.getBoundingClientRect(),proj=v=>{let q=v.clone().project(camera);return {x:rect.left+(q.x+1)*rect.width/2,y:rect.top+(1-q.y)*rect.height/2}};
 return {a:proj(a),b:proj(b),length:L,expected:5,id};
}
function p06QABounds(){return [...edRecords.values()].filter(r=>!r.deleted&&p06Wall(r.name)).map(r=>{let b=edSelectionBounds(r);return {id:r.id,min:b.min.toArray(),max:b.max.toArray()}}).sort((a,b)=>a.min[0]-b.min[0])}
'''
edit("let renderFailure=false,renderShadowFallback=false;",extra+"\nlet renderFailure=false,renderShadowFallback=false;")
# Default to editor open when entering either mode; original city otherwise unchanged.
edit("edToggle();edCameraPreset(true)}prepareRender()","edToggle();edCameraPreset(true)}else{edToggle()}prepareRender()")
# Avoid losing editor save when switching modes: keys already isolated.
# Rename export clearly; keep canonical transfer schema.
edit("a.download='arvelia-world-forge.json'","a.download=P06CLEAN?'HIGHFLY-Unsung-zona.json':'HIGHFLY-Arvelia.json'")
# JSON serializes IEEE-754 negative zero as zero. Canonicalize all persisted numeric fields before saving or comparing, without rounding nonzero coordinates.
edit("function edState(r){return {id:r.id,kind:r.kind,name:r.name,x:r.x,z:r.z,rot:r.rot,scale:r.scale,offset:r.offset||0,deleted:!!r.deleted}}","function edState(r){const zero=n=>n===0?0:n;return {id:r.id,kind:r.kind,name:r.name,x:zero(r.x),z:zero(r.z),rot:zero(r.rot),scale:zero(r.scale),offset:zero(r.offset||0),deleted:!!r.deleted}}")
p.write_text(s)
print('P06_R3_PATCH_OK')
