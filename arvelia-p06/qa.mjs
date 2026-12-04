import {chromium} from 'playwright';import assert from 'node:assert/strict';import fs from 'node:fs';
const b=await chromium.launch({headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:1440,height:900},acceptDownloads:true}),errors=[],missing=[],report={};p.on('pageerror',e=>errors.push(String(e)));p.on('response',r=>{if(r.status()>=400&&r.url().includes('127.0.0.1:4175')&&!r.url().endsWith('favicon.ico'))missing.push([r.status(),r.url()])});
const url='http://127.0.0.1:4175/HIGHFLY-FREE-FOUNDATION/preview-p55/arvelia-golden/index.html';
async function ready(path){await p.goto(url+path,{waitUntil:'domcontentloaded',timeout:120000});await p.waitForFunction(()=>window.__p06?.ready,{},{timeout:600000})}
const snap=()=>p.evaluate(()=>window.__p06.metrics());
try{
 await ready('?world=clean&hfqa=1');report.initial=await snap();assert.equal(report.initial.records.length,0);assert.equal(report.initial.actors,0);assert.equal(report.initial.prefabs,83);assert.equal(report.initial.catalogue,216);assert.deepEqual(report.initial.raw,report.initial.height);
 const a=await p.evaluate(()=>window.__p06.qa.wallPlan());report.drag=a;console.log('P06_DRAG_PLAN '+JSON.stringify(a));
 for(const pt of [a.a,a.b])assert.equal(await p.evaluate(({x,y})=>document.elementFromPoint(x,y)?.tagName,pt),'CANVAS','wall drag must hit canvas');
 await p.mouse.move(a.a.x,a.a.y);await p.mouse.down();await p.mouse.move(a.b.x,a.b.y,{steps:24});await p.mouse.up();
 await p.waitForFunction(()=>!window.__p06.qa.busy()&&window.__p06.metrics().records.length>=4,{},{timeout:90000}).catch(async e=>{console.log('P06_DRAG_STATUS',await p.locator('#edStatus').textContent(),JSON.stringify(await snap()));throw e});
 const after=await snap();report.afterDrag=after.records;assert.equal(after.records.length,a.expected);
 const bounds=await p.evaluate(()=>window.__p06.qa.wallBounds());report.bounds=bounds;
 for(let i=1;i<bounds.length;i++){assert.ok(Math.abs(bounds[i].min[0]-bounds[i-1].max[0])<.025,'wall gap');assert.ok(Math.abs(bounds[i].min[1]-bounds[i-1].min[1])<.025,'wall height mismatch')}
 await p.screenshot({path:'evidence/p06-wall.png',timeout:120000});
 await p.locator('#edUndo').click();await p.waitForFunction(()=>window.__p06.metrics().records.length===0);
 await p.locator('#edRedo').click();await p.waitForFunction(()=>window.__p06.metrics().records.length===5);
 await p.locator('#edSave').click();
 const saved=(await snap()).records;assert.ok(saved.every(r=>['x','z','rot','scale','offset'].every(k=>!Object.is(r[k],-0))),'canonical persisted numbers');report.saved=saved;await p.reload({waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__p06?.ready,{},{timeout:600000});assert.deepEqual((await snap()).records,saved);report.reopened=true;
 const [dl]=await Promise.all([p.waitForEvent('download'),p.locator('#edExport').click()]);await dl.saveAs('evidence/Unsung-test-export.json');const exportData=JSON.parse(fs.readFileSync('evidence/Unsung-test-export.json','utf8'));assert.equal(exportData.transfer.schema,'HIGHFLY-WORLD-TRANSFER/1');assert.equal(exportData.transfer.records.length,5);assert.ok(exportData.transfer.records.every(r=>Array.isArray(r.world)&&r.world.every(Number.isFinite)));report.exported=5;
 const cam=await p.evaluate(()=>window.__p06.qa.camera());await p.keyboard.down('w');await p.waitForTimeout(500);await p.keyboard.up('w');assert.notDeepEqual(await p.evaluate(()=>window.__p06.qa.camera()),cam);report.wasd=true;
 // Original city is a separate mode and must preserve the castle and its base records.
 await ready('?hfqa=1');const original=await snap();report.original={records:original.records.length,prefabs:original.prefabs,castle:original.records.some(r=>r.name==='castle'&&!r.deleted)};assert.ok(report.original.castle);assert.ok(report.original.records>100);await p.screenshot({path:'evidence/p06-original.png',timeout:180000});
 assert.deepEqual(errors,[]);assert.deepEqual(missing,[]);report.ok=true;
}catch(e){report.failure=String(e);throw e}finally{report.errors=errors;report.missing=missing;fs.writeFileSync('evidence/p06-report.json',JSON.stringify(report,null,2));console.log('P06_R3_REPORT '+JSON.stringify(report));await b.close()}
