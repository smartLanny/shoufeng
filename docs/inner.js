// What is under the shells: black frames, pistons, cables, torn collars with light in them
'use strict';
{
const T=THREE,M=Object.assign({},G.MAT,{stone:15}),K0=()=>G.GK,nz=a=>{const l=hyp(...a)||1;return a.map(v=>v/l)},X3=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const DK=0x23222c,MD=0x4a4a5a,LT=0x9a9cae,BL=0x101018;
// build along +y from A, then lay it on A->B
const lay=(K,A,B,fn)=>{const b=K.single,n0=b.n,d=[0,1,2].map(k=>B[k]-A[k]),L=hyp(...d),Y=nz(d),X=nz(Math.abs(Y[2])>.9?X3([0,1,0],Y):X3(Y,[0,0,1])),Z=X3(X,Y);fn(L);for(let i=n0;i<b.n;i++){const p=[b.p[i*3],b.p[i*3+1],b.p[i*3+2]],q=[b.nr[i*4],b.nr[i*4+1],b.nr[i*4+2]];for(let k=0;k<3;k++){b.p[i*3+k]=A[k]+X[k]*p[0]+Y[k]*p[1]+Z[k]*p[2];b.nr[i*4+k]=X[k]*q[0]+Y[k]*q[1]+Z[k]*q[2]}}};
const lat=(K,x,y,z,pr,n,c,m)=>K.lathe(x,y,z,pr,n,c,m??M.metal,{cap:false,j:0});
const wire=(K,P,r,c,tip)=>{const{spl}=K0(),Q=spl(P,10);K.tube(Q,r,5,c,M.cloth);if(tip!=null){const e=Q[10];lat(K,e[0],e[1],e[2],[-1,-.5,.5,1].map(t=>[r*1.7*Math.sqrt(1.001-t*t),r*1.7*t]),7,tip,M.glow)}};
const I=G.INN={DK,MD,LT,lay,wire,
 // a bare limb: ribbed spine, two pistons, loose cables, a lamp in the middle
 limb(K,A,B,r,lamp,seed=1){const R=RNG(seed*97+5);lay(K,A,B,L=>{const pr=[],n=9;for(let i=0;i<n;i++){const y=L*(.08+.84*i/n),h=L*.84/n;pr.push([r*.36,y],[r*.62,y+h*.12],[r*.62,y+h*.5],[r*.36,y+h*.62])}lat(K,0,0,0,pr,12,DK);for(const[y,k]of[[0,1],[L*.93,.86]])lat(K,0,y,0,[[r*k*.6,0],[r*k,L*.012],[r*k,L*.055],[r*k*.6,L*.07]],16,MD);
   for(const q of[1,-1]){const x=q*r*.74;lat(K,x,L*.04,0,[[r*.2,0],[r*.24,L*.02],[r*.24,L*.46],[r*.16,L*.5]],9,MD);lat(K,x,L*.5,0,[[r*.11,0],[r*.11,L*.42]],8,LT)}
   for(let i=0;i<3;i++){const a=R()*TAU,o=r*(1.05+R()*.5),e=R()*.25;wire(K,[[Math.sin(a)*r*.6,L*.05,Math.cos(a)*r*.6],[Math.sin(a+.5)*o,L*.35,Math.cos(a+.5)*o],[Math.sin(a+1)*o,L*.66,Math.cos(a+1)*o],[Math.sin(a+1.2)*r*.6,L*(.94-e),Math.cos(a+1.2)*r*.7]],r*.09,[0x7a1c22,0x1b1b24,0x2a3a5c][i])}
   lat(K,0,L*.44,0,[[r*.4,0],[r*.7,L*.02],[r*.7,L*.075],[r*.4,L*.095]],12,lamp,M.glow);
   // cables that were cut
   for(let i=0;i<2;i++){const a=R()*TAU,l=L*(.2+R()*.16);wire(K,[[Math.sin(a)*r*.7,L*.12,Math.cos(a)*r*.7],[Math.sin(a)*r*1.7,L*.12+l*.5,Math.cos(a)*r*1.7],[Math.sin(a+.4)*r*(2+R()),L*.12+l*(.3+R()),Math.cos(a+.4)*r*(2+R())]],r*.1,0x1b1b24,lamp)}})},
 // where something was torn off: a jagged collar, light inside, wires out
 stump(K,p,dir,R,lamp,{seed=1,h=.6,wires=4,c=DK}={}){const D=nz(dir),rn=RNG(seed*131+7),{sheet}=K0(),J=Array.from({length:15},()=>.35+rn()*.9);lay(K,p,p.map((v,k)=>v+D[k]),()=>{const jh=u=>{const x=u*14,i=Math.floor(x)%14,f=x-Math.floor(x);return R*h*lerp(J[i],J[i+1===14?0:i+1],f)};
   for(const[o,c2,sg]of[[1,c,1],[.9,BL,-1]])sheet(K,42,3,(u,v)=>{const a=u*TAU,y=lerp(-R*.35,jh(u),v);return[Math.sin(a)*R*o*(1+.1*v),y,Math.cos(a)*R*o*(1+.1*v)]},c2,q=>[q[0]*sg,0,q[2]*sg],{mat:M.bone});
   lat(K,0,-R*.2,0,[[R*.88,0],[R*.8,R*.05],[R*.5,R*.08]],20,MD);lat(K,0,-R*.14,0,[[R*.52,0],[R*.46,R*.1],[R*.001,R*.16]],16,lamp,M.glow);
   for(let i=0;i<wires;i++){const a=rn()*TAU,l=R*(1.1+rn()*1.6);wire(K,[[Math.sin(a)*R*.55,-R*.1,Math.cos(a)*R*.55],[Math.sin(a)*R*.7,l*.5,Math.cos(a)*R*.7],[Math.sin(a+.6)*R*(.8+rn()),l*(.6+rn()*.5),Math.cos(a+.6)*R*(.8+rn())]],R*.075,[0x7a1c22,0x1b1b24,0x2a3a5c,0x1b1b24][i&3],lamp)}})},
 // hoops and ribs: rows [y,cx,cz,rx,rz] from the waist down; some ribs snapped
 cage(K,rows,lamp,{n=12,hoops=[.38,.7,1],r=.0075,seed=3,c=MD}={}){const{spl}=K0(),Q=spl(rows,24),R=RNG(seed),at=(v,a)=>{const x=v*24,i=Math.min(23,Math.floor(x)),q=Q[i].map((c,k)=>lerp(c,Q[i+1][k],x-i));return[q[1]+Math.sin(a)*q[3],q[0],q[2]+Math.cos(a)*q[4]]};
   for(let i=0;i<n;i++){const a=(i+.5)/n*TAU,e=R()<.3?.45+R()*.3:1;K.tube(Array.from({length:11},(_,k)=>at(k/10*e,a)),r,6,c,M.metal);if(e<1){const p=at(e,a);lat(K,p[0],p[1]-.012,p[2],[[r*.5,0],[r*1.5,.004],[r*1.3,.016]],7,lamp,M.glow)}}
   for(const h of hoops){const g=R()*TAU,gap=.25+R()*.5;K.tube(Array.from({length:41},(_,k)=>at(h,g+gap/2+k/40*(TAU-gap))),r*1.25,6,h===1?DK:c,M.metal,{cap:1});for(const s of[g+gap/2,g-gap/2]){const p=at(h,s);lat(K,p[0],p[1]-.009,p[2],[[r,0],[r*1.9,.004],[r*1.9,.014],[r,.018]],8,lamp,M.glow)}}},
 // cloth ripped short: rows from the waist down, ragged edge
 rag(K,rows,c,ci,{seed=2,n=72,amp=.4}={}){const{spl,surf}=K0(),Q=spl(rows,16),J=Array.from({length:n+1},(_,i)=>hash2(i%n,seed)*.55+hash2((i%n)>>2,seed+9)*.45);for(const s of[1,-1])surf(K,n,8,(u,v)=>{const i=Math.round(u*n)%n,vv=v*(1-amp*J[i])*16,k=Math.min(15,Math.floor(vv)),q=Q[k].map((c,e)=>lerp(c,Q[k+1][e],vv-k)),a=(u-.5)*TAU,f=1+.05*Math.sin(a*13)*v;return[q[1]+Math.sin(a)*(q[3]*f+(s-1)*.0015),q[0],q[2]+Math.cos(a)*(q[4]*f+(s-1)*.0015)]},p=>[p[0]*s,.1,p[2]*s],{col:s>0?c:ci,wrap:1,occ:()=>s>0?1:.2})}};
}
