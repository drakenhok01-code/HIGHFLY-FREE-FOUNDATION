from pathlib import Path
import urllib.request, urllib.parse, urllib.error, hashlib, json, re, sys
from html.parser import HTMLParser
class References(HTMLParser):
 def __init__(self): super().__init__(); self.links=set()
 def handle_starttag(self,tag,attrs):
  a=dict(attrs)
  if tag=='script' and a.get('src'): self.links.add(a['src'])
  if tag=='link' and a.get('href') and a.get('rel') in ('stylesheet','modulepreload','preload'): self.links.add(a['href'])
root=Path('recovery');root.mkdir(exist_ok=True)
sites={'p053':'https://highfly-arvelia-castle-editor-p053.vercel.app/','r4':'https://highfly-arvelia-p052-r4-backup.vercel.app/'}
report={}
for name,origin in sites.items():
 folder=root/name;folder.mkdir(exist_ok=True);records={}
 def get(path):
  uri=urllib.parse.urljoin(origin,path);u=urllib.parse.urlparse(uri)
  if u.netloc!=urllib.parse.urlparse(origin).netloc or u.scheme!='https':return None
  relative=u.path.lstrip('/') or 'index.html'
  if '..' in Path(relative).parts:return None
  try:
   with urllib.request.urlopen(urllib.request.Request(uri,headers={'User-Agent':'HIGHFLY-P06-owner-recovery/1.0'}),timeout=40) as r:
    if urllib.parse.urlparse(r.url).netloc!=u.netloc:raise ValueError('Redirected off origin')
    content=r.read(80*1024*1024+1);ct=r.headers.get('Content-Type','')
    if len(content)>80*1024*1024:raise ValueError('File too large')
    if relative!='index.html' and 'text/html' in ct:raise ValueError('HTML fallback instead of requested file')
    p=folder/relative;p.parent.mkdir(parents=True,exist_ok=True);p.write_bytes(content)
    records[relative]={'bytes':len(content),'sha256':hashlib.sha256(content).hexdigest(),'content_type':ct}
    return content
  except Exception as e:records[relative]={'error':str(e)};return None
 html=get('/')
 if html:
  s=html.decode('utf8','replace');parser=References();parser.feed(s)
  for p in sorted(parser.links|{'game.js','unsung.js','stylize.js','master-plan.json','terrain.json','terrain.bin','LICENSE.txt'}):get(p)
 report[name]=records
(root/'report.json').write_text(json.dumps(report,indent=2))
print(json.dumps({k:{p:v for p,v in d.items() if p in ('index.html','game.js','master-plan.json','terrain.json','terrain.bin')} for k,d in report.items()}))
# This is a recovery audit only, never a production deployment.
if not all('sha256' in report[k].get('index.html',{}) for k in sites):sys.exit('One or more original sites cannot be fetched normally; no access bypass attempted')
