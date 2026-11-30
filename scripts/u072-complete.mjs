import * as THREE from 'three';
import * as L from './greek/world/layout.js';
import {traceFall} from './greek/water/trace.js';
import {materialAdapter} from './hf-material.js';
// Mobile additions: original layout and decoration slots, lightweight native-scene implementations.
export async function complete(pipe,terrain,data,stage){
 const root=new THREE.Group();root.name='athenaion-complete';pipe.scene.add(root);
 const U={value:0},counts={falls:0,spills:0,foam:0,banners:0,braziers:0,urns:0,planters:0,ivy:0,lamps:0,fallTriangles:0};
 const adapter=materialAdapter(pipe),V=new THREE.Vector3();
 const ground={H:(x,z)=>terrain.heightAt(x,z),N:(x,z,e=.8)=>{const dx=terrain.heightAt(x+e,z)-terrain.heightAt(x-e,z),dz=terrain.heightAt(x,z+e)-terrain.heightAt(x,z-e),l=Math.hypot(dx,2*e,dz)||1;return [-dx/l,2*e/l,-dz/l]}};
 const waterMat=new THREE.ShaderMaterial({uniforms:{t:U},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float t;varying vec2 v;void main(){float edge=smoothstep(0.,.09,v.x)*smoothstep(0.,.09,1.-v.x);float a=.5+.5*sin(v.x*98.+sin(v.y*.6-t*2.6)*2.);float b=.5+.5*sin(v.y*2.9-t*5.+sin(v.x*45.)*3.);vec3 c=mix(vec3(.16,.43,.55),vec3(.88,.96,1.),.32+.38*a+.23*b);gl_FragColor=vec4(c,edge*(.55+.4*a));}',side:THREE.DoubleSide,transparent:true,depthWrite:false});
 const foamMat=new THREE.ShaderMaterial({uniforms:{t:U},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float t;varying vec2 v;void main(){vec2 p=v*2.-1.;float r=length(p);float a=(1.-smoothstep(.15,1.,r))*(.4+.4*sin(r*32.-t*3.));gl_FragColor=vec4(.85,.95,1.,max(0.,a));}',transparent:true,depthWrite:false,side:THREE.DoubleSide});
 await stage('Cascadas · trazado sobre terreno Unsung');
 const specs=L.WATERFALLS.map(s=>({...s,original:true}));for(const [i,s] of (data.e.registry.aqueductSpills??[]).entries()){let p=s.pos??s.from??s.p??s.position;if(p&&!Array.isArray(p))p=[p.x,p.y,p.z];if(!p||p.length!==3||!p.every(Number.isFinite))continue;let dv=s.dirVec??s.direction??s.normal;if(dv&&!Array.isArray(dv))dv=[dv.x,dv.z??dv.y];if(dv?.length===3)dv=[dv[0],dv[2]];if(dv?.length===2&&dv.every(Number.isFinite)){let l=Math.hypot(...dv);dv=l?dv.map(v=>v/l):undefined}else dv=undefined;specs.push({id:'aqueduct-'+i,from:p,dir:Number.isFinite(s.dir)?s.dir:Number.isFinite(s.heading)?s.heading:180,dirVec:dv,width:Math.max(.4,Math.min(12,Number(s.width??s.w)||4)),flow:Number(s.flow)||.8,snap:false,original:false})}
 for(const spec of specs.slice(0,72)){
  try{
   const f=traceFall(ground,spec,data.e.rng('mobile:'+spec.id),{level:0,tMax:18,sMax:140});if(!Number.isFinite(f.drop)||f.drop<1.4)continue;
   const st=f.streams[Math.floor(f.streams.length/2)],p=[],uv=[],idx=[];let row=0,last=null;
   for(let i=0;i<st.count;i++){const k=i*st.stride,x=st.samples[k],y=st.samples[k+1],z=st.samples[k+2],s=st.samples[k+3];if(![x,y,z,s].every(Number.isFinite))continue;if(last!==null&&s-last<.75&&i<st.count-1)continue;last=s;
    const half=f.width*.5*(1+Math.min(.3,Math.max(0,(f.lip.y-y)*.007)));
    for(let j=0;j<=4;j++){const off=(j/4*2-1)*half;p.push(x+f.across[0]*off,y+.15,z+f.across[1]*off);uv.push(j/4,s)}
    if(row>0)for(let j=0;j<4;j++){const a=(row-1)*5+j,b=row*5+j;idx.push(a,b,a+1,a+1,b,b+1)}row++;
   }
   if(row<2)continue;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeBoundingSphere();const mesh=new THREE.Mesh(g,waterMat);mesh.name='hf-fall-'+spec.id;mesh.renderOrder=3;root.add(mesh);counts.falls++;counts.fallTriangles+=idx.length/3;if(!spec.original)counts.spills++;
   if(f.impact){const r=Math.max(2,Math.min(14,f.impact.radius)),foam=new THREE.Mesh(new THREE.PlaneGeometry(r*2,r*2),foamMat);foam.rotation.x=-Math.PI/2;foam.position.set(f.impact.x,.12,f.impact.z);foam.renderOrder=4;root.add(foam);counts.foam++}
  }catch(err){console.warn('Mobile cascade skipped',spec.id,String(err))}
 }
 await stage('Ornamentos y flora · instancias móviles');
 const records=new Map(),S=data.e.slots;
 const shapes={
  base:new THREE.CylinderGeometry(.50,.65,1,12),bowl:new THREE.CylinderGeometry(.63,.22,.43,16),urn:new THREE.LatheGeometry([new THREE.Vector2(.15,0),new THREE.Vector2(.28,.08),new THREE.Vector2(.45,.4),new THREE.Vector2(.38,.72),new THREE.Vector2(.22,.9),new THREE.Vector2(.31,1)],16),
  pot:new THREE.BoxGeometry(1,1,1),leaf:new THREE.IcosahedronGeometry(1,1),pole:new THREE.CylinderGeometry(.04,.04,1,8)
 };
 const palette={marble:0xe4ded0,bronze:0x92723c,leaf:0x45582b,flower:0x7664a1,soil:0x65513e};
 function add(kind,color,x,y,z,sx,sy,sz,yaw=0){if(![x,y,z,sx,sy,sz,yaw].every(Number.isFinite))return;const k=kind+':'+color;let a=records.get(k);if(!a){a=[];records.set(k,a)}a.push(new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),yaw),new THREE.Vector3(sx,sy,sz)))}
 const pos=s=>Array.isArray(s?.pos)&&s.pos.length===3&&s.pos.every(Number.isFinite);
 const unique=(list,limit)=>{const seen=new Set();return(list??[]).filter(s=>{if(!pos(s))return false;const k=s.pos.map(x=>Math.round(x*2)).join(',');if(seen.has(k))return false;seen.add(k);return true}).slice(0,limit)};
 const logo=await new THREE.TextureLoader().loadAsync(new URL('./hf-banner-logo.avif',location.href).href);logo.colorSpace=THREE.SRGBColorSpace;logo.anisotropy=Math.min(4,pipe.renderer.capabilities.getMaxAnisotropy());
 const flagMat=new THREE.ShaderMaterial({uniforms:{t:U,uLogo:{value:logo}},side:THREE.DoubleSide,vertexShader:'uniform float t;varying vec2 v;void main(){v=uv;vec3 p=position;p.z+=sin(v.x*7.+v.y*6.+t*2.)*.035*(1.-v.y);gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(p,1.);}',fragmentShader:'uniform sampler2D uLogo;varying vec2 v;void main(){float side=step(v.x,.065)+step(.935,v.x)+step(v.y,.045)+step(.95,v.y);vec2 p=(v-vec2(.5,.57))*vec2(1.,1.5);float ring=1.-smoothstep(.012,.028,abs(length(p)-.24));float cross=step(abs(p.x),.035)*step(abs(p.y),.17)+step(abs(p.y),.035)*step(abs(p.x),.15);vec3 c=mix(vec3(.055,.018,.105),vec3(.88,.64,.24),clamp(side,0.,1.));vec2 lu=(v-vec2(.5,.58))/vec2(.80,.38)+.5;if(all(greaterThanEqual(lu,vec2(0.)))&&all(lessThanEqual(lu,vec2(1.)))){vec4 brand=texture2D(uLogo,lu);c=mix(c,brand.rgb,brand.a);}gl_FragColor=vec4(c,1.);}'});
 const flagSectors=new Map(),flagGeo=new THREE.PlaneGeometry(1,1,8,12);
 for(const s of unique(S.banner,96)){const [x,y,z]=s.pos,wh=Array.isArray(s.size)?s.size:[s.width??(Number(s.size)||4)*.42,Number(s.size)||4],h=Math.max(.8,Math.min(12,Number(wh[1])||4)),ww=Math.max(.4,Math.min(5,Number(wh[0])||h*.4)),yaw=(Number(s.facing)||0)*Math.PI/180,k=Math.floor(x/64)+':'+Math.floor(z/64);if(!flagSectors.has(k))flagSectors.set(k,[]);flagSectors.get(k).push(new THREE.Matrix4().compose(new THREE.Vector3(x,y-h*.5,z),new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),yaw),new THREE.Vector3(ww,h,ww)));counts.banners++}
 for(const ms of flagSectors.values()){const flag=new THREE.InstancedMesh(flagGeo,flagMat,ms.length);ms.forEach((m,i)=>flag.setMatrixAt(i,m));flag.computeBoundingSphere();flag.boundingSphere.radius+=1;root.add(flag)}counts.bannerBatches=flagSectors.size;counts.officialLogo=true;
 const flameMat=new THREE.ShaderMaterial({uniforms:{t:U},transparent:true,depthWrite:false,side:THREE.DoubleSide,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float t;varying vec2 v;void main(){float x=abs(v.x-.5+.08*sin(v.y*6.+t*8.));float a=(1.-smoothstep(.08,.5-v.y*.32,x))*sin(v.y*3.14159);gl_FragColor=vec4(1.,.30+.52*(1.-v.y),.04,max(0.,a));}'});
 function fire(x,y,z,h){const o=new THREE.Mesh(new THREE.PlaneGeometry(h,h*1.5),flameMat);o.position.set(x,y+h*.6,z);root.add(o);flames.push(o)}
 const flames=[];
 for(const s of unique(S.brazier,72)){const [x,y,z]=s.pos,sz=Math.max(.3,Math.min(1.5,Number(s.size)||.8));add('base','marble',x,y+sz*.4,z,sz*.65,sz*.8,sz*.65);add('bowl','bronze',x,y+sz*.9,z,sz,sz,sz);fire(x,y+sz,z,sz*.65);counts.braziers++}
 for(const s of unique(S.urn,96)){const [x,y,z]=s.pos,sz=Math.max(.35,Math.min(1.5,Number(s.size)||.8));add('urn',/marble/i.test(s.tag??'')?'marble':'bronze',x,y,z,sz,sz,sz);counts.urns++}
 for(const s of unique(S.planter,80)){const [x,y,z]=s.pos;const a=Array.isArray(s.size)?s.size:[Number(s.size)||1.6,.6],ww=Math.max(.5,Math.min(6,Number(a[0])||1.6)),dd=Math.max(.3,Math.min(3,Number(a[1])||.6));for(let i=0;i<Math.ceil(ww*3);i++){const f=(i+.5)/Math.ceil(ww*3)-.5;add('leaf','leaf',x+ww*f,y+.19,z,.22,.28,dd*.32);add('leaf','flower',x+ww*f,y+.43,z,.12,.13,.12)}counts.planters++}
 for(const s of unique(S.ivy,96)){const [x,y,z]=s.pos;for(let i=0;i<5;i++)add('leaf','leaf',x+Math.sin(i*2.1)*.25,y-i*.32,z,.18,.25,.14);counts.ivy++}
 for(const s of unique(S.lamp,60)){const [x,y,z]=s.pos,h=Number(s.size)||2;if(h>=1){add('pole','bronze',x,y+h*.5,z,1,h,1);add('bowl','bronze',x,y+h,z,.42,.42,.42)}fire(x,y+(h>=1?h:0),z,.32);counts.lamps++}
 for(const [key,matrices] of records){const [kind,color]=key.split(':'),g=shapes[kind],src=new THREE.MeshStandardMaterial({color:palette[color],roughness:.75,metalness:color==='bronze'?.45:0}),mat=adapter(src,'hf-mobile-'+color,g),mesh=new THREE.InstancedMesh(g,mat,matrices.length);matrices.forEach((m,i)=>mesh.setMatrixAt(i,m));mesh.computeBoundingSphere();root.add(mesh)}
 root.updateMatrixWorld(true);
 return {counts,update(t){U.value=t;for(const f of flames){f.visible=f.position.distanceToSquared(pipe.camera.position)<10000;if(f.visible)f.quaternion.copy(pipe.camera.quaternion)}}};
}
