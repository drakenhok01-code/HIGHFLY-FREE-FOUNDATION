from pathlib import Path
import hashlib,json
r=Path('site');b=r/'preview-p55';h=b/'highfly'
orig=b/'play-mvk-r02.html';s=orig.read_text()
assert s.count('mvk-r02-entry.js')==1 and s.count('mvk-r02-storage.js')==1
storage=(h/'mvk-r02-storage.js').read_text()
assert "hf-mvk-r02:',ancestors=[" in storage
(h/'mvk-r03-storage.js').write_text(storage.replace("hf-mvk-r02:',ancestors=[","hf-mvk-r03:',ancestors=['hf-mvk-r02:',",1))
(b/'play-mvk-r03.html').write_text(s.replace('mvk-r02-entry.js','mvk-r03-entry.js').replace('mvk-r02-storage.js','mvk-r03-storage.js'))
size=sum(p.stat().st_size for p in r.rglob('*') if p.is_file())
print('MVK_R03_PAGES_BYTES',size)
assert size<980000000
paths=[b/'play-p715.html',orig,b/'play-mvk-r03.html',h/'mvk-r03-entry.js',h/'mvk-r03-storage.js',h/'mvk-r02/catalog.json',h/'mvk-r02/layouts/VK_ValleyTown.json']
Path('evidence').mkdir(exist_ok=True)
Path('evidence/mvk-r03-checksums.txt').write_text(''.join(f'{hashlib.file_digest(p.open("rb"),"sha256").hexdigest()}  {p.relative_to(r)}\n' for p in paths))
