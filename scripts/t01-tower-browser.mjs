import {chromium} from 'playwright';
import fs from 'node:fs';
const browser=await chromium.launch({headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
const page=await browser.newPage({viewport:{width:900,height:420},deviceScaleFactor:1,hasTouch:true,isMobile:true});
const errors=[],rows=[];
page.on('pageerror',e=>errors.push(String(e)));
page.on('console',m=>{if(m.type()==='error'&&/shader error|validation error|GL_INVALID|P555 regions/i.test(m.text()))errors.push(m.text())});
async function ready(floor){
 await page.waitForFunction(f=>window.__hfTower?.floor===f&&window.__hfP555Regions?.open&&window.__game, floor,{timeout:600000});
 await page.evaluate(()=>{const g=window.__game;g.state='playing';g.input.enabled=true;g.emit('state',{state:'playing'})});
 const t=await page.evaluate(()=>({size:window.__hfTower.size,actual:window.__terrain.regionSize,seed:window.__hfTower.regionSeeds}));
 if(t.size!==4096||t.actual!==4096||t.seed.length!==1||t.seed[0]!==floor+1)throw Error('Compact world mismatch '+JSON.stringify(t));
}
async function capture(floor,seed){
 await page.evaluate(s=>window.__hfP555Regions.open(s,true),seed);
 await page.waitForFunction(s=>window.__hfP555Regions.active===s&&!window.__hfP555Regions.busy&&window.__hfNativePopulation?.ready,seed,{timeout:600000});
 const metrics=await page.evaluate(()=>({region:window.__hfP555Regions.metrics(),population:window.__hfNativePopulation.metrics()}));
 if(!metrics.region.surface?.roadTriangles||metrics.population.population!==(floor===1?271:145))throw Error('World surface/population missing '+JSON.stringify(metrics));
 await page.screenshot({path:'tower-floor-'+floor+'.png',timeout:120000});
 rows.push({floor,seed,metrics});
}
async function gate(floor){
 await page.evaluate(()=>{const g=window.__game;window.__hfP555Regions.clear();g.world.stream(-503,-70,6);g.player.spawn(-503,210.5,-70,Math.PI/2);g.player.grounded=true;g.rig.yaw=Math.PI/2;g.rig.snap(g.player)});
 await page.waitForFunction(()=>window.__hfTower.near(),{},{timeout:30000});
 await page.screenshot({path:'tower-portal-'+floor+'.png',timeout:120000});
 const gate=page.locator('#hf-tower-gate');await gate.waitFor({state:'visible'});const b=await gate.boundingBox();if(!b)throw Error('Portal button hidden');await page.mouse.click(b.x+b.width/2,b.y+b.height/2); // navigation readiness is checked separately, not with 30s click timeout
}
async function arrival(){
 await page.waitForFunction(()=>!new URLSearchParams(location.search).has('hfarrival')&&Math.hypot(window.__game.player.pos.x+506,window.__game.player.pos.z+70)<4,{},{timeout:30000});
}
try{
 await page.goto('http://127.0.0.1:4173/HIGHFLY-FREE-FOUNDATION/preview-p55/play-tower.html?hftower=1&hffloor=1&hfqa=1&hftime=dia',{waitUntil:'domcontentloaded',timeout:120000});
 await ready(1);await capture(1,2);
 await page.evaluate(()=>localStorage.setItem('hf-tower-qa-sentinel','shared'));
 await gate(1);await ready(2);await arrival();await capture(2,3);
 if(await page.evaluate(()=>localStorage.getItem('hf-tower-qa-sentinel'))!=='shared')throw Error('Shared experimental save failed');
 await page.evaluate(()=>window.__hfP555Regions.open(2,true));
 if(await page.evaluate(()=>window.__hfP555Regions.active)!==3)throw Error('Disallowed region opened');
 await gate(2);await ready(1);await arrival();
 if(errors.length)throw Error(errors.join('\n'));
}catch(e){errors.push(String(e));throw e}
finally{fs.writeFileSync('tower-qa.json',JSON.stringify({rows,errors},null,2));await browser.close()}
