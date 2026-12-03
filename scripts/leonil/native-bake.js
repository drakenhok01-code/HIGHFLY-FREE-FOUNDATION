// R25 procedural Three.js shapes -> Unsung world-space native geometry.
// Donor Three only computes geometry; no second renderer, scene engine or GLB.
import * as T from 'three';
import {kit} from '../p712-native-kit.js';
import {palette,nativeArt} from '../p712-builders.js';
export function nativeFactory(g){
 const K=kit(g),base=palette(g),sample=g.arch.group.children.find(m=>m.isMesh&&m.geometry?.attributes?.aMat),Geo=sample.geometry.constructor,Attr=sample.geometry.attributes.position.constructor;
 const src=base.vertexShader; if(!src.includes('in float aMat;')||!src.includes('vMat = aMat;'))throw Error('native tint shader anchor');
 base.vertexShader=src.replace('in float aMat;','in float aMat; in vec3 aTint; out vec3 vTint;').replace('vMat = aMat;','vMat = aMat; vTint=aTint;');
 base.fragmentShader='in vec3 vTint;\n'+base.fragmentShader.replace('vec3 col = shadeSurface(', 'alb=mix(alb,alb*clamp(vTint/max(dot(vTint,vec3(.2126,.7152,.0722)),.18),vec3(.24),vec3(1.65)),.72); if(kind==6)alb=mix(alb,vTint,.75); vec3 col = shadeSurface(');
 base.side=2; const glass=base.clone();glass.uniforms={...base.uniforms};glass.fragmentShader=glass.fragmentShader.replace('gl_FragColor = vec4(col, 1.0);','gl_FragColor = vec4(col, .34);');glass.transparent=true;glass.depthWrite=false;glass.side=2;
 const art=nativeArt(g,K),textures=new Map();
 const tag=(m)=>{const name=m?.name??'';const c=m?.color??{r:.5,g:.5,b:.5},r=c.r,b=c.b,h=c.g,lum=(r+h+b)/3;if(m?.userData?.hfKind==='glass'||/glass/i.test(name))return 6;if(/roof|slate|lead_pat/i.test(name))return 3;if(/gold|gild/i.test(name))return 2;if(/iron|came|leadwork/i.test(name))return 13;if(/limestone_ashlar|house_stone|ashlar/i.test(name))return 0;if(/pav|flag/i.test(name))return 4;if(/plaster|dressing|sculpture/i.test(name))return 1;if(/timber|oak|joinery/i.test(name))return 8;
  if(m?.emissiveIntensity>1&&m.emissive&&(m.emissive.r+m.emissive.g+m.emissive.b)>.2)return 14;
  if(m?.userData?.hfKind==='glass'||m?.roughness<=.26&&b>r*1.15&&h>r*1.05)return 6;
  if(m?.metalness>.4)return r>b*1.7&&h>b*1.2?2:13;
  if(r>b*2.0&&r>h*1.3)return 8;
  if(b>r*1.35)return b>h*1.5?10:3;
  if(h>r*1.22&&h>b*1.3)return 12;
  return lum<.12?7:lum>.47?1:0};
 function bucket(){return {p:[],n:[],t:[],m:[],uv:[],idx:[]}}
 function geo(b){const o=new Geo();o.setAttribute('position',new Attr(new Float32Array(b.p),3));o.setAttribute('normal',new Attr(new Float32Array(b.n),3));o.setAttribute('aMat',new Attr(new Float32Array(b.m),1));o.setAttribute('aTint',new Attr(new Float32Array(b.t),3));if(b.uv.length===b.p.length/3*2)o.setAttribute('uv',new Attr(new Float32Array(b.uv),2));o.setIndex(b.idx);o.computeBoundingBox();o.computeBoundingSphere();return o}
 const p=new T.Vector3(),n=new T.Vector3(),matrix=new T.Matrix4(),inst=new T.Matrix4(),norm=new T.Matrix3();
 function append(b,geom,mat,M,group){const pos=geom.attributes.position,normal=geom.attributes.normal,uv=geom.attributes.uv,col=geom.attributes.color,idx=geom.index,start=group?.start??0,count=group?.count??(idx?.count??pos.count),offset=b.p.length/3,k=tag(mat),c=mat.color??{r:.75,g:.75,b:.75};norm.getNormalMatrix(M);
  // Each primitive retains indexed vertices; groups can share vertices but not materials.
  const remap=new Map();for(let j=start;j<start+count;j++){const id=idx?idx.getX(j):j;let out=remap.get(id);if(out===undefined){out=offset+remap.size;remap.set(id,out);p.fromBufferAttribute(pos,id).applyMatrix4(M);if(normal)n.fromBufferAttribute(normal,id).applyMatrix3(norm).normalize();else n.set(0,1,0);b.p.push(p.x,p.y,p.z);b.n.push(n.x,n.y,n.z);b.m.push(k);b.t.push(col?k===6?col.getX(id):c.r*col.getX(id):c.r,col?k===6?col.getY(id):c.g*col.getY(id):c.g,col?k===6?col.getZ(id):c.b*col.getZ(id):c.b);if(uv)b.uv.push(uv.getX(id),uv.getY(id));else b.uv.push(0,0)}b.idx.push(out)} if(M.determinant()<0)for(let j=b.idx.length-count;j+2<b.idx.length;j+=3){const a=b.idx[j+1];b.idx[j+1]=b.idx[j+2];b.idx[j+2]=a}
 }
 function bake(donor,transform=new T.Matrix4(),{collision=true}={}){
  donor.updateMatrixWorld(true);const buckets={shell:bucket(),inside:bucket(),glass:bucket(),fire:bucket()},signs=[],coll=bucket(),lights=[];
  donor.traverse(o=>{if(o.isLight){p.setFromMatrixPosition(o.matrixWorld).applyMatrix4(transform);lights.push([p.x,p.y,p.z]);return}if(!o.isMesh||!o.geometry?.attributes.position||o.visible===false)return;
   let interior=false,fx=false;for(let a=o;a&&a!==donor;a=a.parent){if(/props|groundfloor|upperfloor/i.test(a.name)&&!a.isMesh)interior=interior||/props/i.test(a.name);if(a.userData?.fxFire)fx=true}
   const mats=Array.isArray(o.material)?o.material:[o.material],groups=Array.isArray(o.material)?o.geometry.groups:[null];
   for(const gr of groups){const m=mats[gr?.materialIndex??0];if(!m)continue;const k=tag(m);if(m.map&&!m.map.image)continue;
    for(let i=0;i<(o.isInstancedMesh?o.count:1);i++){matrix.multiplyMatrices(transform,o.matrixWorld);if(o.isInstancedMesh){o.getMatrixAt(i,inst);matrix.multiply(inst)}
     if(m.map?.image){let sb=bucket();append(sb,o.geometry,m,matrix,gr);signs.push({b:sb,map:m.map});continue}
     const b=k===6?buckets.glass:k===14||fx?buckets.fire:interior?buckets.inside:buckets.shell;
     append(b,o.geometry,m,matrix,gr);
     if(collision&&k!==14&&!fx&&m.opacity!==0){if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();const size=o.geometry.boundingBox.clone().applyMatrix4(matrix).getSize(new T.Vector3());const dims=[size.x,size.y,size.z].sort((a,b)=>a-b);
      if(o.userData.hfSolid||(!o.userData.hfGenerated&&dims[2]>=.38&&dims[1]>=.14&&dims[0]>=.035))append(coll,o.geometry,m,matrix,gr)}
    }
   }
  });
  const group=new K.Group(),meshes={};let triangles=0;for(const [id,b] of Object.entries(buckets)){if(!b.idx.length)continue;const mesh=new K.Mesh(geo(b),id==='glass'?glass:base);mesh.name='LEONIL_'+id;mesh.frustumCulled=true;mesh.castShadow=id==='shell'||id==='inside';group.add(mesh);meshes[id]=mesh;triangles+=b.idx.length/3}
  for(const {b,map} of signs){let tex=textures.get(map);if(!tex){tex=art.texture(map.image);textures.set(map,tex)}const material=new base.constructor({uniforms:{uArt:{value:tex}},vertexShader:'out vec2 vArt; void main(){vArt=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',fragmentShader:'uniform sampler2D uArt; in vec2 vArt; void main(){vec4 c=texture(uArt,vArt);if(c.a<.15)discard;gl_FragColor=vec4(c.rgb,1.0);}',glslVersion:base.glslVersion,side:2});const m=new K.Mesh(geo(b),material);group.add(m);triangles+=b.idx.length/3}
  const collider=coll.idx.length?geo(coll):null;return {group,meshes,collider,triangles,lights}
 }
 function heat(t){base.uniforms.uArveliaHeat.value=t;glass.uniforms.uArveliaHeat.value=t}
 return {K,bake,heat,material:base,glass}
}
