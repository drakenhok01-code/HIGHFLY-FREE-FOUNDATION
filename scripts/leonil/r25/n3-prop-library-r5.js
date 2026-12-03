import {catalog as base,makeProp as original} from './n3-prop-library-r41.js';
import {makeThrone,makeThermos,makeMateSet,upgradeDeskThermos} from './n3-styled-hero.js';
const additions=[
{id:'styled-throne-hero',name:'Trono del Fénix · HERO STYLED',category:'Mobiliario',family:'throne',variant:'hero'},
{id:'styled-throne-mobile',name:'Trono del Fénix · versión juego',category:'Mobiliario',family:'throne',variant:'mobile'},
{id:'styled-thermos-black',name:'Termo del Fénix · negro obsidiana',category:'Estudio',family:'thermos',variant:'black'},
{id:'styled-tea-black',name:'Mate y termo Fénix · negro',category:'Estudio',family:'tea',variant:'black'}];
export const catalog=[...additions,...base.filter(a=>a.id!=='r4-chair-throne').map(a=>a.id==='thermos'||a.id==='r4-thermos-green'?{...a,name:'Termo del Fénix · azul medianoche'}:a.id==='tea'||a.id==='r4-tea-mate'?{...a,name:'Set argentino · Fénix azul'}:a)];
export function makeProp(id){if(id==='styled-throne-hero'||id==='r4-chair-throne')return makeThrone(false);if(id==='styled-throne-mobile')return makeThrone(true);if(id==='styled-thermos-black')return makeThermos(true);if(id==='styled-tea-black')return makeMateSet(true);if(id==='thermos'||id==='r4-thermos-green')return makeThermos(false);if(id==='tea'||id==='r4-tea-mate')return makeMateSet(false);let g=original(id);if(id==='desk'||id.startsWith('r4-desk-'))upgradeDeskThermos(g);return g}
