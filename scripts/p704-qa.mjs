import {chromium} from 'playwright';import assert from 'node:assert/strict';import fs from 'node:fs';
let browser=await chromium.launch({headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']}),p=await browser.newPage({viewport:{width:900,height:420},deviceScaleFactor:1,isMobile:true,hasTouch:true}),errors=[],report={};
p.on('pageerror',e=>errors.push(String(e)));p.on('console',m=>{if(/HF704/.test(m.text()))console.log(m.text());if(m.type()==='error'&&/shader|GL_INVALID|framebuffer/i.test(m.text()))errors.push(m.text())});
try{
 await p.addInitScript(()=>{localStorage.setItem('unsung-vale-save-v1',JSON.stringify({intro:true,xp:37,up:{health:1}}));localStorage.setItem('highfly-rpg-f014-v1',JSON.stringify({items:{hp_potion:7},coins:123,skillSlots:['dash','attack',null,null,null,null]}))});
 await p.goto('http://127.0.0.1:4175/HIGHFLY-FREE-FOUNDATION/preview-p55/play-p704.html?hfqa=1&hftime=dia',{waitUntil:'domcontentloaded',timeout:120000});
 await p.waitForFunction(()=>window.__hfOneWorld||window.__hf704Error,{},{timeout:900000});assert.equal(await p.evaluate(()=>window.__hf704Error),undefined);
 await p.evaluate(()=>{const g=window.__game;g.respawnAtCheckpoint();const l=g.input.lockPointer;g.input.lockPointer=()=>{};try{g.start()}finally{g.input.lockPointer=l}});
 await p.waitForFunction(()=>window.__game.state==='playing'&&window.__game.player.grounded,{},{timeout:180000});
 report.before=await p.evaluate(()=>{const g=window.__game,r=window.__highflyRpg;return {pos:g.player.pos.toArray(),xp:g.xp,coins:r.state.coins,items:r.state.items,health:g.player.health,world:window.__hfOneWorld.measure()}});
 const m=report.before.world;assert.equal(m.sites.length,11);assert.equal(m.secrets.discovered.length,0);assert.equal(m.secrets.mapPins.length,0);assert.equal(m.secrets.activeEnemies,0);for(const k of ['sceneSame','rendererSame','playerSame','worldSame','terrainSame','peopleSame'])assert.ok(m[k],k);assert.ok(m.triangles<1200000&&m.meshes<=22);assert.equal(m.sites.find(s=>s.id==='temple').tiers,16);assert.equal(m.sites.find(s=>s.id==='loom').diameter,560);assert.equal(m.sites.find(s=>s.id==='orrery').diameter,690);assert.ok(m.sites.find(s=>s.id==='stair').steps>=4000);assert.ok(m.sites.find(s=>s.id==='choir').count>150);assert.ok(m.sites.find(s=>s.id==='needles').count>80);assert.ok(m.sites.find(s=>s.id==='cloister').cells>100);assert.equal(m.sites.find(s=>s.id==='isles').count,8);
 // Exercise the real touch button, not a QA teleport API. Keep exact RPG state.
 const snapshot=()=>p.evaluate(()=>{const g=window.__game,a=g.player,r=window.__highflyRpg;return {xp:g.xp,coins:r.state.coins,items:r.state.items,health:a.health,refrains:a.refrains,checkpoint:g.checkpoint,pos:a.pos.toArray(),state:a.state,grounded:a.grounded,url:location.href,waypoint:window.__hfOneWorld.measure().waypoint,world:window.__hfOneWorld.measure()}});
 await p.evaluate(()=>{const a=window.__game.player;a.health=Math.min(a.healthMax,95);a.refrains=Math.max(0,a.refrainMax-1)});
 const before=await snapshot();assert.ok(before.waypoint.candidates>0,'No waypoint candidates '+JSON.stringify(before.waypoint));await p.locator('#hf701-waypoint').tap({timeout:120000});await p.waitForFunction(()=>{const a=window.__hfOneWorld.measure().waypoint;return a.lastTravel||a.lastFailure},{},{timeout:120000});const after=await snapshot();assert.ok(after.waypoint.lastTravel,'Unsafe landing '+JSON.stringify(after.waypoint));
 for(const k of ['xp','coins','items','health','refrains','checkpoint','url'])assert.deepEqual(after[k],before[k],k+' changed in travel');
 assert.ok(after.grounded&&after.state==='move');assert.ok(after.waypoint.lastTravel.distance>=1350&&after.waypoint.lastTravel.distance<=1650);assert.equal(after.waypoint.lastTravel.active,0);
 for(const k of ['sceneSame','rendererSame','playerSame','worldSame','terrainSame','peopleSame'])assert.ok(after.world[k],k);
 report.travel={before,after};console.log('HF704_TRAVEL '+JSON.stringify(after.waypoint));
 // Restore only the QA test health/refrains before existing regression check.
 await p.evaluate(h=>{const a=window.__game.player;a.health=h;a.refrains=a.refrainMax},report.before.health);
 report.walk=await p.evaluate(()=>window.__hfOneWorld.qaWalk());console.log('HF704_WALK '+JSON.stringify(report.walk));assert.ok(report.walk.up&&report.walk.down&&report.walk.floorsPassed,'Continuous temple staircase or upper floor sampling failed');assert.ok(report.walk.near>0&&report.walk.far===0&&report.walk.unloads>0,'Regional collision release failed');
 // QA camera only: preserve real player position, capture native material in situ.
 const capture=async(mode)=>{const png=await p.evaluate(mode=>{const g=window.__game,api=window.__hfOneWorld,pipe=g.pipe,c=pipe.camera,s=api.plan.sites[0],old=c.position.clone(),rot=c.quaternion.clone(),groups=api.buildings.map(b=>b.group.visible);
 try{for(const b of api.buildings)b.group.visible=true;
 if(mode==='interior'){c.position.set(s.x,s.y+1.7,s.z+11);c.lookAt(s.x-5,s.y+2,s.z-4)}else{c.position.set(s.x+310,s.y+230,s.z+310);c.lookAt(s.x,s.y+150,s.z)}
 c.updateMatrixWorld(true);
 // Before-scene streaming uses real player coordinates, so temporarily expose
 // only QA camera's region to world streaming without moving gameplay state.
 const pos=g.player.pos.clone();g.player.pos.set(s.x,s.y,s.z);try{pipe.render(1/60);pipe.renderer.getContext().finish();return pipe.renderer.domElement.toDataURL('image/png')}finally{g.player.pos.copy(pos)}
 }finally{c.position.copy(old);c.quaternion.copy(rot);c.updateMatrixWorld(true);api.buildings.forEach((b,i)=>b.group.visible=groups[i])}
 },mode);fs.writeFileSync('evidence/'+mode+'.png',Buffer.from(png.split(',')[1],'base64'))};await capture('exterior');await capture('interior');
 // Render each monument from its own actual site using the native pipeline.
 for(const id of m.sites.map(s=>s.id).filter(id=>id!=='temple')){const png=await p.evaluate(id=>{const g=window.__game,api=window.__hfOneWorld,pipe=g.pipe,c=pipe.camera,s=api.plan.sites.find(s=>s.id===id),old=c.position.clone(),rot=c.quaternion.clone(),pos=g.player.pos.clone();try{g.player.pos.set(s.x,s.y,s.z);const distance=Math.max(140,s.r*1.15);c.position.set(s.x+distance,s.y+Math.max(45,s.height*.48),s.z+distance);c.lookAt(s.x,s.y+s.height*.35,s.z);c.updateMatrixWorld(true);pipe.render(1/60);pipe.renderer.getContext().finish();return pipe.renderer.domElement.toDataURL('image/png')}finally{g.player.pos.copy(pos);c.position.copy(old);c.quaternion.copy(rot);c.updateMatrixWorld(true)}},id);fs.writeFileSync('evidence/'+id+'.png',Buffer.from(png.split(',')[1],'base64'))}
 report.after=await p.evaluate(()=>{const g=window.__game,r=window.__highflyRpg;return {pos:g.player.pos.toArray(),xp:g.xp,coins:r.state.coins,items:r.state.items,health:g.player.health,world:window.__hfOneWorld.measure()}});
 for(const k of ['xp','coins','items','health'])assert.deepEqual(report.after[k],report.before[k],k);assert.deepEqual(errors,[]);// Real engine integration test: move QA hero to real coordinates only,
 // activate the public interaction, then send native hit/death events.
 // No production teleport or simulated kill counters.
 report.secrets=await p.evaluate(()=>{
 const g=window.__game,api=window.__hfMonolithSecrets,q=api.qa,t=window.__hfOneWorld.plan.sites.find(s=>s.id==='temple'),p=g.player;
 const move=a=>{g.world.stream(a.x,a.z,8);p.pos.set(a.x,a.y+.025,a.z);p.vel.set(0,0,0);p.grounded=true;p.inCombat=false;p.setState('move');q.tick()};
 const first=api.summary();move({x:t.x,z:t.z+11,y:t.y});const discovered=api.summary();
 if(!q.action())throw Error('Temple activation failed');
 const stages=[];
 for(let i=0;i<16;i++){const Y=q.waveY();move({x:t.x+9,z:t.z+8,y:Y});const members=[...q.live.keys()];if(members.length!==2)throw Error('Stage '+i+' missing native enemies: '+members.length);
  for(const e of members){if(e.state==='dormant')e.state='chase';e.fade=0;g.enemies.hit(e,100000,p.pos,true);const events=g.enemies.events.splice(0);for(const event of events)g._onEnemyEvent(event)}
  stages.push(api.summary().temple.cleared);
  if(stages.at(-1)!==i+1)throw Error('Stage '+i+' not cleared by native deaths');
 }
 const beforeClaim=api.summary(),coins=g.__highflyRpg.state.coins,xp=g.xp;move(q.crown);const claim=q.action();const again=q.action();const afterClaim=api.summary();
 const afterCoins=g.__highflyRpg.state.coins,afterXp=g.xp;
 const archives=[];
 for(const s of window.__hfOneWorld.plan.sites.filter(s=>s.id!=='temple')){
  const b=window.__hfOneWorld.buildings.find(b=>b.site===s);
  const bb=b.geo.boundingBox;const a=s.interest?.[0]??s.entry;
  move({x:(bb.min.x+bb.max.x)/2,y:Math.max(bb.min.y,Math.min(bb.max.y,a.y)),z:(bb.min.z+bb.max.z)/2});
  const anchor=q.findAnchor(s);if(anchor){move(anchor);archives.push({id:s.id,read:q.action(),anchor})}else archives.push({id:s.id,read:false,anchor:null});
 }
 return {first,discovered,stages,beforeClaim,claim,again,afterClaim,coinsDelta:afterCoins-coins,xpDelta:afterXp-xp,archives,final:api.summary(),saved:JSON.parse(localStorage.getItem('hf703-monolith-journal-v1'))}
 });
 console.log('HF704_SECRETS '+JSON.stringify(report.secrets));
 assert.ok(report.secrets.discovered.mapPins.includes('hf703:temple'));assert.equal(report.secrets.stages.length,16);assert.ok(report.secrets.claim&&!report.secrets.again);assert.equal(report.secrets.coinsDelta,500);assert.equal(report.secrets.xpDelta,350);assert.equal(report.secrets.saved.temple.status,'done');assert.equal(report.secrets.saved.temple.cleared,16);assert.equal(Object.keys(report.secrets.saved.temple.kills).length,32);assert.equal(report.secrets.final.activeEnemies,0);
 assert.deepEqual(errors,[]);
 // Separate Chromium processes: no concurrent full-world SwiftShader contexts.
 await p.close();await browser.close();
 browser=await chromium.launch({headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
 const visual=await browser.newPage({viewport:{width:900,height:420},deviceScaleFactor:1,isMobile:true,hasTouch:true});
 visual.on('pageerror',e=>{errors.push(String(e));console.error('HF704_INSPECT_PAGEERROR',String(e))});
 visual.on('console',m=>{if(m.type()==='error'||m.type()==='warning'||/HF704|hero|P555|WebGL|loaded/i.test(m.text()))console.log('HF704_INSPECT_CONSOLE',m.type(),m.text().slice(0,1800));if(m.type()==='error'&&/shader|GL_INVALID|framebuffer/i.test(m.text()))errors.push(m.text())});
 visual.on('requestfailed',req=>console.log('HF704_INSPECT_REQUEST_FAILED',req.url(),req.failure()?.errorText));
 visual.on('response',res=>{if(res.status()>=400)console.log('HF704_INSPECT_HTTP',res.status(),res.url())});
 await visual.addInitScript(()=>{localStorage.setItem('unsung-vale-save-v1',JSON.stringify({intro:true,xp:37,up:{health:1}}));localStorage.setItem('highfly-rpg-f014-v1',JSON.stringify({items:{hp_potion:7},coins:123}));window.__beforeStorage=Object.keys(localStorage).sort().map(k=>[k,localStorage.getItem(k)])});
 await visual.goto('http://127.0.0.1:4175/HIGHFLY-FREE-FOUNDATION/preview-p55/play-p704-inspect.html?hfqa=1&hftime=dia',{waitUntil:'domcontentloaded',timeout:120000});
 await visual.waitForFunction(()=>window.__hf704Inspector||window.__hf704Error,{},{timeout:1100000});
 report.inspectorBoot=await visual.evaluate(()=>({error:window.__hf704Error??null,game:!!window.__game,arch:!!window.__game?.arch?.group,hero:!!window.__hero?.diagnostics,regions:!!window.__hfP555Regions,director:!!window.__director,renderError:window.__RENDER_ERROR??null,heroStatus:window.__highflyHeroStatus??null}));
 console.log('HF704_INSPECT_BOOT '+JSON.stringify(report.inspectorBoot));assert.equal(report.inspectorBoot.error,null,JSON.stringify(report.inspectorBoot));
 await visual.evaluate(()=>{const g=window.__game;g.respawnAtCheckpoint();const lock=g.input.lockPointer;g.input.lockPointer=()=>{};try{g.start()}finally{g.input.lockPointer=lock}});
 await visual.waitForFunction(()=>window.__game.state==='playing'&&window.__game.player.grounded,{},{timeout:180000});
 report.inspection=[];
 for(const id of ['temple','isles','needles','observatory','stair','orrery','wardens','cloister','loom','span','choir']){
  await visual.locator('#hf704-inspector').tap({timeout:120000});await visual.locator('[data-hf704-go="'+id+'"]').tap({timeout:120000});
  await visual.waitForFunction(id=>window.__hf704Inspector.last()?.id===id,id,{timeout:30000});
  const m=await visual.evaluate(()=>({last:window.__hf704Inspector.last(),secrets:window.__hfMonolithSecrets.summary(),world:window.__hfOneWorld.measure().sceneSame}));
  assert.ok(m.last.ok&&m.last.visible&&m.last.collision,id+' direct arrival '+JSON.stringify(m.last));assert.equal(m.secrets.discovered.length,0);assert.equal(m.secrets.mapPins.length,0);assert.equal(m.secrets.activeEnemies,0);assert.ok(m.world);report.inspection.push(m.last);console.log('HF704_INSPECT_ARRIVAL '+JSON.stringify(m.last));
 }
 const isolation=await visual.evaluate(()=>({before:window.__beforeStorage,after:Object.keys(localStorage).sort().map(k=>[k,Storage.prototype.getItem.call(localStorage,k)]),journal:localStorage.getItem('hf703-monolith-journal-v1'),stored:Object.keys(localStorage).filter(k=>k.startsWith('hf704-one-world:'))}));
 assert.equal(isolation.journal,null);assert.equal(isolation.stored.length,0);
 report.inspectionIsolation=isolation;await visual.close();assert.deepEqual(errors,[]);report.success=true;
}catch(e){report.failure=String(e);throw e}finally{report.errors=errors;fs.writeFileSync('evidence/p704-inspector.json',JSON.stringify(report,null,2));console.log('HF704_RESULT '+JSON.stringify(report));await browser.close()}
