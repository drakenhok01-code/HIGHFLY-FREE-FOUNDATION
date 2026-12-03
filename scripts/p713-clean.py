from pathlib import Path
import hashlib,re,shutil
root=Path('site')
base=root/'preview-p55'
digest=lambda p:hashlib.file_digest(p.open('rb'),'sha256').hexdigest()
old={p:digest(p) for p in root.rglob('*') if p.is_file()}
src=base/'play-p712.html'
s=src.read_text()
# Remove the entire executable entry, not its visual panel. Its imports create
# both monuments and civic geometry, colliders, scene hooks and teleport UI.
pattern=r'<script\b[^>]*\bsrc=["\'][^"\']*p712-entry\.js(?:\?[^"\']*)?["\'][^>]*>\s*</script\s*>'
s,n=re.subn(pattern,'',s,flags=re.I)
assert n==1,('expected exactly one modular entry',n)
assert s.count('p712-storage.js')==1
s=s.replace('p712-storage.js','p713-storage.js')
assert not re.search(r'(p712-entry|p712-monolith|p712-arvelia-plaza|p710-one-world|p710-arvelia|p704-one-world|p704-inspector)\.js',s)
target=base/'play-p713.html'
storage=base/'highfly/p713-storage.js'
assert not target.exists() and not storage.exists()
target.write_text(s)
shutil.copyfile('scripts/p713-storage.js',storage)
assert all(p.exists() and digest(p)==h for p,h in old.items())
new=set(p for p in root.rglob('*') if p.is_file())-set(old)
assert new=={target,storage},new
assert sum(p.stat().st_size for p in root.rglob('*') if p.is_file())<1000000000
paths=[target,storage,src,base/'play-p710.html',base/'play-p704.html',base/'highfly/p712-entry.js']
Path('p713-checksums.txt').write_text(''.join(f'{digest(p)}  {p.relative_to(root)}\n' for p in paths))
print('P713 EXACT CORE: protected',len(old),'files; only added clean HTML and isolated storage.')
