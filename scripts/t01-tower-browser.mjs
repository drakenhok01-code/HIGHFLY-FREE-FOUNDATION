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
}
async function capture(floor,seed,count){
 const seeds=await page.evaluate(()=>window.__hfTower.regionSeeds);
 if(seeds.length!==count||!seeds.includes(seed))throw Error('Wrong floor regions '+JSON.stringify(seeds));
 await page.evaluate(s=>window.__hfP555Regions.open(s,true),seed);
 await page.waitForFunction(s=>window.__hfP555Regions.active===s&&!window.__hfP555Regions.busy&&window.__hfNativePopulation?.ready,seed,{timeout:600000});
 const metrics=await page.evaluate(()=>({region:window.__hfP555Regions.metrics(),population:window.__hfNativePopulation.metrics()}));
 if(!metrics.region.surface?.roadTriangles||metrics.population.population<1)throw Error('World surface/population missing');
 await page.screenshot({path:'tower-floor-'+floor+'.png',timeout:120000});
 rows.push({floor,seeds,metrics});
}
try{
 await page.goto('http://127.0.0.1:4173/HIGHFLY-FREE-FOUNDATION/preview-tower/play-tower.html?hftower=1&hffloor=1&hfqa=1&hftime=dia',{waitUntil:'domcontentloaded',timeout:120000});
 await ready(1);await capture(1,2,8);
 await page.evaluate(()=>{localStorage.setItem('hf-tower-qa-sentinel','shared');});
 await page.getByRole('button',{name:'♜ Piso 1 · Viaje',exact:true}).click();
 await page.getByRole('button',{name:'Ascender al piso 2',exact:true}).click();
 await ready(2);await capture(2,3,1);
 if(await page.evaluate(()=>localStorage.getItem('hf-tower-qa-sentinel'))!=='shared')throw Error('Shared experimental save failed');
 await page.evaluate(()=>window.__hfP555Regions.open(2,true));
 if(await page.evaluate(()=>window.__hfP555Regions.active)!==3)throw Error('Disallowed region opened');
 await page.getByRole('button',{name:'♜ Piso 2 · Viaje',exact:true}).click();
 await page.getByRole('button',{name:'Regresar al piso 1',exact:true}).click();
 await ready(1);
 if(errors.length)throw Error(errors.join('\n'));
}finally{fs.writeFileSync('tower-qa.json',JSON.stringify({rows,errors},null,2));await browser.close()}
