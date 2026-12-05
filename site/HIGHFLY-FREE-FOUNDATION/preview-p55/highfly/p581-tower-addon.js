/* P581 Tower extension: reuse the exact native Three scene and original portal materials.
 * No renderer, camera, HUD, shader, or first-floor storage replacement. */
(()=>{
 const q=new URLSearchParams(location.search),floor=q.get('hffloor')==='2'?2:1;
 let mounted=false;
 const timer=setInterval(()=>{
  const g=window.__game,r=window.__hfP555Regions,pipe=window.__pipe;
  if(!g||!r||!pipe||mounted)return;
  const source=pipe.scene.getObjectByName('HIGHFLY_PORTAL_AURA_dawn')||pipe.scene.children.find(x=>x.name?.startsWith('HIGHFLY_PORTAL_AURA_'));
  if(!source?.children?.length)return;
  mounted=true;clearInterval(timer);
  const gate=source.clone(true);gate.name='HIGHFLY_TOWER_GATE';gate.position.set(-499,213.7,-70);gate.rotation.set(0,-Math.PI/2,0);gate.scale.setScalar(2.65);gate.visible=true;
  gate.traverse(o=>{if(o.material){o.material=o.material.clone();o.material.opacity=.85;}});
  const outer=gate.children[0].clone();outer.material=outer.material.clone();outer.material.color.setHex(0xe9b85e);outer.material.opacity=.92;outer.scale.setScalar(1.12);gate.add(outer);
  pipe.scene.add(gate);gate.updateMatrixWorld(true);
  const button=document.createElement('button');button.type='button';button.id='hf-p581-tower-gate';
  button.textContent=floor===1?'USAR · ASCENDER AL PISO 2':'USAR · REGRESAR AL PISO 1';
  button.style.cssText='display:none;position:fixed;left:50%;bottom:28%;transform:translateX(-50%);z-index:99979;padding:8px 12px;color:#f5e7c8;background:#17142c;border:1px solid #d8b366;border-radius:8px;font:600 12px system-ui';document.body.append(button);
  const near=()=>g.state==='playing'&&!g.cine&&!r.busy&&g.player.grounded&&Math.hypot(g.player.pos.x+499,g.player.pos.z+70)<=8&&Math.abs(g.player.pos.y-210.4)<2.5;
  let changing=false;
  const activate=()=>{if(changing||!near())return false;changing=true;g.save?.();const u=new URL(floor===1?'play-p581-tower-floor2.html':'play-p581-tower.html',location.href);for(const [k,v] of q)if(!['hffloor','hfarrival'].includes(k))u.searchParams.set(k,v);u.searchParams.set('hffloor',String(floor===1?2:1));u.searchParams.set('hfarrival','portal');location.assign(u.href);return true;};
  button.onclick=activate;
  // Original USAR remains unchanged outside the portal.
  document.addEventListener('pointerdown',e=>{if(e.target?.closest?.('button.use[data-a="interact"]')&&near()){e.preventDefault();e.stopImmediatePropagation();activate();}},true);
  document.addEventListener('keydown',e=>{if(e.code==='KeyE'&&!e.repeat&&near()){e.preventDefault();e.stopImmediatePropagation();activate();}},true);
  let arrival=q.get('hfarrival')==='portal',firstArrival=0;
  const land=()=>{g.world.stream?.(-505,-70,6);g.player.spawn(-505,210.52,-70,Math.PI/2);g.player.setState('move');g.rig.yaw=Math.PI/2;g.rig.snap(g.player);g.checkpoint={x:-505,y:210.52,z:-70,yaw:Math.PI/2};pipe.taa.reset=true;};
  pipe.onBeforeScene.push(()=>{if(!gate.parent)return;const t=performance.now()/1000;gate.children[0].rotation.z=t*.22;gate.children[1].rotation.z=-t*.33;button.style.display=near()?'block':'none';
   if(arrival&&g.state==='playing'&&!g.cine&&!r.busy){if(!firstArrival)firstArrival=performance.now();if(performance.now()-firstArrival>1500){arrival=false;land();const u=new URL(location.href);u.searchParams.delete('hfarrival');history.replaceState(null,'',u.href);}}
   if(floor===2&&g.state==='playing'&&!g.cine&&!r.busy&&Math.max(Math.abs(g.player.pos.x),Math.abs(g.player.pos.z))>2020){r.clear();land();}
  });
  window.__hfP581Tower={floor,gate,near,activate,size:window.__terrain?.regionSize};
 },250);
})();
