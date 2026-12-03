from pathlib import Path
import hashlib,shutil
root=Path('site');b=root/'preview-p55';src=b/'play-p714.html'
s=src.read_text()
assert s.count('p714-storage.js')==1 and s.count('</body>')==1
storage=Path('scripts/p715-storage.js').read_text().replace('hf715-quest:', 'hf-mvk-r01:')
(b/'highfly/mvk-r01-storage.js').write_text(storage)
shutil.copyfile('scripts/p715-quest.js',b/'highfly/p715-quest.js')
s=s.replace('p714-storage.js','mvk-r01-storage.js').replace('</head>','<script src="./highfly/p715-quest.js"></script></head>').replace('</body>','<script type="module" src="./highfly/mvk-r01-entry.js"></script></body>')
(b/'play-mvk-r01.html').write_text(s)
(root/'index.html').write_text('<!doctype html><meta name="viewport" content="width=device-width"><meta http-equiv="refresh" content="0;url=HIGHFLY-FREE-FOUNDATION/preview-p55/play-mvk-r01.html"><a href="HIGHFLY-FREE-FOUNDATION/preview-p55/play-mvk-r01.html">Medieval World R01</a>')
# All original path-qualified URLs remain same-origin. Package only an independent candidate.
