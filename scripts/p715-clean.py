from pathlib import Path
import hashlib,shutil
root=Path('site');b=root/'preview-p55'
digest=lambda p:hashlib.file_digest(p.open('rb'),'sha256').hexdigest()
old={p:digest(p) for p in root.rglob('*') if p.is_file()}
src=b/'play-p714.html';s=src.read_text()
assert s.count('p714-storage.js')==1
s=s.replace('p714-storage.js','p715-storage.js')
assert s.count('</head>')==1
s=s.replace('</head>','<script src="./highfly/p715-quest.js"></script></head>')
target=b/'play-p715.html';storage=b/'highfly/p715-storage.js';fix=b/'highfly/p715-quest.js'
for x in [target,storage,fix]: assert not x.exists()
target.write_text(s)
for x in [storage,fix]:shutil.copyfile('scripts/'+x.name,x)
assert all(p.exists() and digest(p)==h for p,h in old.items())
assert set(p for p in root.rglob('*') if p.is_file())-set(old)=={target,storage,fix}
assert sum(p.stat().st_size for p in root.rglob('*') if p.is_file())<1000000000
Path('p715-checksums.txt').write_text(''.join(f'{digest(p)}  {p.relative_to(root)}\n' for p in [target,storage,fix,src,b/'play-p713.html',b/'play-p712.html']))
print('P715 preserved',len(old),'original files')
