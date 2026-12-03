"""Trim publication only. Input is immutable green MVK R02 candidate.
No rebuild or modification of retained game files; restore from frozen P715 or R02 artifact.
"""
from pathlib import Path
import re,hashlib,json,collections,shutil
root=Path('site').resolve();b=root/'preview-p55';e=Path('evidence');e.mkdir(exist_ok=True)
keep_names={'play-p712.html','play-p713.html','play-p714.html','play-p715.html','play-mvk-r02.html'}
keep=[b/n for n in sorted(keep_names)]
assert all(p.is_file() for p in keep)
assert (b/'highfly/mvk-r02/catalog.json').is_file()
files=[p for p in root.rglob('*') if p.is_file()]
assert not any(p.is_symlink() for p in root.rglob('*'))
digest=lambda p:hashlib.file_digest(p.open('rb'),'sha256').hexdigest()
before={p:(p.stat().st_size,digest(p)) for p in files}
size=lambda:sum(p.stat().st_size for p in root.rglob('*') if p.is_file())
rel=lambda p:p.relative_to(root).as_posix()
summary=collections.Counter()
for p,(n,h) in before.items():
 parts=p.relative_to(root).parts
 summary['/'.join(parts[:2]) if parts[0]=='preview-p55' else parts[0]]+=n
print('MVK_PAGES_INPUT_DIRS',json.dumps(summary.most_common(80)),flush=True)
# Known historical standalone worlds and preview directories only.
# Preserve all current shared runtime data in preview-p55 (generated, world, models,
# animation, highfly assets), plus all current native executable dependencies.
dirs=[p for p in root.iterdir() if p.is_dir() and p!=b and re.fullmatch(r'preview[-_].+',p.name)]
dirs += [p for p in b.iterdir() if p.is_dir() and re.fullmatch(r'floor\d+[-_].+',p.name)]
retire=set()
for d in dirs:retire.update(p for p in d.rglob('*') if p.is_file())
for p in b.glob('*.html'):
 if p.name not in keep_names and (p.name=='index.html' or re.fullmatch(r'play[-_].+\.html',p.name)):retire.add(p)
# Find actual executable closure from retained HTML; static import and exact hashed
# asset references, plus explicit shared-assets targets from surviving documents.
text_ext={'.html','.js','.mjs','.css','.json','.map','.webmanifest'}
alltext={p:p.read_bytes() for p in files if p.suffix in text_ext and p.stat().st_size<60000000 and not ('mvk-r02' in p.parts and p.suffix=='.json')}
bundles=[p for p in (b/'assets').rglob('*') if p.is_file() and p.suffix in {'.js','.mjs','.css','.map'}]
active=set(keep)
# Source paths explicitly retained in the latest entry, not arbitrary older overlays.
while True:
 added=set()
 for p in list(active):
  data=alltext.get(p,b'')
  for q in bundles:
   if q.name.encode() in data:added.add(q)
  for m in re.finditer(rb'(?:\./|\.\./|/HIGHFLY-FREE-FOUNDATION/)[A-Za-z0-9_./@-]+\.(?:js|mjs|css|json|glb|bin|gz|png|webp|svg|woff2)(?![A-Za-z0-9_])',data):
   s=m.group().decode()
   q=(root/s.removeprefix('/HIGHFLY-FREE-FOUNDATION/') if s.startswith('/HIGHFLY-FREE-FOUNDATION/') else p.parent/s).resolve()
   if q in before:added.add(q)
 if added<=active:break
 active|=added
# All named current bundles, dynamic import dependencies and any shared manifest
# targets in surviving documents must remain.
for q in bundles:
 if q not in active and re.match(r'^(?:index|style|main|vendor|chunk)[-.]',q.name):
  # A non-entry chunk can be dynamically referenced by an active bundle.
  if not any(q.name.encode() in alltext.get(p,b'') for p in active):retire.add(q)
# Retain explicit references to historical directories from active code and
# surviving shared manifests (the old floor manifests themselves are archived).
protected=set(active)
for m in root.rglob('shared-assets.json'):
 if m in retire:continue
 for v in json.loads(m.read_text()).get('files',[]):
  if v.get('target'):
   q=(m.parent/v['target']).resolve()
   assert q in before,(m,q)
   protected.add(q)
for d in dirs:
 marker=d.name.encode()+b'/'
 # Avoid dropping a directory with a literal runtime reference; preserve whole directory.
 if any(marker in alltext.get(p,b'') for p in active):
  protected.update(p for p in d.rglob('*') if p.is_file())
# Second pass: user explicitly authorized retiring inactive regional resources.
# P650/P715 native-only runtime has no region loader. P712 is the only retained
# historical overlay and uses native procedural architecture, not Guildhall islands.
# Old dimensional floor directories are unreachable in the native-only versions.
# Retire only explicitly named historical families, never generic highfly assets.
historical=re.compile(r'^(?:regions(?:-p\d+)?|living-p(?:570|580|581)|p564-p575|(?:p59[0-9]|p6[0-4][0-9])(?:[-_].+)?|guildhall(?:[-_].+)?|athenaion(?:[-_].+)?|monolith(?:[-_].+)?)
assert not any(p in retire for p in keep)
assert not any('mvk-r02' in p.parts or p.name.startswith('mvk-r02-') for p in retire)
# Replace only obsolete launchers with a clearly labeled archive link; do not silently
# redirect an old version as though it were still playable.
archive_url='https://github.com/drakenhok01-code/HIGHFLY-FREE-FOUNDATION/actions/runs/47217760619/artifacts/15780228136'
def launcher(title,old=False):
 return ('<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+title+'</title><style>body{background:#17152b;color:#ffe2ac;font:18px system-ui;padding:24px;max-width:700px;margin:auto}a{color:#e3c4ff;display:block;margin:18px 0}</style><h1>'+title+'</h1>'+('<p>Esta versión histórica ya no está publicada. Su código y archivos permanecen respaldados.</p>' if old else '<p>Elegí una versión jugable.</p>')+'<a href="/HIGHFLY-FREE-FOUNDATION/preview-p55/play-p715.html">P7.1.5 · Unsung estable sin pueblo</a><a href="/HIGHFLY-FREE-FOUNDATION/preview-p55/play-mvk-r02.html">Medieval World R02 · ValleyTown original</a><a href="'+archive_url+'">Respaldo completo histórico P7.1.5</a></html>')
records=[]
for p in sorted(retire):
 n,h=before[p];records.append({'path':rel(p),'bytes':n,'sha256':h,'action':'archive-notice' if p.suffix=='.html' else 'unpublish'})
 if p.suffix=='.html' and (p.parent==b or p.name=='index.html'):
  p.write_text(launcher('HIGHFLY · Versión archivada',True),encoding='utf8')
 else:p.unlink()
# Root launcher is not a stable game entry; point to the two verified versions.
idx=root/'index.html'
if idx in before:
 n,h=before[idx];records.append({'path':'index.html','bytes':n,'sha256':h,'action':'update-launcher'})
idx.write_text(launcher('HIGHFLY PHOENIX REBORN'),encoding='utf8')
allowed={r['path'] for r in records}
for p,(n,h) in before.items():
 if rel(p) not in allowed:assert p.is_file() and digest(p)==h,rel(p)
after=size()
report={'sourceCandidateArtifact':15782205050,'stableBackupArtifact':15780228136,'beforeBytes':sum(n for n,h in before.values()),'afterBytes':after,'reclaimedBytes':sum(n for n,h in before.values())-after,'protectedEntries':[rel(p) for p in keep],'activeDependencies':[rel(p) for p in sorted(active)],'retired':records,'inputDirectories':dict(summary)}
(e/'pages-retirement.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
print('MVK_PAGES_RETIRE',json.dumps({k:v for k,v in report.items() if k not in ('retired','inputDirectories','activeDependencies')}),'retired',len(records),flush=True)
assert after<980000000, 'Publication still exceeds safe Pages quota; no deployment'
paths=keep+[b/'highfly/mvk-r02-entry.js',b/'highfly/mvk-r02/catalog.json',b/'highfly/mvk-r02/layouts/VK_ValleyTown.json',b/'highfly/p715-quest.js']
(e/'pages-checksums.txt').write_text(''.join(f'{digest(p)}  {rel(p)}\n' for p in paths))
,re.I)
hf=b/'highfly'
sub=collections.Counter()
for p,(n,h) in before.items():
 if p.is_relative_to(hf):
  sub[p.relative_to(hf).parts[0]]+=n
print('MVK_HIGHFLY_DIRS',json.dumps(sub.most_common(100)),flush=True)
# Obsolete floors were protected in R1 by references in old bundled source strings.
# Only keep actual reachable files and current shared asset references. Retained
# HTML points to the same native-only P650 core; no gate or portal modules execute.
# Keep explicitly referenced files rather than entire retired floor directories.
for d in dirs:
 if d.parent==b and re.fullmatch(r'floor\d+[-_].+',d.name):
  for p in d.rglob('*'):
   if p.is_file() and p not in active:
    protected.discard(p)
# Shared targets of surviving manifests remain protected regardless of family.
for m in root.rglob('shared-assets.json'):
 if m in retire:continue
 for v in json.loads(m.read_text()).get('files',[]):
  if v.get('target'):protected.add((m.parent/v['target']).resolve())
# Explicitly exclude shared/current active file references and all current kit data.
for d in hf.iterdir():
 if not d.is_dir() or not historical.fullmatch(d.name):continue
 candidates={p for p in d.rglob('*') if p.is_file()}
 # The native-only core contains dormant historical path strings. Exact reachable
 # executable dependencies remain protected, as do shared manifest targets.
 retire.update(candidates)
 print('MVK_ARCHIVE_FAMILY',d.name,sum(before[p][0] for p in candidates-protected),flush=True)
retire-=protected
assert not any(p in retire for p in keep)
assert not any('mvk-r02' in p.parts or p.name.startswith('mvk-r02-') for p in retire)
# Replace only obsolete launchers with a clearly labeled archive link; do not silently
# redirect an old version as though it were still playable.
archive_url='https://github.com/drakenhok01-code/HIGHFLY-FREE-FOUNDATION/actions/runs/47217760619/artifacts/15780228136'
def launcher(title,old=False):
 return ('<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+title+'</title><style>body{background:#17152b;color:#ffe2ac;font:18px system-ui;padding:24px;max-width:700px;margin:auto}a{color:#e3c4ff;display:block;margin:18px 0}</style><h1>'+title+'</h1>'+('<p>Esta versión histórica ya no está publicada. Su código y archivos permanecen respaldados.</p>' if old else '<p>Elegí una versión jugable.</p>')+'<a href="/HIGHFLY-FREE-FOUNDATION/preview-p55/play-p715.html">P7.1.5 · Unsung estable sin pueblo</a><a href="/HIGHFLY-FREE-FOUNDATION/preview-p55/play-mvk-r02.html">Medieval World R02 · ValleyTown original</a><a href="'+archive_url+'">Respaldo completo histórico P7.1.5</a></html>')
records=[]
for p in sorted(retire):
 n,h=before[p];records.append({'path':rel(p),'bytes':n,'sha256':h,'action':'archive-notice' if p.suffix=='.html' else 'unpublish'})
 if p.suffix=='.html' and (p.parent==b or p.name=='index.html'):
  p.write_text(launcher('HIGHFLY · Versión archivada',True),encoding='utf8')
 else:p.unlink()
# Root launcher is not a stable game entry; point to the two verified versions.
idx=root/'index.html'
if idx in before:
 n,h=before[idx];records.append({'path':'index.html','bytes':n,'sha256':h,'action':'update-launcher'})
idx.write_text(launcher('HIGHFLY PHOENIX REBORN'),encoding='utf8')
allowed={r['path'] for r in records}
for p,(n,h) in before.items():
 if rel(p) not in allowed:assert p.is_file() and digest(p)==h,rel(p)
after=size()
report={'sourceCandidateArtifact':15782205050,'stableBackupArtifact':15780228136,'beforeBytes':sum(n for n,h in before.values()),'afterBytes':after,'reclaimedBytes':sum(n for n,h in before.values())-after,'protectedEntries':[rel(p) for p in keep],'activeDependencies':[rel(p) for p in sorted(active)],'retired':records,'inputDirectories':dict(summary)}
(e/'pages-retirement.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
print('MVK_PAGES_RETIRE',json.dumps({k:v for k,v in report.items() if k not in ('retired','inputDirectories','activeDependencies')}),'retired',len(records),flush=True)
assert after<980000000, 'Publication still exceeds safe Pages quota; no deployment'
paths=keep+[b/'highfly/mvk-r02-entry.js',b/'highfly/mvk-r02/catalog.json',b/'highfly/mvk-r02/layouts/VK_ValleyTown.json',b/'highfly/p715-quest.js']
(e/'pages-checksums.txt').write_text(''.join(f'{digest(p)}  {rel(p)}\n' for p in paths))
