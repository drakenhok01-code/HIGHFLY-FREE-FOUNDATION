export const N3_FLOORS=[1.175,7.5,13.25];
export const N3_STAIRS=[{id:'entrada',x:0,w:5.7,z0:21,z1:17,y0:0,y1:N3_FLOORS[0],from:-1,to:0},{id:'escalera-oeste',x:-16,w:3.5,z0:10,z1:-12,y0:N3_FLOORS[0],y1:N3_FLOORS[1],from:0,to:1},{id:'escalera-este',x:8.5,w:3.1,z0:-10,z1:12,y0:N3_FLOORS[1],y1:N3_FLOORS[2],from:1,to:2}];
// Non-overlapping rectangles are the single source of truth for both rendered decks and navigation.
export const N3_RECTS=[
[[-11.65,11.65,-16.5,15.0],[-19.65,-11.65,-15.7,11.65],[11.65,19.65,-15.7,11.65],[-2.85,2.85,15.0,17.2]],
[[-11.65,11.65,-16.5,1],[-11.65,11.65,10,15.0],[-11.65,-4.6,1,10],[4.6,11.65,1,10],[11.65,19.65,-15.7,11.65],[-19.65,-11.65,-15.7,-12],[-19.65,-18,-12,10],[-14,-11.65,-12,10],[-19.65,-11.65,10,11.65]],
[[-11.55,6.7,-16.5,15.0],[10.3,11.55,-16.5,15.0],[6.7,10.3,-16.5,-10],[6.7,10.3,12,15.0]]
];
export function n3In(x,z){return Math.abs(x)<20.65&&z>-18.5&&z<21.1}
export function n3Foot(x,z,f){return !!N3_RECTS[f]?.some(([a,b,c,d])=>x>=a&&x<=b&&z>=c&&z<=d)}
export function n3Hole(x,z,f){return f===1&&(x>-18&&x<-14&&z>-12&&z<10||x>-4.6&&x<4.6&&z>1&&z<10)||f===2&&x>6.7&&x<10.3&&z>-10&&z<12}
export function n3Stair(x,z,s){let t=(z-s.z0)/(s.z1-s.z0);if(Math.abs(x-s.x)>s.w/2-.23||t<-.00001||t>1.00001)return null;let n=Math.ceil((s.y1-s.y0)/.18);return s.y0+Math.min(n,Math.max(0,Math.ceil(t*n-1e-7)))*(s.y1-s.y0)/n}
export function n3Support(x,z,y,f,active=null){const eps=.51;
let candidates=[];for(let s of N3_STAIRS){let h=n3Stair(x,z,s);if(h===null||Math.abs(h-y)>eps)continue;let t=(z-s.z0)/(s.z1-s.z0);if(active!==s.id&&!(f===s.from&&t<.11||f===s.to&&t>.89)&&!(active===null&&Math.abs(y-h)<.19&&f>=s.from&&f<=s.to))continue;let end=t>=.99999,begin=t<=.00001;candidates.push({y:h,f:end?s.to:begin?s.from:f,stair:s.id,active:end||begin?null:s.id,priority:0})}
for(let k=0;k<3;k++){if(k!==f&&active===null)continue;if(n3Foot(x,z,k)&&!n3Hole(x,z,k)&&Math.abs(N3_FLOORS[k]-y)<=eps){let st=N3_STAIRS.find(s=>s.id===active);if(st&&Math.abs(y-N3_FLOORS[k])>.21)continue;candidates.push({y:N3_FLOORS[k],f:k,stair:null,active:null,priority:1})}}
if(Math.abs(x)<2.65&&z>=20.8&&z<=21.6&&Math.abs(y)<eps)candidates.push({y:0,f:-1,stair:null,active:null,priority:1});
candidates.sort((a,b)=>a.priority-b.priority||Math.abs(a.y-y)-Math.abs(b.y-y));return candidates[0]||null}
