import {chromium} from 'playwright';
import fs from 'node:fs';
const browser=await chromium.launch({headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
const page=await browser.newPage({viewport:{width:823,height:384},deviceScaleFactor:1,hasTouch:true,isMobile:true});
const errors=[];page.on('pageerror',e=>errors.push(String(e)));page.on('console',m=>{if(m.type()==='error'&&/shader|GL_INVALID|framebuffer/i.test(m.text()))errors.push(m.text())});
let row=null;
try{
 await page.goto('http://127.0.0.1:4173/HIGHFLY-FREE-FOUNDATION/preview-p55/world-factory-puertaria/index.html',{waitUntil:'domcontentloaded',timeout:120000});
 await page.waitForFunction(()=>window.__hfWorldFactory?.ready&&document.getElementById('boot').hidden,{},{timeout:1200000});
 await page.waitForTimeout(3000);
 row=await page.evaluate(()=>{const t=window.__hfWorldFactory,p=t.player,s=t.spawn;return {id:t.id,size:t.terrain.regionSize,core:t.terrain.coreSize,mesas:t.mesas.map(m=>m.id),bridges:t.bridgeData.length,spawn:s,position:p.pos.toArray(),ground:t.world.floorBelow(s.x,s.y+1,s.z,4),wet:[[-80,-1100],[40,-130],[65,420],[790,50]].map(([x,z])=>t.terrain.heightAt(x,z)),solidCount:t.world.solids.length}});
 if(row.size!==4096||row.core!==2048||row.mesas.length!==7||row.bridges<1||Math.abs(row.ground-row.spawn.y)>.7||Math.abs(row.position[1]-row.spawn.y)>1||row.wet.filter(h=>h<0).length<3)throw Error('Geometry checks '+JSON.stringify(row));
 await page.screenshot({path:'factory-lookout.png',timeout:120000});await page.locator('#survey').click();await page.waitForTimeout(1500);await page.screenshot({path:'factory-survey.png',timeout:120000});await page.locator('#reset').click();await page.waitForTimeout(1500);
 if(errors.length)throw Error(errors.join('\n'));
}catch(e){errors.push(String(e));console.error(e);throw e}finally{fs.writeFileSync('factory-qa.json',JSON.stringify({row,errors},null,2));await browser.close()}
