import assert from 'node:assert/strict';import {regionManager} from './p712-region-manager.mjs';
let count=0,other=0,context={world:{}};
const m=regionManager(context,[{id:'a',bounds:[100,200,100,200],preload:20,module:async()=>({install:g=>{assert.equal(g,context);count++;return {region:'a'}}})},{id:'b',bounds:[500,600,500,600],preload:20,module:async()=>({install:()=>{other++;return {region:'b'}}})}]);
assert.equal(m.status().a.status,'cold');m.tick(0,0);assert.equal(count,0);
m.tick(90,100);const [a,b]=await Promise.all([m.load('a'),m.load('a')]);assert.equal(a,b);assert.equal(count,1);assert.equal(other,0);assert.equal(m.status().b.status,'cold');await m.load('a');assert.equal(count,1);
const err=regionManager(context,[{id:'x',bounds:[0,1,0,1],preload:1,module:async()=>{throw Error('isolated')}}]);await assert.rejects(err.load('x'),/isolated/);assert.equal(err.status().x.status,'failed');console.log('P712 module isolation tests passed');
