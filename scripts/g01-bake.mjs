import fs from 'node:fs';import {gzipSync} from 'node:zlib';import {createField} from './src/golden/world/terrain-field.js';import {L} from './src/golden/layout.js';
const field=createField(L),N=1024,meta={};
for(const [name,size] of [['core',256],['region',4096]]){
 const a=new Float32Array(N*N);let min=Infinity,max=-Infinity;
 for(let z=0;z<N;z++)for(let x=0;x<N;x++){const y=field.heightAt((x+.5)*size/N-size/2,(z+.5)*size/N-size/2)-L.pond.waterY;if(!Number.isFinite(y))throw Error('height');a[z*N+x]=y;min=Math.min(min,y);max=Math.max(max,y)}
 const q=new Uint16Array(a.length);for(let i=0;i<a.length;i++)q[i]=Math.round((a[i]-min)*65535/Math.max(.00001,max-min));
 fs.writeFileSync('public/world/'+name+'_h.bin',gzipSync(Buffer.from(q.buffer),{level:9}));meta[name]={res:N,size,min,max};console.log('G01_HEIGHT',name,min,max);
}
fs.writeFileSync('public/world/world.json',JSON.stringify(meta));fs.writeFileSync('public/world/definition.json',JSON.stringify({worldId:'golden-temple-reborn',version:'G0.1',units:'meters',water:{level:0},sourceWaterY:L.pond.waterY,terrain:meta,poi:{gate:L.gate,hall:L.hall,bridge:L.bridge,pagoda:L.pagoda,pavilion:L.pavilion},pins:{unsung:'9f61b0d80b18c6cf661f72372545b3f9214fb455',golden:'97fd9ec35ee5c0f02769addb4e35cb5e22f951dd'}},null,2));
