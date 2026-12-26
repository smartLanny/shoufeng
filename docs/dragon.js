// The other half of 珑: the front of a white dragon coiled in cloud, after art/out/long2. Its arms are bones 3-8, the claws are its two weapons,
// and behind the flower on its chest she sits and steers. Colours: tools/dragon.py
'use strict';
{
const{B,M,L,X3,nz,sub,cr,spl,clump,hipY,chY,FACE,loft,headY,mix,surf,tube,tress,port,band,faceHead,ringS,bead,drop,pearls,cap,bangs,arm}=G.GK;
const WH=0xf2edf8,LV=0xc9bfe0,GO=0xe6c898,GD2=0xb98f62,DK=0x3a3648,MD=0x6a6478,CY=0xa8e4ff,INK=0x6e6292;
const DIM={hip:.42,wst:.34,sh:.52,shw:.35,nk:.86,ul:.46,fl:.46,tl:.2,sl:.18,hw:.12,dual:1};
const spiral=t=>{const a=PI*(-1.02+t*3.62),R=lerp(.30,.47,smooth(.0,.45,t))-.03*smooth(.75,1,t),y=lerp(.44,.115,smooth(.0,.80,t));return[Math.sin(a)*R*1.08,y,Math.cos(a)*R-.02]};
const mk=s=>{const d=s.d,Y=chY(s),y=headY(s),hy=d.hip,sy=Y+d.sh-.18,I=G.wearIds('long2');
 // an armour plate: wide at the root, pointed, arched across, its rim drawn on. d down its length, o away from the body
 const pl=(K,p,d,o,len,w,{T=I.plate,cv=.30,lift=.12,back=1,nu=6,nv=8,m=.30}={})=>{d=nz(d);const e=nz(X3(o,d));o=nz(X3(d,e));const W=v=>w*(v<m?lerp(.70,1,Math.sin(v/m*PI/2)):Math.pow(Math.max(0,1-Math.pow((v-m)/(1-m),1.55)),.9)),f=k=>(u,v)=>{const x=u*2-1,h=cv*w*(1-x*x)*(1-.5*v)+lift*len*v*v-k;return[0,1,2].map(i=>p[i]+d[i]*len*v+e[i]*x*W(v)+o[i]*h)};surf(K,nu,nv,f(0),o,{T,mat:M.bone,occ:(u,v)=>.45+.55*smooth(0,.35,v)});if(back)surf(K,3,nv,f(w*.05),o.map(v=>-v),{col:mix(LV,INK,.35),mat:M.bone,occ:()=>.4})};
 // a curved blade seen from both sides, light running up its middle
 const spur=(K,P,w,o,T=I.platec,th=.16)=>{const Q=spl(P,12);for(const g of[1,-1])tress(K,Q,t=>w*Math.pow(Math.max(0,1-Math.pow(t,1.5)),.85)*lerp(.8,1,smooth(0,.2,t))+.0006,o.map(v=>v*g),{T,th,mat:M.bone,occ:t=>.5+.5*smooth(0,.3,t)})};
 const tassel=(K,x,y0,z,k=1)=>{pearls(K,[[x,y0,z],[x,y0-.030*k,z],[x,y0-.055*k,z]],.0045*k,GO,5);K.lathe(x,y0-.098*k,z,[[.0005,0],[.0085*k,.018*k],[.0005,.038*k]],6,CY,M.stone,{cap:false,j:0});bead(K,[x,y0-.103*k,z],.007*k,GO);K.lathe(x,y0-.182*k,z,[[.0115*k,0],[.0125*k,.004*k],[.007*k,.072*k],[.004*k,.078*k]],12,WH,M.bone,{j:0});ringS(K,x,z,y0-.172*k,.003*k,.012*k,.012*k,GO,M.metal,10)};
 // ---------- neck and trunk
 const RW=[[1.60,0,-.02,.070,.082],[1.52,0,-.062,.074,.086],[1.44,0,-.095,.082,.092],[1.36,0,-.100,.092,.102],[1.28,0,-.080,.110,.122],[1.21,0,-.045,.160,.152],[1.13,0,-.018,.235,.192],[1.04,0,-.004,.278,.226],[.94,0,0,.290,.240],[.84,0,0,.276,.232],[.74,0,0,.232,.204],[.64,0,0,.172,.164],[.54,0,0,.132,.140],[.42,0,0,.120,.130],[.2,0,0,.116,.124],[-.02,0,0,.112,.118]],RS=spl(RW,64),ring=h=>{let i=0;while(i<RS.length-2&&RS[i+1][0]>h)i++;const a=RS[i],b=RS[i+1],t=clamp((h-a[0])/(b[0]-a[0]));return a.map((v,k)=>lerp(v,b[k],t))},on=(a,h,out=0)=>{const q=ring(h);return[Math.sin(a)*(q[3]+out),h,q[2]+Math.cos(a)*(q[4]+out)]};
 const sk=(X,V)=>V<Y+.1?[B.hip,B.ch,smooth(hy-.1,Y+.05,V)]:[B.ch,B.hd,smooth(Y+.36,y+.0,V)];
 const dc=.950,DX=.178,DY=.272,dz=(x,h)=>{const k=(h-dc)/DY;return .200+.092*Math.sqrt(Math.max(0,1-.92*((x/DX)*(x/DX)+k*k)))-(k>0?.095:.045)*k*k},E=(x,h)=>hyp(x/DX,(h-dc)/DY);
 s.p(sk,K=>{const b=K.single,i0=b.ix.length;tube(K,RW,48,64,I.scale,{mat:M.bone,V:[0,.875],cx:0,occ:(u,v)=>.75+.25*Math.abs(u*2-1)});
  // no skin where the door is
  const keep=[];for(let i=i0;i<b.ix.length;i+=3){const t=[b.ix[i],b.ix[i+1],b.ix[i+2]];if(!t.every(v=>b.p[v*3+2]>0&&E(b.p[v*3],b.p[v*3+1])<.97))keep.push(...t)}b.ix.length=i0;for(const v of keep)b.ix.push(v);
  // chevrons down the throat and under the door
  const chev=(h0,len,A,lift,k)=>surf(K,14,6,(u,v)=>{const a=(u*2-1)*A,h=h0-len*v*(1-.55*Math.abs(u*2-1)),p=on(a,h,.006+lift*v+.010*(1-Math.pow(Math.abs(u*2-1),2)));return p},p=>[p[0],-.1,.5],{T:I.plate,mat:M.bone,occ:(u,v)=>.45+.55*smooth(0,.4,v)});
  for(let i=8;i>=0;i--)chev(1.545-i*.040,.080,.78+i*.012,.012+.001*i,i);for(let i=6;i>=0;i--)chev(.665-i*.070,.125,.72,.014,i);
  // cables between the chevrons and the scales
  for(const q of[1,-1]){for(const[a,c,m]of[[.86,DK,M.metal],[1.0,CY,M.glow],[1.13,DK,M.metal]])K.tube(Array.from({length:18},(_,i)=>on(q*a,1.455-i*.0150,.004)),.0075,6,c,m);for(const[a,c,m]of[[.80,DK,M.metal],[.92,CY,M.glow]])K.tube(Array.from({length:14},(_,i)=>on(q*a,.64-i*.03,.005)),.009,6,c,m)}
  // swept plates down both sides of the neck, longer toward the shoulders
  for(const q of[1,-1])for(let i=0;i<8;i++){const h=1.515-i*.040,t=i/7,a=q*lerp(1.28,1.18,t);pl(K,on(a,h,-.004),[q*lerp(.42,.95,t),-.86,-.10],[q*.75,.45,.55],lerp(.105,.225,t),lerp(.026,.043,t),{T:I.platec,lift:.16});if(i%2)pl(K,on(q*2.05,h-.01,-.004),[q*.45,-.85,-.35],[q*.6,.3,-.7],lerp(.11,.2,t),lerp(.034,.050,t))}
  // a collar over the shoulders and long flank plates down to the waist
  for(const q of[1,-1]){for(let i=0;i<4;i++)pl(K,on(q*(.62+i*.36),1.215-.010*i,.0),[q*(.55+.18*i),-.72,.52-.36*i],[q*(.3+.2*i),.55,.7-.38*i],.17+.012*i,.054);
   for(let r=0;r<3;r++)for(let i=0;i<4;i++){const h=.80-r*.085,a=q*(.92+i*.52+(r&1)*.24);pl(K,on(a,h,.002),[-q*Math.sin(Math.abs(a))*.30,-1,-Math.cos(a)*.28],[Math.sin(a),.12,Math.cos(a)],.165,.046,{lift:.05})}
   K.tube([on(q*1.3,.83,.02),on(q*1.3,.80,.045)],.006,6,GO,M.metal);tassel(K,on(q*1.3,.80,.045)[0],.80,on(q*1.3,.80,.045)[2],.85)}
  // fins down the spine
  for(let i=0;i<9;i++){const h=1.30-i*.092,t=i/8,p=on(PI,h,-.012),l=lerp(.125,.175,Math.sin(t*PI)),u=lerp(.9,.55,t);spur(K,[p,[0,p[1]+l*.34*u,p[2]-l*.52],[0,p[1]+l*.98*u,p[2]-l*.92],[0,p[1]+l*1.35*u,p[2]-l*1.02]],.040,[1,0,0])}});
 // ---------- the frame of the door, and the seat behind it
 const rim=(k,out)=>Array.from({length:49},(_,i)=>{const a=i/48*TAU,x=Math.sin(a)*DX*k,h=dc+Math.cos(a)*DY*k;return[x,h,dz(x*.995/k,dc+(h-dc)*.995/k)+out]});
 s.p(sk,K=>{K.tube(rim(1.05,.006),.0140,8,GO,M.metal);K.tube(rim(.985,.010),.0055,8,CY,M.glow);
  surf(K,28,12,(u,v)=>{const a=u*TAU,k=1-v,x=Math.sin(a)*DX*k,h=dc+Math.cos(a)*DY*k;return[x,h,dz(Math.sin(a)*DX,dc+Math.cos(a)*DY)*(k*k)+(1-k*k)*.045-.004]},[0,0,1],{wrap:1,col:DK,mat:M.metal,occ:(u,v)=>lerp(.7,.25,v)});
  for(const q of[1,-1])for(let i=0;i<4;i++){const a=q*(.42+i*.52),P=[.60,.90].map(k=>{const x=Math.sin(a)*DX*k,h=dc+Math.cos(a)*DY*k;return[x,h,dz(Math.sin(a)*DX,dc+Math.cos(a)*DY)*(k*k)+(1-k*k)*.045+.006]});K.tube(P,.0052,6,CY,M.glow,{cap:1})}
  for(const q of[1,-1]){const p=[q*DX*1.06,dc,dz(DX,dc)+.004];K.box(p[0],p[1]-.032,p[2],.034,.064,.016,GO,M.metal,{j:0});K.tube([[p[0]-q*.006,p[1]-.036,p[2]+.012],[p[0]-q*.006,p[1]+.036,p[2]+.012]],.0062,8,GD2,M.metal,{cap:1})}});
 s.part('plate',()=>s.p(sk,K=>{surf(K,40,14,(u,v)=>{const a=u*TAU,k=v,x=Math.sin(a)*DX*k,h=dc+Math.cos(a)*DY*k;return[x,h,dz(x,h)+.004]},[0,0,1],{T:0,wrap:1,mat:M.bone,col:0xffffff});const b=K.single,n=41*15,n0=b.n-n;for(let i=n0;i<b.n;i++){b.l[i*4]=clamp(.5+b.p[i*3]/DX*.470)*255;b.l[i*4+1]=clamp(.5+(b.p[i*3+1]-dc)/DY*.478)*255;b.l[i*4+2]=I.door}
  // petals that stand off the picture
  const pt=(a,k0,len,w)=>{const x=Math.sin(a)*DX*k0,h=dc+Math.cos(a)*DY*k0*.72;pl(K,[x,h,dz(x,h)+.006],[Math.sin(a),Math.cos(a)*1.1,-.06],[Math.sin(a)*.22,Math.cos(a)*.12,1],len,w,{T:I.plate,lift:.20,cv:.22,back:0,nv:6,m:.5})};
  for(let i=0;i<14;i++)pt(i/14*TAU+.22,.34,.082,.026);for(let i=0;i<10;i++)pt(i/10*TAU,.10,.074,.022);
  const z=dz(0,dc)+.022;for(const[a,l]of[[0,.044],[PI,.044],[PI/2,.030],[-PI/2,.030]])clump(K,[[0,dc,z],[Math.sin(a)*l*.5,dc+Math.cos(a)*l*.5,z+.004],[Math.sin(a)*l,dc+Math.cos(a)*l,z-.004]],t=>.012*(1-t)+.001,.6,GO,GO,[0,0,1],{mat:M.metal});K.lathe(0,dc-.020,z+.004,[[.0005,0],[.0125,.020],[.0005,.040]],6,CY,M.stone,{cap:false,j:0})}));
 s.core('plate',()=>s.p(sk,K=>{const zc=.120,r=.34,yc=1.035,by=.70;
  K.box(0,.86,zc-.052,.13,.24,.02,0x2c2936,M.metal,{j:0,tp:.7});for(const q of[1,-1]){K.box(q*.082,.845,zc+.035,.022,.016,.10,MD,M.metal,{j:0});K.box(q*.082,.72,zc+.05,.020,.125,.030,DK,M.metal,{j:0});K.box(q*.082,.74,zc+.067,.008,.085,.004,CY,M.glow,{j:0})}
  tube(K,[[.905,0,zc,.031,.026],[.875,0,zc+.012,.042,.036],[.845,0,zc+.030,.052,.052],[.81,0,zc+.046,.058,.060],[.76,0,zc+.050,.070,.060],[by,0,zc+.050,.094,.064]],40,20,0,{col:WH,mat:M.cloth,add:(a,v)=>.007*v*Math.sin(a*9)});K.tube(Array.from({length:41},(_,i)=>{const a=i/40*TAU;return[Math.sin(a)*(.094+.007*Math.sin(a*9)),by+.002,zc+.050+Math.cos(a)*(.064+.007*Math.sin(a*9))]}),.0022,5,GO,M.metal);
  tube(K,[[1.035,0,zc,.011,.011],[1.018,0,zc,.013,.013],[1.005,0,zc,.036,.022],[.985,0,zc+.002,.041,.028],[.955,0,zc+.004,.036,.029],[.925,0,zc,.027,.022],[.900,0,zc,.032,.026]],28,20,0,{col:WH,mat:M.cloth});ringS(K,0,zc,.922,.006,.0285,.0235,GO,M.metal,20);bead(K,[0,1.004,zc+.026],.0055,CY,M.stone);
  for(const q of[1,-1]){K.tube(spl([[q*.040,.998,zc],[q*.066,.940,zc+.004],[q*.076,.892,zc+.018],[q*.080,.868,zc+.062]],12),.0105,8,WH,M.bone,{rf:t=>1-t*.3,cap:1});for(let i=0;i<3;i++)pl(K,[q*(.038+.010*i),1.006-.020*i,zc+.006],[q*.7,-.7,.1],[q*.5,.6,.5],.040,.017,{back:0,nv:5,nu:4});tress(K,spl([[q*.030,1.10,zc-.004],[q*.044,1.02,zc+.020],[q*.050,.93,zc+.034],[q*.040,.83,zc+.056]],12),t=>.013*(1-t*t)+.0006,[q*.3,0,1],{T:I.mane,U:[.2,.6]})}
  const b=K.single,n0=b.n;faceHead(K,yc,r,0xffe9e4);cap(K,yc,r,I.mane);bangs(K,yc,r,I.mane);for(let i=n0;i<b.n;i++)b.p[i*3+2]+=zc+.004;
  for(const q of[1,-1])K.tube(spl([[q*.026,yc+.080,zc-.004],[q*.044,yc+.098,zc-.012],[q*.058,yc+.088,zc-.02],[q*.064,yc+.098,zc-.022]],10),.0065,8,WH,M.bone,{rf:t=>1-t*.8,cap:1})}));
 // ---------- shoulders and arms
 for(const q of[1,-1]){const h=q>0?B.uL:B.uR,x=q*d.shw,ey=sy-d.ul,wy=ey-d.fl;
  s.p(h,K=>{K.tube([[x-q*.13,sy+.0,-.01],[x,sy-.03,0],[x,ey,0]],.046,12,DK,M.metal);for(const[a,b]of[[.03,.024],[-.03,.02]])K.tube([[x-q*.02,sy-.05,a*1.5],[x-q*.035,ey+.05,a*1.4]],.009,6,b>.022?CY:MD,b>.022?M.glow:M.metal);
   tube(K,[[sy+.055,x-q*.02,-.005,.040,.050],[sy+.02,x,-.005,.088,.098],[sy-.08,x+q*.006,0,.092,.102],[sy-.20,x+q*.004,0,.078,.086],[ey+.075,x,0,.060,.066]],24,14,I.scale,{mat:M.bone,U:[0,.5],V:[0,.375],cx:x});
   for(let i=4;i>=0;i--){const Yy=sy+.045-i*.078,k=1-.09*i;for(const[ax,az,o]of[[1,.0,1],[.62,.78,.92],[.62,-.78,.92]]){const w=.078*k*o;pl(K,[x+q*ax*.066*k,Yy-(o<1?.022:0),az*.076*k],[q*(.30+.10*(i===0)),-1,az*.12],[q*ax,.22,az],.170*k*(i===0?1.18:1),w,{lift:.20,cv:.34})}}
   for(const z of[.062,-.062])pl(K,[x+q*.01,sy+.085,z*.6],[q*.95,-.42,z*3],[q*.3,1,z*4],.155,.066,{lift:-.10})});
  s.part(q>0?'clawL':'clawR',()=>{s.p(h+1,K=>{for(const g of[1,-1])port(K,x,ey,g*.028,.042,[0,0,g],{rim:MD,seat:DK,lamp:CY,d:.026});
    tube(K,[[ey-.045,x,0,.048,.054],[ey-.10,x,0,.074,.084],[ey-.18,x,0,.072,.082],[ey-.30,x,0,.054,.060],[wy+.055,x,0,.042,.046]],24,14,I.scale,{mat:M.bone,U:[0,.5],V:[0,.375],cx:x});
    for(let i=3;i>=0;i--){const Yy=ey-.052-i*.082,k=1-.13*i;for(const[ax,az,o]of[[1,0,1],[-.45,.9,.8],[.5,.86,.95],[.5,-.86,.95],[-.45,-.9,.8]])pl(K,[x+q*ax*.052*k,Yy,az*.060*k],[q*ax*.16,-1,az*.14],[q*ax,.15,az],.165*k,.056*k*o,{lift:.13,cv:.36,T:i===1&&ax===1?I.platec:I.plate})}
    for(const[a,z]of[[.9,.45],[.9,-.45],[1.1,0]])pl(K,[x+q*.036*a,ey-.045,z*.075],[q*.42*a,.90,z*.5],[q,.0,z],.115,.036,{lift:.05});ringS(K,x,0,wy+.052,.016,.047,.051,GO,M.metal,20)});
   s.p(q>0?B.x2:B.w,K=>{// a hand of five, every joint a dark bead between white shells
    K.tube([[0,-.075,0],[0,.02,0]],.034,12,DK,M.metal,{cap:1});for(const z of[.026,-.026])K.tube([[.02,-.07,z],[.026,.03,z]],.008,6,CY,M.glow);loft(K,[[-.030,0,0,.046,.056,2.2],[.03,0,0,.060,.088,2.3],[.095,0,0,.050,.096,2.3],[.118,0,0,.034,.084,2.3]],18,LV,M.bone,{cap:2,j:0});
    for(const g of[1,-1])for(const[z,l,w]of[[.046,.135,.045],[-.046,.135,.045],[0,.155,.050]])pl(K,[g*.044,-.040,z],[g*.05,1,z*.9],[g,.1,z*3],l,w,{lift:.03,cv:.3});
    const fg=(P,k)=>{const Q=spl(P,16),seg=(a,b,w)=>{const S=Q.slice(a,b+1);for(const g of[1,-1])tress(K,S,t=>w*k*(1-.22*t)*(.90+.1*Math.sin(PI*t)),[g,0,0],{T:I.plate,V:[.45,1],th:.86,mat:M.bone,occ:()=>1})};K.tube(Q.slice(0,12),.0135*k,8,DK,M.metal);for(const j of[0,5,10])bead(K,Q[j],.0205*k,MD,M.metal,10);seg(1,4,.030);seg(6,9,.027);
     const c=Q.slice(10);for(const g of[1,-1])tress(K,c,t=>.0265*k*Math.pow(1-t,.8)+.0005,[g,0,0],{T:I.platec,th:.7,mat:M.bone,V:[.0,1]});};
    for(const[z,l,sp,k]of[[-.082,.38,1.55,.95],[-.028,.45,1.5,1.05],[.028,.45,1.5,1.05],[.082,.38,1.55,.95]])fg([[0,.095,z],[.040,.095+l*.34,z*sp],[.012,.095+l*.70,z*sp*1.12],[-.090,.095+l*1.02,z*sp*1.02]],k);
    fg([[-.030,.010,0],[-.105,.070,0],[-.135,.165,0],[-.105,.285,0]],.95)})})}
 // ---------- the head: a long wedge under a crown of plates
 const sec=[[-.15,.135,.060,.060],[-.08,.150,.098,.092],[.02,.146,.106,.098],[.11,.122,.096,.084],[.19,.094,.074,.064],[.28,.070,.056,.046],[.36,.054,.047,.037],[.415,.043,.038,.029],[.442,.034,.012,.010]],at=z=>{const v=clamp((z+.15)/.592);let i=0;while(i<sec.length-2&&sec[i+1][0]<z)i++;const a=sec[i],b=sec[i+1],t=clamp((z-a[0])/(b[0]-a[0]));return a.map((q,k)=>lerp(q,b[k],t))},hd=(a,z,o=0)=>{const q=at(z);return[Math.sin(a)*(q[2]+o),y+q[1]+Math.cos(a)*(q[3]+o),z]},hn=(a,z)=>nz([Math.sin(a),Math.cos(a),.25]);
 s.p(B.hd,K=>{surf(K,32,36,(u,v)=>{const q=cr(sec,v),a=(u-.5)*TAU;return[Math.sin(a)*q[2],y+q[1]+Math.cos(a)*q[3]*(Math.cos(a)<0?.80:1),q[0]]},p=>{const q=at(p[2]);return[p[0],p[1]-y-q[1],p[2]>.42?.1:0]},{wrap:1,T:I.scale,U:[0,.75],V:[.5,0],mat:M.bone});
  // smooth bridge from brow to nose, drawn as three long shields
  for(const[z0,z1,w]of[[.12,.300,.046],[.215,.375,.038],[.300,.432,.030]])surf(K,8,8,(u,v)=>{const z=lerp(z0,z1,v),a=(u*2-1)*w/.055*(v<.5?1:Math.pow(1-Math.pow((v-.5)*2,2),.5)+.02);return hd(a*.9,z,.004+.005*(1-(u*2-1)**2)+.004*v)},[0,1,.25],{T:I.plate,mat:M.bone});
  // jaw, lips and nostrils
  const jw=[[-.06,.066,.074,.040],[.06,.052,.070,.036],[.18,.030,.050,.029],[.30,.016,.036,.022],[.385,.010,.027,.017],[.412,.010,.006,.005]];surf(K,20,20,(u,v)=>{const q=cr(jw,v),a=u*TAU;return[Math.sin(a)*q[2],y+q[1]+Math.cos(a)*q[3],q[0]]},p=>{const v=clamp((p[2]+.06)/.472),q=cr(jw,v);return[p[0],p[1]-y-q[1],0]},{wrap:1,col:WH,mat:M.bone});
  for(const q of[1,-1]){K.tube(spl([[q*.040,y+.024,.400],[q*.044,y+.030,.33],[q*.058,y+.044,.23],[q*.084,y+.072,.12]],14),.0020,6,INK,M.cloth);clump(K,[[q*.021,y+.062,.424],[q*.028,y+.066,.405],[q*.034,y+.060,.385]],t=>.0085*Math.sin(PI*(.1+t*.8)),.4,DK,DK,[q*.4,.7,.5],{mat:M.metal});for(const z of[.375,.345])K.lathe(q*(.036+(.375-z)*.2),y-.002,z,[[.0008,0],[.0062,.024]],6,0xffffff,M.bone,{cap:false,j:0});
   // eye: a gold almond with a slit, dark lid line, brow plate over it
   const e=[q*.099,y+.132,.150],D=nz([-q*.40,-.24,.88]),O=nz([q*.78,.22,.52]);clump(K,[-1,-.5,0,.5,1].map(t=>[0,1,2].map(k=>e[k]+D[k]*t*.046)),t=>.0175*Math.sin(PI*(.06+t*.88))+.001,.55,DK,DK,O,{mat:M.cloth});clump(K,[-1,-.5,0,.5,1].map(t=>[0,1,2].map(k=>e[k]+D[k]*t*.034+O[k]*.0075)),t=>.0098*Math.sin(PI*(.08+t*.84))+.001,.55,0xe0b458,0xffeaa8,O,{mat:M.stone});clump(K,[-1,0,1].map(t=>[e[0]+O[0]*.0155,e[1]+t*.0110,e[2]+O[2]*.0155]),t=>.0030*Math.sin(PI*(.1+t*.8)),.5,DK,DK,O,{mat:M.cloth});
   pl(K,hd(q*.50,.225,.002),[q*.62,.44,-.90],[q*.35,1,.35],.215,.036,{lift:.02,cv:.4});pl(K,hd(q*.80,.215,.010),[q*.52,.50,-.95],[q*.75,.72,.25],.215,.023,{lift:.05,cv:.4});
   // cheeks: swept back, points out
   for(let i=0;i<5;i++)pl(K,hd(q*(1.72+.13*i),.085-.030*i,-.004),[q*(.80-.05*i),.24-.28*i,-1],[q,.1-.1*i,.5],.165-.010*i,.028,{lift:.10,cv:.4,T:i===1?I.platec:I.plate});
   for(let i=0;i<3;i++)pl(K,hd(q*(1.9+.2*i),.02,-.004),[q*(.40),-.55-.2*i,-.6],[q*.8,-.2,.4],.13,.027,{lift:.10});
   // ears
   pl(K,[q*.088,y+.185,-.02],[q*1.0,.62,-.62],[q*.15,.4,1],.225,.046,{T:I.platec,lift:.03,cv:.35});pl(K,[q*.095,y+.150,-.03],[q*1.0,.18,-.75],[q*.2,.5,1],.185,.037,{T:I.platec,lift:.05,cv:.35});
   for(let i=0;i<3;i++)pl(K,hd(q*(.20+.32*i),.05-.05*i,.002),[q*(.10+.30*i),.62,-.72],[q*.4,.55,.8],.15,.040,{lift:.04})}
  // the crown and its stone
  for(const[x,l,w,z]of[[0,.255,.040,.03],[.045,.215,.034,.01],[-.045,.215,.034,.01],[.085,.165,.030,-.03],[-.085,.165,.030,-.03]])pl(K,[x*.7,y+.215,z],[x*2.2,1,-.42],[x,.40,1],l,w,{lift:-.03,cv:.35});
  pl(K,hd(0,.200,.006),[0,.70,-.80],[0,.8,.7],.165,.030,{lift:.02,cv:.3});{const c=[0,y+.232,.118],D=nz([0,.70,-.62]),O=nz([0,.62,.70]),k=(l)=>[-1,-.5,0,.5,1].map(t=>[0,1,2].map(i=>c[i]+D[i]*t*l));clump(K,k(.066).map(p=>p.map((v,i)=>v+O[i]*.004)),t=>.027*(1-Math.abs(t*2-1))+.001,.5,GO,GO,O,{mat:M.metal});clump(K,k(.048).map(p=>p.map((v,i)=>v+O[i]*.012)),t=>.0185*(1-Math.abs(t*2-1))+.001,.6,CY,0xe8faff,O,{mat:M.glow})}
  // mane
  const R=RNG(41);for(const q of[1,-1])for(let i=0;i<34;i++){const f=i/33,row=i%3,a=q*lerp(.12,2.35,f),q0=at(-.10),p=[Math.sin(a)*q0[2]*.9,y+q0[1]+Math.cos(a)*q0[3]*.9,-.07-.03*row],l=lerp(.32,.56,Math.sin(f*PI))*(.72+.5*R()),o=nz([Math.sin(a),Math.cos(a)*.8,-.5]),dn=lerp(-.25,.95,f);
    const P=spl([p,[p[0]+o[0]*l*.30,p[1]+o[1]*l*.28,p[2]-l*.34],[p[0]+o[0]*l*.52,p[1]+o[1]*l*.28-l*dn*.25,p[2]-l*(.66-.18*f)],[p[0]+o[0]*l*(.62+.2*R()),p[1]+o[1]*l*.1-l*dn*.72,p[2]-l*(.92-.42*f)]],14);const u=R()*.6;tress(K,P,t=>.040*(.8+.35*Math.sin(t*3))*Math.pow(1-t*t,.75)+.0005,o,{T:I.mane,U:[u,u+.36],V:[.0,1],th:.34,occ:t=>.3+.7*smooth(0,.45,t)})}
  for(const x of[-.018,.018])tress(K,spl([[x,y-.012,.375],[x*1.6,y-.050,.372],[x*1.2,y-.095,.350]],8),t=>.010*(1-t)+.0004,[0,0,1],{T:I.mane,U:[.3,.5]})});
 for(const q of[1,-1])s.part(q>0?'hornL':'hornR',()=>s.p(B.hd,K=>{const P=spl([[q*.055,y+.200,-.005],[q*.115,y+.300,-.090],[q*.205,y+.345,-.205],[q*.295,y+.310,-.320],[q*.360,y+.215,-.420],[q*.425,y+.125,-.525],[q*.500,y+.105,-.590]],40),W=t=>.056*lerp(1,.80,smooth(0,.6,t))*Math.pow(Math.max(0,1-Math.pow(clamp((t-.45)/.55),1.35)),.9)+.0008;for(const g of[1,-1])tress(K,P,W,(t,p)=>[q*.25*g,.75*g,.6*g],{T:I.scale,U:[0,.335],V:[0,.625],th:.96,mat:M.bone,occ:t=>.6+.4*smooth(0,.2,t)});
  for(const i of[19,23,27]){const p=P[i],o=nz(sub(P[i+1],P[i-1]));for(const[a,r]of[[-.007,1.12],[.004,1.18],[.014,1.12]])K.tube([a-.004,a+.004].map(e=>p.map((v,k)=>v+o[k]*e)),W(i/40)*r,16,GO,M.metal,{cap:1})}
  const a=P[23],b=P[27];tassel(K,a[0],a[1]-.045,a[2],.95);tassel(K,b[0],b[1]-.038,b[2],1.15);pearls(K,Array.from({length:7},(_,i)=>{const t=i/6;return[lerp(a[0],q*.13,t),lerp(a[1]-.06,y+.16,t)-.05*Math.sin(t*PI),lerp(a[2],-.06,t)]}),.0034,MD)}));
 // ---------- whiskers of light
 for(const q of[1,-1]){const at0=[q*.040,y+.035,.385],len=.86,c=s.chain({b:B.hd,at:at0,n:6,len,k:.2,g:.1,follow:.5,drag:.84,sway:.05,keep:0,bend:.32,fl:.04,rest:[[q*1,-.25,.10],[q*1,-.30,-.35],[q*1,.05,-.70],[q*.9,.30,-.80],[q*.7,-.15,-.80],[q*.25,-1,-.35]]});s.hang(c,K=>{K.tube(Array.from({length:30},(_,i)=>[at0[0],at0[1]-i/29*len*.86,at0[2]]),.0098,8,CY,M.glow,{rf:t=>1-t*.35});tassel(K,at0[0],at0[1]-len*.845,at0[2],1.05)})}
 // ---------- the coil it rises from
 {const N=150,P=Array.from({length:N+1},(_,i)=>spiral(i/N)),Rr=t=>lerp(.122,.142,smooth(0,.25,t))*lerp(1,.44,smooth(.45,1,t));
  const fr=i=>{const T=nz(sub(P[Math.min(N,i+1)],P[Math.max(0,i-1)])),S=nz(X3([0,1,0],T)),U=nz(X3(T,S));return[T,S,U]};
  s.p(B.hip,K=>{surf(K,28,N,(u,v)=>{const i=Math.round(v*N),t=i/N,[T,S,U]=fr(i),a=(u-.5)*TAU,r=Rr(t);return[0,1,2].map(k=>P[i][k]+(S[k]*Math.sin(a)*1.04+U[k]*Math.cos(a))*r)},(p,u,v)=>{const i=Math.round(v*N),[T,S,U]=fr(i),a=(u-.5)*TAU;return S.map((q,k)=>q*Math.sin(a)+U[k]*Math.cos(a))},{T:I.coil,wrap:1,mat:M.bone,V:[0,1]});
   for(let i=8;i<96;i+=7){const t=i/N,[T,S,U]=fr(i),r=Rr(t),p=P[i].map((v,k)=>v+U[k]*r*.93),l=.125*(1-.35*t);spur(K,[p,p.map((v,k)=>v+U[k]*l*.45+T[k]*l*.32),p.map((v,k)=>v+U[k]*l*.98+T[k]*l*.85)],.034,S)}
   const[T,S,U]=fr(N),e=P[N];for(let i=0;i<9;i++){const g=i%2?1:-1,k=i/8,w=.52*(k*2-1);pl(K,e.map((v,j)=>v-T[j]*.05+S[j]*w*.05),[0,1,2].map(j=>T[j]*1+S[j]*w*1.1+U[j]*(.05+.30*(1-Math.abs(w)))*g*.6),[0,1,2].map(j=>U[j]*(g>0?1:.9)+S[j]*w*.4),lerp(.34,.20,Math.abs(w)*1.6),.036,{T:I.platec,lift:.10,cv:.2})}})}
 s.face={p:{...FACE.long,id:'long'},rect:[-.209/2*.34,1.035-.006*.34,.209*.34,.236*.34]};
 return y+.62};
const SH=[],st=(P,O,r)=>(s,j,l)=>s.p(B.hd,K=>{for(const p of P)G.frameStub(K,[p[0],j.hd+p[1],p[2]],O,r,l)});
const armF=q=>(s,j,l)=>{const x=q*j.d.shw;s.p(q>0?B.fL:B.fR,K=>G.frameBone(K,[x,j.ey-.02,0],[x,j.wy+.02,0],.05,l,q));s.p(q>0?B.x2:B.w,K=>G.frameStub(K,[0,.02,0],[0,1,0],.05,l))};
Object.assign(G.CAST.long2,{dim:DIM,mk,burn:{hornL:.22,hornR:.22},pack:'long2',parts:null,frames:{clawR:armF(-1),clawL:armF(1),hornL:st([[.075,.225,-.03]],[.5,.8,-.7],.04),hornR:st([[-.075,.225,-.03]],[-.5,.8,-.7],.04)}});
}
