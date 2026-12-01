import {familyOf} from './hf-catalog.js';
import {sites,island} from './hf-field.js';
// Semantic, deterministic plan shared by renderer, navigation and tests.
export function planWorld(){const buildings=[],walls=[],gates=[],fields=[],torii=[];
function b(id,type,x,z,w,d,h,roof='slate'){buildings.push({id,type,x,z,w,d,h,roof})}
function enclosure(s){const X=s.x,Z=s.z,W=s.w/2,D=s.d/2,g=6;for(const sign of [-1,1]){for(const side of [-1,1]){walls.push({x:X+side*(W+g)/2,z:Z+sign*D,w:W-g,d:2.1,h:3.2});walls.push({x:X+sign*W,z:Z+side*(D+g)/2,w:2.1,d:D-g,h:3.2})}gates.push({x:X,z:Z+sign*D,rot:0},{x:X+sign*W,z:Z,rot:Math.PI/2});for(const a of [-1,1])b(s.id+'-tower-'+sign+'-'+a,'tower',X+sign*(W-4),Z+a*(D-4),8,8,7)}}
const c=sites[0];enclosure(c);b('shogun','castle',c.x,c.z-20,32,28,19,'gold');for(const sign of [-1,1])b('tenshu-wing-'+sign,'tower',c.x+sign*25,c.z-20,11.8,12.5,7.2,'slate');for(const dx of [-55,-31,31,55])for(const dz of [-42,-14,15,43])if(!(Math.abs(dx)===31&&dz===-14))b('capital-'+dx+'-'+dz,dz===15?'shop':'house',c.x+dx,c.z+dz,dx===31?12:13,10,4.1);for(const dx of [-18,18])b('market-'+dx,'shop',c.x+dx,c.z+45,12,9,4);
const s=sites[1];b('temple','temple',s.x,s.z-8,38.88,29.16,25,'gold');b('pagoda','pagoda',s.x-34,s.z+3,10,10,17,'gold');b('shrine-hall','temple',s.x+34,s.z+4,16,13,6);for(let i=0;i<4;i++)torii.push({x:s.x,z:s.z+25+i*7});
const v=sites[2];for(const dx of [-36,-12,12,36])for(const dz of [-23,10])b('village-'+dx+'-'+dz,dz===10?'workshop':'house',v.x+dx,v.z+dz,11,10,4);
const f=sites[3];for(const dx of [-34,34])for(const dz of [-25,0])fields.push({x:f.x+dx,z:f.z+dz,w:25,d:20});for(const dx of [-22,0,22])b('farm-'+dx,'house',f.x+dx,f.z+32,12,9,3.8);
const k=sites[4];enclosure(k);b('dojo','temple',k.x,k.z-14,25,15,6);for(const dx of [-25,25])b('barracks-'+dx,'house',k.x+dx,k.z+19,13,10,4);
const t=sites[5];for(let i=0;i<6;i++)torii.push({x:t.x,z:t.z-20+i*10});b('forest-shrine','temple',t.x,t.z-25,12,10,5);
b('island-shrine','temple',island.x,island.z-24,18,12,8,'gold');b('island-east','temple',island.x+23,island.z+1,11,13,6,'gold');b('island-south','temple',island.x+16,island.z+24,13,10,6,'gold');torii.push({x:36,z:-901});
for(const b of buildings){b.nipponFamily=familyOf(b);b.nipponTier=b.id==='temple'||b.type==='castle'?'T3':b.type==='pagoda'||b.type==='temple'?'T2':'T1'}return {buildings,walls,gates,fields,torii}}
