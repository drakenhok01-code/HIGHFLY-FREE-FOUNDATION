from pathlib import Path
import re,hashlib,urllib.request,json
root=Path('site'); entry=root/'preview-p55/play-p715.html'; h=entry.read_text()
digest=lambda p:hashlib.file_digest(p.open('rb'),'sha256').hexdigest()
paths={'preview-p55/play-p715.html','preview-p55/highfly/p715-storage.js','preview-p55/highfly/p715-quest.js'}
for u in re.findall(r'(?:src|href)=["\']([^"\']+)["\']',h):
 if u.startswith('/HIGHFLY-FREE-FOUNDATION/'): paths.add(u.removeprefix('/HIGHFLY-FREE-FOUNDATION/'))
 elif u.startswith('./'): paths.add('preview-p55/'+u[2:])
live='https://drakenhok01-code.github.io/HIGHFLY-FREE-FOUNDATION/'
report={}
for name in sorted(paths):
 p=root/name
 assert p.is_file(),name
 with urllib.request.urlopen(live+name,timeout=90) as r: actual=hashlib.sha256(r.read()).hexdigest()
 expected=digest(p)
 assert actual==expected, f'Live Pages mismatch: {name}'
 report[name]=expected
Path('evidence/live-pages-parity.json').write_text(json.dumps(report,indent=2))
Path('evidence/pages-manifest.sha256').write_text(''.join(f'{digest(p)}  {p.relative_to(root)}\n' for p in sorted(root.rglob('*')) if p.is_file()))
print('EXACT_LIVE_PAGES_MATCH',len(report),'entry scripts/styles, package files',len(list(root.rglob('*'))))
