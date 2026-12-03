import {catalog as previous,makeProp as previousProp} from './n3-prop-library-r51.js';
import {buildStyled,polish,specialized} from './n3-supreme-r6.js';
import {makeThermos,makeMateSet,makeThrone} from './n3-styled-hero.js';
const aliases={'r4-thermos-green':'thermos','r4-tea-mate':'tea','styled-throne-mobile':'r4-chair-throne','styled-throne-hero':'r4-chair-throne'};
const excluded=new Set(['r4-thermos-green','r4-tea-mate','styled-throne-mobile']);
export const catalog=previous.filter(a=>!excluded.has(a.id)).map(a=>({...a,name:a.id==='r4-chair-throne'?'Trono del Fénix · Styled Supreme':a.id==='thermos'?'Termo Fénix · azul medianoche':a.name,variant:a.id==='r4-chair-throne'?'styled':a.variant,quality:specialized.includes(a.family||a.id)?'geometry-styled':'surface-styled'}));
export function makeProp(id){id=aliases[id]||id;if(id==='r4-chair-throne')return previousProp(id);if(id==='thermos')return makeThermos(false);if(id==='styled-thermos-black')return makeThermos(true);if(id==='tea')return makeMateSet(false);if(id==='styled-tea-black')return makeMateSet(true);let a=previous.find(a=>a.id===id);if(!a)return previousProp(id);let g=buildStyled(a.family||a.id,a.variant||'r3',()=>previousProp(id));g.name=a.name;g.userData.highflyAsset='N3:'+id;g.userData.originalGeometry=true;return g}
