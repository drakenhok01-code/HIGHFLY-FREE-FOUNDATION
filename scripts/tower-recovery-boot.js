/* TOWER RECOVERY: preserve existing presentation preferences; isolate beta progress.
 * Runs only in the recovery entry, before the unmodified P582 startup module.
 */
(()=> {
 const url=new URL(location.href);
 if(url.searchParams.get('hftower')!=='1'){url.searchParams.set('hftower','1');history.replaceState(null,'',url.href)}
 const s=window.localStorage,p=Storage.prototype,read=p.getItem,write=p.setItem,remove=p.removeItem;
 const prefix='hf-tower-recovery:';
 const visual=k=>/hud|compass|radar|graphics|quality|resolution|language|locale|render|volume|sound|music|settings|preferences/i.test(k);
 const storageKey=k=>prefix+k;
 p.getItem=function(key){if(this!==s)return read.call(this,key);const k=String(key),v=read.call(this,storageKey(k));return v===null&&visual(k)?read.call(this,k):v};
 p.setItem=function(key,value){return write.call(this,this===s?storageKey(String(key)):key,value)};
 p.removeItem=function(key){return remove.call(this,this===s?storageKey(String(key)):key)};
})();
