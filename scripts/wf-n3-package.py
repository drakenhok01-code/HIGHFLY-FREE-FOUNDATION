from pathlib import Path
import hashlib,json,zipfile
r=Path('site');b=r/'preview-p55';h=b/'highfly';dest=h/'world-forge-n3';dest.mkdir(exist_ok=True)
p=Path('cathedral-square-runtime.zip')
assert hashlib.file_digest(p.open('rb'),'sha256').hexdigest()=='c23b2d18d5583a85b97fc462cc66bce5e9023f7aa71449c8f7fd5538517dfaf9'
z=zipfile.ZipFile(p);delivery=json.loads(z.read('delivery.json'));assert len(delivery['assets'])==22
assets=[]
for name,meta in delivery['files'].items():
 data=z.read(name);assert len(data)==meta['bytes'] and hashlib.sha256(data).hexdigest()==meta['sha256']
 if name.startswith('models/') or name.endswith('.txt'):
  q=dest/'cathedral'/name;q.parent.mkdir(parents=True,exist_ok=True);q.write_bytes(data)
for a in delivery['assets']:
 slug=a['slug'];assert (dest/'cathedral/models'/f'{slug}.glb').is_file()
 label=slug.replace('house','Casa').replace('cathedral','Catedral').replace('fountain','Fuente').replace('tree','Árbol').replace('bench','Banco').replace('stall','Puesto').replace('lantern','Farol').replace('-',' ')
 assets.append({'id':'cathedral:'+slug,'label':label,'category':'Cathedral Square','kind':'glb','path':'./world-forge-n3/cathedral/models/'+slug+'.glb'})
(dest/'catalog.json').write_text(json.dumps({'schema':1,'assets':assets},ensure_ascii=False))
s=(b/'play-p715.html').read_text();assert s.count('p715-storage.js')==1 and s.count('</body>')==1
storage=(h/'p715-storage.js').read_text();assert "hf715-quest:',ancestors=[" in storage
(h/'world-forge-n3-storage.js').write_text(storage.replace("hf715-quest:',ancestors=[","hf-wf-n3-r01:',ancestors=['hf715-quest:',",1))
(b/'play-world-forge-n3.html').write_text(s.replace('p715-storage.js','world-forge-n3-storage.js').replace('</body>','<script type="module" src="./highfly/world-forge-n3-entry.js"></script></body>'))
size=sum(p.stat().st_size for p in r.rglob('*') if p.is_file());print('WF_N3_PAGES_BYTES',size);assert size<980000000
paths=[b/'play-p715.html',b/'play-mvk-r03.html',b/'play-world-forge-n3.html',h/'world-forge-n3-entry.js',dest/'catalog.json',dest/'cathedral/models/cathedral.glb']
Path('evidence').mkdir(exist_ok=True)
Path('evidence/wf-n3-checksums.txt').write_text(''.join(f'{hashlib.file_digest(p.open("rb"),"sha256").hexdigest()}  {p.relative_to(r)}\n' for p in paths))
