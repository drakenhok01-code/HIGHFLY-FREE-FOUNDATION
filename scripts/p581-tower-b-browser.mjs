import {chromium} from 'playwright';
import fs from 'node:fs';
const base='http://127.0.0.1:4173/HIGHFLY-FREE-FOUNDATION/preview-p55/';
const browser=await chromium.launch({headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
const context=await browser.newContext({viewport:{width:823,height:384},deviceScaleFactor:1,hasTouch:true,isMobile:true,userAgent:'Mozilla/5.0 (Linux; Android 16; SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36'});
await context.addInitScript(()=>{if(!localStorage.getItem('unsung-vale-save-v1')){const pos={x:-519,y:210.5,z:-70,yaw:Math.PI/2};localStorage.setItem('unsung-vale-save-v1',JSON.stringify({intro:true,checkpoint:pos,tuned:[]}));localStorage.setItem('highfly-unsung-resume-v1',JSON.stringify({v:1,pos}));}});
const page=await context.newPage(),errors=[],rows=[];
page.on('pageerror',e=>errors.push(String(e)));page.on('console',m=>{if(m.type()==='error'&&/shader error|validation error|GL_INVALID|P555 regions|TOWER B/i.test(m.text()))errors.push(m.text())});
async function snap(name){await page.screenshot({path:name+'.png',timeout:120000})}
async function ready(floor){
 await page.waitForFunction(f=>window.__game&&window.__hfP555Regions&&window.__hero&&window.__hfP581Tower?.floor===f,floor,{timeout:1200000});
 await page.waitForFunction(()=>!document.querySelector('#boot')||document.querySelector('#boot').classList.contains('gone'),{},{timeout:1200000});
 const play=page.locator('[data-act="play"]');if(await play.isVisible())await play.click({timeout:30000,noWaitAfter:true});
 await page.waitForFunction(()=>window.__game.state==='playing',{},{timeout:120000});await page.waitForTimeout(2500);
 const appearance=page.getByRole('button',{name:'Guardar apariencia',exact:true});if(await appearance.isVisible())await appearance.click();
 if(floor===2){await page.waitForFunction(()=>window.__hfP581Tower.arrived||window.__hfP581Tower.error,{},{timeout:600000});const err=await page.evaluate(()=>window.__hfP581Tower.error);if(err)throw Error(err)}
 else if(new URL(page.url()).searchParams.has('hfarrival'))await page.waitForFunction(()=>window.__hfP581Tower.arrived,{},{timeout:120000});
 const row=await page.evaluate(()=>{
  const t=window.__hfP581Tower,r=window.__hfP555Regions,g=window.__game,a=t.anchor,s=t.safe;
  const at=g.world.floorBelow(s.x,s.y+1,s.z,4),actual=g.player.pos;
  return {floor:t.floor,size:window.__terrain.regionSize,seeds:r.regions.map(p=>p.seed),meshCount:t.gate.children.length,anchor:a,safe:s,ground:at,player:{x:actual.x,y:actual.y,z:actual.z},zone:t.zone,active:r.active,population:window.__hfNativePopulation?.metrics().population??0,surface:r.metrics().surface,arrived:t.arrived};
 });
 if(row.size!==16384||row.meshCount<25||row.seeds.length!==(floor===1?8:1))throw Error('Base mismatch '+JSON.stringify(row));
 if(floor===2&&(row.seeds[0]!==3||row.active!==3||row.population!==145||!row.surface?.roadTriangles||!row.zone||row.zone.half!==2048||Math.hypot(row.player.x-row.safe.x,row.player.z-row.safe.z)>8||!Number.isFinite(row.ground)||Math.abs(row.ground-row.safe.y)>.65||Math.hypot(row.anchor.x+499,row.anchor.z+70)<50))throw Error('Unsafe/wrong city arrival '+JSON.stringify(row));
 rows.push(row);await page.waitForTimeout(1000);await snap('p581-tower-b-start-'+floor);
}
async function gate(floor){
 if(floor===1)await page.evaluate(()=>{const g=window.__game;window.__hfP555Regions.clear();g.world.stream(-503,-70,6);g.player.spawn(-503,210.52,-70,Math.PI/2);g.player.grounded=true;g.rig.yaw=Math.PI/2;g.rig.snap(g.player)});
 // Floor 2 must be reachable straight from the real city arrival, not a QA teleport.
 const button=page.locator('#hf-p581-tower-gate');await page.waitForFunction(()=>window.__hfP581Tower.near()&&document.querySelector('#hf-p581-tower-gate')?.getBoundingClientRect().width>0,{},{timeout:60000});
 await snap('p581-tower-b-portal-'+floor);const b=await button.boundingBox();if(!b)throw Error('Portal button hidden');await page.mouse.click(b.x+b.width/2,b.y+b.height/2);
}
try{
 await page.goto(base+'play-p581-tower-b.html',{waitUntil:'domcontentloaded',timeout:120000});await ready(1);await gate(1);await ready(2);
 await gate(2);await page.waitForURL('**/play-p581-tower-b.html?**',{timeout:180000});await ready(1);
 if(errors.length)throw Error(errors.join('\n'));
}catch(e){errors.push(String(e));console.error(e);throw e}
finally{fs.writeFileSync('p581-tower-b-qa.json',JSON.stringify({rows,errors},null,2));await browser.close()}
