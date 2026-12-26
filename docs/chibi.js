// The power-saving shell: Ming in a padded whale suit, two and a half heads tall. After the sheet in art/out/liq
'use strict';
{
const{B,M,X3,nz,sub,spl,clump,hipY,chY,GD,FACE,loft,surf,tube,tress,frill,port,fin,loop,band,wide,faceHead,fringe}=G.GK;
const NV=0x454896,ND=0x34367c,W=0xf3edf0,WS=0xcfc6d6,GR=0x6d6a78,GD2=0x4a4854,CY=0x22d0f4,GO=0xd9b068,SKN=0xfbe6df,IK=0x1c1d4a;
const HQ=[[0,.012,.060,.03],[.006,.036,.074,.016],[.02,.060,.0845,-.004],[.045,.0795,.0905,-.034],[.08,.0905,.093,-.062],[.115,.0945,.0935,-.082],[.145,.095,.0955,-.095],[.175,.092,.0965,-.1],[.205,.083,.093,-.097],[.235,.065,.078,-.082],[.257,.04,.05,-.055],[.268,.004,.004,-.012]];
const mk=s=>{const d=s.d,hy=d.hip,Y=chY(s),I=G.wearIds('liq'),y=.862,r=1.5,fx=1.36,zf=.03;
 const shift=(K,z,fn)=>{const b=K.single,n0=b.n;fn();for(let i=n0;i<b.n;i++)b.p[i*3+2]+=z};
 // ---------- the suit: a fat pear, belly forward
 const BR=[[.835,0,-.005,.10,.095],[.80,0,.0,.15,.135],[.74,0,.006,.198,.172],[.655,0,.012,.25,.215],[.56,0,.012,.297,.247],[.465,0,.006,.32,.26],[.375,0,-.002,.312,.252],[.295,0,-.008,.268,.22],[.225,0,-.01,.185,.155],[.19,0,-.01,.06,.055]];
 s.p((X,V)=>[B.ch,B.hip,smooth(.70,.42,V)],K=>tube(K,BR,96,40,I.body,{cx:0,spl:1,g:(a,v)=>1+.006*Math.sin(a*5+v*9)}));
 // ---------- legs: a puffed cuff, then a fat boot
 for(const q of[1,-1]){const h=q>0?B.tL:B.tR,x=q*d.hw;s.p((X,V)=>[B.hip,h,smooth(.33,.24,V)],K=>tube(K,[[.33,x,-.004,.075,.08],[.285,x,-.004,.105,.108],[.225,x,-.004,.108,.112],[.18,x,-.004,.094,.098],[.168,x,-.004,.08,.084]],48,12,I.leg,{cx:x,spl:1,g:(a,v)=>1+.018*Math.sin(a*9)*Math.sin(PI*v)}));
  s.p((X,V)=>[h+2,h+1,smooth(.09,.15,V)],K=>{tube(K,[[.178,x,.0,.07,.074],[.176,x,.0,.082,.086],[.158,x,.0,.084,.088],[.148,x,.0,.078,.083],[.11,x,.006,.08,.09],[.06,x,.016,.088,.106],[.03,x,.022,.091,.114]],40,14,I.boot,{mat:M.bone,cx:x});
   loft(K,[[0,x,.022,.090,.114,2.3],[.004,x,.022,.095,.12,2.3],[.026,x,.022,.095,.12,2.3],[.032,x,.022,.090,.114,2.3]],36,ND,M.bone,{cap:2,j:0});const e=[[x+q*.0+.089,.075,.04]];clump(K,spl([[x-.088,.052,.045],[x-.06,.075,.095],[x,.083,.119],[x+.06,.075,.095],[x+.088,.052,.045]],14),()=>.0024,.8,0x5b4a66,0x5b4a66,(t,p)=>nz([p[0]-x,.3,p[2]]),{mat:0})})}
 // ---------- arms: puff, white ring, grey joint, a stout white forearm, mitten fingers
 const sy=Y+d.sh-.18;for(const q of[1,-1]){const h=q>0?B.uL:B.uR,f=h+1,n=h+2,x=q*d.shw,ey=sy-d.ul,wy=ey-d.fl;
  s.p((X,V)=>[B.ch,h,smooth(x*q-.10,x*q-.02,X*q)],K=>{tube(K,[[sy+.052,x-q*.05,0,.03,.045],[sy+.036,x-q*.03,0,.055,.066],[sy+.0,x-q*.006,0,.070,.078],[sy-.04,x,0,.072,.079],[sy-.072,x,0,.066,.072],[sy-.08,x,0,.05,.054]],44,16,I.sleeve,{cx:x,spl:1})});
  s.p(h,K=>{ringS(K,x,sy-.09,.034,.056,.06,W);ringS(K,x,ey+.02,.03,.043,.046,GR);ringS(K,x,ey+.0,.012,.047,.05,GD2)});
  s.p(f,K=>{tube(K,[[ey-.006,x,0,.044,.047],[ey-.014,x,0,.056,.06],[ey-.06,x,0,.062,.067],[ey-.1,x,0,.056,.06],[ey-.114,x,0,.046,.049]],40,14,I.gaunt,{mat:M.bone,cx:x,mir:q<0,spl:1});ringS(K,x,wy+.026,.034,.053,.057,GR);for(let i=0;i<9;i++){const a=i/9*TAU;K.box(x+Math.sin(a)*.052,wy+.017,Math.cos(a)*.056,.016,.018,.016,WS,M.bone,{j:0})}});
  s.p(n,K=>{const c=0xf0e8ec,ln=0x5b4a66;loft(K,[[wy-.064,x-q*.004,.002,.024,.04,2.3],[wy-.035,x,.0,.031,.047,2.3],[wy-.005,x,0,.029,.042,2.1],[wy+.012,x,0,.026,.034,2]],24,c,M.bone,{cap:2,j:0});
   for(let i=0;i<4;i++){const z=(i-1.5)*.0205,l=[.9,1.05,1.02,.88][i];clump(K,spl([[x-q*.0,wy-.05,z],[x-q*.008,wy-.05-.036*l,z*1.03],[x-q*.027,wy-.05-.05*l,z*1.02],[x-q*.042,wy-.05-.03*l,z]],10),t=>.0125*Math.pow(Math.sin(PI*(.14+t*.72)),.4),.95,c,c,[q,0,0],{mat:M.bone})}
   clump(K,spl([[x-q*.004,wy-.02,.034],[x-q*.018,wy-.045,.05],[x-q*.034,wy-.066,.042],[x-q*.04,wy-.08,.03]],9),t=>.0135*Math.pow(Math.sin(PI*(.16+t*.7)),.4),.95,c,c,[q*.3,0,1],{mat:M.bone})})}
 // ---------- bow under the chin with its stone
 s.p(B.ch,K=>{const R=Array.from({length:33},(_,i)=>{const a=i/32*TAU;return[Math.sin(a)*.115,.812,.012+Math.cos(a)*.125]});frill(K,R,t=>nz([Math.sin(t*TAU)*1.2,.5,Math.cos(t*TAU)*1.2]),t=>nz([-Math.sin(t*TAU)*.4,1,-Math.cos(t*TAU)*.4]),.055,{wv:14,amp:.008,T:I.frill,occ:-.2});
  const kn=[0,.782,.178];for(const q of[1,-1]){loop(K,kn,nz([q,.05,-.1]),[0,1,0],nz([q*.1,.2,1]),.105,.018,.045,.026,I.bow);band(K,[[q*.008,.772,.182],[q*.03,.71,.212],[q*.052,.648,.232]],t=>.016+.021*t,nz([q*.1,.25,1]),I.bow,{cut:q*.022,V:[.25,.95]})}
  const dia=(R,z,c,m)=>{const v=[[0,kn[1]+R*1.2,z],[-R,kn[1],z],[0,kn[1]-R*1.2,z],[R,kn[1],z]];for(let i=0;i<4;i++)K.quad([0,kn[1],z+.012],v[i],v[(i+1)%4],[0,kn[1],z+.012],G.GK.mix(c,0xffffff,m===M.stone?[0,.25,0,.6][i]:[0,0,.1,.3][i]),m)};dia(.036,.204,0x7a5a2c,M.bone);dia(.0325,.206,GO,M.bone);dia(.021,.213,CY,M.stone)});
 // ---------- head
 const C=[0,1.055,-.055],RX=.335,edge=c=>(66-(c>0?30*Math.pow(c,1.3):-32*c*c))*PI/180,hd=(ph,th,o=0)=>{const c=-Math.cos(ph),sn=Math.sin(ph),st=Math.sin(th),ct=Math.cos(th),up=c*st>0;const sq=(v,e)=>Math.sign(v)*Math.pow(Math.abs(v),e);return[C[0]+sn*st*(RX+o),C[1]+(up?sq(c*st,.95)*(.285+o):sq(c*st,.8)*(.25+o)),C[2]+ct*((ct>0?.262:.325)+o)]};
 s.face={p:FACE.liq,rect:[-.2225,y-.0084,.445,.302]};
 s.p(B.hd,K=>{shift(K,zf,()=>wide(K,fx,()=>{faceHead(K,y,r,SKN,HQ,.35)}));
  // hair packed into the hood: a parted fringe of forked locks, round cheeks framed by short ones
  const zz=(x,yy)=>zf+.012+.160*Math.sqrt(Math.max(.02,1-(x/.30)**2-((yy-1.0)/.33)**2*.45)),hl=I['hair-fringe'];for(const q of[1,-1])for(const[P,w,o,U,L=0]of[
    [[[.20,1.13],[.27,1.03],[.293,.94],[.27,.85],[.235,.82]],.044,-.022,[.0,.4]],[[[.15,1.19],[.235,1.09],[.268,.98],[.262,.88],[.215,.838]],.042,-.012,[.3,.7]],[[[.10,1.22],[.19,1.14],[.238,1.04],[.236,.94],[.185,.888]],.036,.0,[.55,.95]],
    [[[.055,1.235],[.13,1.185],[.19,1.115],[.216,1.03],[.196,.965],[.165,.945]],.03,.012,[.05,.4]],[[[.03,1.24],[.10,1.19],[.16,1.142],[.225,1.10],[.262,1.095]],.026,.02,[.35,.68]],
    [[[.022,1.24],[.07,1.185],[.092,1.14],[.085,1.10]],.024,.026,[.6,.92]],[[[.016,1.24],[.045,1.18],[.052,1.125],[.03,1.07]],.021,.032,[.1,.4]]]){const k=q<0?.94:1;
     tress(K,spl(P,20).map(([x,yy])=>[q*x*k,yy,zz(x*k,yy)+o]),t=>w*(.55+.5*smooth(0,.35,t))*Math.pow(1-Math.pow(t,1.9),1.05)+.0004,(t,p)=>nz([p[0]*.9,.12,.24]),{T:hl,U:q>0?U:[1-U[1],1-U[0]],V:[.12,1],th:.3,occ:t=>.7+.3*smooth(0,.4,t)})}
  // inside of the hood, dark, so that no gap shows
  surf(K,64,8,(u,v)=>hd(u*TAU,lerp(edge(-Math.cos(u*TAU))+.05,PI-.02,v),-.012),p=>[C[0]-p[0],C[1]-p[1],C[2]-p[2]],{col:0x2a2c66,wrap:1,occ:()=>.2})});
 s.p(B.hd,K=>{surf(K,112,30,(u,v)=>hd(u*TAU,lerp(edge(-Math.cos(u*TAU)),PI,v)),p=>[p[0]-C[0],p[1]-C[1],p[2]-C[2]],{T:I.hood,wrap:1});
  // rolled edge and the ruffle inside it
  const E=Array.from({length:81},(_,i)=>{const p=i/80*TAU;return hd(p,edge(-Math.cos(p)),.0)});K.tube(E,.0075,7,NV,M.cloth);
  const ce=[0,1.02,.12];frill(K,E,(t,p)=>nz([(ce[0]-p[0])*1,(ce[1]-p[1])*1,.2]),(t,p)=>nz([(p[0]-ce[0])*.5,(p[1]-ce[1])*.5,.3]),.056,{wv:30,amp:.0085,T:I.frill});
  // the whale's own eyes
  for(const q of[1,-1]){const p=hd(PI+q*.72,.98,-.011),o=nz([p[0],p[1]-C[1],p[2]-C[2]]),rb=.034;for(const[k,c,off,m]of[[1,0x14153a,0,M.bone],[.26,0xffffff,.027,M.stone]]){const b=K.single,n0=b.n;K.lathe(0,0,0,[-1,-.85,-.5,0,.5,.85,1].map(t=>[rb*k*Math.sqrt(1.001-t*t),rb*k*t]),16,c,m,{cap:false,j:0});for(let i=n0;i<b.n;i++){b.p[i*3]+=p[0]+o[0]*off;b.p[i*3+1]+=p[1]+o[1]*off+(k<1?.012:0);b.p[i*3+2]+=p[2]+o[2]*off+(k<1?.012:0)}}}
  // the spout: one thick curl
  const a0=hd(PI,.62,0);tress(K,spl([[a0[0]+.0,a0[1]-.012,a0[2]],[-.022,1.375,.085],[-.004,1.425,.085],[.05,1.452,.085],[.105,1.435,.085],[.124,1.40,.085],[.108,1.378,.085],[.09,1.388,.085]],30),t=>.003+.0125*Math.sin(PI*Math.pow(clamp(.03+t*.95),.62)),[0,.1,1],{T:I.hair,U:[.0,.34],V:[.55,1],th:.75})});
 // ---------- ears: a round port and a wide fin that hangs out and back
 for(const q of[1,-1]){const fp='fin'+(q>0?'L':'R'),P0=[q*.322,1.075,-.10],F=(a,b,c)=>[q*a,b,c],o=nz([q*.25,.32,.9]);
  s.p(B.hd,K=>{port(K,P0[0],P0[1],P0[2],.046,[q*.95,.0,.3],{lamp:CY,rim:W,seat:WS,d:.03})});
  s.part(fp,()=>s.p(B.hd,K=>fin(K,[F(.33,1.10,-.11),F(.40,1.103,-.135),F(.475,1.065,-.17),F(.54,.985,-.21),F(.568,.90,-.235)],[F(.33,1.05,-.105),F(.37,.985,-.125),F(.425,.92,-.155),F(.49,.885,-.195),F(.568,.892,-.235)],.02,o,I.fin,{n:26})));
  s.core(fp,()=>s.p(B.hd,K=>G.INN.stump(K,[q*.345,1.078,-.11],[q,.1,-.3],.034,CY,{seed:5+q,wires:4})))}
 // ---------- two long pale strands over the belly
 for(const q of[1,-1]){const at=[q*.135,.93,.135],c=s.chain({b:B.hd,at,n:3,len:.46,k:.18,g:1,follow:.55,drag:.88,bend:.7,sway:.02,lim:-.02,up:-.1,rest:[[q*.05,-1,.32],[q*.04,-1,.42],[-q*.02,-1,.1]]});s.hang(c,K=>tress(K,spl([[q*.15,.955,.12],[q*.158,.86,.165],[q*.172,.76,.2],[q*.178,.66,.225],[q*.168,.57,.236],[q*.142,.505,.24],[q*.105,.487,.245],[q*.08,.50,.25]],34),t=>.0165*Math.min(1,.5+t*4)*Math.pow(1-t,.5)*(1+.35*t)+.0006,[q*.35,.1,1],{T:I.hair,U:[.34,.66],V:[.35,1],th:.6}))}
 // ---------- a thick tail with a wide fluke
 const yt=.33,zt=-.215,t=s.chain({b:B.hip,at:[0,yt,zt],n:4,len:.5,k:.3,g:.25,follow:.75,drag:.84,sway:.05,lim:-.1,fl:.1,bend:.7,soft:.22,rest:[[0,-.55,-1],[0,-.1,-1],[0,.5,-1],[0,1,-.7]]}),X=(u,rx,rz)=>[yt+.05-u,0,zt,rx,rz];
 s.part('tail',()=>s.hang(t,K=>{tube(K,[X(-.03,.05,.05),X(.0,.10,.095),X(.1,.098,.09),X(.22,.08,.072),X(.34,.056,.048),X(.44,.038,.03),X(.5,.03,.022)],36,22,I.tail,{cx:0,spl:1,rot:PI});const e=yt+.05-.47,z=zt;for(const q of[1,-1])fin(K,[[0,e+.075,z],[q*.05,e+.04,z],[q*.12,e+.03,z],[q*.2,e-.02,z-.01],[q*.255,e-.115,z-.02]],[[0,e-.045,z],[q*.04,e-.10,z],[q*.10,e-.155,z],[q*.18,e-.165,z-.01],[q*.255,e-.12,z-.02]],.024,[0,0,1],I.fin,{n:24})}));
 s.core('tail',()=>s.hang(t,K=>{G.INN.limb(K,[0,yt+.01,zt],[0,yt-.16,zt],.055,CY,9);G.INN.stump(K,[0,yt-.15,zt],[0,-1,0],.05,CY,{seed:4,wires:5})}))};
const ringS=(K,x,y,h,rx,rz,c)=>loft(K,[[y-h*.5,x,0,rx*.86,rz*.86,2],[y-h*.3,x,0,rx,rz,2],[y+h*.3,x,0,rx,rz,2],[y+h*.5,x,0,rx*.86,rz*.86,2]],26,c,M.bone,{j:0});
FACE.liq={...FACE.li,id:'liq'};
G.CAST.liq=Object.assign({},G.CAST.li,{dim:{...GD,hip:.40,wst:.13,sh:.40,shw:.245,nk:.33,ul:.17,fl:.155,tl:.165,sl:.145,hw:.112,fat:[0,.05,.27,.25]},scale:1.0,mk,wh:0,capes:[]});
// whose hands hold the sword: the padded one, until she has beaten the whole one
G.heroId=()=>G.sv&&G.sv.full?'li':'liq';
}
