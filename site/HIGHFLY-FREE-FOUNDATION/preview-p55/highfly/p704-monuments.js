// HIGHFLY original procedural monuments, inspired by MIT Monolith Wilds
// 02dbcd3e790c21861dfecb47f4d9e23cccee35ec. Native Unsung aMat, world-space
// geometry, exact solid surfaces. No donor engine or assets.
const M={stone:0,marble:1,gold:2,roof:3,paving:4,frieze:5,glass:6,dark:7},TAU=Math.PI*2;
export function buildSupreme(g,K,s,intersects){
 const {B,Mesh,Group}=K,b=new B(),d=new B(),{x,y,z,id,r}=s;
 const H=(X,Z)=>g.terrain.heightAt(x+X,z+Z)-y;
 const box=(X,Y,Z,w,h,l,m=M.stone,c=true)=>{if(w>0&&h>0&&l>0)(c?b:d).box(x+X,y+Y,z+Z,w,h,l,m)};
 const beam=(A,C,w,l,m=M.stone,c=true)=>(c?b:d).beam([x+A[0],y+A[1],z+A[2]],[x+C[0],y+C[1],z+C[2]],w,l,m);
 const ring=(X,Y,Z,R,w,l,m,axis='y',n=72,c=false)=>(c?b:d).ring(x+X,y+Y,z+Z,R,w,l,m,axis,n);
 function frustum(X,Y,Z,r0,r1,h,m=M.stone,n=12,c=true,cap=true){
  const a=c?b:d,pt=(i,R,T)=>[x+X+Math.cos(i*TAU/n)*R,y+Y+T,z+Z+Math.sin(i*TAU/n)*R];
  for(let i=0;i<n;i++){const A=pt(i,r0,0),B=pt(i,r1,h),C=pt(i+1,r1,h),D=pt(i+1,r0,0);a.quad(A,B,C,D,m);
   if(cap){a.quad([x+X,y+Y+h,z+Z],C,B,[x+X,y+Y+h,z+Z],m);a.quad([x+X,y+Y,z+Z],A,D,[x+X,y+Y,z+Z],m)}}
 }
 function column(X,Y,Z,R,h,m=M.stone,c=true){
  frustum(X,Y,Z,R*1.4,R*1.4,.3,M.marble,8,c);frustum(X,Y+.3,Z,R,R*.83,h-.9,m,12,c);frustum(X,Y+h-.6,Z,R*.83,R*1.35,.42,M.marble,8,c);frustum(X,Y+h-.18,Z,R*1.4,R*1.4,.18,M.gold,8,false);
 }
 function arch(X,Y,Z,w,h,depth,m=M.marble,axis='z',c=false){
  const p=t=>axis==='z'?[X+Math.cos(t)*w/2,Y+h*Math.sin(t),Z]:[X,Y+h*Math.sin(t),Z+Math.cos(t)*w/2];for(let i=0;i<16;i++)beam(p(i*Math.PI/16),p((i+1)*Math.PI/16),depth,depth,m,c);beam(p(Math.PI*.475),p(Math.PI*.525),depth*1.4,depth*1.4,M.gold,false)
 }
 function base(X,Z,w,l,top,mat=M.stone){
  let lo=Infinity;for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)lo=Math.min(lo,H(X+i*w/2,Z+j*l/2));box(X,lo-.35,Z,w,Math.max(.45,top-lo+.35),l,mat);box(X,top-.16,Z,w+.25,.16,l+.25,M.paving)
 }
 function groundTile(X,Z,w,l,mat=M.paving){const Y=Math.max(H(X-w/2,Z-l/2),H(X+w/2,Z-l/2),H(X-w/2,Z+l/2),H(X+w/2,Z+l/2),H(X,Z))+.10;box(X,Y-.22,Z,w,.22,l,mat)}
 function glyph(X,Y,Z,w,h,side=1){box(X,Y,Z,w,h,.16,M.frieze,false);for(let i=0;i<4;i++){const yy=Y+h*(i+.25)/4;box(X,yy,Z+side*.13,w*.68,.08,.12,M.gold,false);box(X+(i%2?-.21:.21)*w,yy,Z+side*.13,.12,h*.17,.12,M.gold,false)}}
 function tierTrim(W,L){for(const sign of [-1,1]){box(0,L,sign*W/2,W+1.2,.55,1.0,M.marble,false);box(sign*W/2,L,0,1.0,.55,W+1.2,M.marble,false);box(0,L+.56,sign*W/2,W+.9,.19,.65,M.gold,false);box(sign*W/2,L+.56,0,.65,.19,W+.9,M.gold,false)}}
 function floorHole(W,D,L,hx,za,zb){
  const l=hx-1.75,R=hx+1.75;
  box((-W/2+l)/2,L-.32,0,l+W/2,.32,D,M.paving);
  box((R+W/2)/2,L-.32,0,W/2-R,.32,D,M.paving);
  if(za>-D/2)box(hx,L-.32,(-D/2+za)/2,3.5,.32,za+D/2,M.paving);
  if(zb<D/2)box(hx,L-.32,(zb+D/2)/2,3.5,.32,D/2-zb,M.paving);
 }
 function flight(X,Y,start,end){const N=30,step=(end-start)/N;for(let i=0;i<N;i++){const zz=start+(i+.5)*step,yy=Y+(i+1)*.2;box(X,yy-.24,zz,3,.24,Math.abs(step)+.012,M.marble);for(const side of [-1,1])if(i%5===0)box(X+side*1.58,yy,zz,.12,.9,.12,M.gold,false)}}
 function rail(W,D,L){for(const side of [-1,1]){box(side*(W/2-.2),L,0,.25,1.05,D,M.dark);box(0,L,side*(D/2-.2),W,1.05,.25,M.dark);box(side*(W/2-.2),L+1.02,0,.33,.15,D,M.gold,false);box(0,L+1.02,side*(D/2-.2),W,.15,.33,M.gold,false)}}
 if(id==='temple'){
  // Retain the previously proven human-scale lower stairs and entrance.
  box(0,-(y-s.low)-.4,0,24,y-s.low+.4,28,M.stone);box(0,-.18,0,24.3,.18,28.3,M.paving);
  const len=12,N=40,dy=-H(0,14+len);for(let i=0;i<N;i++){const a=i/N,c=(i+1)/N;box(0,-dy*a-.32,14+len*(a+c)/2,5,.32,len/N+.015,M.paving)}
  for(const sign of [-1,1]){box(sign*(22/2-.45),0,0,.9,5.4,26,M.dark);box(sign*(22/4+5/4),0,26/2-.45,(22-5)/2,5.4,.9,M.stone);box(sign*(22/4+5/4),0,-26/2+.45,(22-5)/2,5.4,.9,M.stone)}
  box(0,4.3,12.55,5,1.1,.9,M.marble);
  for(const X of [-8,8])for(const Z of [-9,0,9])column(X,0,Z,.55,5.7,M.dark);
  floorHole(34,32,6,-5,-10.5,5.15);
  floorHole(44,40,12,5,-10.15,5.5);
  for(const X of [-15,15])for(const Z of [-13,-6,1,8,13])column(X,6,Z,.58,5.7);
  for(const X of [-20,20])for(const Z of [-16,-8,0,8,16])column(X,12,Z,.65,6);
  flight(-5,0,5,-10);flight(5,6,-10,5);rail(34,32,6);rail(44,40,12);
  for(const side of [-1,1]){box(side*3,0,11.8,.8,4,.8,M.gold,false);glyph(side*7,1,13,.8,2.6)}
  // Sixteen expanding 18 m tiers; 6 m human-scale sublevels connect the
  // hollow central core. No uniformly scaled stairs or solid interior.
  const levels=48,tiers=16;
  const width=i=>Math.max(44,18+264*Math.pow(Math.min(15,i)/15,1.5));
  for(let L=18;L<=levels*6;L+=6){
   const idx=L/6,ti=Math.min(15,Math.floor((idx-1)/3)),W=width(ti),main=idx%3===0;
   const D=main?W:Math.min(W,34+ti*3);
   const prev=idx%2===1?-5:5;
   floorHole(main?W:D,D,L,prev,prev===-5?-10.5:-10.15,prev===-5?5.15:5.5);
   flight(prev,L-6,prev===-5?5:-10,prev===-5?-10:5);
   rail(main?W:D,D,L);
   if(main){
    tierTrim(W,L-.88);
    // Different architectural rhythms: carved frieze, corbels, pendants and
    // contrasting stone galleries. Visual detail never narrows the stair core.
    for(const side of [-1,1])for(let j=-Math.floor(W/18);j<=Math.floor(W/18);j++){
     const U=j*8.6,edge=W/2-.55;
     box(U,L-1.9,side*edge,3.9,1.05,.35,ti%3===0?M.dark:M.frieze,false);
     box(U,L-2.15,side*edge,4.6,.18,.5,M.gold,false);
     box(side*edge,L-1.9,U,.35,1.05,3.9,ti%3===0?M.dark:M.frieze,false);
     if(j%3===0){frustum(U,L-4.2,side*(edge-.8),.24,1.05,2.25,M.dark,6,false);frustum(side*(edge-.8),L-4.2,U,.24,1.05,2.25,M.dark,6,false)}
    }
    // Sculpted tier cornice in three stepped bands; contrasting vertical insets.
    for(const side of [-1,1]){box(0,L-1.45,side*(W/2-.2),W+.5,.30,.75,M.dark,false);box(side*(W/2-.2),L-1.45,0,.75,.30,W+.5,M.dark,false)}
    for(let j=-Math.floor(W/22);j<=Math.floor(W/22);j++){const U=j*10.5;for(const side of [-1,1]){beam([U,L-4.8,side*(W/2-3.5)],[U,L-.9,side*(W/2-.6)],.85,.85,M.marble,false);box(U,L-1.55,side*(W/2+.25),1.1,.85,.23,M.gold,false)}}
    const next=Math.min(width(ti+1),282),half=W/2-2.4,bay=8,nb=Math.floor((W-8)/bay);
    if(L<levels*6)for(const side of [-1,1])for(let j=0;j<=nb;j++){
      const U=-nb*bay/2+j*bay;
      column(U,L,side*half,1.05,17.25,j%4===0?M.dark:M.stone);
      column(side*half,L,U,1.05,17.25,j%4===0?M.dark:M.stone);
      if(j<nb){arch(U+bay/2,L+11.6,side*half,6.6,4.7,.45,M.marble,'z');arch(side*half,L+11.6,U+bay/2,6.6,4.7,.45,M.marble,'x')}
      if(j%3===0){box(U,L+2,side*(half-.65),.8,1.6,.8,M.glass,false);box(side*(half-.65),L+2,U,.8,1.6,.8,M.glass,false)}
    }
    for(const X of [-1,1])for(const Z of [-1,1]){
     frustum(X*(W/2-2),L-5,Z*(W/2-2),.35,2.2,4.8,M.dark,6,false);
     frustum(X*(W/2-2),L-5.2,Z*(W/2-2),.45,.45,.25,M.gold,6,false);
     if(L<levels*6)beam([X*(W/2-4),L+7,Z*(W/2-4)],[X*(next/2-3),L+17.8,Z*(next/2-3)],2.2,2.2,M.stone)
    }
    if(ti%3===2){for(const side of [-1,1])for(let j=-2;j<=2;j++){box(j*8,L,side*(W/2-9),5,.7,3,M.marble);box(j*8,L+.7,side*(W/2-9),4.4,.35,2.4,M.roof,false)}}
   }
   // Central human-scale lit stair gallery.
   for(const X of [-10,10])for(const Z of [-12,0,12])if(L<levels*6){column(X,L,Z,.44,5.6,M.dark);box(X,L+2.7,Z+.7,.4,.75,.4,M.glass,false)}
  }
  const top=levels*6;
  for(const X of [-1,1])for(const Z of [-1,1]){column(X*125,top,Z*125,2.3,19,M.dark);frustum(X*125,top+19,Z*125,3,.15,10,M.gold,8,false)}
  for(let i=0;i<24;i++){const a=i*TAU/24;column(Math.cos(a)*22,top,Math.sin(a)*22,1.15,12)}ring(0,top+12,0,22,.75,.75,M.gold,'y',96);
  frustum(0,top,0,8,5,10,M.marble,16,true);frustum(0,top+10,0,5,.15,24,M.gold,16,false);
  ring(0,top+25,0,18,1,1,M.gold,'z',96);s.height=top+34;s.width=282;s.tiers=16;s.levels=48;s.steps=48*30;
  // Proven initial lower route plus two additional levels; all upper surfaces
  // are sampled independently by the QA runner.
  s.entry={x,z:z+14,y};s.route=[{x,z:z+13,y},{x:x-5,z:z+5,y},{x:x-5,z:z-11.2,y:y+6},{x:x+5,z:z-11.2,y:y+6},{x:x+5,z:z+6.3,y:y+12},{x:x-5,z:z+6.3,y:y+12},{x:x-5,z:z-11.2,y:y+18},{x:x+5,z:z-11.2,y:y+18},{x:x+5,z:z+6.3,y:y+24},{x,z:z+8,y:y+24}];
  s.floorSamples=Array.from({length:48},(_,i)=>({x:x+9,z:z+8,y:y+(i+1)*6}));
 }else if(id==='loom'){
  const R=280,C=R+20;ring(0,C,0,R,20,25,M.dark,'z',160,true);ring(0,C,0,R-12,4.0,27,M.marble,'z',160);ring(0,C,0,R+12,3.1,26,M.gold,'z',160);
  for(let i=0;i<64;i++){const a=i*TAU/64,P=[Math.cos(a)*R,C+Math.sin(a)*R,0];beam([Math.cos(a)*(R-12),C+Math.sin(a)*(R-12),-13],[Math.cos(a)*(R+12),C+Math.sin(a)*(R+12),-13],i%4===0?3:1.5,1.8,M.marble,false);if(i%4===0)box(P[0],P[1]-2.5,14,5,5,1.6,M.frieze,false)}
  s.interest=[{x,z:z+35,y:y+Math.max(H(-5,32),H(5,32),H(-5,38),H(5,38),H(0,35))+.10}];
  for(let i=0;i<160;i++){const a=i*TAU/160,A=[Math.cos(a)*R,C+Math.sin(a)*R,0];beam([Math.cos(a)*(R-7),C+Math.sin(a)*(R-7),-9],[Math.cos(a)*(R+7),C+Math.sin(a)*(R+7),-9],.8,.7,i%4?M.frieze:M.gold,false);if(i%5===0)box(A[0],A[1]-1.2,10,3.2,2.4,.8,M.glass,false)}
  for(let i=-65;i<=65;i++){const X=i*4.1,h=Math.sqrt((R-11)**2-X*X);beam([X,C-h,0],[X,C+h,0],i%5===0?.35:.15,.16,i%5===0?M.gold:M.frieze,false)}
  // Suspended woven stone tapestry with open gaps and repeated geometry.
  for(let i=-19;i<=19;i++)for(let j=0;j<18;j++)if((i*i+j*7)%11<7){const X=i*5,Y=C-170+j*8+9*Math.sin(i*.22);box(X,Y,0,4.4,6.8,1.0,(i+j)%5===0?M.gold:M.dark,false)}
  for(let i=-18;i<=18;i++){const X=i*12;groundTile(X,35,11.9,6);if(i%3===0){const h=H(X,49);column(X,h,49,1.2,9,M.dark);ring(X,h+8,49,1.8,.18,.18,M.gold,'z',24)}}
  // Alternating voussoirs and hanging strands, without duplicate ring geometry.
  for(let i=0;i<96;i++){const a=i*TAU/96,P=[Math.cos(a)*R,C+Math.sin(a)*R,0];beam([Math.cos(a)*(R-10),C+Math.sin(a)*(R-10),-13.5],[Math.cos(a)*(R+10),C+Math.sin(a)*(R+10),-13.5],i%8===0?2.2:.48,.45,i%8===0?M.gold:M.marble,false);if(i%8===0)box(P[0],P[1]-2,15,4,4,.6,M.glass,false)}
  s.height=580;s.diameter=560;s.threads=131;
 }else if(id==='wardens'){
  // Five distinct bent colossi; courses, articulated limbs and architectural
  // window/frieze details, foundations matched separately to the shoreline.
  for(let i=0;i<5;i++){const X=(i-2)*106,Z=18+Math.abs(i-2)*19,Y=H(X,Z),h=95-Math.abs(i-2)*8,bow=.23+i*.12;
   base(X,Z,47,54,Y+.45);for(const sign of [-1,1]){
    beam([X+sign*12,Y+4,Z+11],[X+sign*12,Y+26,Z-14],15,17,M.dark);
    beam([X+sign*12,Y+26,Z-14],[X+sign*11,Y+42,Z-8],16,14,M.stone);
    beam([X+sign*24,Y+h*.59,Z],[X+sign*18,Y+10,Z+24],12,14,M.stone);
    for(let k=0;k<7;k++){const f=k/7;box(X+sign*(18+6*f),Y+10+(h*.59-10)*f,Z+24*(1-f),13.4,.65,15.4,M.marble,false)}
    box(X+sign*17,Y+2,Z+26,15,4.2,17,M.marble);
   }
   for(let j=0;j<18;j++){const f=j/18,yy=Y+29+j*(h-40)/18,zz=Z+bow*f*f*48;const W=30+Math.sin(f*Math.PI)*17;box(X,yy,zz,W,(h-40)/18+.04,23,M.stone);box(X,yy+(h-40)/18-.35,zz,W+1.4,.4,24.2,M.marble,false);if(j%3===0){for(const side of [-1,1]){box(X+side*W*.28,yy+.4,zz-12,3.5,2.2,.3,M.glass,false);glyph(X,yy+.4,zz-12.4,2.0,2.1,-1)}}}
   const headY=Y+h-8-i*1.8,headZ=Z+bow*48+10;
   // Silhouette changes at shoulders, neck and face: masonry bands and
   // inset eye/visor reliefs instead of an undifferentiated cube.
   for(const side of [-1,1]){
    frustum(X+side*19,Y+h*.49,Z+bow*18,9.5,6.5,13,M.stone,10,true);
    frustum(X+side*19,Y+h*.49+12.8,Z+bow*18,7,7.8,.7,M.marble,10,false);
    beam([X+side*9,Y+h*.43,Z-12],[X+side*13,Y+h*.7,Z+bow*26-10],1.3,2.2,M.dark,false);
    for(let j=0;j<5;j++)box(X+side*(9+j*1.2),Y+4+j*.15,Z+34,1.1,2.1,7.8,M.marble,false)
   }
   frustum(X,headY-4,headZ-4,7.8,9.1,5,M.marble,10,false);frustum(X,headY,headZ,10,11,15,M.dark,12,true);frustum(X,headY+15,headZ,11,7,5,M.stone,8,true);box(X,headY+5,headZ+10.2,11,.55,.4,M.gold,false);box(X,headY+2,headZ+9.8,2.0,8,.5,M.frieze,false);
   // Layered breastplate, crown ridge and articulated cheek planes.
   for(const side of [-1,1]){
    beam([X+side*15,headY+4,headZ-3],[X+side*7,headY+1,headZ+10],2.2,2.8,M.marble,false);
    beam([X+side*6,headY+10,headZ+10],[X+side*9,headY+8,headZ+6],.8,.9,M.gold,false);
    for(let k=0;k<6;k++){const f=k/6,yy=Y+31+f*(h-43),zz=Z+bow*f*f*48;box(X+side*(13+f*4),yy,zz+12,5.2,1.1,1.1,M.frieze,false)}
   }
   frustum(X,headY+20,headZ,7,4,1.6,M.gold,8,false);
   for(let j=0;j<10;j++)groundTile(X+(j%2?6:-6),Z+35+j*5,5.8,4.9);
  }s.height=115;s.count=5;s.interest=[{x,z:z+72,y:y+H(0,72)}];
 }else if(id==='observatory'){
  // Actual native estuary, dome springs near water and opens into a dry deck.
  const R=118;frustum(0,-3,0,127,124,3,M.dark,96,true);ring(0,.0,0,R+5,3.5,3.5,M.marble,'y',128,true);
  for(let i=0;i<32;i++){const a=i*TAU/32;column(Math.cos(a)*R,-2,Math.sin(a)*R,2.2,27,M.dark);if(i%4!==1){for(let j=0;j<24;j++){if((i*7+j)%23===0)continue;const p=t=>[Math.cos(a)*R*Math.cos(t)+12*Math.sin(t),25+R*Math.sin(t)*.84,Math.sin(a)*R*Math.cos(t)];beam(p(j*Math.PI/48),p((j+1)*Math.PI/48),2.8,3.1,M.marble)}}}for(let j=1;j<5;j++){const t=j*Math.PI/12;ring(12*Math.sin(t),25+R*Math.sin(t)*.84,0,R*Math.cos(t),1.1,1.1,M.gold,'y',128)}
  // Broken shell sectors retain the silhouette of a drowned dome.
  const shell=(a,t)=>[x+Math.cos(a)*R*Math.cos(t)+12*Math.sin(t),y+25+R*Math.sin(t)*.84,z+Math.sin(a)*R*Math.cos(t)];
  for(let i=0;i<64;i++)for(let j=0;j<15;j++){if((i>9&&i<21)||(i>38&&i<45&&j>4)||((i*13+j*7)%19<4)||j>11)continue;const a=i*TAU/64,A=(i+1)*TAU/64,t=j*Math.PI/32,T=(j+1)*Math.PI/32;d.quad(shell(a,t),shell(a,T),shell(A,T),shell(A,t),j%4===0?M.frieze:M.stone)}
  ring(0,25,0,R,5,5,M.marble,'y',128,true);ring(0,27,0,R,1.1,5.2,M.gold,'y',128);
  frustum(0,0,0,31,30,4,M.paving,48,true);ring(0,7,0,24,1.7,2,M.gold,'z',96);
  beam([-42,11,-24],[43,65,27],9,11,M.dark);for(let i=0;i<12;i++){const f=i/12;ring(-42+85*f,11+54*f,-24+51*f,5+i*.45,.5,.6,M.gold,'x',24)}
  for(let j=0;j<16;j++)box(0,0,127+j*2.3,5,.45,2.32,M.paving);
  s.height=126;s.diameter=236;s.entry={x,z:z+142,y:y+.45};s.interest=[{x:x+16,z:z+6,y:y+4},{x:x-16,z:z+6,y:y+4}];
 }else if(id==='stair'){
  // Human-scale 0.17m rise / 0.34m run. Continuous expanding spiral to
  // a colossal door, not a blown-up 120-step decorative model.
  const N=4118,run=.34,rise=.17,R0=24,k=19/TAU,w=6.2;let angle=0,rr=R0;
  base(R0,0,14,15,Math.max(0,H(R0,0)+.12));const baseY=Math.max(0,H(R0,0)+.12);
  function point(a,R,Y){return [x+Math.cos(a)*R,y+Y,z+Math.sin(a)*R]}
  for(let i=0;i<N;i++){const da=run/rr,nr=rr+k*da,aa=angle+da,Y=baseY+(i+1)*rise,prevY=Y-rise;
   const A=point(angle,rr-w/2,Y),B=point(aa,nr-w/2,Y),C=point(aa,nr+w/2,Y),D=point(angle,rr+w/2,Y);
   b.quad(A,B,C,D,M.marble);b.quad(point(angle,rr+w/2,prevY),point(angle,rr-w/2,prevY),A,D,M.stone);
   if(i%18===0){const span=Math.min(18,N-i),aa2=angle+da*span,rr2=rr+k*da*span;for(const side of [-1,1])beam([Math.cos(angle)*(rr+side*(w/2-.22)),Y-.36,Math.sin(angle)*(rr+side*(w/2-.22))],[Math.cos(aa2)*(rr2+side*(w/2-.22)),Y+rise*span-.36,Math.sin(aa2)*(rr2+side*(w/2-.22))],.38,.58,M.dark,false)}
   if(i%12===0){const u=[Math.cos(angle)*(rr+w/2+.12),Y,Math.sin(angle)*(rr+w/2+.12)];box(u[0],Y,u[2],.2,1.2,.2,M.gold,false)}
   if(i%6===0)beam([Math.cos(angle)*(rr+w/2+.12),Y+.95,Math.sin(angle)*(rr+w/2+.12)],[Math.cos(angle+da*6)*(rr+k*da*6+w/2+.12),Y+rise*6+.95,Math.sin(angle+da*6)*(rr+k*da*6+w/2+.12)],.2,.2,M.dark,false);
   if(i%150===0&&i<N-800){const X=Math.cos(angle)*(rr-4.8),Z=Math.sin(angle)*(rr-4.8),lo=H(X,Z);if(Y>lo+1){frustum(X,lo-.2,Z,1.3,.72,Y-lo+.2,M.dark,8,true);beam([X,Y-.2,Z],[Math.cos(angle)*rr,Y-.2,Math.sin(angle)*rr],1.2,1.2,M.stone)}}
   angle=aa;rr=nr;
  }
  const X=Math.cos(angle)*rr,Z=Math.sin(angle)*rr,Y=baseY+N*rise;box(X,Y-.35,Z,11,.35,11,M.paving);for(const s of [-1,1])column(X+s*3.7,Y,Z,1.2,15,M.dark);arch(X,Y+9,Z,7.4,5.5,1.1,M.gold,'z',true);box(X,Y+14.5,Z,11,.8,3,M.marble);
  // Monumental threshold: decorative closed slab, adjacent clear archive platform.
  box(X,Y+.3,Z+.35,5.8,8.8,.38,M.dark,false);box(X,Y+.6,Z+.58,.20,8.1,.18,M.gold,false);for(let j=0;j<5;j++)box(X,Y+1.4+j*1.4,Z+.59,4.8,.11,.18,M.frieze,false);
  s.height=Y+15;s.steps=N;s.rise=rise;s.run=run;s.entry={x:x+R0,z,y:y+baseY};s.interest=[{x:x+X,z:z+Z+2,y:y+Y},{x:x+X,z:z+Z-2,y:y+Y}];
 }else if(id==='choir'){
  const n=280;let placed=0;for(let i=0;i<n;i++){const a=i*2.399963229728653,rr=78+Math.sqrt(i/n)*352,X=Math.cos(a)*rr,Z=Math.sin(a)*rr,ground=H(X,Z);if(y+ground<1.5||intersects(x+X,z+Z,4))continue;
   const h=10+80*(1-rr/480)+12*(.5+.5*Math.sin(i*2.3)),w=3.4+3.4*Math.sin(i*1.4)**2;
   frustum(X,ground-.18,Z,w,w*.92,.9,M.marble,6,true);frustum(X,ground+.7,Z,w*.62,w*.36,h,M.dark,5,true);
   for(let j=0;j<3;j++){box(X,ground+h*(j+1)/4,Z,w*1.1,.28,w*1.1,M.gold,false)}
   glyph(X,ground+3,Z+w*.65,w*.42,Math.min(8,h*.33));if(i%3===0){frustum(X,ground+h+.65,Z,w*.36,w*.12,2.2,M.marble,5,false);box(X,ground+1.1,Z+w*.7,w*.8,.24,.55,M.frieze,false)}placed++;
  }
  // Tiered amphitheatre embedded on the central mesa, not a flat region pad.
  const G=Math.max(H(0,0),H(18,0),H(-18,0),H(0,18),H(0,-18))+.2;
  frustum(0,G-1,0,34,34,1,M.paving,96,true);
  for(let j=0;j<12;j++){const R=35+j*3.2;ring(0,G+j*.7,0,R,3.0,.7,M.marble,'y',96,true)}
  frustum(0,G+14,0,0.5,8,12,M.dark,12,false);frustum(0,G+26,0,8,.3,14,M.marble,12,false);ring(0,G+27,0,13,.35,.35,M.gold,'y',96);
  for(let i=0;i<110;i++){const a=i*.14,rr=85+i*3.1,X=Math.cos(a)*rr,Z=Math.sin(a)*rr;if(y+H(X,Z)>1.5)groundTile(X,Z,3,3)}
  s.height=100;s.count=placed;s.interest=[{x:x+12,z:z+6,y:y+G},{x:x-12,z:z+6,y:y+G}];
 }else if(id==='needles'){
  let count=0;const towers=[];for(let ix=-9;ix<=9;ix++)for(let iz=-9;iz<=9;iz++){const X=ix*33+7*Math.sin(iz*3.1),Z=iz*33+7*Math.cos(ix*2.1),R=Math.hypot(X,Z);if(R>335)continue;const G=H(X,Z);if(y+G<1.5||intersects(x+X,z+Z,6.8))continue;
   const v=[H(X-5,Z-5),H(X+5,Z-5),H(X-5,Z+5),H(X+5,Z+5)];if(Math.max(...v)-Math.min(...v)>8)continue;
   const h=30+130*(1-R/370)*(.65+.35*Math.sin(ix*2.3+iz*5.1)**2),W=3+2*Math.sin(ix*1.7+iz*2.1)**2;const baseY=Math.max(G,...v)+.18;
   base(X,Z,2*W+3,2*W+3,baseY);for(const A of [-1,1])for(const C of [-1,1])column(X+A*W*.65,baseY,Z+C*W*.65,.5,5.5,M.dark);
   frustum(X,baseY+5.5,Z,W*.85,W*.4,h-5.5,M.stone,8,true);
   for(let j=1;j<=Math.floor(h/8);j++){const f=j*8/h,R=W*(.85-.45*f);frustum(X,baseY+j*8-.4,Z,R*1.3,R*1.22,.65,j%3?M.marble:M.gold,8,false);for(const side of [-1,1])box(X,baseY+j*8+1.1,Z+side*(R+.03),.7,2.2,.18,M.glass,false)}
   frustum(X,baseY+h,Z,W*.55,.1,8,M.dark,8,false);if((ix+iz)%3===0){frustum(X,baseY+h-1,Z,W*.78,W*.62,.65,M.gold,8,false);for(let j=0;j<4;j++){const a=j*TAU/4;beam([X+Math.cos(a)*W*.63,baseY+h*.48,Z+Math.sin(a)*W*.63],[X+Math.cos(a)*W*.43,baseY+h*.9,Z+Math.sin(a)*W*.43],.23,.28,M.frieze,false)}}towers.push({X,Z,baseY,h});count++;
  }
  for(let i=0;i<towers.length;i+=4){const a=towers[i],c=towers.find(t=>Math.hypot(t.X-a.X,t.Z-a.Z)>26&&Math.hypot(t.X-a.X,t.Z-a.Z)<43&&Math.abs(t.baseY-a.baseY)<4);if(!c)continue;const Y=Math.max(a.baseY,c.baseY)+10;beam([a.X,Y,a.Z],[c.X,Y,c.Z],3.0,.6,M.paving);beam([a.X,Y+1.25,a.Z+1.4],[c.X,Y+1.25,c.Z+1.4],.18,.18,M.gold,false)}
  s.height=170;s.count=count;s.interest=[{x,z,y:y+H(0,0)}];
 }else if(id==='span'){
  // Survey actual cross-section; choose axis joining the higher banks.
  let best=null;for(let i=0;i<24;i++){const a=i*Math.PI/24,ux=Math.cos(a),uz=Math.sin(a),A=H(-285*ux,-285*uz),C=H(285*ux,285*uz),middle=H(0,0),score=Math.min(A,C)-middle-Math.abs(A-C)*.5;if(!best||score>best.score)best={a,ux,uz,A,C,score}}
  const {ux,uz,A,C}=best,L=570;const point=(t,o,Y)=>[ux*t-uz*o,Y,uz*t+ux*o];
  const deck=t=>{const f=(t+285)/L;return A+(C-A)*f+2.3+Math.sin(Math.PI*f)*Math.max(8,best.score*.2)};
  for(let i=0;i<190;i++){const t=-285+i*3,u=t+3;beam(point(t,0,deck(t)-.45),point(u,0,deck(u)-.45),7,.95,M.paving);
   if(i%3===0)for(const side of [-1,1])beam(point(t,side*3.8,deck(t)+.75),point(t+9,side*3.8,deck(t+9)+.75),.35,.35,M.gold,false);
   if(i%7===0){const Y=deck(t),X=ux*t,Z=uz*t,lo=H(X,Z);if(Y>lo+1)frustum(X,lo-.25,Z,2.3,1.2,Y-lo+.25,M.dark,8,true);
    for(const side of [-1,1]){beam(point(t,side*4,Y),point(t,side*13,Y+14),2.1,2.1,M.marble);beam(point(t,side*13,Y+14),point(t,0,Y+24),2.1,2.1,M.marble)}
    for(const side of [-1,1]){beam(point(t,side*4.4,Y+.5),point(t,side*10.5,Y+7),1.0,1.2,M.gold,false);beam(point(t,side*10.5,Y+7),point(t,side*13.2,Y+14),1.1,1.3,M.marble,false)}beam(point(t-2,0,Y+24),point(t+4,0,Y+24),3.0,4.5,M.dark);frustum(X,Y+23,Z,2.1,.3,4,M.gold,6,false);
   }
  }
  for(const t of [-285,285]){const a=point(t,0,deck(t));for(const side of [-1,1]){const P=point(t,side*6,deck(t));column(P[0],P[1],P[2],2.0,16,M.dark)}arch(a[0],a[1]+10,a[2],12,5,1.2,M.marble,'z')}
  s.height=Math.max(A,C)+30;s.length=L;s.axis=best.a;s.crossingRelief=best.score;const P=point(-270,0,deck(-270));s.interest=[{x:x+P[0],z:z+P[2],y:y+P[1]}];
 }else if(id==='orrery'){
  const radii=[345,270,210,155,112,80],Y=355;
  for(let j=0;j<radii.length;j++){const R=radii[j],tilt=.35+j*.26,yaw=j*1.13,point=(a,r)=>{const u=Math.cos(a)*r,v=Math.sin(a)*r;return [u*Math.cos(yaw)-v*Math.cos(tilt)*Math.sin(yaw),Y+v*Math.sin(tilt),u*Math.sin(yaw)+v*Math.cos(tilt)*Math.cos(yaw)]};
   for(let i=0;i<144;i++){const a=i*TAU/144,c=(i+1)*TAU/144;beam(point(a,R),point(c,R),j===0?10:5,j===0?13:7,j%2?M.marble:M.dark,true);beam(point(a,R-4),point(c,R-4),1.2,1.2,M.gold,false);if(i%12===0){const P=point(a,R);frustum(P[0],P[1]-2,P[2],2,3.3,6,M.marble,8,false)}}
  }
  // Engraved radial dial and central spherical core.
  for(let i=0;i<24;i++){const a=i*TAU/24,X=Math.cos(a)*52,Z=Math.sin(a)*52,G=H(X,Z);beam([X,G+.25,Z],[Math.cos(a)*63,H(Math.cos(a)*63,Math.sin(a)*63)+.25,Math.sin(a)*63],.45,.3,M.gold,false)}
  for(let i=0;i<24;i++){const a=-Math.PI/2+i*Math.PI/24,c=a+Math.PI/24;frustum(0,Y+50*Math.sin(a),0,50*Math.cos(a),50*Math.cos(c),50*(Math.sin(c)-Math.sin(a)),i%5===0?M.frieze:M.dark,48,false,false)}
  for(let i=0;i<12;i++){const a=i*TAU/12,X=Math.cos(a)*69,Z=Math.sin(a)*69,G=H(X,Z);column(X,G,Z,2.7,13,M.dark);ring(X,G+12,Z,3.7,.35,.35,M.gold,'z',32)}
  s.height=Y+345;s.diameter=690;s.rings=6;s.interest=[{x,z,y:y+H(0,0)}];
 }else if(id==='cloister'){
  // Find downhill direction and build the cliff facade outside the actual
  // terrain, retaining the native mesa. No buried flat honeycomb wall.
  let best=null;for(let i=0;i<32;i++){const a=i*TAU/32,u=Math.cos(a),v=Math.sin(a),h=H(u*170,v*170),hi=H(u*35,v*35),drop=hi-h;if(!best||drop>best.drop)best={a,u,v,h,hi,drop}}
  const {u,v}=best,side=(t,o,Y)=>[u*o-v*t,Y,v*o+u*t],W=400,NX=40,NY=16,R=4.8;
  let cells=0;for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){
   const t=(i-(NX-1)/2)*9.6+(j%2)*4.8,o=155,base=best.h+5+j*8.35;
   const P=side(t,o,base),back=side(t,o-3.0,base),ground=H(P[0],P[2]);if(base<ground+.5)continue;
   function pt(a){return side(t+Math.cos(a)*R,o,base+Math.sin(a)*R)}
   for(let k=0;k<6;k++)beam(pt(k*TAU/6),pt((k+1)*TAU/6),.8,3.2,M.marble);
   beam(side(t-3.1,o-1.1,base-3.7),side(t+3.1,o-1.1,base-3.7),3,.45,M.paving);
   box(back[0],base-.6,back[2],.55,1.1,.55,M.glass,false);if(i%4===0&&j%2===0){const Q=side(t,155.8,base+3.9);box(Q[0],Q[1],Q[2],.65,.22,.65,M.gold,false)}
   if(j%4===0&&i%5===0)beam(side(t,o-2.5,base-3.2),side(t,o-15,base-6.4),1.1,1.1,M.dark);
   cells++;
  }
  for(let j=0;j<4;j++){const Y=best.h+6+j*33.4;beam(side(-195,159,Y),side(195,159,Y),3.2,.6,M.paving);beam(side(-195,160.5,Y+1),side(195,160.5,Y+1),.2,.2,M.gold,false)}
  s.height=NY*8.35;s.width=W;s.cells=cells;s.cliffDrop=best.drop;const P=side(0,159,best.h+6+.3);s.interest=[{x:x+P[0],z:z+P[2],y:y+P[1]}];
 }else if(id==='isles'){
  const specs=[[0,0,114,340],[-165,85,62,270],[170,-65,56,385],[-85,-180,48,310],[120,166,45,415],[225,110,37,455],[-225,-90,42,295],[48,-255,29,440]];
  for(let i=0;i<specs.length;i++){const [X,Z,R,Y0]=specs[i],Y=Math.max(Y0,H(X,Z)+175),depth=R*1.65,n=18;
   const center=(t)=>[X+Math.sin(t*2.6+i)*R*.12,Z+Math.cos(t*2.1+i)*R*.08];
   // Multi-band tapered stone underside and actual walkable caps.
   for(let j=0;j<7;j++){const t=j/7,u=(j+1)/7,a=center(t),c=center(u),r0=R*Math.max(.035,Math.pow(t,1.24)),r1=R*Math.pow(u,1.24);frustum((a[0]+c[0])/2,Y-depth+depth*t,(a[1]+c[1])/2,r0,r1,depth/7,M.dark,n,true,false)}
   frustum(X,Y,Z,R,R*.97,2.2,M.stone,40,true);frustum(X,Y+2.2,Z,R*.97,R*.97,.6,M.paving,40,true);
   const h=i===0?32:14;for(let j=0;j<12;j++){const a=j*TAU/12;column(X+Math.cos(a)*R*.43,Y+2.8,Z+Math.sin(a)*R*.43,1.2,h,M.marble);if(j%2===0)arch(X+Math.cos(a)*R*.43,Y+2.8+h-4,Z+Math.sin(a)*R*.43,5,3,.6,M.gold)}
   ring(X,Y+2.8+h,Z,R*.43,1.1,1.1,M.marble,'y',72,true);frustum(X,Y+2.8+h,Z,R*.21,.2,12,M.roof,12,false);
   for(let j=0;j<16;j++)ring(X+R*.4,Y-depth*.55-j*2.4,Z,1.2,.18,.24,M.gold,'z',12);
   for(let k=0;k<7;k++){const a=k*TAU/7+i*.8,X0=X+Math.cos(a)*R*.82,Z0=Z+Math.sin(a)*R*.82;beam([X0,Y+.5,Z0],[X0-Math.cos(a)*R*.21,Y-R*.62,Z0-Math.sin(a)*R*.21],1.5,2.1,M.dark,false);frustum(X0,Y+2.8,Z0,1.4,1.1,3.4,M.stone,6,false)}
  }
  s.height=480;s.count=8;s.interest=[{x:x+12,z:z+12,y:y+Math.max(340,H(0,0)+175)+2.8},{x:x-12,z:z+12,y:y+Math.max(340,H(0,0)+175)+2.8}];
 }
 if(!s.entry)s.entry={x,z:z+Math.min(r*.3,70),y:y+H(0,Math.min(r*.3,70))};
 const geo=b.geo(),orn=d.i.length?d.geo():null,group=new Group();group.name='HF702_'+id;
 const mesh=new Mesh(geo,g.arch.material);mesh.name='HF702_SOLID_'+id;mesh.matrixAutoUpdate=false;mesh.frustumCulled=true;group.add(mesh);
 if(orn){const m=new Mesh(orn,g.arch.material);m.name='HF702_DETAIL_'+id;m.matrixAutoUpdate=false;m.frustumCulled=true;group.add(m)}
 group.updateMatrixWorld(true);const bb=geo.boundingBox;const actual={width:bb.max.x-bb.min.x,height:bb.max.y-bb.min.y,depth:bb.max.z-bb.min.z};
 if(!Object.values(actual).every(Number.isFinite)||geo.index.count<120)throw Error('Invalid monument '+id);
 s.actual=actual;s.triangles=(geo.index.count+(orn?.index.count??0))/3;
 return {site:s,group,geo,orn,triangles:s.triangles};
}
