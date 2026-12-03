// HIGHFLY original procedural geometry. No KayKit geometry or textures included.
import * as T from 'three';
export const catalog=[
['desk','Escritorio del escriba','Estudio','bookcase_double_decoratedA / table_medium_decorated_A'],
['bookcase','Biblioteca magistral','Estudio','bookcase_double_decoratedA'],
['anvil','Yunque de maestro','Herrería','anvil'],
['workbench','Banco de trabajo','Herrería','table_medium_decorated_B'],
['candelabra','Candelabro triple','Iluminación','candle_triple'],
['shelf','Estantería de oficio','Muebles','bookcase_single_decoratedB'],
['rack','Armero del Fénix','Herrería','weaponrack'],
['table','Mesa de taberna','Muebles','table_medium'],
['chair','Silla tallada','Muebles','chair'],
['bench','Banco reforzado','Muebles','bench'],
['barrel','Barril de roble','Almacén','barrel_large'],
['crate','Cajón de mercancías','Almacén','box_large'],
['chest','Cofre del gremio','Almacén','chest'],
['lantern','Farol de pie','Iluminación','lantern_standing'],
['walllamp','Farol de mesa','Iluminación','lantern'],
['bed','Cama noble','Muebles','bed_decorated'],
['counter','Mostrador comercial','Muebles','bar_straight_A'],
['book','Libros y pergaminos','Estudio','book_brown'],
['potion','Colección de pociones','Alquimia','bottle_A_labeled_brown'],
['tools','Herramientas de herrero','Herrería','anvil / tools'],
['sword','Espada de exposición','Herrería','weaponrack'],
['shield','Escudo del Fénix','Herrería','shield'],
['mate','Mate argentino','Estudio','original HIGHFLY'],
['thermos','Termo verde','Estudio','original HIGHFLY'],
['tea','Set mate y termo','Estudio','original HIGHFLY'],
['carpet','Alfombra noble','Muebles','carpet'],
['lectern','Atril del cronista','Estudio','book_brown'],
['display','Vitrina de reliquias','Muebles','bookcase_double'],
['food','Vajilla de taberna','Taberna','plate / bottle'],
['banner','Estandarte del Fénix','Muebles','banner_patternA_blue']
].map(([id,name,category,reference])=>({id,name,category,reference}));
const mats={};const colors={wood:0x8f5839,light:0xc58d54,dark:0x4a2b28,edge:0xe1ad6b,gold:0xd6a34d,iron:0x545e70,steel:0xb4c6d9,black:0x242c36,red:0x8e3449,blue:0x345b87,green:0x486a55,cream:0xf0dfbb,leather:0x684b43,glass:0x7ebbc7,purple:0x8055ab,fire:0xffb340,yerba:0x607744};
function material(k){if(!mats[k]){let metal=['gold','iron','steel','black'].includes(k);mats[k]=new T.MeshStandardMaterial({color:colors[k]??k,roughness:metal?.33:k==='glass'?.24:.68,metalness:metal?.58:.04,emissive:k==='fire'?0xff7626:0,emissiveIntensity:k==='fire'?1.4:0})}return mats[k]}
const geometry=new Map();
function bevel(w,h,d,r){let key=[w,h,d,r].join(':');if(geometry.has(key))return geometry.get(key);r=Math.min(r,w*.24,h*.24,d*.24);let x=w/2-r,y=h/2-r;let s=new T.Shape();s.moveTo(-x,-y);s.lineTo(x,-y);s.lineTo(x,y);s.lineTo(-x,y);s.closePath();let g=new T.ExtrudeGeometry(s,{depth:d-2*r,bevelEnabled:true,bevelThickness:r,bevelSize:r,bevelSegments:1,steps:1,curveSegments:1});g.translate(0,0,-(d-2*r)/2);geometry.set(key,g);return g}
export function makeProp(id){let g=new T.Group();g.name='HIGHFLY N3 '+(catalog.find(x=>x.id===id)?.name||id);g.userData={highflyAsset:'N3:'+id,originalGeometry:true};
function m(geo,c,x,y,z,p=g){let o=new T.Mesh(geo,material(c));o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;p.add(o);return o}
const b=(w,h,d,c,x,y,z,r=.025,p=g)=>m(bevel(w,h,d,r),c,x,y,z,p);
const cy=(r,s,h,c,x,y,z,p=g,n=12)=>m(new T.CylinderGeometry(r,s,h,n),c,x,y,z,p);
const sph=(r,c,x,y,z,p=g)=>m(new T.IcosahedronGeometry(r,1),c,x,y,z,p);
function line(a,z,r,c,p=g){let v=new T.Vector3(...a),w=new T.Vector3(...z),dif=w.clone().sub(v),o=cy(r,r,dif.length(),c,0,0,0,p,8);o.position.copy(v.add(w).multiplyScalar(.5));o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dif.normalize());return o}
function group(x,y,z){let p=new T.Group();p.position.set(x,y,z);g.add(p);return p}
function leg(x,z,h,p=g){b(.14,h,.14,'dark',x,h/2,z,.018,p);b(.18,.09,.18,'light',x,.045,z,.012,p);b(.18,.075,.18,'light',x,h-.06,z,.012,p)}
function top(w,d,h,p=g){b(w,.14,d,'dark',0,h-.07,0,.025,p);b(w+.06,.09,d+.06,'light',0,h+.025,0,.022,p);for(let j=1;j<4;j++)b(w-.06,.005,.013,'wood',0,h+.071,-d/2+d*j/4,.002,p)}
function table(w=1.8,d=.88,h=.88,p=g){for(let x of [-1,1])for(let z of [-1,1])leg(x*(w/2-.13),z*(d/2-.13),h-.1,p);top(w,d,h,p);b(w-.22,.13,.1,'wood',0,h-.19,d/2-.1,.012,p);b(w-.22,.13,.1,'wood',0,h-.19,-d/2+.1,.012,p)}
function book(x,y,z,c='red',p=g,rot=0){let o=b(.23,.055,.31,c,x,y+.03,z,.012,p);o.rotation.y=rot;b(.205,.035,.29,'cream',x,y+.03,z+.008,.006,p);b(.23,.018,.31,c,x,y+.057,z,.005,p)}
function upright(x,y,z,c,p=g,h=.34){b(.105,h,.235,c,x,y+h/2,z,.012,p);b(.079,h-.045,.21,'cream',x,y+h/2,z+.015,.008,p);for(let yy of [.055,h-.065])b(.11,.018,.016,'gold',x,y+yy,z+.12,.003,p)}
function candle(x,y,z,p=g,h=.17){cy(.029,.035,h,'cream',x,y+h/2,z,p);let f=m(new T.ConeGeometry(.025,.085,7),'fire',x,y+h+.045,z,p);f.rotation.z=.08}
function cand(x,y,z,p=g){cy(.095,.13,.035,'gold',x,y+.02,z,p);cy(.028,.04,.23,'gold',x,y+.14,z,p);for(let a of [-1,0,1]){let Y=y+(a===0?.31:.23);if(a)line([x,y+.19,z],[x+a*.125,Y,z],.018,'gold',p);cy(.05,.037,.025,'gold',x+a*.125,Y,z,p);candle(x+a*.125,Y+.018,z,p,a===0?.18:.13)}}
function mate(x,y,z,p=g){cy(.039,.045,.018,'dark',x,y+.01,z,p);let a=sph(.068,'wood',x,y+.068,z,p);a.scale.y=.94;cy(.056,.043,.016,'steel',x,y+.119,z,p);cy(.048,.048,.008,'yerba',x,y+.129,z,p);line([x+.018,y+.112,z],[x+.055,y+.26,z],.007,'steel',p)}
function termo(x,y,z,p=g){cy(.063,.066,.31,'green',x,y+.158,z,p,16);cy(.069,.069,.038,'steel',x,y+.33,z,p,16);cy(.065,.065,.025,'black',x,y+.013,z,p,16);line([x+.06,y+.25,z],[x+.104,y+.22,z],.012,'black',p);line([x+.104,y+.22,z],[x+.104,y+.10,z],.012,'black',p);line([x+.104,y+.10,z],[x+.06,y+.08,z],.012,'black',p)}
function sword(x,y,z,p=g){let o=b(.085,.61,.035,'steel',x,y+.38,z,.012,p);let tip=m(new T.ConeGeometry(.047,.12,4),'steel',x,y+.745,z,p);tip.rotation.y=Math.PI/4;b(.24,.045,.075,'gold',x,y+.072,z,.014,p);cy(.029,.029,.13,'dark',x,y-.013,z,p,8);sph(.045,'gold',x,y-.09,z,p)}
function shield(x,y,z,p=g){let shape=new T.Shape();shape.moveTo(-.27,.25);shape.lineTo(.27,.25);shape.lineTo(.25,-.09);shape.lineTo(0,-.36);shape.lineTo(-.25,-.09);shape.closePath();let geo=new T.ExtrudeGeometry(shape,{depth:.045,bevelEnabled:true,bevelSize:.02,bevelThickness:.015,bevelSegments:1,steps:1});m(geo,'gold',x,y,z,p);let o=m(geo,'blue',x,y,z+.05,p);o.scale.set(.86,.86,.45);sph(.07,'gold',x,y-.02,z+.1,p);for(let a of [-1,1])line([x,y-.04,z+.1],[x+a*.15,y+.13,z+.1],.025,'gold',p)}
function bottle(x,y,z,c='purple',p=g,h=.24){cy(.047,.07,h*.65,c,x,y+h*.325,z,p);cy(.023,.047,h*.22,c,x,y+h*.76,z,p);cy(.027,.027,h*.14,'light',x,y+h*.92,z,p);b(.071,.06,.01,'cream',x,y+h*.37,z+.06,.005,p)}
function shelf(w=1.6,h=2,d=.42,filled=true){for(let s of [-1,1]){b(.11,h,d,'dark',s*(w/2-.05),h/2,0);b(.055,h-.14,.055,'light',s*(w/2-.08),h/2,d/2+.01)}b(w,h,.07,'wood',0,h/2,-d/2+.035);for(let y of [.13,h/3,h*2/3,h-.08])b(w,.1,d+.05,'light',0,y,0);b(w+.14,.12,d+.1,'dark',0,h+.035,0);b(w+.06,.04,d+.11,'gold',0,h+.105,0);for(let s of [-1,1])b(.15,.11,d+.04,'dark',s*(w/2-.09),.055,0);if(filled)for(let j=0;j<3;j++){let y=[.18,h/3+.05,h*2/3+.05][j];for(let i=0;i<Math.floor((w-.26)/.13);i++){if((i+j)%5===4)continue;upright(-w/2+.18+i*.13,y,.035,['red','blue','green','dark','gold'][(i+2*j)%5],g,.24+(i%3)*.045)}}}
function lantern(x,y,z,p=g){b(.23,.06,.23,'iron',x,y+.03,z,.015,p);b(.23,.05,.23,'gold',x,y+.33,z,.015,p);for(let a of [-1,1])for(let c of [-1,1])b(.028,.29,.028,'iron',x+a*.093,y+.18,z+c*.093,.005,p);candle(x,y+.06,z,p,.16);let cap=m(new T.ConeGeometry(.18,.13,4),'iron',x,y+.42,z,p);cap.rotation.y=Math.PI/4;let ring=m(new T.TorusGeometry(.042,.009,6,12),'gold',x,y+.51,z,p)}
if(id==='desk'){table(1.75,.82,.88);for(let s of [-1,1]){b(.4,.52,.64,'wood',s*.59,.53,-.015);for(let y of [.39,.58,.76]){b(.36,.15,.038,'light',s*.59,y,.33,.013);b(.11,.025,.04,'gold',s*.59,y,.36,.005)}}book(-.43,.96,-.17,'blue');book(-.43,1.025,-.17,'red');b(.38,.015,.25,'cream',.02,.971,.07,.005);cand(.6,.96,-.23);mate(.43,.96,.2);termo(.2,.96,-.22);cy(.036,.041,.075,'black',-.11,1.0,-.18);line([-.11,1.03,-.18],[-.18,1.22,-.18],.009,'cream')}
else if(id==='bookcase')shelf(1.8,2.12,.48,true);
else if(id==='shelf'){shelf(1.24,1.82,.48,false);for(let j=0;j<3;j++){let y=[.18,1.82/3+.05,1.82*2/3+.05][j];for(let i=0;i<4;i++)bottle(-.42+i*.26,y,.035,['green','purple','blue','red'][i],g,.23+(j%2)*.08)}}
else if(id==='anvil'){cy(.28,.35,.58,'wood',0,.29,0,g,10);for(let y of [.12,.47])cy(.302,.302,.045,'iron',0,y,0,g,10);b(.68,.12,.43,'iron',0,.64,0);b(.33,.22,.28,'black',0,.79,0);b(.77,.16,.37,'steel',0,.97,0);let horn=m(new T.ConeGeometry(.16,.48,5),'steel',.57,.96,0);horn.rotation.z=-Math.PI/2;b(.22,.09,.21,'iron',-.43,.91,0);b(.14,.009,.14,'black',-.22,1.054,.02,.002)}
else if(id==='workbench'){table(2.0,.86,.88);b(1.8,.5,.11,'dark',0,1.15,-.38);for(let x of [-.7,-.35,0,.35,.7]){line([x,1.34,-.29],[x,1.02,-.24],.026,'wood');b(.13,.055,.08,'steel',x,1.35,-.25,.012)}b(.54,.13,.4,'iron',.53,.98,.1);b(.06,.08,.45,'steel',.53,1.08,.1);line([.42,1.03,.39],[.65,1.03,.39],.017,'steel');b(.34,.04,.22,'steel',-.56,.97,.1)}
else if(id==='candelabra')cand(0,0,0);
else if(id==='rack'){b(1.45,.14,.52,'dark',0,.07,0);for(let x of [-.65,.65])b(.14,1.67,.17,'wood',x,.83,-.14);for(let y of [.45,1.1,1.6])b(1.5,.12,.14,'light',0,y,-.14);for(let i=0;i<4;i++){let p=group(-.48+i*.31,.42,.07);sword(0,0,0,p)}shield(0,1.33,.15)}
else if(id==='table'){table(1.7,.9,.84);b(.48,.018,.94,'red',0,.925,0,.006);cand(0,.94,-.13)}
else if(id==='chair'){for(let x of [-.24,.24])for(let z of [-.22,.22])leg(x,z,.46);b(.6,.1,.58,'light',0,.48,0);b(.51,.07,.48,'red',0,.56,.02);for(let x of [-.25,.25])b(.09,.65,.09,'dark',x,.83,-.24);b(.56,.32,.08,'wood',0,.89,-.24);b(.58,.07,.12,'gold',0,1.095,-.24)}
else if(id==='bench'){table(1.6,.48,.49);for(let x of [-.65,.65])b(.07,.26,.3,'wood',x,.26,0)}
else if(id==='barrel'){cy(.29,.25,.72,'wood',0,.36,0,g,14);for(let y of [.12,.59])cy(.302,.302,.068,'iron',0,y,0,g,14);cy(.267,.267,.035,'light',0,.73,0,g,14);for(let i=0;i<14;i++){let a=i*Math.PI/7;line([Math.cos(a)*.25,.06,Math.sin(a)*.25],[Math.cos(a)*.29,.69,Math.sin(a)*.29],.008,'dark')}cy(.04,.04,.025,'dark',.07,.76,0)}
else if(id==='crate'){b(.78,.67,.67,'wood',0,.35,0);for(let i of [-1,1]){b(.085,.72,.73,'light',i*.35,.36,0);b(.79,.085,.75,'light',0,.36+i*.31,0)}for(let z of [-.35,.35]){let o=b(.1,.82,.055,'light',0,.35,z);o.rotation.z=.78}for(let x of [-.34,.34])for(let z of [-.38,.38])for(let y of [.07,.65])sph(.018,'iron',x,y,z)}
else if(id==='chest'){b(.97,.54,.58,'wood',0,.32,0,.035);b(1.01,.19,.62,'dark',0,.64,0,.055);for(let x of [-.36,.36]){b(.1,.65,.045,'gold',x,.4,.31);b(.1,.035,.62,'gold',x,.75,0)}b(.18,.15,.065,'gold',0,.5,.34);b(.045,.058,.015,'black',0,.5,.38,.003)}
else if(id==='lantern'){cy(.18,.22,.06,'iron',0,.03,0);cy(.035,.055,1.23,'iron',0,.65,0);cy(.1,.1,.08,'gold',0,1.25,0);lantern(0,1.31,0)}
else if(id==='walllamp')lantern(0,0,0);
else if(id==='bed'){for(let x of [-.56,.56])for(let z of [-.92,.92])leg(x,z,.38);b(1.25,.15,2.02,'dark',0,.38,0);b(1.16,.22,1.94,'cream',0,.56,0,.06);b(1.19,.1,1.3,'red',0,.72,.28,.04);b(1.22,.04,.1,'gold',0,.79,-.31);b(.88,.14,.36,'cream',0,.78,-.66,.06);b(1.3,.9,.12,'wood',0,.73,-1.02);b(1.42,.09,.18,'light',0,1.21,-1.02)}
else if(id==='counter'){b(2.1,.95,.77,'dark',0,.48,0);for(let x of [-.8,0,.8]){b(.55,.7,.06,'wood',x,.48,.4);b(.42,.56,.04,'light',x,.48,.44)}top(2.23,.85,1.03);book(-.65,1.11,.02,'blue');cand(.7,1.11,-.15)}
else if(id==='book'){book(-.07,0,0,'red');book(-.03,.066,0,'blue');book(.02,.132,0,'green');let a=cy(.05,.05,.28,'cream',.24,.052,.02);a.rotation.z=Math.PI/2}
else if(id==='potion'){b(.54,.055,.31,'dark',0,.03,0);for(let i=0;i<4;i++)bottle(-.18+i*.12,.06,0,['red','green','blue','purple'][i],g,.22+i%2*.055)}
else if(id==='tools'){b(.43,.055,.29,'wood',0,.028,0);line([-.15,.085,-.1],[.12,.085,.1],.027,'wood');b(.16,.08,.1,'steel',-.15,.09,-.1);for(let s of [-1,1])line([.13,.075,-.1+s*.025],[.23,.075,.11+s*.06],.016,'iron')}
else if(id==='sword'){sword(0,.14,0);b(.42,.08,.26,'dark',0,.04,0)}
else if(id==='shield'){shield(0,.38,0);b(.48,.07,.24,'dark',0,.035,0)}
else if(id==='mate')mate(0,0,0);
else if(id==='thermos')termo(0,0,0);
else if(id==='tea'){mate(.13,0,0);termo(-.1,0,0)}
else if(id==='carpet'){b(1.5,.025,2.3,'red',0,.013,0,.006);for(let x of [-.66,.66])b(.045,.006,2.18,'gold',x,.028,0,.001);for(let z of [-1.03,1.03])b(1.34,.006,.045,'gold',0,.028,z,.001);let o=b(.52,.008,.52,'gold',0,.029,0,.004);o.rotation.y=Math.PI/4;for(let z of [-.7,.7]){let o=b(.24,.008,.24,'gold',0,.029,z,.003);o.rotation.y=Math.PI/4}}
else if(id==='lectern'){b(.54,.09,.48,'dark',0,.045,0);b(.16,.97,.16,'wood',0,.54,0);let p=group(0,1.03,0);p.rotation.x=-.36;b(.66,.11,.49,'light',0,0,0,.02,p);book(-.1,.06,0,'blue',p);b(.25,.018,.31,'cream',.12,.085,0,.004,p)}
else if(id==='display'){shelf(1.2,1.5,.55,false);for(let j=0;j<3;j++){let y=[.18,.55,1.05][j];sph(.1,'purple',-.28,y+.1,0);sph(.095,'gold',.02,y+.1,0);sph(.08,'glass',.3,y+.08,0)}}
else if(id==='food'){cy(.18,.14,.035,'cream',0,.02,0);sph(.06,'red',-.06,.09,0);sph(.08,'light',.065,.10,0);bottle(.24,0,.04,'green',g,.3);cy(.067,.052,.14,'wood',-.25,.07,.04)}
else if(id==='banner'){b(.77,1.28,.045,'blue',0,.78,0);b(.95,.055,.09,'gold',0,1.45,0);for(let s of [-1,1]){line([0,.62,.035],[s*.23,.98,.035],.028,'gold');line([s*.23,.98,.035],[s*.29,.76,.035],.023,'gold')}line([0,.62,.035],[0,1.16,.035],.026,'gold')}
return g}
