import {cartographicColor} from './highfly/p494-cartographic-map.mjs';
export function createFloorAtlas(ctx,game,integrity){
 const half=ctx.layout.WORLD.half,N=1024,span=half*2,c=document.createElement('canvas');c.width=c.height=N;
 const k=c.getContext('2d',{alpha:false}),im=k.createImageData(N,N),d=im.data,grid=ctx.terrain?.grid;
 const H=(x,z)=>ctx.terrain?.heightApprox?.(x,z)??ctx.heightAt(x,z);
 // One immutable terrain atlas, exact native grid sampled, not a terrain query every radar refresh.
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=(i+.5)*span/N-half,z=(j+.5)*span/N-half,h=H(x,z),a=H(x-12,z-12),b=H(x+12,z+12);let wet=h<0;
  for(const p of ctx.water?.ponds??[]){if((x-p.x)**2+(z-p.z)**2<p.r*p.r&&h<p.level){wet=true;break}}
  const col=cartographicColor(h,wet,Math.abs(a-b)/34,Math.max(-22,Math.min(22,(a-b)*.7)));
  const contour=!wet&&Math.abs(h%25)<2?1.10:1,o=(j*N+i)*4;d[o]=col[0]*contour;d[o+1]=col[1]*contour;d[o+2]=col[2]*contour;d[o+3]=255
 }
 k.putImageData(im,0,0);
 const P=(x,z)=>[(x+half)*N/span,(z+half)*N/span];
 // Tree distribution is the actual deterministic placement, aggregated into small cells.
 k.fillStyle='rgba(13,55,39,.20)';const seen=new Set();for(const t of ctx.hfTrunks??[]){const [x,z]=P(t.x,t.z),i=Math.floor(x),j=Math.floor(z),id=j*N+i;if(seen.has(id))continue;seen.add(id);k.fillRect(i,j,1.5,1.5)}
 // Footprints are site radii only, not fabricated buildings.
 for(const l of ctx.layout.LANDMARKS){const [x,z]=P(l.x,l.z);k.beginPath();k.arc(x,z,Math.max(1.5,l.radius*N/span),0,Math.PI*2);k.strokeStyle='rgba(235,211,151,.45)';k.lineWidth=.8;k.stroke()}
 function paint(out,W,H,scale){const p=game.player.pos,px=(p.x+half)*N/span,pz=(p.z+half)*N/span,sw=W/scale*N/span,sh=H/scale*N/span;
 out.fillStyle='#142b35';out.fillRect(0,0,W,H);out.drawImage(c,px-sw/2,pz-sh/2,sw,sh,0,0,W,H);return true}
 function overview(){const o=document.createElement('canvas');o.width=o.height=1024;const a=o.getContext('2d');a.drawImage(c,0,0);
 const mark=(x,z,label,color)=>{const p=P(x,z);a.fillStyle=color;a.beginPath();a.arc(...p,4,0,Math.PI*2);a.fill();a.font='bold 13px system-ui';a.strokeStyle='#111827';a.lineWidth=3;a.strokeText(label,p[0]+7,p[1]-5);a.fillText(label,p[0]+7,p[1]-5)};
 for(const t of game.hfFloorTargets)mark(t.x,t.z,t.label,'#e4ce90');mark(game.player.pos.x,game.player.pos.z,'Vos','#8af4ff');return o.toDataURL('image/webp',.9)}
 return {paint,overview,width:N,treeCells:seen.size};
}
