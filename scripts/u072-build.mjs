import fs from 'node:fs';import path from 'node:path';import {execFileSync} from 'node:child_process';
const root=process.cwd(),work=path.resolve('.work/u072-unsung'),greek=path.resolve('.work/u072-athenaion');
const unsungPin='9f61b0d80b18c6cf661f72372545b3f9214fb455',greekPin='9b8bd23b39c458a50fb1201037360047781c45b5';
const run=(cmd,args,cwd=root)=>execFileSync(cmd,args,{cwd,stdio:'inherit'});
function clone(repo,dir,pin){fs.mkdirSync(path.dirname(dir),{recursive:true});run('git',['clone','--quiet','--no-checkout',repo,dir]);run('git',['checkout','--detach',pin],dir);if(execFileSync('git',['rev-parse','HEAD'],{cwd:dir,encoding:'utf8'}).trim()!==pin)throw Error('pin');if(!fs.readFileSync(path.join(dir,'LICENSE'),'utf8').includes('MIT License'))throw Error('License')}
clone('https://github.com/Leonxlnx/unsung-vale.git',work,unsungPin);clone('https://github.com/Leonxlnx/athenaion.git',greek,greekPin);
const read=f=>fs.readFileSync(path.join(work,f),'utf8'),write=(f,s)=>fs.writeFileSync(path.join(work,f),s);
function patch(f,a,b){let s=read(f);if(s.split(a).length!==2)throw Error('anchor '+f+' '+a);write(f,s.replace(a,()=>b))}
function cp(f,d){fs.mkdirSync(path.dirname(path.join(work,d)),{recursive:true});fs.copyFileSync(path.join(root,f),path.join(work,d))}
fs.cpSync(path.join(greek,'src'),path.join(work,'src/greek'),{recursive:true});
fs.cpSync(path.join(root,'src/highfly'),path.join(work,'src/highfly'),{recursive:true});
for(const [a,b] of [['main','src/main.js'],['world','src/hf-world.js'],['material','src/hf-material.js'],['avatar','src/hf-avatar.js'],['bake','hf-bake.mjs']])cp('scripts/u072-'+a+'.mjs',b);
cp('scripts/u072-complete.mjs','src/hf-complete.js');
cp('scripts/p599-portal.mjs','src/hf-portal.js');
cp('scripts/p620-greek-system.mjs','src/hf-greek-system.js');
write('src/highfly/premium-assets.mjs',read('src/highfly/premium-assets.mjs').replaceAll("import.meta.env.BASE_URL+'highfly/","new URL('../',location.href).href+'highfly/"));

patch('src/anim/hero.js','const HERO_VERT =','export const HERO_VERT =');
patch('src/world/layout.js','coreRes: 2048,','coreRes: 1024,');
patch('src/world/layout.js','regionRes: 2048,','regionRes: 1024,');
patch('src/world/layout.js','export const POOLS = [','export const LEGACY_POOLS = [');
write('src/world/layout.js',read('src/world/layout.js').replaceAll(/\bPOOLS\b/g,'LEGACY_POOLS')+'\nexport const POOLS=[];\n');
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
// Only the source geometry modules are imported, not Athenaion Engine/Pipeline.
patch('src/greek/core/cache.js','    const res = await fetch(\x60/generated/\x24{name}.bin\x60);\n    if (res.ok) return deserializeGeometry(await res.arrayBuffer());','    const res=await fetch(new URL("./generated/"+name+".bin.gz",location.href));\n    if(res.ok){const raw=await new Response(res.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();return deserializeGeometry(raw)}');
// build-time far-grid input is kept out of the distributed lab.
fs.copyFileSync(path.join(greek,'generated/terrain-far-v11.bin'),path.join(work,'far.bin'));
// Avoid shipping the native Unsung world, only the new Greece data and shared character.
fs.rmSync(path.join(work,'public'),{recursive:true,force:true});fs.mkdirSync(path.join(work,'public/world'),{recursive:true});
for(const f of ['hf-kaykit-knight.glb','hf-emberfall-spear.glb','hf-emberfall-staff.glb'])cp('r3/models/'+f,'public/models/'+f);
cp('r3/animation/hf-ual-retarget.json','public/animation/hf-ual-retarget.json');
cp('r3/ASSET_MANIFEST.json','public/HIGHFLY-ASSET-MANIFEST.json');
cp('assets/highfly/brand/highfly-official.avif','public/hf-banner-logo.avif');
fs.copyFileSync(path.join(work,'LICENSE'),path.join(work,'public/LICENSE-Unsung.txt'));
fs.copyFileSync(path.join(greek,'LICENSE'),path.join(work,'public/LICENSE-Athenaion.txt'));
const generated=path.join(root,'previous-site/preview-p55/floor02-p611/generated');
if(!fs.existsSync(generated))throw Error('verified source caches missing');
fs.mkdirSync(path.join(work,'public/generated'),{recursive:true});
for(const n of fs.readdirSync(generated))if(n.endsWith('.bin.gz')&&!n.startsWith('terrain-mesh-'))fs.copyFileSync(path.join(generated,n),path.join(work,'public/generated',n));
write('index.html','<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no"><title>HIGHFLY P6.2.0 · Athenaion Reborn</title><style>html,body{margin:0;overflow:hidden;background:#0e1423;color:white;font:15px system-ui}canvas{width:100vw;height:100vh;display:block}#boot{position:fixed;inset:0;display:grid;place-items:center;background:#100c1e;z-index:10000}#diag{position:fixed;right:5px;top:5px;white-space:pre;background:#10182cdd;padding:7px;border-radius:5px;font:11px monospace;z-index:1001}</style></head><body><canvas id="view"></canvas><div id="boot">Athenaion Reborn</div><script type="module" src="./src/main.js"></script></body></html>');
run('npm',['ci','--no-audit','--no-fund'],work);
run('npm',['install','--no-save','--package-lock=false','--no-audit','--no-fund','meshoptimizer@0.19.0'],work);
const meshoptDir=path.join(work,'node_modules/meshoptimizer');const meshoptLicense=fs.readdirSync(meshoptDir).find(n=>/^license(?:\.md|\.txt)?$/i.test(n));if(!meshoptLicense)throw Error('meshoptimizer license missing');fs.copyFileSync(path.join(meshoptDir,meshoptLicense),path.join(work,'public/LICENSE-meshoptimizer.txt'));
run('node',['--max-old-space-size=8192','hf-bake.mjs'],work);
run('npx',['vite','build','--base','./'],work);
fs.cpSync(path.join(work,'dist'),path.join(root,'u072-lab'),{recursive:true});
