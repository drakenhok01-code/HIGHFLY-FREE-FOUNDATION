import {chromium} from 'playwright';
import fs from 'node:fs';
const base='http://127.0.0.1:4173/HIGHFLY-FREE-FOUNDATION/preview-p55/';
const browser=await chromium.launch({headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
const context=await browser.newContext({viewport:{width:823,height:384},deviceScaleFactor:1,hasTouch:true,isMobile:true,userAgent:'Mozilla/5.0 (Linux; Android 16; SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36'});
// Reproduce an existing player's save, rather than overriding game.state or skipping lighting bakes.
await context.addInitScript(()=>{if(!localStorage.getItem('unsung-vale-save-v1')){const pos={x:-519,y:210.5,z:-70,yaw:Math.PI/2};localStorage.setItem('unsung-vale-save-v1',JSON.stringify({intro:true,checkpoint:pos,tuned:[]}));localStorage.setItem('highfly-unsung-resume-v1',JSON.stringify({v:1,pos}));}});
const page=await context.newPage(),errors=[],rows=[];
page.on('pageerror',e=>errors.push(String(e)));
page.on('console',m=>{if(m.type()==='error'&&/shader error|validation error|GL_INVALID|P555 regions/i.test(m.text()))errors.push(m.text())});
async function ready(floor){
 await page.waitForFunction(f=>window.__game&&window.__hfP555Regions&&window.__hero&&window.__hfP581Tower?.floor===f,floor,{timeout:1200000});
 // Use original UI rather than force playing; this deliberately does NOT use hfqa or hftime.
 await page.waitForFunction(()=>!document.querySelector('#boot')||document.querySelector('#boot').classList.contains('gone'),{},{timeout:1200000});
 const play=page.locator('[data-act="play"]');
 if(await play.isVisible())await play.click({timeout:30000,noWaitAfter:true});
 await page.waitForFunction(()=>window.__game.state==='playing',{},{timeout:120000});
 await page.waitForTimeout(2500);
 if(await page.getByRole('button',{name:'Guardar apariencia',exact:true}).isVisible())await page.getByRole('button',{name:'Guardar apariencia',exact:true}).click();
 await page.waitForTimeout(3000);
 const d=await page.evaluate(()=>({floor:window.__hfP581Tower.floor,size:window.__terrain.regionSize,seeds:window.__hfP555Regions.regions.map(p=>p.seed)}));
 if(d.size!==(floor===1?16384:4096)||d.seeds.length!==(floor===1?8:1)||floor===2&&d.seeds[0]!==3)throw Error('World mismatch '+JSON.stringify(d));
 rows.push(d);
 await page.screenshot({path:'p581-tower-start-'+floor+'.png',timeout:120000});
}
async function gate(){
 await page.evaluate(()=>{const g=window.__game;window.__hfP555Regions.clear();g.world.stream(-503,-70,6);g.player.spawn(-503,210.52,-70,Math.PI/2);g.player.grounded=true;g.rig.yaw=Math.PI/2;g.rig.snap(g.player)});
 await page.waitForFunction(()=>window.__hfP581Tower.near()&&document.querySelector('#hf-p581-tower-gate')?.getBoundingClientRect().width>0,{},{timeout:60000});
 const b=await page.locator('#hf-p581-tower-gate').boundingBox();if(!b)throw Error('No portal button');
 await page.screenshot({path:'p581-tower-portal-'+rows.at(-1).floor+'.png',timeout:120000});
 await page.mouse.click(b.x+b.width/2,b.y+b.height/2);
}
try{
 await page.goto(base+'play-p581-tower.html',{waitUntil:'domcontentloaded',timeout:120000});await ready(1);
 await gate();await ready(2);
 await page.waitForFunction(()=>!new URLSearchParams(location.search).has('hfarrival'),{},{timeout:120000});
 await page.evaluate(()=>window.__hfP555Regions.open(3,true));
 await page.waitForFunction(()=>window.__hfP555Regions.active===3&&!window.__hfP555Regions.busy&&window.__hfNativePopulation?.ready,{},{timeout:600000});
 const city=await page.evaluate(()=>({population:window.__hfNativePopulation.metrics().population,surface:window.__hfP555Regions.metrics().surface}));
 if(city.population!==145||!city.surface?.roadTriangles)throw Error('Puertaria '+JSON.stringify(city));
 await page.waitForTimeout(3000);await page.screenshot({path:'p581-tower-puertaria.png',timeout:120000});
 await gate();
 await page.waitForURL('**/play-p581-tower.html?**',{timeout:180000});await ready(1);
 if(errors.length)throw Error(errors.join('\n'));
}catch(e){errors.push(String(e));console.error(e);throw e}
finally{fs.writeFileSync('p581-tower-qa.json',JSON.stringify({rows,errors},null,2));await browser.close()}
