// Sample geographically distributed surface routes with the original Player
// and CollisionWorld. The survey reports blockers instead of declaring all terrain walkable.
export function surveyWorld(g,world){
 const W=g.world,p0=g.player.pos,points=[{name:'llegada',x:p0.x,z:p0.z,y:p0.y}];
 const add=(name,x,z,y)=>{if(![x,z].every(Number.isFinite))return;if(points.some(p=>Math.hypot(p.x-x,p.z-z)<12))return;points.push({name,x,z,y})};
 if(world==='aetheria'){for(const [name,v] of Object.entries(g.sites??{}))add(name,v?.x,v?.z,v?.y);for(const v of g.spires??[])add('santuario '+v.id,v.x,v.z,v.base)}
 if(world==='monolith'){for(const v of g.hfFloorTargets??[])add(v.label??v.id,v.x,v.z,v.y)}
 if(world==='athenaion'){
  const reg=window.__hfU072?.data?.e?.registry??{},a=reg.acropolis?.stair;
  for(const [i,s] of (a?.segs??[]).entries())if(s.kind!=='flight')add('descanso '+i,a.x,(s.z0+s.z1)/2,s.y0);
  const city=reg.city??{},h=city.harbour?.basinCenter;if(Array.isArray(h))add('puerto',h[0],h.length>2?h[2]:h[1]);else if(h)add('puerto',h.x,h.z,h.y);
  const houses=city.houses??[];for(let i=0;i<houses.length;i+=Math.max(1,Math.floor(houses.length/8)))add('barrio '+i,houses[i].x+5,houses[i].z+5);
 }
 for(const radius of [25,90,220,450])for(let i=0;i<8;i++){const a=i*Math.PI/4;add('sector '+radius+'m '+i,p0.x+Math.sin(a)*radius,p0.z+Math.cos(a)*radius)}
 const results=[];const selected=points.slice(0,56);
 for(const s of selected){
  for(let i=0;i<5;i++)W.stream?.(s.x,s.z,8);
  const ground=W.groundHeight(s.x,s.z),y=Number.isFinite(s.y)?W.floorBelow(s.x,s.y+2,s.z,5):ground;
  const water=W.waterLevel?.(s.x,s.z);if(!Number.isFinite(y)||Number.isFinite(water)&&y<water+.05){results.push({...s,status:'agua o superficie no transitable'});continue}
  const paths=[];for(const yaw of [0,Math.PI/2,Math.PI,Math.PI*1.5]){
   const p=new g.player.constructor(W);p.spawn(s.x,y+.025,s.z,yaw);p.grounded=true;
   const input={move:{x:0,y:1},look:{x:0,y:0},held:new Set(),pressed:new Set()};
   let maxStep=0,previous=p.pos.y,air=0;for(let i=0;i<120;i++){W.stream?.(p.pos.x,p.pos.z,2);p.update(1/60,input,yaw);maxStep=Math.max(maxStep,Math.abs(p.pos.y-previous));previous=p.pos.y;if(!p.grounded)air++;if(!Number.isFinite(p.pos.y)||p.state==='dead')break}
   const distance=Math.hypot(p.pos.x-s.x,p.pos.z-s.z);paths.push({yaw,distance:+distance.toFixed(2),deltaY:+(p.pos.y-y).toFixed(2),maxStep:+maxStep.toFixed(2),air,finite:p.pos.toArray().every(Number.isFinite),state:p.state,end:p.pos.toArray()});
  }
  results.push({...s,y,status:paths.every(p=>p.finite)?'sampled':'invalid',paths})
 }
 return {world,sites:results.length,walks:results.reduce((n,r)=>n+(r.paths?.length??0),0),invalid:results.filter(r=>r.status==='invalid').length,results};
}
