"""Retire only legacy executable bundles with proven obsolete owners, not world data.
Retain originals in a 90-day artifact, checksums and redirect manifest.
Fail closed if no safe candidates. No current or new preview may be modified.
"""
from pathlib import Path
import hashlib,json,re,shutil
root=Path('site');b=root/'preview-p55'; archive=Path('wf-legacy-archive')
digest=lambda p:hashlib.file_digest(p.open('rb'),'sha256').hexdigest()
def size():return sum(p.stat().st_size for p in root.rglob('*') if p.is_file())
target=997_500_000
before=size()
shared=set()
for m in root.rglob('shared-assets.json'):
    for f in json.loads(m.read_text()).get('files',[]):
        if f.get('target'):shared.add((m.parent/f['target']).resolve())
legacy=re.compile(r'play-p(?:5[0-7][0-9]|580)\.html')
protected_names={'play-p581.html','play-p704.html','play-p704-inspect.html','play-p710.html','play-p712.html','play-forge-transfer.html','forge-n3/forge.html'}
assert all((b/n).is_file() for n in protected_names if n not in {'play-p581.html','play-p704-inspect.html'})
texts={p:p.read_bytes() for p in root.rglob('*') if p.is_file() and p.suffix.lower() in {'.html','.js','.mjs','.css','.json','.map','.txt','.webmanifest','.xml','.svg'}}
changes={}
def save(p):
    key=p.relative_to(root).as_posix()
    assert key not in changes and p.resolve() not in shared
    dst=archive/key;dst.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(p,dst)
    changes[key]={'path':key,'sha256':digest(p),'bytes':p.stat().st_size}
    assert digest(dst)==changes[key]['sha256']
def owners(p):
    needle=p.name.encode()
    return [f for f,s in texts.items() if f!=p and needle in s]
def retire(p):
    save(p);p.unlink();texts.pop(p,None);changes[p.relative_to(root).as_posix()]['action']='archive'
def redirect(p,destination):
    save(p);p.write_text('<!doctype html><meta charset="utf-8"><script>location.replace('+json.dumps(destination)+'+location.search+location.hash)</script>')
    texts[p]=p.read_bytes();changes[p.relative_to(root).as_posix()].update(action='redirect',target=destination,newSha256=digest(p))
# Safe old native bundles: same previously approved retirement policy as P650.
bundles=sorted((p for p in (b/'assets').glob('index-*.js') if p.is_file()),key=lambda p:p.stat().st_size,reverse=True)
for p in bundles:
    if size()<target:break
    if p.resolve() in shared:continue
    refs=owners(p)
    if not refs or not all(f.parent==b and legacy.fullmatch(f.name) for f in refs):continue
    if not (b/'play-p581.html').is_file():continue
    for f in refs:redirect(f,'play-p581.html')
    retire(p)
    print('WF_RETIRED_LEGACY',p.name,'remaining',size(),flush=True)
# Superseded experimental Greece variants: use same allowlist as earlier P650.
# Do not touch an entry or bundle unless its exact references are confined to
# the old floor directory and its own old entry points.
for v in ['610','611','612','613']:
    if size()<target:break
    floor=b/('floor02-p'+v); assets=floor/'assets'
    entries={floor/'index.html':'../floor02-p630/index.html',b/('play-p'+v+'.html'):'play-p640.html',b/'floor01-p599'/('tower-p'+v+'.html'):'tower-p640.html'}
    if not all(p.is_file() and (p.parent/dest).resolve().is_file() for p,dest in entries.items()):continue
    if any(p.resolve() in shared for p in entries):continue
    candidates=[]
    for p in assets.rglob('*'):
        if not p.is_file() or p.suffix not in {'.js','.css','.map'} or p.resolve() in shared:continue
        refs=owners(p)
        if refs and all(f in entries or f.is_relative_to(floor) for f in refs):candidates.append(p)
    if not candidates:continue
    # A retained file inside the old directory can reference a removed bundle;
    # archive only executables in this already superseded experiment.
    for p,dest in entries.items():redirect(p,dest)
    for p in candidates:retire(p)
    print('WF_RETIRED_GREECE',v,'remaining',size(),flush=True)
assert all(p.exists() for p in shared)
report={'sourceArtifact':15717827761,'before':before,'after':size(),'changes':list(changes.values())}
archive.mkdir(exist_ok=True)
(archive/'retirement.json').write_text(json.dumps(report,indent=2))
(b/'highfly/wf-n3-retirement.json').write_text(json.dumps(report,indent=2))
# Every old file, except the explicit archived executable/redirects, must match.
for line in Path('protected.sha256').read_text().splitlines():
    h,name=line.split('  ',1);key=name.removeprefix('./');p=root/key
    if key in changes:
        c=changes[key];assert h==c['sha256']
        assert digest(archive/key)==h
        if c['action']=='redirect':assert digest(p)==c['newSha256']
        else:assert not p.exists()
    else:assert p.is_file() and digest(p)==h,key
for n in protected_names:assert ('preview-p55/'+n) not in changes
print('WF_RETIREMENT '+json.dumps(report),flush=True)
assert size()<1_000_000_000, f'Insufficient safe space: {size()} bytes. No publishing.'
