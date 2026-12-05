// P715 inherits actual P714 and P713 and older pilot saves, including its deletion markers,
// but writes exclusively into a new namespace. No old data is deleted.
(()=>{const prefix='hf-mvk-r03:',ancestors=['hf-mvk-r02:','hf715-quest:','hf714-native:','hf713-clean:','hf712-one-world:','hf710-one-world:','hf704-one-world:','hf703-one-world:','hf702-one-world:','hf700-one-world:',''],store=window.localStorage,p=Storage.prototype,get=p.getItem,set=p.setItem,remove=p.removeItem;
function inherited(k){
 for(const a of ancestors){if(a&&get.call(store,a+'deleted:'+k)==='1')return null;const v=get.call(store,a+k);if(v!==null)return v}return null;
}
function removedSite(v){try{const p=JSON.parse(v)?.pos;if(!p)return false;return (p.x>=520&&p.x<=2230&&p.z>=-1430&&p.z<=-220)||(p.x>=2400&&p.x<=7200&&p.z>=-3100&&p.z<=-480)}catch{return false}}
p.getItem=function(k){if(this!==store)return get.call(this,k);k=String(k);if(get.call(this,prefix+'deleted:'+k)==='1')return null;const own=get.call(this,prefix+k);if(own!==null)return own;const v=inherited(k);if(k==='highfly-unsung-resume-v1'&&removedSite(v))return null;if(k==='highfly-unsung-regional-resume-p581'){try{const d=JSON.parse(v);if(d?.region==null&&removedSite(v))return null}catch{}}return v};
p.setItem=function(k,v){if(this!==store)return set.call(this,k,v);k=String(k);remove.call(this,prefix+'deleted:'+k);return set.call(this,prefix+k,v)};
p.removeItem=function(k){if(this!==store)return remove.call(this,k);k=String(k);remove.call(this,prefix+k);set.call(this,prefix+'deleted:'+k,'1')};
})();