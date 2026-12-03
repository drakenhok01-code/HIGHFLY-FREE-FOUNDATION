// P710 native architecture, adapted from Architecture Supreme R25 design rules.
// Same Unsung terrain, renderer, material pipeline, player and physics.

import {CATALOG} from './p710-catalog.js';
const M={stone:0,cream:1,gold:2,roof:3,paving:4,frieze:5,glass:6,dark:7,oak:8,plaster:9,purple:10,red:11,green:12,iron:13,fire:14,blue:15,linen:16};
const SPEC=[
 [['guild-b',25,25,2],['town-hall-b',24,23,1],['bank-b',22,18,1],['church-b',18,24,1],
 ['tavern-b',23,27,1],['inn-b',26,22,2],['shop-b',16,14,1],['market-b',28,24,0]],
 [['forge-b',24,18,1],['foundry-b',28,22,1],['carpenter-b',27,21,1],['alchemy-b',20,18,1],
 ['bakery-b',20,16,1],['barracks-b',30,22,2],['townhouse-b',16,13,2],['house-porch-b',16,14,1]]
];
const TAU=Math.PI*2;
function deckAt(b,z){
 if(Math.abs(z-b.mid)<=40)return b.level;
 if(z<b.mid-40)return b.Y0+(b.level-b.Y0)*Math.max(0,Math.min(1,(z-b.a)/(b.mid-40-b.a)));
 return b.Y1+(b.level-b.Y1)*Math.max(0,Math.min(1,(b.b-z)/(b.b-b.mid-40)))
}
function halfAt(b,z){return 12+30*Math.max(0,Math.min(1,(65-Math.abs(z-b.mid))/25))}
function choose(g){
 const H=(x,z)=>g.terrain.heightAt(x,z),orig=g.arch.group.children.map(m=>m.geometry?.boundingBox).filter(Boolean);
 const treeSource=window.__forest?.trees,trees=(Array.isArray(treeSource)?treeSource:[]).filter(t=>Number.isFinite(t.x)&&Number.isFinite(t.z)&&t.x>=650&&t.x<=2400&&Math.abs(t.z)<730);
 const blocked=(x,z,w,d)=>orig.some(b=>x+w/2+1>b.min.x&&x-w/2-1<b.max.x&&z+d/2+1>b.min.z&&z-d/2-1<b.max.z);
 const reject={land:0,native:0,tree:0,wet:0,relief:0,stairs:0,bridge:0,bridgeNative:0,bridgeTrees:0,bridgeSlope:0,bridgeWet:0};
 const stats={testedBanks:0,validBanks:0,testedPairs:0,packedBanks:0,trees:trees.length,failedTypes:{}};
 function survey(x,z,w,d,n=6){let lo=Infinity,hi=-Infinity;for(let i=0;i<=n;i++)for(let j=0;j<=n;j++){const h=H(x-w/2+i*w/n,z-d/2+j*d/n);lo=Math.min(lo,h);hi=Math.max(hi,h)}return {lo,hi,relief:hi-lo}}
 const banks=[];
 for(let x=900;x<=2200;x+=25)for(const side of [-1,1])for(let r=300;r<=570;r+=30){
  const z=side*r+(side>0?20:0),land=survey(x,z,200,144);stats.testedBanks++;
  if(!Number.isFinite(land.lo)||land.lo<1.2||land.hi>58||land.relief>16){reject.land++;continue}
  const local=trees.filter(t=>Math.abs(t.x-x)<106&&Math.abs(t.z-z)<85);
  banks.push({x,z,side,land,local,score:land.relief*1.5+local.length*.6+Math.abs(x+519)*.009+Math.abs(z)*.006});
 }
 stats.validBanks=banks.length;banks.sort((a,b)=>a.score-b.score);
 const cache=new Map();
 function pack(bank){
  const key=bank.x+':'+bank.z;if(cache.has(key))return cache.get(key);
  const bi=bank.side===-1?0:1,options=[];
  for(let n=0;n<8;n++){
   const [id,w,d,floors]=SPEC[bi][n];if(id==='guild-b')continue;
   const row=Math.floor(n/4),facing=row?-1:1,X=bank.x+(n%4-1.5)*44,Z=bank.z+(row?34:-34),opts=[];
   for(let dx=-18;dx<=18;dx+=3)for(let dz=-18;dz<=18;dz+=3){
    const x=X+dx,z=Z+dz;
    if(Math.abs(x-bank.x)+w/2+2>98||Math.abs(z-bank.z)+d/2+2>70||Math.abs(x-bank.x)-w/2<12.5||Math.abs(z-bank.z)-d/2<10)continue;
    if(blocked(x,z,w,d)){reject.native++;continue}
    if(bank.local.some(t=>Math.abs(t.x-x)<w/2+2.5&&Math.abs(t.z-z)<d/2+2.5)){reject.tree++;continue}
    const a=survey(x,z,w+.8,d+.8);
    if(a.lo<1.2||a.hi>58){reject.wet++;continue}
    if(a.relief>4.5){reject.relief++;continue}
    const y=a.hi+.18,entry=z+facing*(d/2+.12),ext=Math.min(11,Math.abs(entry-bank.z)-3);
    if(ext<3)continue;const end=H(x,entry+facing*ext);
    if(end<1.2||end>y+.2||y-end>Math.min(4.5,ext*.47)){reject.stairs++;continue}
    let bad=false;for(let i=0;i<=12;i++){const f=i/12,zz=entry+facing*ext*f,top=y+(end-y)*f+.08;if(Math.max(H(x,zz),H(x-1.5,zz),H(x+1.5,zz))>top+.19)bad=true}
    if(bad||bank.local.some(t=>Math.abs(t.x-x)<2.2&&t.z>Math.min(entry,entry+facing*ext)-1&&t.z<Math.max(entry,entry+facing*ext)+1)){reject.stairs++;continue}
    const v=a.relief*1.8+Math.hypot(dx,dz)*.12;
    opts.push({id,w,d,floors,x,z,facing,bank:bi,y,lo:a.lo,relief:a.relief,approachY:end,ext,score:v,label:CATALOG.find(e=>e.id===id).label})
   }
   opts.sort((a,b)=>a.score-b.score);
   if(!opts.length)stats.failedTypes[id]=(stats.failedTypes[id]??0)+1;
   options.push({id,opts:opts.slice(0,75)})
  }
  options.sort((a,b)=>a.opts.length-b.opts.length);let best=[],work=[],visits=0;
  function dfs(i){if(++visits>11000||work.length+options.length-i<=best.length)return;
   if(i===options.length){if(work.length>best.length)best=work.slice();return}
   for(const p of options[i].opts){if(work.some(v=>Math.abs(v.x-p.x)<(p.w+v.w)/2+4&&Math.abs(v.z-p.z)<(p.d+v.d)/2+4))continue;work.push(p);dfs(i+1);work.pop();if(best.length===options.length)return}
   dfs(i+1)
  }dfs(0);
  const out={...bank,plots:best,score:bank.score+best.reduce((s,p)=>s+p.score,0)};stats.packedBanks++;cache.set(key,out);return out
 }
 function crossing(n,s){
  const x=n.x,a=n.z+72,b=s.z-72,L=b-a,mid=(a+b)/2;
  if(L<260||L>1050)return null;
  const Y0=Math.max(H(x,a),H(x-12,a),H(x+12,a))+.16,Y1=Math.max(H(x,b),H(x-12,b),H(x+12,b))+.16;
  if(Math.min(Y0,Y1)<1.2||Math.max(Y0-H(x,a),Y1-H(x,b))>1.15)return null;
  const br={x,a,b,mid,Y0,Y1,level:Math.max(Y0,Y1)+5.5,width:24,plazaWidth:84,plazaLength:80};
  let wet=0;
  for(let z=a+2;z<b-1;z+=4){
   const w=halfAt(br,z);if(blocked(x,z,w*2,4)){reject.bridgeNative++;return null}
   if(H(x,z)<0)wet++;
   const ground=Math.max(H(x-w+.5,z),H(x,z),H(x+w-.5,z)),f=z<mid-40?(z-a)/(mid-40-a):z>mid+40?(b-z)/(b-mid-40):1,base=z<mid-40?Y0:z>mid+40?Y1:0;
   if(f>.001)br.level=Math.max(br.level,base+(ground+.12-base)/f);
  }
  if(wet<30||H(x,mid)>0){reject.bridgeWet++;return null}
  if(br.level>Math.max(Y0,Y1)+20||Math.max((br.level-Y0)/(mid-40-a),(br.level-Y1)/(b-mid-40))>.16){reject.bridgeSlope++;return null}
  if(trees.some(t=>t.z>a-1&&t.z<b+1&&Math.abs(t.x-x)<halfAt(br,t.z)+2&&t.y+14>deckAt(br,t.z))){reject.bridgeTrees++;return null}
  return br
 }
 let best=null;const pairs=[];
 for(const n of banks.filter(b=>b.side===-1))for(const s of banks.filter(b=>b.side===1&&b.x===n.x)){
  stats.testedPairs++;const bridge=crossing(n,s);if(!bridge){reject.bridge++;continue}pairs.push({n,s,bridge,score:n.score+s.score+(bridge.level-Math.max(bridge.Y0,bridge.Y1))*.6})
 }
 pairs.sort((a,b)=>a.score-b.score);
 for(const {n,s,bridge} of pairs){
  const N=pack(n),S=pack(s),count=N.plots.length+S.plots.length+1;
  if(N.plots.length<5||S.plots.length<6)continue;
  const score=N.score+S.score;
  if(!best||count>best.count||count===best.count&&score<best.score){
   const clean=({local,plots,...b})=>b;
   const guild={id:'guild-b',label:CATALOG.find(e=>e.id==='guild-b').label,w:25,d:25,floors:2,x:bridge.x+22,z:bridge.mid,y:bridge.level+1.6,lo:bridge.level,relief:1.6,approachY:bridge.level,ext:7.5,facing:1,bank:2,plaza:true};
   best={cx:n.x,banks:[clean(N),clean(S)],plots:[guild,...N.plots,...S.plots],bridge,score,count,treesInspected:trees.length}
  }
  if(best.count===16)break
 }
 const diagnostics={...stats,reject,bridgeCandidates:pairs.length,selected:best&&{x:best.cx,count:best.count}};
 console.log('HF710_SITE_SURVEY '+JSON.stringify(diagnostics));window.__hf710Survey=diagnostics;
 if(!best)throw Error('ARVELIA: no safe bridge and minimum two-bank core; '+JSON.stringify(diagnostics));
 best.missing=SPEC.flat().map(s=>s[0]).filter(id=>!best.plots.some(p=>p.id===id));
 best.diagnostics=diagnostics;return best
}
function palette(g){
 const src=g.arch.material,m=src.clone();m.uniforms={...src.uniforms,uArveliaHeat:{value:0}};let f='uniform float uArveliaHeat;\n'+src.fragmentShader;
 const a='int m = int(vMat + 0.5);',b='if (m == 7) metal = 0.6;',c='gl_FragColor = vec4(col, 1.0);';
 if(!f.includes(a)||!f.includes(b)||!f.includes(c))throw Error('Arvelia native shader anchors changed');
 f=f.replace(a,a+'\n int kind=m; if(m>=8) m=(kind==11?3:(kind==13?7:1));');
 f=f.replace(b,b+'\n if(kind>=8){float grain=.90+.10*sin(vWorld.x*31.0+sin(vWorld.z*6.0)*2.0+vWorld.y*4.0);float t=.8+.2*clamp(luma(alb),0.0,1.0);rough=.85;metal=0.0; if(kind==8)alb=vec3(.37,.19,.085)*grain*t; if(kind==9)alb=vec3(.77,.65,.47)*t; if(kind==10)alb=vec3(.18,.065,.29)*t; if(kind==11)alb=vec3(.42,.125,.07)*t; if(kind==12)alb=vec3(.12,.26,.11)*t; if(kind==13){alb=vec3(.22,.24,.27)*t;metal=.5;} if(kind==14)alb=vec3(1.0,.35,.055); if(kind==15)alb=vec3(.08,.18,.33)*t; if(kind==16)alb=vec3(.78,.69,.51)*t;}');
 f=f.replace(c,'if(kind==14) col+=vec3(2.8,.65,.08)*(.88+.12*sin(uArveliaHeat*6.5+vWorld.x*4.0));\n'+c);
 m.fragmentShader=f;m.name='HF710_Stylized_Native';m.needsUpdate=true;return m
}
// The shipped Vite build already bundles Three. Derive all constructors
// from native live objects (as P704 does), including texture and ShaderMaterial.
// No bare module specifier, CDN, second renderer or separate Three instance.
function nativeArt(g,K){
 const src=g.arch.material,noise=src.uniforms.uNoise.value;
 let proto=Object.getPrototypeOf(noise);
 while(proto&&!Object.prototype.hasOwnProperty.call(proto,'transformUv'))proto=Object.getPrototypeOf(proto);
 if(!proto)throw Error('Arvelia: native Texture constructor unavailable');
 const Texture=proto.constructor,Shader=src.constructor;
 function texture(image){const t=new Texture(image);t.colorSpace='srgb';t.generateMipmaps=true;t.needsUpdate=true;return t}
 const blank=document.createElement('canvas');blank.width=blank.height=2;
 const phoenix=texture(blank),img=new Image();
 img.onload=()=>{phoenix.image=img;phoenix.needsUpdate=true;window.__hf710CrestReady=true};
 img.onerror=()=>{window.__hf710CrestError='Existing Phoenix emblem failed to load';console.error('HF710 crest load failed')};
 img.src=new URL('./p710-phoenix.svg',import.meta.url).href;
 function plate(t,position,w,h,F){
  const b=new K.B();b.quad([-w/2,-h/2,0],[w/2,-h/2,0],[w/2,h/2,0],[-w/2,h/2,0],0);
  const geo=b.geo(),Attr=geo.attributes.position.constructor;geo.setAttribute('uv',new Attr(new Float32Array([0,0,1,0,1,1,0,1]),2));
  const material=new Shader({uniforms:{uArt:{value:t}},vertexShader:'out vec2 vArt; void main(){vArt=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',fragmentShader:'uniform sampler2D uArt; in vec2 vArt; void main(){vec4 c=texture(uArt,vArt);if(c.a<0.12)discard;gl_FragColor=vec4(c.rgb,1.0);}',glslVersion:src.glslVersion,side:2,depthWrite:true});
  const m=new K.Mesh(geo,material);m.position.set(...position);m.rotation.y=F===1?0:Math.PI;return m
 }
 return {texture,plate,phoenix}
}
function mesh(K,geo,mat,name){const m=new K.Mesh(geo,mat);m.name=name;m.frustumCulled=true;return m}
function building(g,K,s,mat,art,lamps){
 const {B:Builder,Group}=K,S=new Builder(),D=new Builder(),I=new Builder(),C=new Builder(),O=new Builder(),{x,y,z,w,d,floors,facing:F,id}=s;
 const root=new Group();root.name='HF710_'+id;
 const xyz=(X,Y,Z)=>[x+F*X,y+Y,z+F*Z];
 const p=(b,X,Y,Z,W,H,L,m)=>{if(W>0&&H>0&&L>0)b.box(...xyz(X,Y,Z),W,H,L,m)};
 const box=(X,Y,Z,W,H,L,m=M.stone)=>p(S,X,Y,Z,W,H,L,m),trim=(X,Y,Z,W,H,L,m=M.oak)=>p(D,X,Y,Z,W,H,L,m),prop=(X,Y,Z,W,H,L,m=M.oak,solid=true)=>p(solid?S:I,X,Y,Z,W,H,L,m);
 const beam=(b,A,C,w,d,m)=>b.beam(xyz(...A),xyz(...C),w,d,m),quad=(b,A,C,D,E,m)=>b.quad(xyz(...A),xyz(...C),xyz(...D),xyz(...E),m);
 function cyl(b,X,Y,Z,R,r,H,m,n=12){const v=(i,R,h)=>[X+Math.cos(i*TAU/n)*R,Y+h,Z+Math.sin(i*TAU/n)*R];for(let i=0;i<n;i++){const A=v(i,R,0),B=v(i,r,H),C=v(i+1,r,H),D=v(i+1,R,0);quad(b,A,B,C,D,m);quad(b,[X,Y+H,Z],C,B,[X,Y+H,Z],m);quad(b,[X,Y,Z],A,D,[X,Y,Z],m)}}
 const L=floors>1?3.8:0,H=floors>1?7.25:id==='church-b'?6.6:4.15,dw=id==='guild-b'?3:2.2,dh=2.75,t=.36;
 box(0,s.lo-y-.2,0,w,y-s.lo+.20,d,M.stone);box(0,-.15,0,w+.04,.15,d+.04,M.paving);
 const ht=(X,Z)=>(s.plaza?s.lo:g.terrain.heightAt(x+F*X,z+F*Z))-y,ez=d/2+.12,ext=s.ext??6.8,low=(s.approachY??(y+ht(0,ez+ext)))-y;
 const steps=Math.max(1,Math.ceil(Math.abs(low)/.18)),run=ext/steps,sw=id==='guild-b'?7.2:dw+1;
 for(let i=0;i<steps;i++){const Z=ez+(i+.5)*run,Y=low*i/steps,base=Math.min(Y-.24,ht(0,Z)-.16,ht(-sw/2,Z)-.16,ht(sw/2,Z)-.16);
  box(0,base,Z,sw,Y-base,run+.018,M.cream);trim(0,Y-.055,Z,sw+.10,.055,run+.025,M.cream);
  if(i%4===0)for(const side of [-1,1])trim(side*(sw/2-.12),Y,Z,.16,.76,.16,M.stone)
 }
 for(const side of [-1,1])beam(D,[side*(sw/2-.12),.76,ez],[side*(sw/2-.12),low+.76,ez+ext],.15,.15,M.gold);
 s.entrySteps=steps;
 function post(X,Z,h){box(X,0,Z,.62,.45,.62,M.stone);box(X,.45,Z,.34,h-.45,.34,M.oak);trim(X,h-.24,Z,.55,.24,.55,M.gold)}
 function arch(X,Y,Z,W,h){const R=W/2,cy=Y+h-R;trim(X-R-.11,Y,Z,.22,h-R,.15,M.cream);trim(X+R+.11,Y,Z,.22,h-R,.15,M.cream);
  for(let i=0;i<16;i++){const a=i*Math.PI/16,c=(i+1)*Math.PI/16;beam(D,[X+Math.cos(a)*R,cy+Math.sin(a)*R,Z],[X+Math.cos(c)*R,cy+Math.sin(c)*R,Z],.23,.18,i===7||i===8?M.gold:M.cream)}}
 // Actual openings, not decals over solid walls.
 function wall(Z,front,side=false){
  const len=side?d:w,opens=[];
  if(front)opens.push({x:0,w:dw,y:0,h:dh,door:true});
  for(const X of [-len*.29,len*.29])for(let j=0;j<floors;j++)opens.push({x:X,w:1.55,y:j*3.8+1.05,h:1.70});
  const es=[-len/2,len/2,...opens.flatMap(a=>[a.x-a.w/2,a.x+a.w/2])].sort((a,b)=>a-b),hs=[0,1.03,H,...opens.flatMap(a=>[a.y,a.y+a.h])].sort((a,b)=>a-b);
  function seg(b,X,Y,W,h,depth,m){if(side)p(b,Z,Y,X,depth,h,W,m);else p(b,X,Y,Z,W,h,depth,m)}
  for(let i=0;i<es.length-1;i++)for(let j=0;j<hs.length-1;j++){const a=es[i],b=es[i+1],lo=hs[j],hi=hs[j+1],X=(a+b)/2,Y=(lo+hi)/2;
   if(b-a<.01||hi-lo<.01||opens.some(o=>Math.abs(X-o.x)<o.w/2-.001&&Y>o.y+.001&&Y<o.y+o.h-.001))continue;
   seg(S,X,lo,b-a,hi-lo,t,lo<1.03?M.stone:M.plaster)}
  for(const a of opens){if(!side)arch(a.x,a.y,Z+(front?.22:-.22),a.w,a.h);if(a.door)continue;seg(S,a.x,a.y,a.w,a.h,.065,M.glass);seg(D,a.x,a.y-.12,a.w+.27,.13,.52,M.cream);seg(D,a.x,a.y,.08,a.h,.14,M.iron);seg(D,a.x,a.y+.83,a.w,.08,.14,M.iron)}
  for(const X of [-len/2+.25,-len*.15,len*.15,len/2-.25])seg(D,X,0,.18,H,.48,M.oak);
  for(let j=1;j<floors;j++)seg(D,0,j*3.8-.14,len,.24,.49,M.oak);
  seg(D,0,H-.25,len+.2,.25,.50,M.oak);
  if(!side)for(const sign of [-1,1]){const face=Z+(front?.22:-.22),a=sign*(w*.43),b=sign*(w*.37);beam(D,[a,.38,face],[b,1.03,face],.15,.16,M.oak);beam(D,[a,H-.32,face],[b,H-1.12,face],.16,.16,M.oak)}
 }
 if(floors){
  wall(d/2-t/2,true);wall(-d/2+t/2,false);wall(w/2-t/2,false,true);wall(-w/2+t/2,false,true);
  for(const X of [-w/2+.4,w/2-.4])for(const Z of [-d/2+.4,d/2-.4])post(X,Z,H);
  if(floors>1){
   const sx=-w/2+2.5,a=sx-1.13,b=sx+1.13,za=-4.45,zb=4.15;
   box((-w/2+a)/2,L-.25,0,a+w/2,.25,d-.7,M.oak);box((b+w/2)/2,L-.25,0,w/2-b,.25,d-.7,M.oak);
   box(sx,L-.25,(-d/2+.35+za)/2,2.26,.25,za+d/2-.35,M.oak);box(sx,L-.25,(zb+d/2-.35)/2,2.26,.25,d/2-.35-zb,M.oak);
   for(let i=0;i<20;i++){const Z=3.85-(i+.5)*.4,Y=(i+1)*L/20;box(sx,Y-.22,Z,1.98,.22,.412,M.oak);if(i%3===0)prop(sx+1.05,Y,Z,.09,.9,.09,M.iron,false)}
   box(sx,L-.22,-4.3,2.1,.22,.34,M.oak);
   for(const X of [a-.10,b+.10])box(X,L,-.15,.12,1,8.6,M.oak);
   box(sx,L,zb+.10,2.40,.95,.12,M.oak);
   s.stair={bottom:xyz(sx,0,4.35),top:xyz(sx,L,-4.85)};
   if(['inn-b','townhouse-b','barracks-b'].includes(id)){const Z=-d*.22;prop(w*.22,L,Z,w*.40,2.8,.16,M.plaster)}
  }
  // Curved tiled gable, closed upper shell and timber cornices.
  const W=w/2+.64,Q=d/2+.65,rise=id==='church-b'?4.8:Math.max(2.4,w*.20),Y=u=>H+rise*(1-u)+.42*u*u*u-.28*u*u,rm=['forge-b','foundry-b','tavern-b'].includes(id)?M.red:M.roof;
  for(const sign of [-1,1])for(let i=0;i<18;i++){const a=i/18,c=(i+1)/18,A=[sign*a*W,Y(a),-Q],B=[sign*a*W,Y(a),Q],C=[sign*c*W,Y(c),Q],E=[sign*c*W,Y(c),-Q];quad(S,A,B,C,E,rm);quad(S,E,C,B,A,rm);
   if(i%2===0)for(let j=0;j<Math.ceil(2*Q/1.4);j++){const Z=-Q+(j+.5)*2*Q/Math.ceil(2*Q/1.4);beam(D,[sign*a*W,Y(a)+.05,Z],[sign*c*W,Y(c)+.05,Z],.06,.06,M.oak)}}
  for(const Z of [-d/2,d/2])for(let i=0;i<36;i++){const A=-w/2+i*w/36,B=A+w/36,h=Math.min(Y(Math.abs(A)/W),Y(Math.abs(B)/W))-H;if(h>.015)box((A+B)/2,H,Z,B-A+.01,h,.30,M.plaster)}
  for(const Z of [-Q,Q])for(const sign of [-1,1])for(let i=0;i<18;i++)beam(D,[sign*i*W/18,Y(i/18),Z],[sign*(i+1)*W/18,Y((i+1)/18),Z],.21,.24,M.oak);
  trim(0,H+rise-.02,0,.28,.20,2*Q+.3,M.gold);
  if(['guild-b','town-hall-b','church-b','bank-b'].includes(id)){const Z=-d*.28;box(0,H+rise-.2,Z,4,3.2,4,M.stone);cyl(S,0,H+rise+3,Z,2.8,.18,3.2,M.roof,8);cyl(D,0,H+rise+6.1,Z,.13,.13,1.1,M.gold,8)}
  for(const side of [-1,1]){p(C,side*dw/4,.03,d/2,dw/2-.045,dh-.07,.16,M.oak);for(const Y of [.55,1.75])p(C,side*dw/4,Y,d/2+.10,dw/2-.10,.10,.08,M.iron);p(C,side*.13,1.25,d/2+.13,.10,.16,.10,M.gold);p(O,side*(dw/2-.04),.03,d/2-dw/4,.16,dh-.07,dw/2-.045,M.oak)}
 }else{
  for(const X of [-w/2+.5,w/2-.5])for(let j=0;j<5;j++)post(X,-d/2+1+j*(d-2)/4,4);
  for(const sign of [-1,1]){const A=[0,6.5,-d/2-.6],B=[0,6.5,d/2+.6],C=[sign*(w/2+.6),4,d/2+.6],E=[sign*(w/2+.6),4,-d/2-.6];quad(S,A,B,C,E,M.roof);quad(S,E,C,B,A,M.roof)}
 }
 // Distinct functional furniture; structural props and furnishings have physical surfaces.
 function chair(X,Y,Z,side=1){prop(X,Y+.43,Z,.48,.10,.48);for(const a of [-1,1])for(const b of [-1,1])prop(X+a*.18,Y,Z+b*.18,.08,.43,.08);prop(X,Y+.53,Z+side*.20,.46,.50,.07)}
 function table(X,Y,Z,W,Q,chairs=true){prop(X,Y+.8,Z,W,.12,Q);for(const a of [-1,1])for(const b of [-1,1])prop(X+a*(W/2-.12),Y,Z+b*(Q/2-.12),.12,.8,.12);if(chairs)for(const a of [-1,1])for(const b of [-.26,.26])chair(X+b*W,Y,Z+a*(Q/2+.65),a);for(let j=0;j<Math.ceil(W/.8);j++)cyl(I,X-W/2+.35+j*.68,Y+.93,Z,.105,.105,.045,M.cream,10)}
 function shelf(X,Y,Z,W,books=true){prop(X-W/2+.07,Y,Z,.14,2.4,.48);prop(X+W/2-.07,Y,Z,.14,2.4,.48);prop(X,Y,Z-.23,W,2.4,.08);for(let j=0;j<4;j++){const h=Y+.18+j*.61;prop(X,h,Z,W,.10,.53);for(let i=0;i<Math.floor((W-.15)/.26);i++){const xx=X-W/2+.2+i*.26;if(books)prop(xx,h+.10,Z,.17,.34+(i%3)*.045,.28,[M.red,M.green,M.blue,M.purple][(i+j)%4],false);else cyl(I,xx,h+.10,Z,.085,.075,.22+(i%3)*.04,[M.glass,M.green,M.gold,M.cream][(i+j)%4],10)}}}
 function bed(X,Y,Z){prop(X,Y,Z,1.3,.26,2.1);prop(X,Y+.26,Z,1.23,.19,2.02,M.linen);prop(X,Y+.44,Z+.22,1.20,.12,1.49,M.blue);prop(X,Y+.45,Z-.7,1.05,.14,.40,M.cream);prop(X,Y,Z-1.01,1.30,.85,.12)}
 function chest(X,Y,Z){prop(X,Y,Z,.94,.52,.55);prop(X,Y+.50,Z,.96,.16,.57);for(const a of [-1,1])prop(X+a*.28,Y+.04,Z+.29,.065,.58,.04,M.iron,false);prop(X,Y+.31,Z+.31,.16,.12,.05,M.gold,false)}
 function barrel(X,Y,Z,r=.38){cyl(S,X,Y,Z,r*.87,r,1,M.oak);for(const a of [.12,.77])cyl(I,X,Y+a,Z,r*1.035,r*1.035,.08,M.iron)}
 function rug(X,Y,Z,W,Q){prop(X,Y+.012,Z,W,.022,Q,M.purple,false);for(const a of [-1,1]){prop(X+a*(W/2-.11),Y+.038,Z,.10,.015,Q-.12,M.gold,false);prop(X,Y+.038,Z+a*(Q/2-.11),W-.12,.015,.10,M.gold,false)}}
 function lamp(X,Y,Z){prop(X,Y-.18,Z,.24,.18,.24,M.iron,false);prop(X,Y,Z,.20,.38,.20,M.glass,false);prop(X,Y+.38,Z,.28,.10,.28,M.iron,false);const top=floors>1&&Y<3.8?3.54:floors?H-.12:3.92;beam(I,[X,Y+.48,Z],[X,top,Z],.035,.035,M.iron);lamps.push(xyz(X,Y+.23,Z))}
 function counter(X,Y,Z,W){prop(X,Y,Z,W,1.02,.76);prop(X,Y+1.02,Z,W+.12,.10,.90,M.cream);for(let i=0;i<Math.floor(W/.65);i++)prop(X-W/2+.35+i*.65,Y+.16,Z+.4,.45,.65,.05,M.frieze,false)}
 function hearth(X,Y,Z){prop(X,Y,Z,2.25,.28,1.16,M.stone);prop(X-1,Y+.28,Z,.32,1.8,.85,M.stone);prop(X+1,Y+.28,Z,.32,1.8,.85,M.stone);prop(X,Y+1.68,Z,2.3,.34,1,M.stone);prop(X,Y+2.02,Z,1.24,1.35,.86,M.stone);for(let i=0;i<4;i++)cyl(I,X+(i-1.5)*.29,Y+.28,Z,.13,.03,.43+(i%2)*.18,M.fire,8);lamps.push(xyz(X,Y+.8,Z+.25));s.hearth=true}
 function mate(X,Y,Z){cyl(I,X,Y,Z,.045,.065,.075,M.oak);cyl(I,X,Y+.075,Z,.065,.052,.04,M.green);beam(I,[X+.012,Y+.1,Z],[X+.065,Y+.255,Z-.025],.013,.013,M.gold);s.mate=true}
 const A=w*.32,B=-d/2+1.3;
 if(id==='guild-b'){
  rug(0,0,0,6.4,9);counter(0,0,B+1.5,6.1);for(const side of [-1,1]){table(side*w*.28,0,1.2,3.2,1.2);table(side*w*.29,0,-3.1,3.2,1.2);shelf(side*w*.30,0,B,3.4)}
  table(w*.27,L,-d*.25,4.8,1.08);mate(w*.27+.45,L+.93,-d*.25+.12);shelf(w*.28,L,B,4.2);shelf(0,L,B,4);rug(0,L,2.5,5.6,4.2);chest(w*.35,L,d*.30);table(w*.28,L,2.8,2.6,1.1);hearth(w*.30,0,-d*.22)
 }else if(['tavern-b','inn-b'].includes(id)){
  counter(0,0,B+1.4,Math.min(6,w*.4));shelf(0,0,B,4,false);for(const X of [-A,A])for(const Z of [-2.1,2.4])table(X,0,Z,2.5,1.1);hearth(A,0,B+1.5);barrel(-A,0,B);mate(A,.93,2.4);
  if(floors>1){for(const X of [-w*.30,w*.30])for(const Z of [-d*.34,d*.28]){bed(X,L,Z);chest(X+1.3,L,Z)}table(0,L,2.3,2,1)}
 }else if(['forge-b','foundry-b'].includes(id)){
  hearth(-A,0,B+.9);prop(-A,0,-2.7,.85,.56,.85,M.stone);prop(-A,.56,-2.7,1.08,.23,.44,M.iron);prop(-A,.79,-2.7,.65,.15,.42,M.iron);
  table(A,0,B+1.7,3.2,1.15,false);for(let j=0;j<5;j++)beam(I,[A-1.2+j*.48,.94,B+1.7],[A-1.05+j*.48,1.18,B+1.55],.045,.045,M.iron);
  barrel(A,0,-1.4,.55);cyl(I,A,.96,-1.4,.49,.49,.04,M.blue);shelf(A,0,B,3,false);counter(A,0,3.2,3.5);chest(-A,0,3.1);
  if(id==='foundry-b'){cyl(S,-A,0,1.1,.8,.95,.80,M.iron);cyl(I,-A,.8,1.1,.78,.78,.045,M.fire)}
 }else if(id==='carpenter-b'){
  table(A,0,B+2.1,4,1.2,false);for(let j=0;j<6;j++)prop(A,0,-1.5+j*.48,2.5,.16,.28);shelf(-A,0,B,3,false);table(-A,0,-1.5,3.2,1.1,false);for(let j=0;j<4;j++)beam(I,[-A-1.1+j*.55,.94,-1.6],[-A-.85+j*.55,1.18,-1.4],.08,.055,M.iron);chest(A,0,3)
 }else if(['alchemy-b','shop-b','bank-b'].includes(id)){
  counter(0,0,B+1.7,Math.min(6,w*.46));for(const X of [-A,A])shelf(X,0,B,3,id==='bank-b');table(A,0,-1.6,2.3,1,false);table(-A,0,-1.6,2.3,1,false);
  if(id==='bank-b'){for(let j=0;j<3;j++)chest(A,0,1.4+j);rug(0,0,0,3.2,5.2)}else if(id==='alchemy-b'){for(let j=0;j<4;j++)cyl(I,A-.8+j*.5,.93,-1.6,.11,.075,.32,[M.green,M.glass,M.blue,M.purple][j]);for(let j=0;j<3;j++)barrel(-A,0,1.5+j*.9,.32)}
 }else if(id==='bakery-b'){
  hearth(-A,0,B+1.3);counter(0,0,B+2.4,4.6);table(A,0,-1.7,3,1.15,false);for(let j=0;j<5;j++)cyl(I,A-1+j*.46,.93,-1.7,.18,.16,.14,M.gold);shelf(A,0,B,3.3,false);barrel(-A,0,1)
 }else if(id==='church-b'){
  rug(0,0,0,2,d*.66);for(const sign of [-1,1])for(let j=0;j<5;j++){const Z=-d*.23+j*2.2;prop(sign*w*.24,0,Z,w*.30,.43,.55);prop(sign*w*.24,.43,Z+.22,w*.30,.55,.11)}prop(0,0,B+1.4,3.5,.98,1.3,M.cream)
 }else if(id==='town-hall-b'){
  rug(0,0,0,4.4,7.5);counter(0,0,B+1.6,6);for(const X of [-A,A]){shelf(X,0,B,3.6);table(X,0,-1.4,3.2,1.08);table(X,0,3.2,2.2,1.05)}mate(A,.93,3.2)
 }else if(id==='barracks-b'){
  counter(0,0,B+1.3,5);for(const X of [-A,A]){table(X,0,0,2.4,1);shelf(X,0,B,3.4,false);for(let j=0;j<3;j++){bed(X,L,-4+j*4);chest(X+1.35,L,-4+j*4)}}
 }else if(['townhouse-b','house-porch-b'].includes(id)){
  table(A,0,1.4,1.9,.95);hearth(A,0,B+1.1);shelf(-A,0,B,2);bed(-A,floors>1?L:0,B+3.1);chest(-A,floors>1?L:0,0);rug(0,0,0,2,2.8);mate(A,.93,1.4)
 }else if(id==='market-b'){
  for(const sign of [-1,1])for(const Z of [-d*.28,0,d*.28]){const X=sign*w*.31;counter(X,0,Z,3.5);for(const a of [-1,1])post(X+a*1.8,Z,2.7);prop(X,2.65,Z,3.9,.12,2.2,sign===1?M.green:M.purple,false);barrel(X+sign*2.1,0,Z,.35);chest(X-sign*.3,0,Z-1)}
 }
 for(const Z of [-d*.3,d*.3]){
  prop(0,floors>1?3.5:floors?H-.21:3.85,Z,w-.55,.22,.21,M.oak,false);
  if(floors>1)prop(0,H-.21,Z,w-.55,.22,.21,M.oak,false);
  for(const X of [-w*.27,w*.27]){lamp(X,2.55,Z);if(floors>1)lamp(X,L+2.5,Z)}
 }
 if(s.hearth&&floors){const X=w*.32,Z=-d*.34;const start=H-.05,top=H+Math.max(2.4,w*.20)+1.2;box(X,start,Z,1.15,top-start,1.25,M.stone);trim(X,top-.12,Z,1.42,.22,1.52,M.cream);trim(X,top+.10,Z,1.02,.25,1.12,M.dark)}
 // Real Spanish establishment signs; small canvas textures share the native renderer.
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=96;const ctx=canvas.getContext('2d');
 ctx.fillStyle='#37251c';ctx.fillRect(0,0,512,96);ctx.strokeStyle='#d9b777';ctx.lineWidth=5;ctx.strokeRect(6,6,500,84);ctx.fillStyle='#ffebbf';ctx.font='bold 32px Georgia';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(s.label,256,48,478);
 const signTex=art.texture(canvas);root.add(art.plate(signTex,xyz(floors?dw/2+2.25:0,floors?2.85:3.78,d/2+.32),4.2,.79,F));
 function crest(X,Y,Z,W,H){root.add(art.plate(art.phoenix,xyz(X,Y,Z),W,H,F))}
 if(floors){trim(0,dh+.22,d/2+.13,dw+1.6,.92,.14,M.purple);crest(0,dh+.68,d/2+.22,dw+1.35,.75);if(['guild-b','town-hall-b'].includes(id))for(const X of [-w*.30,w*.30]){trim(X,1.2,d/2+.16,1.65,2.65,.065,M.purple);crest(X,2.55,d/2+.21,1.44,1)}}
 const geo=S.geo(),dg=D.i.length?D.geo():null,ig=I.i.length?I.geo():null,primary=mesh(K,geo,mat,'HF710_SOLID_'+id);root.add(primary);
 const dm=dg?mesh(K,dg,mat,'HF710_TRIM_'+id):null,im=ig?mesh(K,ig,mat,'HF710_INTERIOR_'+id):null;if(dm)root.add(dm);if(im)root.add(im);
 const closed=C.i.length?mesh(K,C.geo(),mat,'HF710_DOOR_'+id):null,opened=O.i.length?mesh(K,O.geo(),mat,'HF710_OPEN_'+id):null;if(closed){root.add(closed,opened);opened.visible=false}
 root.updateMatrixWorld(true);
 s.entry={x,y:y+.04,z:z+F*(d/2-.8)};s.approach={x,y:y+low,z:z+F*(ez+ext)};
 return {site:s,root,primary,dm,im,closed,opened,geo,collider:null,doorCollider:null,open:false,triangles:[geo,dg,ig,closed?.geometry,opened?.geometry].filter(Boolean).reduce((a,v)=>a+v.index.count/3,0)}
}
function infrastructure(g,K,plan,mat,lamps){
 const H=(x,z)=>g.terrain.heightAt(x,z),parts=[];
 function part(name,b){const geo=b.geo(),root=new K.Group(),primary=mesh(K,geo,mat,'HF710_'+name);root.add(primary);root.updateMatrixWorld(true);const a=geo.boundingBox;return {site:{id:name,x:(a.min.x+a.max.x)/2,z:(a.min.z+a.max.z)/2},root,primary,geo,collider:null,triangles:geo.index.count/3}}
 function road(b,x0,z0,x1,z1,w){const L=Math.hypot(x1-x0,z1-z0);if(L<.01)return;const n=Math.ceil(L/2),ux=(x1-x0)/L,uz=(z1-z0)/L,v=(i,s)=>{const t=i/n,x=x0+(x1-x0)*t-uz*w/2*s,z=z0+(z1-z0)*t+ux*w/2*s;return [x,H(x,z)+.065,z]};for(let i=0;i<n;i++){const A=v(i,-1),B=v(i,1),C=v(i+1,1),D=v(i+1,-1);b.quad(A,B,C,D,M.paving);b.quad(D,C,B,A,M.paving)}}
 for(const bank of plan.banks){const b=new K.B(),x=bank.x,z=bank.z;
  for(const sign of [-1,1]){
   for(let j=-12;j<=12;j++){if(Math.abs(j)<=1)continue;const X=x+j*8,Z=z+sign*72,Y=Math.min(H(X-4,Z),H(X+4,Z),H(X,Z))-.18;b.box(X,Y,Z,8.04,5.4,1.4,M.stone);b.box(X,Y+5.4,Z,8.04,.42,1.8,M.cream);for(let k=-1;k<=1;k++)b.box(X+k*2.35,Y+5.82,Z,1.1,.82,1.3,M.stone)}
   for(let j=-8;j<=8;j++){if(j===0)continue;const Z=z+j*8,X=x+sign*100,Y=Math.min(H(X,Z-4),H(X,Z+4),H(X,Z))-.18;b.box(X,Y,Z,1.4,5.4,8.04,M.stone);b.box(X,Y+5.4,Z,1.8,.42,8.04,M.cream);for(let k=-1;k<=1;k++)b.box(X,Y+5.82,Z+k*2.35,1.3,.82,1.1,M.stone)}
  }
  for(const X of [x-100,x+100])for(const Z of [z-72,z+72]){const Y=H(X,Z)-.35;b.box(X,Y,Z,7,10.5,7,M.stone);b.box(X,Y+10.5,Z,7.6,.4,7.6,M.cream);for(const A of [-1,1])for(const C of [-1,1])b.box(X+A*2.9,Y+10.9,Z+C*2.9,1.25,1.05,1.25,M.stone)}
  for(const sign of [-1,1]){const Z=z+sign*72;for(const X of [x-14.5,x+14.5]){const Y=H(X,Z)-.2;b.box(X,Y,Z,4,8.8,4.4,M.stone);b.box(X,Y+8.8,Z,4.5,.4,4.9,M.cream);b.box(X,Y+9.2,Z,4.1,.75,4.5,M.roof)}const Y=Math.max(H(x-4,Z),H(x+4,Z),H(x,Z));b.box(x,Y+5.2,Z,25.2,1.25,1.6,M.stone);b.box(x,Y+6.45,Z,25.8,.3,1.9,M.gold)}
  road(b,x-100,z,x+100,z,7);road(b,x,z-72,x,z+72,24);
  for(const p of plan.plots.filter(p=>p.bank===(bank.side===-1?0:1))){const Z=p.approach.z;road(b,p.x,Z,p.x,z,3.8)}
  for(const X of [x-72,x-24,x+24,x+72]){const Y=H(X,z+5);b.box(X,Y,z+5,.16,3,.16,M.iron);b.box(X,Y+3,z+5,.38,.5,.38,M.glass);lamps.push([X,Y+3.25,z+5])}
  const X=x-12,Z=z-8,Y=H(X,Z);b.ring(X,Y+.45,Z,1.8,.4,.7,M.stone,'y',32);b.box(X-1.5,Y,Z,.18,2.6,.18,M.oak);b.box(X+1.5,Y,Z,.18,2.6,.18,M.oak);b.beam([X-1.5,Y+2.6,Z],[X+1.5,Y+2.6,Z],.22,.22,M.oak);
  parts.push(part(bank.side===-1?'muralla-norte':'muralla-sur',b))
 }
 const br=plan.bridge,{x,a,b:end,mid,level}=br,deck=z=>deckAt(br,z);
 const edges=[a,mid-65,mid-40,mid+40,mid+65,end].sort((a,b)=>a-b);
 for(let j=0;j<edges.length-1;j++){
  const b=new K.B(),from=edges[j],to=edges[j+1],n=Math.ceil((to-from)/2);
  for(let i=0;i<n;i++){
   const A=from+(to-from)*i/n,B=from+(to-from)*(i+1)/n,ya=deck(A),yb=deck(B),wa=halfAt(br,A),wb=halfAt(br,B);
   b.quad([x-wa,ya,A],[x-wb,yb,B],[x+wb,yb,B],[x+wa,ya,A],M.cream);
   b.quad([x+wa,ya-.8,A],[x+wb,yb-.8,B],[x-wb,yb-.8,B],[x-wa,ya-.8,A],M.stone);
   for(const sign of [-1,1]){
    b.quad([x+sign*wa,ya-.8,A],[x+sign*wb,yb-.8,B],[x+sign*wb,yb,B],[x+sign*wa,ya,A],M.stone);
    b.beam([x+sign*(wa-.25),ya+.95,A],[x+sign*(wb-.25),yb+.95,B],.26,.24,M.gold);
    if(i%2===0)b.box(x+sign*(wa-.28),ya,A,.46,.99,.46,M.cream);
    b.quad([x+sign*(wa-.22),ya,A],[x+sign*(wb-.22),yb,B],[x+sign*(wb-.22),yb+.80,B],[x+sign*(wa-.22),ya+.80,A],M.stone)
   }
   if(i%9===0){const Z=(A+B)/2,Y=deck(Z),w=halfAt(br,Z);
    for(const off of w>25?[-w*.65,0,w*.65]:[-6,6]){const bottom=H(x+off,Z)-.4;b.box(x+off,bottom,Z,w>25?5.5:4.2,Math.max(.4,Y-bottom-.78),3.4,M.stone);b.box(x+off,Y-1.18,Z,6.5,.4,4.4,M.cream)}
    for(const sign of [-1,1]){b.box(x+sign*(w-1.3),Y,Z,.19,3.4,.19,M.iron);b.box(x+sign*(w-1.3),Y+3.4,Z,.48,.52,.48,M.glass);lamps.push([x+sign*(w-1.3),Y+3.66,Z])}
   }
  }
  for(let Z=from+9;Z<to-8;Z+=18)for(const sign of [-1,1]){const off=halfAt(br,Z)*.63,cy=deck(Z)-7.3;for(let i=0;i<16;i++){const A=i*Math.PI/16,B=(i+1)*Math.PI/16;b.beam([x+sign*off,cy+6*Math.sin(A),Z+8*Math.cos(A)],[x+sign*off,cy+6*Math.sin(B),Z+8*Math.cos(B)],1.05,1.35,M.stone)}}
  parts.push(part('puente-fenix-'+j,b))
 }
 const f=new K.B();
 for(const Z of [mid-19,mid+19]){
  const X=x-23,Y=level;
  f.ring(X,Y+.34,Z,3.8,.72,.68,M.cream,'y',48);f.ring(X,Y+.75,Z,3.8,.18,.19,M.gold,'y',48);
  for(let i=0;i<48;i++){const A=i*TAU/48,B=(i+1)*TAU/48;f.quad([X,Y+.28,Z],[X+Math.cos(B)*3.42,Y+.28,Z+Math.sin(B)*3.42],[X+Math.cos(A)*3.42,Y+.28,Z+Math.sin(A)*3.42],[X,Y+.28,Z],M.blue)}
  f.column(X,Y,Z,.55,2.45,M.cream);f.ring(X,Y+2,Z,1.05,.26,.24,M.cream,'y',32);
  for(let i=0;i<8;i++){const A=i*TAU/8;for(let j=0;j<12;j++){const t=j/12,u=(j+1)/12,P=v=>[X+Math.cos(A)*(.65+2.2*v),Y+2.18+1.2*v-3.03*v*v,Z+Math.sin(A)*(.65+2.2*v)];f.beam(P(t),P(u),.055,.055,M.blue)}}
  for(const off of [-6,6]){f.box(X+off,Y,Z,.18,3.2,.18,M.iron);f.box(X+off,Y+3.2,Z,.42,.5,.42,M.glass);lamps.push([X+off,Y+3.45,Z])}
 }
 for(const Z of [mid-37,mid+37])for(const X of [x-33,x+33]){f.column(X,level,Z,.65,4.6,M.cream);f.box(X,level+4.6,Z,.75,.7,.75,M.glass);lamps.push([X,level+4.95,Z])}
 for(const Z of [mid-36,mid+36])f.box(x,level+.015,Z,70,.045,.22,M.gold);
 f.ring(x,level+.035,mid,7,.085,.045,M.gold,'y',72);
 parts.push(part('plaza-fuentes-fenix',f));br.fountains=2;
 br.samples=Array.from({length:41},(_,i)=>{const z=a+(end-a)*i/40;return {x,y:deck(z),z}});
 return parts
}
export function installArvelia(g,K){
 const plan=choose(g),W=g.world,pipe=g.pipe,mat=palette(g),lamps=[],art=nativeArt(g,K);
 const root=new K.Group();root.name='HIGHFLY_ARVELIA_NATIVE_P710';pipe.scene.add(root);
 const buildings=plan.plots.map(s=>building(g,K,s,mat,art,lamps)),parts=[...buildings,...infrastructure(g,K,plan,mat,lamps)];
 let loads=0,unloads=0,frame=0,active=0;
 function add(geo){const k=W.solids.length;W.addGeometry(geo.clone());return W.solids[k]}
 function drop(c){if(!c)return;const i=W.solids.indexOf(c);if(i>=0)W.solids.splice(i,1);c.bvh.geometry.dispose()}
 const distance=(b,x,z)=>{const a=b.geo.boundingBox;return Math.hypot(Math.max(a.min.x-x,0,x-a.max.x),Math.max(a.min.z-z,0,z-a.max.z))};
 function door(b){if(!b.closed)return;b.closed.visible=!b.open;b.opened.visible=b.open;
  if(b.doorCollider&&(!b.collider||b.doorColliderState!==b.open)){drop(b.doorCollider);b.doorCollider=null}
  if(b.collider&&!b.doorCollider){b.doorCollider=add((b.open?b.opened:b.closed).geometry);b.doorColliderState=b.open}
 }
 for(const b of parts){root.add(b.root);b.root.visible=false;b.primary.visible=false;pipe.shadows?.addCaster(b.primary,g.arch.depthMaterial,{dynamic:true,fixed:false})}
 function stream(x,z){for(const b of parts){const d=distance(b,x,z);b.root.visible=d<1050;b.primary.visible=b.root.visible;if(b.dm)b.dm.visible=d<180;if(b.im)b.im.visible=d<55;
  if(d<100&&!b.collider){b.collider=add(b.geo);loads++}else if(d>165&&b.collider){drop(b.collider);b.collider=null;unloads++}if(b.closed)door(b)}active=parts.filter(b=>b.collider).length}
 const old=W.stream.bind(W);W.stream=function(x,z,budget){old(x,z,budget);stream(x,z)};
 if(Array.isArray(pipe.lampList))for(const [x,y,z] of lamps)pipe.lampList.push({x,y,z,s:1.8,i:pipe.lampList.length,d:0});
 const regions=window.__hfP555Regions?.regions;if(Array.isArray(regions)&&!regions.some(a=>a.seed==='hf710-arvelia'))regions.push({seed:'hf710-arvelia',x:plan.cx,z:plan.banks[0].z,city:{name:'Arvelia',theme:'Ciudad del Fénix'}});
 const panel=document.createElement('div');panel.style.cssText='position:fixed;right:12px;top:62px;z-index:100081;background:#1b1630df;color:#ffe5b2;border:1px solid #ba9a61;border-radius:7px;padding:7px;font:600 11px system-ui;max-width:174px;pointer-events:auto';
 const title=document.createElement('div'),jump=document.createElement('button'),use=document.createElement('button'),status=document.createElement('div');title.textContent='ARVELIA · CIUDAD DEL FÉNIX';jump.id='hf710-travel';jump.textContent='Ir a Arvelia';use.id='hf710-door';use.hidden=true;status.style.cssText='font:10px system-ui;margin-top:3px';for(const b of [jump,use])b.style.cssText='width:100%;margin-top:4px;padding:6px;background:#382850;color:#ffe5b2;border:1px solid #b7985e;border-radius:5px';panel.append(title,jump,use,status);document.body.append(panel);
 let nearDoor=null,lastTravel=null;
 function travel(){const p=g.player;if(g.state!=='playing'||g.cine||p.state==='dead'||p.inCombat||!p.grounded){status.textContent='Aterrizá y salí del combate.';return false}
  const B={x:plan.bridge.x,z:plan.bridge.mid-28},V=p.pos.constructor;let a=null;
  search:for(const dx of [0,-3,3,-6,6,-10,10])for(const dz of [0,-2,2,-4,4]){const x=B.x+dx,z=B.z+dz,h=deckAt(plan.bridge,z);W.stream(x,z,8);const y=W.floorBelow(x,h+1.5,z,3.5);if(!Number.isFinite(y)||Math.abs(y-h)>.5)continue;let ok=true;for(let i=0;i<8;i++)if(W.raycast(new V(x,y+1,z),new V(Math.cos(i*TAU/8),0,Math.sin(i*TAU/8)),1.2)<1.15)ok=false;if(ok){a={x,y,z};break search}}
  if(!a){status.textContent='Llegada no segura.';W.stream(p.pos.x,p.pos.z,8);return false}
  const {x,y,z}=a;p.pos.set(x,y+.025,z);p.vel.set(0,0,0);p.yaw=0;p.viewY=p._viewY1=p.pos.y;p.fallStart=p.pos.y;p.airTime=0;p.speed=0;p.coyote=p.jumpBuffer=p.dodgeBuffer=0;p.grounded=true;p.lastSafe.copy(p.pos);p.setState('move');g.rig.snap(p);lastTravel=p.pos.toArray();status.textContent='Arvelia · misma escena';stream(x,z);return true
 }
 jump.onclick=travel;
 use.onclick=()=>{if(!nearDoor)return;const p=g.player,s=nearDoor.site;if(nearDoor.open&&Math.abs(p.pos.z-(s.z+s.facing*s.d/2))<.55&&Math.abs(p.pos.x-s.x)<1.9)return;nearDoor.open=!nearDoor.open;door(nearDoor);use.textContent=(nearDoor.open?'Cerrar · ':'Abrir · ')+s.label};
 pipe.onBeforeScene.push(()=>{mat.uniforms.uArveliaHeat.value=pipe.time??0;const p=g.player.pos;stream(p.x,p.z);if(++frame%15)return;panel.style.display=g.state==='playing'?'block':'none';nearDoor=buildings.find(b=>b.closed&&Math.hypot(p.x-b.site.x,p.z-(b.site.z+b.site.facing*b.site.d/2))<3.8&&Math.abs(p.y-b.site.y)<2);use.hidden=!nearDoor;if(nearDoor)use.textContent=(nearDoor.open?'Cerrar · ':'Abrir · ')+nearDoor.site.label;title.textContent='ARVELIA · '+Math.round(Math.hypot(p.x-plan.cx,p.z-plan.banks[0].z))+' m'});
 function state(){return {plots:plan.plots,banks:plan.banks,bridge:plan.bridge,triangles:parts.reduce((a,b)=>a+b.triangles,0),parts:parts.length,active,loads,unloads,lamps:lamps.length,registry:CATALOG.length,built:buildings.length,missing:plan.missing,siteSurvey:plan.diagnostics,lastTravel,treesInspected:plan.treesInspected,mates:plan.plots.filter(p=>p.mate).length,doors:buildings.filter(b=>b.closed).length,cityRoot:root.parent===pipe.scene}}
 function qaAudit(){if(!new URLSearchParams(location.search).has('hfqa'))throw Error('QA only');const rows=[];
  for(const b of buildings){const s=b.site;W.stream(s.x,s.z,8);const floor=W.floorBelow(s.x,s.y+.7,s.z,1.4),upper=s.floors>1?W.floorBelow(s.x,s.y+4.3,s.z,1.4):null;rows.push({id:s.id,floor,expected:s.y,upper,upperExpected:s.floors>1?s.y+3.8:null,door:!!b.closed,triangles:b.triangles,relief:s.relief})}
  const bridge=plan.bridge.samples.map(a=>{W.stream(a.x,a.z,8);return {...a,actual:W.floorBelow(a.x,a.y+.75,a.z,1.5)}});
  const gld=buildings.find(b=>b.site.id==='guild-b'),s=gld.site;W.stream(s.x,s.z,8);const V=g.player.pos.constructor,at=new V(s.x+.38,s.y+1.2,s.z+s.facing*(s.d/2+1.1)),dir=new V(0,0,-s.facing),closedHit=W.raycast(at,dir,2.1);gld.open=true;door(gld);const openHit=W.raycast(at,dir,2.1);gld.open=false;door(gld);
  // Walk the actual native Player up and back down the guild stair flight.
  const stair=s.stair,bottom=stair.bottom,top=stair.top,probe=new g.player.constructor(W);
  probe.spawn(bottom[0],bottom[1]+.025,bottom[2],0);probe.grounded=true;
  const input={move:{x:0,y:1},look:{x:0,y:0},held:new Set(),pressed:new Set()};
  const follow=t=>{let i=0;for(;i<2200&&Math.hypot(probe.pos.x-t[0],probe.pos.z-t[2])>.28;i++){W.stream(probe.pos.x,probe.pos.z,4);probe.update(1/60,input,Math.atan2(t[0]-probe.pos.x,t[2]-probe.pos.z));if(!Number.isFinite(probe.pos.y)||probe.state==='dead')break}return {actual:probe.pos.toArray(),target:t,frames:i,ok:Math.hypot(probe.pos.x-t[0],probe.pos.z-t[2])<.65&&Math.abs(probe.pos.y-t[1])<.60}};
  const up=follow(top),down=up.ok?follow(bottom):null;W.stream(g.player.pos.x,g.player.pos.z,8);
  const plaza=[];for(const X of [-34,-10,0])for(const Z of [-32,0,32]){const x=plan.cx+X,z=plan.bridge.mid+Z,y=plan.bridge.level;W.stream(x,z,8);plaza.push({x,z,y,actual:W.floorBelow(x,y+.6,z,1.2)})}
  return {rows,bridge,plaza,closedHit,openHit,stairs:{up,down},registry:CATALOG.length}
 }
 window.__hfArvelia={state,qaAudit,buildings,plan};console.log('HF710_ARVELIA '+JSON.stringify(state()));return window.__hfArvelia
}
