"""Lossless packing of new source-generated caches only. Preserve every old byte."""
import gzip,hashlib,json,pathlib
p=pathlib.Path('site/preview-p55/highfly/leonil-generated')
report=[]
for f in sorted(p.glob('*.json')):
    raw=f.read_bytes()
    data=gzip.compress(raw,compresslevel=9,mtime=0)
    assert gzip.decompress(data)==raw
    target=f.with_suffix('.json.gz')
    target.write_bytes(data)
    assert gzip.decompress(target.read_bytes())==raw
    report.append(dict(file=f.name,raw=len(raw),compressed=len(data),sha256=hashlib.sha256(raw).hexdigest()))
    f.unlink()
assert len(report)==9
print('WF_LOSSLESS_PACK '+json.dumps(report))
print('WF_LOSSLESS_SAVED',sum(x['raw']-x['compressed'] for x in report))
