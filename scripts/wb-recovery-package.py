from pathlib import Path
import hashlib
r=Path('site');b=r/'preview-p55';h=b/'highfly';e=Path('evidence')
for name in ['native-terrain-manifest.json','native-terrain-core.png','native-terrain-region.png','native-overview.json','native-architecture-3d.bin']:
 assert (h/name).is_file(),name
paths=[b/'play-p715.html',b/'play-mvk-r03.html',h/'world-builder-recovery.html',h/'world-builder-recovery.js',h/'native-terrain-manifest.json',h/'native-terrain-core.png',h/'native-terrain-region.png']
assert sum(p.stat().st_size for p in r.rglob('*') if p.is_file())<980000000
(e/'wb-checksums.txt').write_text(''.join(f'{hashlib.file_digest(p.open("rb"),"sha256").hexdigest()}  {p.relative_to(r)}\n' for p in paths))
