// HIGHFLY ONE WORLD - original native Unsung engine, original procedural art.
// Monument inspirations: Monolith Wilds MIT, Leonxlnx, 02dbcd3e790c21861dfecb47f4d9e23cccee35ec.
// No donor meshes, terrain, renderers, shaders, or imported Three instance.
const q=new URLSearchParams(location.search),qa=q.has('hfqa'),sleep=ms=>new Promise(r=>setTimeout(r,ms)),TAU=Math.PI*2;
const M={stone:0,marble:1,gold:2,roof:3,paving:4,frieze:5,glass:6,dark:7};
const SPEC=[
 ['temple','Templo Descendente',0,0,34],
 ['loom','Telar de las Horas',-190,-220,35],
 ['wardens','Guardianes Arrodillados',180,-220,31],
 ['observatory','Observatorio Sumergido',350,-65,27],
 ['stair','Escalera a la Nada',-360,0,24],
 ['choir','Coro de Monolitos',-180,210,31],
 ['needles','Ciudad de las Agujas',170,210,35],
 ['span','Puente Vertebral',0,-220,34],
 ['orrery','Planetario de Piedra',350,210,30],
 ['cloister','Claustro Hexagonal',-360,240,29],
 ['isles','Islas Errantes',0,410,32]
];
function chooseRegion(g){
 const H=(x,z)=>g.terrain.heightAt(x,z),native=[];
 for(const mesh of g.arch.group.children){const b=mesh.geometry?.boundingBox;if(b)native.push(b)}
 const forest=window.__forest,trees=forest?.trees??[],grid=new Map(),cell=64;
 for(const t of trees){const key=Math.floor(t.x/cell)+','+Math.floor(t.z/cell);if(!grid.has(key))grid.set(key,[]);grid.get(key).push(t)}
 function treeCount(x,z,r){let n=0;for(let a=Math.floor((x-r)/cell);a<=Math.floor((x+r)/cell);a++)for(let b=Math.floor((z-r)/cell);b<=Math.floor((z+r)/cell);b++)for(const t of grid.get(a+','+b)??[])if(Math.hypot(t.x-x,t.z-z)<r+3)n++;return n}
 function evalSite(x,z,r){
  if(Math.max(Math.abs(x),Math.abs(z))<1200||Math.hypot(x-2750,z-1480)<550)return null;
  if(native.some(b=>x+r+8>b.min.x&&x-r-8<b.max.x&&z+r+8>b.min.z&&z-r-8<b.max.z))return null;
  let low=Infinity,high=-Infinity;
  for(let a=-r;a<=r;a+=r/4)for(let b=-r;b<=r;b+=r/4){if(Math.hypot(a,b)>r*1.2)continue;const h=H(x+a,z+b);low=Math.min(low,h);high=Math.max(high,h)}
  if(low<1.4||high-low>4.6||high>180)return null;
  const entry=H(x,z+r+9);if(entry<1.3||Math.abs(entry-high)>4.2)return null;
  const trees=treeCount(x,z,r*.78);return {x,z,y:high+.18,low,high,entry,trees,score:(high-low)*2+trees*8};
 }
 let best=null;
 // Search the real heightfield, not a hand-guessed coordinate. Expand through
 // the east and west banks of the original valley, preserving all core sites.
 for(const cx of [1800,2250,2700,3150,3600,4050,4500,4950])for(const cz of [-1100,-750,700,1050,-1500,1500]){
  const sites=[];let score=0;
  for(const [id,label,dx,dz,r] of SPEC){let p=null;
   for(const ox of [0,-30,30,-60,60])for(const oz of [0,-30,30,-60,60]){
    const a=evalSite(cx+dx+ox,cz+dz+oz,r);if(!a||sites.some(s=>Math.hypot(s.x-a.x,s.z-a.z)<s.r+r+28))continue;
    a.score+=Math.hypot(ox,oz)*.04;if(!p||a.score<p.score)p=a;
   }if(!p)break;sites.push({...p,id,label,r});score+=p.score;
  }
  if(sites.length===SPEC.length){score+=Math.hypot(cx+519,cz+70)*.005;if(!best||score<best.score)best={cx,cz,sites,score}}
 }
 if(!best)throw Error('No complete dry Monolith parcel; original world left untouched');
 return {...best,bounds:{minX:Math.min(...best.sites.map(s=>s.x-s.r-24)),maxX:Math.max(...best.sites.map(s=>s.x+s.r+24)),minZ:Math.min(...best.sites.map(s=>s.z-s.r-24)),maxZ:Math.max(...best.sites.map(s=>s.z+s.r+24))}};
}
// Small original mesh builder: world-space positions, exact native aMat attribute.
// The same geometry drives collision; no phantom floor or second physics engine.
function kit(g){
 const sample=g.arch.group.children.find(m=>m.isMesh&&m.geometry?.attributes?.aMat);
 if(!sample)throw Error('Native Unsung architecture mesh unavailable');
 const Geo=sample.geometry.constructor,Attr=sample.geometry.attributes.position.constructor,Mesh=sample.constructor,Group=g.arch.group.constructor;
 class B{
  constructor(){this.p=[];this.n=[];this.m=[];this.i=[]}
  quad(a,b,c,d,mat){const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n)||1,o=this.p.length/3;for(const p of [a,b,c,d]){this.p.push(...p);this.n.push(...n.map(x=>x/l));this.m.push(mat)}this.i.push(o,o+1,o+2,o,o+2,o+3)}
  box(x,y,z,w,h,d,mat){const a=x-w/2,b=x+w/2,c=z-d/2,e=z+d/2,t=y+h;
   this.quad([b,y,e],[b,y,c],[b,t,c],[b,t,e],mat);this.quad([a,y,c],[a,y,e],[a,t,e],[a,t,c],mat);
   this.quad([a,t,e],[b,t,e],[b,t,c],[a,t,c],mat);this.quad([a,y,c],[b,y,c],[b,y,e],[a,y,e],mat);
   this.quad([a,y,e],[b,y,e],[b,t,e],[a,t,e],mat);this.quad([b,y,c],[a,y,c],[a,t,c],[b,t,c],mat)}
  beam(a,b,w,d,mat){const u=a.map((x,i)=>b[i]-x),L=Math.hypot(...u);if(L<.01)return;const ax=u.map(x=>x/L);let e=[-ax[2],0,ax[0]],el=Math.hypot(...e);if(el<.001){e=[1,0,0];el=1}e=e.map(x=>x/el*w/2);const f=[ax[1]*e[2]-ax[2]*e[1],ax[2]*e[0]-ax[0]*e[2],ax[0]*e[1]-ax[1]*e[0]],fl=Math.hypot(...f);const v=f.map(x=>x/fl*d/2);const corners=p=>[[1,1],[-1,1],[-1,-1],[1,-1]].map(([s,t])=>p.map((x,i)=>x+s*e[i]+t*v[i]));const A=corners(a),B=corners(b);for(let i=0;i<4;i++)this.quad(A[i],A[(i+1)%4],B[(i+1)%4],B[i],mat);this.quad(...A.slice().reverse(),mat);this.quad(...B,mat)}
  ring(x,y,z,r,thick,depth,mat,axis='y',n=48){const p=(a,R)=>axis==='y'?[x+Math.cos(a)*R,y,z+Math.sin(a)*R]:axis==='x'?[x,y+Math.cos(a)*R,z+Math.sin(a)*R]:[x+Math.cos(a)*R,y+Math.sin(a)*R,z];for(let i=0;i<n;i++){const a=i*TAU/n,b=(i+1)*TAU/n;this.beam(p(a,r),p(b,r),thick,depth,mat)}}
  column(x,y,z,r,h,mat=M.stone){this.box(x,y,z,r*2.8,.32,r*2.8,M.marble);this.box(x,y+.32,z,r*2,h-.64,r*2,mat);this.box(x,y+h-.32,z,r*2.8,.32,r*2.8,M.gold)}
  geo(){const o=new Geo();o.setAttribute('position',new Attr(new Float32Array(this.p),3));o.setAttribute('normal',new Attr(new Float32Array(this.n),3));o.setAttribute('aMat',new Attr(new Float32Array(this.m),1));o.setIndex(this.i);o.computeBoundingBox();o.computeBoundingSphere();return o}
 }
 return {B,Mesh,Group};
}
function createSite(g,K,s){
 const {B,Mesh}=K,b=new B(),decor=new B(),{x,y,z,id,r}=s;
 const box=(X,Y,Z,w,h,d,m=M.stone,collide=true)=>(collide?b:decor).box(x+X,y+Y,z+Z,w,h,d,m);
 const beam=(A,C,w,d,m=M.stone,collide=true)=>(collide?b:decor).beam([x+A[0],y+A[1],z+A[2]],[x+C[0],y+C[1],z+C[2]],w,d,m);
 const ring=(X,Y,Z,R,w,d,m,axis='y',n=48,collide=false)=>(collide?b:decor).ring(x+X,y+Y,z+Z,R,w,d,m,axis,n);
 const col=(X,Y,Z,R,h,m=M.stone)=>b.column(x+X,y+Y,z+Z,R,h,m);
 const plinth=(w,d)=>{box(0,-(y-s.low)-.4,0,w,y-s.low+.4,d,M.stone);box(0,-.18,0,w+.3,.18,d+.3,M.paving)};
 // Entry ramp meets the sampled real terrain, no arbitrary teleport.
 function entry(w,front){
  const len=12,N=40,base=g.terrain.heightAt(x,z+front+len),dy=y-base;
  for(let i=0;i<N;i++){const a=i/N,c=(i+1)/N,zz=front+len*(a+c)/2,yy=-dy*a;box(0,yy-.32,zz,w,.32,len/N+.015,M.paving)}
 }
 const walls=(w,h,d,level,door=3)=>{for(const sign of [-1,1]){box(sign*(w/2-.45),level,0,.9,h,d,M.dark);box(sign*(w/4+door/4),level,d/2-.45,(w-door)/2,h,.9,M.stone);box(sign*(w/4+door/4),level,-d/2+.45,(w-door)/2,h,.9,M.stone)}box(0,level+h-1.1,d/2-.45,door,1.1,.9,M.marble)};
 function cornice(w,h,d){for(const sign of [-1,1]){box(0,h,sign*d/2,w+.9,.4,.65,M.gold,false);box(sign*w/2,h,0,.65,.4,d+.9,M.gold,false)}}
 function floorHole(w,d,level,hx,za,zb){const L=hx-1.75,R=hx+1.75;box((-w/2+L)/2,level-.32,0,L+w/2,.32,d,M.paving);box((R+w/2)/2,level-.32,0,w/2-R,.32,d,M.paving);if(za>-d/2)box(hx,level-.32,(-d/2+za)/2,3.5,.32,za+d/2,M.paving);if(zb<d/2)box(hx,level-.32,(zb+d/2)/2,3.5,.32,d/2-zb,M.paving)}
 function flight(X,Y,start,end){const N=30,step=(end-start)/N;for(let i=0;i<N;i++){const zz=start+(i+.5)*step,yy=Y+(i+1)*.2;box(X,yy-.24,zz,3,.24,Math.abs(step)+.012,M.marble);for(const side of [-1,1])if(i%5===0)box(X+side*1.58,yy,zz,.12,.9,.12,M.gold,false)}}
 if(id==='temple'){
  plinth(24,28);entry(5,14);
  // Original inverted silhouette: wider suspended tiers, open galleries and a
  // continuous interior staircase from entry through two higher floors.
  walls(22,5.4,26,0,5);
  for(const X of [-8,8])for(const Z of [-9,0,9])col(X,0,Z,.55,5.7,M.dark);
  floorHole(34,32,6,-5,-10.5,5.15);cornice(34,5.6,32);
  for(const X of [-15,15])for(const Z of [-13,-6,1,8,13])col(X,6,Z,.58,5.7);
  floorHole(44,40,12,5,-10.15,5.5);cornice(44,11.6,40);
  for(const X of [-20,20])for(const Z of [-16,-8,0,8,16])col(X,12,Z,.65,6);
  for(const Z of [-18,18])for(const X of [-14,-7,0,7,14])col(X,12,Z,.65,6);
  box(0,18,0,50,1.1,46,M.dark);cornice(50,19,46);
  box(0,19.1,0,56,1.4,50,M.stone);cornice(56,20.5,50);
  box(0,20.5,0,48,1.1,44,M.marble);ring(0,24,0,8,.55,.55,M.gold,'z');
  for(const X of [-22,22])for(const Z of [-20,20]){box(X,21.5,Z,2.5,5,2.5,M.dark);box(X,26.5,Z,3,.35,3,M.gold,false)}
  flight(-5,0,5,-10);flight(5,6,-10,5);
  // Open entry, readable altar and glyph-inlaid floor; guard rails on balconies.
  for(const side of [-1,1]){box(side*3,0,11.8,.8,4,.8,M.gold,false);box(side*7,12,9,.8,1.5,.8,M.gold,false)}
  box(0,12,12,4,.75,3,M.marble);ring(0,14.4,12,1.9,.18,.18,M.gold,'z');
  for(const [W,D,L] of [[34,32,6],[44,40,12]])for(const side of [-1,1]){box(side*(W/2-.2),L,0,.25,1.05,D,M.dark);box(0,L,side*(D/2-.2),W,1.05,.25,M.dark)}
  s.route=[{x:x,z:z+13,y},{x:x-5,z:z+5,y},{x:x-5,z:z-11.2,y:y+6},{x:x+5,z:z-11.2,y:y+6},{x:x+5,z:z+6.3,y:y+12},{x:x,z:z+8,y:y+12}];s.entry={x,z:z+14,y};s.height=27;
 }else if(id==='loom'){
  plinth(54,16);entry(5,8);ring(0,36,0,28,2.4,3,M.dark,'z',72,true);ring(0,36,0,27.6,.45,.6,M.gold,'z',72);for(let i=-11;i<=11;i++){const X=i*2.1,h=Math.sqrt(28*28-X*X);beam([X,36-h,0],[X,36+h,0],.12,.12,i%3?M.frieze:M.gold,false)}for(const side of [-1,1])col(side*24,0,0,1.8,18,M.dark);s.height=64;
 }else if(id==='wardens'){
  plinth(48,30);entry(5,15);for(let i=0;i<5;i++){const X=(i-2)*9.5,Z=2*Math.sin(i);box(X,0,Z,6,1,8,M.marble);for(const side of [-1,1]){beam([X+side*1.2,1,Z+2],[X+side*1.2,4,Z-1],1.9,2.2);beam([X+side*2,6,Z],[X+side*1.8,2,Z+2],1.3,1.3,M.dark)}beam([X,4,Z-1],[X,12,Z+1],4.6,3.4,M.stone);box(X,12,Z+1,3.4,3.3,3.1,M.dark);box(X,12.7,Z+2.62,2.1,.18,.13,M.gold,false)}s.height=16;
 }else if(id==='observatory'){
  plinth(36,34);entry(5,17);for(let i=0;i<16;i++){const a=i*TAU/16;col(Math.cos(a)*15,0,Math.sin(a)*15,.65,8,M.dark)}ring(0,8,0,15,1.2,1.2,M.marble,'y',48,true);for(let i=0;i<10;i++){const a=i*TAU/10;for(let j=0;j<9;j++){if((i+j)%11===0)continue;const p=t=>[Math.cos(a)*15*Math.cos(t),8+13*Math.sin(t),Math.sin(a)*15*Math.cos(t)];beam(p(j*Math.PI/18),p((j+1)*Math.PI/18),.8,.8,M.stone)}}ring(0,2,0,9,.5,.6,M.gold,'z');beam([-6,3,-3],[5,11,3],1.6,1.6,M.dark);s.height=21;
 }else if(id==='stair'){
  plinth(30,30);entry(5,15);col(0,0,0,2.2,30,M.dark);let prev=null;for(let i=0;i<120;i++){const a=i*TAU/40,P=[Math.cos(a)*9,i*.23+.15,Math.sin(a)*9];box(P[0],P[1]-.24,P[2],3.1,.24,3.1,M.marble);if(prev&&i%3===0)beam([prev[0]*1.18,prev[1]+.85,prev[2]*1.18],[P[0]*1.18,P[1]+.85,P[2]*1.18],.13,.13,M.gold,false);prev=P}box(9,27.5,0,5,.5,5,M.paving);col(7.2,28,0,.55,5);col(10.8,28,0,.55,5);box(9,32.6,0,5,.55,1.2,M.gold);s.height=34;
 }else if(id==='choir'){
  plinth(42,42);entry(5,21);for(let k=0;k<3;k++)for(let i=0;i<12+k*4;i++){const a=i*TAU/(12+k*4),R=8+k*5; if(Math.abs(Math.cos(a))<.18&&Math.sin(a)>.8)continue;const X=Math.cos(a)*R,Z=Math.sin(a)*R,h=5+k*2+2*Math.sin(i*3.7);box(X,0,Z,1.3,h,2.1,M.dark);box(X,h-.6,Z,1.42,.13,2.2,M.gold,false)}for(let i=0;i<8;i++){const a=i*TAU/8;beam([Math.cos(a)*2.3,9,Math.sin(a)*2.3],[0,14,0],.75,.75,M.marble,false)}ring(0,8,0,3,.3,.3,M.gold);s.height=14;
 }else if(id==='needles'){
  plinth(50,44);entry(5,22);for(let i=0;i<9;i++){const X=(i%3-1)*15,Z=(Math.floor(i/3)-1)*13,h=12+(i*17%21);for(const dx of [-2,2])for(const dz of [-2,2])col(X+dx,0,Z+dz,.35,h,M.dark);for(let j=4;j<h;j+=5)box(X,j,Z,5.8,.35,5.8,M.marble);box(X,h,Z,6,.65,6,M.gold);beam([X,h+.6,Z],[X,h+5,Z],.8,.8,M.dark)}for(let i=0;i<2;i++)box(-7.5+i*15,9,0,10,.4,2.8,M.paving);s.height=37;
 }else if(id==='span'){
  plinth(58,18);entry(5,9);box(0,3,0,57,.6,5,M.paving);for(let i=-5;i<=5;i++){const X=i*5;col(X,0,0,.7,3,M.dark);beam([X,3,-3],[X,7,-5],.7,.7,M.marble);beam([X,7,-5],[X,10,0],.7,.7,M.marble);beam([X,10,0],[X,7,5],.7,.7,M.marble);beam([X,7,5],[X,3,3],.7,.7,M.marble);box(X,9.8,0,3,1.2,1.3,M.dark)}s.height=11;
 }else if(id==='orrery'){
  plinth(48,48);entry(5,24);col(0,0,0,2,9,M.dark);ring(0,18,0,18,1.2,1.6,M.marble,'z',64,true);ring(0,18,0,14,.8,1,M.gold,'x',56);ring(0,18,0,10,.65,1,M.dark,'y',48);box(0,15,0,5,5,5,M.marble,false);s.height=37;
 }else if(id==='cloister'){
  plinth(44,30);entry(5,15);for(let i=0;i<5;i++)for(let j=0;j<4;j++){const X=(i-2)*7+(j%2)*3.5,Y=j*5.2+3,Z=-9;ring(X,Y,Z,3.3,.65,2,M.marble,'z',6,true);box(X,Y-2.6,Z+1,5,.4,5,M.paving);box(X,Y,Z-2,.22,.7,.22,M.gold,false)}for(const side of [-1,1])for(let j=0;j<5;j++)col(side*18,0,-10+j*5,.7,5,M.dark);s.height=23;
 }else if(id==='isles'){
  plinth(30,30);entry(5,15);for(let i=0;i<3;i++){const X=(i-1)*17,Y=16+i*7,Z=(i%2)*10-4;for(let j=0;j<5;j++){const w=16-j*2.6;box(X,Y-j*2,Z,w,2,w,M.dark,false)}box(X,Y+2,Z,15,.5,15,M.paving);for(const side of [-1,1])col(X+side*5,Y+2,Z,.55,5);box(X,Y+7,Z,12,.8,5,M.marble);for(let j=0;j<5;j++)ring(X,Y-5-j*2,Z,.6,.1,.13,M.gold,'z',12)}s.height=39;
 }
 if(!s.entry)s.entry={x,z:z+r+12,y:g.terrain.heightAt(x,z+r+12)};
 const geo=b.geo(),orn=decor.i.length?decor.geo():null,group=new K.Group();group.name='HF700_'+id;
 const mesh=new Mesh(geo,g.arch.material);mesh.name='HF700_SOLID_'+id;mesh.matrixAutoUpdate=false;mesh.frustumCulled=true;group.add(mesh);
 if(orn){const m=new Mesh(orn,g.arch.material);m.name='HF700_DETAIL_'+id;m.matrixAutoUpdate=false;m.frustumCulled=true;group.add(m)}
 group.updateMatrixWorld(true);return {site:s,group,geo,orn,triangles:(geo.index.count+(orn?.index.count??0))/3};
}
function install(g){
 const world=g.world,pipe=g.pipe,plan=chooseRegion(g),K=kit(g),root=new K.Group();root.name='HIGHFLY_MONOLITH_NATIVE';pipe.scene.add(root);
 const buildings=plan.sites.map(s=>createSite(g,K,s));let active=0,loads=0,unloads=0,epoch=0;
 // Render silhouette remains on horizon. Region-specific collision BVHs
 // are loaded ahead of the player and explicitly released when far away.
 for(const b of buildings){root.add(b.group);b.collider=null;b.group.visible=false}
 function stream(x,z,force=false){for(const b of buildings){const d=Math.hypot(x-b.site.x,z-b.site.z);b.group.visible=d<1200;
  if((force||d<250)&&!b.collider){const before=world.solids.length;world.addGeometry(b.geo.clone());b.collider=world.solids[before];loads++}
  if(!force&&d>390&&b.collider){const i=world.solids.indexOf(b.collider);if(i>=0)world.solids.splice(i,1);b.collider.bvh.geometry.dispose();b.collider=null;unloads++}}
  active=buildings.filter(b=>b.collider).length;
 }
 const nativeStream=world.stream.bind(world);world.stream=function(x,z,budget){nativeStream(x,z,budget);stream(x,z)};
 // Native camera and native player remain untouched. No portals or location
 // replacement; region discovery is a navigational overlay only.
 const panel=document.createElement('div');panel.style.cssText='position:fixed;left:12px;top:65px;z-index:100080;color:#f4e7c1;background:#181329d9;border:1px solid #ad9261;border-radius:8px;padding:8px 10px;font:600 11px system-ui;max-width:210px;pointer-events:auto';
 const label=document.createElement('div'),btn=document.createElement('button'),list=document.createElement('div');btn.textContent='Mapa de Monolith';btn.style.cssText='background:#302443;border:1px solid #b9a06d;color:#fff0c4;border-radius:5px;margin-top:5px;padding:5px 8px';list.hidden=true;list.style.cssText='max-height:45vh;overflow:auto;margin-top:6px';btn.onclick=()=>list.hidden=!list.hidden;panel.append(label,btn,list);document.body.append(panel);
 let target=plan.sites[0];
 // A short same-world fast travel, not a second world or a reload.
 const jump=document.createElement('button'),status=document.createElement('div');
 jump.id='hf701-waypoint';jump.textContent='✦ Mirador Monolith (1.500 m)';jump.style.cssText='display:block;background:#483668;border:1px solid #d8b46a;color:#fff0c4;border-radius:5px;margin-top:6px;padding:7px;width:100%;font:600 11px system-ui';
 status.style.cssText='color:#e0d4ef;font:10px system-ui;margin-top:4px';panel.insertBefore(jump,list);panel.insertBefore(status,list);
 const temple=plan.sites[0],V=g.player.pos.constructor;
 const origin=g.sites?.spawn??{x:-519,z:-70},toward=Math.atan2(origin.x-temple.x,origin.z-temple.z);
 const candidates=[];for(const radius of [1500,1450,1550,1400,1600,1350,1650])for(const angle of [0,.14,-.14,.28,-.28,.42,-.42,.6,-.6,.9,-.9,1.2,-1.2,1.6,-1.6,2.4,-2.4,Math.PI]){
  const yaw=toward+angle,x=temple.x+Math.sin(yaw)*radius,z=temple.z+Math.cos(yaw)*radius,dist=Math.hypot(x-temple.x,z-temple.z),h=g.terrain.heightAt(x,z);
  if(!Number.isFinite(h)||h<2||h>450||Math.max(Math.abs(x),Math.abs(z))>7600)continue;
  const samples=[];for(let a=-4;a<=4;a+=2)for(let b=-4;b<=4;b+=2)samples.push(g.terrain.heightAt(x+a,z+b));
  const relief=Math.max(...samples)-Math.min(...samples);if(relief>.85||Math.min(...samples)<1.4)continue;
  if(plan.sites.some(s=>Math.hypot(s.x-x,s.z-z)<450))continue;
  if(g.arch.group.children.some(m=>{const b=m.geometry?.boundingBox;return b&&x+4>b.min.x&&x-4<b.max.x&&z+4>b.min.z&&z-4<b.max.z}))continue;
  if((window.__forest?.trees??[]).some(t=>Math.hypot(t.x-x,t.z-z)<4.5))continue;
  candidates.push({x,z,y:h,dist,score:Math.abs(dist-1500)*.025+Math.abs(angle)*1.7+relief*2});
 }
 candidates.sort((a,b)=>a.score-b.score);
 let destination=null,lastTravel=null,busy=false;
 function clearLanding(a){for(let i=0;i<6;i++)world.stream(a.x,a.z,8);
  const floor=world.floorBelow(a.x,a.y+2.5,a.z,5),water=world.waterLevel(a.x,a.z);
  if(!Number.isFinite(floor)||Math.abs(floor-a.y)>.35||(Number.isFinite(water)&&floor<water+.1))return null;
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1],[.707,.707],[-.707,.707],[.707,-.707],[-.707,-.707]]){const d=new V(dx,0,dz);if(world.raycast(new V(a.x,floor+1,a.z),d,2.2)<2.15)return null;const f=world.floorBelow(a.x+dx*1.4,floor+1.5,a.z+dz*1.4,3);if(Math.abs(f-floor)>.35)return null}
  if(world.raycast(new V(a.x,floor+.12,a.z),new V(0,1,0),2.8)<2.75)return null;
  return {...a,y:floor};
 }
 function travel(){
  const p=g.player;if(busy)return false;
  if(g.state!=='playing'||g.cine||g.people?.talk||!p.grounded||p.state!=='move'||p.inCombat||p.health<=0){status.textContent='Aterrizá y salí del combate para viajar.';return false}
  busy=true;try{
   destination=destination?clearLanding(destination):null;
   if(!destination)for(const a of candidates){destination=clearLanding(a);if(destination)break}
   if(!destination){status.textContent='No encontramos un mirador seguro.';return false}
   const from=p.pos.toArray(),yaw=Math.atan2(temple.x-destination.x,temple.z-destination.z);
   // Preserve health, stamina, XP, skills, inventory, checkpoint, combat
   // cooldowns and object identity. Never call Player.spawn (heals/refills).
   p.pos.set(destination.x,destination.y+.025,destination.z);p.vel.set(0,0,0);p.yaw=yaw;p.viewY=p._viewY1=p.pos.y;p.fallStart=p.pos.y;p.airTime=0;p.speed=0;p.coyote=p.jumpBuffer=p.dodgeBuffer=0;p.grounded=true;p.lastSafe.copy(p.pos);p.setState('move');
   g.rig.snap(p);g.rig.yaw=yaw;g.rig.pitch=-.12;g.rig.updateMatrixWorld?.(true);
   target=temple;list.hidden=true;stream(p.pos.x,p.pos.z);lastTravel={from,to:p.pos.toArray(),distance:destination.dist,active};status.textContent='Mirador alcanzado. ¡Volá hacia el templo!';hud();return true;
  }finally{busy=false}
 }
 jump.addEventListener('click',travel);
for(const s of plan.sites){const b=document.createElement('button');b.textContent=s.label;b.style.cssText='display:block;background:#252034;color:#f3e7d1;border:0;border-bottom:1px solid #665778;text-align:left;width:100%;padding:6px';b.onclick=()=>{target=s;list.hidden=true};list.append(b)}
 const hud=()=>{if(g.state!=='playing'){panel.style.display='none';return}panel.style.display='block';const p=g.player.pos,d=Math.hypot(p.x-target.x,p.z-target.z),heading=Math.atan2(target.x-p.x,target.z-p.z),angle=Math.atan2(Math.sin(heading-g.rig.yaw),Math.cos(heading-g.rig.yaw));const arrows=['↑','↗','→','↘','↓','↙','←','↖'];label.textContent='MONOLITH NATIVE · '+target.label+' '+arrows[(Math.round(angle/(Math.PI/4))+8)%8]+' '+Math.round(d)+' m'};
 pipe.onBeforeScene.push(()=>{const p=g.player.pos;stream(p.x,p.z);if(++epoch%20===0)hud()});
 const initial={scene:pipe.scene,renderer:pipe.renderer,player:g.player,world:g.world,people:g.people.list.map(n=>n.def.id),terrain:g.terrain};
 function measure(){return {world:'unsung-one-world',waypoint:{candidates:candidates.length,destination,lastTravel},bounds:plan.bounds,center:[plan.cx,plan.cz],sites:plan.sites,triangles:buildings.reduce((a,b)=>a+b.triangles,0),meshes:buildings.reduce((a,b)=>a+b.group.children.length,0),active,loads,unloads,sceneSame:initial.scene===g.pipe.scene,rendererSame:initial.renderer===g.pipe.renderer,playerSame:initial.player===g.player,terrainSame:initial.terrain===g.terrain,peopleSame:initial.people.join()===g.people.list.map(n=>n.def.id).join(),worldSame:initial.world===g.world}}
 function qaWalk(){
  if(!qa)throw Error('QA only');const s=plan.sites[0],route=s.route;
  const p=new g.player.constructor(world),first=route[0];stream(first.x,first.z);p.spawn(first.x,first.y+.025,first.z,Math.PI);p.grounded=true;
  const input={move:{x:0,y:1},look:{x:0,y:0},held:new Set(),pressed:new Set()},trace=[];
  function follow(points){let reached=true;for(const t of points){let i=0;for(;i<2000&&Math.hypot(p.pos.x-t.x,p.pos.z-t.z)>.32;i++){world.stream(p.pos.x,p.pos.z,4);p.update(1/60,input,Math.atan2(t.x-p.pos.x,t.z-p.pos.z));if(!Number.isFinite(p.pos.y)||p.state==='dead')break}const delta=Math.hypot(p.pos.x-t.x,p.pos.z-t.z),dy=Math.abs(p.pos.y-t.y);trace.push({target:t,actual:p.pos.toArray(),delta,dy,frames:i});if(delta>.65||dy>.65){reached=false;break}}return reached}
  const up=follow(route.slice(1)),down=up&&follow(route.slice(0,-1).reverse());
  // Explicit load/unload audit using same regional world, not fake GPU FPS.
  stream(s.x,s.z);const near=measure();stream(plan.cx-2500,plan.cz-2500);const far=measure();stream(g.player.pos.x,g.player.pos.z);
  return {up,down,trace,near:near.active,far:far.active,loads:measure().loads,unloads:measure().unloads};
 }
 window.__hfOneWorld={measure,qaWalk,buildings,plan};console.info('HF700_PLAN '+JSON.stringify(measure()));hud();return window.__hfOneWorld;
}
async function start(){const deadline=performance.now()+720000;while(!window.__game?.arch?.group||!window.__hero?.diagnostics||!window.__hfP555Regions||!window.__director){if(window.__RENDER_ERROR)throw Error(window.__RENDER_ERROR);if(performance.now()>deadline)throw Error('Native world not ready');await sleep(100)}install(window.__game)}
start().catch(e=>{window.__hf700Error=String(e);console.error('HF700',e);const el=document.createElement('div');el.style.cssText='position:fixed;z-index:100100;top:95px;left:10px;background:#5c2034;color:white;padding:8px';el.textContent='Monolith Native: '+e.message;document.body.append(el)});
