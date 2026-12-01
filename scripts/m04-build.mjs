import fs from 'node:fs';import path from 'node:path';import {execFileSync} from 'node:child_process';
const root=process.cwd(),work=path.resolve('.work/m04-unsung');
const unsungPin='9f61b0d80b18c6cf661f72372545b3f9214fb455';
const run=(cmd,args,cwd=root)=>execFileSync(cmd,args,{cwd,stdio:'inherit'});
function clone(repo,dir,pin){fs.mkdirSync(path.dirname(dir),{recursive:true});run('git',['clone','--quiet','--no-checkout',repo,dir]);run('git',['checkout','--detach',pin],dir);if(execFileSync('git',['rev-parse','HEAD'],{cwd:dir,encoding:'utf8'}).trim()!==pin)throw Error('pin');if(!fs.readFileSync(path.join(dir,'LICENSE'),'utf8').includes('MIT License'))throw Error('License')}
fs.rmSync(work,{recursive:true,force:true});clone('https://github.com/Leonxlnx/unsung-vale.git',work,unsungPin);
const leon=path.resolve('.work/m06-leon');fs.rmSync(leon,{recursive:true,force:true});clone('https://github.com/Leonxlnx/golden-temple.git',leon,'97fd9ec35ee5c0f02769addb4e35cb5e22f951dd');fs.mkdirSync(path.join(work,'src/leon'),{recursive:true});for(const f of ['hall-lib.js','hall-roof.js','hall-orn.js','hall-carve.js','hall-detail.js','hall-gable.js','hall-bracket.js','hall.js','hall-body.js','hall-kara.js','hall-stair.js','hall-mats.js'])fs.copyFileSync(path.join(leon,'src/world',f),path.join(work,'src/leon',f));
const read=f=>fs.readFileSync(path.join(work,f),'utf8'),write=(f,s)=>fs.writeFileSync(path.join(work,f),s);
function patch(f,a,b){let s=read(f);if(s.split(a).length!==2)throw Error('anchor '+f+' '+a);write(f,s.replace(a,()=>b))}
function cp(f,d){fs.mkdirSync(path.dirname(path.join(work,d)),{recursive:true});fs.copyFileSync(path.join(root,f),path.join(work,d))}
cp('scripts/m12-nippon-catalog.mjs','src/hf-catalog.js');cp('scripts/m10-supremo.mjs','src/hf-supremo.js');cp('scripts/m09-upper.mjs','src/hf-upper.js');cp('scripts/m09-variants.mjs','src/hf-variants.js');
{const f='src/leon/hall-body.js';const old='cbox(ce, xf([0, HB.ceilY + 0.06, 0]), 13.0, 0.06, 8.5, 0, { skip: new Set([\'+y\']) });';const fresh='for(const r of ceilingRecords())cbox(ce,xf([r.x,r.y,r.z]),r.w/2,r.h/2,r.d/2,0);';patch(f,old,fresh);write(f,"import {ceilingRecords} from '../hf-upper.js';\n"+read(f));}
cp('scripts/m08-hondo.mjs','src/hf-hondo.js');cp('scripts/m08-hondo-bake.mjs','hf-hondo-bake.mjs');
{let s=read('src/leon/hall.js');const a=s.indexOf('function makeMaterials(ctx)'),z=s.indexOf('// cloth banner material',a);if(a<0||z<a)throw Error('hall materials anchor');s=s.slice(0,a)+'function makeMaterials(ctx){return ctx.hfMaterials;}\n'+s.slice(z);const c=s.indexOf('  // cloth: black banners'),d=s.indexOf('  group.position.set',c);if(c<0||d<c)throw Error('hall cloth anchor');s=s.slice(0,c)+s.slice(d);write('src/leon/hall.js',s);}
cp('scripts/m07-nippon.mjs','src/hf-nippon.js');cp('scripts/m06-architecture.mjs','src/hf-architecture.js');cp('scripts/m05-art.mjs','src/hf-art.js');cp('scripts/m04-field.mjs','src/hf-field.js');cp('scripts/m04-plan.mjs','src/hf-plan.js');cp('scripts/m04-imperial.mjs','src/hf-imperial.js');cp('scripts/m04-travel.mjs','src/hf-travel.js');
fs.cpSync(path.join(root,'src/highfly'),path.join(work,'src/highfly'),{recursive:true});
for(const [a,b] of [['main','src/main.js'],['world','src/hf-world.js'],['bake','hf-bake.mjs']])cp('scripts/m04-'+a+'.mjs',b);
cp('scripts/m04-material.mjs','src/hf-material.js');cp('scripts/m04-surfaces.mjs','src/hf-surfaces.js');cp('scripts/m04-physics-qa.mjs','hf-physics-qa.mjs');cp('scripts/u072-avatar.mjs','src/hf-avatar.js');write('src/hf-avatar.js',read('src/hf-avatar.js').replaceAll('Valle de los Titanes','MIZUHARA · REINO DEL SOL NACIENTE').replaceAll('ATHENAION SUPREMA HD LAB','MIZUHARA · REINO DEL SOL NACIENTE'));
patch('src/engine/shadows.js','const t = new THREE.Mesh(mesh.geometry, mat);','const t = mesh.isInstancedMesh ? new THREE.InstancedMesh(mesh.geometry, mat, mesh.count) : new THREE.Mesh(mesh.geometry, mat); if(mesh.isInstancedMesh){t.instanceMatrix=mesh.instanceMatrix;t.boundingSphere=mesh.boundingSphere;t.boundingBox=mesh.boundingBox;}');
patch('src/anim/hero.js','const HERO_VERT =','export const HERO_VERT =');
patch('src/world/layout.js','coreRes: 2048,','coreRes: 1024,');
patch('src/world/layout.js','coreSize: 2048,','coreSize: 3072,');
patch('src/world/layout.js','regionSize: 16384,','regionSize: 8192,');
patch('src/world/layout.js','regionRes: 2048,','regionRes: 1024,');
patch('src/world/layout.js','export const POOLS = [','export const LEGACY_POOLS = [');
write('src/world/layout.js',read('src/world/layout.js').replaceAll(/\bPOOLS\b/g,'LEGACY_POOLS')+'\nexport const POOLS=[{x:-220,z:-390,r:9,level:5,depth:1.2}];\n');
// Focus static shadow texels on Japanese precinct rather than Unsung's 2 km core.
// Japanese courtyard gravel integrated directly into native terrain shader.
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
// Avoid shipping the native Unsung world, only the new Greece data and shared character.
fs.rmSync(path.join(work,'public'),{recursive:true,force:true});fs.mkdirSync(path.join(work,'public/world'),{recursive:true});
for(const f of ['hf-kaykit-knight.glb','hf-emberfall-spear.glb','hf-emberfall-staff.glb'])cp('r3/models/'+f,'public/models/'+f);
cp('r3/animation/hf-ual-retarget.json','public/animation/hf-ual-retarget.json');
cp('r3/ASSET_MANIFEST.json','public/HIGHFLY-ASSET-MANIFEST.json');
fs.copyFileSync(path.join(work,'LICENSE'),path.join(work,'public/LICENSE-Unsung.txt'));fs.copyFileSync(path.join(leon,'LICENSE'),path.join(work,'public/LICENSE-Golden-Temple.txt'));

write('index.html','<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover"><title>HIGHFLY M1.2 · NIPPON CATALOG</title><style>html,body{margin:0;overflow:hidden;background:#0e1423;color:white;font:15px system-ui}canvas{width:100vw;height:100vh;display:block}#boot{position:fixed;inset:0;display:grid;place-items:center;background:#100c1e;z-index:10000}#diag{position:fixed;right:5px;top:5px;white-space:pre;background:#10182cdd;padding:7px;border-radius:5px;font:11px monospace;z-index:1001}</style><style>html,body{width:100%;height:100%;overscroll-behavior:none;touch-action:none}canvas{width:100vw!important;height:100dvh!important}#hf-fullscreen{position:fixed;z-index:1100;top:max(10px,env(safe-area-inset-top));right:max(12px,env(safe-area-inset-right));background:#241a3bdd;border:1px solid #b398ed;color:white;border-radius:9px;padding:10px 14px;font:600 12px system-ui;touch-action:manipulation}#hf-fullscreen:active{background:#754cb8}#hf592-stick{left:max(26px,env(safe-area-inset-left))!important;bottom:max(26px,env(safe-area-inset-bottom))!important}</style><script>document.addEventListener("DOMContentLoaded",()=>{const b=document.createElement("button");b.id="hf-fullscreen";b.textContent="⛶ PANTALLA COMPLETA";b.addEventListener("click",async()=>{try{if(document.fullscreenElement){await document.exitFullscreen();return}if(!document.documentElement.requestFullscreen){b.textContent="Abrir en Chrome";return}await document.documentElement.requestFullscreen();try{await screen.orientation?.lock?.("landscape")}catch(e){}}catch(e){b.textContent="Abrir en Chrome"}});document.addEventListener("fullscreenchange",()=>{b.textContent=document.fullscreenElement?"⛶ SALIR":"⛶ PANTALLA COMPLETA";if(!document.fullscreenElement)try{screen.orientation?.unlock?.()}catch(e){};window.dispatchEvent(new Event("resize"))});document.body.appendChild(b)})</script></head><body><canvas id="view"></canvas><div id="boot">Mizuhara · Reino del Sol Naciente</div><script type="module" src="./src/main.js"></script></body></html>');
run('npm',['ci','--no-audit','--no-fund'],work);
run('node',['--max-old-space-size=8192','hf-bake.mjs'],work);
run('node',['hf-physics-qa.mjs'],work);
run('node',['--max-old-space-size=6144','hf-hondo-bake.mjs'],work);
run('npx',['vite','build','--base','./'],work);
fs.cpSync(path.join(work,'dist'),path.join(root,'m12-lab'),{recursive:true});
