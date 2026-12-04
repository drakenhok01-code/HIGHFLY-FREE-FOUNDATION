from pathlib import Path
import json,urllib.request,concurrent.futures
g=Path('/tmp/guildhall');out=Path('evidence');p=Path('candidate')
def get(u):
 with urllib.request.urlopen(u,timeout=25) as r:return json.load(r)
original=get('https://highfly-arvelia-castle-editor-p053.vercel.app/model-audit.json')
recipes={f.stem:json.loads(f.read_text()) for f in (g/'data/tiles').glob('*.json')}
missing={k:sorted({q['piece'] for q in r['pieces'] if q['piece'] not in original}) for k,r in recipes.items()}
# Preserve exact existing recipes and include new ones only when every dependency is already in the old model audit.
approved={k:r for k,r in recipes.items() if not missing[k]}
d=p/'guild';d.mkdir(exist_ok=True)
for k,r in approved.items():(d/(k+'.json')).write_text(json.dumps(r,ensure_ascii=False))
(g/'LICENSE').read_bytes()
(p/'GUILDHALL-LICENSE.txt').write_bytes((g/'LICENSE').read_bytes())
from collections import Counter
packs=Counter(k.split('/')[0] for k in original)
sources=Counter(q['piece'].split('/')[0] for r in recipes.values() for q in r['pieces'])
# Distinguish indexed assets from imported private SOURCE and from absent packs.
report={'modelPacks':dict(sorted(packs.items())),'recipePieceReferencesByPack':dict(sorted(sources.items())),'sourcePrivate':'Existing local ZIP importer preserved; actual user imported count not available in CI','existingModels':len(original),'upstreamRecipes':len(recipes),'recipesWithExistingModels':len(approved),'unresolvedByRecipe':{k:v for k,v in missing.items() if v},'npcRecipes':len(list((g/'data/npcs').glob('*.json'))),'note':'No new GLB claimed; compare upstream catalog and license before adding missing models.'}
(out/'catalog-audit.json').write_text(json.dumps(report,indent=2))
print('P06_CATALOG '+json.dumps(report))

# Record the exact source revision for later incremental updates.
import subprocess
(out/'guildhall-revision.txt').write_text(subprocess.check_output(['git','-C',str(g),'rev-parse','HEAD'],text=True))
