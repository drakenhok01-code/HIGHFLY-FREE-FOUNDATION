"""Adapt original Unsung analytic generator, NOT its existing heightmaps."""
from pathlib import Path
import re,sys
root=Path(sys.argv[1]); p=root/'src/world/layout.js'; s=p.read_text()
def rep(a,b):
 global s
 assert s.count(a)==1,a
 s=s.replace(a,b)
rep('seed: 20261112','seed: 782631')
rep('regionSize: 16384','regionSize: 4096')
rep('azimuthDeg: 33, elevationDeg: 12','azimuthDeg: 50, elevationDeg: 9')
def array(name,data):
 global s
 s,n=re.subn(r'export const '+name+r' = \[.*?\n\];','export const '+name+' = '+data+';',s,count=1,flags=re.S);assert n==1,name
array('CORE_MESAS', '''[
 {id:'moonlookout',x:-460,z:-300,r:148,h:94,ax:1.18,rot:.32,seed:731},
 {id:'cascade',x:440,z:-570,r:156,h:122,ax:1.17,rot:.8,seed:732},
 {id:'northcliff',x:680,z:-990,r:220,h:148,ax:1.3,rot:.2,seed:733},
 {id:'westcliff',x:-1040,z:-710,r:205,h:125,ax:1.3,rot:.7,seed:734},
 {id:'southcliff',x:960,z:580,r:175,h:112,ax:1.1,rot:.9,seed:735},
 {id:'spireisle',x:-1020,z:720,r:82,h:75,ax:1.1,rot:.2,seed:736},
 {id:'pillar',x:100,z:730,r:26,h:52,ax:1,rot:.2,seed:737,pinnacle:true}
]''')
array('POOLS','''[
 {id:'moonPool',x:440,z:-540,r:30,level:119,depth:3,out:[0,1]},
 {id:'northPool',x:680,z:-960,r:30,level:145,depth:3,out:[0,1]}
]''')
array('PADS','''[
 {x:-460,z:-300,r:28,dy:-.06,blend:16},
 {x:380,z:360,r:90,dy:-.03,blend:28}
]''')
a=s.index('export function buildMesas() {');b=s.index('// Height fraction',a)
s=s[:a]+"export function buildMesas() { return CORE_MESAS.map(m=>({...m})); }\n\n"+s[b:]
a=s.index('  function floorHeight(x, z) {');b=s.index('  // Signed distance',a)
s=s[:a]+'''  // New coastal watershed: independent island coast, three branching tidal rivers.
  const channels=[
    {w:60,pts:[[-80,-1780],[-145,-1050],[-70,-590],[40,-130],[65,420],[190,850],[230,1760]]},
    {w:44,pts:[[-1740,470],[-1130,360],[-710,170],[-300,80],[40,-130]]},
    {w:40,pts:[[1770,-210],[1230,-70],[790,50],[520,180],[65,420]]},
    {w:32,pts:[[1250,1500],[850,1010],[540,780],[190,850]]}
  ];
  function floorHeight(x,z) {
    const n=fbm(x/210,z/210,4,WORLD.seed);
    const coast=Math.hypot(x/1660,z/1530)+.12*fbm(x/480,z/480,3,77);
    let h=lerp(10+11*n+4*fbm(x/90,z/90,3,82),-23+3*n,smoothstep(.83,1.07,coast));
    for(const ch of channels) {
      let d=1e9;
      for(let i=1;i<ch.pts.length;i++){
        const a=ch.pts[i-1],b=ch.pts[i],dx=b[0]-a[0],dz=b[1]-a[1];
        const t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz),0,1);
        d=Math.min(d,Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz));
      }
      d+=12*fbm(x/120,z/120,3,89);
      h=Math.min(h,lerp(-7+2*n,h,smoothstep(ch.w*.72,ch.w+34,d)));
    }
    return h;
  }

'''+s[b:]
p.write_text(s)
# Relative asset paths for independent Pages subdirectory.
p=root/'src/world/terrain.js';s=p.read_text()
for n in ['world.json','core_h.bin','region_h.bin']:
 s=s.replace("'/world/"+n+"'", "import.meta.env.BASE_URL+'world/"+n+"'")
p.write_text(s)
# Same native sky pass, add celestial bodies in this world only.
p=root/'src/engine/pipeline.js';s=p.read_text();anchor='  outColor = vec4(col, 1.0);'
assert anchor in s
s=s.replace(anchor,'''  col *= vec3(0.89,0.91,1.13);
  vec3 planetDir=normalize(vec3(.87,.48,.18));
  float pa=acos(clamp(dot(rd,planetDir),-1.,1.));
  float pd=1.-smoothstep(.112,.114,pa);
  float bands=.5+.5*sin(rd.y*94.+rd.z*8.);
  col=mix(col,mix(vec3(.21,.29,.55),vec3(.64,.49,.88),bands)*(.7+.5*s.a),pd*smoothstep(.15,.65,s.a)*1.0);
  float ma=acos(clamp(dot(rd,normalize(vec3(.48,.38,-.72))),-1.,1.));
  float mb=acos(clamp(dot(rd,normalize(vec3(.78,.56,.55))),-1.,1.));
  col+=vec3(.9,.84,1.12)*((1.-smoothstep(.034,.036,ma))+(1.-smoothstep(.021,.023,mb)))*s.a*2.;
  outColor = vec4(col, 1.0);''',1)
p.write_text(s)
# Limit native vegetation scatter to actual extent (no off-map trees).
p=root/'src/world/flora/forest.js';s=p.read_text().replace('scatter(4600, 15, 1000, true);','scatter(2048, 15, 1000, true);');p.write_text(s)
print('PUERTARIA NEW ANALYTIC LAYOUT READY')
