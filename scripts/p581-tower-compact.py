"""P581 tower: compact second-floor terrain data, preserving the native 1m core and original geometry scale.
Run after the pinned Unsung build and P581 data restore. No paid assets."""
import gzip,json,math
from pathlib import Path
import numpy as np
from PIL import Image
root=Path('backup'); hf=root/'highfly'; output=Path('overlay/highfly/tower-p581')
read=lambda p:json.loads(p.read_text())
def write(p,v):p.parent.mkdir(parents=True,exist_ok=True);p.write_text(json.dumps(v,separators=(',',':')))
meta=read(root/'world/world.json'); old=meta['region']; assert old['size']==16384 and old['res']==2048
raw=np.frombuffer(gzip.decompress((root/'world/region_h.bin').read_bytes()),dtype='<u2').reshape(old['res'],old['res'])
core=meta['core']; assert core['size']==2048
coreRaw=np.frombuffer(gzip.decompress((root/'world/core_h.bin').read_bytes()),dtype='<u2').reshape(core['res'],core['res'])
coreH=core['min']+coreRaw.astype(np.float32)*(core['max']-core['min'])/65535
# Maintain equal GPU texture dimensions: native AO array uses one texture size for both layers.
# Interpolation preserves the original regional height field (not invented extra detail).
N=2048; SIZE=4096
cut=raw[768:1280,768:1280].astype(np.float32)
base=np.asarray(Image.fromarray(cut).resize((N,N),Image.Resampling.BILINEAR),dtype=np.float32)
base=old['min']+base*(old['max']-old['min'])/65535
axis=(np.arange(N,dtype=np.float32)+.5)*SIZE/N-SIZE/2
x,z=np.meshgrid(axis,axis); edge=np.maximum(abs(x),abs(z))
smooth=lambda t:np.clip(t,0,1)**2*(3-2*np.clip(t,0,1))
rim=smooth((edge-1820)/210)
placements=read(hf/'regions-p575/placements.json')['placements']
atlas=read(hf/'p564-p575/atlas.json')
overview=read(hf/'native-overview.json')
def sample(h,size,x,z):
 n=h.shape[0]; fx=max(0,min(n-1.0001,(x/size+.5)*n-.5));fz=max(0,min(n-1.0001,(z/size+.5)*n-.5))
 i,j=int(fx),int(fz);a,b=fx-i,fz-j
 return float((h[j,i]*(1-a)+h[j,i+1]*a)*(1-b)+(h[j+1,i]*(1-a)+h[j+1,i+1]*a)*b)
report=[]
for floor,seed,city in [(2,3,'Puertaria')]:
 d=output/f'floor-{floor}';d.mkdir(parents=True,exist_ok=True)
 h=base.copy()
 # Different outer landform in floor 2; the native core and cliff gateway remain intact.
 if floor==2:h+=smooth((edge-1150)/350)*(8*np.sin(x/120)*np.cos(z/150)-7)
 h=h*(1-rim)-18*rim
 lo=int(np.floor(h.min()))-1;hi=int(np.ceil(h.max()))+1
 q=np.rint((h-lo)*65535/(hi-lo)).clip(0,65535).astype('<u2')
 (d/'region_h.bin').write_bytes(gzip.compress(q.tobytes(),compresslevel=6,mtime=0))
 m={'core':core,'region':{'size':SIZE,'res':N,'min':lo,'max':hi}}
 write(d/'world.json',m)
 p=next(v for v in placements if v['seed']==seed)
 # Refit the approved city at its original object scale; do not overlap the original core.
 oldb=p['bounds']; local={k:oldb[k]-(p['x'] if k.endswith('X') else p['z']) for k in oldb}
 candidates=[]
 for cx in range(-1700,1701,40):
  for cz in range(-1700,1701,40):
   b={k:v+(cx if k.endswith('X') else cz) for k,v in local.items()}
   if max(map(abs,b.values()))>1800:continue
   if b['minX']<1080 and b['maxX']>-1080 and b['minZ']<1080 and b['maxZ']>-1080:continue
   ys=[sample(h,SIZE,b['minX']+(b['maxX']-b['minX'])*i/6,b['minZ']+(b['maxZ']-b['minZ'])*j/6) for i in range(7) for j in range(7)]
   land=sorted(v for v in ys if v>.1);wet=1-len(land)/49
   if not land or wet>(.72 if seed==3 else .25):continue
   median=land[len(land)//2];spread=land[int(.9*(len(land)-1))]-land[int(.1*(len(land)-1))]
   level=0 if seed==3 and wet>.12 else median
   score=spread*6+abs(level-p['base'])*2+math.hypot(cx,cz)*.025+(abs(wet-.3)*120 if seed==3 else wet*300)
   candidates.append((score,cx,cz,b,level,wet))
 if not candidates:raise RuntimeError(f'No 4096m placement fits {city} at native scale')
 _,cx,cz,b,level,wet=min(candidates,key=lambda v:v[0])
 p={**p,'x':cx,'z':cz,'bounds':b,'base':level,'previousBounds':oldb,'offset':math.hypot(cx-p['x'],cz-p['z'])}
 write(d/'placements.json',{'schema':'hf-tower-floor-v1','placements':[p]})
 a=next(v for v in atlas['regions'] if v['seed']==seed)
 write(d/'atlas.json',{'schema':1,'meta':m,'regions':[{**a,'bounds':b}]})
 # Regional relief for the real compact atlas, native core relief is shared.
 small=np.asarray(Image.fromarray(h).resize((512,512),Image.Resampling.BILINEAR))
 gy,gx=np.gradient(small);lit=np.clip((gx-gy)*2,-32,32)
 rgb=np.stack([np.where(small<0,36,77+np.clip(small/8,0,48)),np.where(small<0,76,112+np.clip(small/10,0,32)),np.where(small<0,115,70+np.clip(small/15,0,28))],axis=-1)
 Image.fromarray(np.clip(rgb+lit[...,None],0,255).astype(np.uint8)).save(d/'native-relief-region.png')
 report.append({'floor':floor,'city':city,'seed':seed,'size':SIZE,'coreSize':core['size'],'textureRes':N,'bounds':b,'scale':p['scale'],'wet':wet,'portal':{'x':-499,'y':210.4,'z':-70}})
write(output/'terrain-report.json',{'version':'P581-tower','originalSize':16384,'floorSize':SIZE,'floors':report})
print('HF P581 TOWER',json.dumps(report))
