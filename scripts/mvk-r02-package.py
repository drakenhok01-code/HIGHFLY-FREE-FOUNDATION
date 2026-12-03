from pathlib import Path
import hashlib,shutil,json
root=Path('site');b=root/'preview-p55';src=b/'play-p715.html';s=src.read_text()
assert s.count('p715-storage.js')==1 and s.count('</body>')==1
assert s.count('p715-quest.js')==1
storage=(b/'highfly/p715-storage.js').read_text()
assert "hf715-quest:',ancestors=[" in storage
storage=storage.replace("hf715-quest:',ancestors=[","hf-mvk-r02:',ancestors=['hf715-quest:',")
(b/'highfly/mvk-r02-storage.js').write_text(storage)
s=s.replace('p715-storage.js','mvk-r02-storage.js').replace('</body>','<script type="module" src="./highfly/mvk-r02-entry.js"></script></body>')
(b/'play-mvk-r02.html').write_text(s)
# Do not change stable HTML, root launcher, or old assets.
size=sum(p.stat().st_size for p in root.rglob('*') if p.is_file())
kit=sum(p.stat().st_size for p in (b/'highfly/mvk-r02').rglob('*') if p.is_file())
Path('evidence').mkdir(exist_ok=True)
Path('evidence/pages-size.json').write_text(json.dumps({'candidateBytes':size,'kitBytes':kit,'pagesPublishedSiteLimitBytes':1000000000,'fitsExistingSite':size<1000000000},indent=2))
print('MVK_R02_PAGES_BYTES',size,'KIT_BYTES',kit)
