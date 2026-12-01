import fs from 'node:fs';import {gunzipSync} from 'node:zlib';
import {Terrain} from './src/world/terrain.js';import {CollisionWorld} from './src/game/collision.js';import {installGoldenSurfaces} from './src/hf-surfaces.js';
const meta=JSON.parse(fs.readFileSync('public/world/world.json','utf8'));
const decode=(name)=>{const b=gunzipSync(fs.readFileSync('public/world/'+name+'_h.bin')),m=meta[name],a=new Float32Array(m.res*m.res);for(let i=0;i<a.length;i++)a[i]=m.min+b.readUInt16LE(i*2)*(m.max-m.min)/65535;return a};
const terrain=Object.create(Terrain.prototype);Object.assign(terrain,{core:decode('core'),region:decode('region'),coreRes:meta.core.res,regionRes:meta.region.res,coreSize:meta.core.size,regionSize:meta.region.size});
const w=new CollisionWorld(terrain),data=installGoldenSurfaces(w,terrain),walk=data.walkProbe(),results=Object.values(walk);const report={scope:'native CPU player + baked CDLOD grid + shared structural proxies; excludes rendered mesh colliders and GPU',routes:walk,passed:results.filter(r=>r.reached&&r.alive).length,total:results.length,spawn:data.spawn,proxyMeshes:w.solids.length,treeCapsules:w.caps.length/7};
console.log('G03_PHYSICS_RESULT '+JSON.stringify(report));fs.writeFileSync('public/physics-qa.json',JSON.stringify(report,null,2));if(!results.every(r=>r.alive&&Number.isFinite(r.end[1])))throw Error('Invalid physical trajectory');
