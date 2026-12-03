import * as T from 'three';
import {polish} from './n3-supreme-r6.js';
const cache=new WeakMap();
export function wallBox(root,x,y,z,w,h,d,ry=0){if(![x,y,z,w,h,d,ry].every(Number.isFinite)||Math.min(w,h,d)<=0)return;let m=new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),ry),new T.Vector3(w,h,d));(root.userData.hfWallBoxes??=[]).push(new T.Box3(new T.Vector3(-.5,-.5,-.5),new T.Vector3(.5,.5,.5)).applyMatrix4(m));cache.delete(root)}
export function pew(){let g=new T.Group(),wood=new T.MeshStandardMaterial({color:0x66432e,roughness:.54}),oak=new T.MeshStandardMaterial({color:0xa16d42,roughness:.48}),trim=new T.MeshStandardMaterial({color:0x855832,roughness:.52});function part(w,h,d,x,y,z,mat,r=.018){r=Math.min(r,w*.18,h*.18,d*.18);let a=w/2-r,b=h/2-r,s=new T.Shape();s.moveTo(-a,-b);s.lineTo(a,-b);s.lineTo(a,b);s.lineTo(-a,b);s.closePath();let geo=new T.ExtrudeGeometry(s,{depth:d-2*r,bevelEnabled:true,bevelSize:r,bevelThickness:r,bevelSegments:2,steps:1});geo.translate(0,0,-(d-2*r)/2);let o=new T.Mesh(geo,mat);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o)}
part(3.6,.13,.65,0,.46,0,oak);part(3.50,.57,.105,0,.85,-.255,wood);part(3.62,.07,.16,0,1.16,-.255,oak);for(let x of [-1.66,0,1.66]){part(.15,.46,.59,x,.23,0,wood);part(.23,.075,.66,x,.055,0,trim)}for(let x of [-1.70,1.70]){part(.16,.60,.12,x,.86,-.25,wood);part(.16,.07,.54,x,.75,-.03,oak);part(.12,.27,.12,x,.61,.20,trim)}for(let x of [-1.22,-.41,.41,1.22]){part(.018,.42,.025,x,.85,-.188,trim)}g.name='Banco de iglesia · madera tallada sin adornos';g.userData={originalGeometry:true,highflyAsset:'N3:r12-pew-clean'};return polish(g)}
export function cleanTable(w,d,h){let g=new T.Group();let wood=new T.MeshStandardMaterial({color:0x65432e,roughness:.52}),top=new T.MeshStandardMaterial({color:0xa77346,roughness:.48});function part(w,h,d,x,y,z,mat){let rr=Math.min(.025,w*.16,h*.16,d*.16),a=w/2-rr,b=h/2-rr,s=new T.Shape();s.moveTo(-a,-b);s.lineTo(a,-b);s.lineTo(a,b);s.lineTo(-a,b);s.closePath();let geo=new T.ExtrudeGeometry(s,{depth:d-2*rr,bevelEnabled:true,bevelSize:rr,bevelThickness:rr,bevelSegments:2,steps:1});geo.translate(0,0,-(d-2*rr)/2);let o=new T.Mesh(geo,mat);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o)}part(w,.15,d,0,h-.075,0,top);part(w-.10,.11,d-.10,0,h-.18,0,wood);for(let x of [-w/2+.14,w/2-.14])for(let z of [-d/2+.13,d/2-.13]){let p=new T.LatheGeometry([[.078,0],[.10,.035],[.075,.10],[.05,.17],[.063,h-.30],[.092,h-.20],[.075,h-.14]].map(x=>new T.Vector2(...x)),16),o=new T.Mesh(p,wood);o.position.set(x,0,z);o.castShadow=o.receiveShadow=true;g.add(o)}return polish(g)}
function shown(o){for(let p=o;p;p=p.parent)if(!p.visible)return false;return true}
function isEditable(o,root){for(let p=o;p&&p!==root;p=p.parent)if(p.userData.editId&&!['structure','porch','architecture'].includes(p.userData.kind)&&!String(p.userData.editId).startsWith('struct:'))return true;return false}
function finite(b){return !b.isEmpty()&&[...b.min.toArray(),...b.max.toArray()].every(Number.isFinite)}
export function structuralBoxes(root){if(cache.has(root))return cache.get(root);root.updateWorldMatrix(true,true);let out=(root.userData.hfWallBoxes||[]).map(b=>({b:b.clone().applyMatrix4(root.matrixWorld),o:root,explicit:true,kind:'wall'})),mat=new T.Matrix4(),iMat=new T.Matrix4();root.traverse(o=>{if(!o.isMesh||!o.geometry||isEditable(o,root))return;for(let q=o;q&&q!==root;q=q.parent)if(q.userData.fxFire||q.userData.doorID)return;let geo=o.geometry;if(!geo.boundingBox)geo.computeBoundingBox();if(!geo.boundingBox)return;for(let i=0,n=o.isInstancedMesh?o.count:1;i<n;i++){mat.copy(o.matrixWorld);if(o.isInstancedMesh){o.getMatrixAt(i,iMat);mat.multiply(iMat)}let b=geo.boundingBox.clone().applyMatrix4(mat);if(!finite(b))continue;let s=b.getSize(new T.Vector3());let floor=s.y>.025&&s.y<=.48&&s.x>.18&&s.z>.18&&s.y<Math.min(s.x,s.z)*.8;let wall=s.y>.55&&Math.min(s.x,s.z)>.018&&Math.max(s.x,s.z)>.30&&Math.min(s.x,s.z)<1.25;let pillar=s.y>1.3&&s.x>.15&&s.z>.15&&s.x<1.6&&s.z<1.6;if(floor||wall||pillar)out.push({b,o,kind:floor?'floor':'wall'})}});cache.set(root,out);return out}
function volume(a,b){let x=Math.min(a.max.x,b.max.x)-Math.max(a.min.x,b.min.x),y=Math.min(a.max.y,b.max.y)-Math.max(a.min.y,b.min.y),z=Math.min(a.max.z,b.max.z)-Math.max(a.min.z,b.min.z);return x>.035&&y>.035&&z>.035?x*y*z:0}
export function penetration(root,obj){let b=new T.Box3().setFromObject(obj);if(!finite(b))return Infinity;let v=0;for(let a of structuralBoxes(root))if(!supportContact(b,a))v+=volume(b,a.b);return v}
export function profile(id){if(/church|monastery|cemetery/.test(id))return 'sacro';if(/guild|town-hall|great-hall|bank|scribe/.test(id))return 'institucional';if(/forge|foundry|armory|carpenter|tailor|leather|alchemy|enchant|jewelry|bakery|mine/.test(id))return 'oficio';if(/tavern|inn|shop|market/.test(id))return 'comercial';if(/lighthouse|port|dock|ship|boat/.test(id))return 'maritimo';if(/guard|barracks|fort|gate|wall|watchtower|drill|arena|archery|military/.test(id))return 'militar';if(/farm|field|orchard|pasture|stable|shepherd|windmill|hunter|camp|woods|rocky/.test(id))return 'rural';if(/warehouse|storehouse/.test(id))return 'almacen';return 'residencial-publico'}

// Continuous AABB translation: strict interior intersection, with small contact tolerance.
export function sweptBox(a,delta,b,eps=.008){
 let enter=0,exit=1;for(let k of ['x','y','z']){let low=b.min[k]-a.max[k]+eps,high=b.max[k]-a.min[k]-eps,v=delta[k];if(low>=high)return false;if(Math.abs(v)<1e-10){if(low>=0||high<=0)return false;continue}let t0=low/v,t1=high/v;if(t0>t1)[t0,t1]=[t1,t0];enter=Math.max(enter,t0);exit=Math.min(exit,t1);if(enter>=exit)return false}return exit>0&&enter<1
}
export function overlapVolume(a,b,eps=.008){let v=1;for(let k of ['x','y','z']){let q=Math.min(a.max[k],b.max[k])-Math.max(a.min[k],b.min[k]);if(q<=eps)return 0;v*=q}return v}
// Contact with floor finishes is not a horizontal obstruction. True floor penetration still blocks downward motion.
export function supportContact(a,entry){return entry.kind==='floor'&&a.min.y>=entry.b.max.y-.105&&a.max.y>entry.b.max.y+.025}
export function collisionEntry(a,delta,entry){
 let b=entry.b,end=a.clone().translate(delta);
 if(entry.kind==='floor'&&supportContact(a,entry)&&delta.y>=-1e-6)return false;
 if(entry.kind==='floor'&&Math.abs(delta.y)<1e-6&&supportContact(end,entry))return false;
 if(!sweptBox(a,delta,b))return false;
 let initial=overlapVolume(a,b);if(initial>0){
  if(entry.kind==='floor'){if(delta.y>=0&&overlapVolume(end,b)<=initial+1e-8)return false;return true}
  // A pre-existing overlap may slide along the face or retreat to its original side, never cross to the opposite side.
  let sx=b.max.x-b.min.x,sz=b.max.z-b.min.z,k=sx<sz?'x':'z';
  let ac=(a.min[k]+a.max[k])/2,bc=(b.min[k]+b.max[k])/2,side=ac>=bc?1:-1;
  if(Math.abs(delta[k])<1e-8)return false;
  if(delta[k]*side>=0)return false;
 }
 return true
}
export function structuralSweep(root,a,delta){if(!finite(a)||!delta.toArray().every(Number.isFinite))return true;for(let entry of structuralBoxes(root)){if(collisionEntry(a,delta,entry))return true}return false}
