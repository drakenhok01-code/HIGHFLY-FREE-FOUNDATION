import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
const root=path.resolve('site/preview-p55'),floor=path.join(root,'floor01-p594');
const original=path.join(root,'play-p581.html'),r3=fs.readFileSync(original,'utf8');
const hash=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const originalHash=hash(original);
if(JSON.parse(fs.readFileSync(path.join(root,'highfly/release-p581.json'))).testedCommit!=='7f6db1ad2b55be656038e044584867f3d8dec086')throw Error('R3 pin mismatch');
if(JSON.parse(fs.readFileSync(path.join(floor,'HF593-PROVENANCE.json'))).version!=='5.9.3')throw Error('Floor pin mismatch');
const head='<script>if(new URLSearchParams(location.search).has("hftravel"))document.documentElement.classList.add("hf594-transit")</script><style>html.hf594-transit::after{content:"VIAJE DIMENSIONAL · Cargando destino…";position:fixed;inset:0;background:#100b1c;color:#e6d7ff;display:grid;place-items:center;z-index:2147483646;font:600 19px system-ui;text-align:center;padding:20px}</style>';
function wrap(s,src){if(s.split('</head>').length!==2||s.split('</body>').length!==2)throw Error('HTML anchor');return s.replace('</head>',head+'</head>').replace('</body>','<script type="module" src="'+src+'"></script></body>')}
fs.copyFileSync('scripts/p594-gate.js',path.join(root,'highfly/p594-gate.js'));
fs.writeFileSync(path.join(root,'play-p594.html'),wrap(r3,'./highfly/p594-gate.js'));
const index=path.join(floor,'index.html');
fs.writeFileSync(index,wrap(fs.readFileSync(index,'utf8'),'../highfly/p594-gate.js'));
if(hash(original)!==originalHash)throw Error('Stable HTML changed');
fs.writeFileSync(path.join(root,'highfly/release-p594.json'),JSON.stringify({version:'5.9.4',revision:2,r3Commit:'7f6db1ad2b55be656038e044584867f3d8dec086',r3Artifact:15235316549,floorArtifact:15317970051,stableHtmlSHA256:originalHash,scope:'Native starting-area portal only; actual bidirectional navigation; no Guildhall regional gate; publication gated on actual roundtrip'},null,2));
