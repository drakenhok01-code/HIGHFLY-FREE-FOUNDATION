import {chromium} from 'playwright';import {PNG} from 'pngjs';import assert from 'node:assert/strict';import fs from 'node:fs';
const browser=await chromium.launch({headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});let errors=[],out={};try{
 const p=await browser.newPage({viewport:{width:900,height:420},deviceScaleFactor:1,isMobile:true,hasTouch:true});
 p.on('pageerror',e=>errors.push(String(e)));p.on('response',r=>{if(r.status()>=400&&r.url().includes('/HIGHFLY-FREE-FOUNDATION/'))errors.push(r.status()+' '+r.url())});
 await p.goto('http://127.0.0.1:4175/HIGHFLY-FREE-FOUNDATION/preview-p55/play-p715.html?hfqa=1&hftime=dia',{waitUntil:'domcontentloaded',timeout:120000});
 await p.waitForFunction(()=>window.__game?.arch?.group&&window.__hero?.diagnostics&&window.__director,{},{timeout:900000});
 await p.evaluate(()=>{let g=window.__game;g.respawnAtCheckpoint();let l=g.input.lockPointer;g.input.lockPointer=()=>{};try{g.start()}finally{g.input.lockPointer=l}});
 await p.waitForFunction(()=>window.__game.state==='playing'&&window.__game.player.grounded,{},{timeout:180000});
 // Inspect real canvas pixels, excluding DOM HUD overlays. WebGL drawing buffer
 // may be cleared after present; sample composited screenshot center as well.
 let buf=await p.screenshot({path:'evidence/original-native.png',timeout:120000}),png=PNG.sync.read(buf),n=0,bright=0,colors=new Set();
 for(let y=Math.floor(png.height*.35);y<png.height*.69;y+=3)for(let x=Math.floor(png.width*.38);x<png.width*.72;x+=3){let i=(y*png.width+x)*4,r=png.data[i],g=png.data[i+1],b=png.data[i+2];n++;if(Math.max(r,g,b)>35)bright++;colors.add([r>>3,g>>3,b>>3].join(','))}
 out=await p.evaluate(()=>{let g=window.__game,c=document.querySelector('#view'),r=c.getBoundingClientRect();return {state:g.state,hero:g.hero===window.__hero,fullscreen:document.fullscreenEnabled,hud:!!document.querySelector('#hf-touch'),canvas:[r.width,r.height],body:[innerWidth,innerHeight],renderer:!!g.pipe.renderer,position:g.player.pos.toArray(),nativeArvelia:!!window.__hf716}});out.sceneBright=bright/n;out.sceneColors=colors.size;out.errors=errors;assert.ok(out.hero&&out.hud&&out.fullscreen&&out.renderer&&!out.nativeArvelia);assert.ok(out.canvas[0]>=out.body[0]*.95&&out.canvas[1]>=out.body[1]*.95);assert.ok(out.sceneBright>.25&&out.sceneColors>20,'Rendered world appears black: '+JSON.stringify(out));assert.deepEqual(errors,[]);out.success=true;
}finally{fs.writeFileSync('evidence/baseline-visual.json',JSON.stringify(out,null,2));console.log('BASELINE_VISUAL',JSON.stringify(out));await browser.close()}
