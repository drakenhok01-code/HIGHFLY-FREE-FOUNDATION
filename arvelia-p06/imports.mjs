import {init,parse} from 'es-module-lexer';
import fs from 'node:fs';
await init;
const file=process.argv[2],src=fs.readFileSync(file,'utf8');
const [imports]=parse(src,file);
console.log(JSON.stringify(imports.filter(i=>typeof i.n==='string'&&i.n.startsWith('.')).map(i=>({spec:i.n,dynamic:i.d>=0,context:src.slice(Math.max(0,i.ss-55),Math.min(src.length,i.se+80))}))));
