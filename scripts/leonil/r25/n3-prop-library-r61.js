import {catalog as base,makeProp as styled} from './n3-prop-library-r6.js';
import {makeProp as old} from './n3-prop-library-r51.js';
import {polish} from './n3-supreme-r6.js';
// Preserve specific legacy shapes until their bespoke Styled rebuild exists.
const preserved=new Set(['r4-barrel-stack','r4-barrel-fish','r4-barrel-keg','r4-crate-fruit','r4-crate-open','r4-crate-long','r4-chest-gold','r4-counter-corner','r4-chair-plain','r4-bed-straw','r4-table-feast','r4-table-writing','r4-table-council','r4-bench-upholstered','r4-shelf-books','r4-display-weapon','r4-bookcase-open','r4-sword-curved','r4-dagger-curved','r4-hammer-wood','r4-hammer-war','r4-axe-wood','r4-lantern-royal','r4-candelabra-wall','r4-lectern-master']);
export const catalog=base.map(a=>({...a,quality:preserved.has(a.id)?'surface-styled-preserved':a.quality}));
export function makeProp(id){if(!preserved.has(id))return styled(id);let g=polish(old(id));g.userData.highflyAsset='N3:'+id;return g}
