import {chromium} from 'playwright';import assert from 'node:assert/strict';import fs from 'node:fs';
const base='http://127.0.0.1:4175/HIGHFLY-FREE-FOUNDATION/preview-p55/',browser=await chromium.launch({headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']}),p=await browser.newPage({viewport:{width:900,height:420},deviceScaleFactor:1,isMobile:true,hasTouch:true}),errors=[],report={routes:[],portals:{},npcs:{},engines:{},survey:{}};
p.on('pageerror',e=>errors.push(String(e)));p.on('console',m=>{if(m.type()==='error'&&/shader|GL_INVALID|framebuffer|NEXUS/i.test(m.text()))errors.push(m.text());if(m.text().startsWith('HF594_GATE')||m.text().startsWith('HF650_RITUAL')||m.text().startsWith('P650_BASTION_OPEN'))console.log(m.text())});
const wait=fn=>p.waitForFunction(fn,{},{timeout:900000}),tap=id=>p.locator(id).tap({timeout:120000});
const snap=()=>p.evaluate(()=>{const g=window.__game,r=window.__highflyRpg;return {world:window.__hfNexus.world,pos:g.player.pos.toArray(),health:g.player.health,xp:g.xp,appearance:window.__hero?.appearance,coins:r.state.coins,items:r.state.items,slots:r.state.skillSlots,state:g.state}});
const same=(a,b)=>{for(const k of ['health','xp','appearance','coins','items','slots'])assert.deepEqual(b[k],a[k],k+' mismatch')};
const aim=async(kind,tag)=>{const result=await p.evaluate(kind=>{
 const g=window.__game,pipe=g.people?.pipe??g.pipe,cam=pipe.camera,n=window.__hfNexus.measure(),v=kind==='wen'?window.__hfApex.measure().wen:kind==='npc'?n.npc.site:n.portalSite,old=cam.position.clone(),quat=cam.quaternion.clone(),prior=kind==='wen'?window.__hfApex.measure().wen.draws:kind==='npc'?n.npc.draws:n.draws;
 try{cam.position.set(v.x-4,v.y+(kind==='wen'||kind==='npc'?1.7:3.2),v.z+9);cam.lookAt(v.x,v.y+(kind==='wen'?.65:kind==='npc'?1.0:2.15),v.z);cam.updateMatrixWorld(true);if(typeof pipe.render==='function')pipe.render(1/60);else if(typeof window.__MW?.ctx?.render==='function')window.__MW.ctx.render();else throw Error('World render entry unavailable');pipe.renderer.getContext().finish();const after=kind==='wen'?window.__hfApex.measure().wen:kind==='npc'?{...window.__hfNexus.measure().npc}:window.__hfNexus.measure();return {prior,after,png:pipe.renderer.domElement.toDataURL('image/png')}}finally{cam.position.copy(old);cam.quaternion.copy(quat);cam.updateMatrixWorld(true)}
 },kind);assert.ok(result.after.draws>result.prior,kind+' not drawn');assert.ok(result.after.attached);fs.writeFileSync('evidence/'+tag+'.png',Buffer.from(result.png.split(',')[1],'base64'));delete result.png;return result};
async function verifyResident(world){
 // Normal player CameraRig in all worlds. Greek hfqa intentionally stops its
 // automatic RAF after baseline benchmarks, so explicitly advance its EXISTING
 // pipeline with that very camera. No special camera or fake render counters.
 await p.evaluate(()=>{const g=window.__game,n=window.__hfNexus.measure().npc.site;g.rig.yaw=Math.atan2(n.x-g.player.pos.x,n.z-g.player.pos.z);g.rig.pitch=-.16;g.rig.update?.(1/60,g.player,{look:{x:0,y:0},zoom:0})});
 const drawNormal=async()=>p.evaluate(()=>{const g=window.__game,u=window.__hfU072,pipe=g.people?.pipe??g.pipe;g.rig.update?.(1/60,g.player,{look:{x:0,y:0},zoom:0});pipe.camera.updateMatrixWorld(true);if(u){u.terrain.select(pipe.camera);u.data.cull()}if(typeof pipe.render==='function')pipe.render(1/60);else if(typeof window.__MW?.ctx?.render==='function')window.__MW.ctx.render();else throw Error('Missing native render entry');pipe.renderer.getContext().finish();return window.__hfNexus.measure().npc});
 const isReady=n=>n.registered&&n.model&&n.modelAttached&&n.modelMeshes>=5&&n.material==='MeshBasicMaterial'&&Math.abs(n.actualHeight-(world==='monolith'?2.15:1.95))<.12&&n.bodyVertices>100&&n.modelDraws>0&&n.screen.visible&&n.frame-n.modelFrame<=2;
 let first;
 if(world==='athenaion'){
   const initial=await drawNormal();console.log('P651_GREEK_FIRST_FRAME '+JSON.stringify(initial));
   // One frame starts the asynchronous KayKit load. Wait for actual GLB completion,
   // then draw it; waiting for modelDraws before rendering deadlocks QA.
   await p.waitForFunction(()=>{const n=window.__hfNexus.measure().npc;return n.model||n.error},{},{timeout:180000});
   for(let i=0;i<3;i++){first=await drawNormal();if(isReady(first))break}
   assert.ok(isReady(first),'Greek definitive NPC not drawn by normal camera '+JSON.stringify(first));
 }else{
   await p.waitForFunction(()=>{const n=window.__hfNexus.measure().npc;return n.registered&&n.model&&n.modelAttached&&n.modelMeshes>=5&&n.modelDraws>0&&n.screen.visible&&n.frame-n.modelFrame<=2},{},{timeout:240000});
   first=await p.evaluate(()=>window.__hfNexus.measure().npc);
 }
 await p.waitForTimeout(26000);
 const last=world==='athenaion'?await drawNormal():await p.evaluate(()=>window.__hfNexus.measure().npc);
 assert.ok(isReady(last),'Custodian lost visibility '+JSON.stringify(last));assert.ok(last.modelDraws>first.modelDraws,'Definitive custodian did not persist');
 // A draw callback alone is insufficient. Capture final framebuffer with
 // body visible/hidden and compare pixels around its projected screen position.
 const proof=await p.evaluate(async()=>{const g=window.__game,u=window.__hfU072,pipe=g.people?.pipe??g.pipe,nexus=window.__hfNexus,canvas=pipe.renderer.domElement;
  const capture=hidden=>{nexus.proofHidden(hidden);pipe.camera.updateMatrixWorld(true);if(u){u.terrain.select(pipe.camera);u.data.cull()}if(typeof pipe.render==='function')pipe.render(1/60);else window.__MW.ctx.render();pipe.renderer.getContext().finish();return canvas.toDataURL('image/png')};
  let a,b,c;try{a=capture(false);b=capture(true);c=capture(false)}finally{nexus.proofHidden(false)}
  const decode=async url=>{const img=new Image();img.src=url;await img.decode();const cv=document.createElement('canvas');cv.width=img.width;cv.height=img.height;const ctx=cv.getContext('2d');ctx.drawImage(img,0,0);return {pixels:ctx.getImageData(0,0,cv.width,cv.height).data,w:cv.width,h:cv.height}};
  const [A,B,C]=await Promise.all([a,b,c].map(decode)),m=nexus.measure().npc.screen,x=Math.round((m.x*.5+.5)*A.w),y=Math.round((.5-m.y*.5)*A.h);let changed=0,total=0;const dx=Math.max(12,Math.round(A.h*.13)),dy=Math.max(22,Math.round(A.h*.28));
  for(let j=Math.max(0,y-8);j<Math.min(A.h,y+dy);j++)for(let i=Math.max(0,x-dx);i<Math.min(A.w,x+dx);i++){const k=(j*A.w+i)*4;let ab=0,cb=0,ac=0;for(let h=0;h<3;h++){ab+=Math.abs(A.pixels[k+h]-B.pixels[k+h]);cb+=Math.abs(C.pixels[k+h]-B.pixels[k+h]);ac+=Math.abs(A.pixels[k+h]-C.pixels[k+h])}if(ab>45&&cb>45&&ac<Math.min(ab,cb)*.75)changed++;total++}
  return {changed,total,roi:[x,y,dx,dy],visible:a,hidden:b,restored:c}
 });for(const key of ['visible','hidden','restored']){fs.writeFileSync('evidence/'+world+'-pixels-'+key+'.png',Buffer.from(proof[key].split(',')[1],'base64'));delete proof[key]}
 assert.ok(proof.changed>=20,'Resident does not affect final framebuffer '+JSON.stringify(proof));await p.screenshot({path:'evidence/'+world+'-normal-camera.png',timeout:180000});report.npcs[world]={first,last,proof};console.log('P651_RESIDENT '+JSON.stringify({world,first,last}));
}
async function survey(world){if(report.survey[world])return;const result=await p.evaluate(()=>window.__hfNexus.survey());report.survey[world]=result;fs.writeFileSync('evidence/survey-'+world+'.json',JSON.stringify(result,null,2));console.log('P651_SURVEY '+JSON.stringify({world,sites:result.sites,walks:result.walks,invalid:result.invalid}));assert.equal(result.invalid,0,'Non-finite sampled movement')}
async function choose(target,source){
 await wait(()=>{const b=document.querySelector('#hf640-entry');return b&&!b.hidden&&!b.disabled});
 await tap('#hf640-entry');assert.equal(await p.locator('[data-destination="'+source+'"]').isDisabled(),true);assert.equal(await p.locator('[data-destination]').count(),3);
 await tap('[data-destination="'+target+'"]');await tap('#hf640-confirm');await wait(()=>window.__hfNexus.phase==='open');if(!report.portals[source])report.portals[source]=await aim('portal',source+'-invocation');const beforeCross=await p.evaluate(()=>window.__hfNexus.measure());assert.equal(beforeCross.phase,'open','Portal expired before crossing: '+JSON.stringify(beforeCross));assert.equal(beforeCross.target,target);console.log('P650_BEFORE_CROSS '+JSON.stringify(beforeCross));await p.getByRole('button',{name:'✦ Cruzar portal',exact:true}).tap({timeout:180000,noWaitAfter:true});
 await p.waitForURL(u=>target==='aetheria'?u.pathname.endsWith('/play-p653.html'):target==='monolith'?u.pathname.endsWith('/tower-p653.html'):u.pathname.endsWith('/floor02-p630/polish-p653.html'),{timeout:240000,waitUntil:'domcontentloaded'});
 await p.waitForFunction(t=>window.__hfNexus?.world===t||window.__hf640Error||window.__RENDER_ERROR,target,{timeout:900000});assert.equal(await p.evaluate(()=>window.__hf640Error||window.__RENDER_ERROR),undefined);
 const s=await snap();same(report.before,s);report.routes.push({from:source,to:target,...s});assert.equal(s.world,target);console.log('NEXUS_ROUTE '+JSON.stringify({from:source,to:target,pos:s.pos}));
 const physical=await p.evaluate(()=>{const g=window.__game,scene=(g.people?.pipe??g.pipe).scene;return scene.children.filter(o=>o.name.startsWith('HF640_NEXUS_')||o.name==='HF599_PHOENIX_GATE').map(o=>o.name)});assert.equal(physical.length,1);
 assert.equal(await p.evaluate(()=>window.__hfNexus.measure().visible),false,'Portal must be closed on arrival');
 if(!report.npcs[target])await verifyResident(target);await survey(target);
 if(target==='athenaion'&&!report.stairs){report.stairs=await p.evaluate(()=>window.__hf650Greek.probe());console.log('P650_STAIRS '+JSON.stringify(report.stairs));report.stairsPassed=['grandUp','grandDown','podiumUp','podiumDown','continuousUp','continuousDown','offsetUp','offsetDown'].every(k=>report.stairs[k].reached);assert.ok(report.stairs.join.slabs===168&&report.stairs.join.seams===128&&report.stairs.join.triangles===168*12&&report.stairs.join.batches<42&&report.stairs.join.joinMax-report.stairs.join.joinMin>11)}
 if(!report.engines[target])report.engines[target]=await p.evaluate(t=>t==='monolith'?window.__hfUniversal?.measure?.():{native:!!window.__hfU072?.pipe,render:window.__hfU072?.report?.renderer,pixels:window.__hfU072?.report?.pixels},target);
 if(target==='monolith'){assert.equal(report.engines.monolith.engine,'unsung-post-backend');assert.equal(report.engines.monolith.renderContexts,1);assert.ok(report.engines.monolith.taa&&report.engines.monolith.packedHDR)}
 if(target==='athenaion')assert.equal(report.engines.athenaion.render,'Unsung Pipeline');
}
try{
 await p.addInitScript(()=>{if(location.pathname.endsWith('/play-p653.html')&&!localStorage.getItem('unsung-vale-save-v1')){localStorage.setItem('unsung-vale-save-v1',JSON.stringify({intro:true,xp:37,up:{health:1}}));localStorage.setItem('highfly-rpg-f014-v1',JSON.stringify({items:{hp_potion:7,mp_potion:3},coins:123,skillSlots:['dash','attack',null,null,null,null]}));localStorage.setItem('hf-p580-appearance-v1',JSON.stringify({version:1,name:'Fénix prueba',outfit:'#7755aa',accent:'#e1b65a',helmet:false,cape:false}))}});
 await p.goto(base+'play-p653.html?hfqa=1&hftime=dia',{waitUntil:'domcontentloaded',timeout:120000});await wait(()=>window.__hf594Gate?.world==='aetheria'&&window.__hfNexus);
 await p.evaluate(()=>{const g=window.__game;g.respawnAtCheckpoint();const l=g.input.lockPointer;g.input.lockPointer=()=>{};try{g.start()}finally{g.input.lockPointer=l}});
 await wait(()=>window.__game.state==='playing'&&window.__game.player.grounded&&!window.__hfP555Regions.busy);report.before=await snap();
 report.native=await p.evaluate(()=>({metrics:window.__hf650Native?.metrics(),regions:window.__hfP555Regions.regions,ids:window.__game.people.list.map(n=>n.def.id),graphics:window.__hfApex.measure().native}));
 assert.ok(report.native.metrics?.nativeOnly);assert.equal(report.native.regions.length,0);assert.equal(report.native.metrics.population,0);assert.ok(report.native.ids.includes('wen')&&report.native.ids.includes('maren'));assert.ok(report.native.graphics);
 assert.equal(await p.evaluate(()=>window.__hfNexus.measure().visible),false);
 await verifyResident('aetheria');await survey('aetheria');report.wenFirst=await aim('wen','wen-first');await p.waitForTimeout(26000);report.wenLater=await aim('wen','wen-later');
 const wp=await p.evaluate(async()=>{const g=window.__game,a=window.__hfApex,pipe=g.people.pipe,cam=pipe.camera,w=a.measure().wen,old=cam.position.clone(),quat=cam.quaternion.clone(),canvas=pipe.renderer.domElement;
  // Use actual player rig, facing Wen, then compare final pixels with resident hidden.
  const oldYaw=g.rig.yaw,oldPitch=g.rig.pitch;g.rig.yaw=Math.atan2(w.x-g.player.pos.x,w.z-g.player.pos.z);g.rig.pitch=-.12;g.rig.update(1/60,g.player,{look:{x:0,y:0},zoom:0});cam.updateMatrixWorld(true);
  const capture=hidden=>{a.proofWenHidden(hidden);pipe.render(1/60);pipe.renderer.getContext().finish();return canvas.toDataURL('image/png')};
  let images,screen;try{images=[capture(false),capture(true),capture(false)];screen=a.measure().wen.screen}finally{a.proofWenHidden(false);g.rig.yaw=oldYaw;g.rig.pitch=oldPitch;cam.position.copy(old);cam.quaternion.copy(quat);cam.updateMatrixWorld(true)}
  const decode=async src=>{const img=new Image();img.src=src;await img.decode();const cv=document.createElement('canvas');cv.width=img.width;cv.height=img.height;const ctx=cv.getContext('2d');ctx.drawImage(img,0,0);return {w:cv.width,h:cv.height,p:ctx.getImageData(0,0,cv.width,cv.height).data}};
  const [A,B,C]=await Promise.all(images.map(decode));const x=Math.round((screen.x*.5+.5)*A.w),y=Math.round((.5-screen.y*.5)*A.h);let changed=0;for(let j=Math.max(0,y-60);j<Math.min(A.h,y+80);j++)for(let i=Math.max(0,x-50);i<Math.min(A.w,x+50);i++){let ab=0,cb=0,ac=0;const o=(j*A.w+i)*4;for(let h=0;h<3;h++){ab+=Math.abs(A.p[o+h]-B.p[o+h]);cb+=Math.abs(C.p[o+h]-B.p[o+h]);ac+=Math.abs(A.p[o+h]-C.p[o+h])}if(ab>45&&cb>45&&ac<Math.min(ab,cb)*.75)changed++}
  return {changed,screen,images,wen:a.measure().wen}
 });for(let i=0;i<3;i++)fs.writeFileSync('evidence/wen-proof-'+i+'.png',Buffer.from(wp.images[i].split(',')[1],'base64'));delete wp.images;report.wenProof=wp;console.log('P653_WEN_PROOF '+JSON.stringify(wp));assert.ok(wp.screen.visible&&wp.changed>=20&&Math.abs(wp.wen.height-1.4)<.12,'Wen final pixel proof failed '+JSON.stringify(wp));assert.ok(report.wenLater.after.skinAttached&&report.wenLater.after.skinMeshes>=5&&report.wenLater.after.skinMaterial==='MeshBasicMaterial'&&report.wenLater.after.skinDraws>0,'Wen original resident skin missing');
 await wait(()=>{const b=document.querySelector('#hf640-entry');return b&&!b.hidden&&!b.disabled});await tap('#hf640-entry');await tap('[data-destination="athenaion"]');await tap('#hf640-cancel');assert.equal(await p.locator('#hf640-modal').isVisible(),false);assert.equal(await p.evaluate(()=>window.__hfNexus.phase),'closed');assert.equal(await p.evaluate(()=>sessionStorage.getItem('hf594-dimensional-gate-v1')),null);
 // All six directed connections, no intermediate map for either direct Aetheria–Athenaion journey.
 await choose('athenaion','aetheria');await choose('monolith','athenaion');await choose('athenaion','monolith');await choose('aetheria','athenaion');await choose('monolith','aetheria');await choose('aetheria','monolith');
 assert.equal(Object.keys(report.portals).length,3);report.after=await snap();same(report.before,report.after);assert.ok(Math.hypot(report.after.pos[0]-report.before.pos[0],report.after.pos[2]-report.before.pos[2])<1.5);assert.equal(await p.evaluate(()=>sessionStorage.getItem('hf594-dimensional-gate-v1')),null);assert.deepEqual(errors,[]);assert.equal(report.routes.length,6);assert.equal(Object.keys(report.survey).length,3);assert.ok(report.stairs.passageMeshes>=1&&report.stairs.passageFaces>0,'R6 obstruction not matched');assert.equal(report.stairsPassed,true,'Greek full stair traversal incomplete');report.success=true;
}catch(e){report.failure=String(e);report.context=await p.evaluate(()=>({url:location.href,stage:window.__hf594Stage,renderError:window.__RENDER_ERROR,nexusError:window.__hf640Error,state:window.__game?.state,nexus:window.__hfNexus?.measure?.()})).catch(()=>null);throw e}finally{fs.writeFileSync('evidence/p653-roundtrip.json',JSON.stringify({...report,errors},null,2));console.log('P653_INTEGRITY '+JSON.stringify({...report,errors}));await browser.close()}
