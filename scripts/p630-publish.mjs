import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';
const root=path.resolve('site'),lab=path.resolve('u072-lab'),dst=path.join(root,'preview-p55/floor02-p630');
const hash=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
function* files(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name);if(e.isDirectory())yield* files(p);else if(e.isFile())yield p;else throw Error('Unexpected file type '+p)}}
const posix=p=>p.split(path.sep).join('/');
const old=[...files(root)],before=new Map(old.map(p=>[p,hash(p)]));
// Only share byte-identical data fetched by the native asset loaders. Never rewrite existing pages.
const candidates=new Map();for(const p of old){const rel=posix(path.relative(root,p));if(!/\.(bin\.gz|bin|glb|json)$/i.test(rel))continue;const size=fs.statSync(p).size;const k=size+':'+before.get(p);if(!candidates.has(k))candidates.set(k,p)}
if(fs.existsSync(dst))throw Error('Lab path already exists');
fs.cpSync(lab,dst,{recursive:true});
const shared={},report=[];let saved=0;
for(const p of files(lab)){const rel=posix(path.relative(lab,p));if(!/^(generated|models|animation|world)\//.test(rel)||!/\.(bin\.gz|bin|glb|json)$/i.test(rel))continue;
 const size=fs.statSync(p).size,key=size+':'+hash(p),source=candidates.get(key);if(!source)continue;
 const target=posix(path.relative(dst,source));if(!target.startsWith('../'))throw Error('Invalid shared target');
 shared[rel]=target;report.push({asset:rel,target,bytes:size,sha256:hash(p)});saved+=size;
 fs.unlinkSync(path.join(dst,rel));
}
if(!report.some(x=>x.asset.startsWith('generated/')))throw Error('No shared geometry caches found');
// Script runs before module graph. Only known identical local GET resources are redirected;
// same-origin fetch retains headers, abort signal and cache policy. No service worker, no change to saved data.
const boot="(()=>{const map="+JSON.stringify(shared).replaceAll('<','\\u003c')+";const base=new URL('./',location.href),native=window.fetch.bind(window);window.__hfSharedAssets={map,hits:[]};window.fetch=function(input,init){let u;try{u=new URL(input instanceof Request?input.url:String(input),base)}catch{return native(input,init)}const method=init?.method??(input instanceof Request?input.method:'GET');if(method.toUpperCase()!=='GET'||!u.href.startsWith(base.href))return native(input,init);const rel=u.pathname.slice(base.pathname.length),target=map[rel];if(!target)return native(input,init);const to=new URL(target,base);to.search=u.search;window.__hfSharedAssets.hits.push(rel);return native(input instanceof Request?new Request(to.href,input):to.href,init)}})();";
const html=path.join(dst,'index.html'),s=fs.readFileSync(html,'utf8');if(s.split('</head>').length!==2)throw Error('HTML head missing');fs.writeFileSync(html,s.replace('</head>','<script>'+boot+'</script></head>'));
fs.writeFileSync(path.join(dst,'shared-assets.json'),JSON.stringify({saved,files:report},null,2));
for(const [p,h] of before)if(hash(p)!==h)throw Error('Existing file modified '+p);
for(const a of report){const p=path.resolve(dst,a.target);if(!p.startsWith(root+path.sep)||hash(p)!==a.sha256)throw Error('Shared target mismatch '+a.asset)}
console.log('U072_SHARED '+JSON.stringify({saved,files:report.length,preserved:before.size,largest:report.sort((a,b)=>b.bytes-a.bytes).slice(0,6)}));

const r=path.join(root,'preview-p55'),at=f=>path.join(r,f);const aether=fs.readFileSync(at('play-p599.html'),'utf8'),mono=fs.readFileSync(at('floor01-p599/index.html'),'utf8');if(!aether.includes('p599-gate.js')||!mono.includes('p599-gate.js'))throw Error('P599 clean base not found');fs.writeFileSync(at('play-p630.html'),aether.replace('./highfly/p599-gate.js','./highfly/p630-gate.js'));fs.writeFileSync(at('floor01-p599/tower-p630.html'),mono.replace('../highfly/p599-gate.js','../highfly/p630-gate.js'));for(const n of ['gate','travel','runtime'])fs.copyFileSync('scripts/p630-'+n+'.js',at('highfly/p630-'+n+'.js'));fs.writeFileSync(at('highfly/release-p630.json'),JSON.stringify({version:'6.3.0',base:'P5.9.9',backup:15390815114,worlds:['aetheria','floor_01','floor_02'],status:'pilot'},null,2));

// Pages storage guard: retire only the superseded, failed-to-run-well P614 Greece
// experiment, already preserved byte-for-byte in immutable Pages artifact 15390815114.
// Never change P620, P599, P581 or any shared generated data.
const payload=()=>[...files(root)].reduce((n,f)=>n+fs.statSync(f).size,0);
const archived=[];let reclaimed=0;
if(payload()>=999000000){
 const retired=at('floor02-p614'),entry=path.join(retired,'index.html');
 const sharedTargets=new Set();
 for(const manifest of [...files(root)].filter(f=>path.basename(f)==='shared-assets.json')){
  const info=JSON.parse(fs.readFileSync(manifest,'utf8'));
  for(const f of info.files??[]){if(typeof f.target==='string')sharedTargets.add(path.resolve(path.dirname(manifest),f.target))}
 }
 const redirect=(f,to)=>{
  archived.push({path:posix(path.relative(root,f)),sha256:hash(f),bytes:fs.statSync(f).size});
  fs.writeFileSync(f,'<!doctype html><meta charset="utf-8"><script>location.replace('+JSON.stringify(to)+'+location.search+location.hash)</script>');
 };
 const oldSize=payload();
 // Only executable bundles of obsolete Greece; leave generated data, manifests,
 // textures and all assets that are targets of any deduplication reference intact.
 const assetDir=path.join(retired,'assets');
 if(fs.existsSync(assetDir)&&fs.existsSync(entry)){
  const bundles=[...files(assetDir)].filter(f=>/\.(js|css|map)$/i.test(f)&&!sharedTargets.has(f));
  for(const f of bundles){archived.push({path:posix(path.relative(root,f)),sha256:hash(f),bytes:fs.statSync(f).size});fs.unlinkSync(f)}
  redirect(entry,'../floor02-p620/index.html');
  redirect(at('play-p614.html'),'play-p620.html');
  redirect(at('floor01-p599/tower-p614.html'),'tower-p620.html');
 }
 reclaimed=oldSize-payload();
 // Confirm that all known shared targets and all other old files still match.
 const allowed=new Set(archived.map(a=>path.join(root,a.path)));
 for(const [f,h] of before)if(!allowed.has(f)&&(!fs.existsSync(f)||hash(f)!==h))throw Error('Unexpected old file change '+f);
 for(const f of sharedTargets)if(!fs.existsSync(f))throw Error('Shared asset lost '+f);
 fs.writeFileSync(at('highfly/p630-retired-p614.json'),JSON.stringify({backupArtifact:15390815114,reason:'Pages quota; obsolete P614 experiment only',reclaimed,archived},null,2));
}
console.log('P630_QUOTA '+JSON.stringify({payload:payload(),reclaimed,archived:archived.length}));
if(payload()>=1000000000)throw Error('Pages size guard: no further retirement authorized');
