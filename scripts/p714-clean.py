from pathlib import Path
import hashlib,re,shutil
root=Path('site');base=root/'preview-p55'
digest=lambda p:hashlib.file_digest(p.open('rb'),'sha256').hexdigest()
old={p:digest(p) for p in root.rglob('*') if p.is_file()}
src=base/'play-p713.html';s=src.read_text()
assert s.count('p713-storage.js')==1
# P650 already retired all eight regions in the compiled native engine.
# P700 replaced the Nexus gate; P713 removed Arvelia and Monolith entry.
# Fail closed if any historical executable overlay has returned.
forbidden=r'(p(?:599|620|630|640|650|651|652)-(?:gate|nexus|greek|travel|runtime)[^/"\s]*|p(?:700|701|702|703|704|710)-(?:one-world|arvelia|inspector)|p712-(?:entry|arvelia-plaza|monolith))\.js'
assert not re.search(forbidden,s,re.I), 'Unexpected experimental entry in P713'
s=s.replace('p713-storage.js','p714-storage.js')
target=base/'play-p714.html';storage=base/'highfly/p714-storage.js'
assert not target.exists() and not storage.exists()
target.write_text(s);shutil.copyfile('scripts/p714-storage.js',storage)
assert all(p.exists() and digest(p)==h for p,h in old.items())
assert set(p for p in root.rglob('*') if p.is_file())-set(old)=={target,storage}
assert sum(p.stat().st_size for p in root.rglob('*') if p.is_file())<1000000000
paths=[target,storage,src,base/'play-p712.html',base/'play-p652.html',base/'play-p704.html']
Path('p714-checksums.txt').write_text(''.join(f'{digest(p)}  {p.relative_to(root)}\n' for p in paths))
print('P714 protected',len(old),'files. Native core unchanged; no experimental script entries.')
