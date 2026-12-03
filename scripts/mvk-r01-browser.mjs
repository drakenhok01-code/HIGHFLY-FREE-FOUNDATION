import {chromium} from 'playwright';import assert from 'node:assert/strict';import fs from 'node:fs';
const browser=await chromium.launch({headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
const p=await browser.newPage({viewport:{width:900,height:420},hasTouch:true,isMobile:true,deviceScaleFactor:1});const errors=[],report={};p.on('pageerror',e=>errors.push(String(e)));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
try{
 await p.addInitScript(()=>localStorage.setItem('hf714-native:unsung-vale-save-v1',JSON.stringify({intro:true,xp:37,up:{health:1}})));
 await p.goto('http://127.0.0.1:4175/HIGHFLY-FREE-FOUNDATION/preview-p55/play-mvk-r01.html?hfqa=1&hftime=dia',{waitUntil:'domcontentloaded',timeout:120000});
 await p.waitForFunction(()=>window.__hfMVK&&window.__game?.player&&window.__hero,{}, {timeout:900000});
 await p.evaluate(()=>{const g=window.__game;g.respawnAtCheckpoint();const l=g.input.lockPointer;g.input.lockPointer=()=>{};try{g.start()}finally{g.input.lockPointer=l}});
 await p.waitForFunction(()=>window.__game.state==='playing'&&window.__game.player.grounded,{},{timeout:180000});
 await p.locator('#hf-mvk-tests summary').tap();
 await p.getByRole('button',{name:'Mirador aéreo',exact:true}).tap();
 await p.waitForFunction(()=>['ready','error'].includes(window.__hfMVK.phase),{},{timeout:900000});
 report.town=await p.evaluate(()=>window.__hfMVK.metrics());
 assert.equal(report.town.phase,'ready',JSON.stringify(report.town));assert.equal(report.town.placements,5370);assert.equal(report.town.models,383);assert.ok(report.town.sceneSame);assert.deepEqual(report.town.errors,[]);
 await p.screenshot({path:'evidence/mvk-town.png',timeout:120000});
 await p.evaluate(()=>window.__hfMVK.visit(126,-67));await p.waitForFunction(()=>window.__game.player.grounded,{},{timeout:180000});
 report.walk=await p.evaluate(()=>({position:window.__game.player.pos.toArray(),grounded:window.__game.player.grounded,hud:!document.querySelector('#hf-touch')?.hidden,drawCalls:window.__game.pipe.renderer.info.render.calls,triangles:window.__game.pipe.renderer.info.render.triangles}));
 assert.ok(report.walk.grounded&&report.walk.hud);
 await p.screenshot({path:'evidence/mvk-entrance.png',timeout:120000});
 await p.evaluate(()=>window.__hfMVK.loadInterior('VKI_Tavern_F0'));await p.waitForFunction(()=>window.__game.player.grounded,{},{timeout:180000});
 report.interior=await p.evaluate(()=>({placements:window.__hfMVK.interior.placements,models:window.__hfMVK.interior.models,grounded:window.__game.player.grounded}));assert.equal(report.interior.placements,102);
 await p.screenshot({path:'evidence/mvk-tavern.png',timeout:120000});assert.deepEqual(errors,[]);report.ok=true;
}catch(e){report.error=String(e);throw e}finally{report.errors=errors;fs.writeFileSync('evidence/mvk-r01.json',JSON.stringify(report,null,2));console.log('MVK_R01_REPORT '+JSON.stringify(report));await browser.close()}
