// Only visible body meshes: sample actual posed vertices in world space.
export function visibleBodyBounds(meshes){
 if(!meshes.length)throw Error('No visible body meshes');
 const v=meshes[0].position.clone(),min=v.clone().set(Infinity,Infinity,Infinity),max=v.clone().set(-Infinity,-Infinity,-Infinity);
 let vertices=0;
 for(const m of meshes){if(!m.visible||!m.geometry?.attributes?.position)continue;m.updateWorldMatrix(true,false);m.skeleton?.update();const p=m.geometry.attributes.position;for(let i=0;i<p.count;i++){if(typeof m.getVertexPosition==='function')m.getVertexPosition(i,v);else v.fromBufferAttribute(p,i);v.applyMatrix4(m.matrixWorld);min.min(v);max.max(v);vertices++}}
 if(!vertices||![min.x,min.y,min.z,max.x,max.y,max.z].every(Number.isFinite))throw Error('Invalid visible body vertices');
 return {min,max,height:max.y-min.y,vertices};
}
