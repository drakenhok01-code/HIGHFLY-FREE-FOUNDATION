import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
const work=path.resolve('.work/athenaion-p614'),root=path.resolve('site/preview-p55'),pin='9b8bd23b39c458a50fb1201037360047781c45b5';
const run=(cmd,args,cwd=process.cwd())=>execFileSync(cmd,args,{cwd,stdio:'inherit'});
const read=f=>fs.readFileSync(f,'utf8'),write=(f,s)=>fs.writeFileSync(f,s);
function patch(file,a,b){const f=path.join(work,file),s=read(f);if(s.split(a).length!==2)throw Error('anchor mismatch '+file+' '+a);write(f,s.replace(a,()=>b))}
fs.mkdirSync(path.dirname(work),{recursive:true});
run('git',['clone','--quiet','--no-checkout','https://github.com/Leonxlnx/athenaion.git',work]);run('git',['checkout','--detach',pin],work);
if(execFileSync('git',['rev-parse','HEAD'],{cwd:work,encoding:'utf8'}).trim()!==pin)throw Error('pin mismatch');
const license=read(path.join(work,'LICENSE'));if(!license.includes('MIT License'))throw Error('license mismatch');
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
fs.appendFileSync(path.join(work,'src/world/layout.js'),'\nexport const WORLD={waterLevel:0}; export const POOLS=[];\n');
fs.copyFileSync('scripts/p610-avatar.mjs',path.join(work,'src/hf-avatar.js'));
// Use the R3 controller's stair patches and inverted vertical pitch during free flight.
patch('src/game/player.js',"import * as THREE from 'three';","import * as THREE from 'three';\nimport {p495StairTraverse,p495OnActualStairs} from '../highfly/p495-stair-route.mjs';");
patch('src/game/player.js','      const onTerrain = this.pos.y - g0 < 0.5;','      const onTerrain = this.pos.y - g0 < 0.5 && !p495StairTraverse(W,this.pos,{x:nx,y:this.pos.y,z:nz});');
patch('src/game/player.js','      if (this.pos.y <= g) { this.pos.y = g; grounded = true; }','      if (!p495OnActualStairs(W,this.pos) && this.pos.y <= g) { this.pos.y = g; grounded = true; }');
patch('src/game/player.js','      if (slope > 1.3 && this.pos.y - W.groundHeight(this.pos.x, this.pos.z) < 0.3)','      if (!p495OnActualStairs(W,this.pos) && slope > 1.3 && this.pos.y - W.groundHeight(this.pos.x, this.pos.z) < 0.3)');
patch('src/game/camera.js','this.pitch = Math.max(-1.15, Math.min(1.05, this.pitch - input.look.y));',"const hfFlying=player.state==='hf_glide'&&player._hfGlide?.free; this.pitch = Math.max(-1.05, Math.min(1.05, this.pitch + (hfFlying?input.look.y:-input.look.y)));");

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
fs.copyFileSync('scripts/p610-system.mjs',path.join(work,'src/hf-system.js'));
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
fs.copyFileSync('scripts/p614-gpu.mjs',path.join(work,'src/hf-universal.js'));

// Preserve original architecture modules and their registry. One real-time renderer.
fs.copyFileSync('scripts/p614-main.mjs',path.join(work,'src/main.js'));
fs.copyFileSync('scripts/p610-integrity.mjs',path.join(work,'src/hf-integrity.js'));
fs.copyFileSync('scripts/p611-atlas.mjs',path.join(work,'src/hf-atlas.js'));
patch('src/highfly/p495-stair-route.mjs',' const s=P495_STAIR;',' if(world.hfRegionWalkway)return null;\n const s=P495_STAIR;');
patch('src/game/player.js','      if (!p495OnActualStairs(W,this.pos) && this.pos.y <= g) { this.pos.y = g; grounded = true; }','      const tread=W.hfRegionWalkway?.(this.pos);\n      if(tread&&this.vel.y<=.01&&Math.abs(this.pos.y-tread.y)<.45){this.pos.y=tread.y;grounded=true;}else if(!p495OnActualStairs(W,this.pos)&&this.pos.y<=g){this.pos.y=g;grounded=true;}');
patch('src/highfly/p494-cartographic-map.mjs',' if(g?.hfFloorId)return paintCartographicBackdrop(ctx,g,W,H,scale);',' if(g?.hfPaintAtlas)return g.hfPaintAtlas(ctx,W,H,scale);\n if(g?.hfFloorId)return paintCartographicBackdrop(ctx,g,W,H,scale);');
patch('src/highfly/p492-radar.mjs','y:-dz*k*scale','y:dz*k*scale');
patch('src/highfly/p492-radar.mjs'," const caption=shell.querySelector('.hf-radar-target');"," const caption=shell.querySelector('.hf-radar-target');shell.querySelector('.hf-radar-head').textContent='◈ ATHENAION · RADAR';");
patch('src/core/cache.js','fetch(`/generated/${name}.bin`)','fetch(new URL("./generated/"+name+".bin",location.href))');
patch('src/modules/terrain.js','Math.min(12, hc - 2)','Math.min(3, hc - 2)');
patch('src/core/engine.js','    this.pipeline = new Pipeline(renderer, width, height, quality);','    this.pipeline = null; // shared SUPREMA is installed after world construction');
patch('src/core/engine.js','preserveDrawingBuffer: true','preserveDrawingBuffer: false');
patch('src/modules/water.js','const ocean = new OceanTile({ n: 256','const ocean = new OceanTile({ n: 128');
// Keep water shading, avoid full scene mirror every frame on mobile.
patch('src/water/surface.js','    reflection.update(renderer, scene, camera);','    if(engine.params.get("hfreflect")==="1")reflection.update(renderer, scene, camera);');
patch("src/bake/terrain.js","['preview', 'high']","['preview']");
patch("src/bake/terrain.js","Math.min(14, os.cpus().length - 1)","Math.min(3, os.cpus().length - 1)");
const tf=path.join(work,'src/modules/terrain.js');let ts=read(tf);const aa=ts.indexOf('    const hash = await meshInputsHash('),bb=ts.indexOf('  } catch (e) { /* fall through to runtime meshing */ }',aa);if(aa<0||bb<0)throw Error('terrain bake anchor');ts=ts.slice(0,aa)+"    const manifest=await fetch(new URL('../floor02-p611/generated/hf611-bakes.json',location.href)).then(r=>{if(!r.ok)throw Error('Bake manifest missing');return r.json()});\n    name=manifest.terrain;\n    const res=await fetch(new URL('../floor02-p611/generated/'+name+'.bin.gz',location.href));\n    if(!res.ok)throw Error('Terrain bake missing: '+res.status);\n    const bytes=await res.arrayBuffer();\n    const raw=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();\n    packed=geometryToPacked(deserializeGeometry(raw));\n    engine.registry.hfTerrainBake={name,bytes:bytes.byteLength,raw:raw.byteLength};\n"+ts.slice(bb);ts=ts.replace('  } catch (e) { /* fall through to runtime meshing */ }','  } catch (e) { throw new Error("Terreno precalculado no disponible: "+e.message); }');write(tf,ts);
patch("src/world/index.js","    const t0 = performance.now();","    const t0 = performance.now();\n    engine.hfStage?.(name);await new Promise(r=>setTimeout(r,0));");
patch("src/world/index.js","      console.log(`[world] ${name} built in ${Math.round(performance.now() - t0)} ms`);","      engine.hfModuleTimes[name]=Math.round(performance.now()-t0);\n      console.log(\"HF611_MODULE \"+JSON.stringify({name,ms:engine.hfModuleTimes[name]}));");
patch("src/world/index.js","      console.error(`[world] module ${name} threw during build:`, e.stack || e);","      throw e;");
patch("src/vegetation/instances.js","const budget = Number(this.engine.params?.get?.('vegTris')) || (this.engine.quality.name === 'ultra' ? 16e6 : this.detail >= 1 ? 13e6 : 9e6) * resK;","const budget = Number(this.engine.params?.get?.('vegTris')) || 1800000;");
patch("src/vegetation/instances.js","const p = (h * focalPx) / d * lodK;","const p = (h * focalPx) / d * (d<55?Math.max(.7,lodK):lodK);");
patch("src/vegetation/instances.js","if (dp < 0.75 && dq < 0.004 && key[7] === this.lastCam[7]) return false;","if (dp < 1.5 && dq < 0.012 && key[7] === this.lastCam[7]) return false;");
patch("src/core/cache.js","    const res = await fetch(new URL(\"./generated/\"+name+\".bin\",location.href));\n    if (res.ok) return deserializeGeometry(await res.arrayBuffer());","    const res=await fetch(new URL(\"../floor02-p611/generated/\"+name+\".bin.gz\",location.href));\n    if(res.ok){const bytes=await res.arrayBuffer();const raw=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream(\"gzip\"))).arrayBuffer();(window.__hf611Bakes??=[]).push({name,bytes:bytes.byteLength,raw:raw.byteLength});return deserializeGeometry(raw)}");
patch("src/core/cache.js","  console.log(`[cache] ${name} not baked, building at runtime`);","  (window.__hf611CacheMisses??=[]).push(name);\n  console.warn(\"HF611_CACHE_MISS \"+name);");
fs.copyFileSync('scripts/p614-mobile.mjs',path.join(work,'src/hf-mobile.js'));
fs.copyFileSync('scripts/p614-lod.mjs',path.join(work,'src/hf-lod.js'));
fs.copyFileSync('scripts/p614-spatial.mjs',path.join(work,'src/hf-spatial.js'));
fs.copyFileSync('src/highfly/p505-frame-pacing.mjs',path.join(work,'src/highfly/p505-frame-pacing.mjs'));
fs.copyFileSync('scripts/p614-lod-worker.mjs',path.join(work,'src/hf-lod-worker.js'));
patch("src/modules/clouds.js","const mesh = new THREE.Mesh(geo, mat);\n  mesh.name = isBanks ? 'cloudBanks' : 'canyonMist';","const mesh = new THREE.Mesh(geo, mat);\n  mesh.name = isBanks ? 'cloudBanks' : 'canyonMist';\n  mesh.userData.hfNativeVolume=true;");
patch("src/modules/clouds.js","U.uDepthValid.value = (cur && cur === engine.pipeline?.target && depth.valid.value > 0.5 && depth.frame === SKY.uFrame.value) ? 1 : 0;","U.uDepthValid.value = (engine.hf612Depth && cur===engine.hf612VolumeTarget) || (cur && cur === engine.pipeline?.target && depth.valid.value > 0.5 && depth.frame === SKY.uFrame.value) ? 1 : 0;\n    if(engine.hf612Depth&&cur===engine.hf612VolumeTarget){depth.texture=engine.hf612Depth;depth.nearFar.value.set(camera.near,camera.far);}");
patch("src/modules/clouds.js","blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,","blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor,");
patch("src/modules/flora.js","    const key = set + ':' + kind + ':' + v;","    const key = set + ':' + kind + ':' + v + ':' + Math.floor(pos.x/24) + ':' + Math.floor(pos.z/24);");
patch("src/modules/flora.js","const res = Math.min(1024, Math.round(A.size / 0.12));","const res = Math.min(512, Math.round(A.size / 0.20));");
patch("src/modules/flora.js","      im.castShadow = kind !== 'moss' && set === 'near';","      im.castShadow = kind === 'shrub' && set === 'near';");
patch("src/vegetation/instances.js","const budget = Number(this.engine.params?.get?.('vegTris')) || 1800000;","const budget = Number(this.engine.params?.get?.('vegTris')) || 1000000;");
patch("src/vegetation/instances.js","let k = 1, st = this._update(camera, 1, false);","let k = this.hfLodScale??.65, st = this._update(camera, k, false);");
patch("src/vegetation/instances.js","    st.lodScale = +k.toFixed(3);","    this.hfLodScale=Math.max(.12,Math.min(1,k*(st.tris<budget*.65?1.05:1)));\n    st.lodScale = +k.toFixed(3);");
const html=path.join(work,'index.html');write(html,read(html).replace(/<script type="importmap">[\s\S]*?<\/script>/,'').replace('<title>Athenaion</title>','<title>HIGHFLY | Piso 2 — Athenaion</title>').replace('building the world…','Construyendo Athenaion…'));
fs.mkdirSync(path.join(pub,'generated'),{recursive:true});fs.copyFileSync(path.join(work,'generated/terrain-far-v11.bin'),path.join(pub,'generated/terrain-far-v11.bin'));
// Assets are identical to P599; keep one public copy and reference its established URLs.
function rewriteDir(dir){for(const e of fs.readdirSync(dir,{withFileTypes:true})){const p=path.join(dir,e.name);if(e.isDirectory())rewriteDir(p);else if(/\.(mjs|js)$/.test(e.name)){let s=read(p);s=s.replaceAll('import.meta.env?.BASE_URL','"../floor01-p599/"').replaceAll('import.meta.env.BASE_URL','"../floor01-p599/"');write(p,s)}}}
rewriteDir(path.join(work,'src/highfly'));
for(const dir of ['models','animation','highfly'])fs.rmSync(path.join(pub,dir),{recursive:true,force:true});
run('npm',['ci','--no-audit','--no-fund'],work);run('npm',['install','--no-audit','--no-fund','--save-exact','three@0.187.0','three-mesh-bvh@0.9.18','vite@7.2.2','meshoptimizer@0.25.0'],work);
const baked=path.join(root,'floor02-p611/generated');if(!fs.existsSync(path.join(baked,'hf611-bakes.json')))throw Error('Missing verified P611 bake');
fs.rmSync(path.join(pub,'generated'),{recursive:true,force:true});
run('npx',['vite','build','--base','./'],work);
const dest=path.join(root,'floor02-p614');fs.cpSync(path.join(work,'dist'),dest,{recursive:true});write(path.join(dest,'LICENSE-Athenaion.txt'),license);const ml=fs.readdirSync(path.join(work,'node_modules/meshoptimizer')).find(n=>/^license/i.test(n));if(!ml)throw Error('Meshoptimizer license missing');fs.copyFileSync(path.join(work,'node_modules/meshoptimizer',ml),path.join(dest,'LICENSE-meshoptimizer.txt'));
write(path.join(dest,'HF614-PROVENANCE.json'),JSON.stringify({version:'6.1.4',floor:'floor_02',upstream:pin,license:'MIT',scope:'all 15 original modules; shared character, camera, RPG, SUPREMA post; preview detail, initial collision adapter; complete traversal and device FPS pending'},null,2));
