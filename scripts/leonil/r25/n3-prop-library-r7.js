import {catalog as base,makeProp as old} from './n3-prop-library-r61.js';
import {craft,expanded,batchStatic,inspect} from './n3-full-r7.js';
const keep=new Set(['r4-basket-empty','r4-pallet-covered','r4-sack-coins','r4-sack-grain','r4-bucket-tools','r4-bucket-arrows','r4-sign-both','r4-textile-folded','r4-textile-stack','r4-textile-colored','r4-rope-bundle','r4-wood-logs','r4-wood-planks','r4-pen-pencil','r4-bottle-round','r4-jar-covered','r4-hay-stack']);
export const catalog=base.map(a=>({...a,quality:expanded.has(a.family||a.id)&&!keep.has(a.id)?'styled-r7-candidate':a.quality}));
export function makeProp(id){let a=base.find(x=>x.id===id),g=null;let f=a?.family||a?.id;try{if(a&&expanded.has(f)&&!keep.has(id))g=craft(f,a.variant||'r3');if(g&&!inspect(g).ok)g=null}catch(e){console.warn('R7 fallback',id,e);g=null}if(!g)g=old(id);g.name=a?.name||g.name;g.userData.highflyAsset='N3:'+id;g.userData.originalGeometry=true;if(!['r4-chair-throne','styled-throne-hero','styled-throne-mobile','thermos','styled-thermos-black','tea','styled-tea-black'].includes(id))batchStatic(g);return g}
export {inspect,expanded};
