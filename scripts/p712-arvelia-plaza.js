// Native Arvelia X civic pilot. All geometry lives in the existing Unsung scene.
import {kit} from './p712-native-kit.js';
import {palette,nativeArt,building} from './p712-builders.js';
import {plazaPulse} from './p711-masterplan.mjs';
const TAU=Math.PI*2;
// Survey the real terrain, retaining the 76m plaza and 360m city reserve.
export function pick(g,forest=globalThis.__forest){
 const H=(x,z)=>g.terrain.heightAt(x,z),native=g.arch.group.children.map(m=>m.geometry?.boundingBox).filter(Boolean);
 const trees=(Array.isArray(forest?.trees)?forest.trees:[]).filter(t=>t.x>470&&t.x<2250&&t.z>-1450&&t.z<-180);
 const reject={city:0,plazaDry:0,plazaRelief:0,native:0,trees:0,access:0},stats={tested:0,trees:trees.length,native:native.length,accessFailures:[0,0,0,0],nearestRejected:[]};
 const nativeHit=(x,z,w,d)=>native.some(b=>x+w/2>b.min.x&&x-w/2<b.max.x&&z+d/2>b.min.z&&z-d/2<b.max.z);
 const treeHit=(x,z,w,d)=>trees.some(t=>Math.abs(t.x-x)<w/2+4&&Math.abs(t.z-z)<d/2+4);
 function survey(x,z,half,step){let lo=Infinity,hi=-Infinity;const n=Math.ceil(2*half/step);for(let i=0;i<=n;i++)for(let j=0;j<=n;j++){const h=H(x-half+2*half*i/n,z-half+2*half*j/n);lo=Math.min(lo,h);hi=Math.max(hi,h)}return {lo,hi}}
 const points=[];for(let x=700;x<=2050;x+=15)for(let z=-1250;z<=-400;z+=15)points.push({x,z,dist:Math.hypot(x-1000,z+700)});
 points.sort((a,b)=>a.dist-b.dist);
 const candidates=[];
 for(const {x,z,dist} of points){
  stats.tested++;
  // Do not allocate a plaza where future walled city would be largely wet.
  const city=survey(x,z,180,40);if(city.lo<1.2||city.hi>95||city.hi-city.lo>28){reject.city++;continue}
  if(nativeHit(x,z,80,80)){reject.native++;continue}
  if(treeHit(x,z,76,76)){reject.trees++;continue}
  const {lo,hi}=survey(x,z,38,2);
  if(lo<1.5||!Number.isFinite(hi)){reject.plazaDry++;continue}
  if(hi-lo>6.5){reject.plazaRelief++;continue}
  // Raise the terrace just enough for all approaches; check full 9m stair
  // width. Independent lengths, physical treads, no terrain excavation.
  let found=null;
  for(const lift of [.25,.65,1.15,1.65,2.15]){
   const y=hi+lift;if(y-lo>8)continue;
   const edges=[];let good=true;
   for(const [i,[u,v]] of [[1,0],[-1,0],[0,1],[0,-1]].entries()){
    let best=null;
    for(const len of [12,16,20,24,28,32,36]){
     const X=x+u*(38+len/2),Z=z+v*(38+len/2);
     if(nativeHit(X,Z,u?len+2:11,u?11:len+2)||treeHit(X,Z,u?len+2:11,u?11:len+2))continue;
     const ex=x+u*(38+len),ez=z+v*(38+len);
     const end=H(ex,ez)+.06;
     if(end<1.5||end>y||y-end>6.4)continue;
     const n=Math.max(1,Math.ceil((y-end)/.17)),run=len/n;
     if(run<.30)continue;
     let bad=false,min=Infinity,max=-Infinity;
     // Each tread covers the whole width; its downhill lip is the limiting height.
     for(let j=0;j<n&&!bad;j++)for(const f of [0,.5,1])for(const off of [-4.5,-2.25,0,2.25,4.5]){
      const along=38+(j+f)*run,ground=H(x+u*along-v*off,z+v*along+u*off);
      if(ground<1.2||ground>y-(y-end)*j/n+.06){bad=true;break}
      if(j===n-1&&f===1){min=Math.min(min,ground);max=Math.max(max,ground)}
     }
     if(bad||max-min>.42||Math.abs(end-max)>.30)continue;
     best={u,v,end,len,n,run};break
    }
    if(!best){stats.accessFailures[i]++;good=false;break}edges.push(best)
   }
   if(good){found={x,z,y,lo,hi,edges,city,score:(y-lo)*3+dist*.055+edges.reduce((a,e)=>a+e.len,0)*.07};break}
  }
  if(!found){reject.access++;if(stats.nearestRejected.length<8)stats.nearestRejected.push({x,z,lo,hi});continue}
  candidates.push(found);
  if(candidates.length>=8)break;
 }
 candidates.sort((a,b)=>a.score-b.score);
 const diagnostic={...stats,reject,valid:candidates.length};
 if(!candidates.length)throw Error('P712: no safe civic site '+JSON.stringify(diagnostic));
 return {...candidates[0],candidates:candidates.length,diagnostic}
}
export function install(g){
 const K=kit(g),s=pick(g),{x,z,y,lo}=s,pipe=g.pipe,W=g.world,mat=palette(g),art=nativeArt(g,K),lamps=[];
 mat.uniforms.uCivicPulse={value:0};mat.fragmentShader='uniform float uCivicPulse;\n'+mat.fragmentShader.replace('gl_FragColor = vec4(col, 1.0);','if(kind==17)col+=vec3(.66,.20,1.65)*uCivicPulse; gl_FragColor = vec4(col, 1.0);');mat.needsUpdate=true;
 const root=new K.Group();root.name='HF712_ARVELIA_X_CIVIC';
 const b=new K.B(),d=new K.B(),water=new K.B();
 b.box(x,lo-.25,z,76,y-lo+.25,76,1);
 d.box(x,y+.014,z,75.6,.028,75.6,1);
 // Grid of subtle tile seams, gold perimeter, violet responsive radial inlay.
 for(let i=-36;i<=36;i+=4){d.box(x+i,y+.046,z,.038,.012,74,5);d.box(x,y+.046,z+i,74,.012,.038,5)}
 for(const r of [29,32,35])d.ring(x,y+.06,z,r,.14,.035,r===32?17:2,'y',96);
 for(const [u,v] of [[1,1],[-1,1],[1,-1],[-1,-1]]){
  d.beam([x+u*14,y+.06,z+v*14],[x+u*36,y+.06,z+v*36],.22,.045,17);
  d.beam([x+u*17,y+.06,z+v*14],[x+u*36,y+.06,z+v*33],.085,.035,2)
 }
 for(const e of s.edges){const {u,v,end,n,run}=e;
  for(let i=0;i<n;i++){const p=38+(i+.5)*run,Y=y+(end-y)*i/n,X=x+u*p,Z=z+v*p,base=Math.min(Y-.25,g.terrain.heightAt(X,Z)-.18);
   b.box(X,base,Z,u?run+.015:9,Y-base,u?9:run+.015,1);
   d.box(X,Y+.01,Z,u?.045:9,.025,u?9:.045,2)}
 }
 const guild=building(g,K,{id:'guild-b',label:'Gremio Supremo',x,z:z-8,y:y+1.62,lo:y,approachY:y,ext:8,w:25,d:25,floors:2,facing:1,plaza:true},mat,art,lamps);
 // Fountains on opposite sides of the ceremonial approach, kept out of stairs.
 const fountainCenters=[{x:x-23,z:z+14},{x:x+23,z:z+14}];
 for(const c of fountainCenters){
  b.ring(c.x,y+.38,c.z,4.3,.75,.76,1,'y',64);b.ring(c.x,y+.8,c.z,4.3,.20,.20,2,'y',64);b.column(c.x,y,c.z,.6,2.5,1);
  b.ring(c.x,y+2.12,c.z,1.1,.35,.24,1,'y',36);
  for(let i=0;i<64;i++){const a=i*TAU/64,v=(i+1)*TAU/64;water.quad([c.x,y+.33,c.z],[c.x+Math.cos(v)*3.9,y+.33,c.z+Math.sin(v)*3.9],[c.x+Math.cos(a)*3.9,y+.33,c.z+Math.sin(a)*3.9],[c.x,y+.33,c.z],15)}
 }
 for(const X of [-32,32])for(const Z of [-32,0,32]){b.column(x+X,y,z+Z,.46,4.4,1);d.box(x+X,y+4.4,z+Z,.62,.68,.62,6);lamps.push([x+X,y+4.75,z+Z])}
 // Stone benches and planter beds, with violet/gold borders.
 for(const side of [-1,1])for(const Z of [-23,23]){b.box(x+side*31,y,z+Z,4.2,.46,1.1,1);d.box(x+side*31,y+.46,z+Z,4.2,.14,1.12,8);b.box(x+side*33,y,z+Z+4,4,.62,2.8,1);d.box(x+side*33,y+.62,z+Z+4,3.7,.16,2.5,12)}
 const gm=b.geo(),primary=new K.Mesh(gm,mat),trim=new K.Mesh(d.geo(),mat),pool=new K.Mesh(water.geo(),mat);
 root.add(primary,trim,pool,guild.root);
 // Small animated droplets, one mesh; no extra lights or water physics simulation.
 const drops=new K.B(),spec=[];
 for(const c of fountainCenters)for(let j=0;j<8;j++)for(let k=0;k<5;k++){const i=drops.p.length/3;drops.box(0,0,0,.065,.11,.065,15);spec.push({i,count:drops.p.length/3-i,c,a:j*TAU/8,phase:k/5})}
 const dg=drops.geo(),dm=new K.Mesh(dg,mat),base=new Float32Array(dg.attributes.position.array);dm.frustumCulled=false;root.add(dm);
 function animate(t){const a=dg.attributes.position.array;for(const q of spec){const v=(t*.65+q.phase)%1,r=.65+3.3*v,Y=y+2.18+5.2*v-7*v*v;for(let j=q.i;j<q.i+q.count;j++){a[j*3]=base[j*3]+q.c.x+Math.cos(q.a)*r;a[j*3+1]=base[j*3+1]+Y;a[j*3+2]=base[j*3+2]+q.c.z+Math.sin(q.a)*r}}dg.attributes.position.needsUpdate=true}
 animate(0);
 root.updateMatrixWorld(true);pipe.scene.add(root);
 for(const m of [primary,guild.primary])pipe.shadows?.addCaster(m,g.arch.depthMaterial,{dynamic:true,fixed:false});
 if(Array.isArray(pipe.lampList))for(const [x,y,z] of lamps)pipe.lampList.push({x,y,z,s:1.8,i:pipe.lampList.length,d:0});
 const add=geo=>{const k=W.solids.length;W.addGeometry(geo.clone());return W.solids[k]},drop=c=>{if(c){const i=W.solids.indexOf(c);if(i>=0)W.solids.splice(i,1);c.bvh.geometry.dispose()}};
 let c0=null,c1=null,c2=null,open=false,doorState=null,lastTravel=null,loads=0,unloads=0;
 function door(){guild.closed.visible=!open;guild.opened.visible=open;if(c2&&(!c1||doorState!==open)){drop(c2);c2=null}if(c1&&!c2){c2=add((open?guild.opened:guild.closed).geometry);doorState=open}}
 function stream(X,Z){const distance=Math.hypot(X-x,Z-z);root.visible=distance<1100;guild.im.visible=distance<65;dm.visible=distance<100;
  if(distance<145&&!c0){c0=add(gm);c1=add(guild.geo);loads++}else if(distance>215&&c0){drop(c0);drop(c1);c0=c1=null;unloads++}door()
 }
 const old=W.stream.bind(W);W.stream=function(X,Z,budget){old(X,Z,budget);stream(X,Z)};
 const use=document.createElement('button');use.id='hf712-guild-door';use.textContent='Abrir gremio';use.style.cssText='position:fixed;right:16px;top:156px;z-index:100081;background:#382650;color:#ffe3a4;border:1px solid #be9e61;padding:7px;border-radius:6px';use.hidden=true;document.body.append(use);
 use.onclick=()=>{const p=g.player.pos,e=guild.site;if(open&&Math.abs(p.z-(e.z+e.d/2))<.6&&Math.abs(p.x-e.x)<1.9)return;open=!open;door();use.textContent=open?'Cerrar gremio':'Abrir gremio'};
 const initial={scene:pipe.scene,renderer:pipe.renderer,player:g.player,world:W,terrain:g.terrain};
 pipe.onBeforeScene.push(()=>{const p=g.player.pos,t=performance.now()/1000;stream(p.x,p.z);
  const dist=Math.hypot(p.x-x,p.z-z);mat.uniforms.uCivicPulse.value=g.player.grounded&&Math.abs(p.y-y)<.5?plazaPulse(dist,t):0;
  mat.uniforms.uArveliaHeat.value=t;if(dm.visible&&root.visible)animate(t);
  use.hidden=g.state!=='playing'||Math.hypot(p.x-guild.site.x,p.z-guild.site.z-guild.site.d/2)>3.8||Math.abs(p.y-guild.site.y)>2
 });
 function travel(){const p=g.player;if(g.state!=='playing'||g.cine||g.people?.talk||!p.grounded||p.inCombat||p.state==='dead')return false;const X=x,Z=z+28,V=p.pos.constructor;
  W.stream(X,Z,8);const Y=W.floorBelow(X,y+.8,Z,1.6);if(!Number.isFinite(Y)||Math.abs(Y-y)>.12){W.stream(p.pos.x,p.pos.z,8);return false}
  for(const a of [0,Math.PI/2,Math.PI,Math.PI*1.5])if(W.raycast(new V(X,Y+1,Z),new V(Math.cos(a),0,Math.sin(a)),1.5)<1.45)return false;
  p.pos.set(X,Y+.025,Z);p.vel.set(0,0,0);p.yaw=Math.PI;p.viewY=p._viewY1=p.pos.y;p.fallStart=p.pos.y;p.airTime=0;p.speed=0;p.coyote=p.jumpBuffer=p.dodgeBuffer=0;p.grounded=true;p.lastSafe.copy(p.pos);p.setState('move');g.rig.snap(p);lastTravel=p.pos.toArray();return true
 }
 const state=()=>({site:s,guild:guild.site,root:root.parent===pipe.scene,triangles:gm.index.count/3+guild.triangles+trim.geometry.index.count/3+pool.geometry.index.count/3+dg.index.count/3,active:!!c0,loads,unloads,lamps:lamps.length,fountains:2,crest:'original asset transfer pending',lastTravel,sceneSame:initial.scene===pipe.scene,rendererSame:initial.renderer===pipe.renderer,playerSame:initial.player===g.player,worldSame:initial.world===g.world,terrainSame:initial.terrain===g.terrain});
 function audit(){if(!new URLSearchParams(location.search).has('hfqa'))throw Error('QA only');W.stream(x,z,8);
  const access=[];for(const e of s.edges)for(let i=0;i<e.n;i++){const a=38+(i+.5)*e.run,expected=y+(e.end-y)*i/e.n;access.push({expected,actual:W.floorBelow(x+e.u*a,expected+.45,z+e.v*a,1.0)})}
  const floors=[];for(const X of [-14,0,14])for(const Z of [22,28,33])floors.push({expected:y,actual:W.floorBelow(x+X,y+.6,z+Z,1.2)});
  const e=guild.site;floors.push({expected:e.y,actual:W.floorBelow(e.x,e.y+.6,e.z,1.2)},{expected:e.y+3.8,actual:W.floorBelow(e.x,e.y+4.4,e.z,1.2)});
  const V=g.player.pos.constructor,A=new V(e.x+.38,e.y+1.2,e.z+e.d/2+1.1),dir=new V(0,0,-1);const closed=W.raycast(A,dir,2.1);open=true;door();const opened=W.raycast(A,dir,2.1);open=false;door();
  W.stream(x+1500,z,8);const far=state();W.stream(g.player.pos.x,g.player.pos.z,8);return {floors,access,closed,opened,far}
 }
 stream(g.player.pos.x,g.player.pos.z);const api={state,audit,travel};window.__hf712Arvelia=api;return api
}
