"""Exact uploaded source revision lock. Do not extract or publish the donor GLBs."""
import json, zipfile, io, hashlib, pathlib, sys
lock=json.loads(pathlib.Path('scripts/leonil/kiln-source-lock.json').read_text())
out=pathlib.Path('kiln-src');out.mkdir(exist_ok=True)
with zipfile.ZipFile(sys.argv[1]) as z:
    delivery=json.loads(z.read('delivery.json'))
    assert delivery['group']=='cathedral-square' and delivery['profile']=='editable'
    for name in ['LICENSE.txt','THIRD-PARTY-NOTICES.txt']:
        (out/name).write_bytes(z.read(name))
    for a in delivery['assets']:
        slug=a['slug']
        if slug not in lock['sources']:continue
        member=f"revisions/{a['collection']}/{a['assetId']}/{a['revisionId']}.zip"
        with zipfile.ZipFile(io.BytesIO(z.read(member))) as rev:
            s=rev.read(next(n for n in rev.namelist() if n.endswith('/source.kiln.js')))
        assert hashlib.sha256(s).hexdigest()==lock['sources'][slug],slug
        (out/(slug+'.js')).write_bytes(s)
        print('PINNED_SOURCE',slug,len(s))
assert len(list(out.glob('*.js')))==len(lock['sources'])
