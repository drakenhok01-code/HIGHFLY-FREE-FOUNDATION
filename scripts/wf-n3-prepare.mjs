// Prepare a dedicated source entry from the exact Unsung pin, not Game or UI.
import fs from 'node:fs';import path from 'node:path';
const dir=process.argv[2],original=fs.readFileSync(path.join(dir,'src/main.js'),'utf8'),p=path.join(dir,'src/world/terrain.js');
const src=fs.readFileSync(p,'utf8').replaceAll("'/world/","'/HIGHFLY-FREE-FOUNDATION/preview-p55/world/");
if(src===fs.readFileSync(p,'utf8'))throw Error('Terrain anchors changed');fs.writeFileSync(p,src);
const imports=original.slice(0,original.indexOf('const canvas')).split('\n').filter(l=>!(/import \{ (Game|Settings|UI|AudioManager|connectAudio|Director|FilmOutput|Story|Governor)\b/.test(l))).join('\n');
const start=original.indexOf('const pipe = new Pipeline'),end=original.indexOf("await stage(0.82, 'Waking the valley');");
if(start<0||end<start)throw Error('Native world extraction anchors');
const world=original.slice(start,end).replace('const settings = new Settings(pipe.renderer);','');
fs.writeFileSync(path.join(dir,'src/forge-n3.js'),imports+"\nimport {CollisionWorld} from './game/collision.js';\nimport {Player} from './game/player.js';\nimport {CameraRig} from './game/camera.js';\nimport {Input} from './game/input.js';\nconst canvas=document.getElementById('view'),params=new URLSearchParams(location.search),boot=document.getElementById('status'); const stage=async(p,t)=>{boot.textContent=t;await new Promise(r=>setTimeout(r,0))};\n"+world+"\n"+fs.readFileSync('scripts/wf-n3-host.js','utf8'));
fs.writeFileSync(path.join(dir,'forge.html'),fs.readFileSync('scripts/wf-n3.html','utf8'));
fs.writeFileSync(path.join(dir,'forge.vite.config.mjs'),"import {defineConfig} from 'vite';export default defineConfig({base:'/HIGHFLY-FREE-FOUNDATION/preview-p55/forge-n3/',publicDir:false,build:{target:'esnext',outDir:'forge-dist',rollupOptions:{input:'forge.html'}}});");
