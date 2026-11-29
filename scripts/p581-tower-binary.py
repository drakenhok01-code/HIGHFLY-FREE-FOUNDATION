"""Make additive tower entries from the verified P581 binary, never rebuild the engine."""
from pathlib import Path
import re,json,hashlib,shutil,os
base=Path('backup');out=Path('overlay');out.mkdir(exist_ok=True)
html=(base/'play-p581.html').read_text()
assert '</body>' in html and '<head>' in html
sha=lambda b:hashlib.sha256(b).hexdigest()
source={p.name:p.read_text() for p in (base/'assets').glob('*.js')}
assert source
modified={};counts={}
for name,original in source.items():
 s=original
 if re.search(r'\bregionSize\s*:\s*16384\b',s):
  s,n=re.subn(r'(\bregionSize\s*:\s*)16384\b',r'\g<1>4096',s)
  counts['regionSize']=counts.get('regionSize',0)+n
 if 'Incomplete original region data' in s:
  at=s.index('Incomplete original region data')
  start=max(0,at-300)
  pre=s[start:at]
  pre,n=re.subn(r'(\.placements\.length\s*!==?\s*)8\b',r'\g<1>1',pre)
  if n==0:pre,n=re.subn(r'\b8(\s*!==?\s*[\w$]+\.placements\.length)',r'1\g<1>',pre)
  assert n==1,('region count guard',pre)
  s=s[:start]+pre+s[at:];counts['placementGuard']=1
 if 'native-relief-' in s:
  s=s.replace('native-relief-','tower-p581/floor-2/native-relief-')
 if s!=original:modified[name]=s
assert counts=={'regionSize':1,'placementGuard':1},counts
# Clone only changed JS chunks and any chunk that refers to them. Original assets stay byte-identical.
names={n:n[:-3]+'-tower-p581.js' for n in modified}
while True:
 added=[n for n,s in source.items() if n not in names and any(old in s for old in names)]
 if not added:break
 names.update({n:n[:-3]+'-tower-p581.js' for n in added})
def redirect(s):
 for old,new in names.items():s=s.replace(old,new)
 return s
for old,new in names.items():
 p=out/'assets'/new;p.parent.mkdir(exist_ok=True);p.write_text(redirect(modified.get(old,source[old])))
floor2=redirect(html)
assert floor2!=html,'No changed entry loaded'
# Preserve original HTML, settings and scripts on floor 1; only add the portal addon.
addon='<script defer src="./highfly/p581-tower-addon.js"></script>'
(out/'play-p581-tower.html').write_text(html.replace('</body>',addon+'</body>',1))
boot='<script>'+Path('scripts/p581-tower-floor2-boot.js').read_text()+'</script>'
(out/'play-p581-tower-floor2.html').write_text(floor2.replace('<head>','<head>'+boot,1).replace('</body>',addon+'</body>',1))
shutil.copy2('scripts/p581-tower-addon.js',out/'highfly/p581-tower-addon.js')
shutil.copy2(base/'highfly/native-relief-core.png',out/'highfly/tower-p581/floor-2/native-relief-core.png')
assert (out/'play-p581-tower.html').read_text().replace(addon,'')==html
report=json.loads((out/'highfly/tower-p581/terrain-report.json').read_text())
report.update({'version':'P581-R3-TOWER-A','baseCommit':'7f6db1ad2b55be656038e044584867f3d8dec086','commit':os.environ['GITHUB_SHA'],'floor1ExactExecutable':True,'floor1Regions':8,'floor2Regions':1,'originalHtmlSha256':sha(html.encode()),'changedBundleAnchors':counts,'changedChunks':names,'originalJS':{n:sha((base/'assets'/n).read_bytes()) for n in names}})
(out/'highfly/tower-p581/release.json').write_text(json.dumps(report,indent=2))
print('TOWER_BINARY_PATCH',json.dumps(counts),names)
