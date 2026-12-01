import {chromium} from 'playwright';import assert from 'node:assert/strict';import fs from 'node:fs';
const browser=await chromium.launch({headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']}),p=await browser.newPage({viewport:{width:900,height:420},deviceScaleFactor:1,isMobile:true,hasTouch:true}),errors=[],report={};
p.on('pageerror',e=>errors.push(String(e)));p.on('console',m=>{if(/HF702/.test(m.text()))console.log(m.text());if(m.type()==='error'&&/shader|GL_INVALID|framebuffer/i.test(m.text()))errors.push(m.text())});
try{
 await p.addInitScript(()=>{localStorage.setItem('unsung-vale-save-v1',JSON.stringify({intro:true,xp:37,up:{health:1}}));localStorage.setItem('highfly-rpg-f014-v1',JSON.stringify({items:{hp_potion:7},coins:123,skillSlots:['dash','attack',null,null,null,null]}))});
 await p.goto('http://127.0.0.1:4175/HIGHFLY-FREE-FOUNDATION/preview-p55/play-p702.html?hfqa=1&hftime=dia',{waitUntil:'domcontentloaded',timeout:120000});
 await p.waitForFunction(()=>window.__hfOneWorld||window.__hf702Error,{},{timeout:900000});assert.equal(await p.evaluate(()=>window.__hf702Error),undefined);
 await p.evaluate(()=>{const g=window.__game;g.respawnAtCheckpoint();const l=g.input.lockPointer;g.input.lockPointer=()=>{};try{g.start()}finally{g.input.lockPointer=l}});
 await p.waitForFunction(()=>window.__game.state==='playing'&&window.__game.player.grounded,{},{timeout:180000});
 report.before=await p.evaluate(()=>{const g=window.__game,r=window.__highflyRpg;return {pos:g.player.pos.toArray(),xp:g.xp,coins:r.state.coins,items:r.state.items,health:g.player.health,world:window.__hfOneWorld.measure()}});
 const m=report.before.world;assert.equal(m.sites.length,11);for(const k of ['sceneSame','rendererSame','playerSame','worldSame','terrainSame','peopleSame'])assert.ok(m[k],k);assert.ok(m.triangles<1200000&&m.meshes<=22);assert.equal(m.sites.find(s=>s.id==='temple').tiers,16);assert.equal(m.sites.find(s=>s.id==='loom').diameter,560);assert.equal(m.sites.find(s=>s.id==='orrery').diameter,690);assert.ok(m.sites.find(s=>s.id==='stair').steps>=4000);assert.ok(m.sites.find(s=>s.id==='choir').count>150);assert.ok(m.sites.find(s=>s.id==='needles').count>80);assert.ok(m.sites.find(s=>s.id==='cloister').cells>100);assert.equal(m.sites.find(s=>s.id==='isles').count,8);
 // Exercise the real touch button, not a QA teleport API. Keep exact RPG state.
 const snapshot=()=>p.evaluate(()=>{const g=window.__game,a=g.player,r=window.__highflyRpg;return {xp:g.xp,coins:r.state.coins,items:r.state.items,health:a.health,refrains:a.refrains,checkpoint:g.checkpoint,pos:a.pos.toArray(),state:a.state,grounded:a.grounded,url:location.href,waypoint:window.__hfOneWorld.measure().waypoint,world:window.__hfOneWorld.measure()}});
 await p.evaluate(()=>{const a=window.__game.player;a.health=Math.min(a.healthMax,95);a.refrains=Math.max(0,a.refrainMax-1)});
 const before=await snapshot();assert.ok(before.waypoint.candidates>0,'No waypoint candidates '+JSON.stringify(before.waypoint));await p.locator('#hf701-waypoint').tap({timeout:120000});await p.waitForFunction(()=>{const a=window.__hfOneWorld.measure().waypoint;return a.lastTravel||a.lastFailure},{},{timeout:120000});const after=await snapshot();assert.ok(after.waypoint.lastTravel,'Unsafe landing '+JSON.stringify(after.waypoint));
 for(const k of ['xp','coins','items','health','refrains','checkpoint','url'])assert.deepEqual(after[k],before[k],k+' changed in travel');
 assert.ok(after.grounded&&after.state==='move');assert.ok(after.waypoint.lastTravel.distance>=1350&&after.waypoint.lastTravel.distance<=1650);assert.equal(after.waypoint.lastTravel.active,0);
 for(const k of ['sceneSame','rendererSame','playerSame','worldSame','terrainSame','peopleSame'])assert.ok(after.world[k],k);
 report.travel={before,after};console.log('HF702_TRAVEL '+JSON.stringify(after.waypoint));
 // Restore only the QA test health/refrains before existing regression check.
 await p.evaluate(h=>{const a=window.__game.player;a.health=h;a.refrains=a.refrainMax},report.before.health);
 report.walk=await p.evaluate(()=>window.__hfOneWorld.qaWalk());console.log('HF702_WALK '+JSON.stringify(report.walk));assert.ok(report.walk.up&&report.walk.down&&report.walk.floorsPassed,'Continuous temple staircase or upper floor sampling failed');assert.ok(report.walk.near>0&&report.walk.far===0&&report.walk.unloads>0,'Regional collision release failed');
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
 for(const k of ['xp','coins','items','health'])assert.deepEqual(report.after[k],report.before[k],k);assert.deepEqual(errors,[]);report.success=true;
}catch(e){report.failure=String(e);throw e}finally{report.errors=errors;fs.writeFileSync('evidence/p702-supreme.json',JSON.stringify(report,null,2));console.log('HF702_RESULT '+JSON.stringify(report));await browser.close()}
