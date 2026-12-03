// This file is appended to the original Unsung world initialization by wf-n3-prepare.
const world=new CollisionWorld(terrain);for(const geo of sites.solids)world.addGeometry(geo);for(const geo of arch.farSolids??[])world.addGeometry(geo);
forest.trunkColliders((a,b,r)=>world.addCapsule(a,b,r));for(const c of rocks.colliders())world.addLazy(c.cx,c.cz,c.r,c.build);
const player=new Player(world),input=new Input(canvas),rig=new CameraRig(pipe.camera,world);
input.enabled=true;player.spawn(sites.spawn.x,sites.spawn.y+.05,sites.spawn.z,Math.PI);player.grounded=true;rig.snap(player);
const g={pipe,terrain,arch,world,player,input,rig,state:'playing',cine:false,people:{talk:null},tuning:{active:false},prompt:null,update(dt){this.prompt=null;input.update();world.stream(player.pos.x,player.pos.z);player.update(dt,input,rig.yaw);player.events.length=0;rig.update(dt,player,input)}};
window.__forgeHost=g;window.__game=g;window.__parts={terrain,water,forest,rocks,arch,falls};
const body=new THREE.Group();const mat=new THREE.MeshBasicMaterial({color:0xa58b64});const cloak=new THREE.Mesh(new THREE.CapsuleGeometry(.29,.95,4,8),mat);cloak.position.y=.95;body.add(cloak);pipe.scene.add(body);
let hero=null;Hero.load(pipe,'/HIGHFLY-FREE-FOUNDATION/preview-p55/models/hero.glb').then(h=>{hero=h;body.visible=false}).catch(()=>{});
pipe.onBeforeScene.push(cam=>{terrain.bakeStep(2);terrain.select(cam);forest.update(cam);cover.update(cam);rocks.update(cam);dressing.update(cam)});
pipe.setSize(innerWidth,innerHeight);window.addEventListener('resize',()=>pipe.setSize(innerWidth,innerHeight));
const url=new URL('/HIGHFLY-FREE-FOUNDATION/preview-p55/highfly/leonil-forge-shared.js',location.origin).href;
let city;try{boot.textContent='Construyendo Arvelia N3';city=await import(/* @vite-ignore */url).then(m=>m.install(g));if(!city.travel())throw Error('Cannot land on native plaza');window.__forge={city,g};boot.textContent='WORLD FORGE N3 · Arvelia';}catch(e){window.__forgeError=String(e);boot.textContent='Error: '+String(e);throw e}
const move={x:0,y:0},look={x:0,y:0},pressed=new Set(),held=new Set();
const baseUpdate=input.update.bind(input);input.update=function(){baseUpdate();if(Math.hypot(move.x,move.y)>.04){this.move.x=move.x;this.move.y=move.y}this.look.x+=look.x;this.look.y+=look.y;look.x=look.y=0;for(const a of pressed)this.pressed.add(a);for(const a of held)this.held.add(a);pressed.clear()};
const joy=document.getElementById('joy');let jp=null;function jm(e){const r=joy.getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2,n=Math.max(r.width*.32,Math.hypot(dx,dy));move.x=dx/n;move.y=-dy/n}
joy.onpointerdown=e=>{jp=e.pointerId;joy.setPointerCapture(jp);jm(e)};joy.onpointermove=e=>{if(e.pointerId===jp)jm(e)};joy.onpointerup=joy.onpointercancel=()=>{jp=null;move.x=move.y=0};
let cp=null,px=0,py=0;canvas.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'){cp=e.pointerId;px=e.clientX;py=e.clientY;canvas.setPointerCapture(cp)}});canvas.addEventListener('pointermove',e=>{if(e.pointerId===cp){look.x+=(e.clientX-px)*.006;look.y+=(e.clientY-py)*.006;px=e.clientX;py=e.clientY}});canvas.addEventListener('pointerup',e=>{if(e.pointerId===cp)cp=null});
for(const el of document.querySelectorAll('[data-action]')){el.onpointerdown=e=>{e.preventDefault();el.setPointerCapture(e.pointerId);pressed.add(el.dataset.action);held.add(el.dataset.action)};el.onpointerup=el.onpointercancel=()=>held.delete(el.dataset.action)}
document.getElementById('plaza').onclick=()=>city.travel();let aerial=false;document.getElementById('aerial').onclick=()=>{aerial=!aerial};
let last=performance.now(),frames=0;window.__forgeFreeze=false;window.__forgeFrames=0;function tick(now){const dt=Math.min(.05,Math.max(.001,(now-last)/1000));last=now;g.update(dt);body.position.copy(player.pos);body.rotation.y=player.yaw;try{hero?.update(dt,player,{...g,time:pipe.time,enemies:{list:[]}})}catch{hero=null;body.visible=true}if(aerial){const s=city.state().site;pipe.camera.position.set(s.x+105,s.y+90,s.z+105);pipe.camera.lookAt(s.x,s.y+8,s.z)}
 pipe.render(dt);window.__forgeFrames=++frames;if(frames%15===0){document.getElementById('prompt').textContent=g.prompt?.text??'';document.getElementById('fps').textContent=Math.round(1000/Math.max(1,now-(window.__forgeLast??now)))+' FPS · '+city.state().records.length+' edificios'}window.__forgeLast=now;if(!window.__forgeFreeze)requestAnimationFrame(tick)}
requestAnimationFrame(tick);
