/* Tower B: complete dimensional doorway; original P581 graphics on both floors.
   Floor 2 is a bounded Puertaria play zone, not a rescaled native heightfield. */
(()=>{
 const q=new URLSearchParams(location.search),floor=location.pathname.endsWith('-floor2.html')?2:1;
 const timer=setInterval(()=>{
  const g=window.__game,r=window.__hfP555Regions,p=window.__pipe;
  if(!g||!r||!p)return;
  const source=p.scene.getObjectByName('HIGHFLY_PORTAL_AURA_dawn')||p.scene.children.find(x=>x.name?.startsWith('HIGHFLY_PORTAL_AURA_'));
  if(!source?.children?.length)return;
  clearInterval(timer);
  const sample=source.children[0],G=sample.geometry.constructor,Mesh=sample.constructor,Group=source.constructor,Attr=sample.geometry.attributes.position.constructor;
  const gate=new Group();gate.name='HIGHFLY_TOWER_GATE_B';
  const mat=(color,opacity=1,add=false)=>{const m=sample.material.clone();m.color.setHex(color);m.transparent=opacity<1;m.opacity=opacity;m.depthWrite=opacity===1;if(!add)m.blending=1;m.side=2;return m};
  const stone=mat(0x534660),edge=mat(0x8e779c),gold=mat(0xf0c465),violet=mat(0xa46aff,.88,true),cyan=mat(0x60e9ff,.8,true);
  const mesh=(geometry,material,x,y,z)=>{const m=new Mesh(geometry,material);m.position.set(x,y,z);gate.add(m);return m};
  function geometry(vertices,indices){const v=sample.geometry.clone();for(const key of Object.keys(v.attributes))v.deleteAttribute(key);v.clearGroups();v.setAttribute('position',new Attr(vertices,3));v.setIndex(indices);v.computeVertexNormals();v.computeBoundingBox();v.computeBoundingSphere();return v}
  function box(w,h,d){const x=w/2,y=h/2,z=d/2;return geometry([-x,-y,-z,x,-y,-z,x,y,-z,-x,y,-z,-x,-y,z,x,-y,z,x,y,z,-x,y,z],[0,2,1,0,3,2,4,5,6,4,6,7,0,1,5,0,5,4,3,7,6,3,6,2,0,4,7,0,7,3,1,2,6,1,6,5])}
  function circle(rad){const a=[0,0,0],idx=[];for(let i=0;i<64;i++){const t=i*Math.PI/32;a.push(rad*Math.cos(t),rad*Math.sin(t),0);idx.push(0,i+1,(i+1)%64+1)}return geometry(a,idx)}
  for(const x of [-3.15,3.15]){mesh(box(1.25,.5,1.45),stone,x,.25,0);mesh(box(.92,3.25,1.05),stone,x,1.98,0);mesh(box(1.2,.25,1.25),gold,x,3.66,0);mesh(box(.16,2.8,.12),edge,x,2,.57)}
  mesh(new G(3.12,.32,8,64),stone,0,3.65,0);mesh(new G(2.93,.08,8,64),gold,0,3.65,.34);
  const runes=[];for(let i=0;i<16;i++){const a=i*Math.PI/8;const m=mesh(box(.22,.22,.12),gold,3.12*Math.cos(a),3.65+3.12*Math.sin(a),.37);m.rotation.z=a+Math.PI/4;runes.push(m)}
  const ring=mesh(new G(2.73,.055,6,64),violet,0,3.65,.38),inner=mesh(new G(2.45,.04,6,64,Math.PI*1.65),cyan,0,3.65,.41);
  const disc=mesh(circle(2.65),mat(0x8050df,.29,true),0,3.65,.12);
  const swirl=mesh(new G(1.85,.035,6,64,Math.PI*1.4),cyan,0,3.65,.42);
  gate.visible=false;p.scene.add(gate);
  const button=document.createElement('button');button.type='button';button.id='hf-p581-tower-gate';button.textContent=floor===1?'USAR · ASCENDER AL PISO 2':'USAR · REGRESAR AL PISO 1';button.style.cssText='display:none;position:fixed;left:50%;bottom:28%;transform:translateX(-50%);z-index:99979;padding:8px 12px;color:#f5e7c8;background:#17142c;border:1px solid #d8b366;border-radius:8px;font:600 12px system-ui';document.body.append(button);
  let anchor=null,safe=null,started=false,arrived=false,changing=false,zone=null;
  function setGate(a,s){anchor=a;safe=s;gate.position.set(a.x,a.y,a.z);gate.rotation.y=a.yaw;gate.visible=true;gate.updateMatrixWorld(true)}
  if(floor===1)setGate({x:-499,y:210.4,z:-70,yaw:-Math.PI/2},{x:-505,y:210.52,z:-70,yaw:Math.PI/2});
  const near=()=>anchor&&gate.visible&&g.state==='playing'&&!g.cine&&!r.busy&&g.player.grounded&&Math.hypot(g.player.pos.x-anchor.x,g.player.pos.z-anchor.z)<=8&&Math.abs(g.player.pos.y-anchor.y)<2.5;
  const activate=()=>{if(changing||!near())return false;changing=true;g.save?.();const u=new URL(floor===1?'world-factory-puertaria/index.html':'play-p581-factory.html',location.href);for(const [k,v] of q)if(!['hffloor','hfarrival'].includes(k))u.searchParams.set(k,v);u.searchParams.set('hffloor',String(floor===1?2:1));u.searchParams.set('hfarrival','portal');location.assign(u.href);return true};
  button.onclick=activate;
  document.addEventListener('pointerdown',e=>{if(e.target?.closest?.('button.use[data-a="interact"]')&&near()){e.preventDefault();e.stopImmediatePropagation();activate()}},true);
  document.addEventListener('keydown',e=>{if(e.code==='KeyE'&&!e.repeat&&near()){e.preventDefault();e.stopImmediatePropagation();activate()}},true);
  function land(){if(!safe)return;g.world.stream?.(safe.x,safe.z,6);g.player.spawn(safe.x,safe.y,safe.z,safe.yaw);g.player.setState('move');g.rig.yaw=safe.yaw;g.rig.snap(g.player);g.checkpoint={...safe};p.taa.reset=true}
  function clearArrival(){const u=new URL(location.href);u.searchParams.delete('hfarrival');history.replaceState(null,'',u.href)}
  async function enterCity(){
    const city=r.regions.find(v=>v.seed===3);if(!city)throw Error('Puertaria missing');
    zone={x:city.x,z:city.z,half:2048};
    await r.open(3,true);
    if(r.active!==3)throw Error('Puertaria failed to mount');
    const s=r.metrics().spawn;if(!s||![s.x,s.y,s.z].every(Number.isFinite))throw Error('Missing native city spawn');
    g.world.stream(s.x,s.z,6);
    const candidates=[];
    for(const radius of [5.5,6.5,7.5])for(let i=0;i<16;i++){const a=i*Math.PI/8,x=s.x+radius*Math.sin(a),z=s.z+radius*Math.cos(a);g.world.stream(x,z,6);const y=g.world.floorBelow(x,s.y+2.5,z,6),w=g.world.waterLevel(x,z);if(!Number.isFinite(y)||Math.abs(y-s.y)>1.0||Number.isFinite(w)&&w>y-.1)continue;let flat=true;for(const [dx,dz] of [[2.8,0],[-2.8,0],[0,2.8],[0,-2.8]]){const h=g.world.floorBelow(x+dx,y+1.5,z+dz,3);if(!Number.isFinite(h)||Math.abs(h-y)>.75)flat=false}if(flat)candidates.push({x,y,z,yaw:Math.atan2(s.x-x,s.z-z)})}
    if(!candidates.length)throw Error('No safe flat portal site near Puertaria spawn');
    const a=candidates[0];setGate(a,{x:s.x,y:s.y+.12,z:s.z,yaw:Math.atan2(a.x-s.x,a.z-s.z)});land();arrived=true;clearArrival();
  }
  let firstArrival=0,err=null;
  p.onBeforeScene.push(()=>{
   const t=performance.now()/1000;ring.rotation.z=t*.2;inner.rotation.z=-t*.37;swirl.rotation.z=t*.53;disc.material.opacity=.25+.07*Math.sin(t*1.7);button.style.display=near()?'block':'none';
   if(g.state!=='playing'||g.cine||r.busy)return;
   if(floor===2&&!started){started=true;enterCity().catch(e=>{err=String(e);console.error('TOWER B',e);const back=document.createElement('button');back.textContent='No se pudo preparar Puertaria · Volver al piso 1';back.style.cssText=button.style.cssText.replace('display:none','display:block');back.onclick=()=>location.assign(new URL('play-p581-factory.html',location.href).href);document.body.append(back)});return}
   if(floor===1&&q.get('hfarrival')==='portal'&&!arrived){if(!firstArrival)firstArrival=performance.now();if(performance.now()-firstArrival>1500){arrived=true;r.clear();land();clearArrival()}}
   if(floor===2&&arrived&&zone&&(Math.max(Math.abs(g.player.pos.x-zone.x),Math.abs(g.player.pos.z-zone.z))>zone.half-20||Math.max(Math.abs(g.player.pos.x),Math.abs(g.player.pos.z))>7900)){land()}
  });
  window.__hfP581Tower={floor,gate,near,activate,size:window.__terrain?.regionSize,get anchor(){return anchor},get safe(){return safe},get zone(){return zone},get arrived(){return arrived},get error(){return err}};
 },250);
})();
