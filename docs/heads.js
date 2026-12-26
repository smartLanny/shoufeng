// Head measures, one line per girl, read off our own design sheet against the model at the same standing height.
// e size of the head, up how full the hair stands on the crown (head radii), side and rear how far it stands off beside and behind, dy how far the head sits lower (m)
'use strict';
// what a hair picture is multiplied by, and what is added, to land on the colour of the head sheet
G.HAIR={liq:[0.42,0.45,0.80,0.045],li:[0.394,0.466,0.881,0.03],tao:[1,0.846,1.361,0],gen:[0.983,0.753,0.897,0.01],long:[0.93,0.90,1.42,0.02],shen:[0.906,0.878,1.966,0],shang:[1.12,.95,1.52,0],shuo:[0.978,0.837,0.906,0],nuo:[0.719,0.725,1.001,0],mu:[1.38,.54,.52,0],qi:[0.85,0.994,1.348,0.02],lix:[0.614,0.626,0.601,0]};
// the same for the side and back hair, which is cut from other pictures than the fringe (test/calib2.js); a girl not named here uses her line above
G.HAIRS={mu:[1.455,.76,.69,0],gen:[1.36,1.10,1.42,.01],li:[.513,.66,.8,.03],lix:[1.36,1.24,1.16,.004],shen:[1.207,1.072,1.335,0],shang:[1.36,1.20,1.36,0]};
// her skin, brought to the colour on her head sheet in her own arena (test/calib.js)
G.SKIN={li:[1.008,0.864,0.975],liq:[0.992,0.77,0.822],lix:[0.71,0.795,0.978],long:[0.993,0.824,0.874],shuo:[1.055,1.012,1.202],shen:[1.019,0.904,1.158],shang:[1.034,.899,1.139],qi:[1.021,0.8,0.934],tao:[1.06,0.826,0.787],gen:[1.059,0.745,0.719],nuo:[1.046,0.765,0.702],mu:[1.04,0.708,0.654]};
// the colour the ends of the hair run out to, and how strongly
G.HTIP={li:[0x8ea6e4,.45],lix:[0xb0bfe0,.85],liq:[0x8fb0f2,.62],tao:[0xf0824a,.30],shuo:[0xc4d6f6,.6],long:[0xf4eefc,.45],gen:[0xf8e4b8,.5],shen:[0x9a9af4,.5],shang:[0xe0a0f4,.5],qi:[0xaaa2ee,.5],mu:[0xf598a4,.65]};
{
const{B,headY}=G.GK;
const H=G.HEADS={
 li:{bu:0.3,e:.97},lix:{e:.97},tao:{bu:0.65,e:.93},gen:{bu:0.65,e:.97},shuo:{bu:0.28,e:.92},long:{bu:0.28,e:.90},shen:{e:.94},shang:{e:.94},nuo:{e:.88,fx:1.04,fy:.96},mu:{bu:0.65,e:.87,fx:1.06,fy:.94},qi:{bu:0.28,e:.92,dy:-.034}};
// The leg below the knee, read off the sheets: how wide it is against the model, [knee, calf, over the ankle, instep, sole]. The model's tubes ran down almost straight.
G.LEGS={li:[.96,.82,.56,.64,.90],lix:[.96,.82,.56,.64,.90],tao:[.94,.82,.62,.68,.92],gen:[1,.82,.60,.67,.92],shuo:[1,.92,.70,.72,.98],long:[.94,.82,.58,.64,.90],shen:[.94,.78,.54,.62,.94],shang:[.94,.78,.54,.62,.94],nuo:[1,.95,.86,.90,.97],mu:[.92,.76,.58,.62,.92],qi:[.96,.86,.60,.64,.98]};
G.legFit=(s,id)=>{const L=G.LEGS[id];if(!L)return;const d=s.d,b=s.k.single,ky=d.hip-.03-d.tl,cy=ky-.13,T=[[-.1,L[4]*.93],[.0,L[4]*.95],[.022,L[4]],[.052,lerp(L[4],L[3],.38)],[.105,L[3]],[.155,L[2]],[.185,L[2]],[cy,L[1]],[ky-.02,L[0]],[ky+.08,1],[9,1]];
 const f=y=>{let i=0;while(T[i+1][0]<y)i++;const a=T[i],c=T[i+1];return lerp(a[1],c[1],smooth(a[0],c[0],y))};
 for(let i=0;i<b.n;i++){const a=s.b[i*3],c=s.b[i*3+1],w=s.b[i*3+2],on=n=>n===B.sL||n===B.sL+1||n===B.sR||n===B.sR+1,k=(on(a)?1-w:0)+(on(c)?w:0);if(k<.001)continue;const y=b.p[i*3+1],z=b.p[i*3+2],x0=(b.p[i*3]>0?1:-1)*d.hw,g=lerp(1,f(y),k),gz=lerp(g,lerp(1,g,.35),smooth(.13,.05,y));b.p[i*3]=x0+(b.p[i*3]-x0)*g*(1-.22*k*smooth(.07,.145,z)*smooth(.10,.05,y));b.p[i*3+2]=-.010+(b.p[i*3+2]+.010)*gz}};
// The waist, read off the sheets with the figure at the same standing height: [waist on the model, how far it goes up, where the skirt stops following, how far the hem goes up] (m).
// The bodice shortens under the collar, the skirt starts higher, legs, arms and bones stay where they are. Things that hang from the waist on a chain go up in one piece.
G.WAIST={li:[1.135,.115,.34,0],lix:[1.135,.115,.34,0],tao:[1.239,.085,.25,0],gen:[1.258,.072,.30,0],shuo:[1.16,.098,.25,0],long:[1.186,.082,.20,0],shen:[1.078,.128,.64,.235],shang:[1.078,.128,.64,.235],qi:[1.276,.092,.20,0]};
G.waistFit=(s,id)=>{const L=G.WAIST[id];if(!L)return;const[w,up,hem,uh]=L,d=s.d,b=s.k.single,T=d.hip+d.wst+(L[4]??.30),
  f=y=>y>=T?0:y>=w?up*(T-y)/(T-w):y>=hem?lerp(uh,up,(y-hem)/(w-hem)):uh;
 const hung=new Map();for(const c of s.ch||[])if(c.b===B.hip||c.b===B.ch){const k=f(c.at[1]);for(let i=0;i<c.n;i++)hung.set(c.base+i,k);c.at=[c.at[0],c.at[1]+k,c.at[2]]}
 for(let i=0;i<b.n;i++){const a=s.b[i*3];const y=b.p[i*3+1];if(hung.has(a))b.p[i*3+1]=y+hung.get(a);else if(a===B.hip||a===B.ch)b.p[i*3+1]=y+f(y)}};
G.headFit=(s,id)=>{G.legFit(s,id);G.waistFit(s,id);const h=H[id];if(!h)return;const b=s.k.single,C=headY(s),r=.96,{e,dy=0,up=.004,side=.010,front=.004,rear=.056}=h,at=new Set((s.ch||[]).filter(c=>c.b===B.hd).flatMap(c=>Array.from({length:c.n},(_,i)=>c.base+i)));
 // everything on the skull moves out to the deeper skull in one smooth step, so that ornaments keep their shape
 const w=(x,y,z,hair)=>{const u=(y-C)/r,k=hair?smooth(-.20,.06,u):0;return[(x+Math.sign(x)*side*r*k*smooth(.01,.095,Math.abs(x)/r))*e,C+dy+(y-C+k*up*r*smooth(.15,.25,u))*e,(z+k*r*(z>0?front*smooth(.0,.09,z/r):-rear*smooth(.0,.105,-z/r)))*e]};
 for(let i=0;i<b.n;i++){const a=s.b[i*3],c=s.b[i*3+1],q=s.b[i*3+2],f=(a===B.hd||at.has(a)?1-q:0)+(c===B.hd||at.has(c)?q:0);if(f<.001)continue;const m=b.c[i*4+3]>>4,p=[b.p[i*3],b.p[i*3+1],b.p[i*3+2]],W=w(...p,m!==10&&m!==11);for(let j=0;j<3;j++)b.p[i*3+j]=lerp(p[j],W[j],f)}
 for(const c of s.ch||[])if(c.b===B.hd)c.at=w(...c.at,1);
 if(s.face){const R=s.face.rect;s.face.rect=[R[0]*e*(h.fx||1),C+dy+(R[1]-C)*e,R[2]*e*(h.fx||1),R[3]*e*(h.fy||1)]}};
}
