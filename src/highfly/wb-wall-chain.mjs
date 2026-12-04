// GOLDEN: local +X or +Z connector axis. Exact measured end-to-end span; never grid-round centres.
export function wallChain(start,end,bounds,scale=1,max=120){
 const {w,d}=bounds;if(![start.x,start.z,end.x,end.z,w,d,scale].every(Number.isFinite)||w<=0||d<=0||scale<=0)throw Error('Invalid wall dimensions');
 const dx=end.x-start.x,dz=end.z-start.z,distance=Math.hypot(dx,dz);
 const angle=distance>.01?Math.round(Math.atan2(dz,dx)/(Math.PI/4))*Math.PI/4:0;
 const xAxis=w>=d,length=(xAxis?w:d)*scale,n=Math.max(1,Math.min(max,Math.ceil(distance/length-1e-8)));
 const yaw=xAxis?-angle:Math.PI/2-angle,ux=Math.cos(angle),uz=Math.sin(angle);
 return Array.from({length:n},(_,i)=>({x:start.x+(i+.5)*length*ux,z:start.z+(i+.5)*length*uz,yaw,scale,length,index:i}));
}
// Oriented rectangle SAT; contact within tolerance is legal. True overlap is not.
export function overlap(a,b,epsilon=.0005){
 const axes=o=>[[Math.cos(o.yaw),-Math.sin(o.yaw)],[Math.sin(o.yaw),Math.cos(o.yaw)]];
 const aa=axes(a),bb=axes(b),dot=(v,u)=>v[0]*u[0]+v[1]*u[1],v=[b.x-a.x,b.z-a.z];
 for(const u of [...aa,...bb]){
  const r=(a.w*.5)*Math.abs(dot(aa[0],u))+(a.d*.5)*Math.abs(dot(aa[1],u))+(b.w*.5)*Math.abs(dot(bb[0],u))+(b.d*.5)*Math.abs(dot(bb[1],u));
  if(Math.abs(dot(v,u))>=r-epsilon)return false
 }return true
}
