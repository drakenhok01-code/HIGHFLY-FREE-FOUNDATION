import {chromium} from 'playwright';import assert from 'node:assert/strict';import fs from 'node:fs';
const b=await chromium.launch({headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
const p=await b.newPage({viewport:{width:900,height:420},deviceScaleFactor:1,isMobile:true,hasTouch:true});const errors=[],missing=[],report={};p.on('pageerror',e=>errors.push(String(e)));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});p.on('response',r=>{if(r.status()>=400&&r.url().startsWith('http://127.0.0.1:4175/'))missing.push([r.status(),r.url()])});
const metrics=()=>p.evaluate(()=>window.__hfWorldForgeN3.metrics());
try{
 await p.addInitScript(()=>localStorage.setItem('hf715-quest:unsung-vale-save-v1',JSON.stringify({intro:true,xp:37})));
 await p.goto('http://127.0.0.1:4175/HIGHFLY-FREE-FOUNDATION/preview-p55/play-world-forge-n3.html?hfqa=1&hftime=dia',{waitUntil:'domcontentloaded',timeout:120000});
 await p.waitForFunction(()=>window.__hfWorldForgeN3?.ready&&window.__director&&window.__hero,{},{timeout:900000});
 await p.evaluate(()=>{const g=window.__game;g.respawnAtCheckpoint();const l=g.input.lockPointer;g.input.lockPointer=()=>{};try{g.start()}finally{g.input.lockPointer=l}});
 await p.waitForFunction(()=>window.__game.state==='playing'&&window.__game.player.grounded,{},{timeout:180000});
 report.initial=await metrics();assert.equal(report.initial.objects,0);assert.equal(report.initial.interiors,0);assert.equal(report.initial.cathedral,22);assert.ok(report.initial.medieval>800);assert.ok(report.initial.sameScene);
 // Keep a real touch event; never force-click or open via the debug API.
 report.hit=await p.evaluate(()=>{const e=document.querySelector('#wf-toggle'),r=e.getBoundingClientRect(),h=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return {id:h?.id,tag:h?.tagName,rect:[r.x,r.y,r.width,r.height],pointer:getComputedStyle(e).pointerEvents,hidden:e.hidden}});
 assert.equal(report.hit.id,'wf-toggle',JSON.stringify(report.hit));
 await p.locator('#wf-toggle').tap({timeout:180000});
 await p.locator('#wf-panel').waitFor({state:'visible',timeout:180000});
 report.opened=await metrics();assert.equal(report.opened.editing,true);assert.equal(report.opened.input.toggle,1);assert.ok(report.opened.input.events.includes('toggle:pointerup:touch'));
 await p.evaluate(async()=>{const w=window.__hfWorldForgeN3;w.visit(1334,-561);await w.add({id:'pilot',asset:'n3:pilot',x:1340,z:-560,y:0,scale:1,rot:0,doorX:0,doorZ:4.2,interior:'pilot',solid:true});await w.add({id:'road',asset:'road:stone',width:5,points:[[1334,-548],[1340,-550],[1350,-550]]});await w.add({id:'cat-house',asset:'cathedral:house-timber-gable-door',x:1355,z:-561,y:0,scale:1,rot:0,doorX:0,doorZ:4.2,interior:'',solid:true});await w.add({id:'far',asset:'n3:wall',x:1700,z:-561,y:0,scale:1,rot:0,doorX:0,doorZ:0,interior:'',solid:true});w.choose('pilot')});
 report.placed=await metrics();assert.equal(report.placed.objects,4);assert.equal(report.placed.active,3);assert.equal(report.placed.interiors,0);assert.ok(report.placed.collisions>=1);
 await p.screenshot({path:'evidence/wf-editor.png',timeout:120000});
 await p.locator('#wf-visit').tap({timeout:180000});await p.locator('#wf-door').waitFor({state:'visible',timeout:120000});await p.locator('#wf-door').tap({timeout:180000});await p.waitForFunction(()=>window.__hfWorldForgeN3.metrics().interiors===1,{},{timeout:120000});
 await p.waitForFunction(()=>window.__game.player.grounded,{},{timeout:120000});report.interior=await metrics();assert.equal(report.interior.active,0);assert.equal(report.interior.input.door,1);assert.ok(report.interior.input.events.includes('door:pointerup:touch'));await p.screenshot({path:'evidence/wf-interior.png',timeout:120000});
 await p.locator('#wf-door').tap({timeout:180000});await p.waitForFunction(()=>{const m=window.__hfWorldForgeN3.metrics();return m.interiors===0&&!m.busy&&m.active===3},{},{timeout:180000});report.returned=await metrics();assert.equal(report.returned.input.door,2);
 await p.evaluate(()=>window.__hfWorldForgeN3.visit(1700,-561));await p.waitForFunction(()=>{const m=window.__hfWorldForgeN3.metrics();return m.active===1&&!m.streaming},{},{timeout:180000});report.far=await metrics();
 await p.reload({waitUntil:'domcontentloaded',timeout:120000});await p.waitForFunction(()=>window.__hfWorldForgeN3?.ready,{},{timeout:900000});report.restored=await metrics();assert.equal(report.restored.objects,4);assert.equal(report.restored.interiors,0);assert.deepEqual(errors,[]);assert.deepEqual(missing,[]);report.ok=true;
}catch(e){report.failure=String(e);throw e}finally{report.errors=errors;report.missing=missing;console.log('WF_N3_REPORT '+JSON.stringify(report));fs.writeFileSync('evidence/wf-n3.json',JSON.stringify(report,null,2));await b.close()}
