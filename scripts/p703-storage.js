// Experimental localStorage namespace. Read original values as initial defaults;
// all writes/removals stay in the pilot. Original application remains unchanged.
(()=>{const prefix='hf703-one-world:',store=window.localStorage,p=Storage.prototype,get=p.getItem,set=p.setItem,remove=p.removeItem;
p.getItem=function(k){if(this!==store)return get.call(this,k);k=String(k);if(get.call(this,prefix+'deleted:'+k)==='1')return null;const own=get.call(this,prefix+k);return own===null?(get.call(this,'hf702-one-world:'+k)??get.call(this,'hf700-one-world:'+k)??get.call(this,k)):own};
p.setItem=function(k,v){if(this!==store)return set.call(this,k,v);k=String(k);remove.call(this,prefix+'deleted:'+k);return set.call(this,prefix+k,v)};
p.removeItem=function(k){if(this!==store)return remove.call(this,k);k=String(k);remove.call(this,prefix+k);set.call(this,prefix+'deleted:'+k,'1')};
})();