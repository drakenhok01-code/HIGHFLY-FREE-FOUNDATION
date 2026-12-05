// Independent visual inspection entry: no persistent progression.
// Use actual approved native floor anchors and collision checks, not camera-only teleport.
export function installInspector(g,plan,buildings,panel,stream){
 const V=g.player.pos.constructor,W=g.world;
 const anchors={
 temple:[4500,123.56106298446656,-1519],
 loom:[5200,11.32356071472168,-1865],
 wardens:[4330,4.40867480635643,-778],
 observatory:[6346,5.599999904632568,-1084],
 stair:[4035.4783115519763,710.9444580078125,-2992.9986272058463],
 choir:[3452,160.37554931640625,-2374],
 needles:[2770,179.37744331359863,-1050],
 span:[6054.205401878634,15.973557069984846,-2784.3655858323546],
 orrery:[4940,8.46807050704956,-2720],
 cloister:[3630,162.146484375,-760],
 isles:[6732,343.37255859375,-2608]
 };
 const box=document.createElement('div');box.style.cssText='margin-top:6px;border-top:1px solid #bca16c;padding-top:5px';
 const heading=document.createElement('div');heading.textContent='LEÓN N3 · INSPECCIÓN SIN GUARDADO';heading.style.cssText='font:700 11px system-ui;color:#f8d887';
 const open=document.createElement('button');open.id='hf704-inspector';open.textContent='⚡ Ir a un monumento';open.style.cssText='display:block;width:100%;margin-top:4px;padding:7px;background:#5b3878;color:white;border:1px solid #d5bd81;border-radius:6px';
 const mode=document.createElement('select');mode.id='hf704-view';mode.style.cssText='width:100%;background:#30233d;color:#fff;border:1px solid #aa906b;padding:4px';for(const [v,t] of [['near','Llegada / acceso'],['vista','Mirador exterior']]){const o=document.createElement('option');o.value=v;o.textContent=t;mode.append(o)}
 const list=document.createElement('div');list.hidden=true;list.style.cssText='max-height:38vh;overflow:auto';
 const status=document.createElement('div');status.style.cssText='font:10px system-ui;color:#ead8b4;margin-top:4px';status.textContent='Elegí destino · el viaje no cuenta como descubrimiento.';
 box.append(heading,open,list,status);panel.append(box);list.append(mode);open.onclick=()=>list.hidden=!list.hidden;
 let last=null,busy=false;
 const finite=a=>a.every(Number.isFinite);
 function safe(a){
  const [x,y,z]=a;if(!finite(a))return null;
  const f=W.floorBelow(x,y+1.6,z,4.2),water=W.waterLevel(x,z);
  if(!Number.isFinite(f)||Math.abs(f-y)>.65||(Number.isFinite(water)&&f<water+.07))return null;
  const pos=new V(x,f+1,z);
  for(let i=0;i<8;i++){const d=new V(Math.cos(i*Math.PI/4),0,Math.sin(i*Math.PI/4));if(W.raycast(pos,d,1.2)<1.15)return null;const h=W.floorBelow(x+d.x*.55,f+1.3,z+d.z*.55,3);if(Math.abs(h-f)>.65)return null}
  if(W.raycast(new V(x,f+.12,z),new V(0,1,0),2.25)<2.2)return null;
  return [x,f,z]
 }
 function travel(id){
  if(busy||g.state!=='playing'||g.cine)return false;
  const s=plan.sites.find(s=>s.id===id),b=buildings.find(b=>b.site===s),p=g.player;
  if(!s||p.state==='dead'||p.health<=0)return false;
  busy=true;const start=performance.now(),previous=p.pos.toArray(),priorActive=buildings.filter(b=>b.collider).length,wasLoaded=!!b.collider;
  let at=null;try{
   const a=anchors[id],candidates=[];
   if(mode.value==='vista'){
    for(const radius of [Math.max(45,s.r*.8),s.r+30,s.r+90,s.r+170])for(let i=0;i<16;i++){
     const angle=i*Math.PI/8,x=s.x+Math.cos(angle)*radius,z=s.z+Math.sin(angle)*radius,y=g.terrain.heightAt(x,z);
     if(y>1.4&&y<950)candidates.push([x,y,z])
    }
   }
   const anchors0=[a,...(s.interest??[]).map(v=>[v.x,v.y,v.z]),[s.entry.x,s.entry.y,s.entry.z]].filter(v=>v&&finite(v));
   candidates.push(...anchors0);
   // Try nearby positions on the very same level if a new ornament blocks
   // the original anchor. Native floor, water and clearance checks remain mandatory.
   for(const v of anchors0)for(const R of [1.6,3,4.5])for(let j=0;j<8;j++){const a=j*Math.PI/4;candidates.push([v[0]+Math.cos(a)*R,v[1],v[2]+Math.sin(a)*R])}
   for(const v of candidates){if(!v||!finite(v))continue;W.stream(v[0],v[2],8);at=safe(v);if(at)break}
   if(!at){W.stream(previous[0],previous[2],8);status.textContent='No hay llegada segura para '+s.label;last={id,ok:false};return false}
   const [x,y,z]=at,bb=b.geo.boundingBox,cx=(bb.min.x+bb.max.x)*.5,cz=(bb.min.z+bb.max.z)*.5;
   const yaw=Math.atan2(cx-x,cz-z);
   p.pos.set(x,y+.025,z);p.vel.set(0,0,0);p.yaw=yaw;p.viewY=p._viewY1=p.pos.y;p.fallStart=p.pos.y;p.airTime=0;p.speed=0;p.coyote=p.jumpBuffer=p.dodgeBuffer=0;p.grounded=true;p.lastSafe.copy(p.pos);p.setState('move');p.lockTarget=null;
   g.rig.snap(p);g.rig.yaw=yaw;g.rig.pitch=-.12;stream(x,z);
   const record={id,ok:true,mode:mode.value,from:previous,to:p.pos.toArray(),priorActive,wasLoaded,active:buildings.filter(b=>b.collider).length,visible:b.group.visible,collision:!!b.collider,loadMs:performance.now()-start,firstFrameMs:null};
   last=record;list.hidden=true;status.textContent=s.label+' · carga '+record.loadMs.toFixed(1)+' ms';
   requestAnimationFrame(()=>{requestAnimationFrame(()=>{record.firstFrameMs=performance.now()-start;if(last===record)status.textContent=s.label+' · carga '+record.loadMs.toFixed(1)+' ms · 2 RAF '+record.firstFrameMs.toFixed(1)+' ms'})});
   return true
  }finally{busy=false}
 }
 for(const s of plan.sites){const b=document.createElement('button');b.dataset.hf704Go=s.id;b.textContent=s.label;b.style.cssText='display:block;width:100%;padding:7px;background:#252033;color:#fff1d0;border:0;border-bottom:1px solid #65526c;text-align:left';b.onclick=()=>travel(s.id);list.append(b)}
 const api={last:()=>last,mode:()=>mode.value};globalThis.__hf704Inspector=api;return api
}
