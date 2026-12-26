// Tao and Gen, after the design sheets in art/out: clay petals and a black gown; gold drills and a tilted crown
'use strict';
{
const{B,M,L,X3,nz,sub,cr,spl,clump,hipY,chY,GD,FACE,loft,headY,mix,sheet,surf,tube,tress,taper,swellW,fringe,cap,frill,port,loop,band,wide,faceHead,hand}=G.GK;
// move what fn builds: turn by angles (z, then x, then y), then shift
const place=(K,pos,[rx=0,ry=0,rz=0],fn)=>{const b=K.single,n0=b.n;fn();const T=p=>{let[x,y,z]=p,c=Math.cos(rz),s=Math.sin(rz);[x,y]=[x*c-y*s,x*s+y*c];c=Math.cos(rx);s=Math.sin(rx);[y,z]=[y*c-z*s,y*s+z*c];c=Math.cos(ry);s=Math.sin(ry);[x,z]=[x*c+z*s,-x*s+z*c];return[x,y,z]};for(let i=n0;i<b.n;i++){const p=T([b.p[i*3],b.p[i*3+1],b.p[i*3+2]]),n=T([b.nr[i*4],b.nr[i*4+1],b.nr[i*4+2]]);for(let k=0;k<3;k++){b.p[i*3+k]=p[k]+pos[k];b.nr[i*4+k]=n[k]}}};
// a point on a table of oval rings [y,cx,cz,rx,rz], a = 0 in front, + to her left
const onS=S=>(a,yy,o=0)=>{let i=0;const up=S[1][0]>S[0][0];while(i<S.length-2&&(up?S[i+1][0]<yy:S[i+1][0]>yy))i++;const t=clamp((yy-S[i][0])/(S[i+1][0]-S[i][0])),q=S[i].map((v,k)=>lerp(v,S[i+1][k],t));return[q[1]+Math.sin(a)*(q[3]+o),yy,q[2]+Math.cos(a)*(q[4]+o)]};
const out=(a,y=.25)=>nz([Math.sin(a),y,Math.cos(a)]);
const ringS=(K,x,z,y,h,rx,rz,c,mat=M.bone,seg=22)=>loft(K,[[y-h*.5,x,z,rx*.88,rz*.88,2],[y-h*.32,x,z,rx,rz,2],[y+h*.32,x,z,rx,rz,2],[y+h*.5,x,z,rx*.88,rz*.88,2]],seg,c,mat,{j:0});
// bust: shared by both
const chest=Y=>[[Y-.06,0,.002,.097,.072,2],[Y,0,.003,.0915,.0695,2],[Y+.05,0,.006,.098,.0735,2.05],[Y+.1,0,.012,.109,.0825,2.1],[Y+.15,0,.022,.119,.0945,2.15],[Y+.19,0,.028,.125,.099,2.2],[Y+.225,0,.025,.127,.095,2.2],[Y+.26,0,.014,.128,.083,2.25],[Y+.3,0,.002,.126,.07,2.3],[Y+.335,0,-.006,.104,.058,2.2],[Y+.365,0,-.008,.06,.048,2]];
const chW=(Y)=>(X,V)=>[B.ch,B.hip,smooth(Y+.05,Y-.06,V)*.6];
const skW=(hy,lo,k=.62)=>(X,V)=>[B.hip,X>0?B.tL:B.tR,smooth(hy+.02,Math.min(hy-.24,lo+.3),V)*k*smooth(0,.12,Math.abs(X))];
const legsK=(s,cL,cR)=>{const d=s.d,hy=d.hip;for(const q of[1,-1]){const h=q>0?B.tL:B.tR,k=h+1,x=q*d.hw,ty=hy-.03,ky=ty-d.tl,A=d.ank;s.p((X,V)=>V<ky+.05?[h,k,smooth(ky+.05,ky-.045,V)]:[h,h,0],K=>loft(K,[[A,x,-.006,.028,.033,2],[A+d.sl*.22,x,-.008,.032,.038,2],[A+d.sl*.62,x+q*.003,-.018,.046,.055,2],[A+d.sl*.8,x+q*.002,-.013,.045,.052,2],[ky-.03,x,.0,.041,.045,2],[ky+.01,x,.006,.043,.047,2],[ky+.05,x,.005,.046,.051,2],[ky+d.tl*.5,x+q*.004,.004,.061,.069,2],[ty-.06,x+q*.004,-.002,.071,.079,2],[ty+.05,x,-.004,.071,.08,2]],20,q>0?cL:cR,M.skin,{j:0}))}};
// shoe: sole with a block heel, body, toe cap
const shoe=(K,x,c,sole,toe,o={})=>{loft(K,[[.0,x,.052,.041,.086,2.5],[.018,x,.052,.042,.087,2.5]],24,sole,M.bone,{cap:2,j:0});loft(K,[[0,x,-.052,.031,.03,3],[.05,x,-.05,.033,.034,3]],18,sole,M.bone,{cap:2,j:0});loft(K,[[.018,x,.045,.04,.087,2.4],[.045,x,.036,.041,.082,2.3],[.075,x,.014,.038,.062,2.1],[.11,x,-.003,.036,.046,2],[.135,x,-.006,.036,.043,2]],24,c,M.bone,{cap:2,j:0});loft(K,[[.018,x,.092,.04,.045,2.2],[.038,x,.088,.0405,.046,2.1],[.058,x,.076,.036,.043,2],[.071,x,.062,.022,.03,2]],22,toe,M.bone,{cap:2,j:0})};
const blob=(K,p,o,R,c,{n=5,cc,w=.62,th=.35,rc=.24,mat=M.bone,rot=0}={})=>{const O=nz(o),u=nz(X3(Math.abs(O[1])>.9?[0,0,1]:[0,1,0],O)),v=X3(O,u);for(let i=0;i<n;i++){const a=i/n*TAU+rot+PI/2,P=k=>[0,1,2].map(j=>p[j]+(u[j]*Math.cos(a)+v[j]*Math.sin(a))*k+O[j]*R*.1);clump(K,[.08,.3,.55,.8,.94,1].map(k=>P(R*k)),t=>R*w*Math.pow(Math.sin(PI*(.12+t*.86)),.7)*(.55+.45*t)+.0003,th,c,c,O,{mat})}const q=[0,1,2].map(j=>p[j]+O[j]*R*.2);place(K,q,[0,0,0],()=>{const b=K.single,n0=b.n;K.lathe(0,0,0,[-1,-.7,-.2,.3,.75,1].map(t=>[R*rc*Math.sqrt(1.001-t*t),R*rc*t]),10,cc,M.bone,{cap:false,j:0})})};
// the two grown bodies share these measures
const GROWN={...GD,wst:.18,sh:.49,nk:.475,hw:.08},FR=.236,FX=.209;
// ====================================================================== Tao
const tao=s=>{const d=s.d,hy=d.hip,Y=chY(s),y=headY(s),r=.94,fx=1.02,I=G.wearIds('tao');
 const BK=0x30272b,CR=0xfee8d0,CS=0xe3bd9c,OR=0xea6430,OD=0xb8441c,SK=0xfde2d0;
 legsK(s,BK,BK);
 for(const q of[1,-1]){const h=q>0?B.tL:B.tR,x=q*d.hw,A=d.ank;s.p(h+1,K=>{tube(K,[[A+.29,x,-.014,.053,.063],[A+.2,x,-.012,.046,.055],[A+.1,x,-.007,.0385,.046],[A+.02,x,-.004,.037,.044]],32,10,I.boot,{mat:M.bone,add:a=>.004*smooth(.6,.52,Math.abs(a))});ringS(K,x,-.004,A+.085,.024,.048,.056,BK);port(K,x+q*.046,A+.085,.0,.013,[q,0,.2],{rim:OR,seat:OD,lamp:OR,d:.01})});
  s.p(h+2,K=>{shoe(K,x,BK,BK,OR);clump(K,spl([[x,.128,.036],[x,.085,.062],[x,.066,.082]],6),t=>.022+.004*t,.3,CR,CR,[0,.7,.7],{mat:M.bone});clump(K,spl([[x,.13,.046],[x,.09,.07],[x,.074,.088]],5),()=>.0035,.6,OR,OR,[0,.7,.7],{mat:0})})}
 // ---------- gown: black outer, open over a cream panel that is cracked and lit from inside; clay pleats below
 const lo=.33,RW=[[.25,0,-.014,.425,.35],[lo,0,-.014,.405,.335],[.46,0,-.013,.365,.305],[.62,0,-.012,.316,.265],[.8,0,-.01,.257,.215],[.96,0,-.008,.198,.163],[1.07,0,-.006,.152,.122],[Y-.04,0,0,.116,.09],[Y+.02,0,.002,.1,.077]],on=onS(RW),W1=skW(hy,lo,.6);
 const PA=.30,fold=(a,v)=>{const f=smooth(PA,PA+.25,Math.abs(a));return f*(.014*Math.sin(a*11+.6)*v*v+.007*Math.sin(a*23+2)*v)},ang=u=>{const x=u*2-1,k=Math.abs(x);return Math.sign(x)*(k<.17?k/.17*PA:PA+(k-.17)/.83*(PI-PA))};
 s.part('skirt',()=>s.p(W1,K=>{const y0=Y+.0,N=112,U=Array.from({length:N+1},(_,i)=>i/N);surf(K,N,18,(u,v)=>{const a=ang(u),in_=smooth(PA+.012,PA-.012,Math.abs(a));return on(a,lerp(y0,lo+(in_?-.012*in_:0),v),fold(a,v)+.004+.014*smooth(.05,.5,v)-.016*in_*smooth(.0,.2,v))},p=>[p[0],.1,p[2]],{T:I.skirt,wrap:1});
  surf(K,N,1,(u,v)=>{const a=ang(u);return on(a,lo+.003,fold(a,1)+.012-.05*v)},[0,-1,0],{col:0x191417,wrap:1});
  const R=Array.from({length:97},(_,i)=>{const a=i/96*TAU;return on(a,lo+.02,-.012+fold(((a+PI)%TAU)-PI,1))});frill(K,R,t=>nz([Math.sin(t*TAU)*.12,-1,Math.cos(t*TAU)*.12]),t=>[Math.sin(t*TAU),0,Math.cos(t*TAU)],.105,{wv:36,amp:.01,T:I.frill,occ:.6})}));
 s.core('skirt',()=>s.p(W1,K=>{const down=[...RW].reverse().slice(1);G.INN.cage(K,down,OR,{n:14,hoops:[.45,.72,1],seed:11,c:0xe3bd9c,r:.0085});G.INN.rag(K,[[Y,0,.002,.104,.081],[hy+.03,0,-.004,.15,.115],[hy-.12,0,-.01,.19,.155],[hy-.33,0,-.012,.235,.2]],BK,0x4a1c10,{seed:4})}));
 s.p(B.hip,K=>loft(K,[[hy-.05,0,-.01,.13,.095,2.2],[hy+.015,0,-.008,.133,.097,2.1],[hy+.09,0,0,.11,.079,2],[Y,0,.002,.094,.07,2]],24,BK,M.cloth,{j:0}));
 // ---------- sash, its bow and two long ends, the book on a chain
 s.p(B.hip,K=>{tube(K,[[Y+.02,0,.003,.105,.081],[Y+.01,0,.003,.114,.09],[Y-.02,0,.002,.119,.095],[Y-.05,0,.001,.127,.1],[Y-.06,0,.001,.12,.093]],40,8,I.sash,{cx:0,g:(a,v)=>1+.012*Math.sin(v*19+a*2)});
  const kx=.062,ky=Y-.025,kz=.104;loop(K,[kx,ky,kz+.012],nz([1,-.28,-.3]),[0,1,0],nz([.35,.1,1]),.135,.018,.058,.026,I.sash);loop(K,[kx,ky,kz+.012],nz([-1,.16,-.1]),[0,1,0],nz([-.1,.1,1]),.09,.017,.045,.022,I.sash);
  band(K,[[kx,ky-.01,kz+.012],[lerp(kx,.115,.5),ky-.17,kz+.075],[.115,ky-.37,kz+.155]],t=>.02+.022*Math.min(1,t*2.2),nz([.25,.15,1]),I.tie,{wave:.008,cut:.03});band(K,[[kx,ky-.01,kz+.018],[lerp(kx,.04,.5),ky-.2,kz+.095],[.04,ky-.46,kz+.185]],t=>.022+.022*Math.min(1,t*2.2),nz([.05,.15,1]),I.tie,{wave:.009,cut:-.03});
  loft(K,[[ky-.026,kx,kz+.014,.019,.018,2.6],[ky,kx,kz+.018,.024,.022,2.6],[ky+.026,kx,kz+.014,.019,.018,2.6]],14,OR,M.cloth,{cap:2,j:0});
  const cx=-.155,cy=hy-.115,cz=.2;place(K,[cx,cy,cz],[-.12,-.6,.14],()=>{K.box(0,-.088,0,.118,.176,.034,CR,M.bone,{j:0});for(const e of[1,-1]){K.box(0,-.096,e*.021,.136,.192,.01,0x6e2c18,M.bone,{j:0});surf(K,1,1,(u,v)=>[e*lerp(-.068,.068,u),.096-.192*v,e*.0268],[0,0,e],{T:I.book})}K.box(-.066,-.096,0,.012,.192,.052,0x5a2010,M.bone,{j:0})});
  for(let i=0;i<7;i++){const t=i/6,p=[lerp(-.095,cx+.02,t),lerp(Y-.05,cy+.1,t),lerp(.098,cz-.02,t)],n=14,al=i%2;K.tube(Array.from({length:n+1},(_,k)=>{const a=k/n*TAU,u=Math.cos(a)*.0085,v=Math.sin(a)*.0155;return[p[0]+(al?u:0),p[1]+v,p[2]+(al?.0:u)]}),.0032,5,CR,M.metal)}});
 // ---------- corset, pleated blouse, buttons
 const S=chest(Y),fr=onS(S);s.p(chW(Y),K=>{const up=[...S].reverse();tube(K,[[Y+.128,0,.017,.1165,.0905],[Y+.1,0,.012,.1115,.085],[Y+.05,0,.006,.1,.0755],[Y,0,.003,.0935,.0715],[Y-.06,0,.002,.099,.074]],44,10,I.corset,{cx:0});
  tube(K,[...up.slice(0,6).map(q=>[q[0],q[1],q[2],q[3]+.003,q[4]+.003]),[Y+.15,0,.0235,.1255,.101],[Y+.128,0,.0185,.1185,.0925],[Y+.118,0,.016,.111,.086]],48,18,I.blouse,{cx:0});
  for(let k=0;k<3;k++){const p=fr(0,Y+.145+k*.043,.009);K.lathe(p[0],p[1],p[2],[-1,-.6,0,.6,1].map(t=>[.0115*Math.sqrt(1.001-t*t),.0115*t]),14,OR,M.bone,{cap:false,j:0})}
  // neck: gathered collar and the choker with its red lamps
  loft(K,[[Y+.35,0,-.008,.043,.044,2],[Y+.42,0,.0,.036,.038,2],[Y+.5,0,.008,.033,.037,2]],22,SK,M.skin,{j:0});const nk=(yy,R0,h,o,wv)=>frill(K,Array.from({length:49},(_,i)=>{const a=i/48*TAU;return[Math.sin(a)*R0,yy,-.004+Math.cos(a)*R0]}),t=>nz([Math.sin(t*TAU)*o,1,Math.cos(t*TAU)*o]),t=>[Math.sin(t*TAU),0,Math.cos(t*TAU)],h,{wv,amp:.0035,T:I['frill-c'],nv:3});nk(Y+.355,.05,.05,-.05,18);nk(Y+.43,.047,.022,.25,18);
  loft(K,[[Y+.396,0,-.003,.046,.047,2.3],[Y+.4,0,-.003,.0525,.0535,2.3],[Y+.43,0,-.001,.0525,.0535,2.3],[Y+.434,0,-.001,.046,.047,2.3]],28,0x1d191d,M.bone,{j:0});for(let i=0;i<7;i++){const a=(i-3)*.42;place(K,[Math.sin(a)*.0535,Y+.415,-.002+Math.cos(a)*.0545],[0,a,0],()=>{K.box(0,-.0085,-.001,.0125,.017,.005,0x5a4a48,M.bone,{j:0});K.box(0,-.006,.001,.0085,.012,.005,0xff3420,M.glow,{j:0})})}});
 // ---------- short cape, clay border, a flower to close it
 const CT=[[.054,.053,Y+.388],[.112,.077,Y+.36],[.186,.104,Y+.318],[.24,.13,Y+.252],[.268,.147,Y+.18],[.284,.156,Y+.105]],cl=a=>{const f=Math.max(0,Math.min(a,TAU-a));return .40+.52*smooth(.05,.95,f)+.05*smooth(1.1,1.6,f)-.06*smooth(1.9,2.8,f)},cw=(a,t,o)=>{const q=cr(CT,t),k=.009*Math.sin(a*13)*t*t;return[Math.sin(a)*(q[0]+k+o),q[2],-.004+Math.cos(a)*(q[1]+k+o)+(1-Math.abs(Math.sin(a)))*Math.max(0,Math.cos(a))*.035*smooth(.2,.6,t)]};
 s.part('cape',()=>s.p((X,V)=>[B.ch,X>0?B.uL:B.uR,.55*smooth(.11,.25,Math.abs(X))*smooth(Y+.38,Y+.28,V)],K=>{const an=u=>lerp(-.03,TAU+.03,u);surf(K,88,12,(u,v)=>cw(an(u),v*cl(an(u)),.003),p=>[p[0],.6,p[2]],{T:I.cape});surf(K,88,6,(u,v)=>cw(an(u),v*cl(an(u)),-.004),p=>[-p[0],-.6,-p[2]],{col:0x7a2c14,occ:()=>.2})}));
 s.p(B.ch,K=>blob(K,[0,Y+.306,.122],[0,.25,1],.04,OR,{cc:0xffd9a0,n:5}));
 // ---------- arms: full sleeve, ball joint, a clay-white gauntlet with a lit slot
 const sy=Y+d.sh-.18;for(const q of[1,-1]){const h=q>0?B.uL:B.uR,f=h+1,n=h+2,x=q*d.shw,ey=sy-d.ul,wy=ey-d.fl;
  s.p(h,K=>{tube(K,[[sy+.03,x-q*.02,0,.03,.038],[sy-.02,x-q*.008,0,.05,.057],[sy-.09,x+q*.002,0,.06,.067],[sy-.16,x+q*.009,0,.073,.08],[sy-.205,x+q*.01,0,.076,.083],[sy-.235,x+q*.005,0,.062,.068],[sy-.247,x,0,.043,.046]],44,18,I.sleeve,{cx:x,g:(a,v)=>1+.03*Math.sin(a*9+v*3)*v,occ:(u,v)=>1-.55*smooth(.85,1,v)});ringS(K,x,0,ey+.04,.024,.046,.049,CR);loft(K,[[ey-.02,x,0,.028,.03,2],[ey+.04,x,0,.032,.034,2]],14,BK,M.metal,{j:0});port(K,x+q*.03,ey+.003,0,.036,[q,0,0],{lamp:BK,seat:BK,rim:CR})});
  s.p(f,K=>{ringS(K,x,0,wy+.02,.03,.039,.043,CR);port(K,x+q*.034,wy+.02,.008,.0115,[q,0,.2],{rim:OR,seat:OD,lamp:OR,d:.01})});const gp='gau'+(q>0?'L':'R');s.core(gp,()=>s.p(f,K=>G.INN.limb(K,[x,ey-.012,0],[x,wy+.04,0],.028,OR,6+q)));s.part(gp,()=>s.p(f,K=>{const sh=a=>smooth(1.02,.9,Math.abs(a-PI/2));tube(K,[[wy+.245,x,0,.033,.036],[wy+.225,x+q*.002,0,.043,.047],[wy+.18,x+q*.002,0,.0455,.05],[wy+.11,x+q*.001,0,.0385,.043],[wy+.035,x,0,.029,.032]],40,16,I.gaunt,{mat:M.bone,cx:x,mir:q<0,add:(a,v)=>.009*sh(a)*smooth(1,.95,v)*smooth(0,.06,v)});ringS(K,x,0,wy+.238,.012,.045,.049,OR);}));
  s.p(n,K=>{hand(K,x,q,wy,BK,CR,BK);ringS(K,x,.002,wy-.052,.016,.0225,.037,BK,M.cloth,14)})}
 // ---------- head
 s.face={p:FACE.tao,rect:[-FX/2*r,y-.006*r,FX*r,FR*r]};const hf=I['hair-fringe'],la=I['hair-long-a'],lb=I['hair-long-b'];
 s.p(B.hd,K=>{wide(K,fx,()=>{faceHead(K,y,r,SK);cap(K,y,r,I['hair-cap']);
   for(let i=0;i<7;i++){const a=PI+(i-3)*.4;fringe(K,y,r,hf,[[a,a+(i-3)*.03,1.75,.09,.05,(i-3)*.012,1.075+.012*(i&1),(i%3)*.3,(i%3)*.3+.36]],{V:[.3,1]})}
   fringe(K,y,r,hf,[[-.62,-1.26,1.5,.13,.034,-.07,1.12,.0,.34],[.62,1.26,1.5,.13,.034,.07,1.12,.66,1],[-.46,-1.0,1.37,.115,.035,-.045,1.135,.3,.62],[.46,1.0,1.37,.115,.035,.045,1.135,.04,.36],[-.32,-.66,1.15,.085,.036,-.03,1.15,.62,.96],[.3,.66,1.15,.085,.036,.03,1.15,.34,.68],[-.14,-.32,1.08,.075,.031,.018,1.165,.02,.32],[.16,.32,1.08,.075,.031,-.018,1.165,.7,1],[.01,.01,1.17,.115,.03,.008,1.18,.36,.68]])});
  // two long slips down the front
  for(const q of[1,-1])tress(K,spl([[q*.112*r,y+.13*r,.04*r],[q*.122*r,y+.02*r,.075*r],[q*.122*r,y-.1*r,.15*r],[q*.108*r,y-.25*r,.192*r],[q*.122*r,y-.41*r,.19*r],[q*.092*r,y-.55*r,.185*r],[q*.05*r,y-.59*r,.18*r]],28),t=>.0215*r*Math.min(1,.55+t*3)*Math.pow(1-t,.6)*(1+.7*t)+.0004,[q*.6,0,.8],{T:la,U:q>0?[.3,.56]:[.44,.7],th:.4});
  // small flower at the temple with black ribbons
  const F=[-.118*r,y+.18*r,.078*r],FN=nz([-.55,.1,.85]);for(const[a,b,l]of[[-.02,.006,.13],[.004,.02,.11],[-.034,-.012,.09]])clump(K,spl([[F[0],F[1]-.01,F[2]-.004],[F[0]+a*.6,F[1]-l*.5,F[2]+.004],[F[0]+a*1.4,F[1]-l*r,F[2]-.004+b*.3]],7),t=>.008+.013*t,.2,BK,BK,FN,{mat:M.cloth});blob(K,F,FN,.042*r,CR,{cc:OR,n:6,rc:.3})});
 s.part('flower',()=>s.p(B.hd,K=>{
  // the great flower: cream in front, clay behind, five broad ones over the back and a black socket
  const C0=[0,y+.165*r,-.115*r],N=nz([0,.1,1]),V=X3(N,[1,0,0]),pet=(a,R0,R1,w,z,T,o)=>{const P=k=>{const X=Math.sin(a)*k,Yy=Math.cos(a)*k;return[C0[0]+X+N[0]*z,C0[1]+V[1]*Yy+N[1]*z,C0[2]+V[2]*Yy+N[2]*(z+.05*k*k*(o>0?1:-.6)*4)]},n=11,Q=Array.from({length:n+1},(_,i)=>P(lerp(R0,R1,1-Math.pow(1-i/n,1.35)))),sh=t=>w*Math.pow(Math.sin(PI*(.2+.8*Math.pow(t,.9))),.95)*1.06+.0004;tress(K,Q,sh,[0,0,o],{T,V:[1,0],th:.12,mat:M.cloth,occ:t=>smooth(-.1,.5,t)})};
  const D=PI/180,po=I['petal-o'],pc=I['petal-c'];for(const a of[22,47,70,90,113])for(const q of[1,-1])pet(q*a*D,.06*r,(a===22?.27:.292),.066,-.014,po,1);for(const a of[0,40,68,103])for(const q of a?[1,-1]:[1])pet(q*a*D,.05*r,a?.238:.254,a?.06:.064,.012,pc,1);
  for(const a of[0,68,-68,124,-124])pet(a*D,.03*r,a?.24:.205,.082,-.042,po,-1);port(K,0,C0[1],C0[2]-.054,.05,[0,0,-1],{rim:BK,seat:BK,lamp:OR,d:.034});
  K.box(0,y+.285*r,-.03*r,.052*r,.058*r,.03*r,CR,M.bone,{j:0});K.box(0,y+.28*r,-.024*r,.03*r,.044*r,.034*r,0x1d191d,M.bone,{j:0});}));
 s.core('flower',()=>s.p(B.hd,K=>{const c=[0,y+.165*r,-.115*r];G.INN.stump(K,[c[0],c[1],c[2]-.03],[0,.1,-1],.055,OR,{seed:8,wires:6,h:.8});for(let i=0;i<9;i++){const a=(i-4)*.5+.1,l=(.12+.13*hash2(i,3))*r,p=k=>[Math.sin(a)*k,c[1]+Math.cos(a)*k,c[2]-.01+.12*k*k];K.tube([p(.05*r),p(l*.6),p(l)],.0055,6,0x4a4a5a,M.metal,{rf:t=>1-t*.3});const e=p(l);if(i%2)K.lathe(e[0],e[1],e[2],[[.003,0],[.0085,.004],[.0085,.012],[.003,.016]],8,OR,M.glow,{cap:false,j:0});else clump(K,spl([p(l*.55),p(l*.8),p(l*1.05)],6),t=>.03*Math.sin(PI*(.2+t*.75)),.12,CR,CS,[0,0,1],{mat:M.cloth})}}));
 // ---------- the fall of hair: broad waves that roll under
 for(const g of[1,-1]){const at=[g*.05*r,y+.14*r,-.08*r],c=s.chain({b:B.hd,at,n:6,len:.86,k:g>0?.1:.115,g:1,follow:.35,drag:.9,bend:.84,sway:.02,lim:-.15,up:-.36,rest:[[g*.1,-1,-.42],[g*.1,-1,-.32],[g*.08,-1,-.2],[g*.04,-1,-.12],[0,-1,-.08],[0,-1,-.06]]});
  s.hang(c,K=>{for(const[P,z,w,T,U,oc,o={}]of[
    [[[.02,-.17],[.06,.04],[.1,.2],[.08,.36],[.11,.5],[.18,.6],[.16,.71]],-.035,.07,la,[0,.5],.1],
    [[[.045,-.16],[.11,.02],[.19,.17],[.17,.32],[.22,.45],[.31,.55],[.28,.67]],-.02,.074,lb,[.33,1],.1],
    [[[.07,-.14],[.16,.0],[.27,.12],[.27,.25],[.33,.37],[.41,.47],[.37,.59]],-.005,.068,la,[.5,1],.15],
    [[[.09,-.08],[.18,.0],[.27,.07],[.36,.13],[.4,.22],[.33,.29]],.0,.034,lb,[0,.33],.4,{V:[.12,1]}],
    [[[.095,-.07],[.14,-.02],[.2,.035],[.26,.03],[.285,-.02],[.27,-.05]],.012,.024,la,[.25,.5],.6,{V:[.1,.7]}],
    [[[.005,-.19],[.03,.02],[.075,.17],[.05,.31],[.1,.43],[.16,.51],[.1,.6]],-.1,.072,lb,[.0,.66],.9],
    [[[.03,-.18],[.085,.01],[.16,.14],[.155,.27],[.23,.38],[.29,.48],[.2,.56]],-.085,.076,la,[.25,.75],.9],
    [[[.06,-.16],[.14,.0],[.225,.1],[.245,.22],[.33,.32],[.38,.42],[.29,.5]],-.05,.064,lb,[.33,1],.9],
    [[[.03,.08],[.07,.26],[.045,.42],[.1,.55],[.18,.62]],-.06,.021,la,[.5,.75],1,{V:[.3,1]}],
    [[[.1,.1],[.21,.22],[.26,.34],[.37,.42],[.46,.39]],-.03,.021,lb,[.66,1],1,{V:[.3,1]}],
    [[[.0,-.1],[.04,.1],[.02,.26],[.05,.4],[.03,.5]],-.112,.024,la,[.0,.25],1,{V:[.1,1]}]]){
     const n=24,Q=spl(P,n).map((p,i)=>[g*p[0]*r,y-p[1]*r,(-.082*r+z*.8-.05*Math.sin(i/n*PI)-.02*i/n)]);tress(K,Q,swellW(w*r),t=>nz([g*(.25+.55*t),.1,z>-.04?-.4:-1]),{T,U:g>0?U:[1-U[1],1-U[0]],V:o.V,th:.26,occ:t=>lerp(oc,1,smooth(.15,.75,t))})}})}};
G.CAST.tao=Object.assign(G.CAST.tao,{dim:{...GROWN,hip:1.04,shw:.160,ul:.30,fl:.27,tl:.485,sl:.465},scale:1.06,mk:tao});
// ====================================================================== Gen
const gen=s=>{const d=s.d,hy=d.hip,Y=chY(s),y=headY(s),r=.94,fx=1.02,I=G.wearIds('gen');
 const BK=0x33293a,BD=0x1c1622,GO=0xf6bd3c,GD2=0xb87a1c,RE=0xc81e3a,RD=0x7c0f28,SK=0xffe8dc,WH=0xfbf3ea,RE2=0xff3a4a;
 const line=(K,P,w,o,c=GO)=>clump(K,P,()=>w,.6,c,c,o,{mat:M.bone});
 legsK(s,BK,WH);
 for(const q of[1,-1]){const h=q>0?B.tL:B.tR,x=q*d.hw,A=d.ank,ky=hy-.03-d.tl,T=A+.3;
  s.p(h,K=>{ringS(K,x,.004,ky+.045,.018,.054,.059,GO);port(K,x,ky+.045,.052,.034,[0,0,1],{rim:GO,seat:BK,lamp:BD,d:.02})});
  s.p(h+1,K=>{tube(K,[[T,x,-.013,.061,.071],[A+.2,x,-.013,.051,.062],[A+.1,x,-.007,.04,.047],[A+.02,x,-.005,.037,.044]],36,14,I.boot,{mat:M.bone,y:(a,v)=>(1-v)*(1-v)*.022*Math.cos(a)});const pk=a=>T+.022*Math.cos(a);for(const[o,h,c]of[[.008,.034,GO]])surf(K,36,3,(u,v)=>{const a=(u-.5)*TAU,b=Math.sin(PI*(.12+v*.76));return[x+Math.sin(a)*(.0585+o*b),pk(a)+.012-h*v,-.013+Math.cos(a)*(.0685+o*b)]},p=>[p[0]-x,.1,p[2]+.013],{col:c,wrap:1,mat:M.metal});
    ringS(K,x,-.004,A+.085,.024,.047,.054,GO);
    const D0=nz([q*.62,.05,-.75]),b0=[x+q*.026,A+.012,-.034];clump(K,[0,.3,.42,.5,.58,1].map((t,i)=>[0,1,2].map(k=>b0[k]+D0[k]*t*.125+(k===1?.014*Math.sin(t*PI):0))),t=>t<.35?.009:t<.5?.013:t<.62?.026:.0265*(1-(t-.6)/.4)+.001,.4,GO,GO,[0,1,0],{mat:M.metal})});
  s.p(h+2,K=>{shoe(K,x,BK,BD,GO);loft(K,[[.017,x,.045,.043,.0895,2.4],[.025,x,.044,.0432,.0885,2.4]],24,GO,M.bone,{j:0});for(const e of[1,-1])line(K,[[x+e*.03,.05,.09],[x+e*.012,.086,.062],[x+e*.034,.125,.022]],.0036,[e*.2,1,.5]);line(K,[[x,.084,.066],[x,.13,.042]],.0036,[0,.6,1])})}
 // ---------- body, coat tails, two tiers, two red ruffles
 s.p(B.hip,K=>loft(K,[[hy-.12,0,-.008,.06,.066,2.2],[hy-.05,0,-.01,.138,.1,2.2],[hy+.015,0,-.008,.143,.101,2.1],[hy+.09,0,0,.112,.08,2],[Y,0,.002,.094,.07,2]],24,BK,M.cloth,{j:0}));
 const RW=[[.57,0,-.012,.352,.312],[.69,0,-.012,.32,.285],[.80,0,-.01,.276,.244],[.92,0,-.009,.224,.187],[1.03,0,-.007,.165,.13],[Y-.04,0,0,.117,.09],[Y+.02,0,.002,.1,.077]],on=onS(RW),W1=skW(hy,.47,.66),fold=(a,v,k=1)=>k*(.014*Math.sin(a*16)+.006*Math.sin(a*7+1))*v*v;
 const hem=(K,y0,o,h,wv,amp)=>frill(K,Array.from({length:97},(_,i)=>{const a=i/96*TAU;return on(a,y0,o+fold(a,.8))}),t=>nz([Math.sin(t*TAU)*.24,-1,Math.cos(t*TAU)*.24]),t=>[Math.sin(t*TAU),0,Math.cos(t*TAU)],h,{wv,amp,T:I.frill,occ:.5});
 s.part('coat',()=>s.p(W1,K=>{ // two swallow-tail panels, red inside, a gold border
  const RT=[[.30,0,-.06,.41,.355],[.47,0,-.04,.355,.305],[.57,0,-.02,.30,.265],[.77,0,-.012,.24,.21],[.97,0,-.008,.178,.14],[Y-.03,0,0,.112,.086]],ot=onS(RT);
  for(const q of[1,-1]){const a0=.92,a1=PI-.1,len=u=>.30+Math.abs(u-.36)*.42,P=(u,v,o)=>{const a=lerp(a0,a1,u),yb=len(u);return ot(q*a,lerp(.94,yb,v),o+.014*Math.sin(a*8)*v)};
   surf(K,24,14,(u,v)=>P(u,v,.004),p=>[p[0],.1,p[2]],{T:I.tails});surf(K,24,14,(u,v)=>P(u,v,-.004),p=>[-p[0],-.1,-p[2]],{col:RE,occ:()=>.35})}}));
 s.part('coat',()=>s.p(W1,K=>{
  hem(K,.635,-.026,.095,22,.013);hem(K,.70,-.012,.095,26,.012);
  surf(K,120,12,(u,v)=>{const a=(u-.5)*TAU;return on(a,lerp(.96,.67,v),fold(a,v)+.0)},p=>[p[0],.15,p[2]],{T:I.skirt,wrap:1,occ:(u,v)=>.35+.65*smooth(.3,.55,v)});
  surf(K,120,10,(u,v)=>{const a=(u-.5)*TAU;return on(a,lerp(Y-.02,.855,v),fold(a+.5,v,.9)+.016+.014*v)},p=>[p[0],.15,p[2]],{T:I['skirt-top'],wrap:1});
  surf(K,120,1,(u,v)=>{const a=(u-.5)*TAU;return on(a,.857,fold(a+.5,1,.9)+.03-.03*v)},[0,-1,0],{col:BD,wrap:1})}));
 s.core('coat',()=>s.p(W1,K=>{const down=[...RW].reverse().slice(1);G.INN.cage(K,down,RE2,{n:12,hoops:[.5,.95],seed:21,c:GO});G.INN.rag(K,[[Y,0,.002,.106,.083],[hy+.03,0,-.004,.158,.125],[hy-.1,0,-.008,.215,.18],[hy-.30,0,-.01,.265,.235]],BK,RD,{seed:6,amp:.5})}));
 s.p(B.hip,K=>{tube(K,[[Y+.012,0,.003,.105,.081],[Y+.002,0,.003,.114,.09],[Y-.025,0,.002,.119,.095],[Y-.052,0,.001,.127,.1],[Y-.062,0,.001,.12,.093]],40,8,I.sash,{cx:0,g:(a,v)=>1+.012*Math.sin(v*19+a*2)});
  const bx=.078,by=Y-.028,bz=.1;loop(K,[bx,by,bz+.01],nz([1,.1,-.35]),[0,1,0],nz([.4,.1,1]),.095,.017,.05,.024,I.sash);loop(K,[bx,by,bz+.01],nz([-1,.2,-.05]),[0,1,0],nz([.0,.1,1]),.085,.016,.045,.022,I.sash);loft(K,[[by-.022,bx,bz+.014,.017,.018,2.4],[by,bx,bz+.016,.02,.022,2.4],[by+.022,bx,bz+.014,.017,.018,2.4]],14,RE,M.cloth,{cap:2,j:0});
  band(K,[[bx,by-.01,bz+.008],[lerp(bx,.215,.5),by-.14,bz+.07],[.215,by-.32,bz+.12]],t=>.02+.024*Math.min(1,t*1.8),nz([.45,.15,1]),I.tie,{wave:.008,cut:.05});band(K,[[bx,by-.01,bz+.014],[lerp(bx,.145,.5),by-.18,bz+.095],[.145,by-.41,bz+.165]],t=>.021+.025*Math.min(1,t*1.8),nz([.25,.15,1]),I.tie,{wave:.009,cut:-.05});
  // chains
  const pin=[on(-.42,Y-.06,.024),on(.36,Y-.062,.03),on(-1.05,.935,.038)];for(const p of pin)K.lathe(p[0],p[1],p[2],[-1,-.6,0,.6,1].map(t=>[.0125*Math.sqrt(1.001-t*t),.0125*t]),10,GO,M.metal,{cap:false,j:0});
  const run=(A,Z,sag,o,n=11)=>{for(let i=0;i<=n;i++){const t=i/n,a=lerp(Math.atan2(A[0],A[2]),Math.atan2(Z[0],Z[2]),t),yy=lerp(A[1],Z[1],t)-sag*Math.sin(PI*t),p=on(a,yy,o),dx=Math.cos(a),dz=-Math.sin(a);K.tube(Array.from({length:9},(_,k)=>{const b=k/8*TAU,u=Math.cos(b)*.0125,v=Math.sin(b)*.0085;return[p[0]+dx*u+(i%2?Math.sin(a)*v:0),p[1]+(i%2?0:v)+(t-.5)*0,p[2]+dz*u+(i%2?Math.cos(a)*v:0)]}),.0036,5,GO,M.metal)}};run(pin[0],pin[1],.055,.03);run(pin[0],pin[1],.095,.034,12);run(pin[2],pin[0],.03,.034,10);run(pin[2],pin[0],.07,.038,11)});
 // ---------- bodice: lace over the shoulders, gold seams, red lacing, all drawn on one skin
 const S=chest(Y),fr=onS(S);s.p(chW(Y),K=>{tube(K,[...S].reverse(),48,24,I.bodice,{cx:0});
  loft(K,[[Y+.35,0,-.008,.047,.046,2],[Y+.395,0,-.004,.042,.043,2],[Y+.44,0,-.001,.0405,.042,2]],24,BK,M.cloth,{j:0});frill(K,Array.from({length:33},(_,i)=>{const a=i/32*TAU;return[Math.sin(a)*.0405,Y+.436,-.001+Math.cos(a)*.042]}),t=>nz([Math.sin(t*TAU)*.35,1,Math.cos(t*TAU)*.35]),t=>[Math.sin(t*TAU),0,Math.cos(t*TAU)],.014,{wv:14,amp:.0025,T:I['frill-k'],nv:2});loft(K,[[Y+.41,0,-.002,.036,.038,2],[Y+.5,0,.008,.033,.037,2]],16,SK,M.skin,{j:0});K.tube(Array.from({length:21},(_,i)=>{const a=i/20*TAU;return[Math.cos(a)*.0175,Y+.382+Math.sin(a)*.0175,.05]}),.0042,7,GO,M.metal);K.box(0,Y+.394,.045,.008,.018,.008,GO,M.metal,{j:0})});
 // ---------- arms
 const sy=Y+d.sh-.18;for(const q of[1,-1]){const h=q>0?B.uL:B.uR,f=h+1,n=h+2,x=q*d.shw,ey=sy-d.ul,wy=ey-d.fl;
  s.p((X,V)=>[h,f,smooth(ey+.045,ey-.04,V)],K=>loft(K,[[ey-.03,x,0,.031,.033,2],[ey+.02,x,0,.032,.034,2],[sy-.1,x,0,.037,.04,2],[sy,x-q*.006,0,.04,.045,2]],18,SK,M.skin,{cap:1,j:0}));
  s.p(h,K=>{tube(K,[[sy+.066,x-q*.022,-.002,.02,.028],[sy+.048,x-q*.012,-.001,.048,.058],[sy+.0,x+q*.01,0,.076,.084],[sy-.055,x+q*.019,0,.086,.092],[sy-.1,x+q*.017,0,.08,.086],[sy-.124,x+q*.008,0,.062,.069],[sy-.135,x+q*.004,0,.048,.054]],48,14,I.sleeve,{cx:x,occ:(u,v)=>1-.5*smooth(.86,1,v),g:(a,v)=>1+.035*Math.sin(a*14)*Math.pow(Math.abs(v-.45)*2,2)});ringS(K,x+q*.004,0,sy-.136,.012,.05,.056,BD,M.cloth);frill(K,Array.from({length:33},(_,i)=>{const a=i/32*TAU;return[x+q*.004+Math.sin(a)*.047,sy-.138,Math.cos(a)*.053]}),t=>nz([Math.sin(t*TAU)*.5,-1,Math.cos(t*TAU)*.5]),t=>[Math.sin(t*TAU),0,Math.cos(t*TAU)],.042,{wv:12,amp:.006,T:I['frill-k']});
   ringS(K,x,0,ey+.035,.024,.044,.048,GO,M.metal);loft(K,[[ey-.02,x,0,.028,.03,2],[ey+.03,x,0,.031,.033,2]],14,BD,M.metal,{j:0});port(K,x+q*.03,ey+.01,0,.037,[q,0,0],{rim:GO,seat:GO,lamp:BD})});
  const gp='gau'+(q>0?'L':'R');s.core(gp,()=>s.p(f,K=>{G.INN.limb(K,[x,ey-.012,0],[x,wy+.035,0],.03,RE2,8+q);ringS(K,x,0,wy+.02,.02,.036,.04,GO,M.metal)}));s.part(gp,()=>s.p(f,K=>{const sh=a=>smooth(.75,.6,Math.abs(a-PI/2));tube(K,[[wy+.25,x,0,.035,.038],[wy+.23,x+q*.002,0,.046,.051],[wy+.17,x+q*.002,0,.046,.051],[wy+.1,x+q*.001,0,.0385,.043],[wy+.045,x,0,.032,.036]],40,16,I.gaunt,{mat:M.bone,cx:x,mir:q<0,add:(a,v)=>.005*sh(a)*smooth(.2,.35,v)});
   ringS(K,x,0,wy+.248,.014,.045,.049,GO,M.metal);ringS(K,x,0,wy+.048,.026,.04,.044,GO,M.metal);const C=Array.from({length:33},(_,i)=>{const a=i/32*TAU;return[x+Math.sin(a)*.031,wy+.038,Math.cos(a)*.035]}),e=t=>nz([Math.sin(t*TAU)*.72,-1,Math.cos(t*TAU)*.72]),m=t=>nz([Math.sin(t*TAU),.6,Math.cos(t*TAU)]);frill(K,C,e,m,.072,{wv:10,amp:.008,T:I['frill-w']})}));
  s.p(n,K=>{hand(K,x,q,wy,BD,BK,GO);for(let i=0;i<4;i++)for(const v of[-.08,-.1])ringS(K,x-q*(v<-.09?.008:.003),(i-1.5)*.0155,wy+v,.008,.0092,.0092,GO,M.metal,10);ringS(K,x,.002,wy-.055,.008,.0225,.037,GO,M.metal,16)})}
 // ---------- head
 s.face={p:FACE.gen,rect:[-FX/2*r,y-.006*r,FX*r,FR*r]};const hf=I['hair-fringe'];
 s.p(B.hd,K=>{wide(K,fx,()=>{faceHead(K,y,r,SK);cap(K,y,r,I['hair-cap']);
   for(let i=0;i<7;i++){const a=PI+(i-3)*.4;fringe(K,y,r,hf,[[a,a-(i-3)*.02,1.75,.08,.052,(3-i)*.012,1.075+.012*(i&1),(i%3)*.3,(i%3)*.3+.36]],{V:[.3,1]})}
   fringe(K,y,r,hf,[[-.62,-1.26,1.5,.13,.031,-.08,1.12,.0,.34],[.62,1.26,1.5,.13,.031,.08,1.12,.66,1],[-.46,-1.02,1.37,.12,.032,-.045,1.135,.3,.62],[.46,1.02,1.37,.12,.032,.045,1.135,.04,.36],[-.32,-.68,1.17,.095,.033,-.035,1.15,.62,.96],[.3,.68,1.17,.095,.033,.035,1.15,.34,.68],[-.15,-.36,1.1,.095,.029,.018,1.165,.02,.32],[.17,.36,1.1,.085,.029,-.018,1.165,.7,1],[.0,.02,1.16,.115,.027,.004,1.18,.36,.68]])});
  for(const q of[1,-1])tress(K,spl([[q*.112*r,y+.13*r,.045*r],[q*.12*r,y+.03*r,.058*r],[q*.114*r,y-.05*r,.085*r],[q*.1*r,y-.14*r,.125*r],[q*.066*r,y-.23*r,.14*r]],20),t=>.018*r*Math.min(1,.5+t*3)*Math.pow(1-t,.55)*(1+.3*t)+.0004,[q*.7,0,.8],{T:hf,U:[.0,.3],th:.4});
  // gold rings, and a two-coloured bow on each
  for(const q of[1,-1]){const c=[q*.128*r,y+.19*r,-.02*r],N=nz([q,.12,.1]);port(K,c[0]-q*.012,c[1],c[2],.05*r,N,{rim:GO,seat:BK,lamp:BK,d:.03});const e=[c[0]+q*.03*r,c[1]-.004,c[2]+.062*r],F=nz([q*.45,0,1]),SI=nz([1,0,-q*.45]),dir=(a,l)=>nz([SI[0]*Math.cos(a)*q,Math.sin(a),SI[2]*Math.cos(a)*q]);
   for(const[a,l,h,tn]of[[1.15,.1,.05,0],[.45,.1,.048,1],[2.2,.075,.044,1],[-.25,.075,.04,0]]){const D=dir(a),Uu=nz(X3(F,D));if(tn)loop(K,e,D,Uu,F,l*r,.012*r,h*r,.018*r,I.sash,{});else{const m0=K.single.n;loop(K,[e[0]-F[0]*.004,e[1],e[2]-F[2]*.004],D,Uu,F,l*r*1.05,.012*r,h*r*1.05,.018*r,I.tails,{});for(let v=m0;v<K.single.n;v++){K.single.l[v*4]=lerp(.2,.8,K.single.l[v*4]/255)*255;K.single.l[v*4+1]=lerp(.3,.9,K.single.l[v*4+1]/255)*255}}}
   for(const[dx,dy,re,z]of[[-.06,-.19,1,.014],[.0,-.215,0,.0],[.055,-.2,1,.01],[.1,-.15,0,-.004]])band(K,[[e[0],e[1],e[2]],[e[0]+q*dx*.4*r,e[1]+dy*.5*r,e[2]+(z+.014)*r],[e[0]+q*dx*r,e[1]+dy*r,e[2]+z*r]],t=>r*(.012+.021*t),F,re?I.tie:I.tails,{n:8,U:re?[.25,.75]:[.2,.8],V:[.1,re?.8:.85],cut:.04*r*(dx>0?1:-1)});K.lathe(e[0],e[1]-.018*r,e[2]+.012*r,[[.012*r,0],[.02*r,.01*r],[.02*r,.026*r],[.012*r,.036*r]],10,BK,M.cloth,{j:0})}
 });
 s.part('ring',()=>s.p(B.hd,K=>{
  // the crown, tipped to her left
  place(K,[.07*r,y+.272*r,.01*r],[.12,0,-.42],()=>{const R0=.068*r;loft(K,[[-.004,0,0,R0*.98,R0*.98,2],[.0,0,0,R0*1.06,R0*1.06,2],[.024*r,0,0,R0*1.09,R0*1.09,2],[.03*r,0,0,R0*1.0,R0*1.0,2]],28,GO,M.metal,{j:0});const n=40,R1=(h)=>R0*(1.0+h*2.2);const hh=a=>{const k=((a/TAU*5)%1+1)%1;return r*(.034+.06*Math.pow(Math.abs(k*2-1),1.2))};sheet(K,n,3,(u,v)=>{const a=u*TAU,h=lerp(.026*r,hh(a),v);return[Math.sin(a)*R1(h),h,Math.cos(a)*R1(h)]},GO,p=>[p[0],0,p[2]],{mat:M.metal});sheet(K,n,3,(u,v)=>{const a=u*TAU,h=lerp(.026*r,hh(a),v);return[Math.sin(a)*(R1(h)-.004*Math.sin(PI*v)-.0008),h,Math.cos(a)*(R1(h)-.004*Math.sin(PI*v)-.0008)]},GD2,p=>[-p[0],0,-p[2]],{mat:M.cloth});
   for(let i=0;i<5;i++){const a=i/5*TAU,h=hh(a);K.lathe(Math.sin(a)*R1(h),h+.008*r,Math.cos(a)*R1(h),[-1,-.7,-.2,.3,.75,1].map(t=>[.0135*r*Math.sqrt(1.001-t*t),.0135*r*t]),12,GO,M.metal,{cap:false,j:0});const dia=(a,h,w,l)=>{const p=[Math.sin(a)*(R1(h)+.003),h,Math.cos(a)*(R1(h)+.003)],t=[Math.cos(a),0,-Math.sin(a)],o=out(a,-.1),v=[[0,l],[w,0],[0,-l],[-w,0]].map(e=>[p[0]+t[0]*e[0],p[1]+e[1],p[2]+t[2]*e[0]]),m=[0,1,2].map(k=>p[k]+o[k]*.007);for(let k=0;k<4;k++)K.quad(m,v[(k+1)%4],v[k],m,hex(k<2?RE:0xe84a5c),M.stone)};dia(a,.052*r,.012*r,.021*r);dia(a+PI/5,.041*r,.009*r,.0135*r)}});
  // the broken ring leans behind her head
  place(K,[0,y+.15*r,-.2*r],[-.3,0,0],()=>{const R=.222*r,g0=PI*.615;K.tube(Array.from({length:49},(_,i)=>{const a=g0+.05+i/48*(TAU-.1);return[Math.cos(a)*R,Math.sin(a)*R,0]}),.0085*r,8,GO,M.metal,{cap:1})})}));
 s.core('ring',()=>s.p(B.hd,K=>place(K,[0,y+.15*r,-.2*r],[-.3,0,0],()=>{const R=.222*r;K.tube(Array.from({length:21},(_,i)=>{const a=PI*1.05+i/20*PI*.62;return[Math.cos(a)*R,Math.sin(a)*R,0]}),.0085*r,8,GO,M.metal,{cap:1});for(const a of[PI*1.05,PI*1.67])K.lathe(Math.cos(a)*R,Math.sin(a)*R-.01,0,[[.004,0],[.014,.005],[.014,.015],[.004,.02]],9,RE2,M.glow,{cap:false,j:0});G.INN.stump(K,[0,.02*r,.09*r],[0,.2,-1],.03*r,RE2,{seed:3,wires:5})})));
 // ---------- drills: one broad ribbon wound loosely round nothing; the inside shows between the turns
 for(const q of[1,-1]){const at=[q*.165*r,y+.2*r,-.03*r],c=s.chain({b:B.hd,at,n:5,len:.92,k:.1,g:.95,follow:.5,drag:.91,sway:.03,keep:1,lim:-.045,up:.0,bend:.8,rest:[[q*.85,-.7,-.3],[q*.5,-1,-.3],[q*.22,-1,-.2],[q*.1,-1,-.12],[q*.1,-1,-.08]]});
  s.part('drill'+(q>0?'L':'R'),()=>s.hang(c,K=>{const Lh=.88,tn=4.1,top=at[1]+.035,cx=t=>q*r*(.068*smooth(0,.16,t)+.028*Math.sin(t*5.5)*(1-t*.5)),Rr=t=>r*(.062+.058*smooth(0,.15,t))*(1-.42*smooth(.35,1,t)),w0=t=>r*.142*smooth(-.1,.12,t)*(1-.25*t)*Math.pow(clamp((1-t)/.12),.6)+.001;
   // v runs across the ribbon: its upper edge leans in, its lower edge flares, like a shaving
   const pt=(t,v,o)=>{const f=q*(t*tn*TAU+1.2),e=v-.5,R=Rr(t)*(1+.30*e)+o+.008*r*Math.sin(PI*v);return[at[0]+cx(t)+Math.sin(f)*R,top-t*Lh-e*w0(t),at[2]+Math.cos(f)*R]},ax=p=>{const t=clamp((top-p[1])/Lh);return[p[0]-at[0]-cx(t),0,p[2]-at[2]]};
   const n=132,m=6;const lay=(o,sg,oc)=>{const b=K.single,s0=b.n;surf(K,n,m,(t,v)=>pt(t,v,o),p=>{const a=ax(p);return[a[0]*sg,0,a[2]*sg]},{T:I.drill,mat:M.hair,occ:oc});for(let i=s0;i<b.n;i++){const u=b.l[i*4]/255,v=1-b.l[i*4+1]/255;b.l[i*4]=v*255;b.l[i*4+1]=(1-u)*255}};lay(0,1,(t,v)=>.7+.3*smooth(0,.25,v));lay(-.005,-1,()=>.05);
   // the tip rolls up into a small hook
   const e0=pt(.97,.5,0);tress(K,spl([pt(.9,.5,0),e0,[e0[0]+q*.03*r,e0[1]-.035*r,e0[2]+.01],[e0[0]+q*.075*r,e0[1]-.03*r,e0[2]],[e0[0]+q*.078*r,e0[1]+.01*r,e0[2]],[e0[0]+q*.05*r,e0[1]+.015*r,e0[2]]],18),t=>.032*r*Math.pow(1-t,.7)+.0004,[0,.2,1],{T:I.drill,V:[.82,1],U:[.1,.9],th:.3});
   // the root: full loops out of the ring and over into the first turn
   for(const[z,w,U]of[[-.075,.06,[.33,.66]],[.055,.06,[0,.33]],[-.01,.07,[.6,1]]])tress(K,spl([[at[0]-q*.05*r,at[1]-.004,at[2]+z*.3*r],[at[0]+q*.0*r,at[1]+.04*r,at[2]+z*.8*r],[at[0]+q*.07*r,at[1]+.05*r,at[2]+z*r],[at[0]+q*.135*r,at[1]-.0*r,at[2]+z*r],[at[0]+q*.155*r,at[1]-.08*r,at[2]+z*.9*r],[at[0]+q*.12*r,at[1]-.17*r,at[2]+z*.5*r]],18),t=>r*w*Math.pow(Math.sin(PI*(.16+t*.76)),.7),(t,p)=>nz([p[0]-at[0]-q*.03*r,p[1]-at[1]+.05*r,z*4]),{T:I.drill,U,V:[.0,.3],th:.7})}));s.core('drill'+(q>0?'L':'R'),()=>s.p(B.hd,K=>G.INN.stump(K,[q*.135*r,y+.195*r,-.02*r],[q,.1,0],.036*r,RE2,{seed:7+q,wires:3,c:GD2})))}};
G.CAST.gen=Object.assign(G.CAST.gen,{dim:{...GROWN,hip:1.02,shw:.156,ul:.295,fl:.265,tl:.475,sl:.455},scale:1.05,mk:gen});
Object.assign(G.GK,{place,onS,out,ringS,chest,chW,skW,legsK,shoe,blob,GROWN});
}
