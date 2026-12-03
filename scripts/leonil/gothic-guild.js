// LEONIL Gothic Hall. Original native procedural design inspired by structural
// principles inspected in Kiln Cathedral Square; no external GLB or copied cathedral mesh.
import * as T from 'three';
import {makeProp} from './r25/n3-prop-library.js';
import {standardize} from './r25/n3-size-r15.js';
import {chamberFire} from './r25/n3-fire-brand.js';
import {fixture} from './r25/n3-metric-fixtures-r17.js';
export function create(){
 const root=new T.Group(),scene=new T.Group(),shell=new T.Group(),props=new T.Group(),roof=new T.Group();
 shell.name='Structure';props.name='Props';roof.name='Roof';root.add(shell,props,roof);scene.add(root);
 const M={};for(const [k,c] of Object.entries({stone:0xb7a9a0,cream:0xe1d7c4,dark:0x776e69,roof:0x394669,oak:0x91613d,wood:0x543628,gold:0xd6ad55,purple:0x503680,iron:0x444951,red:0x8d3f45,blue:0x406da3,green:0x4b806b,glass:0x65afc7}))M[k]=new T.MeshStandardMaterial({color:c,roughness:k==='glass'?.20:.75,metalness:k==='gold'?.65:k==='iron'?.5:0,transparent:k==='glass',opacity:k==='glass'?.38:1,side:k==='glass'?T.DoubleSide:T.FrontSide});
 M.glass.userData.hfKind='glass';const zones=[],solids=[],doors=[],lamps=[],PI=Math.PI;
 function mesh(geo,k,x,y,z,p=shell,ry=0){const o=new T.Mesh(geo,M[k]);o.position.set(x,y,z);o.rotation.y=ry;p.add(o);return o}
 function box(k,x,y,z,w,h,d,p=shell,ry=0){return mesh(new T.BoxGeometry(w,h,d),k,x,y+h/2,z,p,ry)}
 function col(x,z,y,h,r=.34){box('dark',x,y,z,r*3,.26,r*3);mesh(new T.CylinderGeometry(r,r*1.12,h-.65,12),'cream',x,y+h/2,z);for(const a of [-1,1])for(const b of [-1,1])mesh(new T.CylinderGeometry(r*.28,r*.30,h-.55,8),'stone',x+a*r*.73,y+h/2,z+b*r*.73);box('gold',x,y+h-.38,z,r*2.6,.11,r*2.6);box('cream',x,y+h-.27,z,r*3,.27,r*3)}
 function beam(k,a,b,r,p=shell){const A=new T.Vector3(...a),B=new T.Vector3(...b),D=B.clone().sub(A);const o=mesh(new T.CylinderGeometry(r,r,D.length(),8),k,...A.clone().addScaledVector(D,.5).toArray(),p);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),D.normalize());return o}
 // Two-centred pointed arch; voussoirs follow the actual curve. Wall openings use a matching polygon.
 function archPts(w,h,n=20){const r=w/2,base=h-r*1.38,pts=[];for(let i=0;i<=n;i++){const t=i/n,x=-r+w*t;pts.push([x,base+(h-base)*Math.pow(Math.max(0,1-Math.abs(x)/r),.64)])}return pts}
 function outline(w,h){return [[-w/2,0],[w/2,0],...archPts(w,h).reverse(),[-w/2,0]]}
 function shape(poly){const s=new T.Shape();poly.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();return s}
 function arch(x,y,z,w,h,ry=0,k='cream',th=.18,p=shell){let Q=archPts(w,h,20),to=(u,v)=>[x+u*Math.cos(ry),y+v,z-u*Math.sin(ry)];for(const u of [-w/2,w/2])beam(k,to(u,0),to(u,Q[0][1]),th,p);for(let i=1;i<Q.length;i++){const a=Q[i-1],b=Q[i];beam(i===10||i===11?'gold':k,to(...a),to(...b),th,p)}}
 function wall(x,z,w,h,ry,opens){let a=shape([[-w/2,0],[w/2,0],[w/2,h],[-w/2,h]]);for(const op of opens){const q=new T.Path();outline(op.w,op.h).reverse().forEach(([u,v],i)=>i?q.lineTo(u+op.x,v+op.y):q.moveTo(u+op.x,v+op.y));q.closePath();a.holes.push(q)}const geo=new T.ExtrudeGeometry(a,{depth:.44,bevelEnabled:false,curveSegments:4});geo.translate(0,0,-.22);mesh(geo,'stone',x,0,z,shell,ry);
  for(const op of opens){const xx=x+Math.cos(ry)*op.x,zz=z-Math.sin(ry)*op.x;arch(xx,op.y,zz,op.w,op.h,ry,'cream',.22);if(op.glass){const g=new T.ExtrudeGeometry(shape(outline(op.w-.12,op.h-.12)),{depth:.045,bevelEnabled:false});mesh(g,'glass',xx,op.y,zz,shell,ry);for(const u of [-.28,0,.28]){const a=u*op.w;beam('gold',[xx+a*Math.cos(ry),op.y,zz-a*Math.sin(ry)],[xx+a*Math.cos(ry),op.y+op.h*.77,zz-a*Math.sin(ry)],.045)}for(let j=0;j<3;j++){const o=mesh(new T.TorusGeometry(op.w*.15,.032,6,20),'gold',xx,op.y+op.h*(.35+j*.16),zz,shell,ry)}}}
  for(const yy of [.32,4.12,8.24,h-.35])if(yy<h)box('cream',x,yy,z,w+.18,.16,.68,shell,ry)
 }
 const W=36,D=42,front=-21,H=13.4;
 box('cream',0,-.25,0,W,.25,D);
 // Main nave and three-storey side wings. Large central axis remains open.
 wall(0,front,W,H,0,[{x:0,y:0,w:4.4,h:5.5},{x:-9,y:5.1,w:2.5,h:5.7,glass:true},{x:9,y:5.1,w:2.5,h:5.7,glass:true},{x:-14,y:1.2,w:1.65,h:2.3,glass:true},{x:14,y:1.2,w:1.65,h:2.3,glass:true}]);
 doors.push({id:'main',label:'puerta del gremio',x:0,z:front,w:4.2,h:5.3,y:0,sign:1});
 wall(0,21,W,H,0,[-12,-6,0,6,12].map(x=>({x,y:4.8,w:2.7,h:6.6,glass:true})));
 for(const side of [-1,1]){wall(side*18,0,D,H,PI/2,[-15,-9,-3,3,9,15].flatMap(x=>[0,1,2].map(l=>({x,y:l*4.0+1.05,w:2.15,h:2.48,glass:true}))));
  for(const z of [-15,-9,-3,3,9,15]){col(side*8,z,0,11.6,.43);col(side*17.15,z,0,13.35,.33);box('stone',side*18.7,0,z,1.45,10.9,1.08);box('cream',side*18.7,10.9,z,1.70,.42,1.26);beam('cream',[side*18.7,11.2,z],[side*8,13.4,z],.23)}
  // Arcade arches run down the nave, ribs span the width, barrel/fan vault above.
  for(let z=-15;z<=15;z+=6){arch(side*8,8.2,z+3,6,5.0,PI/2,'cream',.17)}
  // Side floors with alternating stair wells; stairs physically rise 4 m in 23 treads.
  for(let l=1;l<=2;l++){const yy=l*4,stairX=side*15.1,stairW=2.45,z0=l===1?-14:1,z1=l===1?-.2:14.8;
   const xlo=side>0?8.45: -17.8,xhi=side>0?17.8:-8.45,hole0=stairX-stairW/2,hole1=stairX+stairW/2;
   for(const [a,b] of [[xlo,hole0],[hole1,xhi]])if(b>a)box('oak',(a+b)/2,yy-.22,0,b-a,.22,41.4);
   for(const [a,b] of [[-20.7,z0],[z1,20.7]])if(b>a)box('oak',stairX,yy-.22,(a+b)/2,stairW,.22,b-a);
   const n=23,run=(z1-z0)/n;for(let i=0;i<n;i++){const h=(l-1)*4+(i+1)*4/n;box('oak',stairX,h-.18,z0+(i+.5)*run,stairW-.12,.18,run+.008);box('gold',stairX,h-.07,z0+i*run+.025,stairW-.15,.055,.055)}
   for(const xx of [hole0-.1,hole1+.1]){for(let i=0;i<9;i++){const zz=z0+(z1-z0)*i/8;box('wood',xx,yy,zz,.095,.98,.095)}beam('gold',[xx,yy+.98,z0],[xx,yy+.98,z1],.065)}
   const bx=side*8.55;for(let zz=-20;zz<=20;zz+=1.2){box('cream',bx,yy,zz,.21,.96,.21)}box('gold',bx,yy+.94,0,.28,.12,41.2);
   zones.push({name:l===1?'Biblioteca y archivo':'Sala de maestros',x:side*11,y:yy,z:7,level:l})
  }
 }
 for(let z=-18;z<=18;z+=6){const Q=archPts(16.2,7.0,28);for(let i=1;i<Q.length;i++)beam('cream',[Q[i-1][0],11.6+Q[i-1][1],z],[Q[i][0],11.6+Q[i][1],z],.16);for(let i=0;i<16;i++){const a=Q[Math.floor(i*(Q.length-1)/16)],b=Q[Math.floor((i+1)*(Q.length-1)/16)];beam('gold',[a[0],11.6+a[1],z],[b[0],11.6+b[1],z],.045)}}
 // Steep cross-sectional roof, actual overlapping tiles and ornate ridges.
 for(const side of [-1,1]){const Y=u=>18.9-5.5*u+.36*u*u;for(let i=0;i<16;i++){const a=i/16,b=(i+1)/16;const A=[side*a*18.9,Y(a),-22],B=[side*a*18.9,Y(a),22],C=[side*b*18.9,Y(b),22],E=[side*b*18.9,Y(b),-22];let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute([...A,...B,...C,...E],3));geo.setIndex(side>0?[0,1,2,0,2,3]:[0,2,1,0,3,2]);geo.computeVertexNormals();mesh(geo,'roof',0,0,0,roof);
  for(let j=0;j<38;j++)beam((j+i)%7===0?'dark':'roof',[side*a*18.9,Y(a)+.07,-22+(j+.3)*44/38],[side*b*18.9,Y(b)+.07,-22+(j+.3)*44/38],.075,roof)}
  for(const zz of [-22,22])beam('cream',[0,19,zz],[side*18.9,13.8,zz],.22,roof)}
 for(const zz of [-21,21])for(let j=0;j<36;j++){let xx=-18+(j+.5),h=5.5*(1-Math.abs(xx)/18.9);box('stone',xx,H,zz,1.015,h,.44,roof)}
 beam('gold',[0,19,-22],[0,19,22],.14,roof);
 // Twin front towers, stone bands, open-looking lancets, pinnacles and tall spires.
 for(const side of [-1,1]){const x=side*14.1,z=-18.2;for(let l=0;l<4;l++){const yy=13.3+l*2.65,sz=5.45-l*.29;box('stone',x,yy,z,sz,2.65,sz,roof);box('cream',x,yy+2.40,z,sz+.35,.25,sz+.35,roof);for(const a of [-1,1])for(const b of [-1,1])box('cream',x+a*(sz/2-.17),yy,z+b*(sz/2-.17),.28,2.65,.28,roof)}
  mesh(new T.ConeGeometry(3.6,9,8),'roof',x,28.4,z,roof,PI/8);mesh(new T.CylinderGeometry(.06,.09,1.2,8),'gold',x,33.4,z,roof);mesh(new T.SphereGeometry(.18,12,8),'gold',x,34.0,z,roof)}
 // Rose window and tracery, above the real main opening.
 const rose=mesh(new T.CircleGeometry(2.75,48),'glass',0,10.05,-21.26,shell);rose.rotation.y=PI;
 for(const r of [2.86,2.52,1.38,.48])mesh(new T.TorusGeometry(r,.085,8,48),'gold',0,10.05,-21.32);
 for(let i=0;i<12;i++){const a=i*PI/6;beam('cream',[Math.cos(a)*.48,10.05+Math.sin(a)*.48,-21.34],[Math.cos(a)*2.53,10.05+Math.sin(a)*2.53,-21.34],.055)}
 const put=(id,x,y,z,ry=0)=>{try{const o=standardize(makeProp(id),'n3:'+id);o.updateMatrixWorld(true);const b=new T.Box3().setFromObject(o),c=b.getCenter(new T.Vector3()),g=new T.Group();o.position.sub(new T.Vector3(c.x,b.min.y,c.z));g.add(o);g.position.set(x,y,z);g.rotation.y=ry;props.add(g);return g}catch(e){console.warn('LEONIL furniture',id,String(e));return null}};
 for(const side of [-1,1])for(const zz of [-10,-3,4]){put('r18-rug-1',side*4.8,.025,zz);put('r16-guild-table-1',side*4.8,.04,zz);for(const u of [-.65,.65])for(const a of [-1,1])put('r4-chair-noble',side*4.8+u,.025,zz+a*.98,a===1?PI:0)}
 put('r16-guild-table-0',0,.04,15.8);for(const a of [-1,1])put('r4-desk-master',a*5,.04,17.5,PI);
 for(const side of [-1,1])for(const l of [0,1,2]){const yy=l*4;for(const zz of [-16,16])put('r17-library-2',side*16.7,yy+.025,zz,side*PI/2);put('r4-desk-master',side*11,yy+.025,12,PI);put('r4-chair-noble',side*11,yy+.025,13.2,PI);
  for(const zz of [-14,0,14]){fixture(props,'r17-lantern-wall',side*9,yy+2.75,zz);let l=new T.PointLight(0xffc287,18,8,2);l.position.set(side*9,yy+2.75,zz);scene.add(l)}
 }
 for(const side of [-1,1]){box('dark',side*12,0,-17.4,3.1,.26,2.1);box('stone',side*12-1.4,.26,-18.2,.55,2.35,1.1);box('stone',side*12+1.4,.26,-18.2,.55,2.35,1.1);box('cream',side*12,2.45,-18.2,3.4,.35,1.45);box('stone',side*12,2.8,-18.4,1.35,4,1.0);chamberFire(props,side*12,.28,-17.5,.95);let l=new T.PointLight(0xff8b38,30,7,2);l.position.set(side*12,1.0,-17.1);scene.add(l)}
 // Original procedural Fenix-inspired crest is provisional; do not represent it as the user's exact logo.
 for(const side of [-1,1]){box('purple',side*5,6.0,-21.50,1.9,4.2,.045,props);box('gold',side*5,10.22,-21.5,2.12,.09,.10,props);for(let i=0;i<6;i++)for(const s of [-1,1])beam('gold',[side*5,7.5,-21.57],[side*5+s*(.24+i*.095),8.4+i*.13,-21.57],.035,props)}
 zones.push({name:'Recepción',x:0,y:0,z:15.0,level:0},{name:'Salón de aventureros',x:0,y:0,z:-3,level:0});
 return {root,scene,doors,zones,solid:solids,model:{id:'guild-b',W:36,D:42,H:34,n:3,title:'Gremio Supremo Gótico'},guildDimensions:{floors:3,source:'LEONIL native gothic adaptation'}};
}
