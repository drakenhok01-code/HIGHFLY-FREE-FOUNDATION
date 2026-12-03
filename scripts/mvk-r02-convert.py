"""Read the exact Godot 0.3.0 distribution. Preserve source models and placement data, not re-model."""
import argparse,collections,hashlib,json,math,re,shutil,struct,zipfile
from pathlib import Path,PurePosixPath
from itertools import product
ap=argparse.ArgumentParser();ap.add_argument('zip');ap.add_argument('out');args=ap.parse_args()
p=Path(args.zip);out=Path(args.out)
assert hashlib.file_digest(p.open('rb'),'sha256').hexdigest()=='701788b32beeca87263db0ff446230b16744c32c569db342aabbb660d03bb612'
z=zipfile.ZipFile(p);root='MedievalVillageKit_Godot/'
names={n.removeprefix(root) for n in z.namelist() if n.startswith(root) and not n.endswith('/')}
def raw(k):return z.read(root+k)
def load(k):return json.loads(raw(k))
def write(k,o):
 q=out/k;q.parent.mkdir(parents=True,exist_ok=True);q.write_text(json.dumps(o,ensure_ascii=False,separators=(',',':')),encoding='utf8')
def copy(k):
 assert k in names and '..' not in PurePosixPath(k).parts
 q=out/k;q.parent.mkdir(parents=True,exist_ok=True)
 with z.open(root+k) as r,q.open('wb') as w:shutil.copyfileobj(r,w)
assert b'CC0 1.0 Universal' in raw('LICENSE.txt')
pieces=load('kit/data/pieces.json');materials=load('kit/data/materials.json')
assert len(pieces)==1473 and len(materials)==200
for k,m in materials.items():
 path=m['tres'].removeprefix('res://');s=raw(path).decode();refs={}
 for x in re.finditer(r'^\[ext_resource type="([^"]+)" path="res://([^"]+)" id="([^"]+)"\]',s,re.M):refs[x[3]]=x[2]
 main=s.split('[resource]')[-1];params={}
 for key,val in re.findall(r'^shader_parameter/(\w+) = (.+)$',main,re.M):
  ref=re.fullmatch(r'ExtResource\("([^"]+)"\)',val);vec=re.match(r'(?:Color|Vector[234])\((.+)\)',val)
  if ref:params[key]=refs[ref[1]]
  elif vec:params[key]=[float(x) for x in vec[1].split(',')]
  elif val in ['true','false']:params[key]=val=='true'
  else:
   try:params[key]=float(val)
   except ValueError:params[key]=val
 sh=re.search(r'^shader = ExtResource\("([^"]+)"\)',main,re.M)
 m['shader']=refs[sh[1]] if sh else None;m['params']=params
def matrix(x):
 b=x['basis'];o=x['origin'];m=[b[0][0],b[1][0],b[2][0],0,b[0][1],b[1][1],b[2][1],0,b[0][2],b[1][2],b[2][2],0,*o,1]
 assert all(math.isfinite(v) for v in m);return m
for key,piece in pieces.items():
 path=piece['glb'].removeprefix('res://');assert path in names
 with z.open(root+path) as f:
  magic,ver,size,jlen,jkind=struct.unpack('<4sIIII',f.read(20));assert magic==b'glTF' and ver==2 and jkind==0x4e4f534a
  j=json.loads(f.read(jlen))
 assert all('COLOR_0' in p['attributes'] for mesh in j['meshes'] for p in mesh['primitives']) or any('COLOR_0' in p['attributes'] for mesh in j['meshes'] for p in mesh['primitives'])
 # The author's exporter maps repeated GLB slot names (e.g. __s57) to
 # canonical library surfaces. Layout overrides already use surface index.
 glb_names=piece['glb_materials'];surfaces=piece['surfaces']
 assert len(glb_names)==len(surfaces),(key,'surface count')
 assert len(set(glb_names))==len(glb_names),(key,'ambiguous GLB names')
 assert all(isinstance(i,int) and 0<=i<len(surfaces) for i in piece['slot_map'].values()),key
 declared=set(glb_names)
 used={j['materials'][p['material']].get('name') for mesh in j['meshes'] for p in mesh['primitives'] if 'material' in p}
 assert used<=declared,(key,'unexpected GLB materials',used-declared)
 piece['asset']=path
 props=piece.get('props',{});box=props.get('vki_collider',[])
 if isinstance(box,str):box=json.loads(box)
 piece['boxes']=[[x,z,-y,abs(sx),abs(sz),abs(sy)] for x,y,z,sx,sy,sz in box] if not(props.get('vki_class')=='overlay' and props.get('vki_nav')=='none') else []
 piece['ground']=any(materials.get(m,{}).get('kind')=='kitterrain' and m!='M_VKT_Water' for m in piece['surfaces'])
 # Original source names retained; families translated without changing IDs.
 translations={'TownWall':'Murallas','Gatehouse':'Puerta fortificada','Wall':'Paredes','Corner':'Esquinas','Roof':'Tejados','Bridge':'Puentes','Prop':'Accesorios','Deco':'Decoración','Banner':'Estandartes','Floor':'Suelos','Stair':'Escaleras','Door':'Puertas','Window':'Ventanas','Furniture':'Mobiliario','Cave':'Cuevas','Dungeon':'Mazmorras','Ground':'Terreno','Terrain':'Terreno','Harbour':'Puerto','Tree':'Árboles','Mine':'Minería','Sewer':'Alcantarillas','Farm':'Agricultura','Unique':'Escenarios únicos'}
 family=PurePosixPath(path).parent.name;piece['familyEs']=translations.get(family,family)
world=raw('kit/world.tres').decode();resources={}
for block in re.split(r'(?=^\[(?:sub_resource|resource)\b)',world,flags=re.M):
 h=re.match(r'\[sub_resource .*?id="([^"]+)"\]',block)
 if h:resources[h[1]]=block
graph={}
for block in resources.values():
 n=re.search(r'^Name = "([^"]+)"',block,re.M)
 if not n:continue
 links=[]
 for rid in re.findall(r'SubResource\("([^"]+)"\)',block):
  fields=dict(re.findall(r'^(Id|Kind|Target|Arrive) = "([^"]*)"',resources.get(rid,''),re.M))
  if fields:links.append(fields)
 graph[n[1]]=links
assert len(graph)==20 and sum(map(len,graph.values()))==39
catalog=[];runtime=set();total=0
material_audit={'layouts':0,'placements':0,'surfaces':0,'overrides':0,'aliases':0,'unresolved':[],'levels':[]}
for k in sorted(names):
 if not k.endswith('.json') or not(k.startswith('kit/data/layouts/') or k.startswith('kit/data/structures/')):continue
 q=load(k);pl=q.get('placements',[]);total+=len(pl);ids=set()
 for x in pl:
  m=pieces[x['piece']];x['matrix']=matrix(x);ids.add(x['piece'])
  overrides=x.get('mat',{})
  for slot,override in overrides.items():
   assert slot.isdecimal() and 0<=int(slot)<len(m['surfaces']),(q['name'],x['piece'],slot)
   assert override in materials,(q['name'],x['piece'],override)
  material_audit['overrides']+=len(overrides)
  for i,canonical in enumerate(m['surfaces']):
   resolved=overrides.get(str(i),canonical)
   material_audit['surfaces']+=1
   if m['glb_materials'][i]!=canonical:material_audit['aliases']+=1
   if resolved not in materials:material_audit['unresolved'].append([q['name'],x['piece'],i,resolved])
 material_audit['layouts']+=1;material_audit['placements']+=len(pl)
 if q['name'] in graph:material_audit['levels'].append(q['name'])
 if q['name'] in graph:runtime.update(ids)
 dest='layouts/'+Path(k).stem+'.json' if '/layouts/' in k else 'structures/'+Path(k).stem+'.json'
 write(dest,q);catalog.append({'name':q['name'],'path':dest,'placements':len(pl),'uniqueModels':len(ids),'tris':sum(pieces[x['piece']]['tris'] for x in pl)})
assert len(catalog)==74 and total==13932 and len(runtime)==864
assert set(material_audit['levels'])==set(graph)
write('material-audit.json',material_audit)
assert not material_audit['unresolved'],material_audit['unresolved'][:25]
print('MVK_R02_MATERIALS',json.dumps({**material_audit,'levels':len(material_audit['levels'])}))
town=next(q for q in catalog if q['name']=='VK_ValleyTown');assert town['placements']==5370 and town['uniqueModels']==383
# Copy only models needed by the original twenty levels into the playable package;
# preserve all 1,473 models in the original verified source archive.
for id in sorted(runtime):copy(pieces[id]['asset'])
for k in sorted(names):
 if k.startswith('kit/textures/') and k.endswith('.png'):copy(k)
 if k.startswith('kit/materials/') and k.endswith('.tres'):copy(k)
 if k.startswith('addons/medieval_kit/Shaders/') and k.endswith(('.gdshader','.gdshaderinc')):copy(k)
for k in ['LICENSE.txt','README.txt','kit/world.tres','kit/data/pieces.json','kit/data/materials.json']:copy(k)
write('catalog.json',{'pieces':pieces,'materials':materials,'scenes':catalog,'world':graph,'runtimeModels':sorted(runtime)})
write('audit.json',{'sourceSha256':hashlib.file_digest(p.open('rb'),'sha256').hexdigest(),'files':len(names),'models':len(pieces),'materials':len(materials),'layoutsAndStructures':len(catalog),'placements':total,'worldLevels':len(graph),'links':sum(map(len,graph.values())),'town':town,'runtimeModels':len(runtime),'sourceGeometryUnmodified':True,'shaderParity':'partial; adapted PBR, no Godot shader execution','colliderOverrides':'original boxes preserved; TSCN per-instance override audit pending'})
print('MVK_R01_CONVERSION',json.dumps(town), 'all placements',total)
