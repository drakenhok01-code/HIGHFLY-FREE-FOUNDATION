import * as T from 'three';import {catalog as base,makeProp as build} from './n3-prop-library-r5.js';
export const catalog=base.map(a=>a.id==='styled-throne-hero'?{...a,id:'r4-chair-throne'}:a);
const doubleMaterials=new WeakMap();
export function makeProp(id){let g=build(id);if(['styled-throne-hero','styled-throne-mobile','r4-chair-throne'].includes(id)){g.traverse(o=>{if(!o.isMesh||o.geometry.type!=='BufferGeometry'||!o.material)return;if(o.material.side===T.DoubleSide)return;let m=doubleMaterials.get(o.material);if(!m){m=o.material.clone();m.side=T.DoubleSide;doubleMaterials.set(o.material,m)}o.material=m});g.userData.highflyAsset='N3:'+id;}return g}
