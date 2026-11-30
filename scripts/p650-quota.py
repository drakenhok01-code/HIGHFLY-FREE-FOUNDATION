"""Prune only obsolete executable entry points; retain exact previous artifact."""
from pathlib import Path
import hashlib, json, re
root=Path("site"); b=root/"preview-p55"
digest=lambda p:hashlib.file_digest(p.open("rb"),"sha256").hexdigest()
size=lambda:sum(p.stat().st_size for p in root.rglob("*") if p.is_file())
shared=set()
for m in root.rglob("shared-assets.json"):
    for f in json.loads(m.read_text()).get("files",[]):
        if f.get("target"):shared.add((m.parent/f["target"]).resolve())
protected={(b/"assets"/p.name).resolve() for p in Path("dist/assets").glob("*") if p.is_file()}
allowed=re.compile(r"play-p(?:5[0-7][0-9]|580)\.html")
entries=[]
texts={p:p.read_bytes() for p in root.rglob("*") if p.is_file() and p.suffix.lower() in {".html",".js",".mjs",".css",".json",".map"}}
bundles=sorted((p for p in (b/"assets").glob("index-*.js") if p.is_file()),key=lambda p:p.stat().st_size,reverse=True)
print("P650 actual native bundles",[(p.name,p.stat().st_size) for p in bundles],flush=True)
before=size()
for p in bundles:
    if size()<995000000:break
    if p.resolve() in shared or p.resolve() in protected:continue
    needle=p.name.encode()
    owners=[f for f,s in texts.items() if f!=p and needle in s]
    if any(f.parent!=b or not allowed.fullmatch(f.name) for f in owners):
        print("P650 protected",p.name,[str(f.relative_to(root)) for f in owners],flush=True);continue
    for f in owners:
        entries.append({"path":str(f.relative_to(root)),"sha256":digest(f),"bytes":f.stat().st_size,"redirect":"play-p581.html"})
        f.write_text('<!doctype html><meta charset="utf-8"><script>location.replace("play-p581.html"+location.search+location.hash)</script>')
        texts[f]=f.read_bytes()
    entries.append({"path":str(p.relative_to(root)),"sha256":digest(p),"bytes":p.stat().st_size})
    p.unlink();texts.pop(p,None)
    print("P650 archived obsolete native bundle",p.name,"remaining",size(),flush=True)
assert all(p.exists() for p in shared)
report={"backupArtifact":15407594023,"before":before,"after":size(),"entries":entries}
(b/"highfly/p650-native-archive.json").write_text(json.dumps(report,indent=2))
print("P650_NATIVE_QUOTA "+json.dumps(report),flush=True)
