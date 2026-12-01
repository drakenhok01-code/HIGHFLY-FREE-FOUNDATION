import fs from 'node:fs';import path from 'node:path';import {execFileSync} from 'node:child_process';
const root=process.cwd(),work=path.resolve('.work/g01-unsung'),greek=path.resolve('.work/g01-golden');
const unsungPin='9f61b0d80b18c6cf661f72372545b3f9214fb455',greekPin='97fd9ec35ee5c0f02769addb4e35cb5e22f951dd';
const run=(cmd,args,cwd=root)=>execFileSync(cmd,args,{cwd,stdio:'inherit'});
function clone(repo,dir,pin){fs.mkdirSync(path.dirname(dir),{recursive:true});run('git',['clone','--quiet','--no-checkout',repo,dir]);run('git',['checkout','--detach',pin],dir);if(execFileSync('git',['rev-parse','HEAD'],{cwd:dir,encoding:'utf8'}).trim()!==pin)throw Error('pin');if(!fs.readFileSync(path.join(dir,'LICENSE'),'utf8').includes('MIT License'))throw Error('License')}
fs.rmSync(work,{recursive:true,force:true});fs.rmSync(greek,{recursive:true,force:true});clone('https://github.com/Leonxlnx/unsung-vale.git',work,unsungPin);clone('https://github.com/Leonxlnx/golden-temple.git',greek,greekPin);
const read=f=>fs.readFileSync(path.join(work,f),'utf8'),write=(f,s)=>fs.writeFileSync(path.join(work,f),s);
function patch(f,a,b){let s=read(f);if(s.split(a).length!==2)throw Error('anchor '+f+' '+a);write(f,s.replace(a,()=>b))}
function cp(f,d){fs.mkdirSync(path.dirname(path.join(work,d)),{recursive:true});fs.copyFileSync(path.join(root,f),path.join(work,d))}
fs.cpSync(path.join(greek,'src'),path.join(work,'src/golden'),{recursive:true});
fs.cpSync(path.join(root,'src/highfly'),path.join(work,'src/highfly'),{recursive:true});
for(const [a,b] of [['main','src/main.js'],['world','src/hf-world.js'],['bake','hf-bake.mjs']])cp('scripts/'+(a==='bake'?'g01':'g03')+'-'+a+'.mjs',b);
cp('scripts/g03-material.mjs','src/hf-material.js');cp('scripts/g03-surfaces.mjs','src/hf-surfaces.js');cp('scripts/g03-physics-qa.mjs','hf-physics-qa.mjs');cp('scripts/u072-avatar.mjs','src/hf-avatar.js');write('src/hf-avatar.js',read('src/hf-avatar.js').replace('ATHENAION SUPREMA HD LAB','GOLDEN TEMPLE SUPREMA HD'));
patch('src/anim/hero.js','const HERO_VERT =','export const HERO_VERT =');
patch('src/world/layout.js','coreRes: 2048,','coreRes: 1024,');
patch('src/world/layout.js','coreSize: 2048,','coreSize: 256,');
patch('src/world/layout.js','regionSize: 16384,','regionSize: 4096,');
patch('src/world/layout.js','regionRes: 2048,','regionRes: 1024,');
patch('src/world/layout.js','export const POOLS = [','export const LEGACY_POOLS = [');
write('src/world/layout.js',read('src/world/layout.js').replaceAll(/\bPOOLS\b/g,'LEGACY_POOLS')+'\nexport const POOLS=[];\n');
// Focus static shadow texels on Japanese precinct rather than Unsung's 2 km core.
patch('src/engine/shadows.js','for (const x of [-1040, 1040]) for (const y of [-5, 340]) for (const z of [-1040, 1040])','for (const x of [-100, 100]) for (const y of [-5, 55]) for (const z of [-100, 100])');
// Japanese courtyard gravel integrated directly into native terrain shader.
patch('src/world/terrain.js','  float ao = B.a * (0.25 + 0.75 * aoM)', '  float jp = smoothstep(-24.0,-21.0,xz.x)*(1.0-smoothstep(42.0,45.0,xz.x))*smoothstep(-10.0,-8.0,xz.y)*(1.0-smoothstep(5.0,7.0,xz.y))*smoothstep(0.1,0.48,h);\\n  float rake = 0.5+0.5*cos(xz.y*32.0+0.35*sin(xz.x*1.5));\\n  vec3 gravelJP = vec3(0.39,0.365,0.315)*(0.83+0.17*rake+0.14*n1.r);\\n  alb=mix(alb,gravelJP,jp*0.93);rough=mix(rough,0.86,jp);farMeadow*=1.0-jp;\\n  float ao = B.a * (0.25 + 0.75 * aoM)');
// Native Unsung terrain, shader uniforms and height sampling use exactly the same grid.
patch('src/world/terrain.js',"fetch('/world/world.json')","fetch(new URL('./world/world.json',location.href))");
patch('src/world/terrain.js',"loadHeights('/world/core_h.bin', meta.core)","loadHeights(new URL('./world/core_h.bin',location.href), meta.core)");
patch('src/world/terrain.js',"loadHeights('/world/region_h.bin', meta.region)","loadHeights(new URL('./world/region_h.bin',location.href), meta.region)");
// Reuse exact P504/505 mobile backend improvements without replacing the native pipeline.
patch('src/engine/pipeline.js',"import { FullscreenPass, makeTarget } from './fullscreen.js';","import { FullscreenPass, makeTarget } from './fullscreen.js';\nimport {selectP504HdrFormat} from '../highfly/p504-hdr-options.mjs';");
patch('src/engine/pipeline.js','    this.renderer = renderer;','    this.renderer = renderer;\n    this._hfCompactHdr=selectP504HdrFormat(renderer,"hfcompact=1").options||{};');
patch('src/engine/pipeline.js','this.rtScene = makeTarget(rw, rh, { depthBuffer: true });','this.rtScene = makeTarget(rw, rh, { depthBuffer: true,...this._hfCompactHdr });');
patch('src/engine/pipeline.js','this.rtFog = makeTarget(rw, rh);','this.rtFog = makeTarget(rw, rh,this._hfCompactHdr);');
patch('src/engine/pipeline.js','this.rtOpaque = makeTarget(rw, rh);','this.rtOpaque = makeTarget(rw, rh,this._hfCompactHdr);');
patch('src/engine/pipeline.js','this.bloom = new BloomPass();','this.bloom = new BloomPass();this.bloom._hfCompactHdr=this._hfCompactHdr;this.bloom.levels=5;');
patch('src/engine/pipeline.js','this.bloom.setSize(this.displayW, this.displayH);','this.bloom.setSize(Math.max(2,Math.floor(this.displayW/2)),Math.max(2,Math.floor(this.displayH/2)));');
patch('src/engine/post.js','this.history = [makeTarget(w, h), makeTarget(w, h)];','this.history = [makeTarget(w,h,this.pipe._hfCompactHdr),makeTarget(w,h,this.pipe._hfCompactHdr)];');
patch('src/engine/post.js','this.mips.push(makeTarget(w, h));','this.mips.push(makeTarget(w,h,this._hfCompactHdr));');
patch('src/engine/post.js','this.ups.push(makeTarget(w, h));','this.ups.push(makeTarget(w,h,this._hfCompactHdr));');
patch('src/engine/post.js','    vec2 o = vec2(float(x), float(y)) * texel;\n    vec3 c = toYCoCg(squash(textureLod(uCurrent, cuv + o, 0.0).rgb));','    if(x!=0&&y!=0)continue;\n    vec2 o = vec2(float(x), float(y)) * texel;\n    vec3 c = toYCoCg(squash(textureLod(uCurrent, cuv + o, 0.0).rgb));');
patch('src/engine/post.js','  m1 /= 9.0; m2 /= 9.0;','  m1 /= 5.0; m2 /= 5.0;');
patch('src/world/water.js','for (int i = 0; i < 28; i++) {','for (int i = 0; i < 12; i++) {');
// Golden native terrain field is baked into Unsung's CDLOD; retain paving and foliage.
patch('src/golden/world/terrain.js',"  await step('ground', () => buildGround(ctx, F));","  // Native CDLOD replaces the donor ground.");
patch('src/golden/world/terrain.js',"  await step('land', () => buildLand(ctx, F));","  // Native CDLOD replaces donor landscape.");
patch('src/golden/world/pond.js',"  tryPart('water', () => buildWater(ctx, site, U));","  // Native Unsung water replaces the film reflection renderer.");
// Avoid shipping the native Unsung world, only the new Greece data and shared character.
fs.rmSync(path.join(work,'public'),{recursive:true,force:true});fs.mkdirSync(path.join(work,'public/world'),{recursive:true});
for(const f of ['hf-kaykit-knight.glb','hf-emberfall-spear.glb','hf-emberfall-staff.glb'])cp('r3/models/'+f,'public/models/'+f);
cp('r3/animation/hf-ual-retarget.json','public/animation/hf-ual-retarget.json');
cp('r3/ASSET_MANIFEST.json','public/HIGHFLY-ASSET-MANIFEST.json');
fs.copyFileSync(path.join(work,'LICENSE'),path.join(work,'public/LICENSE-Unsung.txt'));
fs.copyFileSync(path.join(greek,'LICENSE'),path.join(work,'public/LICENSE-Golden-Temple.txt'));
write('index.html','<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover"><title>HIGHFLY G0.3 · Golden Temple Reborn</title><style>html,body{margin:0;overflow:hidden;background:#0e1423;color:white;font:15px system-ui}canvas{width:100vw;height:100vh;display:block}#boot{position:fixed;inset:0;display:grid;place-items:center;background:#100c1e;z-index:10000}#diag{position:fixed;right:5px;top:5px;white-space:pre;background:#10182cdd;padding:7px;border-radius:5px;font:11px monospace;z-index:1001}</style><style>html,body{width:100%;height:100%;overscroll-behavior:none;touch-action:none}canvas{width:100vw!important;height:100dvh!important}#hf-fullscreen{position:fixed;z-index:1100;top:max(10px,env(safe-area-inset-top));right:max(12px,env(safe-area-inset-right));background:#241a3bdd;border:1px solid #b398ed;color:white;border-radius:9px;padding:10px 14px;font:600 12px system-ui;touch-action:manipulation}#hf-fullscreen:active{background:#754cb8}#hf592-stick{left:max(26px,env(safe-area-inset-left))!important;bottom:max(26px,env(safe-area-inset-bottom))!important}</style><script>document.addEventListener("DOMContentLoaded",()=>{const b=document.createElement("button");b.id="hf-fullscreen";b.textContent="⛶ PANTALLA COMPLETA";b.addEventListener("click",async()=>{try{if(document.fullscreenElement){await document.exitFullscreen();return}if(!document.documentElement.requestFullscreen){b.textContent="Abrir en Chrome";return}await document.documentElement.requestFullscreen();try{await screen.orientation?.lock?.("landscape")}catch(e){}}catch(e){b.textContent="Abrir en Chrome"}});document.addEventListener("fullscreenchange",()=>{b.textContent=document.fullscreenElement?"⛶ SALIR":"⛶ PANTALLA COMPLETA";if(!document.fullscreenElement)try{screen.orientation?.unlock?.()}catch(e){};window.dispatchEvent(new Event("resize"))});document.body.appendChild(b)})</script></head><body><canvas id="view"></canvas><div id="boot">Golden Temple Reborn</div><script type="module" src="./src/main.js"></script></body></html>');
run('npm',['ci','--no-audit','--no-fund'],work);
run('node',['--max-old-space-size=8192','hf-bake.mjs'],work);
run('node',['hf-physics-qa.mjs'],work);
run('npx',['vite','build','--base','./'],work);
fs.cpSync(path.join(work,'dist'),path.join(root,'g01-lab'),{recursive:true});
