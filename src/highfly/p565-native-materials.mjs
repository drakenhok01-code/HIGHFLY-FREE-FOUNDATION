// P565: reuse the native runtime shader and live lighting uniforms. Only replace
// the native heightfield vertex placement with actual regional geometry.
import * as THREE from 'three';
const replace=(s,a,b)=>{if(!s.includes(a))throw Error('P565 shader anchor '+a);return s.replace(a,b)};
export function nativeRegionMaterials(terrain,water){
 const native=terrain.material;
 let frag=replace(native.fragmentShader,'in vec3 vWorld;','in vec3 vWorld; in float vRegionSoil; in vec3 vRegionNormal;');
 frag=replace(frag,'float steeper = smoothstep(0.1, 0.34, N.y - Ng.y);','N = normalize(vRegionNormal); nm.a = 1.0 - smoothstep(0.43,0.84,N.y); nm.b=0.5; aoM=1.0; float steeper = smoothstep(0.1, 0.34, N.y - Ng.y);');
 frag=replace(frag,'float path = cw > 0.0 ? texture(uPathTex, xz / CORE_SIZE + 0.5).r * cw * (1.0 - cliff) : 0.0;','float path = vRegionSoil * (1.0 - cliff);');
 const vert='in float aRegionSoil; out float vRegionSoil; out vec3 vRegionNormal; out vec3 vWorld; void main(){vec4 w=modelMatrix*vec4(position,1.0); vWorld=w.xyz; vRegionNormal=normalize(mat3(modelMatrix)*normal); vRegionSoil=aRegionSoil; gl_Position=projectionMatrix*viewMatrix*w;}';
 const ground=new THREE.ShaderMaterial({vertexShader:vert,fragmentShader:frag,defines:{...native.defines},uniforms:native.uniforms,side:THREE.DoubleSide});
 ground.name='P565_NATIVE_UNSUNG_REGION';
 const road=ground.clone();road.uniforms=ground.uniforms;road.vertexShader=vert.replace('vRegionSoil=aRegionSoil;','vRegionSoil=1.0;');road.fragmentShader=replace(frag,'float path = vRegionSoil * (1.0 - cliff);','float path = 0.88 * (1.0 - cliff);');road.polygonOffset=true;road.polygonOffsetFactor=-1;road.polygonOffsetUnits=-1;road.name='P565_NATIVE_UNSUNG_ROAD';
 const paving=road.clone();paving.uniforms=ground.uniforms;paving.name='P582_NATIVE_COBBLE';
 const stoneAnchor='alb = mix(alb, vec3(0.44, 0.34, 0.215) * (0.55 + 1.9 * dot(A.rgb, vec3(0.3, 0.6, 0.1))), path * flat_ * 0.62);';
 paving.fragmentShader=replace(road.fragmentShader,stoneAnchor,stoneAnchor+`
   vec2 hfStone=xz/vec2(.37,.23);
   hfStone.x+=mod(floor(hfStone.y),2.0)*.5;
   vec2 hfCell=floor(hfStone),hfF=fract(hfStone);
   float hfEdge=min(min(hfF.x,1.0-hfF.x),min(hfF.y,1.0-hfF.y));
   float hfAA=max(.015,fwidth(hfEdge));
   float hfBlock=smoothstep(.045-hfAA,.075+hfAA,hfEdge);
   float hfTone=fract(sin(dot(hfCell,vec2(127.1,311.7)))*43758.5453);
   alb=mix(vec3(.16,.15,.13),mix(vec3(.30,.28,.24),vec3(.55,.52,.46),hfTone),hfBlock);
 `);
 const regionalWater=water.material.clone();regionalWater.uniforms={...water.material.uniforms};regionalWater.name='HF571_NATIVE_REGIONAL_WATER';return {ground,road,paving,water:regionalWater};
}
