const TAU=Math.PI*2;
const M={stone:0,cream:1,gold:2,roof:3,paving:4,frieze:5,glass:6,dark:7,oak:8,plaster:9,purple:10,red:11,green:12,iron:13,fire:14,blue:15,linen:16};
export function palette(g){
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
export function nativeArt(g,K){
 const src=g.arch.material,noise=src.uniforms.uNoise.value;
 let proto=Object.getPrototypeOf(noise);
 while(proto&&!Object.prototype.hasOwnProperty.call(proto,'transformUv'))proto=Object.getPrototypeOf(proto);
 if(!proto)throw Error('Arvelia: native Texture constructor unavailable');
 const Texture=proto.constructor,Shader=src.constructor;
 function texture(image){const t=new Texture(image);t.colorSpace='srgb';t.generateMipmaps=true;t.needsUpdate=true;return t}
 const blank=document.createElement('canvas');blank.width=blank.height=2;
 const phoenix=texture(blank); // Original circular Library crest is not yet transferred; never substitute the old SVG.
 function plate(t,position,w,h,F){
  const b=new K.B();b.quad([-w/2,-h/2,0],[w/2,-h/2,0],[w/2,h/2,0],[-w/2,h/2,0],0);
  const geo=b.geo(),Attr=geo.attributes.position.constructor;geo.setAttribute('uv',new Attr(new Float32Array([0,0,1,0,1,1,0,1]),2));
  const material=new Shader({uniforms:{uArt:{value:t}},vertexShader:'out vec2 vArt; void main(){vArt=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',fragmentShader:'uniform sampler2D uArt; in vec2 vArt; void main(){vec4 c=texture(uArt,vArt);if(c.a<0.12)discard;gl_FragColor=vec4(c.rgb,1.0);}',glslVersion:src.glslVersion,side:2,depthWrite:true});
  const m=new K.Mesh(geo,material);m.position.set(...position);m.rotation.y=F===1?0:Math.PI;return m
 }
 return {texture,plate,phoenix}
}
function mesh(K,geo,mat,name){const m=new K.Mesh(geo,mat);m.name=name;m.frustumCulled=true;return m}
export function building(g,K,s,mat,art,lamps){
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
  const W=w/2+.85,Q=d/2+.9,rise=id==='guild-b'?6.5:id==='church-b'?4.8:Math.max(2.4,w*.20),Y=u=>H+rise*(1-u)+.42*u*u*u-.28*u*u,rm=['forge-b','foundry-b','tavern-b'].includes(id)?M.red:M.roof;
  for(const sign of [-1,1])for(let i=0;i<18;i++){const a=i/18,c=(i+1)/18,A=[sign*a*W,Y(a),-Q],B=[sign*a*W,Y(a),Q],C=[sign*c*W,Y(c),Q],E=[sign*c*W,Y(c),-Q];quad(S,A,B,C,E,rm);quad(S,E,C,B,A,rm);
   if(i%2===0)for(let j=0;j<Math.ceil(2*Q/1.4);j++){const Z=-Q+(j+.5)*2*Q/Math.ceil(2*Q/1.4);beam(D,[sign*a*W,Y(a)+.05,Z],[sign*c*W,Y(c)+.05,Z],.06,.06,M.oak)}}
  for(const Z of [-d/2,d/2])for(let i=0;i<36;i++){const A=-w/2+i*w/36,B=A+w/36,h=Math.min(Y(Math.abs(A)/W),Y(Math.abs(B)/W))-H;if(h>.015)box((A+B)/2,H,Z,B-A+.01,h,.30,M.plaster)}
  for(const Z of [-Q,Q])for(const sign of [-1,1])for(let i=0;i<18;i++)beam(D,[sign*i*W/18,Y(i/18),Z],[sign*(i+1)*W/18,Y((i+1)/18),Z],.21,.24,M.oak);
  trim(0,H+rise-.02,0,.28,.20,2*Q+.3,M.gold);
  if(['guild-b','town-hall-b','church-b','bank-b'].includes(id)){const Z=-d*.28;box(0,H+rise-.2,Z,4,3.2,4,M.stone);cyl(S,0,H+rise+3,Z,2.8,.18,3.2,M.roof,8);cyl(D,0,H+rise+6.1,Z,.13,.13,1.1,M.gold,8)}
  if(id==='guild-b'){for(const X of [-w*.42,w*.42]){box(X,0,d/2+1.2,1.1,.45,1.1,M.cream);box(X,.45,d/2+1.2,.68,H-.45,.68,M.cream);trim(X,H-.25,d/2+1.2,1.12,.25,1.12,M.gold)}trim(0,H-.5,d/2+.85,w+.7,.55,2.4,M.cream);trim(0,H+.05,d/2+.85,w+1.0,.16,2.6,M.gold);for(const X of [-w*.40,w*.40]){trim(X,H+.25,d/2+.8,.85,.7,.85,M.gold)}}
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
