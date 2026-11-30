import fs from 'node:fs';import path from 'node:path';import {gzipSync} from 'node:zlib';
import {serializeGeometry,bakeRegistry,deserializeGeometry} from './src/core/cache.js';
import {colossusGeometries,SHIELD_STYLE} from './src/sculpt/library.js';
import {statueLibrary} from './src/sculpt/statuary-lib.js';
import {emblemTextureCached} from './src/sculpt/props.js';
import {ruinsJobs} from './src/ruins/jobs.js';
import {farFromGeometry} from './src/terrain/far.js';
import {heightAt,setFarGrid} from './src/world/heightfield.js';
import {cartographicColor} from './src/highfly/p494-cartographic-map.mjs';
import {PNG} from 'pngjs';
const out='public/generated';fs.mkdirSync(out,{recursive:true});const entries=[];
function save(name,raw){const data=gzipSync(raw,{level:6});fs.writeFileSync(path.join(out,name+'.bin.gz'),data);entries.push({name,raw:raw.length,compressed:data.length});console.log('HF611_BAKE '+JSON.stringify(entries.at(-1)))}
const terrain=fs.readdirSync('generated').filter(n=>n.startsWith('terrain-mesh-preview-')&&n.endsWith('.bin'));if(terrain.length!==1)throw Error('Expected exactly one preview terrain bake');
for(const n of ['terrain-far-v11.bin',terrain[0]])save(n.slice(0,-4),fs.readFileSync(path.join('generated',n)));
function flush(){for(const [name,g] of bakeRegistry)save(name,Buffer.from(serializeGeometry(g)));bakeRegistry.clear()}
for(const v of ['A','B','C']){await colossusGeometries(v,.5);flush()}
await statueLibrary(.5);flush();
for(const style of new Set(Object.values(SHIELD_STYLE))){await emblemTextureCached(style,1024);flush()}
for(const job of ruinsJobs()){save(job.name,Buffer.from(serializeGeometry(job.build(.5))))}
const far=fs.readFileSync('generated/terrain-far-v11.bin');setFarGrid(farFromGeometry(deserializeGeometry(far.buffer.slice(far.byteOffset,far.byteOffset+far.byteLength))));
const N=1024,half=6000,span=half*2,h=new Float32Array(N*N),png=new PNG({width:N,height:N});
for(let z=0;z<N;z++)for(let x=0;x<N;x++)h[z*N+x]=heightAt((x+.5)*span/N-half,(z+.5)*span/N-half);
for(let z=0;z<N;z++)for(let x=0;x<N;x++){const y=h[z*N+x],a=h[Math.max(0,z-1)*N+Math.max(0,x-1)],b=h[Math.min(N-1,z+1)*N+Math.min(N-1,x+1)],wet=y<0,col=cartographicColor(y,wet,Math.abs(a-b)/34,Math.max(-22,Math.min(22,(a-b)*.7))),factor=!wet&&Math.abs(y%25)<2?1.1:1,i=(z*N+x)*4;for(let k=0;k<3;k++)png.data[i+k]=Math.min(255,Math.round(col[k]*factor));png.data[i+3]=255}
fs.writeFileSync(path.join(out,'hf611-atlas.png'),PNG.sync.write(png));
fs.writeFileSync(path.join(out,'hf611-bakes.json'),JSON.stringify({terrain:terrain[0].slice(0,-4),detail:.5,entries,totalBytes:entries.reduce((s,e)=>s+e.compressed,0)},null,2));
