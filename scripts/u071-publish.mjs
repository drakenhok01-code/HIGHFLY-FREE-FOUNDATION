import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';
const root=path.resolve('site'),lab=path.resolve('u071-lab'),dst=path.join(root,'preview-p55/athenaion-reborn-u071');
const hash=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
function* files(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name);if(e.isDirectory())yield* files(p);else if(e.isFile())yield p;else throw Error('Unexpected file type '+p)}}
const posix=p=>p.split(path.sep).join('/');
// Archive obsolete legacy previews ONLY if their directories are not referenced
// by any other public HTML/JS/CSS/JSON/manifest. Keep every p55 release and its assets.
// Exact original content is retained in immutable artifact 15344083289.
const original=[...files(root)],originalHashes=new Map(original.map(p=>[p,hash(p)]));
const textFiles=original.filter(p=>/\.(?:html?|m?js|css|json|webmanifest|txt|md|svg)$/i.test(p)&&fs.statSync(p).size<32*1024*1024);
const legacy=fs.readdirSync(root,{withFileTypes:true}).filter(e=>e.isDirectory()&&/^preview-p\d+$/.test(e.name)&&Number(e.name.slice(9))>=500&&Number(e.name.slice(9))<550).map(e=>e.name);
const choices=[];
for(const name of legacy){
 const dir=path.join(root,name),prefix=dir+path.sep,fsIn=original.filter(p=>p.startsWith(prefix));
 // Only retire self-contained old previews, never current dependency directories.
 const ref=textFiles.find(p=>!p.startsWith(prefix)&&fs.readFileSync(p,'utf8').includes(name));
 const bytes=fsIn.reduce((a,p)=>a+fs.statSync(p).size,0);
 if(!ref&&bytes>6_000_000)choices.push({name,dir,bytes,files:fsIn});
}
choices.sort((a,b)=>a.bytes-b.bytes);
const chosen=choices[0];if(!chosen)throw Error('No independently archived obsolete preview large enough; original Pages untouched');
const archived=new Set(chosen.files);
const archivedReport={directory:chosen.name,bytes:chosen.bytes,files:chosen.files.map(p=>({path:posix(path.relative(root,p)),sha256:originalHashes.get(p)})),backupArtifact:15344083289,backupRun:46343990210};
fs.rmSync(chosen.dir,{recursive:true,force:true});fs.mkdirSync(chosen.dir);
fs.writeFileSync(path.join(chosen.dir,'index.html'),'<!doctype html><html lang="es"><meta charset="utf-8"><title>HIGHFLY · Vista previa archivada</title><p>Esta vista previa antigua fue archivada. <a href="../preview-p55/play-p614.html">Abrir HIGHFLY actual</a> · <a href="https://github.com/drakenhok01-code/HIGHFLY-FREE-FOUNDATION/actions/runs/46343990210/artifacts/15344083289">Respaldo original</a>.</p></html>');
console.log('U071_ARCHIVED '+JSON.stringify({directory:chosen.name,bytes:chosen.bytes,files:chosen.files.length}));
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
for(const [p,h] of originalHashes)if(!archived.has(p)&&hash(p)!==h)throw Error('Unarchived previous file modified '+p);
fs.writeFileSync(path.join(dst,'archived-preview.json'),JSON.stringify(archivedReport,null,2));
for(const a of report){const p=path.resolve(dst,a.target);if(!p.startsWith(root+path.sep)||hash(p)!==a.sha256)throw Error('Shared target mismatch '+a.asset)}
console.log('U071_SHARED '+JSON.stringify({saved,files:report.length,preserved:before.size,largest:report.sort((a,b)=>b.bytes-a.bytes).slice(0,6)}));
