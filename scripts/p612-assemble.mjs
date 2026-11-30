import fs from 'node:fs';import path from 'node:path';
const root=path.resolve('site/preview-p55'),p=f=>path.join(root,f);
const orig=fs.readFileSync(p('play-p599.html'),'utf8');if(!orig.includes('p599-gate.js'))throw Error('base gate missing');
fs.writeFileSync(p('play-p612.html'),orig.replace('./highfly/p599-gate.js','./highfly/p612-gate.js'));
const mono=fs.readFileSync(p('floor01-p599/index.html'),'utf8');fs.writeFileSync(p('floor01-p599/tower-p612.html'),mono.replace('../highfly/p599-gate.js','../highfly/p612-gate.js'));
for(const n of ['gate','travel'])fs.copyFileSync('scripts/p612-'+n+'.js',p('highfly/p612-'+n+'.js'));
const floor=p('floor02-p612/index.html');let html=fs.readFileSync(floor,'utf8');html=html.replace('</head>','<style>html.hf594-transit #loading{position:fixed;inset:0;display:grid;place-items:center;background:#100b1c;color:white;z-index:2147483646;font:600 19px system-ui}</style><script>if(new URLSearchParams(location.search).has("hftravel"))document.documentElement.classList.add("hf594-transit")</script></head>').replace('</body>','<script type="module">import {greekStart} from "../highfly/p612-travel.js";greekStart().catch(e=>{console.error(e);document.documentElement.classList.remove("hf594-transit")})</script></body>');fs.writeFileSync(floor,html);
fs.writeFileSync(p('highfly/release-p612.json'),JSON.stringify({version:'6.1.2',baseArtifact:15337283826,worlds:['aetheria','floor_01','floor_02']},null,2));
