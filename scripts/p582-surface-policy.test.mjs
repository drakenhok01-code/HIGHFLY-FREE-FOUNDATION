import assert from 'node:assert/strict';
import {conformRoadTriangle,roadSurfaceKind,walkwayProjection} from '../src/highfly/p581-road-conform.mjs';
import {isMaritime} from '../src/highfly/p566-interaction-policy.mjs';
import {p495StairTread} from '../src/highfly/p495-stair-route.mjs';
const grid={nx:1,nz:1,b:{minX:0,maxX:2,minZ:0,maxZ:2},pos:[0,0,0,2,1,0,0,2,2,2,5,2]};
const result=conformRoadTriangle([[.1,.1],[1.9,.1],[1.9,1.9]],grid,.025);
assert(result.length>=18);
for(let i=0;i<result.length;i+=3){const [x,y,z]=result.slice(i,i+3),u=x/2,v=z/2;const h=u+v<=1?u+2*v:5+(2-5)*(1-u)+(1-5)*(1-v);assert(Math.abs(y-h-.025)<1e-7)}
assert.equal(roadSurfaceKind({ground:'paved',wet:false,terrainY:0}),'stone');
assert.equal(roadSurfaceKind({ground:'dirt',wet:false,terrainY:0}),'dirt');
assert.equal(roadSurfaceKind({ground:'paved',wet:true,terrainY:0}),'skip');
assert.equal(roadSurfaceKind({ground:'paved',walkway:true,terrainY:0,deckY:2}),'skip');
const w={kind:'deck',ax:0,az:0,ay:2,bx:5,bz:0,by:3,half:1};
assert.equal(walkwayProjection(2.5,0,w).y,2.5);assert.equal(walkwayProjection(5.4,0,w),null);assert.equal(walkwayProjection(2,1.4,w),null);
assert(isMaritime('kaykit-medieval/building_bridge_A'));assert(isMaritime('kaykit-hexagon/building-bridge-b'));assert(!isMaritime('kaykit-hexagon/building-house'));
const world={hfRegionWalkway:()=>({kind:'deck',y:3}),hfRegionSolidFloor:()=>3,floorBelow:()=>{throw Error('Recursive floor query')}};
assert.equal(p495StairTread(world,10,10,3).id,'regional-deck');
assert.equal(p495StairTread({...world,hfRegionSolidFloor:()=>0},10,10,3),null);
console.log('P582 surface policy PASS');
