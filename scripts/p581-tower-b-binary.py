"""Tower B: reuse the approved P581 terrain and compiled engine; filter city data only."""
from pathlib import Path
import json,re,hashlib,shutil,os
base=Path('backup');out=Path('overlay');out.mkdir(exist_ok=True)
html=(base/'play-p581.html').read_text()
assert '</body>' in html and '<head>' in html
root=out/'highfly/tower-p581-b/floor-2';root.mkdir(parents=True,exist_ok=True)
def subset(src,dst,field):
 d=json.loads((base/src).read_text());d[field]=[v for v in d[field] if v['seed']==3];assert len(d[field])==1,(src,d[field])
 (root/dst).write_text(json.dumps(d,separators=(',',':')));return d[field][0]
p=subset('highfly/regions-p575/placements.json','placements.json','placements')
subset('highfly/regions/placements.json','native-placements.json','placements')
subset('highfly/p564-p575/atlas.json','atlas.json','regions')
# No edits to native height maps, shaders, terrain settings or camera.
src={p.name:p.read_text() for p in (base/'assets').glob('*.js')};modified={};count=0
for n,s in src.items():
 if 'Incomplete original region data' not in s:continue
 at=s.index('Incomplete original region data');start=max(0,at-300);pre=s[start:at]
 pre,k=re.subn(r'(\.placements\.length\s*!==?\s*)8\b',r'\g<1>1',pre)
 if k==0:pre,k=re.subn(r'\b8(\s*!==?\s*[\w$]+\.placements\.length)',r'1\g<1>',pre)
 assert k==1,('region count guard',pre);count+=k
 s=s[:start]+pre+s[at:]
 s=s.replace('8 regiones asignadas · carga por proximidad','Piso 2 · Puertaria · zona de exploración')
 modified[n]=s
assert count==1
names={n:n[:-3]+'-tower-p581-b.js' for n in modified}
while True:
 added=[n for n,s in src.items() if n not in names and any(old in s for old in names)]
 if not added:break
 names.update({n:n[:-3]+'-tower-p581-b.js' for n in added})
def redirect(s):
 for old,new in names.items():s=s.replace(old,new)
 return s
for old,new in names.items():
 dst=out/'assets'/new;dst.parent.mkdir(exist_ok=True);dst.write_text(redirect(modified.get(old,src[old])))
floor2=redirect(html);assert floor2!=html
addon='<script defer src="./highfly/p581-tower-b-addon.js"></script>'
(out/'play-p581-tower-b.html').write_text(html.replace('</body>',addon+'</body>',1))
boot='<script>'+Path('scripts/p581-tower-b-floor2-boot.js').read_text()+'</script>'
(out/'play-p581-tower-b-floor2.html').write_text(floor2.replace('<head>','<head>'+boot,1).replace('</body>',addon+'</body>',1))
shutil.copy2('scripts/p581-tower-b-addon.js',out/'highfly/p581-tower-b-addon.js')
assert (out/'play-p581-tower-b.html').read_text().replace(addon,'')==html
sha=lambda f:hashlib.sha256(f.read_bytes()).hexdigest()
report={'version':'P581-R3-TOWER-B','commit':os.environ['GITHUB_SHA'],'baseCommit':'7f6db1ad2b55be656038e044584867f3d8dec086','floor1ExactExecutable':True,'floor1Regions':8,'floor2Regions':1,'nativeWorldSize':16384,'playableZoneSize':4096,'physicalTerrainReduced':False,'city':'Puertaria','cityPlacement':p,'nativeHeightHashes':{n:sha(base/'world'/n) for n in ['world.json','core_h.bin','region_h.bin']},'changedBundleAnchors':{'placementGuard':1},'changedChunks':names}
(out/'highfly/tower-p581-b/release.json').write_text(json.dumps(report,indent=2))
print('TOWER_B',json.dumps(report))
