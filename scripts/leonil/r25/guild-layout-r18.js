import * as T from 'three';
import {makeProp,catalog} from './n3-prop-library.js';
import {standardize} from './n3-size-r15.js';
import {guildRug} from './guild-rugs-r18.js';
export const upperRects=[[-12,12,4.49,14.02],[-9.15,12,-.60,4.49],[-12,-11.45,-.60,4.49],[-12,-7.2,-7.65,-.60],[7.2,12,-7.65,-.60]];
export function onUpper(x,z){return upperRects.some(([a,b,c,d])=>x>=a-.015&&x<=b+.015&&z>=c-.015&&z<=d+.015)}
export function furnishGuild({lower,upper,decor,register,solid,zone,crest,banner}){let measurements=[],tables=[];
function add(parent,id,x,y,z,ry=0,label,obstacle=true,anchor='floor'){let m;try{m=id.startsWith('r18-rug-')?guildRug(Number(id.split('-').pop())):standardize(makeProp(id),'n3:'+id)}catch(err){console.warn('Guild asset',id,err);return null}let b=new T.Box3().setFromObject(m);if(b.isEmpty())return null;let c=b.getCenter(new T.Vector3()),wrap=new T.Group();m.position.sub(new T.Vector3(c.x,b.min.y,c.z));wrap.add(m);wrap.position.set(x,y,z);wrap.rotation.y=ry;parent.add(wrap);register(wrap,label||catalog.find(a=>a.id===id)?.name||id,'prop');wrap.userData.n3MetricFixed=true;wrap.userData.assetCatalogPath='n3:'+id;wrap.userData.hfExpectedHeight=b.max.y-b.min.y;wrap.userData.anchor=anchor;wrap.userData.basePosition=wrap.position.toArray();wrap.updateWorldMatrix(true,true);let q=new T.Box3().setFromObject(wrap),s=q.getSize(new T.Vector3());measurements.push({id,name:wrap.name,x,y,z,ry,size:s.toArray(),parent:parent.name,anchor});if(obstacle)solid(x,z,s.x,s.z,y,s.y);return {wrap,box:q,top:q.max.y}}
function rug(p,i,x,y,z){return add(p,'r18-rug-'+i,x,y+.044,z,0,'Alfombra Fénix',false)}
function table(p,i,x,y,z){let t=add(p,'r16-guild-table-'+i,x,y+.035,z,0,'Mesa de gremio');if(t)tables.push(t);return t}
function chair(p,x,y,z,ry){return add(p,'r4-chair-noble',x,y+.035,z,ry,'Silla noble')}
function library(p,i,x,y,z,ry){return add(p,'r17-library-'+i,x,y+.035,z,ry,'Biblioteca modular')}
function top(p,t,id,x,z,ry=0){if(t)add(p,id,x,t.top+.004,z,ry,undefined,false,'table')}
function desk(p,x,y,z,ry=0){return add(p,'r4-desk-master',x,y+.035,z,ry,'Escritorio de escriba')}
function light(p,x,y,z){return add(p,'r17-lantern-wall',x,y,z,0,'Farol mural',false,'wall')}
const PI=Math.PI;
rug(lower,0,0,0,-2.30);
add(lower,'r19-floor-emblem-1',0,.045,5.68,0,'Emblema Fénix de suelo',false,'floor');
// Public hall: mirrored four tables, free central axis.
for(let x of [-4.6,4.6])for(let z of [-6.3,-.3]){rug(lower,1,x,0,z);let t=table(lower,1,x,0,z);for(let a of [-.70,.70]){chair(lower,x+a,0,z-.96,0);chair(lower,x+a,0,z+.96,PI)}top(lower,t,'r4-book-open',x-.55,z);top(lower,t,'r4-cup-wood',x+.53,z+.10);top(lower,t,'r4-lantern-table',x,z-.18)}
// Reception: wide counter/table and two attendants' chairs, rear emblem.
let t=table(lower,0,0,0,8.9);for(let x of [-1.45,1.45])chair(lower,x,0,10.04,PI);top(lower,t,'r4-book-open',-1.30,8.9);top(lower,t,'r4-scroll-rolled',.2,8.9);top(lower,t,'r4-book-stack',1.25,8.9);top(lower,t,'r17-lantern-table',2.0,8.9);
crest(lower,0,2.40,13.96,1.35,PI,true);for(let x of [-3,3])banner(lower,x,2.55,13.92,1.15,1.9,PI);
for(let x of [-3.8,3.8])light(lower,x,2.05,9.65);
// West archive: L opens toward interior (+X and -Z).
library(lower,2,-10.0,0,13.50,PI);library(lower,2,-11.89,0,11.55,PI/2);library(lower,1,-11.89,0,8.95,PI/2);let d=desk(lower,-9.6,0,8.15,PI);chair(lower,-9.6,0,9.05,PI);add(lower,'r4-chest-large',-8.2,.035,12.9,PI);light(lower,-11.65,2.5,7.2);
// West front: trophy display, recruitment bench.
for(let x of [-10.75,-8.9])add(lower,'r4-display-relic',x,.035,-9.4,0,'Vitrina de trofeos');add(lower,'r4-bench-carved',-10.15,.035,-6.7,0,'Banco de espera');
// East: quest notice and tactical office; hearth area kept clear.
let q=table(lower,3,9.75,0,5.95);top(lower,q,'r4-map-open',9.75,5.95);top(lower,q,'r17-lantern-table',10.55,5.95);for(let x of [9.0,10.5])chair(lower,x,0,6.93,PI);library(lower,2,9.65,0,13.5,PI);library(lower,1,11.87,0,11.4,-PI/2);add(lower,'r4-chest-gold',10.6,.035,8.85,0);add(lower,'r4-bench-carved',9.65,.035,-8.65,0,'Banco de espera');
let rest=table(lower,4,9.65,0,-.2);chair(lower,9.65,0,-1.0,0);chair(lower,9.65,0,.65,PI);top(lower,rest,'r4-cup-wood',9.65,-.2);
// First floor: three rear rooms and new front galleries.
rug(upper,3,-8.2,3.6,10.55);rug(upper,2,0,3.6,10.6);rug(upper,3,8.2,3.6,10.55);
library(upper,2,-9.9,3.6,13.50,PI);library(upper,2,-11.88,3.6,11.75,PI/2);library(upper,1,-11.88,3.6,9.35,PI/2);desk(upper,-8.5,3.6,10.55,PI);chair(upper,-8.5,3.6,11.55,PI);add(upper,'r4-chest-gold',-5.2,3.635,13.0,PI);
let council=table(upper,6,0,3.6,10.55);for(let x of [-1.4,-.47,.47,1.4]){chair(upper,x,3.6,9.60,0);chair(upper,x,3.6,11.50,PI)}top(upper,council,'r4-map-open',0,10.55);top(upper,council,'r17-lantern-table',-1.4,10.55);top(upper,council,'r17-lantern-table',1.4,10.55);banner(upper,0,5.8,13.90,1.45,2.0,PI);
desk(upper,8.25,3.6,11.2,PI);add(upper,'r4-chair-throne',8.25,3.635,12.20,PI,'Sillón del maestro');for(let x of [7.45,9.05])chair(upper,x,3.6,10.15,0);library(upper,1,11.88,3.6,10.5,-PI/2);add(upper,'r4-display-relic',5.0,3.635,12.95,PI);banner(upper,8.25,5.8,13.90,1.4,2.0,PI);
// Extended upper gallery: matching reading lounges, no furniture across stair opening.
for(let x of [-9.6,9.6]){rug(upper,4,x,3.6,-4.15);let t=table(upper,4,x,3.6,-5.45);chair(upper,x,3.6,-6.35,0);top(upper,t,'r4-book-open',x,-5.45);library(upper,1,x,3.6,-7.19,0);light(upper,x,5.8,-7.15)}
for(let x of [-4.6,4.6]){rug(upper,5,x,3.6,2.1);let t=table(upper,1,x,3.6,2.1);for(let a of [-.70,.70]){chair(upper,x+a,3.6,1.14,0);chair(upper,x+a,3.6,3.06,PI)}top(upper,t,'r4-book-open',x-.5,2.1);top(upper,t,'r17-lantern-table',x+.5,2.1)}
return measurements}
