import assert from 'node:assert/strict';
import {DESIGN} from './p711-registry.mjs';
import {planCore,routeProfile,plazaPulse,fountainJet,railSample} from './p711-masterplan.mjs';
assert.equal(DESIGN.entries.length,70);
assert.equal(new Set(DESIGN.entries.map(e=>e.code)).size,70);
assert.ok(DESIGN.entries.every(e=>e.zone&&e.decor&&e.width>0&&e.depth>0));
assert.equal(DESIGN.entries.filter(e=>e.native==='prototype-placed').length,15);
assert.equal(DESIGN.extras.length,10);
const p=planCore({heightAt:()=>10});
assert.equal(p.gates.length,4);
assert.equal(p.plots.length+p.missing.length,DESIGN.entries.filter(e=>['central','comercio','artesanal','residencial','defensa','religioso'].includes(e.zone)&&!['city-wall-b','city-gate-b'].includes(e.id)).length);
for(let i=0;i<p.plots.length;i++)for(let j=i+1;j<p.plots.length;j++){const a=p.plots[i],b=p.plots[j];assert.ok(Math.abs(a.x-b.x)>=(a.width+b.width)/2+4||Math.abs(a.z-b.z)>=(a.depth+b.depth)/2+4)}
const rail=routeProfile((x,z)=>Math.abs(z)<100?-3:10,{x:0,z:-400},{x:500,z:400},true);
assert.ok(rail.grade<=.04501);
assert.ok(rail.wetSamples>0&&Number.isFinite(railSample(rail,100).y));
assert.ok(plazaPulse(0,0)>.7&&plazaPulse(50,0)===0&&fountainJet(.4,0).y>fountainJet(0,0).y);
console.log('P711 registry, relative core, rail and FX math passed',JSON.stringify({plots:p.plots.length,missing:p.missing,railGrade:rail.grade}));
