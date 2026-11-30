import {MeshoptSimplifier} from 'meshoptimizer';
self.onmessage=async({data:d})=>{
 try{
  await MeshoptSimplifier.ready;
  if(!MeshoptSimplifier.supported)throw Error('Meshopt unsupported');
  const pos=new Float32Array(d.pos),ix=new Uint32Array(d.ix),target=Math.max(3,Math.floor(ix.length*d.ratio/3)*3);
  const [out,error]=MeshoptSimplifier.simplify(ix,pos,3,target,d.error,d.terrain?['LockBorder']:[]);
  self.postMessage({id:d.id,index:out.buffer,error,original:ix.length},[out.buffer]);
 }catch(e){self.postMessage({id:d.id,errorMessage:String(e)})}
};