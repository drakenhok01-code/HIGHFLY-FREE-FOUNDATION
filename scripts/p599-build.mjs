import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
const work=path.resolve('.work/floor09'),root=path.resolve('site/preview-p55'),pin='02dbcd3e790c21861dfecb47f4d9e23cccee35ec';
const run=(cmd,args,cwd=process.cwd())=>execFileSync(cmd,args,{cwd,stdio:'inherit'});
const read=f=>fs.readFileSync(f,'utf8'),write=(f,s)=>fs.writeFileSync(f,s);
function patch(file,a,b){const f=path.join(work,file),s=read(f);if(s.split(a).length!==2)throw Error('anchor mismatch '+file+' '+a);write(f,s.replace(a,()=>b))}
fs.mkdirSync(path.dirname(work),{recursive:true});
run('git',['clone','--quiet','--no-checkout','https://github.com/Leonxlnx/monolithwilds.git',work]);run('git',['checkout','--detach',pin],work);
if(execFileSync('git',['rev-parse','HEAD'],{cwd:work,encoding:'utf8'}).trim()!==pin)throw Error('pin mismatch');
const license=read(path.join(work,'LICENSE'));if(!license.includes('MIT License'))throw Error('license mismatch');
const main=path.join(work,'src/main.js'),html=path.join(work,'index.html');
write(html,read(html).replace(/<link rel="preconnect"[^>]*>/g,'').replace(/<link href="https:\/\/fonts\.googleapis\.com[^>]*>/g,'').replace('<title>Monolith Wilds</title>','<title>HIGHFLY | Piso 1 - Monolith</title>'));
patch('src/main.js',"import './ui/base.css';","import './ui/base.css';\nimport {installAvatar} from './hf-avatar.js';");
patch('src/main.js',"  document.body.classList.add('loaded');","  await installAvatar(ctx,MW);\n  document.body.classList.add('loaded');");
patch('src/main.js',"  ['tour', () => import('./camera/tour.js'), { interactive: true }],","");
patch('src/main.js',"  ['audio', () => import('./audio/ambience.js'), { interactive: true }],","");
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
fs.copyFileSync('scripts/p599-avatar.mjs',path.join(work,'src/hf-avatar.js'));
// Use the R3 controller's stair patches and inverted vertical pitch during free flight.
patch('src/game/player.js',"import * as THREE from 'three';","import * as THREE from 'three';\nimport {p495StairTraverse,p495OnActualStairs} from '../highfly/p495-stair-route.mjs';");
patch('src/game/player.js','      const onTerrain = this.pos.y - g0 < 0.5;','      const onTerrain = this.pos.y - g0 < 0.5 && !p495StairTraverse(W,this.pos,{x:nx,y:this.pos.y,z:nz});');
patch('src/game/player.js','      if (this.pos.y <= g) { this.pos.y = g; grounded = true; }','      if (!p495OnActualStairs(W,this.pos) && this.pos.y <= g) { this.pos.y = g; grounded = true; }');
patch('src/game/player.js','      if (slope > 1.3 && this.pos.y - W.groundHeight(this.pos.x, this.pos.z) < 0.3)','      if (!p495OnActualStairs(W,this.pos) && slope > 1.3 && this.pos.y - W.groundHeight(this.pos.x, this.pos.z) < 0.3)');
patch('src/game/camera.js','this.pitch = Math.max(-1.15, Math.min(1.05, this.pitch - input.look.y));',"const hfFlying=player.state==='hf_glide'&&player._hfGlide?.free; this.pitch = Math.max(-1.05, Math.min(1.05, this.pitch + (hfFlying?input.look.y:-input.look.y)));");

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
fs.copyFileSync('scripts/p599-system.mjs',path.join(work,'src/hf-system.js'));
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
fs.copyFileSync('scripts/p599-gpu.mjs',path.join(work,'src/hf-universal.js'));
patch('src/main.js','if (MW.frame > 30 && rawDt < 1) adaptResolution(rawDt);','if (MW.frame > 30 && rawDt < 1 && !ctx.hfUniversal) adaptResolution(rawDt);');
patch('src/main.js',"  ['post', () => import('./post/postfx.js')],","  ['post', () => import('./hf-universal.js')],");
// Keep every original world module. Production rejects accidental selective-loading URL options.
patch('src/main.js','const params = parseParams();','const params = parseParams();\nparams.modules=null;params.skip=[];params.shot=false;params.cam=null;');
// Native mobile scene quality: retain full original terrain and 11 sites, avoid costly planar reflections.
patch('src/core/context.js',"const level = QUALITY[params.q] ? params.q : autoQuality();","const level = QUALITY[params.q] ? params.q : 'low';");
// Keep the original world intact. Export exact native geometry metadata rather than inventing steps.
patch('src/landmarks/temple-base.js','  const res = { pools: [] };','  const res = { pools: [], hfTreads: [] };');
patch('src/landmarks/temple-base.js','  buildCliffStair(A, P, edge, rng);','  buildCliffStair(A, P, edge, rng, res.hfTreads);');
patch('src/landmarks/temple-base.js','function buildCliffStair(A, P, edge, rng) {','function buildCliffStair(A, P, edge, rng, treads) {');
patch('src/landmarks/temple-base.js','      // tread: 4.5 m deep (mostly inside the rock), 1.2 m wide along the path','      treads.push({x:x-cx*1.2,z:z-cz*1.2,y,angle:Math.atan2(cx,cz),w:1.25,d:5.5,flight:flights.indexOf(f),step:j});\n      // tread: 4.5 m deep (mostly inside the rock), 1.2 m wide along the path');
patch('src/landmarks/temple.js','  const base = buildBase(ctx, A, { site, tiers, rng, groundAt, toWorld, daisTop, plinthTop, gMin, out });',`  const B={};for(const k in A)B[k]=new Acc('hf-base-'+k);
  const base = buildBase(ctx, B, { site, tiers, rng, groundAt, toWorld, daisTop, plinthTop, gMin, out });
  root.userData.hfTreads=base.hfTreads;
  root.userData.hfPools=base.pools;
  for(const k in B){const mesh=B[k].toMesh(M[k],{castShadow:k!=='glow',receiveShadow:k!=='glow',name:'HF_TEMPLE_BASE_'+k});if(mesh)root.add(mesh)}
`);
patch('src/landmarks/temple-water.js',"  pools.name = 'temple:pools';","  pools.name = 'temple:pools';pools.userData.hfLiquid=true;wMat.transparent=true;wMat.opacity=.68;wMat.depthWrite=false;wMat.roughness=.18;");
patch('src/world/vegetation-material.js','if ( uVegNear.x > 0.0 ) {','if ( false ) {');
patch('src/world/vegetation.js','  field.finalize();',`  const hfTrunks=[];
  for(const name of ['spire','parasol','aspen','ghost','giantS','giantC']){
    const L=K[name].list,g=G[name];for(let i=0;i<L.n;i++){const o=i*8,s=L.a[o+3];hfTrunks.push({x:L.a[o],z:L.a[o+2],radius:Math.max(.16,(g.trunkR??.6)*s),height:Math.max(2,g.H*s*.65),species:name})}
  }
  ctx.hfTrunks=hfTrunks;
  field.finalize();`);
// The original step-up thresholds were 0.50m; the actual cliff flight rises 0.55m.
// Increase only the step solver's thresholds on this world, not movement speed or jump.
patch('src/game/player.js','this.pos.y + 0.56, nz + uz * T.radius * 0.8, 0.9','this.pos.y + 0.72, nz + uz * T.radius * 0.8, 1.1');
patch('src/game/player.js','ahead <= this.pos.y + 0.5','ahead <= this.pos.y + 0.67');
patch('src/game/player.js','this.pos.set(nx, py + 0.5, nz);','this.pos.set(nx, py + 0.68, nz);');
patch('src/game/player.js','floor <= py + 0.52','floor <= py + 0.70');
fs.copyFileSync('scripts/p599-integrity.mjs',path.join(work,'src/hf-integrity.js'));

// Local stair support must use Monolith's own steps, never Unsung's fixed-coordinate stair.
patch('src/highfly/p495-stair-route.mjs',' const s=P495_STAIR;',' if(world.hfRegionWalkway)return null;\n const s=P495_STAIR;');
patch('src/game/player.js','      if (!p495OnActualStairs(W,this.pos) && this.pos.y <= g) { this.pos.y = g; grounded = true; }','      const hfTread=W.hfRegionWalkway?.(this.pos);\\n      if(hfTread&&this.vel.y<=0.01&&Math.abs(this.pos.y-hfTread.y)<.72){this.pos.y=hfTread.y;grounded=true;}\\n      else if (!p495OnActualStairs(W,this.pos) && this.pos.y <= g) { this.pos.y = g; grounded = true; }'.replaceAll('\\\\n','\\n'));
patch('src/game/collision.js','if (d < 48 && d < bd)','if (d < 112 && d < bd)');
patch('src/highfly/p494-cartographic-map.mjs',' if(g?.hfFloorId)return paintCartographicBackdrop(ctx,g,W,H,scale);',' if(g?.hfPaintAtlas)return g.hfPaintAtlas(ctx,W,H,scale);\n if(g?.hfFloorId)return paintCartographicBackdrop(ctx,g,W,H,scale);');
patch('src/highfly/p492-radar.mjs','y:-dz*k*scale','y:dz*k*scale');
patch('src/highfly/p492-radar.mjs',"const shell=document.createElement('div');shell.className='hf-radar';","const shell=document.createElement('div');shell.className='hf-radar';");
patch('src/highfly/p492-radar.mjs'," const caption=shell.querySelector('.hf-radar-target');"," const caption=shell.querySelector('.hf-radar-target');if(globalThis.__game?.hfFloorId)shell.querySelector('.hf-radar-head').textContent='◈ MONOLITH · RADAR';");
patch('src/highfly/p492-radar.mjs',"if((t.kind==='pylon'||t.kind==='region')&&dist(t,p)<=RANGE)","if((t.kind==='pylon'||t.kind==='region'||t.kind==='landmark')&&dist(t,p)<=RANGE)");
fs.copyFileSync('scripts/p599-atlas.mjs',path.join(work,'src/hf-atlas.js'));
fs.copyFileSync('scripts/p599-portal.mjs',path.join(work,'src/hf-portal.js'));

run('npm',['ci','--no-audit','--no-fund'],work);
run('npm',['install','--no-audit','--no-fund','--save-exact','three@0.187.0','three-mesh-bvh@0.9.18'],work);
run('npm',['run','build','--','--base','./'],work);
// Bundle portal visuals only, no renderer or second canvas; same pinned Three revision.
run('npm',['exec','--yes','--package=esbuild@0.25.12','--','esbuild','src/hf-portal.js','--bundle','--format=esm','--minify','--outfile=dist/hf-portal-shared.js'],work);
const dest=path.join(root,'floor01-p599');fs.cpSync(path.join(work,'dist'),dest,{recursive:true});
write(path.join(dest,'LICENSE-Monolith-Wilds.txt'),license);write(path.join(dest,'HF599-PROVENANCE.json'),JSON.stringify({version:'5.9.9',floor:'floor_01',upstream:pin,license:'MIT',size:[9200,9200],landmarks:['loom','wardens','observatory','stair','choir','needles','span','temple','orrery','monastery','isles'],scope:'complete native Monolith world, original CDLOD/materials/water/sky/vegetation, Unsung SUPREMA post and avatar, temple surface separation, registered native treads and water, trunk capsules, partial other structure collisions; not full native Unsung rendering migration'},null,2));
console.log('HF599 full Monolith standalone built');
