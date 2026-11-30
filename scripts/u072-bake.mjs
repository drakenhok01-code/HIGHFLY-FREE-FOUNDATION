import fs from 'node:fs';import {gzipSync} from 'node:zlib';
import {deserializeGeometry} from './src/greek/core/cache.js';
import {farFromGeometry} from './src/greek/terrain/far.js';
import {heightAt,setFarGrid} from './src/greek/world/heightfield.js';
import * as L from './src/greek/world/layout.js';
const b=fs.readFileSync('far.bin');setFarGrid(farFromGeometry(deserializeGeometry(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength))));
const N=1024,meta={core:null,region:null};
for(const [name,size] of [['core',2048],['region',16384]]){
 const a=new Float32Array(N*N);let min=Infinity,max=-Infinity;
 for(let z=0;z<N;z++)for(let x=0;x<N;x++){let y=heightAt((x+.5)*size/N-size/2,(z+.5)*size/N-size/2);if(!Number.isFinite(y))throw Error('height');a[z*N+x]=y;min=Math.min(min,y);max=Math.max(max,y)}
 const q=new Uint16Array(a.length);for(let i=0;i<a.length;i++)q[i]=Math.round((a[i]-min)*65535/(max-min));fs.writeFileSync('public/world/'+name+'_h.bin',gzipSync(Buffer.from(q.buffer),{level:9}));meta[name]={res:N,size,min,max};console.log('U072_HEIGHT '+JSON.stringify({name,...meta[name]}));
}
fs.writeFileSync('public/world/world.json',JSON.stringify(meta));
fs.writeFileSync('public/world/definition.json',JSON.stringify({worldId:'athenaion-reborn-lab',seed:'Athenaion pinned MIT',version:'U0.2',units:'meters',limits:{half:8192,playRadius:5500},terrain:meta,water:{level:0},architecture:['temple','acropolis','aqueducts','sets','statues','city','ruins'],poi:{acropolis:L.ACROPOLIS,temple:L.TEMPLE,harbour:L.HARBOUR,lagoon:L.LAGOON,ruins:L.RUINS_TERRACE,hill:L.HILL_TEMPLE},license:'MIT',provenance:{unsung:'9f61b0d80b18c6cf661f72372545b3f9214fb455',athenaion:'9b8bd23b39c458a50fb1201037360047781c45b5'},pending:['native Greek material mapping detail','flora and trees','waterfalls','portals and persistent RPG','full traversals']},null,2));
