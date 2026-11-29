import * as THREE from 'three';
// Shared procedural gateway. No extra renderer, reflections, lights or shadow passes.
export function installEpicPortal(game,site,label){
 const scene=game.pipe?.scene;if(!scene?.isScene||!game.world)return null;
 const g=new THREE.Group();g.name='HF599_PHOENIX_GATE';g.position.set(site.x,game.world.groundHeight(site.x,site.z)+3.5,site.z);scene.add(g);
 const stone=new THREE.MeshStandardMaterial({color:0x343049,roughness:.87});
 const gold=new THREE.MeshBasicMaterial({color:0xdba85d});
 const violet=new THREE.MeshBasicMaterial({color:0xa46aff});
 const ring=(radius,tube,mat)=>{const m=new THREE.Mesh(new THREE.TorusGeometry(radius,tube,8,64),mat);g.add(m);return m};
 ring(3.5,.44,stone);ring(3.02,.075,gold);ring(3.92,.065,gold);const halo=ring(3.31,.085,violet);
 const glyph=new THREE.InstancedMesh(new THREE.BoxGeometry(.15,.42,.13),gold,24),obj=new THREE.Object3D();
 for(let i=0;i<24;i++){const a=i*Math.PI*2/24;obj.position.set(Math.sin(a)*3.54,Math.cos(a)*3.54,.41);obj.rotation.z=-a;obj.updateMatrix();glyph.setMatrixAt(i,obj.matrix)}g.add(glyph);
 const mat=new THREE.ShaderMaterial({side:THREE.DoubleSide,transparent:true,depthWrite:false,uniforms:{uTime:{value:0}},vertexShader:'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;uniform float uTime;void main(){float r=length(v);float a=atan(v.y,v.x);float wave=.5+.5*sin(a*5.-r*17.+uTime*1.6+2.*sin(r*9.-uTime));float edge=smoothstep(1.,.78,r);vec3 col=mix(vec3(.055,.025,.19),vec3(.57,.19,1.1),wave);col+=vec3(.09,.27,.6)*(.5+.5*sin(r*28.-uTime*2.));gl_FragColor=vec4(col,edge*.9);}'});
 const disk=new THREE.Mesh(new THREE.CircleGeometry(3,64),mat);g.add(disk);
 const c=document.createElement('canvas');c.width=512;c.height=96;const k=c.getContext('2d');k.font='bold 35px system-ui';k.textAlign='center';k.fillStyle='#f7d79a';k.strokeStyle='#160c28';k.lineWidth=7;k.strokeText(label,256,57);k.fillText(label,256,57);
 const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false}));sprite.position.y=4.65;sprite.scale.set(8,1.5,1);g.add(sprite);
 let last=0;function tick(now){if(!g.parent)return;requestAnimationFrame(tick);if(now-last<50)return;last=now;const p=game.player.pos;const d=Math.hypot(p.x-site.x,p.z-site.z);g.visible=d<650;if(d<160){mat.uniforms.uTime.value=now*.001;halo.rotation.z=now*.0002}}
 requestAnimationFrame(tick);return g
}
