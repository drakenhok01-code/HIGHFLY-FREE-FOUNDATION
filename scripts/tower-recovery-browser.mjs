import {chromium} from 'playwright';
import fs from 'node:fs';
const base='http://127.0.0.1:4173/HIGHFLY-FREE-FOUNDATION/preview-p55/';
const browser=await chromium.launch({headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
const context=await browser.newContext({viewport:{width:823,height:384},deviceScaleFactor:1,hasTouch:true,isMobile:true,userAgent:'Mozilla/5.0 (Linux; Android 16; SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36'});
const page=await context.newPage(),errors=[],rows=[];
page.on('pageerror',e=>errors.push(String(e)));
page.on('console',m=>{if(m.type()==='error'&&/shader error|validation error|GL_INVALID|P555 regions/i.test(m.text()))errors.push(m.text())});
async function ready(floor){
 await page.waitForFunction(f=>window.__game&&window.__hfP555Regions?.open&&(!f||window.__hfTower?.floor===f),floor,{timeout:600000});
 await page.evaluate(()=>{const g=window.__game;g.state='playing';g.input.enabled=true;g.emit('state',{state:'playing'})});
}
async function terrace(){
 await page.evaluate(()=>{const g=window.__game;window.__hfP555Regions.clear();g.world.stream(-505,-70,6);g.player.spawn(-505,210.52,-70,Math.PI/2);g.player.grounded=true;g.rig.yaw=Math.PI/2;g.rig.snap(g.player)});
 await page.waitForTimeout(2500);
}
async function snap(name){await page.screenshot({path:name+'.png',timeout:120000});}
async function city(floor){
 const seed=floor+1;
 await page.evaluate(s=>window.__hfP555Regions.open(s,true),seed);
 await page.waitForFunction(s=>window.__hfP555Regions.active===s&&!window.__hfP555Regions.busy&&window.__hfNativePopulation?.ready,seed,{timeout:600000});
 const data=await page.evaluate(()=>({regions:window.__hfP555Regions.regions.map(p=>p.seed),surface:window.__hfP555Regions.metrics().surface,population:window.__hfNativePopulation.metrics().population,size:window.__terrain.regionSize}));
 if(data.regions.join()!==String(seed)||data.population!==(seed===2?271:145)||!data.surface?.roadTriangles||data.size!==16384)throw Error(JSON.stringify(data));
 await page.evaluate(()=>window.__hfP555Regions.qaJumpCenter());
 await page.waitForTimeout(2500);await snap('recovery-city-'+floor);rows.push({floor,...data});
}
async function gate(){
 await terrace();await page.evaluate(()=>{const g=window.__game;g.player.spawn(-503,210.52,-70,Math.PI/2);g.player.grounded=true;g.rig.snap(g.player)});
 const button=page.locator('#hf-tower-gate');
 try{await page.waitForFunction(()=>window.__hfTower.near()&&document.querySelector('#hf-tower-gate')?.getBoundingClientRect().width>0,{},{timeout:60000});await button.waitFor({state:'visible',timeout:30000});await button.click({timeout:30000,noWaitAfter:true});}catch(e){console.error('PORTAL_CONTEXT',JSON.stringify(await page.evaluate(()=>({floor:window.__hfTower.floor,near:window.__hfTower.near(),pos:window.__game.player.pos.toArray(),grounded:window.__game.player.grounded,state:window.__game.state,cine:!!window.__game.cine,button:document.querySelector('#hf-tower-gate')?.outerHTML}))));throw e;}
}
async function arrival(){
 await page.waitForFunction(()=>!new URLSearchParams(location.search).has('hfarrival')&&Math.hypot(window.__game.player.pos.x+505,window.__game.player.pos.z+70)<4,{},{timeout:30000});
}
try{
 // Use the exact published P582 binary as reference, same viewport and camera.
 await page.goto(base+'play-p582.html?hfqa=1&hftime=dia',{waitUntil:'domcontentloaded',timeout:120000});
 await ready(0);await terrace();await snap('recovery-reference');
 await page.evaluate(()=>localStorage.setItem('highfly-hud-compass-scale-f0131','1.15'));
 await page.goto(base+'play-tower-recovery.html?hfqa=1&hftime=dia',{waitUntil:'domcontentloaded',timeout:120000});
 await ready(1);
 if(await page.evaluate(()=>localStorage.getItem('highfly-hud-compass-scale-f0131'))!=='1.15')throw Error('Existing HUD preferences lost');
 await terrace();await snap('recovery-portal-1');
 await city(1);await gate();await ready(2);await arrival();await snap('recovery-portal-2');
 await city(2);await gate();await ready(1);await arrival();
 if(errors.length)throw Error(errors.join('\n'));
}catch(e){errors.push(String(e));console.error(e);throw e}
finally{fs.writeFileSync('recovery-qa.json',JSON.stringify({rows,errors},null,2));await browser.close()}
