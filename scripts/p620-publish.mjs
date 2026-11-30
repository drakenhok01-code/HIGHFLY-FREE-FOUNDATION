import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';
const root=path.resolve('site'),lab=path.resolve('u072-lab'),dst=path.join(root,'preview-p55/floor02-p620');
const hash=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
function* files(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name);if(e.isDirectory())yield* files(p);else if(e.isFile())yield p;else throw Error('Unexpected file type '+p)}}
const posix=p=>p.split(path.sep).join('/');
const oldLab=path.join(root,'preview-p55/athenaion-reborn-u072');
if(!fs.existsSync(path.join(oldLab,'shared-assets.json')))throw Error('COMPLETE backup missing');
fs.rmSync(oldLab,{recursive:true});fs.mkdirSync(oldLab);fs.writeFileSync(path.join(oldLab,'index.html'),'<meta charset="utf-8"><script>location.replace("../floor02-p620/index.html"+location.search+location.hash)</script>');
const old=[...files(root)],before=new Map(old.map(p=>[p,hash(p)]));
// Only share byte-identical data fetched by the native asset loaders. Never rewrite existing pages.
const candidates=new Map();for(const p of old){const rel=posix(path.relative(root,p));if(!/\.(bin\.gz|glb|json)$/i.test(rel))continue;const size=fs.statSync(p).size;const k=size+':'+before.get(p);if(!candidates.has(k))candidates.set(k,p)}
if(fs.existsSync(dst))throw Error('Lab path already exists');
fs.cpSync(lab,dst,{recursive:true});
const shared={},report=[];let saved=0;
for(const p of files(lab)){const rel=posix(path.relative(lab,p));if(!/^(generated|models|animation)\//.test(rel)||!/\.(bin\.gz|glb|json)$/i.test(rel))continue;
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

const r=path.join(root,'preview-p55'),at=f=>path.join(r,f);const aether=fs.readFileSync(at('play-p599.html'),'utf8'),mono=fs.readFileSync(at('floor01-p599/index.html'),'utf8');if(!aether.includes('p599-gate.js')||!mono.includes('p599-gate.js'))throw Error('P599 clean base not found');fs.writeFileSync(at('play-p620.html'),aether.replace('./highfly/p599-gate.js','./highfly/p620-gate.js'));fs.writeFileSync(at('floor01-p599/tower-p620.html'),mono.replace('../highfly/p599-gate.js','../highfly/p620-gate.js'));for(const n of ['gate','travel'])fs.copyFileSync('scripts/p620-'+n+'.js',at('highfly/p620-'+n+'.js'));fs.writeFileSync(at('highfly/release-p620.json'),JSON.stringify({version:'6.2.0',base:'P5.9.9',backup:15385568091,worlds:['aetheria','floor_01','floor_02'],status:'pilot'},null,2));
