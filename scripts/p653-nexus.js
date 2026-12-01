import {visibleBodyBounds} from './p653-body-bounds.js';
import {surveyWorld} from './p653-survey.js';
// HIGHFLY NEXUS: one actual world portal, one modal, six direct routes.
// Uses existing world renderer and meshes; no imported second copy of Three.
export const NATIVE='hf594-dimensional-gate-v1',GREEK='hf630-greece-travel-v1';
export const worlds={aetheria:{name:'Aetheria',desc:'Valle original · Mundo de los Inicios',title:'Portal del Fénix',stone:0x30243d,metal:0xd6a24f,glow:0xb67bff,path:'play-p653.html'},monolith:{name:'Monolith',desc:'Piso 1 · Valle de los Titanes',title:'Puerta de los Titanes',stone:0x424b59,metal:0xa5d8ef,glow:0x66bcff,path:'floor01-p599/tower-p653.html'},athenaion:{name:'Athenaion',desc:'Piso 2 · Grecia Suprema',title:'Arco de Athenaion',stone:0xf1e7cf,metal:0xd7a956,glow:0xa8e7ff,path:'floor02-p630/polish-p653.html'}};
export const read=(k)=>{try{return JSON.parse(sessionStorage.getItem(k)||'null')}catch{return null}};
export const write=(k,t)=>{sessionStorage.setItem(k,JSON.stringify(t));if(read(k)?.phase!==t.phase)throw Error('No se confirmó el registro del viaje')};
export const snap=p=>({x:p.pos.x,y:p.pos.y,z:p.pos.z,yaw:p.yaw});
export const vitals=p=>({health:p.health,stamina:p.stamina,mana:p._hfMana});
export const finite=p=>p&&[p.x,p.y,p.z,p.yaw].every(Number.isFinite);
export function route(root,target,phase){const u=new URL(worlds[target].path,root),q=new URLSearchParams(location.search);u.searchParams.set('hftravel',phase);for(const k of ['hfqa','hfpx','hfdebug','hfquality','hffixed','hftime'])if(q.has(k))u.searchParams.set(k,q.get(k));if(target==='monolith'){u.searchParams.set('q','low');u.searchParams.set('wrefl','0');u.searchParams.set('hfengine','unsung');u.searchParams.set('hfperf','gpu');if(q.get('hfqa')==='1'&&!q.has('hfpx'))u.searchParams.set('hfpx','css')}return u.href}
function theme(g,o,world,site,ritual){
 const cfg=worlds[world],pipe=g.people?.pipe??g.pipe,scene=pipe.scene,ring=o.children.find(c=>c.geometry?.type==='TorusGeometry'),glyph=o.children.find(c=>c.isInstancedMesh),disk=o.children.find(c=>c.geometry?.type==='CircleGeometry');
 if(!ring||!glyph||!disk)throw Error('Portal incompleto '+world);
 o.name='HF640_NEXUS_'+world;o.userData.hfNexus=true;
 const stone=ring.material.clone();stone.color?.setHex(cfg.stone);ring.material=stone;
 const gold=glyph.material.clone();gold.color?.setHex(cfg.metal);glyph.material=gold;
 for(const c of o.children){if(c!==ring&&c.geometry?.type==='TorusGeometry'){c.material=c.material.clone();c.material.color?.setHex(cfg.metal)}}
 disk.material=disk.material.clone();disk.material.transparent=false;disk.material.depthWrite=true;disk.material.side=2;
 if(world!=='aetheria'){disk.material.fragmentShader=disk.material.fragmentShader.replace('vec3(.055,.025,.19)',world==='monolith'?'vec3(.025,.075,.16)':'vec3(.10,.16,.24)').replace('vec3(.57,.19,1.1)',world==='monolith'?'vec3(.16,.62,1.1)':'vec3(.64,.85,1.1)');disk.material.needsUpdate=true}
 const Mesh=ring.constructor,Box=glyph.geometry.constructor,Torus=ring.geometry.constructor;
 const add=(geo,mat,x,y,z)=>{const m=new Mesh(geo,mat);m.position.set(x,y,z);o.add(m);return m};
 // Architectural plinths and tapered pylons outside the passage, not screen overlays.
 const baseGeo=new Box(1,1,1),outer=new Torus(4.22,.10,6,64),fine=new Torus(3.69,.045,6,64);
 for(const sign of [-1,1]){
  const plinth=add(baseGeo,stone,sign*3.7,-3.65,0);plinth.scale.set(2.0,.62,2.15);
  const post=add(baseGeo,stone,sign*4.15,-1.5,0);post.scale.set(.82,4.0,.85);post.rotation.z=sign*.045;
  for(const yy of [-3.2,.55]){const trim=add(baseGeo,gold,sign*4.15,yy,0);trim.scale.set(1.04,.17,1.05)}
 }
 const halo=add(outer,gold,0,0,-.33),inner=add(fine,gold,0,0,.50);
 // Small suspended crown, same materials and geometry across the three worlds.
 for(let i=0;i<5;i++){const fin=add(baseGeo,gold,(i-2)*.35,4.15-Math.abs(i-2)*.18,0);fin.scale.set(.14,.58,.18);fin.rotation.z=(i-2)*-.20}
 // Grounded humanoid custodian, built from the existing world constructors.
 const Group=o.constructor,body=new Group();body.name='HF650_CUSTODIAN_'+world;
 const robe=gold.clone();robe.color?.setHex(world==='aetheria'?0x7652a9:world==='monolith'?0x536e88:0xdad8e8);
 const skin=gold.clone();skin.color?.setHex(0xe7bf95);
 const dark=gold.clone();dark.color?.setHex(0x292039);
 const part=(mat,x,y,z,sx,sy,sz)=>{const m=new Mesh(baseGeo,mat);m.position.set(x,y,z);m.scale.set(sx,sy,sz);body.add(m);return m};
 part(robe,0,.61,0,.52,1.05,.38);part(robe,0,1.15,0,.63,.34,.43);part(gold,0,.85,.01,.54,.09,.42);
 const head=part(skin,0,1.59,0,.29,.34,.29);part(dark,0,1.76,-.02,.36,.13,.34);
 part(robe,0,1.34,-.15,.40,.24,.15);const arms=[];
 for(const sign of [-1,1]){const a=new Group();a.position.set(sign*.31,1.32,0);const arm=new Mesh(baseGeo,robe);arm.position.y=-.22;arm.scale.set(.19,.48,.21);a.add(arm);const hand=new Mesh(baseGeo,skin);hand.position.y=-.48;hand.scale.set(.14,.15,.16);a.add(hand);body.add(a);arms.push(a)}
 const staff=part(gold,.54,.88,.02,.055,1.7,.055);const gem=new Mesh(new Torus(.13,.035,5,16),gold);gem.position.set(.54,1.8,.02);body.add(gem);
 // Permanent resident position, independent of the temporary portal site.
 const npcSite={x:site.x,y:site.y,z:site.z};
 if(world==='athenaion'){const a=window.__hfU072?.data?.spawn;const x=(a?.x??24)-3.2,z=(a?.z??97.74)-2.4;g.world.stream(x,z,6);const y=g.world.floorBelow(x,(a?.y??2)+2.2,z,5);if(Number.isFinite(y)&&Math.abs(y-(a?.y??2))<1.4)Object.assign(npcSite,{x,y,z})}
 body.position.set(npcSite.x,npcSite.y+.025,npcSite.z);scene.add(body);
 // Explicit resident registry alongside the native People system. Keep the original
 // story list untouched: native dialogue assumes a fixed set of story IDs.
 const people=g.people??(g.people={list:[],talk:null});const residents=people.hfResidents??(people.hfResidents=new Map());
 const resident={id:'custodio_'+world,role:'Custodio dimensional',site:npcSite,root:body,model:null,interact:'nexus',registered:true};residents.set(resident.id,resident);
 const nameplate=document.createElement('div');nameplate.textContent='✦ CUSTODIO DIMENSIONAL';nameplate.style.cssText='position:fixed;z-index:100098;pointer-events:none;transform:translate(-50%,-100%);color:#ffe5a4;background:#1c122cce;border:1px solid #b89b66;border-radius:5px;padding:3px 7px;font:600 10px system-ui;white-space:nowrap;display:none';document.body.append(nameplate);
 const targetHeight=world==='monolith'?2.15:1.95;body.scale.setScalar(targetHeight/1.825);let screen={visible:false,x:0,y:0};const projected=body.position.clone();let proofHidden=false,actualHeight=0,footOffset=0,bodyVertices=0;const qa=new URLSearchParams(location.search).has('hfqa');
 const anchor=site.yaw??0,dx=Math.cos(anchor)*4.3,dz=-Math.sin(anchor)*4.3;
 const candidates=[[site.x+dx,site.z+dz],[site.x-dx,site.z-dz],[site.x,site.z+4.5],[site.x,site.z-4.5]];
 let portalSite=null;for(const [x,z] of candidates){g.world.stream?.(x,z,5);const y=g.world.floorBelow(x,site.y+2,z,6),water=g.world.waterLevel?.(x,z);if(Number.isFinite(y)&&Math.abs(y-site.y)<1.35&&(!Number.isFinite(water)||y>=water+.05)){portalSite={x,y,z};break}}
 if(!portalSite)portalSite={x:site.x,y:site.y,z:site.z};
 // Smaller rift, off the arrival axis; only exists visually during invocation.
 o.position.set(portalSite.x,portalSite.y+2.25,portalSite.z);o.rotation.y=anchor;
 o.scale.setScalar(.56);let requestedVisible=false;Object.defineProperty(o,'visible',{configurable:true,enumerable:true,get(){return ritual.phase!=='closed'&&requestedVisible},set(v){requestedVisible=!!v}});o.visible=false;
 let npcDraws=0,modelDraws=0,modelFrame=-100,npcModel=null,npcError=null,npcLoading=false,modelMeshes=[],modelRepairs=0;const trackNpc=(m,model=false)=>{if(!m.isMesh)return;m.frustumCulled=false;const prev=m.onAfterRender;m.onAfterRender=function(...a){prev?.apply(this,a);if(a[1]===scene){npcDraws++;if(model){modelDraws++;modelFrame=frames}}}};body.traverse(m=>trackNpc(m));
 // Reuse the loaded hero's original KayKit loader/rig, never another Three renderer.
 // Keep the light procedural NPC if the optional GLB fails.
 const Hero=window.__hero?.constructor;let attempted=false;
 function loadNpc(){if(attempted||typeof Hero?.load!=='function')return;attempted=true;npcLoading=true;Hero.load(pipe).then(n=>{
  // Same render material and independent root as P492's original visible people.
  const Basic=n.trail.material.constructor,holder=new Group();holder.name='HIGHFLY_PEOPLE_VISUAL_custodio_'+world;
  if(!n.trail.material.isMeshBasicMaterial)throw Error('Expected P492-compatible basic material constructor');
  n.actor.removeFromParent();n.trail.removeFromParent();n.offTrail?.removeFromParent();
  n.root.removeFromParent();holder.add(n.root);scene.add(holder);n.actor=holder;holder.position.copy(body.position);
  n.root.traverse(m=>{if(!m.isMesh)return;if(n.bodyParts?.has(m.name)){const base=Array.isArray(m.material)?m.material[0]:m.material,tex=base.map??base.uniforms?.uDiffuse?.value;if(!tex)throw Error('Missing NPC atlas '+m.name);m.material=new Basic({map:tex,color:m.name.includes('Head')?0xffffff:world==='aetheria'?0xe0c6f8:world==='monolith'?0xc8d7f9:0xf5d7af,side:2,transparent:false,alphaTest:.08,depthTest:true,depthWrite:true,toneMapped:false});m.visible=true;modelMeshes.push(m);trackNpc(m,true)}else m.visible=false});
  if(modelMeshes.length<5)throw Error('Custodio KayKit sin cuerpo completo');
  n.trail&&(n.trail.visible=false);n.offTrail&&(n.offTrail.visible=false);n.phoenixWings?.root&&(n.phoenixWings.root.visible=false);
  n.play('idle',0,false);n.mixer.update(.016);holder.updateMatrixWorld(true);
  // Measure the actual skinned mesh height, not the inherited hero group scale.
  const initial=visibleBodyBounds(modelMeshes),height=initial.height;if(height<.2||height>5)throw Error('Invalid resident visible body bounds '+height);
  holder.scale.setScalar(targetHeight/height);holder.updateMatrixWorld(true);const scaled=visibleBodyBounds(modelMeshes);footOffset=body.position.y-scaled.min.y;actualHeight=scaled.height;bodyVertices=scaled.vertices;holder.position.y+=footOffset;holder.updateMatrixWorld(true);
  npcModel=n;resident.model=holder;resident.root=body;
 }).catch(e=>{npcError=String(e)}).finally(()=>npcLoading=false)}

 let draws=0,frames=0,last=0;
 o.traverse(m=>{if(!m.isMesh&&!m.isSprite)return;m.frustumCulled=false;const prev=m.onAfterRender;m.onAfterRender=function(...a){prev?.apply(this,a);if(a[1]===scene){draws++;last=performance.now()}}});
 const render=pipe.renderer.render;pipe.renderer.render=function(sc,cam,...args){if(sc===scene){frames++;const p=g.player.pos,near=Math.hypot(p.x-site.x,p.z-site.z)<650;if(o.parent!==scene)scene.add(o);if(body.parent!==scene)scene.add(body);
 const now=performance.now();if(ritual.phase==='open'&&g.state==='playing'&&!g.cine&&!document.hidden){if(ritual.lastFrame)ritual.openMs+=Math.min(250,Math.max(0,now-ritual.lastFrame));ritual.lastFrame=now}else ritual.lastFrame=0;const d=Math.hypot(p.x-site.x,p.z-site.z),active=ritual.phase!=='closed',progress=ritual.phase==='opening'?Math.min(1,Math.max(.02,(now-ritual.at)/1400)):ritual.phase==='closing'?Math.max(.01,1-(now-ritual.at)/500):1;
 o.visible=near&&active;const npcDistance=Math.hypot(p.x-npcSite.x,p.z-npcSite.z);body.visible=!proofHidden&&npcDistance<95&&(!npcModel||frames-modelFrame>2);if(npcDistance<55)loadNpc();
 const yaw=Math.atan2(p.x-npcSite.x,p.z-npcSite.z),cast=ritual.phase==='opening'?Math.sin(Math.PI*Math.min(1,(now-ritual.at)/1400)):0;
 body.rotation.y=yaw;for(let i=0;i<arms.length;i++)arms[i].rotation.x=-cast*1.55;body.updateWorldMatrix(true,true);
 if(npcModel){if(npcModel.actor.parent!==scene){scene.add(npcModel.actor);modelRepairs++}npcModel.actor.visible=!proofHidden&&npcDistance<95;npcModel.root.visible=true;for(const m of modelMeshes){m.visible=true;m.frustumCulled=false}npcModel.actor.position.copy(body.position);npcModel.actor.position.y+=footOffset;npcModel.actor.rotation.y=yaw;if(npcDistance<55){const clip=[...npcModel.clips.keys()].find(x=>/cast|spell|magic|interact/i.test(x));if(clip&&ritual.phase==='opening'){if(!ritual.cast){npcModel.play('raw:'+clip,1.4,false);ritual.cast=true}}else if(ritual.phase==='closed'&&ritual.cast){npcModel.play('idle',0,false);ritual.cast=false}npcModel.mixer.update(.016);npcModel.actor.updateWorldMatrix(true,true)}}
 cam.updateMatrixWorld(true);projected.copy(body.position);projected.y+=targetHeight+.20;projected.project(cam);screen={visible:projected.z>-1&&projected.z<1&&Math.abs(projected.x)<.94&&Math.abs(projected.y)<.94,x:projected.x,y:projected.y};
 const showLabel=screen.visible&&npcDistance<24&&g.state==='playing'&&!g.cine;nameplate.style.display=showLabel?'block':'none';if(showLabel){nameplate.style.left=((screen.x*.5+.5)*100)+'%';nameplate.style.top=((.5-screen.y*.5)*100)+'%'}
 if(o.visible){o.scale.setScalar(.56*progress);if(disk.material.uniforms?.uTime)disk.material.uniforms.uTime.value=now*.001;halo.rotation.z=now*.0001;inner.rotation.z=-now*.00012;o.updateWorldMatrix(true,true)}}return render.call(this,sc,cam,...args)};
 o.updateWorldMatrix(true,true);
 const measure=()=>({id:o.name,site:{...site},portalSite:{...portalSite},attached:o.parent===scene,visible:o.visible,draws,frames,last,parts:o.children.length,phase:ritual.phase,openMs:Math.round(ritual.openMs),target:ritual.target,lastEvent:ritual.lastEvent,npc:{id:body.name,site:{...npcSite},draws:npcDraws,modelDraws,modelFrame,frame:frames,model:!!npcModel,loading:npcLoading,error:npcError,attached:body.parent===scene,modelAttached:npcModel?.actor.parent===scene,modelMeshes:modelMeshes.length,material:modelMeshes[0]?.material.type,actualHeight,targetHeight,bodyVertices,footOffset,fallback:body.visible,screen:{...screen},registered:residents.get(resident.id)===resident,modelRepairs}});measure.proofHidden=v=>{if(qa)proofHidden=!!v};return measure;
}
export function installNexus(g,world,portal,site,{safe,near,depart}){
 if(window.__hfNexus)return window.__hfNexus;
 const cfg=worlds[world],ritual={phase:'closed',at:0,target:null,cast:false,openMs:0,lastFrame:0,lastEvent:null},measure=theme(g,portal,world,site,ritual);
 const style=document.createElement('style');style.textContent='#hf594-gate,#hf630-greek-gate,#hf630-return{display:none!important}#hf640-entry{position:fixed;top:calc(env(safe-area-inset-top,0px) + 72px);left:50%;transform:translateX(-50%);z-index:100101;background:#1c122bed;color:#f7d991;border:1px solid #d3a95a;border-radius:8px;padding:10px 18px;font:700 13px system-ui;min-height:44px;touch-action:manipulation}#hf640-modal{position:fixed;inset:0;z-index:2147483600;background:#090614c9;display:grid;place-items:center;touch-action:manipulation;color:#eee6ff;font:14px system-ui}#hf640-modal[hidden],#hf640-entry[hidden]{display:none!important}#hf640-modal .panel{width:min(550px,90vw);max-height:88vh;overflow:auto;box-sizing:border-box;padding:18px;background:linear-gradient(145deg,#241535,#100e20);border:1px solid #caa45a;border-radius:12px;box-shadow:0 0 24px #7350a955}#hf640-modal h2{margin:0;color:#f5d99d;letter-spacing:.12em;font-size:19px}#hf640-modal .sub{margin:5px 0 12px;color:#c7b5e3}#hf640-modal .dest{width:100%;text-align:left;background:#211935;color:white;border:1px solid #61507f;border-radius:8px;padding:9px 12px;margin:4px 0;min-height:46px;font:600 14px system-ui}#hf640-modal .dest small{display:block;color:#c6b8dc;font-weight:400;margin-top:2px}#hf640-modal button:disabled{opacity:.5}#hf640-modal .actions{display:flex;gap:8px;margin-top:10px}#hf640-modal .actions button{flex:1;border:1px solid #ad8b60;border-radius:7px;background:#2c1d43;color:white;padding:10px;min-height:44px;font:600 14px system-ui}#hf640-modal .actions .confirm{background:#d7af6a;color:#21132b}';document.head.append(style);
 const entry=document.createElement('button');entry.id='hf640-entry';entry.textContent='✦ Hablar con el Custodio';entry.hidden=true;document.body.append(entry);
 const modal=document.createElement('div');modal.id='hf640-modal';modal.hidden=true;modal.setAttribute('role','dialog');modal.setAttribute('aria-modal','true');modal.setAttribute('aria-label','Nexus dimensional');document.body.append(modal);
 let selected=null,oldEnabled=true,busy=false;const event=(name,extra={})=>{ritual.lastEvent={name,target:ritual.target,phase:ritual.phase,openMs:Math.round(ritual.openMs),...extra};console.info('HF650_RITUAL '+JSON.stringify(ritual.lastEvent))};
 function clearInput(){const i=g.input;if(!i)return;i.held?.clear();i.pressed?.clear();if(i.move){i.move.x=0;i.move.y=0}if(i.look){i.look.x=0;i.look.y=0}}
 function close(){modal.hidden=true;if(g.input)g.input.enabled=oldEnabled;selected=null}
 function render(message=''){modal.replaceChildren();const panel=document.createElement('div');panel.className='panel';modal.append(panel);
 const title=document.createElement('h2');title.textContent='✦ NEXUS DIMENSIONAL';panel.append(title);const sub=document.createElement('p');sub.className='sub';sub.textContent=message||'Custodio dimensional · '+cfg.name+' — Elegí un mundo y abriré el sendero del Fénix.';panel.append(sub);
 for(const [key,c] of Object.entries(worlds)){const b=document.createElement('button');b.type='button';b.className='dest';b.dataset.destination=key;b.disabled=key===world||busy;b.textContent=c.name+(key===world?' · ESTÁS AQUÍ':selected===key?' · SELECCIONADO':'');const small=document.createElement('small');small.textContent=c.desc;b.append(small);b.onclick=()=>{selected=key;render('¿Viajar a '+c.name+'?')};panel.append(b)}
 const actions=document.createElement('div');actions.className='actions';panel.append(actions);const cancel=document.createElement('button');cancel.id='hf640-cancel';cancel.textContent='Cancelar';cancel.disabled=busy;cancel.onclick=close;actions.append(cancel);const confirm=document.createElement('button');confirm.id='hf640-confirm';confirm.className='confirm';confirm.textContent=busy?'Invocando…':'Invocar portal';confirm.disabled=!selected||busy;actions.append(confirm);
 confirm.onclick=()=>{const target=selected;if(!target||target===world||busy)return;if(!safe()||!near()){render('No podés viajar ahora. Acercate al portal y asegurate de estar fuera de combate.');return}close();ritual.target=target;ritual.phase='opening';ritual.at=performance.now();ritual.cast=false;ritual.openMs=0;ritual.lastFrame=0;event('invocation');entry.textContent='Invocando portal…';};
 }
 function closeRitual(reason='cancel'){event('closing',{reason});ritual.phase='closing';ritual.at=performance.now();ritual.target=null;entry.textContent='✦ Hablar con el Custodio'}
 function cross(method='button'){if(ritual.phase!=='open'||busy||!safe()||!near()){event('cross-rejected',{method,safe:safe(),near:near(),busy});return false}const target=ritual.target;if(!target)return false;event('cross',{method});busy=true;entry.disabled=true;ritual.phase='closed';portal.visible=false;try{depart(target);event('departure-requested',{destination:target});return true}catch(e){console.error('NEXUS departure',e);event('departure-failed',{message:String(e)});busy=false;closeRitual('departure-failed');oldEnabled=g.input?.enabled??true;if(g.input)g.input.enabled=false;modal.hidden=false;render(String(e.message??e));return false}}
 entry.addEventListener('pointerdown',e=>event('pointer-down',{pointerType:e.pointerType,trusted:e.isTrusted,hit:document.elementFromPoint(e.clientX,e.clientY)?.id??null}));entry.onclick=()=>{event('entry-click',{safe:safe(),near:near(),busy});if(!near()||!safe()||busy)return;if(ritual.phase==='open'){cross('button');return}if(ritual.phase!=='closed')return;oldEnabled=g.input?.enabled??true;clearInput();if(g.input){g.input.enabled=false;g.input.unlockPointer?.()}selected=null;modal.hidden=false;render()};
 document.addEventListener('keydown',e=>{if(e.code==='Escape'&&!busy){if(!modal.hidden){e.preventDefault();e.stopImmediatePropagation();close()}else if(ritual.phase!=='closed'){e.preventDefault();e.stopImmediatePropagation();closeRitual()}}},true);
 setInterval(()=>{const now=performance.now();
 if(ritual.phase==='opening'&&now-ritual.at>=1400){ritual.phase='open';ritual.at=now;ritual.openMs=0;ritual.lastFrame=0;event('opened');entry.textContent='✦ Cruzar portal'}
 if(ritual.phase==='open'){const s=measure().portalSite,p=g.player.pos;if(!near()||g.player.inCombat)closeRitual(!near()?'out-of-range':'combat');else if(Math.hypot(p.x-s.x,p.z-s.z)<1.15&&Math.abs(p.y-s.y)<1.8&&safe())cross('physical');else if(ritual.openMs>=25000)closeRitual('active-time-expired')}
 if(ritual.phase==='closing'&&now-ritual.at>=500){ritual.phase='closed';portal.visible=false}
 entry.hidden=busy||!near()||g.state!=='playing'||!!g.cine;entry.disabled=!safe()||ritual.phase==='opening'||ritual.phase==='closing';if(!modal.hidden&&!near())close()
 },150);
 const api={world,measure,targets:Object.keys(worlds).filter(k=>k!==world),get phase(){return ritual.phase},survey:()=>surveyWorld(g,world),proofHidden:v=>measure.proofHidden(v)};window.__hfNexus=api;return api;
}
