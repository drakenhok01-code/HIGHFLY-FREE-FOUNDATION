import {chromium} from 'playwright';import assert from 'node:assert/strict';import fs from 'node:fs';
const b=await chromium.launch({headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});const p=await b.newPage({viewport:{width:900,height:420},deviceScaleFactor:1,isMobile:true,hasTouch:true});let errors=[],requests=[],report={};p.on('pageerror',e=>errors.push(String(e)));p.on('request',r=>requests.push(r.url()));p.on('console',m=>{if(m.type()==='error'&&/shader|GL_INVALID|framebuffer/i.test(m.text()))errors.push(m.text())});
try{
 await p.addInitScript(()=>{localStorage.setItem('unsung-vale-save-v1',JSON.stringify({intro:true,xp:37,up:{health:1}}));localStorage.setItem('highfly-rpg-f014-v1',JSON.stringify({items:{hp_potion:7},coins:123,skillSlots:['dash','attack',null,null,null,null]}))});
 await p.goto('http://127.0.0.1:4175/HIGHFLY-FREE-FOUNDATION/preview-p55/play-p712.html?hfqa=1&hftime=dia',{waitUntil:'domcontentloaded',timeout:120000});
 await p.waitForFunction(()=>window.__hf712||window.__hf712Error,{},{timeout:900000});assert.equal(await p.evaluate(()=>window.__hf712Error),undefined);
 report.cold=await p.evaluate(()=>window.__hf712.status());assert.equal(report.cold.monolith.status,'cold');assert.equal(report.cold.arvelia.status,'cold');assert.ok(!requests.some(x=>/p712-monolith.js|p712-arvelia-plaza.js/.test(x)));
 await p.evaluate(()=>{const g=window.__game;g.respawnAtCheckpoint();const l=g.input.lockPointer;g.input.lockPointer=()=>{};try{g.start()}finally{g.input.lockPointer=l}});
 await p.waitForFunction(()=>window.__game.state==='playing'&&window.__game.player.grounded,{},{timeout:180000});
 const snapshot=()=>p.evaluate(()=>{const g=window.__game,r=window.__highflyRpg;return {xp:g.xp,coins:r.state.coins,items:r.state.items,health:g.player.health,checkpoint:g.checkpoint}});
 const before=await snapshot();await p.locator('#hf712-travel').tap({timeout:120000});await p.waitForFunction(()=>['ready','failed'].includes(window.__hf712.status().arvelia.status),{},{timeout:180000});report.modules=await p.evaluate(()=>window.__hf712.status());assert.equal(report.modules.arvelia.status,'ready',JSON.stringify(report.modules));assert.equal(report.modules.monolith.status,'cold');
 await p.waitForFunction(()=>window.__hf712Arvelia.state().lastTravel,{},{timeout:30000});assert.deepEqual(await snapshot(),before);
 report.city=await p.evaluate(()=>({state:window.__hf712Arvelia.state(),audit:window.__hf712Arvelia.audit()}));
 const s=report.city.state;for(const k of ['root','sceneSame','rendererSame','playerSame','worldSame','terrainSame'])assert.ok(s[k],k);
 for(const f of [...report.city.audit.floors,...report.city.audit.access])assert.ok(Number.isFinite(f.actual)&&Math.abs(f.actual-f.expected)<.16,JSON.stringify(f));
 assert.ok(report.city.audit.closed<1.65&&report.city.audit.opened>1.95);assert.equal(report.city.audit.far.active,false);assert.ok(!requests.some(x=>x.includes('p712-monolith.js')));
 await p.screenshot({path:'evidence/arvelia-civic.png'});assert.deepEqual(errors,[]);
 report.success=true;
}catch(e){report.failure=String(e);throw e}finally{report.errors=errors;console.log('HF712_RESULT '+JSON.stringify(report));fs.writeFileSync('evidence/p712.json',JSON.stringify(report,null,2));await b.close()}
