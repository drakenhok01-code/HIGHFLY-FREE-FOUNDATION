// HIGHFLY NEXUS: one actual world portal, one modal, six direct routes.
// Uses existing world renderer and meshes; no imported second copy of Three.
export const NATIVE='hf594-dimensional-gate-v1',GREEK='hf630-greece-travel-v1';
export const worlds={aetheria:{name:'Aetheria',desc:'Valle original · 8 regiones',title:'Portal del Fénix',stone:0x30243d,metal:0xd6a24f,glow:0xb67bff,path:'play-p640.html'},monolith:{name:'Monolith',desc:'Piso 1 · Valle de los Titanes',title:'Puerta de los Titanes',stone:0x424b59,metal:0xa5d8ef,glow:0x66bcff,path:'floor01-p599/tower-p640.html'},athenaion:{name:'Athenaion',desc:'Piso 2 · Grecia Suprema',title:'Arco de Athenaion',stone:0xf1e7cf,metal:0xd7a956,glow:0xa8e7ff,path:'floor02-p630/nexus.html'}};
export const read=(k)=>{try{return JSON.parse(sessionStorage.getItem(k)||'null')}catch{return null}};
export const write=(k,t)=>{sessionStorage.setItem(k,JSON.stringify(t));if(read(k)?.phase!==t.phase)throw Error('No se confirmó el registro del viaje')};
export const snap=p=>({x:p.pos.x,y:p.pos.y,z:p.pos.z,yaw:p.yaw});
export const vitals=p=>({health:p.health,stamina:p.stamina,mana:p._hfMana});
export const finite=p=>p&&[p.x,p.y,p.z,p.yaw].every(Number.isFinite);
export function route(root,target,phase){const u=new URL(worlds[target].path,root),q=new URLSearchParams(location.search);u.searchParams.set('hftravel',phase);for(const k of ['hfqa','hfpx','hfdebug','hfquality','hffixed','hftime'])if(q.has(k))u.searchParams.set(k,q.get(k));if(target==='monolith'){u.searchParams.set('q','low');u.searchParams.set('wrefl','0');u.searchParams.set('hfengine','unsung');u.searchParams.set('hfperf','gpu');if(q.get('hfqa')==='1'&&!q.has('hfpx'))u.searchParams.set('hfpx','css')}return u.href}
function theme(g,o,world,site){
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
 o.position.set(site.x,site.y+4.05,site.z);o.rotation.y=site.yaw??0;
 let draws=0,frames=0,last=0;
 o.traverse(m=>{if(!m.isMesh&&!m.isSprite)return;m.frustumCulled=false;const prev=m.onAfterRender;m.onAfterRender=function(...a){prev?.apply(this,a);if(a[1]===scene){draws++;last=performance.now()}}});
 const render=pipe.renderer.render;pipe.renderer.render=function(sc,cam,...args){if(sc===scene){frames++;const p=g.player.pos,near=Math.hypot(p.x-site.x,p.z-site.z)<650;if(o.parent!==scene)scene.add(o);o.visible=near;if(near){const now=performance.now();if(disk.material.uniforms?.uTime)disk.material.uniforms.uTime.value=now*.001;halo.rotation.z=now*.0001;inner.rotation.z=-now*.00012;o.updateWorldMatrix(true,true)}}return render.call(this,sc,cam,...args)};
 o.updateWorldMatrix(true,true);
 return ()=>({id:o.name,site:{...site},attached:o.parent===scene,visible:o.visible,draws,frames,last,parts:o.children.length});
}
export function installNexus(g,world,portal,site,{safe,near,depart}){
 if(window.__hfNexus)return window.__hfNexus;
 const cfg=worlds[world],measure=theme(g,portal,world,site);
 const style=document.createElement('style');style.textContent='#hf594-gate,#hf630-greek-gate,#hf630-return{display:none!important}#hf640-entry{position:fixed;top:calc(env(safe-area-inset-top,0px) + 72px);left:50%;transform:translateX(-50%);z-index:100101;background:#1c122bed;color:#f7d991;border:1px solid #d3a95a;border-radius:8px;padding:10px 18px;font:700 13px system-ui;min-height:44px;touch-action:manipulation}#hf640-modal{position:fixed;inset:0;z-index:2147483600;background:#090614c9;display:grid;place-items:center;touch-action:manipulation;color:#eee6ff;font:14px system-ui}#hf640-modal[hidden],#hf640-entry[hidden]{display:none!important}#hf640-modal .panel{width:min(550px,90vw);max-height:88vh;overflow:auto;box-sizing:border-box;padding:18px;background:linear-gradient(145deg,#241535,#100e20);border:1px solid #caa45a;border-radius:12px;box-shadow:0 0 24px #7350a955}#hf640-modal h2{margin:0;color:#f5d99d;letter-spacing:.12em;font-size:19px}#hf640-modal .sub{margin:5px 0 12px;color:#c7b5e3}#hf640-modal .dest{width:100%;text-align:left;background:#211935;color:white;border:1px solid #61507f;border-radius:8px;padding:9px 12px;margin:4px 0;min-height:46px;font:600 14px system-ui}#hf640-modal .dest small{display:block;color:#c6b8dc;font-weight:400;margin-top:2px}#hf640-modal button:disabled{opacity:.5}#hf640-modal .actions{display:flex;gap:8px;margin-top:10px}#hf640-modal .actions button{flex:1;border:1px solid #ad8b60;border-radius:7px;background:#2c1d43;color:white;padding:10px;min-height:44px;font:600 14px system-ui}#hf640-modal .actions .confirm{background:#d7af6a;color:#21132b}';document.head.append(style);
 const entry=document.createElement('button');entry.id='hf640-entry';entry.textContent='✦ Nexus dimensional';entry.hidden=true;document.body.append(entry);
 const modal=document.createElement('div');modal.id='hf640-modal';modal.hidden=true;modal.setAttribute('role','dialog');modal.setAttribute('aria-modal','true');modal.setAttribute('aria-label','Nexus dimensional');document.body.append(modal);
 let selected=null,oldEnabled=true,busy=false;
 function clearInput(){const i=g.input;if(!i)return;i.held?.clear();i.pressed?.clear();if(i.move){i.move.x=0;i.move.y=0}if(i.look){i.look.x=0;i.look.y=0}}
 function close(){modal.hidden=true;if(g.input)g.input.enabled=oldEnabled;selected=null}
 function render(message=''){modal.replaceChildren();const panel=document.createElement('div');panel.className='panel';modal.append(panel);
 const title=document.createElement('h2');title.textContent='✦ NEXUS DIMENSIONAL';panel.append(title);const sub=document.createElement('p');sub.className='sub';sub.textContent=message||cfg.title+' · '+cfg.name;panel.append(sub);
 for(const [key,c] of Object.entries(worlds)){const b=document.createElement('button');b.type='button';b.className='dest';b.dataset.destination=key;b.disabled=key===world||busy;b.textContent=c.name+(key===world?' · ESTÁS AQUÍ':selected===key?' · SELECCIONADO':'');const small=document.createElement('small');small.textContent=c.desc;b.append(small);b.onclick=()=>{selected=key;render('¿Viajar a '+c.name+'?')};panel.append(b)}
 const actions=document.createElement('div');actions.className='actions';panel.append(actions);const cancel=document.createElement('button');cancel.id='hf640-cancel';cancel.textContent='Cancelar';cancel.disabled=busy;cancel.onclick=close;actions.append(cancel);const confirm=document.createElement('button');confirm.id='hf640-confirm';confirm.className='confirm';confirm.textContent=busy?'Viajando…':'Confirmar viaje';confirm.disabled=!selected||busy;actions.append(confirm);
 confirm.onclick=()=>{const target=selected;if(!target||target===world||busy)return;if(!safe()||!near()){render('No podés viajar ahora. Acercate al portal y asegurate de estar fuera de combate.');return}busy=true;close();try{depart(target)}catch(e){busy=false;oldEnabled=g.input?.enabled??true;if(g.input)g.input.enabled=false;modal.hidden=false;render(String(e.message??e))}};
 }
 entry.onclick=()=>{if(!near()||!safe()||busy)return;oldEnabled=g.input?.enabled??true;clearInput();if(g.input){g.input.enabled=false;g.input.unlockPointer?.()}selected=null;modal.hidden=false;render()};
 document.addEventListener('keydown',e=>{if(e.code==='Escape'&&!modal.hidden&&!busy){e.preventDefault();e.stopImmediatePropagation();close()}},true);
 setInterval(()=>{entry.hidden=busy||!near()||g.state!=='playing'||!!g.cine;entry.disabled=!safe();if(!modal.hidden&&!near())close()},250);
 const api={world,measure,targets:Object.keys(worlds).filter(k=>k!==world)};window.__hfNexus=api;return api;
}
