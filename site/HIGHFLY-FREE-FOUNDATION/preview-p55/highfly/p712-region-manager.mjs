// One region manager; no renderer/player/terrain construction here.
export function regionManager(ctx,definitions){
 const records=new Map(definitions.map(d=>[d.id,{d,status:'cold',promise:null,api:null,error:null,ms:null}]));
 function get(id){const r=records.get(id);if(!r)throw Error('Unknown region '+id);return r}
 function load(id){
  const r=get(id);if(r.status==='ready')return Promise.resolve(r.api);
  if(r.promise)return r.promise;if(r.status==='failed')return Promise.reject(Error(r.error));
  const t=performance.now();r.status='loading';
  r.promise=Promise.resolve().then(()=>r.d.module()).then(m=>m.install(ctx)).then(a=>{if(!a)throw Error('Region did not return API');r.api=a;r.status='ready';r.ms=performance.now()-t;return a},e=>{r.status='failed';r.error=String(e);r.ms=performance.now()-t;throw e});
  return r.promise
 }
 function tick(x,z){for(const r of records.values()){const a=r.d.bounds,d=Math.hypot(Math.max(a[0]-x,0,x-a[1]),Math.max(a[2]-z,0,z-a[3]));if(r.status==='cold'&&d<r.d.preload)load(r.d.id).catch(()=>{})}}
 const status=()=>Object.fromEntries([...records].map(([id,r])=>[id,{status:r.status,error:r.error,ms:r.ms}]));
 return {load,tick,status,api:id=>get(id).api}
}
