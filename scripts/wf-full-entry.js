// Actual approved HIGHFLY host; no substitute hero, player, camera, terrain or renderer.
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function boot(){
 const deadline=performance.now()+900000;
 while(!window.__game?.arch?.group||!window.__hero?.diagnostics||!window.__hfP555Regions||!window.__director){if(window.__RENDER_ERROR)throw Error(window.__RENDER_ERROR);if(performance.now()>deadline)throw Error('Motor HIGHFLY no disponible');await sleep(100)}
 const g=window.__game;
 const panel=document.createElement('div');panel.id='wf-full-panel';panel.style.cssText='position:fixed;top:65px;right:8px;z-index:100079;background:#201832e8;color:#ffe6b7;border:1px solid #c3a368;border-radius:7px;padding:6px;max-width:170px;font:11px system-ui;display:none';
 const b=document.createElement('button'),st=document.createElement('div');b.id='wf-n3-transfer';b.textContent='IR A ARVELIA';b.style.cssText='display:block;width:100%;padding:8px;background:#503778;color:#ffe5ad;border:1px solid #c6a562;border-radius:4px';st.textContent='Motor HIGHFLY original';panel.append(b,st);document.body.append(panel);
 let city,promise,busy=false,initial=false;
 async function enter(){if(busy)return false;busy=true;b.disabled=true;st.textContent='Generando Arvelia…';try{promise??=import('./leonil-forge-shared.js').then(m=>m.install(g));city=await promise;window.__forgeTransfer={city,g};const ok=city.travel();st.textContent=ok?'Arvelia · Gremio Supremo':'Aterrizá y salí del combate para viajar';return ok}catch(e){promise=null;window.__forgeTransferError=String(e);st.textContent=String(e);console.error(e);return false}finally{busy=false;b.disabled=false}}
 b.onclick=enter;
 let count=0;g.pipe.onBeforeScene.push(()=>{if(++count%15)return;panel.style.display=g.state==='playing'?'block':'none';if(!initial&&g.state==='playing'&&g.player.grounded&&!g.player.inCombat&&!g.cine&&!g.people?.talk){initial=true;enter()}});
 window.__forgeTransferReady=true;
 window.__forgeFull={enter,engine:{scene:g.pipe.scene,renderer:g.pipe.renderer,player:g.player,world:g.world,terrain:g.terrain},source:'P712 approved full HIGHFLY host'};
}
boot().catch(e=>{window.__forgeTransferError=String(e);console.error('World Forge full',e)});
