from pathlib import Path
import json,hashlib,re,shutil
root=Path('recovery/p053'); dest=Path('candidate');shutil.copytree(root,dest,dirs_exist_ok=True)
s=(root/'game.js').read_text()
assert hashlib.sha256((root/'game.js').read_bytes()).hexdigest()=='96bdb961d80e0cd7d273d06da5a80496849f4c29b262618b69468df3d029f7b3'
def edit(a,b,n=1):
 global s
 assert s.count(a)==n,(a[:100],s.count(a),n)
 s=s.replace(a,b)
edit("const $=id=>document.getElementById(id),","const P06Q=new URLSearchParams(location.search),P06CLEAN=P06Q.get('world')==='clean';let p06Repeat=true,p06Yaw=0,p06Start=null,p06Keys=new Set();\nconst $=id=>document.getElementById(id),")
edit("H=(x,z)=>masterHeight(x,z)","H=(x,z)=>P06CLEAN?rawH(x,z):masterHeight(x,z)")
edit("function heroicLevel(x,z){","function heroicLevel(x,z){if(P06CLEAN)return null;")
edit("const ED_KEY='highfly-arvelia-p053-castle-editor-v1'","const ED_KEY='highfly-arvelia-p06-'+(P06CLEAN?'clean-'+site.x+'-'+site.z:'arvelia')") if False else None
# Site is assigned asynchronously after all declarations. Namespace is derived from URL, not site.
edit("const ED_KEY='highfly-arvelia-p053-castle-editor-v1'","const ED_KEY='highfly-arvelia-p06-'+(P06CLEAN?'clean-'+(P06Q.get('x')||'1500')+'-'+(P06Q.get('z')||'500'):'arvelia')")
edit("site=masterPlan.site;await start()","site=masterPlan.site;if(P06CLEAN){let x=Number(P06Q.get('x')||1500),z=Number(P06Q.get('z')||500);if(!Number.isFinite(x)||!Number.isFinite(z)||x<840||x>2360||z< -460||z>1060)throw Error('Zona fuera del recorte nativo disponible');site={...site,x,z,u:[1,0],v:[0,1],base:heightWorld(x,z),angle:0};masterPlan={...masterPlan,site,lots:[],roads:[],access:[],ports:[],ships:[],gates:[],markets:[],sectors:[],audit:{}}}await start()")
edit("msg('Construyendo barrios y puente a escala…');design();await renderAssets();await Promise.allSettled(jobs);await edLoadCatalogue();msg('Cargando personaje FREE estilizado y residentes…');await initActors();","msg(P06CLEAN?'Preparando terreno original sin ciudad…':'Construyendo barrios y puente a escala…');if(P06CLEAN){geometry();zones.guild={x:0,z:0};zones[-1]={x:0,z:0};zones[1]={x:0,z:0}}else{design();await renderAssets();await Promise.allSettled(jobs)}await edLoadCatalogue();if(!P06CLEAN){msg('Cargando personaje FREE estilizado y residentes…');await initActors()}")
edit("bind();edBind();prepareRender();tick()","if(!P06CLEAN)bind();edBind();p06Bind();if(P06CLEAN){document.body.classList.add('p06-clean');$('site').textContent='TERRENO UNSUNG · X '+site.x+' Z '+site.z+' · 1080 × 1080 m';$('stats').textContent=edCatalogue.length+' recursos · mundo limpio · 0 interiores';edToggle();edCameraPreset(true)}prepareRender();window.__p06={ready:true,clean:P06CLEAN,metrics:()=>({clean:P06CLEAN,site,records:edSnapshot(),prefabs:Object.keys(prefabs).length,catalogue:edCatalogue.filter(c=>c.kind==='piece').length,actors:actors.length,interior:!!n3Root,roads:roads.length,terrainEdits:terrainEdits.length,raw:[rawH(0,0),rawH(80,80)],height:[H(0,0),H(80,80)],repeat:p06Repeat,angle:p06Yaw}),select:id=>{edPending=edCatalogue.find(x=>x.id===id);if(!edPending)throw Error('Modelo ausente');edSetMode('add')},place:(x,z)=>p06Place({x,z},{x,z}),chain:(ax,az,bx,bz)=>p06Place({x:ax,z:az},{x:bx,z:bz})};tick()")
edit("if(edActive){if(n3Root)","if(edActive){p06MoveCamera();if(n3Root)")
edit("function edToggle(){if(!edReady)return;","function edToggle(){if(!edReady||P06CLEAN&&edActive)return;")
edit("let x=wide?0:(zones.guild?.x??zones[-1].x),z=wide?0:(zones.guild?.z??0),y=wide?0:surface(x,z)","let x=wide?0:(zones.guild?.x??zones[-1].x),z=wide?0:(zones.guild?.z??0),y=P06CLEAN?surface(x,z):wide?0:surface(x,z)")
edit("edOrbit.target.set(x,wide?y+2:site.base+9,wide?z:4)","edOrbit.target.set(x,P06CLEAN?y+2:wide?y+2:site.base+9,P06CLEAN?z:wide?z:4)")
edit("(wide?z:4)+dist*.84","(P06CLEAN?z:wide?z:4)+dist*.84")
edit("groundY:walkY(r.x,r.z)+r.offset","groundY:(P06CLEAN?surface(r.x,r.z):walkY(r.x,r.z))+r.offset")
edit("r.rot-=Math.PI/12","r.rot-=Math.PI/4",2)
edit("r.rot+=Math.PI/12","r.rot+=Math.PI/4",2)
edit("r.rot=d.rot+(e.clientX-d.x)*.012","r.rot=Math.round((d.rot+(e.clientX-d.x)*.012)/(Math.PI/4))*Math.PI/4")
edit("edDown={x:e.clientX,y:e.clientY,id:e.pointerId,mode:edMode,rot:r?.rot,before:edSnapshot(),moved:false};","edDown={x:e.clientX,y:e.clientY,id:e.pointerId,mode:edMode,rot:r?.rot,before:edSnapshot(),moved:false};if(edMode==='add')p06Start=edGround(e);")
edit("if(p&&edPending&&!d.moved)edInsert({kind:edPending.kind,name:edPending.id,x:p.x,z:p.z,rot:0,scale:edPending.kind==='prefab'?S:1,offset:0});","if(p&&edPending)p06Place(p06Start||p,p);p06Start=null;")
edit("edDown=null;edUpdateSelection()","edDown=null;p06Start=null;edUpdateSelection()")
edit("if(k==='escape'){edChoose(null);edSetMode('select');return}","if(k==='escape'){edPending=null;edChoose(null);edSetMode('select');edCatRender();return}if(edMode==='add'&&(k==='q'||k==='e')){p06Yaw+=(k==='q'?-1:1)*Math.PI/4;edStatus('Giro de colocación '+Math.round(p06Yaw*180/Math.PI)+'°');return}")
edit("edPending=c;for(let child","edPending=c;p06Yaw=0;for(let child")
# Persist undo/redo in the new namespace; preserve original saves.
edit("edStatus(redo?'Rehecho':'Deshecho')","localStorage.setItem(ED_KEY,JSON.stringify({schema:1,base:'P0.5.3-CASTLE-R1',site,changes:edChanges()}));edStatus(redo?'Rehecho':'Deshecho')")
# Only exact straight wall/fence assets are eligible for chaining.
# Model origin is not necessarily at its center: align its measured bounds, including the offset.
extra=r'''
function p06MoveCamera(){if(!p06Keys.size)return;let dx=(p06Keys.has('d')?1:0)-(p06Keys.has('a')?1:0),dz=(p06Keys.has('w')?1:0)-(p06Keys.has('s')?1:0);if(dx||dz)edPan(dx*.055,dz*.055)}
function p06Bind(){let d=document.createElement('div');d.id='p06-tools';d.innerHTML='<b>GOLDEN P0.6 · PROTOTIPO</b><button id="p06Original">Arvelia original</button><button id="p06Clean">Mundo limpio</button><button id="p06Repeat">Repetir: SÍ</button><button id="p06Left">↶ 45°</button><button id="p06Right">45° ↷</button><label>Zona X <input id="p06X" type="number" value="'+Math.round(site.x)+'" min="840" max="2360"></label><label>Zona Z <input id="p06Z" type="number" value="'+Math.round(site.z)+'" min="-460" max="1060"></label><button id="p06Go">Abrir zona limpia</button>';document.body.append(d);$('p06Original').onclick=()=>location.href=location.pathname;$('p06Clean').onclick=()=>location.href=location.pathname+'?world=clean';$('p06Go').onclick=()=>{let x=Number($('p06X').value),z=Number($('p06Z').value);if(x<840||x>2360||z< -460||z>1060){edStatus('Zona fuera del recorte original');return}location.href=location.pathname+'?world=clean&x='+x+'&z='+z};$('p06Repeat').onclick=()=>{p06Repeat=!p06Repeat;$('p06Repeat').textContent='Repetir: '+(p06Repeat?'SÍ':'NO')};$('p06Left').onclick=()=>{p06Yaw-=Math.PI/4;edStatus('Giro '+Math.round(p06Yaw*180/Math.PI)+'°')};$('p06Right').onclick=()=>{p06Yaw+=Math.PI/4;edStatus('Giro '+Math.round(p06Yaw*180/Math.PI)+'°')};addEventListener('keydown',e=>{if(edActive&&!e.ctrlKey&&!/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)&&'wasd'.includes(e.key.toLowerCase())&&e.key.length===1){p06Keys.add(e.key.toLowerCase());e.preventDefault()}},true);addEventListener('keyup',e=>p06Keys.delete(e.key.toLowerCase()));addEventListener('blur',()=>p06Keys.clear())}
function p06Wall(name){return /(?:wall|fence)-[^/]*straight$/.test(name)&&!/gate|corner/.test(name)}
async function p06Place(a,b){if(edBusy||!edPending)return false;let c=edPending,before=edSnapshot(),made=[];edBusy=true;try{
 let scale=c.kind==='prefab'?S:1,rows=[{x:b.x,z:b.z,rot:p06Yaw,offset:0}],isChain=c.kind==='piece'&&p06Wall(c.id)&&Math.hypot(a.x-b.x,a.z-b.z)>.4;
 if(isChain){let m=await model(c.id),bb=new T.Box3().setFromObject(m),sz=bb.getSize(new T.Vector3()),center=bb.getCenter(new T.Vector3()),long=sz.x>=sz.z,L=(long?sz.x:sz.z)*scale;if(!Number.isFinite(L)||L<.1)throw Error('Dimensiones inválidas');
 let angle=Math.round(Math.atan2(b.z-a.z,b.x-a.x)/(Math.PI/4))*Math.PI/4,rot=long?-angle:Math.PI/2-angle,n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/L-1e-8));if(n>120)throw Error('Máximo 120 segmentos por tramo');let ox=(center.x*Math.cos(rot)+center.z*Math.sin(rot))*scale,oz=(-center.x*Math.sin(rot)+center.z*Math.cos(rot))*scale;
 rows=Array.from({length:n},(_,i)=>({x:a.x+(i+.5)*L*Math.cos(angle)-ox,z:a.z+(i+.5)*L*Math.sin(angle)-oz,rot,offset:0}));let heights=rows.map(r=>surface(r.x,r.z));if(Math.max(...heights)-Math.min(...heights)>.4)throw Error('Nivelá el tramo: desnivel superior a 40 cm');let y=Math.max(...heights);for(let i=0;i<n;i++)rows[i].offset=y-heights[i];
 // Conservative existing-object check; touching members in this new run are intentional.
 for(let r of rows)if(blocks.some(q=>!q.editorDeleted&&q.r>0&&Math.hypot(q.x-r.x,q.z-r.z)<q.r+.15))throw Error('Tramo invade otra construcción');
 }
 if(edSnapshot().length+rows.length>2500)throw Error('Límite de 2500 objetos');for(let r of rows){if(Math.abs(r.x)>=539||Math.abs(r.z)>=539)throw Error('Fuera de la zona');if(surface(r.x,r.z)<.15&&!/boat|dock|ship|quay|harbour|beach|lake|bridge/.test(c.id))throw Error('Terreno sumergido')}
 for(let r of rows)made.push(await edBuildRecord({...r,kind:c.kind,name:c.id,scale,id:'new-'+(++edCounter),deleted:false}));edHistoryPush(before);edChoose(made.at(-1));if(p06Repeat){edPending=c;edSetMode('add')}else edSetMode('move');edStatus(isChain?made.length+' segmentos unidos por dimensiones GLB':'Objeto colocado · '+(p06Repeat?'podés seguir colocando':'modo mover'));return true
 }catch(e){for(let r of made){r.deleted=true;edApply(r)}edStatus('No colocado: '+e.message);return false}finally{edBusy=false}}
'''
edit("let renderFailure=false,renderShadowFallback=false;",extra+"\nlet renderFailure=false,renderShadowFallback=false;")
(dest/'game.js').write_text(s)
h=(root/'index.html').read_text().replace('P0.5.3 CASTLE R1','P0.6 GOLDEN').replace('15°','45°').replace('step="15"','step="45"')
h=h.replace('</head>','<style>#p06-tools{position:fixed;z-index:9999;right:8px;top:8px;display:flex;flex-wrap:wrap;gap:4px;max-width:360px;padding:6px;background:#151c2be8;color:#ffe6ae;font:11px system-ui;border:1px solid #a78c56;border-radius:6px}#p06-tools button,#p06-tools input{background:#36465d;color:#fff;border:1px solid #bca775;border-radius:4px;padding:5px}#p06-tools input{width:65px}.p06-clean #edToggle,.p06-clean #controls,.p06-clean #places,.p06-clean #stick,.p06-clean #n3Enter,.p06-clean #map,.p06-clean #info{display:none!important}</style></head>')
(dest/'index.html').write_text(h)
print('P06_PATCH_OK',len(s),len(h))
