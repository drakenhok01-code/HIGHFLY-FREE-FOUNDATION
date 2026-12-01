// P702: regional reservation based on original Unsung generator sampling,
// followed by a second survey against the actual running heightfield.
export const RESERVE={minX:2400,maxX:7200,minZ:-3100,maxZ:-480};
const SPEC=[
 ['temple','Templo Descendente',4500,-1530,220,'mesa'],
 ['loom','Telar de las Horas',5200,-1900,320,'dry'],
 ['wardens','Guardianes Arrodillados',4330,-850,330,'shore'],
 ['observatory','Observatorio Sumergido',6330,-1090,170,'water'],
 ['stair','Escalera a la Nada',4040,-2900,200,'dry'],
 ['choir','Coro de Monolitos',3440,-2380,480,'dry'],
 ['needles','Ciudad de las Agujas',2770,-970,370,'mesa'],
 ['span','Puente Vertebral',5840,-2620,320,'mixed'],
 ['orrery','Planetario de Piedra',4940,-2720,380,'dry'],
 ['cloister','Claustro Hexagonal',3630,-830,270,'cliff'],
 ['isles','Islas Errantes',6720,-2620,400,'air']
];
export function planSupreme(g){
 const H=(x,z)=>g.terrain.heightAt(x,z),sites=[],native=g.arch.group.children.map(m=>m.geometry?.boundingBox).filter(Boolean);
 const intersects=(x,z,r)=>native.some(b=>x+r>b.min.x&&x-r<b.max.x&&z+r>b.min.z&&z-r<b.max.z);
 function survey(x,z,r){
  const heights=[];for(const rr of [r*.23,r*.55,r*.9])for(let i=0;i<16;i++){const a=i*Math.PI/8;heights.push(H(x+Math.cos(a)*rr,z+Math.sin(a)*rr))}
  const base=[];for(let a=-34;a<=34;a+=8.5)for(let b=-34;b<=34;b+=8.5)if(Math.hypot(a,b)<=40.8)base.push(H(x+a,z+b));
  return {h:H(x,z),low:Math.min(...base),high:Math.max(...base),dry:heights.filter(y=>y>1.4).length/heights.length,relief:Math.max(...heights)-Math.min(...heights),baseRelief:Math.max(...base)-Math.min(...base)}
 }
 for(const [id,label,X,Z,r,kind] of SPEC){
  let best=null;
  // Keep the verified temple footprint. Other parcels can shift locally if
  // the rendered eight-metre heightfield differs from the analytic source.
  for(const dx of id==='temple'?[0]:[0,-40,40,-80,80])for(const dz of id==='temple'?[0]:[0,-40,40,-80,80]){
   const x=X+dx,z=Z+dz;if(x-r<RESERVE.minX||x+r>RESERVE.maxX||z-r<RESERVE.minZ||z+r>RESERVE.maxZ)continue;
   if(sites.some(s=>Math.hypot(s.x-x,s.z-z)<r+s.r+45))continue;
   const a=survey(x,z,r);if(!Object.values(a).every(Number.isFinite))continue;
   if(kind==='mesa'&&(a.h<60||a.baseRelief>12||intersects(x,z,25)))continue;
   if(kind==='dry'&&(a.h<1.4||a.dry<.68||intersects(x,z,22)))continue;
   if(kind==='shore'&&(a.dry<.25||a.dry>.99||a.h<.5))continue;
   if(kind==='water'&&(a.h>-1||a.dry>.7))continue;
   if(kind==='cliff'&&a.relief<40)continue;
   if(kind==='mixed'&&a.relief<9)continue;
   const score=Math.hypot(dx,dz)+a.baseRelief*.15;
   if(!best||score<best.score)best={...a,x,z,r,id,label,kind,score};
  }
  if(!best)throw Error('P702: no valid reserved parcel for '+id);
  let y=best.h+.16;
  if(id==='temple'){let low=Infinity,high=-Infinity;for(let a=-34;a<=34;a+=8.5)for(let b=-34;b<=34;b+=8.5){if(Math.hypot(a,b)>40.8)continue;const v=H(best.x+a,best.z+b);low=Math.min(low,v);high=Math.max(high,v)}best.low=low;best.high=high;y=high+.18}
  if(id==='observatory')y=1.6;
  sites.push({...best,y});
 }
 const b={minX:Math.min(...sites.map(s=>s.x-s.r)),maxX:Math.max(...sites.map(s=>s.x+s.r)),minZ:Math.min(...sites.map(s=>s.z-s.r)),maxZ:Math.max(...sites.map(s=>s.z+s.r))};
 return {cx:4800,cz:-1790,sites,bounds:b,reservation:{...RESERVE},survey:sites.map(({id,kind,x,z,r,h,dry,relief,baseRelief})=>({id,kind,x,z,r,h,dry,relief,baseRelief})),nativeIntersects:intersects};
}
