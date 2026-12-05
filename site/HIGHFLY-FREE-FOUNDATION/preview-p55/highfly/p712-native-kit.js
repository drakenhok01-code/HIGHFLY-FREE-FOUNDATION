const TAU=Math.PI*2,M={stone:0,marble:1,gold:2,roof:3,paving:4,frieze:5,glass:6,dark:7};
export function kit(g){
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
