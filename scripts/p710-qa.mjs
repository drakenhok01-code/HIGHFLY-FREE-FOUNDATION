import {chromium} from 'playwright';import assert from 'node:assert/strict';import fs from 'node:fs';
let browser=await chromium.launch({headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']}),p=await browser.newPage({viewport:{width:900,height:420},deviceScaleFactor:1,isMobile:true,hasTouch:true}),errors=[],report={};
p.on('pageerror',e=>{errors.push(String(e));console.error('HF710_PAGE_ERROR',String(e))});p.on('console',m=>{if(/HF704/.test(m.text()))console.log(m.text());if(m.type()==='error'&&/shader|GL_INVALID|framebuffer/i.test(m.text()))errors.push(m.text())});
try{
 await p.addInitScript(()=>{localStorage.setItem('unsung-vale-save-v1',JSON.stringify({intro:true,xp:37,up:{health:1}}));localStorage.setItem('highfly-rpg-f014-v1',JSON.stringify({items:{hp_potion:7},coins:123,skillSlots:['dash','attack',null,null,null,null]}))});
 await p.goto('http://127.0.0.1:4175/HIGHFLY-FREE-FOUNDATION/preview-p55/play-p710.html?hfqa=1&hftime=dia',{waitUntil:'domcontentloaded',timeout:120000});
 // Fail immediately on module import errors instead of waiting 15 minutes.
 await Promise.race([p.waitForFunction(()=>window.__hfArvelia||window.__hf710Error,{},{timeout:900000}),p.waitForEvent('pageerror',{timeout:900000}).then(e=>{throw Error('Arvelia boot: '+String(e))})]);assert.equal(await p.evaluate(()=>window.__hf710Error),undefined);assert.deepEqual(errors,[]);
 await p.waitForFunction(()=>window.__hf710CrestReady||window.__hf710CrestError,{},{timeout:30000});assert.equal(await p.evaluate(()=>window.__hf710CrestError),undefined);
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
 // Previous inspector remains byte-identical. Audit Arvelia's physical surfaces.
 report.city=await p.evaluate(()=>{const api=window.__hfArvelia;return {state:api.state(),audit:api.qaAudit()}});
 console.log('HF710_CITY_AUDIT '+JSON.stringify(report.city));
 assert.equal(report.city.state.registry,70);assert.ok(report.city.state.built>=12&&report.city.state.built<=16);assert.equal(report.city.state.built+report.city.state.missing.length,16);assert.equal(report.city.state.doors,report.city.state.built-(report.city.state.plots.some(s=>s.id==='market-b')?1:0));assert.equal(report.city.state.bridge.fountains,2);assert.equal(report.city.state.bridge.plazaWidth,84);
 assert.ok(report.city.state.cityRoot&&report.city.state.mates>=1);
 assert.ok(report.city.state.triangles<300000,'City geometry cap exceeded');
 for(const a of report.city.audit.rows){assert.ok(Math.abs(a.floor-a.expected)<.14,a.id+' ground floor');if(a.upperExpected!==null)assert.ok(Math.abs(a.upper-a.upperExpected)<.14,a.id+' upper floor')}
 for(const a of [...report.city.audit.bridge,...report.city.audit.plaza])assert.ok(Math.abs(a.actual-a.y)<.18,'Bridge or plaza floor discontinuity '+JSON.stringify(a));
 assert.ok(report.city.audit.closedHit<1.65&&report.city.audit.openHit>1.95,'Door collision not changed');
 assert.ok(report.city.audit.stairs.up.ok&&report.city.audit.stairs.down?.ok,'Guild stair traversal failed');
 await p.evaluate(()=>{const g=window.__game,a=window.__hfArvelia.plan.banks[0],player=g.player;g.world.stream(a.x,a.z,8);player.pos.set(a.x,g.terrain.heightAt(a.x,a.z)+.1,a.z);player.vel.set(0,0,0);player.setState('move');player.grounded=true;player.inCombat=false;g.rig.snap(player)});
 await p.locator('#hf710-travel').tap({timeout:120000});await p.waitForFunction(()=>window.__hfArvelia.state().lastTravel,{},{timeout:30000});
 const captureCity=async(mode)=>{const image=await p.evaluate(mode=>{const g=window.__game,api=window.__hfArvelia,pipe=g.pipe,c=pipe.camera,s=api.plan.plots.find(s=>s.id==='guild-b'),old=c.position.clone(),rot=c.quaternion.clone(),pos=g.player.pos.clone();try{let x,y,z;if(mode==='guild-interior'){x=s.x+1;y=s.y+1.8;z=s.z+s.facing*6;c.position.set(x,y,z);c.lookAt(s.x,s.y+1.5,s.z-s.facing*5)}else if(mode==='guild-exterior'){x=s.x+18;y=s.y+12;z=s.z+s.facing*30;c.position.set(x,y,z);c.lookAt(s.x,s.y+5,s.z)}else{const a=api.plan.banks[0],b=api.plan.banks[1];x=api.plan.cx+240;y=Math.max(a.land.hi,b.land.hi)+190;z=(a.z+b.z)/2+210;c.position.set(x,y,z);c.lookAt(api.plan.cx,10,(a.z+b.z)/2)}g.player.pos.set(x,y,z);g.world.stream(x,z,8);c.updateMatrixWorld(true);pipe.render(1/60);pipe.renderer.getContext().finish();return pipe.renderer.domElement.toDataURL('image/png')}finally{g.player.pos.copy(pos);c.position.copy(old);c.quaternion.copy(rot);c.updateMatrixWorld(true)}},mode);fs.writeFileSync('evidence/'+mode+'.png',Buffer.from(image.split(',')[1],'base64'))};
 await captureCity('guild-interior');await captureCity('guild-exterior');await captureCity('arvelia-banks');
 assert.deepEqual(errors,[]);report.success=true;
}catch(e){report.failure=String(e);throw e}finally{report.errors=errors;fs.writeFileSync('evidence/p710-arvelia.json',JSON.stringify(report,null,2));console.log('HF710_RESULT '+JSON.stringify(report));await browser.close()}
