// Real terrain, native structure boxes and tree trunks are authoritative.
export function layout(g,site,blueprints){
 const H=(x,z)=>g.terrain.heightAt(x,z),trees=(globalThis.__forest?.trees??[]).filter(t=>Math.abs(t.x-site.x)<215&&Math.abs(t.z-site.z)<215),native=g.arch.group.children.map(m=>m.geometry?.boundingBox).filter(Boolean);
 const blocked=(x,z,w,d)=>native.some(b=>x+w/2>b.min.x&&x-w/2<b.max.x&&z+d/2>b.min.z&&z-d/2<b.max.z)||trees.some(t=>Math.abs(t.x-x)<w/2+2&&Math.abs(t.z-z)<d/2+2);
 const survey=(x,z,w,d)=>{let lo=Infinity,hi=-Infinity;for(let i=0;i<=6;i++)for(let j=0;j<=6;j++){let y=H(x-w/2+w*i/6,z-d/2+d*j/6);lo=Math.min(lo,y);hi=Math.max(hi,y)}return {lo,hi}};
 const {x:cx,z:cz}=site;
 let options=[];for(let dx=-168;dx<=168;dx+=6)for(let dz=-168;dz<=168;dz+=6){if(Math.abs(dx)<52&&Math.abs(dz)<52)continue;options.push({x:cx+dx,z:cz+dz,dx,dz})}
 const variants=[];
 for(const mode of [0,1,2,3]){const plots=[],missing=[];
  for(const b of blueprints){let found=null;const order=options.slice().sort((a,c)=>score(a,b,mode)-score(c,b,mode));
   for(const o of order){let yaw=Math.abs(o.dx)>Math.abs(o.dz)?Math.sign(o.dx)*Math.PI/2:o.dz>0?0:Math.PI;
    const swap=Math.abs(Math.sin(yaw))>.5,w=(swap?b.d:b.w)+6,d=(swap?b.w:b.d)+6;
    if(Math.abs(o.dx)<38+w/2+7&&Math.abs(o.dz)<38+d/2+7||Math.abs(o.dx)<w/2+6||Math.abs(o.dz)<d/2+6)continue;
    if(Math.abs(o.dx)+w/2>185||Math.abs(o.dz)+d/2>185||plots.some(q=>Math.abs(q.x-o.x)<(q.w+w)/2+4&&Math.abs(q.z-o.z)<(q.d+d)/2+4)||blocked(o.x,o.z,w,d))continue;
    const s=survey(o.x,o.z,w,d);if(s.lo<1.4||s.hi-s.lo>3.5)continue;
    const X=o.x-Math.sin(yaw)*(b.front+5.5),Z=o.z-Math.cos(yaw)*(b.front+5.5),end=H(X,Z)+.08,y=s.hi+.12;
    if(end<1.4||y-end>3.9||end>y+.2||blocked(X,Z,4,4))continue;
    const approach=[];const len=5.5,n=Math.max(1,Math.ceil(Math.max(0,y-end)/.17));if(len/n<.30)continue;let safe=true;
    for(let i=0;i<n;i++){const a=b.front+(i+.5)*len/n,xx=o.x-Math.sin(yaw)*a,zz=o.z-Math.cos(yaw)*a,yy=y+(end-y)*i/n;if(H(xx,zz)>yy+.10){safe=false;break}approach.push({x:xx,z:zz,y:yy,run:len/n})}
    if(!safe)continue;found={...o,w,d,y,yaw,lo:s.lo,hi:s.hi,id:b.id,approach,entry:{x:X,z:Z,y:end}};break
   }
   if(found)plots.push(found);else missing.push(b.id)
  }
  variants.push({mode,plots,missing,score:plots.length*100-plots.reduce((a,p)=>a+p.hi-p.lo,0)})
 }
 variants.sort((a,b)=>b.score-a.score);
 return {...variants[0],candidates:variants.map(v=>({mode:v.mode,count:v.plots.length,missing:v.missing,score:v.score})),site:{x:cx,z:cz}}
}
function score(p,b,m){const target=b.zone==='residencial'?125:b.zone==='defensa'?150:83,dir=b.zone==='artesanal'?1:b.zone==='comercio'?-1:0;return Math.abs(Math.hypot(p.dx,p.dz)-target)*.8+dir*p.dx*.13+(m===1?Math.abs(p.dx)*.18:m===2?Math.abs(p.dz)*.18:m===3?(p.dx+p.dz)*.12:0)}
// A* over native terrain, excluding footprints, tree trunks and original structures.
export function roadRoute(g,from,to,plots,site){const step=4,H=(x,z)=>g.terrain.heightAt(x,z),trees=globalThis.__forest?.trees??[],cx=site.x,cz=site.z;
 const near=trees.filter(t=>Math.abs(t.x-cx)<210&&Math.abs(t.z-cz)<210),sx=Math.round((from.x-cx)/step),sz=Math.round((from.z-cz)/step),tx=Math.round((to.x-cx)/step),tz=Math.round((to.z-cz)/step);
 const key=(x,z)=>x+','+z,world=(x,z)=>({x:cx+x*step,z:cz+z*step}),free=(x,z)=>{const p=world(x,z);return Math.abs(x)<=49&&Math.abs(z)<=49&&H(p.x,p.z)>1.3&&!near.some(t=>Math.hypot(p.x-t.x,p.z-t.z)<2.4)&&!plots.some(q=>Math.abs(p.x-q.x)<q.w/2+1&&Math.abs(p.z-q.z)<q.d/2+1)&&!(Math.abs(x*step)<38&&Math.abs(z*step)<38)};
 const open=[{x:sx,z:sz,g:0,f:Math.hypot(sx-tx,sz-tz),prev:null}],best=new Map([[key(sx,sz),0]]);let k=0;
 while(open.length&&k++<5000){open.sort((a,b)=>b.f-a.f);const a=open.pop();if(a.x===tx&&a.z===tz){let path=[];for(let p=a;p;p=p.prev)path.push(world(p.x,p.z));return path.reverse()}for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]]){const x=a.x+u,z=a.z+v;if(!(x===tx&&z===tz)&&!free(x,z))continue;const P=world(a.x,a.z),Q=world(x,z),dh=Math.abs(H(P.x,P.z)-H(Q.x,Q.z));if(dh>1.12)continue;const cost=a.g+1+dh*.8,K=key(x,z);if(cost>=(best.get(K)??Infinity))continue;best.set(K,cost);open.push({x,z,g:cost,f:cost+Math.hypot(x-tx,z-tz),prev:a})}}
 return null
}
