from pathlib import Path
from urllib.parse import urlparse,quote
import urllib.request, re, json, concurrent.futures, hashlib, time, gzip, posixpath, subprocess
ROOT=Path('candidate')
ORIGIN='https://highfly-arvelia-castle-editor-p053.vercel.app'
PACKS=set('kaykit-hexagon kaykit-resources kenney-graveyard kaykit-adventurers kenney-nature kenney-town kaykit-dungeon kaykit-halloween kaykit-forest kenney-survival kenney-pirate kaykit-weapons kenney-castle kaykit-tools'.split())
def allowed(p):
 if re.fullmatch(r'(?:n3|n4|p[0-9]{3,4})-[A-Za-z0-9_-]+\.(?:js|mjs)',p):return True
 if p in {'model-audit.json','n3-nav.mjs','kaykit-private.js','cobble.mjs','p533-curved-road-path.mjs','mobile.js','game.js','stylize.js','unsung.js','LICENSE.txt','index.html','terrain.json','terrain.bin','master-plan.json'}:return True
 if re.fullmatch(r'native-kit/[A-Za-z0-9_./-]+\.js',p):return '..' not in p.split('/')
 if p in {'native/highfly/regions-p575/asset-audit.json','native/highfly/unsung-original-prefabs.json','native/highfly/unsung-original-prefabs.bin'}:return True
 if re.fullmatch(r'(?:native/highfly/)?basis/basis_transcoder\.(?:js|wasm)',p):return True
 if re.fullmatch(r'characters/(Knight|Mage|Rogue|Barbarian)\.glb',p):return True
 parts=p.split('/')
 return len(parts)==4 and parts[:2]==['library','pieces'] and parts[2] in PACKS and bool(re.fullmatch(r'[A-Za-z0-9_-]+\.glb',parts[3]))
def get(p):
 assert allowed(p),p
 f=ROOT/p
 if f.exists():return f.read_bytes()
 print('P06_FETCH',p,flush=True)
 u=ORIGIN+'/'+quote(p,safe='/')
 try:r=urllib.request.urlopen(u,timeout=90)
 except urllib.error.HTTPError as e:
  if e.code!=404 or not p.startswith('basis/'):raise
  u='https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/libs/'+p;r=urllib.request.urlopen(u,timeout=90)
 with r:
  if urlparse(r.url).netloc!=urlparse(u).netloc:raise ValueError('Redirect '+p)
  b=r.read(100*1024*1024+1)
  if len(b)>100*1024*1024 or not b or 'text/html' in r.headers.get('Content-Type',''):raise ValueError('Unexpected file '+p)
  if p.endswith('.glb'):
   glb=gzip.decompress(b) if b[:2]==b'\x1f\x8b' else b
   if glb[:4]!=b'glTF':raise ValueError('Bad model '+p)
   # Retain raw GLB on static Pages; the original loader also handles gzip.
   b=glb
  if p.endswith(('.js','.mjs')) and not p.startswith('basis/'):
   if re.search(rb'data:[^;\s]+;base64,[A-Za-z0-9+/=]{10000,}',b):raise ValueError('Embedded binary requires review '+p)
   if re.search(rb'[A-Za-z0-9+/]{100000,}={0,2}',b):raise ValueError('Large embedded payload requires review '+p)
  f.parent.mkdir(parents=True,exist_ok=True);f.write_bytes(b);return b
if __name__=='__main__':
 audit=json.loads(get('model-audit.json'))
 paths=['basis/basis_transcoder.js','basis/basis_transcoder.wasm','n3-nav.mjs','kaykit-private.js','cobble.mjs','p533-curved-road-path.mjs','native/highfly/regions-p575/asset-audit.json','native/highfly/unsung-original-prefabs.json','native/highfly/unsung-original-prefabs.bin','native-kit/world/arch/builder.js','native-kit/world/arch/kit.js','native-kit/world/flora/treegen.js','native-kit/util/noise.js']
 paths+=['library/pieces/'+i+'.glb' for i in audit]
 paths+=['characters/'+n+'.glb' for n in ['Knight','Mage','Rogue','Barbarian']]
 # The original public FREE character models and the 14 CC0 model packs only.
 assert len(audit)==216 and all(allowed(x) for x in paths)
 def retry(p):
  for attempt in range(3):
   try:return get(p)
   except (OSError,TimeoutError) as exc:
    if isinstance(exc,urllib.error.HTTPError) and exc.code in (400,401,403,404,410):raise RuntimeError(f'{p}: HTTP {exc.code} at {exc.url}') from exc
    if attempt==2:raise RuntimeError(f'{p}: {exc}') from exc
    time.sleep(2**attempt)
 failures={}
 with concurrent.futures.ThreadPoolExecutor(max_workers=8) as ex:
  futures={ex.submit(retry,p):p for p in paths}
  for f in concurrent.futures.as_completed(futures):
   try:f.result()
   except Exception as e:failures[futures[f]]=str(e)
 Path('evidence/dependency-audit.json').write_text(json.dumps({'requested':len(paths),'failed':failures},indent=2))
 if failures:raise RuntimeError('Missing or invalid required resources: '+json.dumps(failures))
 # Parse actual JS imports; string literals/comments are not dependencies.
 # Preserve deferred imports rather than inventing a substitute. The known absent
 # N3 module may be deferred, but static dependencies are always mandatory.
 seen=set();edges=[];optional=[];unresolved=[]
 while True:
  fs=[f for f in ROOT.rglob('*') if f.suffix in ('.js','.mjs') and f not in seen and not str(f.relative_to(ROOT)).startswith('basis/')]
  if not fs:break
  for f in fs:
   seen.add(f)
   specs=json.loads(subprocess.check_output(['node','arvelia-p06/imports.mjs',str(f)],text=True))
   for item in specs:
    spec=item['spec']
    if not spec.endswith(('.js','.mjs')):continue
    p=posixpath.normpath(str(f.parent.relative_to(ROOT)/spec))
    edge={'from':str(f.relative_to(ROOT)),'path':p,'dynamic':item['dynamic'],'context':item['context']}
    edges.append(edge)
    if (ROOT/p).exists():continue
    print('P06_IMPORT',json.dumps(edge),flush=True)
    try:retry(p)
    except Exception as e:
     edge['error']=str(e)
     if item['dynamic'] and p=='n3-prop-library.js' and 'HTTP 404' in str(e):
      optional.append(edge)
     else:unresolved.append(edge)
 Path('evidence/module-graph.json').write_text(json.dumps({'edges':edges,'deferredUnavailable':optional,'unresolved':unresolved},indent=2))
 if unresolved:raise RuntimeError('Required module graph incomplete: '+json.dumps(unresolved))
 if optional:print('P06_DEFERRED_UNAVAILABLE',json.dumps(optional),flush=True)
 manifest={str(f.relative_to(ROOT)):{'bytes':f.stat().st_size,'sha256':hashlib.file_digest(f.open('rb'),'sha256').hexdigest()} for f in sorted(ROOT.rglob('*')) if f.is_file()}
 assert not any(k.lower().endswith(('.zip','.unitypackage','.fbx','.rar','.7z')) for k in manifest)
 assert all(k.split('/')[2] in PACKS for k in manifest if k.startswith('library/pieces/'))
 Path('evidence/public-asset-manifest.json').write_text(json.dumps(manifest,indent=2))
 print('P06_PUBLIC_MODELS',len(audit),'TOTAL_BYTES',sum(x.stat().st_size for x in ROOT.rglob('*') if x.is_file()))
