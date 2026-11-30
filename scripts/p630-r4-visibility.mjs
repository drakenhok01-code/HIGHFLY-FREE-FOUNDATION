import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const browser=await chromium.launch({headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
const page=await browser.newPage({viewport:{width:900,height:420},deviceScaleFactor:1,isMobile:true,hasTouch:true});
const errors=[],report={};page.on('pageerror',e=>errors.push(String(e)));page.on('console',m=>{if(m.type()==='error'&&/shader|GL_INVALID|framebuffer/i.test(m.text()))errors.push(m.text())});
try{
 await page.addInitScript(()=>{if(!localStorage.getItem('unsung-vale-save-v1')){localStorage.setItem('unsung-vale-save-v1',JSON.stringify({intro:true,xp:37,up:{health:1}}));localStorage.setItem('highfly-rpg-f014-v1',JSON.stringify({items:{hp_potion:7},coins:123}))}});
 await page.goto('http://127.0.0.1:4175/HIGHFLY-FREE-FOUNDATION/preview-p55/play-p630.html?hfqa=1&hftime=dia',{waitUntil:'domcontentloaded',timeout:120000});
 await page.waitForFunction(()=>window.__hf594Gate?.world==='aetheria',{},{timeout:540000});
 await page.evaluate(()=>{const g=window.__game;g.respawnAtCheckpoint();const l=g.input.lockPointer;g.input.lockPointer=()=>{};try{g.start()}finally{g.input.lockPointer=l}});
 await page.waitForFunction(()=>window.__game.state==='playing'&&window.__game.player.grounded&&!window.__hfP555Regions.busy,{},{timeout:120000});
 // Actual native renderer, not a fake visible flag; aim a diagnostic camera at
 // each target and record opaque-scene onAfterRender submissions.
 const aim=async kind=>page.evaluate(kind=>{
  const g=window.__game,pipe=g.people.pipe,cam=pipe.camera,m=window.__hfApex.measure(),t=m[kind],pos=cam.position.clone(),quat=cam.quaternion.clone();
  if(!t)throw Error('Missing '+kind);
  try{cam.position.set(t.x-4,t.y+(kind==='wen'?1.7:4.4),t.z+9);cam.lookAt(t.x,t.y+(kind==='wen'?.65:3.7),t.z);cam.updateMatrixWorld(true);pipe.render(1/60);pipe.renderer.getContext().finish();return window.__hfApex.measure()}
  finally{cam.position.copy(pos);cam.quaternion.copy(quat);cam.updateMatrixWorld(true)}
 },kind);
 report.start=await page.evaluate(()=>window.__hfApex.measure());
 report.wenFirst=await aim('wen');assert.ok(report.wenFirst.wen.draws>report.start.wen.draws,'Wen not drawn');
 await page.screenshot({path:'evidence/wen-first.png',timeout:120000});
 report.portalFirst=await aim('portal');assert.ok(report.portalFirst.portal.draws>report.wenFirst.portal.draws,'Portal not drawn');
 await page.screenshot({path:'evidence/portal-first.png',timeout:120000});
 const time=Date.now();await page.waitForTimeout(26000);
 report.after=await page.evaluate(()=>window.__hfApex.measure());assert.ok(Date.now()-time>=25000);
 report.wenLater=await aim('wen');assert.ok(report.wenLater.wen.draws>report.after.wen.draws&&report.wenLater.wen.attached,'Wen disappeared');
 report.portalLater=await aim('portal');assert.ok(report.portalLater.portal.draws>report.wenLater.portal.draws&&report.portalLater.portal.attached,'Portal disappeared');
 assert.ok(report.portalLater.frames>report.portalFirst.frames);assert.deepEqual(errors,[]);
 await page.waitForFunction(()=>{const b=document.querySelector('#hf594-gate');return b&&!b.hidden&&!b.disabled},{},{timeout:90000});
 report.success=true;
}catch(e){report.failure=String(e);throw e}finally{fs.writeFileSync('evidence/p630-r4-visibility.json',JSON.stringify({...report,errors},null,2));console.log('P630_R4_VISIBILITY '+JSON.stringify({...report,errors}));await browser.close()}
