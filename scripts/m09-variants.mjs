// HIGHFLY original architectural variants, reusing the approved MIT hall toolkit.
import {Acc,xf,cbox,beam,lathe} from './leon/hall-lib.js';
import {column,railing} from './leon/hall-body.js';
import {rosette,giboshi,gegyo} from './leon/hall-orn.js';
import {bracketSet} from './leon/hall-bracket.js';
import {peony,cloud} from './leon/hall-carve.js';
export const N3_VARIANTS={dojo:{name:'Dojo de los Samurai',ceremonial:false},'shrine-hall':{name:'Pabellón de los Kami',ceremonial:true}};
export function craftVariant(p,M){const q=N3_VARIANTS[p.id];if(!q)return null;const acc=new Acc(),red=q.ceremonial?M.vermilion:M.wood,dark=M.darkwood,gold=q.ceremonial?M.gold:M.bronze;const mats={red,redA:red,redDark:dark,black:M.black,gold,goldB:gold,bkt:red,granite:M.stone};const a=acc.m(red),b=acc.m(dark),g=acc.m(gold),pl=acc.m(M.plaster),paper=acc.m(M.paper);const w=p.w,d=p.d,y=p.base,h=p.H-.40,front=p.z+d/2+.16;let columns=0;
for(const side of [-1,1]){const z=p.z+side*(d/2+.20),n=Math.max(3,Math.round(w/2.8));for(let j=0;j<=n;j++){const x=p.x-w/2+j*w/n;if(side===1&&Math.abs(x-p.x)<1.6)continue;column(acc,mats,x,z,y+.03,y+h-.46,.19,{foot:true});bracketSet(acc,mats,xf([x,y+h-.75,z],side===1?-Math.PI/2:Math.PI/2,0,0,.40),'demitsudo');columns++}
beam(a,[p.x-w/2,y+h-.40,z],[p.x+w/2,y+h-.40,z],.24,.22,.018);beam(b,[p.x-w/2,y+h-.82,z],[p.x+w/2,y+h-.82,z],.20,.18,.018);
for(let j=0;j<n;j++){const x=p.x-w/2+(j+.5)*w/n;if(side===1&&Math.abs(x-p.x)<1.8)continue;const width=w/n*.78;const zf=z+side*.11;cbox(b,xf([x,y+h*.58,zf]),width/2,.57,.075,.015);cbox(paper,xf([x,y+h*.58,zf+side*.081]),width*.44,.49,.012,.005);for(let k=1;k<6;k++)cbox(a,xf([x-width*.45+k*width*.15,y+h*.58,zf+side*.10]),.022,.49,.022,.005);for(let k=-1;k<=1;k++)cbox(a,xf([x,y+h*.58+k*.24,zf+side*.10]),width*.44,.018,.022,.004);rosette(g,xf([x,y+h-.55,zf+side*.12],side===1?0:Math.PI),.11,6,.025);if(q.ceremonial)peony(g,xf([x,y+h-.83,zf+side*.14],side===1?0:Math.PI),0,0,.19,.04,7)}}
for(let x=p.x-w/2+.75;x<p.x+w/2-.5;x+=1.5)for(let z=p.z-d/2+.75;z<p.z+d/2-.5;z+=1.5){cbox(b,xf([x,y+h-.10,z]),.72,.10,.72,.015);cbox(a,xf([x,y+h-.23,z]),.59,.035,.59,.015);if(q.ceremonial)rosette(g,xf([x,y+h-.29,z],0,Math.PI/2),.20,6,.04)}
if(q.ceremonial){gegyo(g,a,xf([p.x,y+h-.42,front+.15],0,0,0,.44),1.5,1.2,.12);for(const s of [-1,1])cloud(g,xf([p.x+s*1.3,y+h-.43,front+.15]),0,0,.44,.05,s)}
return {group:acc.build(q.name),triangles:acc.tris,columns}}
