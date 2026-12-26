// The others who still wear a face. Their clothes come off the approved sheets (tools/sheets.py); the bodies under them are built here
'use strict';
{
const{B,M,L,X3,nz,sub,spl,clump,hipY,chY,GD,FACE,loft,headY,mix,sheet,surf,tube,tress,lockP,onSkull,fringe,cap,frill,port,loop,band,wide,faceHead,hand,place,onS,out,ringS,shoe,chest,chW,skW,GROWN}=G.GK;
const arm=id=>{const o=G.CAST[id]||{};return{wp:o.wp||'clay',wpo:o.wpo||{},noGrip:o.noGrip||0}};
const FR=.236,FX=.209,DK=0x33303f,MD=0x5a5768;
// lay a picture on whatever fn builds: uv(p,n) -> where on it
const paint=(K,T,uv,fn)=>{const b=K.single,n0=b.n;fn();for(let i=n0;i<b.n;i++){const u=uv([b.p[i*3],b.p[i*3+1],b.p[i*3+2]],[b.nr[i*4],b.nr[i*4+1],b.nr[i*4+2]]);if(!u)continue;b.l[i*4]=clamp(u[0])*255;b.l[i*4+1]=(1-clamp(u[1]))*255;b.l[i*4+2]=T}};
const pull=(T,x)=>{let i=0;while(i<T.length-2&&T[i+1][0]<x)i++;return lerp(T[i][1],T[i+1][1],clamp((x-T[i][0])/(T[i+1][0]-T[i][0])))};
const bead=(K,p,r,c,m=M.metal,n=8)=>K.lathe(p[0],p[1],p[2],[-1,-.6,0,.6,1].map(t=>[r*Math.sqrt(1.001-t*t),r*t]),n,c,m,{cap:false,j:0});
const drop=(K,p,h,r,c,m=M.stone)=>K.lathe(p[0],p[1]-h,p[2],[[.0005,0],[r,h*.55],[r*.4,h*.9],[.0005,h]],6,c,m,{cap:false,j:0});
const star=(K,p,R,o,c,m=M.metal)=>{const O=nz(o),u=nz(X3([0,1,0],O)),v=X3(O,u);for(let i=0;i<8;i++){const a=i/8*TAU,l=i%2?R*.5:R,d=[0,1,2].map(k=>u[k]*Math.sin(a)+v[k]*Math.cos(a));clump(K,[0,.4,.7,1].map(t=>[0,1,2].map(k=>p[k]+d[k]*l*t)),t=>R*.13*(1-t)+.0004,.7,c,c,O,{mat:m})}};
// a moon: flat, thick in the belly, thin at the horns. ga = where it is open
const moon=(K,p,R,o,c,{w=.42,ga=.9,span=1.62,th=.16}={})=>{const O=nz(o),u=nz(X3([0,1,0],O)),v=X3(O,u),P=[];for(let i=0;i<=26;i++){const a=ga+PI+(i/26-.5)*PI*span;P.push([0,1,2].map(k=>p[k]+(u[k]*Math.sin(a)+v[k]*Math.cos(a))*R*(1-w*.5*Math.sin(PI*i/26))))}clump(K,P,t=>R*w*.5*Math.sin(PI*clamp(t))+.0006,th/w*1.6,c,c,O,{mat:M.metal})};
// beads on a thread
const pearls=(K,P,r,c,n)=>{const l=P.slice(1).reduce((s,p,i)=>s+hyp(...sub(p,P[i])),0);n=n||Math.round(l/r/2.3);K.tube(spl(P,14),r*.3,4,c,M.metal);for(const p of spl(P,n))bead(K,p,r,c,M.metal,6)};
// ---------- the body they share: legs under the skirt, neck, head, hands
const face=(s,id,y,r,skin,o={})=>{s.face={p:FACE[id],rect:[-FX/2*r,y-.006*r,FX*r,FR*r]};return K=>faceHead(K,y,r,skin,o.tab)};
const thigh=(s,cL,cR=cL,mat=M.skin,sl=1)=>{const d=s.d,hy=d.hip;for(const q of[1,-1]){const h=q>0?B.tL:B.tR,k=h+1,x=q*d.hw,ty=hy-.03,ky=ty-d.tl;s.p((X,V)=>V<ky+.05?[h,k,smooth(ky+.05,ky-.045,V)]:[h,h,0],K=>loft(K,(P=>q>0&&sl<1?P.map(p=>[p[0],p[1],p[2]-(1-sl)*.05,p[3]*sl,p[4]*sl,2]):P)([[ky+.02,x,.004,.041,.045,2],[ky+.07,x,.005,.047,.052,2],[ky+d.tl*.5,x+q*.004,.004,.061,.069,2],[ty-.06,x+q*.004,-.002,.071,.079,2],[ty+.05,x,-.004,.071,.08,2]]),22,q>0?cL:cR,mat,{j:0}))}};
const hips=(s,c,Y)=>{const hy=s.d.hip;s.p(B.hip,K=>loft(K,[[hy-.12,0,-.008,.06,.066,2.2],[hy-.05,0,-.01,.137,.1,2.2],[hy+.015,0,-.008,.14,.1,2.1],[hy+.09,0,0,.108,.08,2],[Y,0,.002,.088,.068,2]],24,c,M.cloth,{j:0}))};
const bellows=(K,x,z,y0,y1,rx,rz,n,c=0x45434f)=>{const P=[];for(let i=0;i<n;i++){const a=y0+(y1-y0)*i/n,h=(y1-y0)/n;P.push([a,x,z,rx*.86,rz*.86,2],[a+h*.3,x,z,rx,rz,2],[a+h*.7,x,z,rx,rz,2])}loft(K,P,20,c,M.bone,{j:0})};
// a high shoe, its picture laid on from the side. H = height of the heel, T: [skin,z of the left edge,z of the right,y of the lower edge,y of the upper]
const pump=(K,x,T,{H=.08,w=1,sole=0x3c3880,plat=.022,col=0xffffff}={})=>{const uv=T&&(p=>[(T[1]-p[2])/(T[1]-T[2]),1-(p[1]-T[3])/(T[4]-T[3])]),go=f=>T?paint(K,T[0],uv,f):f();
  const S=[[plat,.112,.012,.012],[plat+.020,.108,.027,.028],[plat+.036,.092,.036,.044],[H*.55+.03,.050,.036,.050],[H*.8+.05,.018,.034,.045],[H+.055,-.008,.033,.041],[H+.10,-.012,.036,.043]];
  // the upper: a sole line that climbs to the heel
  const Q=[],n=18;go(()=>surf(K,28,16,(u,v)=>{const a=(u-.5)*TAU,z0=lerp(.135,-.052,(1-Math.cos(a))/2),t=(1-Math.cos(a))/2,lo=plat+(H-plat)*smooth(.42,.92,t),hw=.0385*w*(1-.26*smooth(.35,.75,t))*Math.pow(Math.abs(Math.sin(a)),.72)*Math.sign(Math.sin(a));
    const top=H+.085,Ax=Math.sin(a)*.034,Az=-.012+Math.cos(a)*.040,hump=t<.5?Math.pow(1-t*2,.8):0,e=Math.pow(v,1.0),yy=lerp(lo,top,e),k=Math.pow(v,lerp(1.25,.62,1-hump));return[x+lerp(hw,Ax,smooth(.0,1,k)),yy-.026*hump*Math.sin(PI*v)*1.3,lerp(z0,Az,k)]},p=>[p[0]-x,.35,p[2]-.02],{wrap:1,mat:M.bone,col}));
  loft(K,[[0,x,.066,.037*w,.070,2.5],[plat+.003,x,.064,.0375*w,.071,2.5]],24,sole,M.bone,{cap:2,j:0});loft(K,[[0,x,-.036,.012,.012,2.4],[H*.5,x,-.036,.0125,.014,2.4],[H+.004,x,-.036,.022,.026,2.4]],14,sole,M.bone,{cap:2,j:0});
  // the arch between
  surf(K,8,3,(u,v)=>{const z=lerp(.02,-.05,u);return[x+(v-.5)*.05,plat+(H-plat)*smooth(0,1,u)-.003,z]},[0,-1,0],{col:sole,mat:M.bone})};
const neck=(K,Y,c)=>loft(K,[[Y+.35,0,-.008,.04,.042,2],[Y+.42,0,.0,.031,.033,2],[Y+.5,0,.008,.032,.036,2]],18,mix(c,0xd89888,.25),M.skin,{j:0});
// hair down the back: broad dark sheets under wavy strands that roll up at the ends
const cloud=(s,I,{y,r,n=18,len=[.88,.24,.12],reach=.30,wave=.022,v0=.04,k=.1,seed=[31,87],curl=1,w0=.047,w1=.040,tip=2.6,th=.3,chain=.86,root=1,seg=30,sx=1,dz=0})=>{const la=I['hair-long-a'],lb=I['hair-long-b'];
 for(const g of[1,-1]){const at0=[g*.05*r*sx,y+.14*r,-.08*r+dz],c=s.chain({b:B.hd,at:at0,n:6,len:chain,k:g>0?k:k*1.15,g:1,follow:.35,drag:.9,bend:.84,sway:.02,lim:-.13,up:-.36,rest:[[g*.1,-1,-.42],[g*.1,-1,-.32],[g*.08,-1,-.2],[g*.04,-1,-.12],[0,-1,-.08],[0,-1,-.06]]});
  s.hang(c,K=>{const b_=K.single,n_=b_.n,R=RNG(seed[g>0?0:1]),ty=y+.17*r,Lm=len[0];
   for(const[x0,x1,l,w,z]of[[.02,.09,Lm*.84,.085,-.075],[.055,.19,Lm*.75,.085,-.055],[.08,.28,Lm*.61,.075,-.03]]){const P=[];for(let i=0;i<=8;i++){const t=i/8;P.push([g*r*(lerp(x0,x1*reach/.30,Math.pow(t,1.15))+.018*t*Math.sin(t*9+x0*40)),ty-t*l*r-.02*r,(-.075*r+z*.8-.05*Math.sin(t*PI))])}tress(K,spl(P,20),t=>w*r*lerp(.5,1.1,smooth(0,.6,t))*Math.pow(Math.max(0,1-Math.pow(t,4)),.7)+.0004,t=>nz([g*(.2+.4*t),.1,-1]),{T:lb,U:g>0?[.1,.75]:[.25,.9],V:[0,.72],th:.2,occ:t=>.2+.3*t})}
   for(let i=0;i<n;i++){const f=i/(n-1),x0=.012+.088*Math.pow(f,.9),xe=.05+reach*f+(R()-.5)*.05,L0=len[0]-len[1]*Math.pow(f,1.4)-len[2]*R(),z=[-.115,-.085,-.055][i%3]+.075*f,A=wave*(.8+.8*R()),om=(10.5+R()*3)*Math.max(1,L0/.88),ph=R()*1.4+(i%2)*1.6,w=lerp(w0,w1,f)*(.85+.3*R())*(i%5===4?.45:1),P=[];
     for(let j=0;j<=16;j++){const t=j/16;P.push([g*r*(lerp(x0,xe,Math.pow(t,.9))+A*smooth(.12,.5,t)*Math.sin(om*t+ph)),ty-L0*t*r,-.075*r+z*.8-.05*Math.sin(t*PI)+.55*A*Math.sin(om*t+ph+1.3)*t])}
     const e=P[16],s0=(i%3===1?-1:1)*g,hk=(.020+.012*R())*curl;if(curl>.05)P.push([e[0]+s0*hk*.7,e[1]-hk*.45,e[2]],[e[0]+s0*hk*1.6,e[1]-hk*.1,e[2]],[e[0]+s0*hk*1.75,e[1]+hk*.75,e[2]+.004]);
     const u0=R()*.6,U=[u0,u0+.38];tress(K,spl(P,seg),t=>w*r*lerp(.5,1.15,smooth(0,.55,t))*Math.pow(Math.max(0,1-Math.pow(t,tip)),.85)+.0004,t=>nz([g*(.2+.65*f*t+.1),.1,z>-.05?-.35:-1]),{T:i%2?la:lb,U:g>0?U:[1-U[1],1-U[0]],V:[v0,1],th,occ:t=>lerp(.25+.4*f,1,smooth(.12,.6,t))})}if(sx!==1||dz)for(let i=n_;i<b_.n;i++){const m=smooth(.02,.24,ty-b_.p[i*3+1]);b_.p[i*3]*=lerp(1.1,sx,m);b_.p[i*3+2]+=dz*m}})}};
// a centre parting; o.q lets one side differ
const parting=(K,y,r,hf,{n=1,dy=0,wisp=1}={})=>{for(let i=0;i<7;i++){const a=PI+(i-3)*.4;fringe(K,y,r,hf,[[a,a+(i-3)*.03,1.75,.09,.05,(i-3)*.012,1.075+.012*(i&1),(i%3)*.3,(i%3)*.3+.36]],{V:[.3,1]})}
 if(!n)return;const F=[];for(const q of[1,-1]){const e=q>0?0:.03;F.push([q*.55,q*1.34,1.55,.19,.038,q*.055,1.10,.0,.36],[q*.30,q*1.18,1.42+dy,.165,.034,q*.065,1.12,.60,.96],[q*.16,q*.96,1.22+dy,.145,.029,q*.070,1.135,.30,.60],[q*.10,q*(.66+e),1.07+dy,.105,.025,q*.05,1.15,.05,.33],[q*.07,q*(.40-e),1.01+dy,.075+e*.8,.020,q*.030,1.16,.66,.92]);if(wisp)F.push([q*.03,q*(.15+e),1.0+dy,.105-e*.7,.0135,q*-.022,1.17,.40,.58])}fringe(K,y,r,hf,F)};
const slips=(K,y,r,la,{o=[[0,.0150,0],[.017,.0085,.07]],len=.63,out:ox=0}={})=>{for(const q of[1,-1])for(const[a,w,e]of o)tress(K,spl([[q*(.104+a*.5)*r,y+.12*r,.045*r],[q*(.115+a)*r,y+.02*r,.062*r],[q*(.108+a+ox*.3)*r,y-len*.19*r,.098*r],[q*(.088+a+ox)*r,y-len*.43*r,.142*r],[q*(.10+a+ox)*r,y-len*.67*r,.150*r],[q*(.082+a+ox)*r,y-(len*.89-e)*r,.150*r],[q*(.042+a+ox)*r,y-(len-e)*r,.150*r]],30),t=>w*r*Math.min(1,.5+t*3)*Math.pow(1-t,.6)*(1+.7*t)+.0004,[q*.6,0,.8],{T:la,U:q>0?[.36,.62]:[.38,.64],V:[.12,1],th:.4})};
const back=(K,y,r)=>0;
Object.assign(G.GK,{paint,pull,bead,drop,star,moon,pearls,face,thigh,hips,bellows,pump,neck,cloud,parting,slips});

// ====================================================================== 朔: a clock moon behind her, one long side of night sky, a fiddle for a forearm
const shuo=s=>{const d=s.d,hy=d.hip,Y=chY(s),y=headY(s),r=.95,I=G.wearIds('shuo');const W=0xf1ebf1,WS=0xc9bfdc,NV=0x3c3880,SI=0xcdc5cf,SG=0x9a93a0,GL=0x8fc4ff,SK=0xffeae4,VI=0x8f88d2;
 thigh(s,W);hips(s,0x413d84,Y);
 for(const q of[1,-1]){const h=q>0?B.tL:B.tR,x=q*d.hw,A=d.ank,ky=hy-.03-d.tl;
  s.p(h,K=>{bellows(K,x,-.004,ky-.045,ky+.03,.037,.040,5);port(K,x,ky+.004,.041,.031,[0,0,1],{rim:MD,seat:0x77748a,lamp:0x8c899c,d:.022})});
  s.p(h+1,K=>{tube(K,[[ky-.018,x,-.004,.043,.046],[ky-.05,x,-.008,.050,.058],[ky-.12,x,-.014,.054,.066],[ky-.2,x,-.012,.045,.054],[A+.10,x,-.008,.034,.041],[A+.03,x,-.008,.034,.040],[A-.01,x,-.010,.036,.042]],40,20,I.shin,{mat:M.bone,cx:x,mir:q>0,y:(a,v)=>(1-v)*(1-v)*.022*Math.sin(a)*Math.sin(a)});ringS(K,x,-.008,A+.058,.016,.0375,.044,SI,M.metal)});
  s.p(h+2,K=>pump(K,x,[I.shoe,.125,-.058,-.002,.2],{H:.082,sole:0x3d3a86}))}
 // ---------- skirts: white tiers on her right, the night on her left
 const RW=[[.55,0,-.03,.345,.285],[.68,0,-.026,.318,.262],[.80,0,-.02,.278,.232],[.92,0,-.014,.228,.19],[1.03,0,-.008,.172,.138],[Y-.05,0,0,.118,.09],[Y+.02,0,.002,.092,.072]],on=onS(RW),W1=skW(hy,.42,.9);
 // under the train the white is drawn in close, so the night always lies on top
 const lead=y=>lerp(.16,-.42,smooth(.45,Y,y)),tuck=(a,y)=>{let b=a;while(b<-PI*.5)b+=TAU;const l=lead(y);return smooth(l-.02,l+.22,b)*(1-smooth(PI-.02,PI+.2,b))};
 const wt=(a,y,o)=>{const p=on(a,y,o),k=1-.17*tuck(a,y);return[p[0]*k,p[1],p[2]*k]};
 const tier=(K,y0,y1,o,T,fo,ph,rp)=>{for(let c=0;c<rp;c++)surf(K,Math.round(144/rp),6,(u,v)=>{const a=((c+u)/rp-.5)*TAU;return wt(a,lerp(y0,y1,v)-.010*Math.sin(a*9+ph)*v,o+.032*v+.012*v*Math.sin(a*fo*4+ph))},p=>[p[0],.2,p[2]],{T,U:[0,1],occ:(u,v)=>.45+.55*smooth(.1,.5,v)})};
 const rows=[[.775,.685,-.004,'tier-b',5,2,4],[.875,.752,.0,'tier-b',6,1,4],[1.0,.85,.004,'tier-a',5,.5,3],[1.09,.955,.004,'tier-a',5,2.4,3],[Y-.03,1.05,.002,'tier-b',4,0,4]];
 s.p(W1,K=>{for(const[a,b,o,t,n,ph,rp]of rows)tier(K,a,b,o,I[t],n,ph,rp);
  frill(K,Array.from({length:97},(_,i)=>wt(i/96*TAU,.70,-.012)),t=>nz([Math.sin(t*TAU)*.24,-1,Math.cos(t*TAU)*.24]),t=>[Math.sin(t*TAU),0,Math.cos(t*TAU)],.08,{wv:22,amp:.012,T:I['frill-v'],occ:.5});surf(K,64,6,(u,v)=>{const a=(u-.5)*TAU;return wt(a,lerp(1.0,.66,v),-.03)},p=>[-p[0],-.1,-p[2]],{col:VI,wrap:1,occ:()=>.3})});
 // the train: from the slit in front, round her left side, to the back
 const HM=[[-1,.505],[-.78,.468],[-.52,.432],[-.34,.424],[-.13,.436],[.09,.45],[.35,.452],[.65,.436],[1,.405]],a0=-.06,a1=PI+.12,yT=Y-.022;
 const TR=[[.40,.075,-.085,.375,.305],[.60,.05,-.06,.315,.262],[.80,.024,-.032,.252,.215],[.98,.006,-.012,.185,.155],[Y-.05,0,0,.125,.098],[Y+.01,0,.003,.098,.078]],ot=onS(TR),tp=(u,v,o)=>{const h=pull(HM,-Math.cos((u)*PI)),e=smooth(0,.10,Math.min(u,1-u)),a=lerp(lead(lerp(yT,h,v))-.03,a1,u);return ot(a,lerp(yT,h,v),o+.013*Math.sin(a*8+1)*v*v+.006*Math.sin(a*19)*v*v-.02*(1-e)*v)};
 s.part('train',()=>s.p(W1,K=>{surf(K,84,26,(u,v)=>tp(u,v,.016),p=>[p[0],.12,p[2]+.03],{T:I.train});surf(K,60,12,(u,v)=>tp(u,v,.010),p=>[-p[0],-.1,-p[2]],{col:VI,occ:()=>.4});
  for(const[vv,o,h,t,wv]of[[.965,.004,.085,'frill',15],[.985,-.02,.125,'frill-v',13]])frill(K,Array.from({length:61},(_,i)=>tp(i/60,vv,o)),t0=>{const a=lerp(a0,a1,t0);return nz([Math.sin(a)*.30,-1,Math.cos(a)*.30])},t0=>{const a=lerp(a0,a1,t0);return[Math.sin(a),0,Math.cos(a)]},h,{wv,amp:.015,T:I[t],occ:.45,taper:1});
  // the edge turns over in front: a fall of white and violet
  for(const[w,dz,c]of[[.030,.010,I['frill-v']],[.046,.018,I.frill]])frill(K,Array.from({length:33},(_,i)=>tp(0,.1+i/32*.86,.004+dz*.4)),[-.92,-.35,.15],[.1,0,1],w*1.3,{wv:9,amp:.012,T:c,taper:1})}));
 s.p(W1,K=>{const wa=(a,yy,o=.03)=>ot(a,yy,o);for(const[a,b,y0,y1,dr]of[[-.5,.75,Y-.045,Y-.05,.10],[-.42,.7,Y-.05,Y-.055,.145],[.75,1.45,Y-.05,Y-.045,.075],[-1.35,-.5,Y-.04,Y-.045,.06]]){pearls(K,Array.from({length:9},(_,i)=>{const t=i/8;return wa(lerp(a,b,t),lerp(y0,y1,t)-dr*4*t*(1-t),.032)}),.0042,SI);}
  for(const[a,yy,o]of[[.72,Y-.05,.03],[-.5,Y-.045,.03]])star(K,wa(a,yy,o+.006),.018,[Math.sin(a),.1,Math.cos(a)],SI);
  const pd=(a,l,R,mo)=>{const f=k=>wa(a+.12*k,lerp(Y-.06,Y-.06-l,k),.036);pearls(K,[0,.33,.66,1].map(f),.0034,SI);const e=f(1);star(K,[e[0],e[1]-.02,e[2]+.004],R,[.35,0,1],SI);if(mo){pearls(K,[[e[0],e[1]-.04,e[2]],[e[0]+.004,e[1]-.085,e[2]+.008]],.0032,SI);moon(K,[e[0]+.005,e[1]-.115,e[2]+.012],.026,[.35,0,1],SI,{w:.6,ga:2.3,span:1.7});drop(K,[e[0]+.005,e[1]-.143,e[2]+.012],.04,.007,W)}else drop(K,[e[0],e[1]-.04,e[2]+.004],.03,.006,W)};pd(.34,.27,.024,1);pd(.12,.13,.017,0)});
 s.core('train',()=>s.p(W1,K=>{const c=onS(TR);for(let i=0;i<5;i++){const a=lerp(.35,2.9,i/4),e=[.62,.5,.74,.55,.68][i];K.tube(Array.from({length:10},(_,k)=>c(a,lerp(yT,e,k/9),.002)),.0065,6,SI,M.metal);bead(K,c(a,e,.002),.011,GL,M.glow)}K.tube(Array.from({length:25},(_,k)=>c(lerp(.2,3,k/24),.86,.004)),.006,6,SG,M.metal);G.INN.rag(K,[[yT,0,.0,.128,.1],[1.05,0,-.004,.172,.14],[.95,0,-.01,.205,.17]],NV,VI,{seed:8,amp:.6})}));
 // ---------- trunk: shirt, corset, laces at the back, all one picture
 const S=chest(Y),fr=onS(S);s.p(chW(Y),K=>{tube(K,[[Y+.355,0,-.008,.074,.052],[Y+.335,0,-.006,.104,.058],[Y+.3,0,.002,.125,.07],[Y+.26,0,.014,.1275,.083],[Y+.225,0,.025,.1265,.0945],[Y+.19,0,.028,.124,.0985],[Y+.15,0,.022,.118,.0945],[Y+.1,0,.012,.107,.083],[Y+.05,0,.006,.0955,.0735],[Y,0,.004,.0915,.0705],[Y-.04,0,.002,.103,.080],[Y-.075,0,.0,.126,.097]],52,30,I.torso,{cx:0,y:(a,v)=>-.028*smooth(.86,1,v)*Math.pow(Math.max(0,Math.cos(a)),6)+.02*smooth(.86,1,v)*Math.pow(Math.abs(Math.sin(a)),2)});
  neck(K,Y,SK);
  loft(K,[[Y+.345,0,-.006,.050,.050,2],[Y+.375,0,-.004,.046,.048,2],[Y+.392,0,-.003,.043,.045,2]],24,NV,M.cloth,{j:0});const nk=(yy,k)=>Array.from({length:33},(_,i)=>{const a=i/32*TAU;return[Math.sin(a)*k,yy,-.002+Math.cos(a)*(k+.002)]});
  for(const[yy,h,e]of[[Y+.388,.040,.42],[Y+.386,.030,.62]])frill(K,nk(yy,.042),t=>nz([Math.sin(t*TAU)*e,1,Math.cos(t*TAU)*e]),t=>[Math.sin(t*TAU),-.2,Math.cos(t*TAU)],h,{wv:10,amp:.0045,T:I.frill,nv:3});
  // the bow and its stone
  const kn=[0,Y+.352,.066];for(const q of[1,-1]){loop(K,kn,nz([q,.02,-.05]),[0,1,0],nz([q*.12,.1,1]),.092,.012,.036,.020,I.bow);loop(K,[kn[0],kn[1]-.006,kn[2]-.006],nz([q,-.28,-.05]),[0,1,0],nz([q*.12,.1,1]),.070,.010,.026,.014,I.bow);band(K,[[q*.008,Y+.342,.070],[q*.030,Y+.285,.107],[q*.052,Y+.225,.136]],t=>.013+.021*t,nz([q*.1,.2,1]),I.bow,{cut:q*.02,U:[0,1],V:[.3,.9]})}
  const zz=.088;for(const[R,c,m,o]of[[.0235,SI,M.metal,0],[.0175,0xa8d0f6,M.stone,.006]]){const b=K.single,n0=b.n;K.lathe(0,0,0,[[R,0],[R*.96,.006],[R*.6,.011],[.0005,.013]],20,c,m,{cap:false,j:0});for(let i=n0;i<b.n;i++){const p=[b.p[i*3],b.p[i*3+1],b.p[i*3+2]],n=[b.nr[i*4],b.nr[i*4+1],b.nr[i*4+2]];b.p[i*3]=p[0];b.p[i*3+1]=kn[1]+p[2]*1.12;b.p[i*3+2]=zz+o+p[1];b.nr[i*4]=n[0];b.nr[i*4+1]=n[2];b.nr[i*4+2]=n[1]}}
  pearls(K,[[0,Y+.325,.092],[0,Y+.29,.110],[0,Y+.262,.122]],.0034,SI);drop(K,[0,Y+.262,.123],.03,.006,W)});
 // ---------- capelet: two halves from the side view, joined by silver at the back
 const cw=(X,V)=>[B.ch,X>0?B.uL:B.uR,.62*smooth(.115,.215,Math.abs(X))*smooth(Y+.36,Y+.2,V)],CP=[[Y+.155,0,-.008,.262,.150],[Y+.20,0,-.006,.243,.142],[Y+.26,0,-.004,.216,.130],[Y+.31,0,-.003,.178,.108],[Y+.345,0,-.003,.104,.078],[Y+.368,0,-.004,.058,.055]],oc=onS(CP),HC=[[-1,.0],[-.55,.016],[-.1,.034],[.1,.036],[.35,.02],[.8,-.004],[1,-.006]];
 s.p(cw,K=>{for(const q of[1,-1]){const cp=(u,v,o)=>{const a=lerp(.50,PI,u),h=Y+.150+pull(HC,-Math.cos(u*PI))*.9;return oc(q*a,lerp(Y+.366,h,Math.pow(v,.8)),o+.006*Math.sin(a*9)*v)};
   surf(K,44,14,(u,v)=>cp(u,v,.004),p=>[p[0],.5,p[2]],{T:I.cape});surf(K,34,8,(u,v)=>cp(u,v,-.002),p=>[-p[0],-.5,-p[2]],{col:VI,occ:()=>.35});K.tube(Array.from({length:41},(_,i)=>cp(i/40,1,.004)),.0042,5,SI,M.cloth);K.tube(Array.from({length:15},(_,i)=>cp(0,i/14,.004)),.0036,5,SI,M.cloth);
   frill(K,Array.from({length:41},(_,i)=>cp(i/40,.955,-.004)),(t,p)=>nz([p[0]*1.4,-1,p[2]*.9]),(t,p)=>nz([p[0],.2,p[2]]),.045,{wv:9,amp:.007,T:I.frill,occ:.4});frill(K,Array.from({length:17},(_,i)=>cp(0,.12+i/16*.42,.004)),nz([-q*.9,.15,.4]),nz([0,.3,1]),.030,{wv:5,amp:.006,T:I.frill,taper:1})}
  // silver yoke
  const Y0=[[.115,Y+.352,-.060],[.075,Y+.300,-.108],[.0,Y+.268,-.130],[-.075,Y+.300,-.108],[-.115,Y+.352,-.060]];clump(K,spl(Y0,24),()=>.0105,.45,SI,SI,[0,.35,-1],{mat:M.metal});clump(K,[[0,Y+.292,-.122],[0,Y+.22,-.142],[0,Y+.14,-.160]],t=>.0165-.004*t,.4,SI,SI,[0,.25,-1],{mat:M.metal});port(K,0,Y+.262,-.130,.022,[0,.25,-1],{rim:SI,seat:SG,lamp:0x9cc8f4,d:.016});for(const v of[.2,.175,.15])bead(K,[0,Y+v,-.158+(v-.15)*.35],.0045,W)});
 // ---------- arms
 const sy=Y+d.sh-.18;for(const q of[1,-1]){const h=q>0?B.uL:B.uR,f=h+1,n=h+2,x=q*d.shw,ey=sy-d.ul,wy=ey-d.fl,gp='gau'+(q>0?'L':'R');
  s.p(h,K=>{loft(K,[[sy-.17,x,0,.040,.044,2],[sy-.155,x,0,.060,.066,2],[sy-.12,x,0,.064,.070,2],[sy-.07,x-q*.004,0,.052,.058,2],[sy-.02,x-q*.014,0,.034,.040,2],[sy-.0,x-q*.02,0,.012,.016,2]],30,W,M.cloth,{j:0});const cuff=Array.from({length:33},(_,i)=>{const a=i/32*TAU;return[x+Math.sin(a)*.060,sy-.148,Math.cos(a)*.066]});frill(K,cuff,t=>nz([-Math.sin(t*TAU)*.35,-1,-Math.cos(t*TAU)*.35]),t=>[Math.sin(t*TAU),0,Math.cos(t*TAU)],.036,{wv:9,amp:.004,T:I.frill,nv:3});
   bellows(K,x,0,ey+.03,sy-.165,.034,.037,6);loft(K,[[ey-.03,x,0,.024,.026,2],[ey+.035,x,0,.030,.033,2]],16,DK,M.metal,{j:0});K.tube(spl([[x+q*.03,ey+.09,.012],[x+q*.042,ey+.04,.016],[x+q*.03,ey-.01,.014]],8),.0035,5,0x5a5890,M.cloth)});
  s.core(gp,()=>s.p(f,K=>G.INN.limb(K,[x,ey-.006,0],[x,wy+.03,0],.027,GL,12+q)));
  if(q<0)s.part(gp,()=>s.p(f,K=>{tube(K,[[wy+.238,x,0,.041,.045],[wy+.215,x+q*.002,-.001,.0455,.051],[wy+.17,x+q*.002,-.002,.0445,.050],[wy+.11,x,-.001,.0365,.042],[wy+.05,x,0,.0285,.033]],40,16,I.gaunt,{mat:M.bone,cx:x,rot:-PI/2,y:(a,v)=>(1-v)*(1-v)*.030*Math.cos(a*2)});loft(K,[[wy+.018,x,0,.033,.037,2.2],[wy+.022,x,0,.0375,.0415,2.2],[wy+.052,x,0,.0355,.0395,2.2],[wy+.056,x,0,.031,.035,2.2]],22,W,M.bone,{cap:2,j:0})}));
  else s.part(gp,()=>s.p(f,K=>{ // the fiddle: a body as deep as her arm, its face outwards
    const VT=[[0,.010],[.03,.017],[.05,.030],[.10,.042],[.18,.045],[.29,.046],[.335,.047],[.36,.038],[.42,.034],[.50,.034],[.55,.038],[.575,.050],[.62,.052],[.70,.050],[.78,.041],[.85,.030],[.91,.021],[1,.017]],yt=wy+.262,yb=wy+.030,x1=x+.050,hwz=v=>pull(VT,v);
    const b=K.single,n0=b.n;paint(K,I.violin,p=>[.5-(p[2])/(.1025),(yt-p[1])/(yt-yb)*.955+.005],()=>surf(K,16,54,(u,v)=>{const e=u*2-1;return[x1+.012*(1-Math.pow(Math.abs(e),3)),lerp(yt,yb,v),e*hwz(v)]},[1,0,0],{mat:M.bone}));
    for(const e of[1,-1]){surf(K,3,54,(u,v)=>[lerp(x1,x1-.040,u),lerp(yt,yb,v),e*hwz(v)*1.0],[0,0,e],{col:mix(NV,0x1c1a40,.35),mat:M.bone});K.tube(Array.from({length:55},(_,i)=>[x1+.001,lerp(yt,yb,i/54),e*hwz(i/54)]),.0045,6,SI,M.metal);K.tube(Array.from({length:55},(_,i)=>[x1-.040,lerp(yt,yb,i/54),e*hwz(i/54)]),.0045,6,SG,M.metal)}
    surf(K,8,40,(u,v)=>[x1-.040,lerp(yt,yb,v),(u*2-1)*hwz(v)],[-1,0,0],{col:mix(NV,0x1c1a40,.2),mat:M.bone});for(let i=0;i<4;i++)K.tube([[x1+.018,yt-.045,(i-1.5)*.0072],[x1+.024,yt-.13,(i-1.5)*.0072],[x1+.017,yb+.055,(i-1.5)*.0072]],.0011,4,0xe8f4ff,M.glow);
    loft(K,[[wy+.018,x+.01,0,.036,.036,2.2],[wy+.024,x+.01,0,.041,.041,2.2],[wy+.042,x+.012,0,.041,.041,2.2],[wy+.048,x+.012,0,.036,.036,2.2]],22,SI,M.metal,{cap:2,j:0});const an=.72,ca=Math.cos(an),sa=Math.sin(an);for(let i=n0;i<b.n;i++){const X=b.p[i*3]-x,Z=b.p[i*3+2];b.p[i*3]=x+X*ca-Z*sa;b.p[i*3+2]=X*sa+Z*ca;const A=b.nr[i*4],C=b.nr[i*4+2];b.nr[i*4]=A*ca-C*sa;b.nr[i*4+2]=A*sa+C*ca}}));
  s.p(n,K=>hand(K,x,q,wy,MD,W,MD))}
 // ---------- head
 const hf=I['hair-fringe'],la=I['hair-long-a'],fc=face(s,'shuo',y,r,SK);
 s.p(B.hd,K=>{wide(K,1,()=>{fc(K);cap(K,y,r,I['hair-cap']);parting(K,y,r,hf)});slips(K,y,r,la,{len:.80,out:.016,o:[[0,.0115,0],[.018,.0075,.09]]});
  // moon, bow and strings of pearls over her left ear
  const e=[.121*r,y+.172*r,.052*r],F=nz([.82,.05,.57]),si=nz([-F[2],0,F[0]]);moon(K,[e[0]+F[0]*.012,e[1]+.012,e[2]+F[2]*.012],.036*r,F,SI,{w:.62,ga:.75,span:1.7});
  const k=[.128*r,y+.142*r,.012*r];for(const g of[1,-1]){loop(K,k,nz([si[0]*g*.9+.25,.16,si[2]*g]),[0,1,0],F,.074,.010,.034,.018,I.bow);band(K,[k,[k[0]+si[0]*g*.012+.018,k[1]-.075,k[2]+si[2]*g*.016],[k[0]+si[0]*g*.03+.028,k[1]-.155+g*.02,k[2]+si[2]*g*.034]],t=>.009+.015*t,F,I.bow,{cut:g*.018,V:[.25,.95]})}bead(K,[k[0]+.006,k[1],k[2]+.004],.012,NV,M.cloth,10);
  for(const[dz,l]of[[.028,.105],[.050,.125]]){const a=[e[0]+.006,e[1]-.03,dz*r];pearls(K,[a,[a[0]+.005,a[1]-l*.5,a[2]],[a[0]+.003,a[1]-l,a[2]]],.0034,SI);star(K,[a[0]+.004,a[1]-l-.006,a[2]],.015,[.9,0,.4],W);drop(K,[a[0]+.003,a[1]-l-.018,a[2]],.024,.005,W)}});
 cloud(s,I,{y,r,n:19,len:[1.02,.30,.13],reach:.31,wave:.040,chain:.98,curl:.8,seed:[43,72],w0:.074,w1:.056,tip:1.7,th:.17});
 // ---------- the clock: a thin ring on two struts, lamps for the hours, open below on her left
 s.part('halo',()=>s.p(B.ch,K=>{const C=[0,Y+.40,-.150],R=.315,g0=-.42,g1=TAU-1.28,P=(a,k=R)=>[C[0]-Math.sin(a)*k*-1,C[1]+Math.cos(a)*k,C[2]];/* a runs clockwise seen from the front of her, 0 on top */
   const A=t=>lerp(-PI*1.18,PI*.66,t);K.tube(Array.from({length:73},(_,i)=>P(A(i/72))),.0082,8,SI,M.metal,{cap:1});K.tube(Array.from({length:41},(_,i)=>{const t=i/40*.52;return P(A(t),R-.034*Math.sin(PI*Math.min(1,t/.52))-.006)}),.0062,7,SG,M.metal);
   for(let i=0;i<7;i++){const a=A(.05+i*.065),k=.034*Math.sin(PI*(.05+i*.065)/.52);K.tube([P(a,R),P(a+.035,R-k-.004)],.004,5,SG,M.metal);if(i%2)bead(K,P(a+.01,R-k*.6),.010,SG)}
   for(let i=0;i<19;i++){const a=A(.02+i/18*.94),lit=i%3===1,o=k=>P(a,R+k);K.tube([o(.004),o(.018)],.0035,6,SG,M.metal);K.tube([o(.018),o(.022),o(.046),o(.05)],.0068,8,lit?0xbfe0ff:0xd8cec6,lit?M.glow:M.bone,{cap:1})}
   const e=P(A(1));clump(K,[e,[e[0]-.006,e[1]-.03,e[2]],[e[0]-.03,e[1]-.075,e[2]]],t=>.009*(1-t)+.0004,.8,SI,SI,[0,0,1],{mat:M.metal});
   // what carries it
   for(const q of[1,-1])K.tube(spl([[q*.028,Y+.225,-.135],[q*.05,Y+.20,-.165],[q*.12,Y+.14,-.160],[q>0?.185:.195,Y+.14,-.150]],14),.0085,7,SI,M.metal);}));
 s.core('halo',()=>s.p(B.ch,K=>{for(const q of[1,-1])K.tube(spl([[q*.028,Y+.225,-.135],[q*.05,Y+.20,-.165],[q*.085,Y+.165,-.160]],8),.0085,7,SI,M.metal);G.INN.stump(K,[0,Y+.235,-.17],[0,.2,-1],.03,GL,{seed:9,wires:6})}))};
G.CAST.shuo={n:'朔',...arm('shuo'),capes:[],dim:{...GROWN,hip:1.02,shw:.150,ul:.29,fl:.265,tl:.445,sl:.425,ank:.12,hw:.078},scale:1.06,mk:shuo,lampC:[.9,1.6,3],shardC:[0x4a46a0,0xcdc5cf,0xf1ebf1]};
FACE.shuo={...FACE.li,id:'shuo'};

// ---------- scales: a leaf of plate with a gilt lip, and whole sleeves of them
const leaf=(K,p,d,o,len,w,{c=0xf4f0f8,trim=0xe2c078,cv=.16,r=.0026,lift=.10,mat=M.bone,nv=5}={})=>{d=nz(d);const s=nz(X3(o,d));o=nz(X3(d,s));const W=v=>w*(v<.45?lerp(.72,1,Math.sin(v/.45*PI/2)):Math.pow(Math.max(0,1-Math.pow((v-.45)/.55,1.7)),.75)),f=(u,v)=>{const x=u*2-1,h=cv*w*(1-x*x)+lift*len*v*v;return[0,1,2].map(i=>p[i]+d[i]*len*v+s[i]*x*W(v)+o[i]*h)};
 surf(K,4,nv,f,o,{col:c,mat,occ:(u,v)=>.45+.55*smooth(0,.4,v)});if(trim)K.tube(Array.from({length:11},(_,i)=>{const t=i/10*2-1,v=.36+.64*(1-Math.pow(Math.abs(t),2.2));return f(t<0?0:t>0?1:.5,v).map((q,k)=>i===5?f(.5,1)[k]:q)}),r,4,trim,M.metal)};
// rings of leaves down a limb: P = [y,x,z,rx,rz], from the shoulder down; ga = angles covered
const mail=(K,P,n,m,{len,w,a0=-PI,a1=PI,c,trim,x0=0,...o})=>{const S=spl(P,40);for(let j=n-1;j>=0;j--){const q=S[Math.round(j/(n-1)*36)];for(let i=0;i<m;i++){const a=lerp(a0,a1,(i+(j%2?.5:0)+.25)/m),dx=Math.sin(a),dz=Math.cos(a);leaf(K,[q[1]+dx*q[3],q[0],q[2]+dz*q[4]],[dx*.16,-1,dz*.16],[dx,.1,dz],len*(o.lk?o.lk(j/(n-1)):1),w*(o.wk?o.wk(j/(n-1)):1),{c,trim,...o})}}};
Object.assign(G.GK,{leaf,mail});

// ====================================================================== 珑: white dragon court dress, one arm in scales, horns laid back, a mailed tail
const long=s=>{const d=s.d,hy=d.hip,Y=chY(s),y=headY(s),r=.95,I=G.wearIds('long');const W=0xf4f0f8,WS=0xcfc4e6,LV=0x9b8cc4,GO=0xe2c078,SI=0xcfcad8,SK=0xfff0ec,AQ=0x9fe4ff,DM=0x5b5670;
 const YP=p=>(1465-p)*.00136;/* a line of the sheet -> height here */
 thigh(s,WS,W,M.skin,.55);hips(s,0xd8cdec,Y);
 for(const q of[1,-1]){const h=q>0?B.tL:B.tR,x=q*d.hw,A=d.ank,ky=hy-.03-d.tl;
  if(q<0)s.p(h,K=>{loft(K,[[ky+.05,x,.002,.046,.050,2],[ky+.12,x,.003,.053,.058,2],[ky+.24,x,.003,.062,.068,2],[ky+.25,x,.003,.064,.071,2]],22,W,M.bone,{j:0});port(K,x+q*.012,ky+.004,.040,.034,[q*.3,0,1],{rim:SI,seat:0x8a869c,lamp:0xb4b0c4,d:.022})});
  s.p(h+1,K=>{tube(K,[[ky-.004,x,-.004,.046,.049],[ky-.05,x,-.008,.053,.060],[ky-.12,x,-.014,.054,.066],[ky-.2,x,-.012,.045,.054],[A+.10,x,-.008,.036,.043],[A+.0,x,-.006,.038,.046]],36,18,I.shin,{mat:M.bone,cx:x,mir:q>0,y:(a,v)=>(1-v)*(1-v)*.020*Math.cos(a)})});
  s.p(h+2,K=>{pump(K,x,0,{H:.035,sole:0x8d7fb4,plat:.016,col:W,w:1.05});leaf(K,[x,.085,.020],[0,-.35,1],[0,1,.35],.085,.032,{c:W,trim:GO})})}
 // ---------- the robe to the floor: a front fall, two trailing sides, open over her right leg
 const RW=[[.018,0,-.10,.43,.40],[.16,0,-.085,.385,.352],[.40,0,-.055,.315,.285],[.62,0,-.035,.262,.232],[.85,0,-.018,.205,.180],[1.02,0,-.008,.160,.132],[Y-.05,0,0,.118,.092],[Y+.02,0,.002,.094,.073]],on=onS(RW),W1=(X,V)=>{const f=skW(hy,.25,.95)(X,V);return f};
 const S0=-.30,wv=(a,v)=>.017*Math.sin(a*9)*v*v+.010*Math.sin(a*21+1)*v*v*v;
 s.part('skirt',()=>s.p(W1,K=>{
  for(const q of[1,-1]){const a0=q>0?.72:.62,f=(u,v,o)=>{const a=lerp(a0,PI+.02,u);return on(q*a,lerp(.90,.062,v),o+wv(a,v))};surf(K,64,26,(u,v)=>f(u,v,.012),p=>[p[0],.15,p[2]+.06],{T:I.robe,U:[.30,1]});surf(K,40,10,(u,v)=>f(u,v,.004),p=>[-p[0],-.1,-p[2]],{col:LV,occ:()=>.4});
   surf(K,48,8,(u,v)=>on(q*lerp(a0,PI+.02,u),lerp(Y-.02,.89,v),.012),p=>[p[0],.15,p[2]],{T:I.robe,V:[.10,.16]});
   K.tube(Array.from({length:49},(_,i)=>f(i/48,1,.014)),.0055,5,GO,M.metal);K.tube(Array.from({length:25},(_,i)=>f(0,i/24,.013)),.0045,5,GO,M.metal);
   frill(K,Array.from({length:49},(_,i)=>f(i/48,.955,-.012)),(t)=>{const a=q*lerp(a0,PI,t);return nz([Math.sin(a)*.5,-1,Math.cos(a)*.5])},t=>{const a=q*lerp(a0,PI,t);return[Math.sin(a),0,Math.cos(a)]},.055,{wv:12,amp:.014,T:I.frill,occ:.45})}
  // the fall in front, over both
  const p0=S0,p1=.98,g=(u,v,o)=>{const a=lerp(p0,p1,u);return on(a,lerp(Y-.045,.066+.03*Math.pow(Math.abs(u-.36)*1.5,2),v),o+.010*Math.sin(a*11)*v*v)};surf(K,48,34,(u,v)=>g(u,v,.026),p=>[p[0]*.6,.12,1],{T:I.panel});surf(K,30,12,(u,v)=>g(u,v,.018),[0,-.1,-1],{col:LV,occ:()=>.4});K.tube(Array.from({length:35},(_,i)=>g(0,i/34,.027)),.005,5,GO,M.metal);K.tube(Array.from({length:49},(_,i)=>g(i/48,1,.027)),.0055,5,GO,M.metal);
  // the same fall at the back
  const bk=(u,v,o)=>on(PI+lerp(-.42,.42,u),lerp(.86,.066,v),o+.008*Math.sin(u*14)*v);surf(K,26,24,(u,v)=>bk(u,v,.034),p=>[p[0]*.3,.1,-1],{T:I.panel,U:[.06,.52],V:[.28,1]});for(const u of[0,1])K.tube(Array.from({length:25},(_,i)=>bk(u,i/24,.035)),.005,5,GO,M.metal)}));
 s.core('skirt',()=>s.p(W1,K=>{const c=onS(RW);for(let i=0;i<7;i++){const a=lerp(.5,TAU-.9,i/6),e=[.5,.34,.62,.42,.55,.38,.6][i];K.tube(Array.from({length:10},(_,k)=>c(a,lerp(Y-.05,e,k/9),-.004)),.0065,6,SI,M.metal);bead(K,c(a,e,-.004),.011,AQ,M.glow)}for(const yy of[.95,.72])K.tube(Array.from({length:33},(_,k)=>c(k/32*TAU,yy,-.004)),.006,6,DM,M.metal);G.INN.rag(K,[[Y-.02,0,.0,.128,.1],[1.05,0,-.004,.172,.14],[.90,0,-.01,.205,.18],[.74,0,-.016,.235,.205]],0xe4dcf2,LV,{seed:5,amp:.8})}));
 // ---------- hip plates in three steps, each side
 s.p(skW(hy,.42,.3),K=>{for(const q of[1,-1])for(const[a0,a1,yt,yb,o,sl]of[[.62,2.5,Y-.02,Y-.30,.030,.10],[.42,2.35,Y+.005,Y-.19,.042,.07],[.30,2.2,Y+.03,Y-.085,.052,.045]]){const f=(u,v)=>{const a=lerp(a0,a1,u),k=Math.sin(PI*clamp(u*.9+.02));return on(q*a,lerp(yt,yb+sl*(1-k)*1.2,v),o*(.35+.75*v))};surf(K,22,7,f,p=>[p[0],.4,p[2]],{T:I.plate,U:[.15,.95],V:[.0,.93],mat:M.bone});K.tube(Array.from({length:23},(_,i)=>f(i/22,1)),.0058,5,GO,M.metal);K.tube(Array.from({length:7},(_,i)=>f(0,i/6)),.0045,5,GO,M.metal);surf(K,14,3,(u,v)=>{const p=f(u,v);return[p[0]*.97,p[1],p[2]*.97]},p=>[-p[0],-.4,-p[2]],{col:LV,occ:()=>.35})}});
 // pearls, lozenges and tassels
 const loz=(K,p,o,k=1)=>{for(const[R,c,m,e]of[[.0155*k,GO,M.metal,0],[.0105*k,AQ,M.stone,.004]]){const O=nz(o),s1=nz(X3([0,1,0],O));surf(K,1,1,(u,v)=>{const P=[[0,1.5],[-1,0],[1,0],[0,-1.5]][v*2+u];return[0,1,2].map(i=>p[i]+O[i]*e+s1[i]*P[0]*R+(i===1)*P[1]*R)},O,{col:c,mat:m})}};
 const tassel=(K,p,l,o)=>{bead(K,[p[0],p[1]-.006,p[2]],.007,GO);K.lathe(p[0],p[1]-l,p[2],[[.0155,0],[.0150,l*.3],[.0105,l*.8],[.0068,l*.96]],10,0xf6f2f6,M.cloth,{cap:2,j:0});ringS(K,p[0],p[2],p[1]-l*.12,.006,.0095,.0095,GO,M.metal,8)};
 s.p(skW(hy,.42,.45),K=>{const wa=(a,yy,o=.05)=>on(a,yy,o);for(const[a,yt,n,l]of[[.72,Y-.22,1,.12],[-.66,Y-.22,1,.12],[1.15,Y-.30,2,.13],[-1.15,Y-.36,2,.13]]){let p=wa(a,yt,.062),O=[Math.sin(a),0,Math.cos(a)];for(let i=0;i<n;i++){loz(K,p,O);p=[p[0],p[1]-.045,p[2]]}tassel(K,[p[0],p[1]+.012,p[2]],l,O)}
  for(const[a,b,ya,yb,dr]of[[.72,1.15,Y-.20,Y-.28,.05],[-1.15,-.66,Y-.34,Y-.20,.05],[1.15,2.1,Y-.28,Y-.2,.08],[-2.1,-1.15,Y-.2,Y-.34,.08]])pearls(K,Array.from({length:9},(_,i)=>{const t=i/8;return wa(lerp(a,b,t),lerp(ya,yb,t)-dr*4*t*(1-t),.060)}),.0040,SI)});
 // ---------- trunk
 const S=chest(Y),fr=onS(S);s.p(chW(Y),K=>{tube(K,[[Y+.355,0,-.008,.074,.052],[Y+.335,0,-.006,.104,.058],[Y+.3,0,.002,.125,.07],[Y+.26,0,.014,.1275,.083],[Y+.225,0,.025,.1265,.0945],[Y+.19,0,.028,.124,.0985],[Y+.15,0,.022,.118,.0945],[Y+.1,0,.012,.107,.083],[Y+.05,0,.006,.0955,.0735],[Y,0,.004,.0915,.0705],[Y-.04,0,.002,.103,.080],[Y-.075,0,.0,.126,.097]],52,30,I.torso,{cx:0,y:(a,v)=>-.030*smooth(.86,1,v)*Math.pow(Math.max(0,Math.cos(a)),6)});
  neck(K,Y,SK);
  // the high collar, open at the throat
  const co=(u,v,o)=>{const a=lerp(.10,TAU-.10,u),k=lerp(.047,.052,v)+o;return[Math.sin(a)*k,Y+.340+v*(.072-.012*Math.pow(Math.max(0,Math.cos(a)),2)),-.003+Math.cos(a)*(k+.002)+.010*(1-v)*Math.max(0,Math.cos(a))]};surf(K,40,5,(u,v)=>co(u,v,0),p=>[p[0],.1,p[2]],{col:0xe9e2f3});surf(K,30,3,(u,v)=>co(u,v,-.003),p=>[-p[0],-.1,-p[2]],{col:LV});K.tube(Array.from({length:41},(_,i)=>co(i/40,1,0)),.0042,5,GO,M.metal);for(const u of[0,1])K.tube(Array.from({length:7},(_,i)=>co(u,i/6,0)),.0042,5,GO,M.metal);
  const g0=[0,Y+.335,.064];for(const q of[1,-1])K.tube(spl([[q*.004,Y+.338,.062],[q*.05,Y+.318,.074],[q*.095,Y+.272,.082],[q*.122,Y+.235,.072]],14),.0042,5,GO,M.metal);loz(K,[0,Y+.330,.074],[0,.2,1],1.1);loz(K,[0,Y+.290,.098],[0,.2,1],1.0)});
 // ---------- cape on her left shoulder, falling to the knee
 const cw=(X,V)=>[B.ch,B.uL,.60*smooth(.105,.215,Math.abs(X))*smooth(Y+.22,Y+.34,V)+.18*smooth(Y+.36,Y+.1,V)];
 s.p(cw,K=>{const CP=[[Y+.02,.035,-.03,.265,.185],[Y+.12,.03,-.022,.248,.170],[Y+.22,.022,-.014,.222,.150],[Y+.29,.014,-.008,.190,.120],[Y+.335,.008,-.006,.140,.086],[Y+.362,0,-.004,.075,.060]],oc=onS(CP),HM=[[-1,.10],[-.6,.07],[-.2,.035],[.3,.0],[.7,-.03],[1,-.06]];
  const f=(u,v,o)=>{const a=lerp(.55,2.95,u);return oc(a,lerp(Y+.360,Y+.05+pull(HM,-Math.cos(u*PI)),Math.pow(v,.82)),o+.012*Math.sin(a*8+1)*v)};
  // a long fall behind the arm, under the short one
  const FL=[[.52,.09,-.13,.33,.22],[.80,.075,-.10,.30,.20],[1.0,.055,-.07,.275,.185],[Y+.06,.035,-.035,.258,.180],[Y+.2,.02,-.02,.215,.15],[Y+.33,.008,-.006,.13,.085]],of=onS(FL),h=(u,v,o)=>{const a=lerp(1.35,2.75,u);return of(a,lerp(Y+.30,.56+.10*Math.sin(u*PI*1.0+2.2),v),o+.020*Math.sin(u*17)*v)};
  surf(K,40,26,(u,v)=>h(u,v,0),p=>[p[0],.1,p[2]-.02],{T:I.fall});surf(K,26,10,(u,v)=>h(u,v,-.006),p=>[-p[0],-.1,-p[2]],{col:LV,occ:()=>.4});K.tube(Array.from({length:41},(_,i)=>h(i/40,1,0)),.005,5,GO,M.metal);for(const u of[0,1])K.tube(Array.from({length:27},(_,i)=>h(u,i/26,0)),.0045,5,GO,M.metal);
  surf(K,44,18,(u,v)=>f(u,v,.006),p=>[p[0],.5,p[2]],{T:I.cape});surf(K,30,8,(u,v)=>f(u,v,-.002),p=>[-p[0],-.5,-p[2]],{col:LV,occ:()=>.4});K.tube(Array.from({length:45},(_,i)=>f(i/44,1,.006)),.0055,5,GO,M.metal);for(const u of[0,1])K.tube(Array.from({length:17},(_,i)=>f(u,i/16,.006)),.0045,5,GO,M.metal);
  // flower brooch
  const p=[.112,Y+.300,.088],O=nz([.35,.35,1]),e1=nz(X3([0,1,0],O)),e2=X3(O,e1);for(let i=0;i<8;i++){const a=i/8*TAU,D=[0,1,2].map(k=>e1[k]*Math.cos(a)+e2[k]*Math.sin(a));leaf(K,p.map((v,k)=>v+D[k]*.010),D,O,.022,.0085,{c:GO,trim:0,mat:M.metal,nv:3})}port(K,p[0]+O[0]*.004,p[1]+O[1]*.004,p[2]+O[2]*.004,.0155,O,{rim:GO,seat:0x3f8fc8,lamp:AQ,d:.012});pearls(K,[[p[0]+.004,p[1]-.022,p[2]+.006],[p[0]+.006,p[1]-.045,p[2]+.012]],.004,GO);tassel(K,[p[0]+.006,p[1]-.045,p[2]+.012],.085)});
 // ---------- arms: a plain one, and one in scales
 const sy=Y+d.sh-.18;for(const q of[1,-1]){const h=q>0?B.uL:B.uR,f=h+1,n=h+2,x=q*d.shw,ey=sy-d.ul,wy=ey-d.fl,o=[1,0,0].map(v=>v*q);
  s.p(h,K=>{loft(K,[[ey-.03,x,0,.024,.026,2],[ey+.04,x,0,.031,.034,2],[ey+.12,x,0,.036,.041,2],[sy-.03,x,0,.045,.050,2],[sy+.02,x,0,.034,.040,2],[sy+.035,x,0,.012,.016,2]],20,q>0?W:0x8f89a2,M.bone,{j:0});if(q>0)bellows(K,x,0,ey-.01,ey+.05,.030,.034,3)});
  if(q>0)s.p(f,K=>{tube(K,[[wy+.225,x,0,.036,.040],[wy+.19,x,-.001,.041,.046],[wy+.12,x,-.001,.036,.041],[wy+.055,x,0,.0285,.033],[wy+.045,x,0,.034,.038],[wy+.012,x,0,.033,.037]],36,16,I.gaunt,{mat:M.bone,cx:x,rot:-PI/2})});
  else{s.core('gauR',()=>{s.p(h,K=>G.INN.stump(K,[x-.02,sy-.05,0],[-1,-.2,0],.026,AQ,{seed:6,wires:5}));s.p(f,K=>G.INN.limb(K,[x,ey-.006,0],[x,wy+.03,0],.027,AQ,17))});
   s.part('gauR',()=>{s.p(h,K=>{mail(K,[[ey+.075,x,0,.036,.040],[sy-.08,x,0,.048,.052],[sy-.03,x-.006,0,.052,.056],[sy+.030,x-.004,0,.040,.044]].reverse(),5,4,{len:.088,w:.038,a0:-PI*1.05,a1:PI*.95,c:W,trim:GO});for(const[dx,yy,z,l,w]of[[-.030,.046,.0,.120,.062],[-.012,.052,.036,.105,.050],[-.012,.052,-.036,.105,.050]])leaf(K,[x+.018+dx*.4,sy+yy,z],[-1,-1.15,z*6],[-1,1.0,z*8],l,w,{c:W,trim:GO,cv:.30,lift:.05});port(K,x-.02,sy-.035,.058,.016,[-.35,.1,1],{rim:W,seat:SI,lamp:AQ,d:.014})});
    s.p(f,K=>{loft(K,[[wy+.012,x,0,.031,.035,2.2],[wy+.05,x,0,.029,.034,2],[wy+.12,x,0,.034,.039,2],[wy+.19,x,0,.038,.043,2],[wy+.215,x,0,.032,.037,2]],20,WS,M.bone,{j:0});mail(K,[[wy+.225,x,0,.034,.039],[wy+.18,x,0,.040,.045],[wy+.10,x,0,.035,.040],[wy+.045,x,0,.030,.035]],5,4,{len:.074,w:.034,a0:-PI*1.05,a1:PI*.95,c:W,trim:GO});ringS(K,x,0,wy+.024,.020,.035,.039,W,M.bone);ringS(K,x,0,wy+.012,.006,.036,.040,GO,M.metal);leaf(K,[x-.035,wy+.20,0],[-.25,1,-.1],[-1,.1,0],.075,.030,{c:W,trim:GO,cv:.4})})})}
  s.p(n,K=>hand(K,x,q,wy,W,W,SI))}
 // ---------- head
 const hf=I['hair-fringe'],la=I['hair-long-a'],fc=face(s,'long',y,r,SK);
 s.p(B.hd,K=>{wide(K,1,()=>{fc(K);cap(K,y,r,I['hair-cap']);parting(K,y,r,hf,{wisp:1})});slips(K,y,r,la,{len:1.02,out:.012,o:[[0,.0125,0],[.018,.0085,.10]]});
  // one curl standing on the crown
  tress(K,spl([[0,y+.205*r,.01],[-.012,y+.245*r,.012],[-.008,y+.292*r,.016],[.022,y+.312*r,.022],[.050,y+.292*r,.030]],20),t=>.0085*Math.pow(1-t,.7)+.0004,[0,0,1],{T:hf,U:[.1,.4],V:[.5,1],th:.5});
  for(const q of[1,-1]){ // ears
   clump(K,[[q*.098*r,y+.052*r,.006],[q*.125*r,y+.066*r,-.006],[q*.165*r,y+.092*r,-.024]],t=>.024*Math.pow(1-t,.8)*(.75+t)+.0004,.45,SK,0xf6cfc8,[q*.3,0,1],{mat:M.skin});clump(K,[[q*.108*r,y+.056*r,.013],[q*.142*r,y+.077*r,.000]],t=>.011*(1-t)+.0004,.3,0xeeb0aa,0xeeb0aa,[q*.3,0,1],{mat:M.skin})}
  // scale ornament over her left ear
  const O=nz([.86,.25,.45]);for(let i=0;i<9;i++){const row=i/3|0,c=i%3;leaf(K,[(.100+.010*row)*r,y+(.158-.026*c-.010*row)*r,(.075-.034*row+.004*c)*r],[.15+.2*c*.3,-.10-.42*c,-1],O,.066,.0165,{c:W,trim:GO,r:.0018,cv:.3,lift:.16})}const e=[.128*r,y+.075*r,-.005];pearls(K,[e,[e[0]+.004,e[1]-.045,e[2]]],.0036,GO);drop(K,[e[0]+.004,e[1]-.045,e[2]],.034,.0085,W);pearls(K,[[e[0],e[1],e[2]+.022],[e[0]+.003,e[1]-.022,e[2]+.018],[e[0]+.004,e[1]-.040,e[2]+.004]],.0022,GO)});
 // horns: out, up and back over the hair
 s.part('horn',()=>s.p(B.hd,K=>{for(const q of[1,-1]){const P=spl([[q*.066*r,y+.170*r,.010],[q*.105*r,y+.215*r,-.012],[q*.158*r,y+.225*r,-.052],[q*.205*r,y+.188*r,-.098],[q*.228*r,y+.135*r,-.128],[q*.262*r,y+.112*r,-.150]],30),R=t=>.030*Math.pow(1-t,.62)*(1-.12*t)+.0006;clump(K,P,R,.95,W,0xd9cfe8,[0,0,1],{mat:M.bone});
   for(let i=1;i<7;i++){const k=i*2+1,p=P[k],p2=P[k+2],dd=nz(sub(p2,p));for(const w of[-.8,0,.8]){const up=nz([q*.25+w*.1,1,.35+w]);leaf(K,p.map((v,j)=>v+up[j]*R(k/30)*.72),dd,up,.036,.0135,{c:W,trim:0,cv:.25,lift:.12,nv:3})}}
   for(const t of[.60,.74,.80]){const k=Math.round(t*29),p=P[k],dd=nz(sub(P[k+1],P[k-1])),a=nz(X3(dd,[0,0,1])),b=X3(dd,a),RR=R(t)*1.12;K.tube(Array.from({length:15},(_,i)=>{const w=i/14*TAU;return[0,1,2].map(j=>p[j]+(a[j]*Math.cos(w)+b[j]*Math.sin(w))*RR)}),.0046,6,GO,M.metal)}}}));
 s.core('horn',()=>s.p(B.hd,K=>{for(const q of[1,-1])G.INN.stump(K,[q*.075*r,y+.180*r,.004],[q*.6,.9,-.2],.022,AQ,{seed:q>0?3:8,wires:3})}));
 cloud(s,I,{y,r,n:20,len:[1.34,.34,.10],reach:.22,wave:.016,chain:1.24,curl:0,seed:[21,58],w0:.066,w1:.046,tip:1.8,th:.16,k:.09});
 // ---------- tail
 const yt=.92,zt=-.17,c=s.chain({b:B.hip,at:[0,yt,zt],n:8,len:1.15,k:.16,g:.25,follow:.5,drag:.9,bend:.86,sway:.03,lim:-.17,fl:.10,rest:[[.12,-.55,-.9],[.25,-.60,-.8],[.42,-.55,-.65],[.62,-.45,-.45],[.8,-.28,-.2],[.9,-.12,.05],[.9,-.05,.25],[.85,-.1,.4]]}),X=(u,R)=>[yt-u,0,zt,R,R*.92];
 s.part('tail',()=>s.hang(c,K=>{const PR=[X(.0,.052),X(.2,.054),X(.45,.047),X(.7,.036),X(.9,.026),X(1.0,.022)];loft(K,PR,16,0x86c8ea,M.bone,{j:0});mail(K,PR,16,5,{len:.105,w:.044,c:W,trim:GO,r:.0024,lk:t=>1-.42*t,wk:t=>1.05-.55*t,cv:.22,lift:.07});
  for(const[a,l,w,q]of[[0,.30,.040,.0],[.9,.21,.030,.5],[-.9,.21,.030,-.5],[PI*.8,.15,.024,.3],[-PI*.8,.15,.024,-.3]]){const dx=Math.sin(a),dz=Math.cos(a);leaf(K,[dx*.012,yt-.98,zt+dz*.012],[dx*.55+q*.1,-1,dz*.30],[dx*.4,.2,dz],l,w,{c:W,trim:GO,cv:.35,lift:.12,nv:7});leaf(K,[dx*.016,yt-1.03,zt+dz*.016],[dx*.55+q*.1,-1,dz*.30],[dx*.4,.2,dz],l*.62,w*.42,{c:AQ,trim:0,cv:.9,lift:.16,mat:M.stone})}}));
 s.core('tail',()=>s.hang(c,K=>{ringS(K,0,zt,yt,.03,.054,.050,GO,M.metal);G.INN.limb(K,[0,yt-.01,zt],[0,yt-.30,zt],.036,AQ,9);G.INN.stump(K,[0,yt-.29,zt],[0,-1,0],.034,AQ,{seed:4,wires:6,h:.9})}))};
G.CAST.long={n:'珑',...arm('long'),capes:[],dim:{...GROWN,hip:1.03,shw:.152,ul:.29,fl:.265,tl:.465,sl:.455,ank:.08,hw:.078},scale:1.12,mk:long,lampC:[.8,2,3],shardC:[0xf4f0f8,0xe2c078,0xcfc4e6]};
FACE.long={...FACE.li,id:'long'};


// ====================================================================== 陶: a gown in bloom, cracked and lit from inside
const taoN=s=>{const d=s.d,hy=d.hip,Y=chY(s),y=headY(s),r=1.0,I=G.wearIds('tao');const BK=0x332c30,CR=0xf9ebdf,CS=0xd9bfae,OR=0xe8703a,OD=0xb24a22,GO=0xd9a55a,SK=0xfde4d4,LO=0xc9592c;
 const H=p=>(1480-p)*.001316;/* a line of the sheet -> height here */
 thigh(s,BK,BK,M.cloth,.75);hips(s,BK,Y);
 for(const q of[1,-1]){const h=q>0?B.tL:B.tR,x=q*d.hw,A=d.ank,ky=hy-.03-d.tl;s.p(h+1,K=>{loft(K,[[A+.0,x,-.012,.038,.046,2],[A+.10,x,-.012,.037,.044,2],[A+.2,x,-.012,.046,.055,2],[ky-.05,x,-.008,.046,.050,2],[ky,x,0,.040,.044,2]],24,BK,M.bone,{j:0});ringS(K,x,-.010,A+.045,.016,.043,.050,BK);bead(K,[x+q*.040,A+.045,.014],.0085,GO);bead(K,[x,A+.045,.040],.0085,GO)});s.p(h+2,K=>{shoe(K,x,BK,0x2a2328,OR);clump(K,spl([[x,.128,.036],[x,.085,.062],[x,.066,.082]],6),t=>.020+.004*t,.3,CR,CR,[0,.7,.7],{mat:M.bone});K.tube([[x,.13,.046],[x,.09,.070],[x,.072,.090]],.003,5,GO,M.metal)})}
 // ---------- gown
 const RW=[[.15,0,-.058,.455,.32],[.30,0,-.052,.440,.300],[.50,0,-.034,.365,.250],[.763,0,-.018,.285,.195],[.895,0,-.010,.243,.165],[1.026,0,-.003,.197,.136],[1.158,0,0,.147,.112],[Y+.0,0,.002,.111,.088],[Y+.05,0,.003,.098,.076]],on=onS(RW),W1=skW(hy,.25,.95),lo=.225,top=Y+.012;
 const fo=(a,v)=>{const f=smooth(.36,.62,Math.abs(a));return f*(.015*Math.sin(Math.abs(a)*12+.4)*v*v+.006*Math.sin(Math.abs(a)*27)*v)},wr=a=>((a+PI)%TAU+TAU)%TAU-PI;
 s.part('skirt',()=>s.p(W1,K=>{surf(K,144,30,(u,v)=>{const a=(u-.5)*TAU;return on(a,lerp(top,lo,v),.004+fo(a,v))},p=>[p[0],.12,p[2]+.04],{T:I.skirt,wrap:1});surf(K,96,8,(u,v)=>{const a=(u-.5)*TAU;return on(a,lerp(.8,lo+.004,v),-.008+fo(a,v))},p=>[-p[0],-.1,-p[2]],{col:0x6a4a40,wrap:1,occ:()=>.3});
  for(const[yy,o,h,wv]of[[lo+.02,-.012,.066,40],[lo-.018,-.024,.062,36]]){const R=Array.from({length:145},(_,i)=>{const a=(i/144-.5)*TAU;return on(a,yy,o+fo(a,1))});frill(K,R,t=>{const a=(t-.5)*TAU;return nz([Math.sin(a)*.22,-1,Math.cos(a)*.22])},t=>{const a=(t-.5)*TAU;return[Math.sin(a),0,Math.cos(a)]},h,{wv,amp:.010,T:I['frill-c'],occ:.55})}
  // the overskirt caught up at each hip: a fall of cloth that shows its lining
  for(const q of[1,-1]){const g=(u,v,o)=>{const yy=lerp(H(800),H(1235),u),a=lerp(1.02,1.62,Math.pow(u,.8))+.10*Math.sin(u*PI*5)*u+v*lerp(.10,.26,u);return on(q*a,yy-.05*v-.02*Math.sin(u*PI*5)*v,o+.012+.032*Math.sin(v*PI)*(.4+u)+.010*Math.sin(u*PI*5+1))};
   surf(K,40,7,(u,v)=>g(u,v,0),p=>[p[0],.2,p[2]],{col:LO,occ:(u,v)=>.45+.55*v});for(const v of[0,1])K.tube(Array.from({length:41},(_,i)=>g(i/40,v,.003)),.0040,5,GO,M.metal)}}));
 s.core('skirt',()=>s.p(W1,K=>{const down=[...RW].reverse().slice(1);G.INN.cage(K,down,OR,{n:14,hoops:[.45,.72,1],seed:11,c:0xe3bd9c,r:.0085});G.INN.rag(K,[[Y,0,.002,.108,.085],[hy+.03,0,-.004,.15,.115],[hy-.12,0,-.01,.19,.150],[hy-.33,0,-.012,.235,.18]],BK,0x4a1c10,{seed:4})}));
 // ---------- trunk
 const S=chest(Y),fr=onS(S);s.p(chW(Y),K=>{tube(K,[[Y+.168,0,.0255,.1245,.1005],[Y+.15,0,.022,.1215,.0975],[Y+.1,0,.012,.1115,.086],[Y+.05,0,.006,.1,.0765],[Y+.01,0,.003,.099,.076]],52,14,I.corset,{cx:0,y:(a,v)=>-.014*(1-v)*Math.pow(Math.max(0,Math.cos(a)),10)});
  tube(K,[[Y+.355,0,-.008,.070,.052],[Y+.335,0,-.006,.104,.058],[Y+.3,0,.002,.126,.071],[Y+.26,0,.014,.1295,.085],[Y+.225,0,.026,.1295,.0975],[Y+.19,0,.029,.128,.102],[Y+.16,0,.024,.1215,.0975],[Y+.140,0,.019,.114,.089]],52,24,I.blouse,{cx:0});neck(K,Y,SK);
  const nk=(yy,R0,h,o,wv)=>frill(K,Array.from({length:49},(_,i)=>{const a=i/48*TAU;return[Math.sin(a)*R0,yy,-.002+Math.cos(a)*R0]}),t=>nz([Math.sin(t*TAU)*o,1,Math.cos(t*TAU)*o]),t=>[Math.sin(t*TAU),0,Math.cos(t*TAU)],h,{wv,amp:.0035,T:I['frill-c'],nv:3});nk(Y+.350,.050,.045,-.1,18);nk(Y+.412,.043,.026,.35,16);
  loft(K,[[Y+.383,0,-.002,.043,.044,2.2],[Y+.386,0,-.002,.0475,.0485,2.2],[Y+.411,0,-.001,.0465,.0475,2.2],[Y+.414,0,-.001,.041,.042,2.2]],28,0x2a2226,M.bone,{j:0});for(let i=0;i<9;i++){const a=(i-4)*.34;bead(K,[Math.sin(a)*.0475,Y+.3985,-.001+Math.cos(a)*.0485],i===4?.0075:.0052,OR,M.stone)}
  // black bow under the flower, two ends down over the buttons
  const kn=[0,Y+.318,.090];for(const q of[1,-1]){loop(K,kn,nz([q,-.55,.10]),[0,1,0],nz([q*.15,.25,1]),.082,.012,.034,.018,BK);band(K,[[q*.006,kn[1],kn[2]+.004],[q*.020,Y+.270,.112],[q*.036,Y+.205,.140]],t=>.009+.013*t,nz([q*.12,.15,1]),BK,{cut:q*.014});K.tube(spl([[q*.012,kn[1]-.004,kn[2]+.008],[q*.036,Y+.268,.112],[q*.060,Y+.212,.135]],10),.0022,4,GO,M.metal)}
  rose(K,[0,Y+.340,.088],[0,.35,1],.042,7)});
 // ---------- cape, cut in points over the arms
 const CT=[[Y+.10,0,-.006,.262,.152],[Y+.18,0,-.004,.244,.146],[Y+.25,0,-.002,.218,.134],[Y+.31,0,-.002,.176,.112],[Y+.345,0,-.004,.122,.082],[Y+.368,0,-.006,.062,.056]],ct=onS(CT),HM=[[0,.262],[.12,.238],[.30,.150],[.42,.148],[.60,.160],[.78,.172],[1,.140]];
 s.part('cape',()=>s.p((X,V)=>[B.ch,X>0?B.uL:B.uR,.55*smooth(.11,.25,Math.abs(X))*smooth(Y+.38,Y+.28,V)],K=>{for(const q of[1,-1]){const f=(u,v,o)=>{const a=lerp(.30+.36*v,PI,u);return ct(q*a,lerp(Y+.366,Y+pull(HM,u),v),o)},T=u=>clamp(u/.72);surf(K,52,14,(u,v)=>f(u,v,.004),p=>[p[0],.5,p[2]],{T:I.cape});surf(K,36,6,(u,v)=>f(u,v,-.004),p=>[-p[0],-.5,-p[2]],{col:CS,occ:()=>.35});K.tube(Array.from({length:53},(_,i)=>f(i/52,1,.004)),.0048,5,GO,M.metal);K.tube(Array.from({length:15},(_,i)=>f(0,i/14,.004)),.0036,5,GO,M.metal)}}));
 // ---------- sash, bow, ends; the book on its chain
 s.p(B.hip,K=>{tube(K,[[Y+.052,0,.004,.102,.079],[Y+.045,0,.004,.108,.085],[Y+.022,0,.003,.112,.089],[Y-.002,0,.003,.117,.093],[Y-.010,0,.002,.112,.088]],40,8,I.sash,{cx:0,g:(a,v)=>1+.010*Math.sin(v*19+a*2)});
  const kx=.058,ky=Y+.024,kz=.092;for(const[g,l]of[[[1,-.55,-.2],.115],[[-1,-.35,.05],.085]])loop(K,[kx,ky,kz],nz(g),[0,1,0],nz([.25,.1,1]),l,.016,.050,.024,I.sash);loft(K,[[ky-.026,kx,kz+.002,.019,.018,2.6],[ky,kx,kz+.006,.024,.022,2.6],[ky+.026,kx,kz+.002,.019,.018,2.6]],14,OR,M.cloth,{cap:2,j:0})});
 s.p(skW(hy,.42,.75),K=>{const P=(a,yy,o)=>on(a,yy,o),run=(a0,a1,y1,o,w,T,c,U)=>band(K,Array.from({length:9},(_,i)=>{const t=i/8;return P(lerp(a0,a1,t)+.03*Math.sin(t*5),lerp(Y+.01,y1,t),o+.010*Math.sin(t*7))}),t=>w*(.55+.45*Math.min(1,t*1.6)),nz([.35,.15,1]),T,{cut:c,V:U});
  run(.62,.36,H(868),.020,.036,CR,.012);run(.62,.62,H(905),.030,.048,I.tie,-.030);run(.75,.98,H(660),.034,.034,I.sash,.02);run(.55,.30,H(640),.036,.032,I.sash,-.02);
  // the rosettes that hold the overskirt
  for(const q of[1,-1]){const p=P(q*.98,H(800),.026),O=nz([q*.8,.1,.62]),si=nz([-O[2],0,O[0]]);for(const g of[1,-1]){loop(K,p,nz([si[0]*g,-.22,si[2]*g]),[0,1,0],O,.105,.014,.044,.022,BK);band(K,[p,[p[0]+si[0]*g*.020,p[1]-.04,p[2]+si[2]*g*.020],[p[0]+si[0]*g*.045+O[0]*.02,p[1]-.085,p[2]+si[2]*g*.045+O[2]*.02]],t=>.008+.012*t,O,BK,{cut:g*.012})}
   rose(K,p.map((v,i)=>v+O[i]*.012),O,.046,6,[CR,CR,OR,OR,OR,CR]);const e=p.map((v,i)=>v+O[i]*.022);pearls(K,[[e[0],e[1]-.035,e[2]],[e[0]+O[0]*.02,e[1]-.095,e[2]+O[2]*.02]],.0052,GO);tas(K,[e[0]+O[0]*.02,e[1]-.095,e[2]+O[2]*.02],.095)}
  // chains and book
  const c0=P(-.62,Y+.0,.016);for(const dr of[.085,.120])pearls(K,Array.from({length:11},(_,i)=>{const t=i/10;return P(lerp(-.62,.5,t),Y-.004-dr*4*t*(1-t),.018+.012*Math.sin(t*PI))}),.0034,GO);const b=P(-.80,H(660),.045);
  for(let i=0;i<6;i++){const t=i/5,p=[lerp(c0[0],b[0],t),lerp(c0[1]-.01,b[1]+.095,t),lerp(c0[2],b[2],t)],n=12,al=i%2;K.tube(Array.from({length:n+1},(_,k)=>{const a=k/n*TAU,u=Math.cos(a)*.0075,v=Math.sin(a)*.0135;return[p[0]+(al?u:0),p[1]+v,p[2]+(al?0:u)]}),.0028,5,GO,M.metal)}
  place(K,b,[-.16,-.78,.16],()=>{K.box(0,-.080,0,.104,.160,.040,0xf1dcc4,M.bone,{j:0});for(const e of[1,-1]){K.box(0,-.088,e*.024,.120,.176,.010,0x6b3424,M.bone,{j:0});surf(K,1,1,(u,v)=>[e*lerp(-.060,.060,u),.088-.176*v,e*.0298],[0,0,e],{T:I.book,mat:M.bone})}K.box(-.058,-.088,0,.012,.176,.056,0x5a2a1c,M.bone,{j:0});K.box(.060,-.012,0,.006,.024,.058,GO,M.metal,{j:0})})});
 // ---------- arms
 const sy=Y+d.sh-.18;for(const q of[1,-1]){const h=q>0?B.uL:B.uR,f=h+1,n=h+2,x=q*d.shw,ey=sy-d.ul,wy=ey-d.fl,gp='gau'+(q>0?'L':'R');
  s.p(h,K=>{tube(K,[[sy+.03,x-q*.02,0,.03,.038],[sy-.02,x-q*.008,0,.048,.055],[sy-.08,x+q*.002,0,.055,.062],[sy-.135,x+q*.009,0,.068,.075],[sy-.175,x+q*.010,0,.071,.078],[sy-.200,x+q*.006,0,.060,.066],[sy-.212,x,0,.040,.043]],44,20,I.sleeve,{cx:x,g:(a,v)=>1+.03*Math.sin(a*9+v*3)*v,occ:(u,v)=>1-.5*smooth(.88,1,v)});loft(K,[[sy-.243,x,0,.036,.039,2],[sy-.238,x,0,.041,.044,2],[sy-.205,x,0,.040,.043,2],[sy-.198,x,0,.035,.038,2]],24,CR,M.bone,{j:0});loft(K,[[ey-.02,x,0,.028,.03,2],[ey+.045,x,0,.030,.032,2]],16,0x3a3338,M.metal,{j:0});port(K,x+q*.026,ey+.004,0,.030,[q,0,.1],{lamp:0x6d666c,seat:0x2a2328,rim:0x463e44});ringS(K,x,0,ey+.034,.006,.034,.037,GO,M.metal,18)});
  s.core(gp,()=>s.p(f,K=>G.INN.limb(K,[x,ey-.012,0],[x,wy+.04,0],.026,OR,6+q)));
  s.part(gp,()=>s.p(f,K=>tube(K,[[ey-.010,x,0,.030,.033],[ey-.028,x+q*.002,0,.042,.046],[ey-.070,x+q*.003,0,.0455,.050],[ey-.135,x+q*.002,0,.038,.043],[wy+.040,x,0,.029,.033]],40,18,I.gaunt,{mat:M.bone,cx:x,mir:q<0,y:(a,v)=>(1-v)*(1-v)*.018*Math.sin(a*q)})));
  s.p(f,K=>{loft(K,[[wy+.008,x,0,.026,.030,2],[wy+.05,x,0,.027,.031,2]],20,0x2a2328,M.bone,{j:0});ringS(K,x,0,wy+.028,.018,.033,.037,CR)});s.p(n,K=>hand(K,x,q,wy,BK,CR,BK))}
 // ---------- head
 const hf=I['hair-fringe'],la=I['hair-long-a'],fc=face(s,'tao',y,r,SK),FP=[.114*r,y+.166*r,.054*r],FN=nz([.78,.12,.62]);
 s.p(B.hd,K=>{wide(K,1.01,()=>{fc(K);cap(K,y,r,I['hair-cap']);parting(K,y,r,hf,{wisp:0,n:0});const F=[];[-.44,-.32,-.20,-.09,.03,.13,.24,.36,.48].forEach((v,i)=>F.push([v*.25,v,1.05,[.070,.082,.066,.098,.112,.066,.090,.074,.066][i],[.021,.017][i&1],v*-.03+(i&1?.012:-.008),1.10+.02*(i%3),(i%4)*.24,(i%4)*.24+.2]));for(const q of[1,-1])F.push([q*.22,q*.62,1.22,.085,.026,q*.030,1.12,.1,.36],[q*.34,q*.86,1.34,.135,.028,q*.020,1.13,.5,.76],[q*.55,q*1.22,1.48,.175,.036,q*.012,1.11,.3,.64]);fringe(K,y,r,hf,F)});slips(K,y,r,la,{len:1.12,out:.010,o:[[0,.0165,0],[.019,.0100,.10]]});
  const q=1;for(const[a,l,c]of[[-.012,.13,BK],[.020,.155,CR],[.042,.12,BK]]){const o=nz([.8,0,.6]),p=[FP[0]+.012+a*.4,FP[1]-.045,FP[2]-a-.006];band(K,[p,[p[0]+.010,p[1]-l*.5,p[2]+.002-a*.4],[p[0]+.008+a*.3,p[1]-l,p[2]-a*.6]],t=>.011+.007*t,o,c,{cut:.012})}
  for(const g of[1,-1]){const e=[g*.098*r,y+.052*r,.018*r];bead(K,e,.0075,GO);drop(K,[e[0],e[1]-.006,e[2]],.040,.0085,GO,M.metal)}for(const[a,l]of[[-.004,.115],[.030,.150]]){const p=[FP[0]+.022,FP[1]-.05,FP[2]-a+.008],e=[p[0]+.004,p[1]-l,p[2]];K.tube([p,e],.0022,4,GO,M.metal);tas(K,e,.075)}});
 s.part('flower',()=>s.p(B.hd,K=>{// two rows of petals stand round the back of the head like a sunrise
  const C0=[0,y+.128*r,-.088*r],pt=(a,R0,R1,w,z,T)=>{const f=(u,v)=>{const x=u*2-1,k=lerp(R0,R1,v),W=w*Math.pow(Math.sin(PI*clamp(.16+.84*v)),.62)*(v>.97?.5:1),s1=Math.sin(a),c1=Math.cos(a),ex=1+.10*Math.abs(c1);return[C0[0]+s1*k*ex+c1*x*W,C0[1]+(c1*k*ex-s1*x*W)*.88,C0[2]+z-.10*(k-.1)-.010*x*x-.02*v]};surf(K,8,10,f,[0,.1,1],{T,V:[1,0],mat:M.cloth});surf(K,6,8,(u,v)=>{const p=f(u,v);return[p[0],p[1],p[2]-.005]},[0,.1,-1],{T,V:[1,0],mat:M.cloth});K.tube(Array.from({length:25},(_,i)=>{const t=i/24*2;return t<1?f(0,t):f(1,2-t)}),.0022,4,OD,M.cloth)};
  const po=I['petal-o'],pc=I['petal-c'],D=PI/180;for(let i=-5;i<=5;i++){const a=i*24*D;pt(a,.10*r,(i===0?.166:.164)*r,.036,-.020+.002*(i&1),(i===0||Math.abs(i)===3)?pc:po)}for(let i=-5;i<=4;i++)pt((i*24+12)*D,(.09*r),.138*r,.030,.0,pc);
  K.tube(Array.from({length:25},(_,i)=>{const a=lerp(-2.1,2.1,i/24);return[C0[0]+Math.sin(a)*.105*r,C0[1]+Math.cos(a)*.092*r,C0[2]-.006]}),.008,6,BK,M.cloth);
  rose(K,FP,FN,.047*r,7)}));
 s.core('flower',()=>s.p(B.hd,K=>{const c=[0,y+.15*r,-.060*r];K.tube(Array.from({length:25},(_,i)=>{const a=lerp(-2.0,2.0,i/24);return[Math.sin(a)*.135*r,c[1]+Math.cos(a)*.135*r,c[2]]}),.007,6,0x4a4a5a,M.metal);for(let i=0;i<9;i++){const a=(i-4)*.46,l=(.16+.04*hash2(i,3))*r,p=k=>[Math.sin(a)*k,c[1]+Math.cos(a)*k,c[2]-.05*(k-.1)];K.tube([p(.12*r),p(l)],.0045,6,0x4a4a5a,M.metal);if(i%2)bead(K,p(l),.009,OR,M.glow);else clump(K,spl([p(l*.8),p(l*.95),p(l*1.15)],6),t=>.022*Math.sin(PI*(.2+t*.75)),.12,CR,CS,[0,0,1],{mat:M.cloth})}G.INN.stump(K,FP.map((v,i)=>v+FN[i]*.004),FN,.030,OR,{seed:8,wires:4,h:.8})}));
 cloud(s,I,{y,r,n:17,len:[.94,.24,.12],reach:.36,wave:.030,chain:.92,curl:1.6,seed:[41,17],w0:.062,w1:.050,tip:2.2,th:.24,k:.10,v0:.02})};
const tas=(K,p,l)=>{bead(K,[p[0],p[1]-.004,p[2]],.0085,0xd9a55a);K.lathe(p[0],p[1]-l,p[2],[[.0165,0],[.0150,l*.3],[.0100,l*.78],[.0060,l*.94]],12,0xf9ebdf,M.cloth,{cap:2,j:0});ringS(K,p[0],p[2],p[1]-l*.13,.006,.0095,.0095,0xd9a55a,M.metal,8)};
// a flat flower with rolled petals and a beaded eye
const rose=(K,p,o,R,n=7,cols,two)=>{const O=nz(o),e1=nz(X3([0,1,0],O)),e2=X3(O,e1),GO=0xd9a55a,at=(x,y,z)=>[0,1,2].map(i=>p[i]+e1[i]*x+e2[i]*y+O[i]*z);
 const row=(R1,w,z,ph,c)=>{for(let i=0;i<n;i++){const a=i/n*TAU+ph,s1=Math.sin(a),c1=Math.cos(a),f=(u,v)=>{const x=u*2-1,k=lerp(.10,1,v)*R1,W=w*Math.pow(Math.sin(PI*clamp(.10+.80*v)),.6),b=x*W;return at(s1*k+c1*b,c1*k-s1*b,z+R1*(.10+.22*v*(1-v)-.10*x*x)+(i&1)*.0015)};surf(K,8,7,f,O,{col:cols?cols[i%cols.length]:c,mat:M.cloth,occ:(u,v)=>.45+.55*smooth(.05,.5,v)});K.tube([...Array.from({length:8},(_,j)=>f(0,.35+.65*j/7)),...Array.from({length:7},(_,j)=>f((j+1)/8,1)),...Array.from({length:8},(_,j)=>f(1,1-.65*j/7))],R*.018+.0006,4,GO,M.metal);K.tube([f(.5,.25),f(.5,.75)],.0009+R*.006,4,0xa8431c,M.cloth)}};
 if(two)row(R,R*.44,-.006,PI/n,0xdb6430);row(two?R*.84:R,R*.40,0,0,0xe8703a);for(let i=0;i<10;i++){const a=i/10*TAU;bead(K,at(Math.sin(a)*R*.17,Math.cos(a)*R*.17,R*.20),R*.052,0xf0c983,M.metal,6)}bead(K,at(0,0,R*.20),R*.12,GO)};
G.CAST.tao=Object.assign(G.CAST.tao,{dim:{...GROWN,hip:1.04,shw:.156,ul:.285,fl:.255,tl:.485,sl:.465,ank:.08},scale:1.06,mk:taoN});

// ---------- the same body in a looking glass
const SW={[B.uL]:B.uR,[B.uL+1]:B.uR+1,[B.uL+2]:B.uR+2,[B.tL]:B.tR,[B.tL+1]:B.tR+1,[B.tL+2]:B.tR+2};for(const k of Object.keys(SW))SW[SW[k]]=+k;
const glass=s=>{const o=Object.create(s),fl=f=>K=>{const b=K.single,n0=b.n,i0=b.ix.length;f(K);for(let i=n0;i<b.n;i++){b.p[i*3]*=-1;b.nr[i*4]*=-1}for(let i=i0;i<b.ix.length;i+=3){const t=b.ix[i];b.ix[i]=b.ix[i+1];b.ix[i+1]=t}},sw=v=>SW[v]??v;
 o.p=(w,f)=>s.p(typeof w==='function'?(X,V)=>{const r=w(-X,V);return[sw(r[0]),sw(r[1]),r[2]]}:sw(w),fl(f));o.chain=c=>s.chain({...c,at:[-c.at[0],c.at[1],c.at[2]],rest:c.rest.map(q=>[-q[0],q[1],q[2]])});o.hang=(c,f)=>s.hang(c,fl(f));return o};
G.GK.glass=glass;

// ====================================================================== 参 and 商: one leaves as the other comes. Tail coat, one great sleeve, one star at the elbow, a cape full of night
const twin=(id,q0,C0)=>s0=>{const s=q0<0?glass(s0):s0,d=s.d,hy=d.hip,Y=chY(s0),y=headY(s0),r=.95,I=G.wearIds(id);const{NV,ND,LI,CR,CL,HR}=C0,W=0xf4eef5,WS=0xcabfdc,GO=0xd9b27c,BZ=0x8a7362,DM=0x4b4656,SK=0xffece6;
 const gem=(K,p,l,w=.3)=>{K.lathe(p[0],p[1]-l,p[2],[[.0004,0],[l*w,l*.62],[l*w*.92,l*.70],[.0004,l]],6,CR,M.stone,{cap:false,j:0});bead(K,[p[0],p[1]+.003,p[2]],.0055,GO)};
 const rope=(K,P,R=.0052,n=0)=>{const Q=spl(P,26);K.tube(Q,R,6,GO,M.metal);for(let i=1;i<26;i+=1)bead(K,Q[i],R*1.22,i%2?GO:0xb98f5c,M.metal,5)};
 // ---------- legs
 hips(s,ND,Y);
 for(const q of[1,-1]){const h=q>0?B.tL:B.tR,k=h+1,x=q*d.hw,A=d.ank,ty=hy-.03,ky=ty-d.tl;
  s.p((X,V)=>V<ky+.05?[h,k,smooth(ky+.05,ky-.045,V)]:[h,h,0],K=>{tube(K,[[ty+.05,x,-.004,.071,.08],[ty-.06,x+q*.004,-.002,.071,.079],[ky+d.tl*.5,x+q*.004,.004,.061,.069],[ky+.07,x,.005,.047,.052],[ky-.0,x,.002,.045,.049],[ky-.09,x,-.008,.050,.057]],28,26,I.stock,{mat:M.cloth,cx:x})});
  s.p(k,K=>{tube(K,[[ky-.055,x,-.008,.054,.060],[ky-.085,x,-.010,.056,.063],[ky-.14,x,-.014,.0555,.066],[ky-.22,x,-.012,.046,.055],[A+.11,x,-.008,.037,.045],[A+.075,x,-.008,.040,.048],[A+.02,x,-.008,.041,.049]],40,24,I.shin,{mat:M.bone,cx:x,y:(a,v)=>-(1-v)*(1-v)*.040*Math.max(0,Math.cos(a))+(1-v)*(1-v)*.012});K.tube(Array.from({length:37},(_,i)=>{const a=i/36*TAU;return[x+Math.sin(a)*.0555,ky-.043-.040*Math.max(0,Math.cos(a)),-.008+Math.cos(a)*.0615]}),.0042,5,GO,M.metal);for(const g of[1,-1])port(K,x+g*.040,A+.045,-.010,.013,[g,0,0],{rim:GO,seat:BZ,lamp:GO,d:.010})});
  s.p(h+2,K=>pump(K,x,[I.shoe,.142,-.070,.0,.196],{H:.095,sole:ND,plat:.024}))}
 // three blades that push, down her left calf
 {const x=d.hw,ky=hy-.03-d.tl;s.part('thrust',()=>s.p(B.tL+1,K=>{for(const[yy,l]of[[ky-.105,.125],[ky-.185,.105],[ky-.262,.088]]){const p=[x+.052,yy,-.020];port(K,x+.046,yy,-.020,.021,[1,0,-.25],{rim:DM,seat:GO,lamp:0xf0d8a0,d:.018});ringS(K,x+.046,-.02,yy-.030,.012,.012,.012,BZ,M.metal,10);const D=nz([.75,.55,-.75]);leaf(K,[p[0],p[1]-.004,p[2]],D,[.6,-.2,.8],l,.021,{c:W,trim:GO,r:.0018,cv:.55,lift:.04});leaf(K,[p[0]+D[0]*l*.2+.006,p[1]+l*.2*D[1],p[2]+D[2]*l*.2+.010],D,[.6,-.2,.8],l*.62,.0085,{c:CR,trim:0,cv:.9,lift:.03,mat:M.glow})}}));
  s.core('thrust',()=>s.p(B.tL+1,K=>{for(const yy of[ky-.105,ky-.185,ky-.262])G.INN.stump(K,[x+.045,yy,-.020],[1,.1,-.25],.013,CL,{seed:yy*99|0,wires:3})}))}
 // ---------- skirt
 const RW=[[.60,0,-.02,.275,.245],[.70,0,-.018,.255,.225],[.80,0,-.014,.232,.200],[.90,0,-.010,.205,.172],[1.00,0,-.006,.172,.138],[Y-.05,0,0,.118,.092],[Y+.02,0,.002,.094,.073]],on=onS(RW),W1=skW(hy,.46,.6),yh=.765;
 s.p(W1,K=>{surf(K,120,16,(u,v)=>{const a=(u-.5)*TAU;return on(a,lerp(Y-.055,yh+.010*Math.sin(a*7+1),v),.004+(.020*v+.020*v*v*Math.sin(a*7+1)))},p=>[p[0],.2,p[2]],{T:I.skirt,wrap:1});
  const ri=(yy,o)=>Array.from({length:97},(_,i)=>on(i/96*TAU,yy,o)),E=t=>nz([Math.sin(t*TAU)*.30,-1,Math.cos(t*TAU)*.30]),Nn=t=>[Math.sin(t*TAU),0,Math.cos(t*TAU)];frill(K,ri(yh+.055,.002),E,Nn,.105,{wv:15,amp:.014,T:I['frill-n'],occ:.4});frill(K,ri(yh+.03,-.008),E,Nn,.125,{wv:18,amp:.014,T:I.frill,occ:.35});frill(K,ri(yh+.02,-.03),E,Nn,.150,{wv:13,amp:.014,T:I.frill,occ:.25});surf(K,64,6,(u,v)=>on((u-.5)*TAU,lerp(1.0,.72,v),-.035),p=>[-p[0],-.1,-p[2]],{col:ND,wrap:1,occ:()=>.3})});
 // the coat's tails
 s.p(skW(hy,.5,.25),K=>{const g=(a,v)=>{const m=Math.pow(Math.abs(Math.cos(a)),2);return on(a,lerp(Y-.035,Y-.150-.020*Math.cos(a*6)*m-.012*m,v),.010+.034*v+.006*v*Math.sin(a*8))};surf(K,96,8,(u,v)=>g((u-.5)*TAU,v),p=>[p[0],.3,p[2]],{T:I.peplum,wrap:1});surf(K,60,3,(u,v)=>{const p=g((u-.5)*TAU,v);return[p[0]*.97,p[1]+.002,p[2]*.97]},p=>[-p[0],-.3,-p[2]],{col:ND,wrap:1,occ:()=>.35})});
 // ropes and drops
 s.p(skW(hy,.46,.5),K=>{const wa=(a,yy,o=.036)=>on(a,yy,o);for(const[a,b,ya,dr]of[[-.75,0,Y-.165,.05],[0,.75,Y-.165,.05],[.75,1.7,Y-.17,.07],[-1.9,-.75,Y-.175,.06],[2.4,PI,Y-.17,.05],[PI,TAU-2.4,Y-.17,.05]])rope(K,Array.from({length:8},(_,i)=>{const t=i/7;return wa(lerp(a,b,t),ya-dr*4*t*(1-t),.044)}),.0042);for(const[a,l]of[[0,.03],[-.75,.06],[.75,.05],[-1.35,.11],[2.4,.05],[PI,.03],[TAU-2.4,.05]]){const p=wa(a,Y-.170,.050),e=[p[0]*1.02,p[1]-l,p[2]*1.02];pearls(K,[p,e],.0036,GO);gem(K,e,.058)}
  const f=k=>wa(1.0,lerp(Y-.17,yh-.12,k),.056);rope(K,[0,.3,.6,1].map(f),.0044);gem(K,f(1),.062)});
 // ---------- trunk
 const S=chest(Y),fr=onS(S);s.p(chW(Y),K=>{tube(K,[[Y+.355,0,-.008,.074,.052],[Y+.335,0,-.006,.106,.060],[Y+.3,0,.002,.128,.072],[Y+.26,0,.014,.130,.085],[Y+.225,0,.025,.1285,.0965],[Y+.19,0,.028,.126,.1005],[Y+.15,0,.022,.120,.0965],[Y+.1,0,.012,.109,.085],[Y+.05,0,.006,.0975,.0755],[Y,0,.004,.0935,.0725],[Y-.04,0,.002,.105,.082],[Y-.075,0,.0,.128,.099]],52,30,I.torso,{cx:0,y:(a,v)=>-.018*smooth(.86,1,v)*Math.pow(Math.max(0,Math.cos(a)),4)});
  neck(K,Y,SK);const co=(u,v,o)=>{const a=lerp(.13,TAU-.13,u),k=lerp(.050,.056,v)+o;return[Math.sin(a)*k,Y+.338+v*.060,-.003+Math.cos(a)*(k+.002)+.012*(1-v)*Math.max(0,Math.cos(a))]};surf(K,40,5,(u,v)=>co(u,v,0),p=>[p[0],.1,p[2]],{col:NV});surf(K,30,3,(u,v)=>co(u,v,-.003),p=>[-p[0],-.1,-p[2]],{col:ND});K.tube(Array.from({length:41},(_,i)=>co(i/40,1,0)),.0040,5,GO,M.metal);for(const u of[0,1])K.tube(Array.from({length:7},(_,i)=>co(u,i/6,0)),.0040,5,GO,M.metal);
  // jabot and stone
  for(const[yy,w,h,z]of[[Y+.225,.040,.075,.118],[Y+.27,.046,.070,.108],[Y+.315,.040,.062,.086]])frill(K,[[-w,yy-.012,z-.020],[-w*.5,yy+.004,z-.002],[0,yy+.008,z+.004],[w*.5,yy+.004,z-.002],[w,yy-.012,z-.020]],(t)=>nz([(t-.5)*1.0,-1,.25]),[0,.2,1],h,{wv:4,amp:.010,T:I.frill,nv:4});
  port(K,0,Y+.330,.078,.014,[0,.25,1],{rim:GO,seat:BZ,lamp:CR,d:.012});K.lathe(0,Y+.255,.118,[[.0004,0],[.013,.030],[.012,.036],[.0004,.056]],6,CR,M.stone,{cap:false,j:0});K.tube([[0,Y+.249,.119],[-.0155,Y+.287,.117],[0,Y+.316,.106],[.0155,Y+.287,.117],[0,Y+.249,.119]],.003,5,GO,M.metal);
  // little buttons that stand off the coat
  for(const g of[1,-1])for(const yy of[.075,.035])port(K,g*.022,Y+yy,fr(g*.24,Y+yy)[2]-.002,.0058,[g*.2,0,1],{rim:GO,seat:GO,lamp:0xf4dfae,d:.008})});
 // ---------- shoulder cape and the long one, on her left
 const cw=(X,V)=>[B.ch,B.uL,.60*smooth(.105,.215,Math.abs(X))*smooth(Y+.22,Y+.34,V)+.16*smooth(Y+.36,Y+.1,V)];
 s.p(cw,K=>{const CP=[[Y+.10,.035,-.025,.245,.165],[Y+.20,.026,-.016,.222,.150],[Y+.28,.016,-.009,.190,.122],[Y+.325,.008,-.006,.145,.090],[Y+.350,0,-.004,.085,.064]],oc=onS(CP);
  const f=(u,v,o)=>{const a=lerp(.72,2.9,u),h=Y+.125-.03*Math.sin(u*PI);return oc(a,lerp(Y+.300,h,Math.pow(v,.85)),o+.007*Math.sin(a*8+1)*v)};
  const FL=[[.40,.10,-.17,.36,.235],[.60,.09,-.14,.335,.215],[.80,.075,-.11,.30,.195],[1.0,.055,-.075,.27,.175],[Y+.06,.035,-.035,.250,.165],[Y+.2,.02,-.02,.214,.142],[Y+.31,.008,-.006,.15,.09]],of=onS(FL);
  const hh=u=>u<.38?lerp(.62,.46,u/.38):lerp(.46,.66,(u-.38)/.62),h=(u,v,o)=>{const a=lerp(1.15,2.85,u);return of(a,lerp(Y+.27,hh(u),v),o+.016*Math.sin(u*15)*v)};
  surf(K,46,30,(u,v)=>h(u,v,0),p=>[p[0],.1,p[2]-.02],{T:I.cape,U:[.02,1]});surf(K,40,22,(u,v)=>{const p=h(1-u,lerp(.0,1.10,v),-.010);return p},p=>[-p[0],-.1,-p[2]+.02],{T:I.lining,V:[.0,1]});
  surf(K,40,5,(u,v)=>h(u,lerp(.96,1.10,v),-.008),p=>[p[0],.1,p[2]],{T:I.lining,V:[.80,1],U:[1,0]});
  for(const[v,o]of[[1,0],[1.10,-.009]])K.tube(Array.from({length:47},(_,i)=>h(i/46,v,o)),.0055,5,GO,M.metal);for(const u of[0,1])K.tube(Array.from({length:31},(_,i)=>h(u,i/30,0)),.0048,5,GO,M.metal);{const e=h(.38,1.10,-.009);pearls(K,[e,[e[0],e[1]-.03,e[2]]],.004,GO);gem(K,[e[0],e[1]-.03,e[2]],.06)}
  surf(K,44,12,(u,v)=>f(u,v,.006),p=>[p[0],.5,p[2]],{col:NV,occ:(u,v)=>.75+.25*Math.sin(u*28)*v});surf(K,26,5,(u,v)=>f(u,v,-.001),p=>[-p[0],-.5,-p[2]],{col:ND,occ:()=>.4});for(const[v,R]of[[1,.0055],[.62,.0036]])K.tube(Array.from({length:45},(_,i)=>f(i/44,v,.0075)),R,5,GO,M.metal);
  // rosette, ropes, tassel
  const p=[.118,Y+.285,.090],O=nz([.45,.2,1]);port(K,...p,.034,O,{rim:0xa79c98,seat:BZ,lamp:0x8d8284,d:.014});port(K,p[0]+O[0]*.012,p[1]+O[1]*.012,p[2]+O[2]*.012,.0155,O,{rim:GO,seat:NV,lamp:CR,d:.012});
  for(const[e,dr]of[[.050,.0],[.085,.03]]){rope(K,[[p[0]-.01,p[1]-.03,p[2]+.008],[.075,Y+.205-dr,.125],[.035,Y+.195-dr*.8,.134],[-.004,Y+.225-dr*.3,.130]],.0044);rope(K,[[p[0]+.02,p[1]-.028,p[2]+.004],[.175,Y+.235-dr,.098],[.225,Y+.245-dr*.8,.040],[.24,Y+.262-dr*.5,-.02]],.0044)}
  const t=[p[0]+.002,p[1]-.034,p[2]+.012];band(K,[t,[t[0]+.004,t[1]-.06,t[2]+.012],[t[0]+.006,t[1]-.115,t[2]+.006]],()=>.011,O,I.frill,{U:[.02,.06],V:[.2,.9]});rope(K,[[t[0]-.012,t[1],t[2]],[t[0]-.012,t[1]-.07,t[2]+.012],[t[0]-.012,t[1]-.115,t[2]+.006]],.0034);K.lathe(t[0]-.012,t[1]-.165,t[2]+.006,[[.011,0],[.010,.02],[.0065,.045],[.004,.052]],9,GO,M.metal,{cap:2,j:0})});
 // ---------- arms
 const sy=Y+d.sh-.18;for(const q of[1,-1]){const h=q>0?B.uL:B.uR,f=h+1,n=h+2,x=q*d.shw,ey=sy-d.ul,wy=ey-d.fl;
  if(q<0){s.p(h,K=>{loft(K,[[sy-.135,x,0,.046,.050,2],[sy-.120,x,0,.062,.068,2],[sy-.085,x,0,.067,.073,2],[sy-.03,x,0,.056,.063,2],[sy+.015,x,0,.036,.042,2],[sy+.03,x,0,.012,.016,2]],30,NV,M.cloth,{j:0});K.tube(Array.from({length:33},(_,i)=>{const a=i/32*TAU;return[x+Math.sin(a)*.0475,sy-.136,Math.cos(a)*.0515]}),.0045,5,GO,M.metal);for(const a of[-1.2,-1.9,-.5]){const g=t=>[x+Math.sin(a+.25*Math.sin(t*6))*(.0675),sy-.118+t*.07,Math.cos(a+.25*Math.sin(t*6))*.0735];K.tube(Array.from({length:9},(_,i)=>g(i/8)),.0022,4,GO,M.metal)}
    bellows(K,x,0,ey+.030,sy-.135,.034,.037,4,DM);loft(K,[[ey-.03,x,0,.026,.028,2],[ey+.035,x,0,.031,.034,2]],16,DM,M.metal,{j:0})});
   s.p(f,K=>{const ri=(yy,R,k=1)=>Array.from({length:33},(_,i)=>{const a=i/32*TAU;return[x+Math.sin(a)*R,yy,Math.cos(a)*R*k]});frill(K,ri(wy+.235,.034,1.1),t=>nz([Math.sin(t*TAU)*.6,1,Math.cos(t*TAU)*.6]),t=>[Math.sin(t*TAU),-.3,Math.cos(t*TAU)],.050,{wv:8,amp:.006,T:I.frill});loft(K,[[wy+.215,x,0,.036,.040,2],[wy+.219,x,0,.040,.044,2],[wy+.238,x,0,.040,.044,2],[wy+.242,x,0,.036,.040,2]],24,NV,M.cloth,{j:0});port(K,x-.026,wy+.226,.032,.016,[-.6,0,.8],{rim:0xa79c98,seat:BZ,lamp:DM,d:.014});
    loft(K,[[wy+.012,x,0,.026,.029,2],[wy+.12,x,0,.030,.034,2],[wy+.21,x,0,.033,.037,2]],16,DM,M.bone,{j:0});
    // the great sleeve opens behind the hand
    const g=(u,v,o)=>{const a=(u-.5)*TAU,k=smooth(0,1,v),bk=Math.pow(Math.max(0,.5-.5*Math.cos(a-.6)),1.5);return[x+Math.sin(a)*(.036+.060*k+o)-.028*k*bk,wy+.215-v*(.175+.20*bk),Math.cos(a)*(.040+.062*k+o)-.115*k*bk+.006*Math.sin(a*7)*k]};
    surf(K,56,16,(u,v)=>g(u,v,0),p=>[p[0]-x,.2,p[2]],{T:I.sleeve,wrap:1,V:[0,.98]});surf(K,40,8,(u,v)=>g(u,v,-.004),p=>[x-p[0],-.2,-p[2]],{col:NV,wrap:1,occ:()=>.5});K.tube(Array.from({length:57},(_,i)=>g(i/56,1,0)),.0046,5,GO,M.metal);
    frill(K,ri(wy+.075,.044,1.1),t=>nz([Math.sin(t*TAU)*.3,-1,Math.cos(t*TAU)*.3]),t=>[Math.sin(t*TAU),0,Math.cos(t*TAU)],.050,{wv:8,amp:.007,T:I['frill-n']});frill(K,ri(wy+.050,.040,1.1),t=>nz([Math.sin(t*TAU)*.3,-1,Math.cos(t*TAU)*.3]),t=>[Math.sin(t*TAU),0,Math.cos(t*TAU)],.048,{wv:9,amp:.007,T:I.frill})})}
  else{s.p(h,K=>{loft(K,[[ey-.03,x,0,.026,.028,2],[ey+.035,x,0,.032,.035,2],[sy-.10,x,0,.039,.043,2],[sy-.07,x,0,.040,.044,2]],20,DM,M.metal,{j:0});for(const a of[.6,1.9,3.1])K.tube([[x+Math.sin(a)*.038,ey+.03,Math.cos(a)*.040],[x+Math.sin(a)*.043,sy-.09,Math.cos(a)*.046]],.0055,5,BZ,M.metal);loft(K,[[sy-.085,x+.004,0,.046,.052,2.2],[sy-.05,x+.006,0,.055,.062,2.1],[sy,x+.002,0,.050,.056,2],[sy+.032,x-.012,0,.030,.036,2],[sy+.044,x-.02,0,.006,.010,2]],26,W,M.bone,{j:0});K.tube(Array.from({length:29},(_,i)=>{const a=i/28*TAU;return[x+.004+Math.sin(a)*.0465,sy-.084,Math.cos(a)*.0525]}),.004,5,GO,M.metal)});
   s.core('elbow',()=>{s.p(h,K=>G.INN.stump(K,[x+.036,ey+.03,.006],[1,0,.2],.020,CL,{seed:6,wires:5}));s.p(f,K=>G.INN.limb(K,[x,ey-.02,0],[x,wy+.03,0],.027,CL,13))});
   s.part('elbow',()=>{s.p(h,K=>{const O=nz([1,.05,.55]),e1=nz(X3([0,1,0],O)),e2=X3(O,e1),c=[x+.040,ey+.028,.022];for(let k=0;k<2;k++)for(let i=0;i<(k?4:8);i++){const a=(i+(k?.5:0))/(k?4:8)*TAU,D=[0,1,2].map(j=>e1[j]*Math.sin(a)+e2[j]*Math.cos(a)+O[j]*.10),L=k?.036:i%2?.062:.084;leaf(K,c.map((v,j)=>v+D[j]*.006+O[j]*(k?.010:0)),D,O,L,k?.010:.0165,{c:k?GO:W,trim:k?0:GO,r:.0016,cv:.75,lift:-.10,mat:k?M.metal:M.bone})}const p=c.map((v,j)=>v+O[j]*.020);clump(K,[-1,-.4,0,.4,1].map(t=>[p[0],p[1]+t*.022,p[2]]),t=>.011*(1-Math.abs(t*2-1))+.0004,1,CR,CR,O,{mat:M.stone})});
    s.p(f,K=>{tube(K,[[wy+.236,x+.004,0,.030,.034],[wy+.205,x,-.001,.040,.045],[wy+.16,x,-.001,.041,.046],[wy+.10,x,0,.034,.039],[wy+.052,x,0,.0275,.032],[wy+.047,x,0,.034,.038],[wy+.012,x,0,.033,.037]],36,18,I.gaunt,{mat:M.bone,cx:x,rot:-PI/2,y:(a,v)=>(1-v)*(1-v)*.022*Math.sin(a)});leaf(K,[x+.040,wy+.19,.002],[-.10,-1,0],[1,0,0],.110,.0075,{c:CR,trim:0,cv:.5,lift:0,mat:M.glow})})})}
  s.p(n,K=>hand(K,x,q,wy,W,W,DM))}
 // ---------- head
 const hf=I['hair-fringe'],la=I['hair-long-a'],lb=I['hair-long-b'],fc=face(s0,id,y,r,SK),HO=onHead(y,r);
 s.p(B.hd,K=>{wide(K,1,()=>{fc(K);cap(K,y,r,I['hair-cap']);parting(K,y,r,hf)});
  // side hair: short on her left, long and waved on her right
  tress(K,spl([[.104*r,y+.12*r,.045*r],[.114*r,y+.05*r,.060*r],[.104*r,y-.03*r,.074*r],[.088*r,y-.10*r,.080*r]],18),t=>.013*r*Math.pow(1-t,.6)+.0004,[.6,0,.8],{T:la,U:[.36,.62],V:[.1,.5],th:.4});
  for(const[a,w,l]of[[0,.0155,.66],[.018,.010,.52]])tress(K,spl([[-(.104+a)*r,y+.12*r,.045*r],[-(.116+a)*r,y+.02*r,.060*r],[-(.100+a)*r,y-l*.30*r,.094*r],[-(.122+a)*r,y-l*.5*r,.132*r],[-(.088+a)*r,y-l*.72*r,.146*r],[-(.112+a)*r,y-l*.92*r,.140*r],[-(.088+a)*r,y-l*r,.146*r]],34),t=>w*r*Math.min(1,.5+t*3)*Math.pow(1-t,.55)*(1+.5*t)+.0004,[-.6,0,.8],{T:la,U:[.38,.64],V:[.05,1],th:.4});
  // short hair at the nape, drawn up to the tail
  for(let i=0;i<9;i++){const a=PI-1.3+i*.29,P=[];for(let k=0;k<=6;k++){const t=k/6;P.push(HO(a-(a-2.15)*.0*t,lerp(.045,.20,t),.010))}tress(K,spl(P,12),t=>.022*r*(.45+.75*Math.sin(PI*clamp(t*.85+.12))),p=>nz([Math.sin(a),0,Math.cos(a)]),{T:hf,U:[(i%3)*.3,(i%3)*.3+.36],V:[.3,.9],th:.22})}
  // the dish on her right
  const e=[-.088*r,y+.205*r,-.012*r],q=[-.118*r,y+.262*r,-.018*r];port(K,...e,.013,[-.7,.7,0],{rim:DM,seat:BZ,lamp:BZ,d:.014});K.tube([e,q],.0062,7,BZ,M.metal);K.tube([[e[0]+.002,e[1]+.010,e[2]],[q[0]+.004,q[1],q[2]]],.0085,7,DM,M.metal);
  const b=K.single,n0=b.n;K.lathe(0,0,0,[[.010,-.010],[.036,0],[.038,.005],[.034,.009],[.020,.010]],26,W,M.bone,{cap:false,j:0});K.lathe(0,.0085,0,[[.022,0],[.014,.0035],[.0004,.004]],22,CR,M.glow,{cap:false,j:0});const ca=Math.cos(.30),sa=Math.sin(.30);for(let i=n0;i<b.n;i++){for(const[A,o,k]of[[b.p,q,3],[b.nr,[0,0,0],4]]){const X=A[i*k],V=A[i*k+1];A[i*k]=X*ca-V*sa+o[0];A[i*k+1]=X*sa+V*ca+o[1];A[i*k+2]+=o[2]}}
  // star and ribbon where the tail is tied
  const c=[.120*r,y+.170*r,.020*r],F=nz([.86,.05,.52]);for(const[R,w,cc,o,m]of[[.052,1,GO,0,M.metal],[.042,1,CR,.006,M.stone]]){const e1=nz(X3([0,1,0],F)),e2=X3(F,e1);for(let i=0;i<8;i++){const a=i/8*TAU,L=i%2?R*.42:i%4===0?R*1.12:R*.8,D=[0,1,2].map(j=>e1[j]*Math.sin(a)+e2[j]*Math.cos(a));clump(K,[0,.35,.7,1].map(t=>c.map((v,j)=>v+D[j]*L*t+F[j]*o)),t=>R*.24*(1-t)+.0004,.75,cc,cc,F,{mat:m})}}
  for(const[g,l]of[[-.4,.17],[.3,.20],[.0,.14]])band(K,[[c[0]-.006,c[1]-.012,c[2]-.012],[c[0]+.004,c[1]-l*.5,c[2]-.020+g*.03],[c[0]+.004,c[1]-l,c[2]-.022+g*.07]],t=>.0075+.006*t,[.9,0,.2],I.frill,{cut:g*.02,U:[.0,.05],V:[.1,.9]});
  ringS(K,.108*r,-.050*r,y+.186*r,.030,.030,.030,GO,M.metal,16)});
 // one ear, white plate with light inside
 s.part('ear',()=>s.p(B.hd,K=>{const A=[.072*r,y+.215*r,-.004*r],T=[.092*r,y+.350*r,-.026*r];const f=(u,v,o)=>{const a=(u-.5)*PI*1.02,w=.050*r*(1-Math.pow(v,1.15))+.0006;return[lerp(A[0],T[0],v)+Math.sin(a)*w,lerp(A[1],T[1],v)-.010*Math.sin(a)*(1-v),lerp(A[2],T[2],v)-Math.cos(a)*w*.55+o]};
   surf(K,18,12,(u,v)=>f(u,v,0),p=>[p[0]-A[0],.1,-1],{col:W,mat:M.bone});const fr2=(u,v,k,o)=>{const x=(u*2-1),w=.050*r*(1-Math.pow(v,1.15))*k+.0004;return[lerp(A[0],T[0],v)+x*w,lerp(A[1],T[1],v)-.010*x*(1-v),lerp(A[2],T[2],v)+o-.010*(1-Math.abs(x))*(k<.9?1:0)]};surf(K,8,12,(u,v)=>fr2(u,v,1,0),[0,0,1],{col:W,mat:M.bone});surf(K,6,10,(u,v)=>fr2(u,lerp(.10,.80,v),.70,.002),[0,0,1],{col:ND,mat:M.bone});surf(K,6,10,(u,v)=>fr2(u,lerp(.12,.70,v),.42,.010),[0,0,1],{col:CR,mat:M.stone});for(const g of[0,1])K.tube(Array.from({length:12},(_,i)=>fr2(g,i/11,1,.001)),.0032,5,GO,M.metal);
   port(K,.106*r,y+.212*r,.012*r,.017,[.8,.1,.6],{rim:BZ,seat:GO,lamp:DM,d:.014})}));
 s.core('ear',()=>s.p(B.hd,K=>G.INN.stump(K,[.080*r,y+.222*r,-.006*r],[.2,1,-.1],.022,CL,{seed:5,wires:4})));
 // ---------- the tail of hair: high on her left, down past the hip in long waves
 {const at=[.112*r,y+.190*r,-.056*r],c=s.chain({b:B.hd,at,n:7,len:1.0,k:.11,g:1,follow:.38,drag:.9,bend:.80,sway:.025,lim:-.05,up:-.25,rest:[[.65,-.1,-.5],[.45,-.8,-.4],[.35,-1,-.28],[.22,-1,-.2],[.12,-1,-.14],[.05,-1,-.1],[0,-1,-.06]]});
  s.hang(c,K=>{const R=RNG(id==='shen'?17:29),x0=at[0],y0=at[1],z0=at[2];
   for(let i=0;i<20;i++){const f=i/19,a=f*TAU*2.0+R(),rad=.018+.052*Math.sqrt((i+.5)/20),dx=Math.cos(a),dz=Math.sin(a),L0=(.98-.30*R())*(i%5===4?.72:1),A=.026+.020*R(),om=13+R()*3,ph=R()*1.6,P=[];for(let j=0;j<=16;j++){const t=j/16,b=smooth(0,.16,t),wd=1+.55*Math.sin(PI*Math.min(1,t*1.1));P.push([x0+dx*rad*(.35+.65*b)*wd+A*smooth(.1,.4,t)*Math.sin(om*t*L0+ph),y0+.020*Math.sin(PI*Math.min(1,t*7))*(1+dz*.4)-L0*t,z0+dz*rad*.75*(.35+.65*b)*wd+A*.6*smooth(.1,.4,t)*Math.cos(om*t*L0+ph)])}
    const e=P[16],g=dx>0?1:-1;P.push([e[0]+g*.012,e[1]-.010,e[2]],[e[0]+g*.028,e[1]+.002,e[2]]);const u0=R()*.6;tress(K,spl(P,32),t=>(.034+.012*R.k||.036)*Math.min(1,.45+t*4)*Math.pow(Math.max(0,1-Math.pow(t,1.9)),.8)+.0004,nz([dx,.1,dz]),{T:i%2?la:lb,U:[u0,u0+.38],V:[.03,1],th:.24,occ:t=>lerp(.35+.55*Math.abs(dx),1,smooth(.1,.6,t))})}})}
 // ---------- a thin jointed tail
 {const yt=.90,zt=-.10,c=s.chain({b:B.hip,at:[-.05,yt,zt],n:5,len:.72,k:.16,g:.3,follow:.5,drag:.9,bend:.8,sway:.05,lim:-.16,fl:.12,rest:[[-.35,-.8,-.7],[-.5,-.75,-.6],[-.5,-.8,-.3],[-.2,-1,.0],[.25,-.95,.2]]});s.hang(c,K=>{for(let i=0;i<7;i++){const a=yt-i*.100,R=.021-.0009*i;loft(K,[[a-.098,-.05,zt,R*.86,R*.86,2],[a-.094,-.05,zt,R*.98,R*.98,2],[a-.050,-.05,zt,R,R,2],[a-.006,-.05,zt,R*.98,R*.98,2],[a-.002,-.05,zt,R*.86,R*.86,2]],14,i%2?NV:W,M.bone,{j:0});ringS(K,-.05,zt,a-.001,.006,R*.95,R*.95,GO,M.metal,12)}clump(K,[[-.05,yt-.70,zt],[-.05,yt-.735,zt],[-.05,yt-.775,zt]],t=>.0165*Math.pow(1-t,.7)+.0004,1,NV,ND,[0,0,1],{mat:M.bone})})}
};
const onHead=(y,r)=>(a,h,o=0)=>{const T=[[.0,.050,.055,-.03],[.055,.092,.078,-.032],[.11,.105,.098,-.022],[.16,.1085,.1105,-.013],[.205,.102,.111,-.009],[.25,.08,.091,-.009]];let i=0;while(i<4&&T[i+1][0]<h)i++;const t=clamp((h-T[i][0])/(T[i+1][0]-T[i][0])),q=[1,2,3].map(k=>lerp(T[i][k],T[i+1][k],t));return[Math.sin(a)*(q[0]+o)*r,y+h*r,(q[2]+Math.cos(a)*(q[1]+o))*r]};
const TW={...arm('shen'),capes:[],dim:{...GROWN,hip:1.03,shw:.148,ul:.29,fl:.265,tl:.445,sl:.425,ank:.13,hw:.074,starC:0x3450b8,starL:0x8fc0ff},scale:1.04};
G.CAST.shen={...TW,n:'参',mk:twin('shen',1,{NV:0x4b4780,ND:0x2e2b52,LI:0x7a52c8,CR:0xb68cff,CL:0xb9a0ff,HR:0x6e5cbc}),lampC:[1.6,1.1,3],shardC:[0x443e94,0xf4eef5,0xd9b27c]};
G.CAST.shang={...TW,dim:{...TW.dim,starC:0x9a4fa8,starL:0xff9ae0},n:'商',mk:twin('shang',-1,{NV:0x764480,ND:0x482a55,LI:0xb05acc,CR:0xf08cff,CL:0xff9ae8,HR:0xa057bc}),lampC:[3,1,2.6],shardC:[0x7e3f92,0xf4eef5,0xd9b27c]};
for(const i of['shen','shang'])FACE[i]={...FACE.li,id:i};

// ====================================================================== the small 溟, after her own sheet: half of her is head
const HQ=[[0,.020,.058,.03],[.006,.050,.074,.016],[.018,.076,.0840,-.004],[.040,.0905,.0900,-.034],[.07,.0965,.0925,-.062],[.105,.0970,.0930,-.082],[.14,.096,.0950,-.095],[.175,.092,.0965,-.1],[.205,.083,.093,-.097],[.235,.065,.078,-.082],[.257,.04,.05,-.055],[.268,.004,.004,-.012]];
const little=s=>{const d=s.d,hy=d.hip,Y=chY(s),y=headY(s),r=1.9,I=G.wearIds('liq'),{fin}=G.GK,k_=.001226,H=p=>(1487-p)*k_;const W=0xf8f3fc,WS=0xd3cbe6,NV=0x40429a,ND=0x2e3078,GO=0xf0b85a,CY=0x3fe0ff,SK=0xffe9e2,BL=0x3a70ea,BD=0x2850c0,DM=0x4c4c86;
 const sq=(K,kz,z0,fn)=>{const b=K.single,n0=b.n;fn();for(let i=n0;i<b.n;i++)b.p[i*3+2]=z0+b.p[i*3+2]*kz};
 // ---------- porcelain boots
 for(const q of[1,-1]){const h=q>0?B.tL:B.tR,x=q*d.hw;
  s.p((X,V)=>[h,h+1,smooth(.22,.15,V)],K=>loft(K,[[.10,x,0,.040,.042,2],[.16,x,0,.043,.046,2],[.22,x,0,.052,.058,2],[.30,x*.8,0,.066,.070,2]],22,0x3a3c92,M.cloth,{j:0}));
  s.p((X,V)=>[h+2,h+1,smooth(.09,.15,V)],K=>{{loft(K,[[.026,x,.042,.057,.079,2.5],[.050,x,.040,.057,.076,2.3],[.075,x,.026,.052,.062,2.1],[.095,x,.010,.045,.049,2],[.108,x,.004,.043,.044,2]],34,W,M.bone,{j:0});loft(K,[[.108,x,.003,.045,.047,2],[.114,x,.003,.051,.053,2],[.134,x,.003,.051,.053,2],[.140,x,.003,.045,.047,2]],30,W,M.bone,{j:0})}
   loft(K,[[0,x,.043,.052,.074,2.5],[.004,x,.043,.0595,.082,2.5],[.024,x,.043,.0595,.082,2.5],[.029,x,.043,.054,.076,2.5]],34,0x3e42a4,M.bone,{cap:2,j:0});
   for(const[R,c,m]of[[.0085,BD,M.bone],[.0052,CY,M.glow]])K.tube([[x,.092,.060+R*.3],[x,.074,.090+R*.3],[x,.060,.108+R*.3]],R,8,c,m)})}
 // ---------- the dress: a bell with waves at the hem, one frill
 const DR=[[.590,0,-.004,.034,.034],[.572,0,-.004,.070,.056],[.535,0,-.002,.086,.068],[.500,0,.0,.086,.070],[.474,0,.0,.087,.074],[.42,0,.006,.132,.106],[.352,0,.014,.196,.146],[.29,0,.022,.246,.172],[.235,0,.026,.280,.192]],on=onS([...DR].reverse()),yh=.235,yw=.474,W1=(X,V)=>[V>Y?B.ch:B.hip,X>0?B.tL:B.tR,V>Y?0:smooth(hy+.06,yh+.02,V)*.40*smooth(0,.10,Math.abs(X))],fo=(a,v)=>v*v*(.009*Math.sin(a*9+.7)+.003*Math.sin(a*19+2));
 s.p((X,V)=>[B.ch,B.hip,smooth(Y+.06,Y-.03,V)],K=>tube(K,DR.slice(0,5),48,14,I.skirt,{cx:0,spl:1,V:[.05,.3]}));
 s.p(W1,K=>{const f=(u,v,o)=>{const a=(u-.5)*TAU;return on(a,lerp(yw,yh,v),o+fo(a,v))};surf(K,112,16,(u,v)=>f(u,v,.004),p=>[p[0],.25,p[2]],{T:I.skirt,wrap:1});surf(K,64,5,(u,v)=>f(u,.3+.68*v,-.005),p=>[-p[0],-.1,-p[2]],{col:0x54558c,wrap:1,occ:()=>.3});
  frill(K,Array.from({length:113},(_,i)=>f(i/112,.985,-.010)),t=>{const a=(t-.5)*TAU;return nz([Math.sin(a)*.35,-1,Math.cos(a)*.35])},t=>{const a=(t-.5)*TAU;return[Math.sin(a),0,Math.cos(a)]},.064,{wv:24,amp:.012,T:I.frill,occ:.35});
  // apron, a ruffle round it, the bow behind
  const pt=(u,v)=>{const x=u*2-1,X_=x*lerp(.068,.108,Math.pow(v,.7)),yy=lerp(.480,.292,v)+.060*Math.pow(Math.abs(x),3)*v*v,g=yy>yw?.0:0,a=Math.asin(clamp(X_/pull([[.23,.28],[.29,.246],[.352,.196],[.42,.132],[.474,.087],[.6,.086]],yy),-1,1));return on(a,yy,.013+fo(a,clamp((yw-yy)/(yw-yh)))*.7)};
  surf(K,26,18,pt,p=>nz([p[0]*2.5,.25,1]),{T:I.apron});const E=[];for(let i=0;i<=10;i++)E.push(pt(0,.10+i/10*.90));for(let i=1;i<=16;i++)E.push(pt(i/16,1));for(let i=1;i<=10;i++)E.push(pt(1,1-i/10*.90));
  frill(K,E,(t,p)=>{const c=t<.29?0:t>.71?1:(t-.29)/.42,th=(c-.5)*PI;return nz([Math.sin(th),-Math.cos(th)-.15,.12])},(t,p)=>nz([p[0]*2,.2,1]),.042,{wv:17,amp:.008,taper:1,T:I.frill});
  K.tube(Array.from({length:41},(_,i)=>{const a=(i/40-.5)*TAU;return on(a,.478,.006)}),.0105,6,W,M.cloth);
  for(const q of[1,-1]){loop(K,[0,.478,-.080],nz([q,.16,-.15]),[0,1,0],[0,.1,-1],.125,.018,.050,.028,W);band(K,[[q*.01,.47,-.084],[q*.045,.40,-.130],[q*.075,.31,-.165]],t=>.016+.022*t,[q*.2,.25,-1],W,{cut:q*.016})}bead(K,[0,.478,-.090],.019,WS,M.cloth,12)});
 s.p(B.ch,K=>{const fr=on;surf(K,12,8,(u,v)=>fr((u*2-1)*.62,lerp(.565,.474,v),.008),[0,.1,1],{col:W});
  for(const q of[1,-1])frill(K,spl([[q*.052,.485,.070],[q*.060,.535,.066],[q*.060,.578,.026],[q*.056,.575,-.030],[q*.046,.52,-.066]],18),t=>nz([q,.50+.3*Math.sin(PI*t),.1]),(t,p)=>nz([-q*.3,.8,p[2]*6]),.038,{wv:7,amp:.005,taper:1,T:I.frill});
  const R=Array.from({length:33},(_,i)=>{const a=i/32*TAU;return[Math.sin(a)*.052,.585,.004+Math.cos(a)*.052]});frill(K,R,t=>nz([Math.sin(t*TAU)*1.3,-.15,Math.cos(t*TAU)*1.3]),t=>nz([Math.sin(t*TAU)*.2,1,Math.cos(t*TAU)*.2]),.042,{wv:11,amp:.006,T:I.frill});
  const kn=[0,.566,.104];for(const q of[1,-1]){loop(K,kn,nz([q,.02,-.12]),[0,1,0],nz([q*.1,.2,1]),.070,.014,.034,.018,NV);band(K,[[q*.006,.560,.106],[q*.024,.525,.112],[q*.040,.490,.114]],t=>.011+.015*t,nz([q*.1,.2,1]),NV,{cut:q*.014})}
  const dia=(R,z,c,m)=>{const v=[[0,kn[1]+R*1.2,z],[-R,kn[1],z],[0,kn[1]-R*1.2,z],[R,kn[1],z]];for(let i=0;i<4;i++)K.quad([0,kn[1],z+.007],v[i],v[(i+1)%4],[0,kn[1],z+.007],mix(c,0xffffff,m===M.stone?[0,.25,0,.6][i]:[0,0,.1,.3][i]),m)};dia(.0265,.122,0x7a5a2c,M.bone);dia(.0240,.1232,GO,M.bone);dia(.0150,.128,CY,M.stone)});
 // ---------- arms: a puff, a cuff with a gold stud, a porcelain gauntlet, a mitten
 const sy=Y+d.sh-.18;for(const q of[1,-1]){const h=q>0?B.uL:B.uR,f=h+1,n=h+2,x=q*d.shw,ey=sy-d.ul,wy=ey-d.fl,gp='gau'+(q>0?'L':'R');
  s.p((X,V)=>[B.ch,h,smooth(x*q-.06,x*q-.012,X*q)],K=>{loft(K,[[sy+.030,x-q*.030,0,.018,.028,2],[sy+.022,x-q*.014,0,.036,.042,2],[sy-.0,x,0,.047,.050,2],[sy-.038,x+q*.003,0,.050,.053,2],[sy-.066,x,0,.044,.047,2],[sy-.072,x,0,.034,.036,2]],28,NV,M.cloth,{j:0});K.tube(Array.from({length:49},(_,i)=>{const a=i/48*TAU;return[x+q*.002+Math.sin(a)*.0505,sy-.040+.008*Math.sin(a*7),Math.cos(a)*.0535]}),.0032,5,GO,M.metal)});
  s.p(h,K=>{loft(K,[[sy-.104,x,0,.034,.036,2],[sy-.100,x,0,.042,.044,2],[sy-.074,x,0,.041,.043,2],[sy-.068,x,0,.034,.036,2]],24,W,M.bone,{j:0});bead(K,[x+q*.040,sy-.086,.012],.0085,GO);loft(K,[[ey-.03,x,0,.028,.030,2],[ey+.02,x,0,.029,.031,2],[sy-.095,x,0,.030,.032,2]],18,SK,M.skin,{j:0})});
  s.core(gp,()=>s.p(f,K=>G.INN.limb(K,[x,ey-.006,0],[x,wy+.02,0],.024,CY,3+q)));
  s.part(gp,()=>s.p(f,K=>{tube(K,[[ey-.006,x,0,.032,.034],[ey-.014,x,0,.041,.043],[ey-.060,x,0,.043,.045],[ey-.100,x,0,.043,.045],[ey-.112,x,0,.034,.036]],36,12,I.gaunt,{mat:M.bone,cx:x,rot:q*PI/2,spl:1})}));
  s.p(n,K=>{const c=W;loft(K,[[wy-.066,x-q*.006,.002,.018,.026,2],[wy-.056,x-q*.005,.002,.031,.038,2.1],[wy-.032,x-q*.002,.001,.037,.044,2.1],[wy-.008,x,0,.034,.040,2],[wy+.016,x,0,.026,.029,2]],24,c,M.bone,{cap:2,j:0});clump(K,spl([[x-q*.010,wy-.012,.032],[x-q*.024,wy-.030,.044],[x-q*.036,wy-.048,.036]],8),t=>.0145*Math.pow(Math.sin(PI*(.2+t*.68)),.45),.95,c,c,[q*.3,0,1],{mat:M.bone});for(const z of[-.013,.013])K.tube([[x+q*.030,wy-.036,z],[x+q*.020,wy-.058,z],[x-q*.004,wy-.066,z]],.0018,4,WS,M.bone)})}
 // ---------- head
 const hf=I['hair-fringe'],la=I['hair-long-a'],fx=1.24,cx_=1.50,ZK=1.42,Z0=-.050;s.face={p:FACE.liq,rect:[-.280,y-.0098,.560,.400]};
 s.p(B.hd,K=>{sq(K,1,.010,()=>wide(K,fx,()=>faceHead(K,y,r,SK,HQ,.25)));sq(K,ZK,Z0,()=>wide(K,cx_,()=>{cap(K,y,r,I['hair-cap']);
   // a few broad smooth locks; the outer ones flick out over the ears
   const F=[[.60,1.50,1.50,.120,.050,.10,1.045,.02,.34],[-.60,-1.50,1.50,.120,.050,-.10,1.045,.66,.98],[.34,1.12,1.34,.110,.056,.075,1.075,.34,.66],[-.34,-1.12,1.34,.110,.056,-.075,1.075,.04,.36],[.14,.84,1.10,.040,.034,.050,1.085,.52,.72],[-.14,-.84,1.10,.040,.034,-.050,1.085,.52,.72],[.05,.22,1.08,.075,.024,-.010,1.095,.70,.92],[-.05,-.22,1.08,.075,.024,.010,1.095,.10,.32],[.01,.03,1.10,.115,.032,.010,1.11,.40,.68]];fringe(K,y,r,hf,F);
   const N=[];for(let i=0;i<9;i++){const v=i-4,l=[.05,.10,.14,.10,.17,.12,.15,.09,.05][i];N.push([PI+v*.24,PI+v*.27,1.74,l,.058,v*-.004+(i&1?.012:-.012),1.05+.022*(i%3),(i%3)*.3,(i%3)*.3+.36])}for(const[a0,a1,p1,l,w,sw,out,u0,u1]of N)tress(K,lockP(y,r,{a0,a1,p1,len:l,sw,out,fw:.0,n:20}),t=>w*r*Math.min(1,.35+t*2.4)*Math.pow(1-Math.pow(t,3),.8)+.0004,onSkull(y,r),{T:hf,U:[u0,u1],V:[.0,1],th:.3})}));
  // the pale curls that come round the jaw
  const cx=p=>(514-p)*k_;for(const q of[1,-1]){tress(K,spl([[q*.300,H(840),.060],[q*.306,H(900),.090],[q*.285,H(960),.125],[q*.230,H(1000),.155],[q*.180,H(1025),.170],[q*.168,H(1052),.172],[q*.192,H(1066),.168],[q*.212,H(1050),.165]],36),t=>.040*Math.min(1,.6+t*2)*Math.pow(1-t,.55)+.0004,[q*.4,.1,.9],{T:la,U:q>0?[.05,.45]:[.55,.95],V:[.60,1],th:.45});
   tress(K,spl([[q*.330,H(800),.000],[q*.350,H(880),.020],[q*.345,H(950),.050],[q*.318,H(990),.070],[q*.300,H(985),.080]],24),t=>.036*Math.min(1,.6+t*2)*Math.pow(1-t,.6)+.0004,[q*.8,0,.6],{T:la,U:q>0?[.5,.9]:[.1,.5],V:[.1,.55],th:.4})}
  // band and ruffle, ear to ear
  const bd=Array.from({length:41},(_,i)=>{const a=(i/40*2-1)*1.50,z=.050-.120*Math.pow(Math.abs(a)/1.5,1.6);return[Math.sin(a)*.332,y+.285+Math.cos(a)*.282,z]});band(K,bd,.019,(0,[0,.7,.6]),W,{n:40,m:2,wave:0});K.tube(bd,.0125,8,W,M.cloth);
  for(const z of[.8,-.8])frill(K,bd,t=>{const a=(t*2-1)*1.50;return nz([Math.sin(a),Math.cos(a),z*.10])},[0,.1,z],.076,{wv:9,n:170,amp:.012,T:I.frill,sc:.06,hh:t=>.60+.40*Math.pow(Math.abs(Math.sin(t*9*PI)),.45)});
  // a fluke for a cowlick
  K.tube(spl([[0,y+.520,.060],[0,y+.570,.066],[0,y+.615,.070],[0,y+.655,.070]],14),.012,10,0x4f78e0,M.hair,{rf:t=>.6+.9*Math.sin(t*2.4)});
  for(const q of[1,-1])fin(K,[[0,y+.672,.070],[q*.034,y+.706,.072],[q*.074,y+.726,.074],[q*.106,y+.720,.074],[q*.138,y+.738,.070]],[[0,y+.622,.070],[q*.030,y+.652,.072],[q*.068,y+.662,.074],[q*.108,y+.676,.074],[q*.138,y+.734,.070]],.022,[0,0,1],I.fluke,{n:24})});
 // ---------- fins, a big blue bow on each
 for(const q of[1,-1]){const fp='fin'+(q>0?'L':'R'),o=nz([q*.30,.40,.86]);
  s.p(B.hd,K=>{const e=[q*.352,y+.312,-.030],F1=nz([q*.62,.10,.78]),si=nz([-F1[2],0,F1[0]]);for(const g of[1,-1]){loop(K,e,nz([si[0]*g,.08,si[2]*g]),[0,1,0],F1,.098,.020,.050,.026,BL);band(K,[[e[0],e[1]-.01,e[2]],[e[0]+si[0]*g*.020,e[1]-.070,e[2]+si[2]*g*.020],[e[0]+si[0]*g*.038,e[1]-.135+(g>0?.02:0),e[2]+si[2]*g*.038]],t=>.013+.018*t,F1,0x3466de,{cut:g*.012,wave:.006})}K.sphere?K.sphere(e.map((v,i)=>v+F1[i]*.016),.024,GO,M.metal):bead(K,e.map((v,i)=>v+F1[i]*.016),.024,GO,M.metal,14)});
  s.part(fp,()=>s.p(B.hd,K=>fin(K,[[q*.330,y+.290,-.060],[q*.420,y+.284,-.095],[q*.500,y+.232,-.140],[q*.556,y+.168,-.180],[q*.590,y+.100,-.215]],[[q*.330,y+.150,-.040],[q*.400,y+.128,-.080],[q*.470,y+.112,-.130],[q*.540,y+.116,-.180],[q*.590,y+.092,-.215]],.022,o,I.fin,{n:28})));
  s.core(fp,()=>s.p(B.hd,K=>G.INN.stump(K,[q*.350,y+.235,-.060],[q,.1,-.4],.036,CY,{seed:5+q,wires:4})))}
 // ---------- hair to the hem in big waves, and the tail
 const la_=I['hair-long-a'],lb_=I['hair-long-b'];for(const g of[1,-1]){const c=s.chain({b:B.hd,at:[g*.10,y+.28,-.20],n:6,len:.70,k:g>0?.12:.135,g:1,follow:.35,drag:.9,bend:.84,sway:.02,lim:-.13,up:-.36,rest:[[g*.12,-1,-.36],[g*.12,-1,-.26],[g*.10,-1,-.16],[g*.06,-1,-.10],[0,-1,-.06],[0,-1,-.04]]});
  s.hang(c,K=>{const y0=y+.40,zc=-.085,at=(a,yy,k)=>[Math.sin(a)*.318*k,yy,zc+Math.cos(a)*.300*k],rad=t=>.88+.18*smooth(0,.24,t)+.20*smooth(.40,1,t),A0=1.60;
   surf(K,20,12,(u,v)=>{const a=lerp(PI+g*.02,PI-g*(PI-A0),u);return at(a,y0-.20-v*(.45-.14*u-.03*Math.sin(u*22)),rad(.2+v*.7)-.10-.10*(1-smooth(0,.3,v)))},p=>[p[0],.1,p[2]-zc],{T:la_,V:[.0,.55],mat:M.hair,occ:(u,v)=>.35+.3*v});
   const n=6;for(let j=0;j<2;j++)for(let i=0;i<n;i++){const f=(i+(j?.95:.42))/n;if(f>1.02)continue;const a0=PI-g*f*(PI-A0),L=(.735-.20*Math.pow(f,1.3)-(j?.0:.055)+.03*Math.sin(i*2.3+j)),ph=i*1.25+j*2.1+(g>0?0:.8),P=[],m=22;let a=a0;
    for(let q=0;q<=m;q++){const t=q/m,w=smooth(.18,.50,t);a=a0-g*(.10*t*t*f)+(.105*w)*Math.sin(t*9.2+ph);P.push(at(a,y0-L*t,rad(t)+(j?.035:0)+.05*w*Math.cos(t*9.2+ph)))}
    const e=P[m],dn=nz(sub(P[m],P[m-2])),sg=(Math.cos(9.2+ph)>0?1:-1),T1=[Math.cos(a)*sg,0,-Math.sin(a)*sg],hk=.036+.010*((i+j)%3);for(const[x,d]of[[.55,.55],[1.25,.62],[1.75,.15],[1.70,-.45],[1.25,-.62]])P.push(e.map((v,k)=>v+T1[k]*hk*x+(k===1?-hk*d:0)));
    tress(K,spl(P,44),t=>.066*(1-.18*j)*lerp(.62,1.06,smooth(0,.45,t))*Math.pow(Math.max(0,1-Math.pow(t,2.6)),.75)+.0004,(t,p)=>nz([p[0],.10,p[2]-zc]),{T:(i+j)%2?la_:lb_,U:g>0?[.08+.2*(i%3),.44+.2*(i%3)]:[.56-.2*(i%3),.92-.2*(i%3)],V:[.10,1],th:.26,occ:t=>lerp(.72,1,smooth(.1,.4,t))})}})}
 const yt=.265,zt=-.150,t=s.chain({b:B.hip,at:[0,yt,zt],n:4,len:.50,k:.26,g:.25,follow:.75,drag:.86,sway:.05,lim:-.1,fl:.07,bend:.7,soft:.22,rest:[[.35,-.48,-1],[.75,-.22,-.75],[.95,.30,-.3],[.6,.9,-.05]]}),X=(u,R)=>[yt+.05-u,0,zt,R,R*.94];
 s.part('tail',()=>s.hang(t,K=>{tube(K,[X(-.02,.040),X(.0,.066),X(.1,.068),X(.22,.056),X(.34,.040),X(.45,.026),X(.50,.021)],32,20,I.tail,{cx:0,spl:1,rot:PI});const e=yt+.05-.48,z=zt;for(const q of[1,-1])fin(K,[[0,e+.062,z],[q*.045,e+.030,z],[q*.10,e+.024,z],[q*.16,e-.018,z-.01],[q*.205,e-.105,z-.02]],[[0,e-.045,z],[q*.034,e-.094,z],[q*.085,e-.138,z],[q*.145,e-.142,z-.01],[q*.205,e-.110,z-.02]],.024,[0,0,1],I.fluke,{n:24})}));
 s.core('tail',()=>s.hang(t,K=>{G.INN.limb(K,[0,yt+.01,zt],[0,yt-.16,zt],.042,CY,9);G.INN.stump(K,[0,yt-.15,zt],[0,-1,0],.038,CY,{seed:4,wires:5})}))};
G.CAST.liq={...G.CAST.liq,pack:'liq',dim:{...GD,hip:.31,wst:.13,sh:.285,shw:.108,nk:.223,ul:.140,fl:.135,tl:.10,sl:.10,ank:.08,hw:.062,fat:[0,.05,.14,.15]},scale:1.14,mk:little};
}
