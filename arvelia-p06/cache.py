from pathlib import Path
from urllib.parse import urlparse,quote
import urllib.request, re, json, concurrent.futures, hashlib
ROOT=Path('candidate')
ORIGIN='https://highfly-arvelia-castle-editor-p053.vercel.app'
PACKS=set('kaykit-hexagon kaykit-resources kenney-graveyard kaykit-adventurers kenney-nature kenney-town kaykit-dungeon kaykit-halloween kaykit-forest kenney-survival kenney-pirate kaykit-weapons kenney-castle kaykit-tools'.split())
def allowed(p):
 if p in {'model-audit.json','n3-nav.mjs','kaykit-private.js','cobble.mjs','p533-curved-road-path.mjs','mobile.js','game.js','stylize.js','unsung.js','LICENSE.txt','index.html','terrain.json','terrain.bin','master-plan.json'}:return True
 if re.fullmatch(r'native-kit/[A-Za-z0-9_./-]+\.js',p):return '..' not in p.split('/')
 if p in {'native/highfly/regions-p575/asset-audit.json','native/highfly/unsung-original-prefabs.json','native/highfly/unsung-original-prefabs.bin'}:return True
 if re.fullmatch(r'native/highfly/basis/[A-Za-z0-9_.-]+',p):return True
 if re.fullmatch(r'characters/(Knight|Mage|Rogue|Barbarian)\.glb',p):return True
 parts=p.split('/')
 return len(parts)==4 and parts[:2]==['library','pieces'] and parts[2] in PACKS and bool(re.fullmatch(r'[A-Za-z0-9_-]+\.glb',parts[3]))
def get(p):
 assert allowed(p),p
 f=ROOT/p
 if f.exists():return f.read_bytes()
 with urllib.request.urlopen(ORIGIN+'/'+quote(p,safe='/'),timeout=90) as r:
  if urlparse(r.url).netloc!=urlparse(ORIGIN).netloc:raise ValueError('Redirect '+p)
  b=r.read(100*1024*1024+1)
  if len(b)>100*1024*1024 or not b or 'text/html' in r.headers.get('Content-Type',''):raise ValueError('Unexpected file '+p)
  if p.endswith('.glb') and b[:4]!=b'glTF' and b[:2]!=b'\x1f\x8b':raise ValueError('Bad model '+p)
  f.parent.mkdir(parents=True,exist_ok=True);f.write_bytes(b);return b
if __name__=='__main__':
 audit=json.loads(get('model-audit.json'))
 paths=['n3-nav.mjs','kaykit-private.js','cobble.mjs','p533-curved-road-path.mjs','native/highfly/regions-p575/asset-audit.json','native/highfly/unsung-original-prefabs.json','native/highfly/unsung-original-prefabs.bin','native-kit/world/arch/builder.js','native-kit/world/arch/kit.js','native-kit/world/flora/treegen.js','native-kit/util/noise.js']
 paths+=['library/pieces/'+i+'.glb' for i in audit]
 paths+=['characters/'+n+'.glb' for n in ['Knight','Mage','Rogue','Barbarian']]
 # The original public FREE character models and the 14 CC0 model packs only.
 assert len(audit)==216 and all(allowed(x) for x in paths)
 with concurrent.futures.ThreadPoolExecutor(max_workers=8) as ex:list(ex.map(get,paths))
 # Resolve relative imports recursively; only allow-listed original source modules.
 seen=set()
 while True:
  fs=[f for f in ROOT.rglob('*') if f.suffix in ('.js','.mjs') and f not in seen]
  if not fs:break
  for f in fs:
   seen.add(f)
   for spec in re.findall(r'''(?:from\s*|import\s*\(\s*|import\s*)['"](\.[^'"]+)['"]''',f.read_text()):
    if not spec.endswith(('.js','.mjs')):continue
    import posixpath
    p=posixpath.normpath(str(f.parent.relative_to(ROOT)/spec))
    if not (ROOT/p).exists():get(p)
 print('P06_PUBLIC_MODELS',len(audit),'TOTAL_BYTES',sum(x.stat().st_size for x in ROOT.rglob('*') if x.is_file()))
