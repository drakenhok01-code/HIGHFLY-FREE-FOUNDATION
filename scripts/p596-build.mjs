import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
const work=path.resolve('.work/floor06'),root=path.resolve('site/preview-p55'),pin='02dbcd3e790c21861dfecb47f4d9e23cccee35ec';
const run=(cmd,args,cwd=process.cwd())=>execFileSync(cmd,args,{cwd,stdio:'inherit'});
const read=f=>fs.readFileSync(f,'utf8'),write=(f,s)=>fs.writeFileSync(f,s);
function patch(file,a,b){const f=path.join(work,file),s=read(f);if(s.split(a).length!==2)throw Error('anchor mismatch '+file+' '+a);write(f,s.replace(a,()=>b))}
fs.mkdirSync(path.dirname(work),{recursive:true});
run('git',['clone','--quiet','--no-checkout','https://github.com/Leonxlnx/monolithwilds.git',work]);run('git',['checkout','--detach',pin],work);
if(execFileSync('git',['rev-parse','HEAD'],{cwd:work,encoding:'utf8'}).trim()!==pin)throw Error('pin mismatch');
const license=read(path.join(work,'LICENSE'));if(!license.includes('MIT License'))throw Error('license mismatch');
fs.copyFileSync('scripts/p596-floor.mjs',path.join(work,'src/hf-floor01.js'));
patch('src/main.js',"import { LANDMARKS, SPAWN } from './core/layout.js';","import {layout,installFloorContext} from './hf-floor01.js';\nconst {LANDMARKS,SPAWN}=layout;");
patch('src/main.js',"  MW.ctx = ctx;","  installFloorContext(ctx);\n  MW.ctx = ctx;");
const main=path.join(work,'src/main.js');let s=read(main);
const from=s.indexOf('const WORLD_MODULES = ['),to=s.indexOf('\n];',from);if(from<0||to<0)throw Error('registry');
s=s.slice(0,from)+"const WORLD_MODULES = [\n  ['sky', () => import('./world/sky.js')],\n  ['terrain', () => import('./hf-floor01.js')],"+s.slice(to);
const lf=s.indexOf('const LANDMARK_LOADERS = {'),lt=s.indexOf('\n};',lf);if(lf<0||lt<0)throw Error('landmark registry');
s=s.slice(0,lf)+"const LANDMARK_LOADERS = {\n  wardens: () => import('./landmarks/wardens.js'),\n  choir: () => import('./landmarks/choir.js'),"+s.slice(lt);
s=s.replace("  ['tour', () => import('./camera/tour.js'), { interactive: true }],","").replace("  ['audio', () => import('./audio/ambience.js'), { interactive: true }],","");
write(main,s);
patch('src/main.js',"  document.body.classList.add('loaded');", "  installFloorArrival(ctx,MW);\n  document.body.classList.add('loaded');");
patch('src/main.js',"import './ui/base.css';","import './ui/base.css';\nimport {installFloorArrival} from './hf-floor-arrival.js';");
write(path.join(work,'src/hf-floor-arrival.js'),read('scripts/p591-floor-arrival.mjs'));
patch('src/ui/hud.js',"    lockPointer();\n    hudEl.classList.add('is-world');","    if(!new URLSearchParams(location.search).has('hftravel'))lockPointer();\n    hudEl.classList.add('is-world');");
patch('src/ui/map.js','const R = 3500;','const R = 1500;');
patch('src/ui/map.js',"text: 'The Basin'","text: 'Valle de los Titanes'");
patch('src/ui/title.js',"text: 'Monolith Wilds'","text: 'Valle de los Titanes'");
patch('src/ui/title.js',"text: 'Begin'","text: 'Explorar'");
const html=path.join(work,'index.html');write(html,read(html).replace(/<link rel="preconnect"[^>]*>/g,'').replace(/<link href="https:\/\/fonts\.googleapis\.com[^>]*>/g,'').replace('<title>Monolith Wilds</title>','<title>HIGHFLY | Piso 1 - Valle de los Titanes</title>'));
// Extract the exact pinned Unsung player, camera, collision and GPU skinning shader.
const unsung=path.resolve('.work/unsung-p592'),sha='9f61b0d80b18c6cf661f72372545b3f9214fb455';
run('git',['clone','--quiet','--no-checkout','https://github.com/Leonxlnx/unsung-vale.git',unsung]);run('git',['checkout','--detach',sha],unsung);
if(execFileSync('git',['rev-parse','HEAD'],{cwd:unsung,encoding:'utf8'}).trim()!==sha)throw Error('Unsung pin mismatch');
fs.mkdirSync(path.join(work,'src/game'),{recursive:true});fs.mkdirSync(path.join(work,'src/anim'),{recursive:true});
for(const f of ['player.js','camera.js','collision.js'])fs.copyFileSync(path.join(unsung,'src/game',f),path.join(work,'src/game',f));
fs.cpSync('src/highfly',path.join(work,'src/highfly'),{recursive:true});
const shader=read(path.join(unsung,'src/anim/hero.js')).match(/const HERO_VERT = \/\* glsl \*\/ \x60[\s\S]*?\x60;/);
if(!shader)throw Error('missing exact GPU skinning shader');
write(path.join(work,'src/anim/hero.js'),'export '+shader[0]+'\n');
write(path.join(work,'src/world/layout.js'),'export const WORLD={waterLevel:0}; export const POOLS=[];');
fs.copyFileSync('scripts/p593-avatar.mjs',path.join(work,'src/hf-avatar.js'));
// Use the R3 controller's stair patches and inverted vertical pitch during free flight.
patch('src/game/player.js',"import * as THREE from 'three';","import * as THREE from 'three';\nimport {p495StairTraverse,p495OnActualStairs} from '../highfly/p495-stair-route.mjs';");
patch('src/game/player.js','      const onTerrain = this.pos.y - g0 < 0.5;','      const onTerrain = this.pos.y - g0 < 0.5 && !p495StairTraverse(W,this.pos,{x:nx,y:this.pos.y,z:nz});');
patch('src/game/player.js','      if (this.pos.y <= g) { this.pos.y = g; grounded = true; }','      if (!p495OnActualStairs(W,this.pos) && this.pos.y <= g) { this.pos.y = g; grounded = true; }');
patch('src/game/player.js','      if (slope > 1.3 && this.pos.y - W.groundHeight(this.pos.x, this.pos.z) < 0.3)','      if (!p495OnActualStairs(W,this.pos) && slope > 1.3 && this.pos.y - W.groundHeight(this.pos.x, this.pos.z) < 0.3)');
patch('src/game/camera.js','this.pitch = Math.max(-1.15, Math.min(1.05, this.pitch - input.look.y));',"const hfFlying=player.state==='hf_glide'&&player._hfGlide?.free; this.pitch = Math.max(-1.05, Math.min(1.05, this.pitch + (hfFlying?input.look.y:-input.look.y)));");
patch('src/main.js',"import {installFloorArrival} from './hf-floor-arrival.js';","import {installAvatar} from './hf-avatar.js';");
patch('src/main.js','  installFloorArrival(ctx,MW);','  await installAvatar(ctx,MW);');
patch('src/main.js',"  ['controls', () => import('./camera/controls.js'), { interactive: true }],","");
patch('src/main.js',"  ['hud', () => import('./ui/hud.js'), { interactive: true }],","");
const pub=path.join(work,'public');fs.mkdirSync(path.join(pub,'models'),{recursive:true});fs.mkdirSync(path.join(pub,'animation'),{recursive:true});
for(const f of ['hf-kaykit-knight.glb','hf-emberfall-spear.glb','hf-emberfall-staff.glb'])fs.copyFileSync(path.resolve('r3/models',f),path.join(pub,'models',f));
fs.copyFileSync('r3/animation/hf-ual-retarget.json',path.join(pub,'animation/hf-ual-retarget.json'));
fs.copyFileSync('r3/ASSET_MANIFEST.json',path.join(pub,'HIGHFLY-ASSET-MANIFEST.json'));
fs.copyFileSync(path.join(unsung,'LICENSE'),path.join(pub,'LICENSE-Unsung.txt'));
// Only the artwork folders, never the Guildhall worlds, SOURCE or scripts.
const art=path.join(pub,'highfly');fs.mkdirSync(art,{recursive:true});
for(const name of ['premium','user-icons','rarity','brand','p494','p496','highfly-icons.svg','approved-potions.webp','approved-hero.webp','approved-logo.webp','hero-sanctuary.svg','quest-petal.svg','world-petal.svg','forge-chamber.svg']){
 const src=path.resolve('r3/highfly',name);if(fs.existsSync(src))fs.cpSync(src,path.join(art,name),{recursive:true});
}
fs.copyFileSync('scripts/p595-system.mjs',path.join(work,'src/hf-system.js'));
patch('src/highfly/p492-radar.mjs'," const targets=[],hunt=game?.__highflyHunts;"," const targets=[...(game?.hfFloorTargets??[])],hunt=game?.__highflyHunts;");
patch('src/highfly/p494-cartographic-map.mjs','export function paintP564Atlas(ctx,g,W,H,scale){','export function paintP564Atlas(ctx,g,W,H,scale){\n if(g?.hfFloorId)return paintCartographicBackdrop(ctx,g,W,H,scale);');
patch('src/highfly/premium-map.mjs','export function originalMapSnapshot(game,ui=globalThis.__ui){','export function originalMapSnapshot(game,ui=globalThis.__ui){\n if(game?.hfFloorMap)return game.hfFloorMap();');
patch('src/highfly/premium-map.mjs','export function currentMapLandmarks(game){','export function currentMapLandmarks(game){\n if(game?.hfFloorTargets)return game.hfFloorTargets.map(t=>({id:t.id,name:t.label,unlocked:true}));');
patch('src/highfly/premium-rpg.mjs','AGUJAS DEL VALLE','LUGARES DEL PISO');
// The foreign-world adapter uses the actual Unsung fullscreen, TAA, bloom
// and AgX/sharpening shaders, without initializing a second world or sky.
const eng=path.join(work,'src/unsung-engine');fs.mkdirSync(eng,{recursive:true});
for(const f of ['fullscreen.js','glsl.js','sky.js','post.js'])fs.copyFileSync(path.join(unsung,'src/engine',f),path.join(eng,f));
const originalPipeline=read(path.join(unsung,'src/engine/pipeline.js'));
const start=originalPipeline.indexOf('export const AGX_GLSL'),end=originalPipeline.indexOf('const LINDEPTH',start);
if(start<0||end<0)throw Error('Exact Unsung tonemap not found');
write(path.join(eng,'grade.js'),"import {COMMON} from './glsl.js';\n"+originalPipeline.slice(start,end).replace('const TONEMAP =','export const TONEMAP ='));
patch('src/unsung-engine/post.js','this.history = [makeTarget(w, h), makeTarget(w, h)];','this.history = [makeTarget(w, h,this.hfHdr??{}), makeTarget(w, h,this.hfHdr??{})];');
patch('src/unsung-engine/post.js','this.mips.push(makeTarget(w, h));','this.mips.push(makeTarget(w, h,this.hfHdr??{}));');
patch('src/unsung-engine/post.js','this.ups.push(makeTarget(w, h));','this.ups.push(makeTarget(w, h,this.hfHdr??{}));');
// Port the proven P499 five-tap TAA option. Reference retains all nine taps.
patch('src/unsung-engine/post.js',"    vec2 o = vec2(float(x), float(y)) * texel;\n    vec3 c = toYCoCg(squash(textureLod(uCurrent, cuv + o, 0.0).rgb));","    vec2 o = vec2(float(x), float(y)) * texel;\n#ifdef HF_S23_NATIVE_TAA\n    if(x!=0 && y!=0) continue;\n#endif\n    vec3 c = toYCoCg(squash(textureLod(uCurrent, cuv + o, 0.0).rgb));");
patch('src/unsung-engine/post.js','  m1 /= 9.0; m2 /= 9.0;','#ifdef HF_S23_NATIVE_TAA\n  m1 /= 5.0; m2 /= 5.0;\n#else\n  m1 /= 9.0; m2 /= 9.0;\n#endif');
patch('src/unsung-engine/post.js',"      defines: pipe.depthDefines,\n      uniforms: {\n        uCurrent: { value: null }, uHistory: { value: null }, uDepth: { value: null }, ...pipe.camUniforms,","      defines: {...pipe.depthDefines,...(pipe.hfFastTaa?{HF_S23_NATIVE_TAA:1}:{})},\n      uniforms: {\n        uCurrent: { value: null }, uHistory: { value: null }, uDepth: { value: null }, ...pipe.camUniforms,");
// Static terrain transforms are already baked, keep their world matrices.
patch('src/hf-floor01.js',' ctx.scene.add(root);',' ctx.scene.add(root);\n root.updateMatrixWorld(true);root.traverse(o=>{o.matrixAutoUpdate=false;o.matrixWorldAutoUpdate=false});');
patch('src/hf-floor01.js',"mesh.name='HF_FLOOR01_TREES';ctx.scene.add(mesh);","mesh.name='HF_FLOOR01_TREES';ctx.scene.add(mesh);mesh.updateMatrixWorld(true);mesh.matrixAutoUpdate=false;mesh.matrixWorldAutoUpdate=false;");
// Reuse the original Monolith mipmapped terrain noise baker in the local mesh shader.
patch('src/world/terrain-material.js','function makeNoiseTexture(rng) {','export function makeNoiseTexture(rng) {');
fs.copyFileSync('scripts/p596-materials.mjs',path.join(work,'src/hf-materials.js'));
fs.copyFileSync('scripts/p596-gpu.mjs',path.join(work,'src/hf-universal.js'));
patch('src/main.js',"import {installAvatar} from './hf-avatar.js';","import {installAvatar} from './hf-avatar.js';\nimport {physicalFrameSize} from './highfly/p498-android-resolution.mjs';".replaceAll('\\\n','\n'));
patch('src/main.js','  installFloorContext(ctx);','  installFloorContext(ctx);\n  if(new URLSearchParams(location.search).get("hfengine")!=="unsung"){const q=new URLSearchParams(location.search);if(q.has("hfpx")){const p=physicalFrameSize(innerWidth,innerHeight,devicePixelRatio,q.get("hfpx"));ctx.renderer.setPixelRatio(p.pixelFactor);ctx.resize()}}'.replaceAll('\\\n','\n'));

patch('src/main.js','  let last = performance.now();','  const hfFixedPixels=new URLSearchParams(location.search).get("hffixed")==="1";\n  let last = performance.now();');
patch('src/main.js','if (MW.frame > 30 && rawDt < 1) adaptResolution(rawDt);','if (false) adaptResolution(rawDt);');
patch('src/main.js',"  ['post', () => import('./post/postfx.js')],","  ['post', () => import('./hf-universal.js')],");
run('npm',['ci','--no-audit','--no-fund'],work);
run('npm',['install','--no-audit','--no-fund','--save-exact','three@0.187.0','three-mesh-bvh@0.9.18'],work);
run('npm',['run','build','--','--base','./'],work);
const dest=path.join(root,'floor01-p596');fs.cpSync(path.join(work,'dist'),dest,{recursive:true});
write(path.join(dest,'LICENSE-Monolith-Wilds.txt'),license);write(path.join(dest,'HF596-PROVENANCE.json'),JSON.stringify({version:'5.9.6',floor:'floor_01',upstream:pin,license:'MIT',size:[3000,3000],landmarks:['wardens','choir'],scope:'compact world, approved avatar, original RPG menu and touch HUD, real floor map; no portal travel or combat targets yet'},null,2));
console.log('HF591 compact standalone built');
