import * as THREE from 'three';
export function installFloorArrival(ctx,MW){
 const [x0,,z0]=ctx.layout.SPAWN.position;
 function valid(x,z){const h=ctx.heightAt(x,z);if(!Number.isFinite(h)||h<5||ctx.slopeAt(x,z)>.3||Math.hypot(x,z)>950||ctx.layout.isReserved(x,z,50))return null;for(const [dx,dz] of [[3,0],[-3,0],[0,3],[0,-3]])if(Math.abs(ctx.heightAt(x+dx,z+dz)-h)>.8)return null;return [x,h,z]}
 let p=valid(x0,z0);
 for(let r=5;!p&&r<=280;r+=5)for(let i=0;i<24&&!p;i++)p=valid(x0+r*Math.cos(i*Math.PI/12),z0+r*Math.sin(i*Math.PI/12));
 if(!p)throw Error('No safe floor01 arrival');
 const portal=new THREE.Group();portal.name='HF591_MIRADOR_PORTAL';portal.position.set(p[0]+7,ctx.heightAt(p[0]+7,p[2])+2.8,p[2]);
 const ring=new THREE.Mesh(new THREE.TorusGeometry(2.45,.12,12,72),new THREE.MeshBasicMaterial({color:0xb282ff}));portal.add(ring);
 const core=new THREE.Mesh(new THREE.CircleGeometry(2.28,64),new THREE.MeshBasicMaterial({color:0x6538c9,opacity:.45,transparent:true,side:THREE.DoubleSide,depthWrite:false}));portal.add(core);ctx.scene.add(portal);
 ctx.onUpdate((dt,t)=>{ring.rotation.z=t*.08;core.material.opacity=.36+.09*Math.sin(t*2)},0);
 ctx.events.on('start',()=>{ctx.cam.setMode('fly');ctx.cam.teleport([p[0],p[1]+2.5,p[2]],ctx.layout.SPAWN.lookAt);ctx.cam.setMode('walk');MW.hfArrival={spawn:p,mode:ctx.cam.mode,world:'floor_01'}});
 if(new URLSearchParams(location.search).has('hftravel'))ctx.events.on('ready',()=>ctx.hud.begin());
 const badge=document.createElement('div');badge.style.cssText='position:fixed;left:12px;top:12px;z-index:1000;background:#181127bb;color:#fff;padding:9px 13px;border-radius:8px;font:600 13px system-ui;pointer-events:none';badge.textContent='HIGHFLY · Piso 1 · Valle de los Titanes';document.body.append(badge);
 let n=0,last=performance.now();function tick(t){n++;if(t-last>1000){MW.hfFps=n*1000/(t-last);badge.textContent='HIGHFLY · Piso 1 · '+Math.round(MW.hfFps)+' FPS';n=0;last=t}requestAnimationFrame(tick)}requestAnimationFrame(tick);
}
