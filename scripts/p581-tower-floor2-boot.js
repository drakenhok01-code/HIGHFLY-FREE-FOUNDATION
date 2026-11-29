/* Floor 2 only: use exact stable settings, redirect only the world datasets.
 * Copy-on-write gameplay storage; the approved first floor is never overwritten.
 */
(()=>{
 const q=new URLSearchParams(location.search);q.set('hffloor','2');const u=new URL(location.href);u.search=q.toString();history.replaceState(null,'',u.href);
 const fetchNative=window.fetch.bind(window),base=new URL('./highfly/tower-p581/floor-2/',location.href);
 const files={
  '/world/world.json':'world.json','/world/region_h.bin':'region_h.bin',
  '/highfly/regions/placements.json':'placements.json','/highfly/regions-p575/placements.json':'placements.json',
  '/highfly/p564-p575/atlas.json':'atlas.json'
 };
 window.fetch=(input,init)=>{const path=new URL(typeof input==='string'||input instanceof URL?String(input):input.url,location.href).pathname;const key=Object.keys(files).find(x=>path.endsWith(x));return fetchNative(key?new URL(files[key],base):input,init)};
 const s=window.localStorage,p=Storage.prototype,get=p.getItem,set=p.setItem,remove=p.removeItem;
 const prefix='hf-p581-floor2:',visual=k=>/hud|compass|radar|graphics|quality|resolution|pixels|language|locale|render|volume|sound|music|settings|preferences/i.test(k);
 const position=k=>k==='highfly-unsung-regional-resume-p581'||k==='highfly-unsung-resume-v1';
 const native='unsung-vale-save-v1';
 p.getItem=function(key){if(this!==s)return get.call(this,key);const k=String(key);if(visual(k))return get.call(this,k);const copy=get.call(this,prefix+k);if(copy!==null)return copy;if(position(k))return null;const old=get.call(this,k);if(k===native&&old!==null){try{const d=JSON.parse(old);d.checkpoint={x:-505,y:210.52,z:-70,yaw:Math.PI/2};return JSON.stringify(d)}catch{return null}}return old;};
 p.setItem=function(key,v){const k=String(key);return set.call(this,this===s&&!visual(k)?prefix+k:k,v)};
 p.removeItem=function(key){const k=String(key);return remove.call(this,this===s&&!visual(k)?prefix+k:k)};
})();
