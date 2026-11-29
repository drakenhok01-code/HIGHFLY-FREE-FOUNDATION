// P590 A: world isolation / transport pilot. Never modify the validated R3 files.
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
const pin='02dbcd3e790c21861dfecb47f4d9e23cccee35ec';
const root=path.resolve('site/preview-p55');
const work=path.resolve('.work/monolith-p590');
const run=(cmd,args,cwd=process.cwd())=>execFileSync(cmd,args,{cwd,stdio:'inherit'});
const read=f=>fs.readFileSync(f,'utf8');
const write=(f,s)=>fs.writeFileSync(f,s);
function replaceOnce(s,a,b){if(s.split(a).length!==2)throw new Error('Upstream anchor changed: '+a);return s.replace(a,b);}
const original=path.join(root,'play-p581.html');
if(!fs.existsSync(original))throw Error('Exact R3 build required');
const r3=read(original);
fs.mkdirSync(path.dirname(work),{recursive:true});
if(fs.existsSync(work))throw Error('Use a clean build directory');
run('git',['clone','--quiet','--no-checkout','https://github.com/Leonxlnx/monolithwilds.git',work]);
run('git',['checkout','--detach',pin],work);
if(execFileSync('git',['rev-parse','HEAD'],{cwd:work,encoding:'utf8'}).trim()!==pin)throw Error('Monolith pin mismatch');
const license=read(path.join(work,'LICENSE'));
if(!license.includes('MIT License'))throw Error('Unexpected upstream license');
const main=path.join(work,'src/main.js');
const adapter=`
export function installArrival(ctx,MW) {
 const [x0,,z0]=ctx.layout.SPAWN.position;
 function candidate(x,z){
   const h=ctx.heightAt(x,z);
   if(!Number.isFinite(h)||h<ctx.layout.WORLD.waterLevel+3||ctx.slopeAt(x,z)>.38||Math.hypot(x,z)>ctx.layout.WORLD.playRadius-10||ctx.layout.isReserved(x,z,12))return null;
   for(const [dx,dz] of [[2,0],[-2,0],[0,2],[0,-2]])if(Math.abs(ctx.heightAt(x+dx,z+dz)-h)>.75)return null;
   return [x,h,z];
 }
 let spawn=candidate(x0,z0);
 for(let r=5;!spawn&&r<=240;r+=5)for(let i=0;i<24&&!spawn;i++)spawn=candidate(x0+r*Math.cos(i*Math.PI/12),z0+r*Math.sin(i*Math.PI/12));
 if(!spawn)throw Error('No dry safe arrival in southwest hills');
 const arrive=()=>{
   ctx.tour?.stop?.();
   ctx.cam.setMode('fly');
   ctx.cam.teleport([spawn[0],spawn[1]+2.5,spawn[2]],ctx.layout.SPAWN.lookAt);
   ctx.cam.setMode('walk');
   MW.hfArrival={spawn:[...spawn],mode:ctx.cam.mode,world:'monolith'};
 };
 ctx.events.on('start',arrive);
 const btn=document.createElement('button');
 btn.id='hf590-return';btn.textContent='↩ Volver a Aetheria';
 btn.style.cssText='position:fixed;top:max(12px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:10000;background:#211535;color:#fff;border:1px solid #b69ae9;padding:10px 18px;border-radius:9px;font:600 14px system-ui;pointer-events:auto';
 btn.addEventListener('click',()=>location.assign('../play-p590.html'));
 document.body.append(btn);
 let frames=0,last=performance.now();
 const diag=document.createElement('div');
 diag.style.cssText='position:fixed;bottom:8px;left:8px;z-index:10000;background:#141021c9;color:white;padding:5px 8px;font:11px system-ui;pointer-events:none';
 document.body.append(diag);
 function sample(now){frames++;if(now-last>=1000){const fps=frames*1000/(now-last);diag.textContent='P590-A · Monolith · '+fps.toFixed(0)+' FPS';MW.hfFps=fps;frames=0;last=now;}requestAnimationFrame(sample);}
 requestAnimationFrame(sample);
}
`;
write(path.join(work,'src/hf590-arrival.js'),adapter);
let s=read(main);
s=replaceOnce(s,"import './ui/base.css';","import './ui/base.css';\nimport { installArrival } from './hf590-arrival.js';");
s=replaceOnce(s,"  document.body.classList.add('loaded');","  installArrival(ctx, MW);\n  document.body.classList.add('loaded');");
write(main,s);
const html=path.join(work,'index.html');
write(html,read(html).replace(/<link rel="preconnect"[^>]*>/g,'').replace(/<link href="https:\/\/fonts\.googleapis\.com[^>]*>/g,'').replace('<title>Monolith Wilds</title>','<title>HIGHFLY P590-A | Valle de los Titanes</title>'));
run('npm',['ci','--no-audit','--no-fund'],work);
run('npm',['run','build','--','--base','./'],work);
const dest=path.join(root,'monolith-p590');
fs.cpSync(path.join(work,'dist'),dest,{recursive:true});
write(path.join(dest,'LICENSE-Monolith-Wilds.txt'),license);
write(path.join(dest,'HF590-PROVENANCE.json'),JSON.stringify({upstream:'https://github.com/Leonxlnx/monolithwilds',commit:pin,license:'MIT',stage:'A-world-only',avatar:'native camera only'},null,2));
const portal=`
const btn=document.createElement('button');
btn.id='hf590-enter';btn.textContent='Portal experimental · Valle de los Titanes';
btn.style.cssText='position:fixed;top:max(12px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:10000;background:#211535;color:#fff;border:1px solid #b69ae9;padding:10px 18px;border-radius:9px;font:600 14px system-ui;pointer-events:auto';
btn.disabled=true;document.body.append(btn);
const timer=setInterval(()=>{if(window.__game?.player&&window.__hfP521Resume){btn.disabled=false;clearInterval(timer)}},250);
btn.addEventListener('click',()=>{
 if(!window.__hfP521Resume?.save()){alert('Para entrar, primero situate sobre suelo firme en Aetheria.');return;}
 location.assign('./monolith-p590/index.html?q=low');
});
`;
write(path.join(root,'highfly','p590-portal.js'),portal);
write(path.join(root,'play-p590.html'),replaceOnce(r3,'</body>','<script type="module" src="./highfly/p590-portal.js"></script></body>'));
if(read(original)!==r3)throw Error('R3 changed');
console.log('P590-A isolated build assembled. Original R3 unchanged; Monolith native exploration only.');
