// Sparks, smoke, rings, lights and weather
'use strict';
{
const T=THREE,U=G.U;
G.initFx=function(){
  const sc=G.scene;
  // ---- sparks: hot streaks stretched along their own motion, bouncing on the ground
  const NS=520,sg=new T.InstancedBufferGeometry();sg.setAttribute('position',new T.BufferAttribute(new Float32Array([0,-1,0,1,-1,0,1,1,0,0,1,0]),3));sg.setIndex([0,1,2,0,2,3]);
  const sp=new Float32Array(NS*3),sv=new Float32Array(NS*3),sc4=new Float32Array(NS*4);const ia=(n,a,k)=>{const b=new T.InstancedBufferAttribute(a,k);b.setUsage(T.DynamicDrawUsage);sg.setAttribute(n,b);return b};const ap=ia('ip',sp,3),av=ia('iv',sv,3),ac=ia('ic',sc4,4);
  const sm=new T.Mesh(sg,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,vertexShader:`attribute vec3 ip,iv;attribute vec4 ic;varying vec3 c;varying vec2 q;void main(){vec4 a=viewMatrix*vec4(ip,1.),b=viewMatrix*vec4(ip-iv,1.);vec4 p=mix(a,b,position.x);vec2 d=a.xy-b.xy;float l=length(d);d=l>1e-4?d/l:vec2(1.,0.);p.xy+=vec2(-d.y,d.x)*position.y*ic.w*(1.-.75*position.x);c=ic.rgb;q=position.xy;gl_Position=projectionMatrix*p;if(ic.w<=0.)gl_Position=vec4(2.,2.,2.,1.);}`,
    fragmentShader:'varying vec3 c;varying vec2 q;void main(){float a=(1.-abs(q.y))*(1.-q.x);gl_FragColor=vec4(c*a*a*2.4,1.);}'}));sm.frustumCulled=false;sm.renderOrder=6;sc.add(sm);
  const S=Array.from({length:NS},()=>({t:0}));let si=0;
  G.sp=(x,y,z,vx,vy,vz,l,w=.012,c=[6,3.1,1.1])=>{const p=S[si=(si+1)%NS];p.x=x;p.y=y;p.z=z;p.vx=vx;p.vy=vy;p.vz=vz;p.t=p.l=l;p.w=w;p.c=c;p.b=0};
  // a clash: a fan of sparks thrown along the cutting line, some straight up, a few long ones
  G.sparks=(x,y,z,n,v,dir=[0,0,0],c,spread=1)=>{for(let i=0;i<n;i++){const a=Math.random()*TAU,e=Math.random()*2-1,h=Math.sqrt(1-e*e),k=v*(.25+Math.pow(Math.random(),1.6)*.95);G.sp(x,y,z,(Math.cos(a)*h*spread+dir[0])*k,(e*spread*.8+.35+dir[1])*k,(Math.sin(a)*h*spread+dir[2])*k,.18+Math.random()*Math.random()*.75,.006+Math.random()*.01,c)}};
  // ---- soft particles: smoke, dust, glows
  const N=360,pos=new Float32Array(N*3),col=new Float32Array(N*4),sz=new Float32Array(N*2),g=new T.BufferGeometry();const A=(n,a,k)=>{const b=new T.BufferAttribute(a,k);b.setUsage(T.DynamicDrawUsage);g.setAttribute(n,b);return b};const pa=A('position',pos,3),ca=A('col',col,4),sa=A('sz',sz,2);
  const pm=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.CustomBlending,blendEquation:T.AddEquation,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,uniforms:{H:{value:800},uN:U.uN},vertexShader:'attribute vec4 col;attribute vec2 sz;varying vec4 c;varying float k;uniform float H;void main(){c=col;k=sz.y;vec4 p=viewMatrix*vec4(position,1.);c*=smoothstep(.5,2.2,-p.z);gl_Position=projectionMatrix*p;gl_PointSize=min(340.,sz.x*H*projectionMatrix[1][1]/-p.z);}',
    fragmentShader:'varying vec4 c;varying float k;uniform sampler2D uN;void main(){vec2 q=gl_PointCoord-.5;float r=length(q)*2.;float a;if(k<.5){a=exp(-r*r*5.)-.0067;}else if(k<1.5){float q2=(1.-r)*1.25+(texture2D(uN,gl_PointCoord*.27+c.rg*3.).r-.5)*1.1*smoothstep(1.,.45,r);a=smoothstep(.34,.4,q2)*.72+smoothstep(.62,.68,q2)*.28;}else{float s=max(0.,1.-abs(q.x)*22.)*max(0.,1.-abs(q.y)*2.)+max(0.,1.-abs(q.y)*22.)*max(0.,1.-abs(q.x)*2.);a=s*s+exp(-r*r*22.)*1.5;}if(a<=.003)discard;gl_FragColor=vec4(c.rgb*a,(k>.5&&k<1.5?c.a*a:0.));}'});
  const pts=new T.Points(g,pm);pts.frustumCulled=false;pts.renderOrder=5;sc.add(pts);const P=Array.from({length:N},()=>({t:0}));let cur=0;
  const spawn=G.puff=(x,y,z,vx,vy,vz,life,size,c,kind=0,o)=>{const p=P[cur=(cur+1)%N];p.x=x;p.y=y;p.z=z;p.vx=vx;p.vy=vy;p.vz=vz;p.t=p.l=life;p.s=size;p.c=c;p.k=kind;p.g=o?.g??0;p.dr=o?.dr??1.5;p.gs=o?.gs??0;p.a=o?.a??1};
  G.dustC=[.17,.15,.13];
  G.dust=(x,y,z,n,sp,s=.6,c,al=.3)=>{for(let i=0;i<n;i++){const a=Math.random()*TAU,r=sp*(.3+Math.random()*.7);spawn(x+Math.cos(a)*.1,y+.1,z+Math.sin(a)*.1,Math.cos(a)*r,.2+Math.random()*.6,Math.sin(a)*r,.6+Math.random()*.7,s*(.6+Math.random()*.8),c||G.dustC,1,{dr:3.2,gs:1.1,a:al})}};
  // ---- rings on the ground
  const rg=new T.PlaneGeometry(2,2).rotateX(-PI/2),R=[];for(let i=0;i<6;i++){const m=new T.Mesh(rg,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-8,uniforms:{c:{value:V3()},r:{value:0},w:{value:.1},k:{value:1}},vertexShader:'varying vec2 v;void main(){v=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;uniform vec3 c;uniform float r,w,k;void main(){float d=length(v);float a=smoothstep(r-w,r,d)*smoothstep(r+w*.2,r,d);a+=smoothstep(r-w*3.,r,d)*step(d,r)*.15;gl_FragColor=vec4(c*a*k,1.);}'}));m.visible=false;m.renderOrder=3;sc.add(m);R.push({m,u:m.material.uniforms,on:0})}
  G.ringFx=(x,y,z,r0,r1,life,c,w=.4)=>{const r=R.find(r=>!r.on)||R[0];r.on=1;r.t=0;r.l=life;r.r0=r0;r.r1=r1;r.w=w;r.m.position.set(x,y+.07,z);r.m.scale.set(r1*1.1,1,r1*1.1);r.u.c.value.set(...c);r.m.visible=true};
  // ---- a clash is drawn, not lit: a cut star with an ink edge, redrawn on every second frame
  const bg=new T.PlaneGeometry(2,2),BS=[];for(let i=0;i<5;i++){const m=new T.Mesh(bg,new T.ShaderMaterial({transparent:true,depthWrite:false,depthTest:false,uniforms:{c:{value:V3()},s:{value:1},sd:{value:0},u:{value:0},ln:{value:0}},vertexShader:'varying vec2 v;uniform float s;void main(){v=position.xy;vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.);p.xyz*=1.-min(.55,s*.9)/length(p.xyz);p.xy+=position.xy*s;gl_Position=projectionMatrix*p;}',
    fragmentShader:`varying vec2 v;uniform vec3 c;uniform float sd,u,ln;float h(float n){return fract(sin(n*91.7+sd*17.3)*4375.5);}
    void main(){vec2 p=v;if(ln>.5){float a=sd*2.4;p=mat2(cos(a),-sin(a),sin(a),cos(a))*p;p.y*=3.6;}float r=length(p),a=atan(p.y,p.x)/6.28318+.5;float n=ln>.5?9.:17.;float k=a*n,i=floor(k),f=abs(fract(k)-.5)*2.;float L=mix(.42,1.,h(i))*mix(1.,.8,u);float in1=.13*(1.-u*.8);float e=mix(L,in1,pow(f,.55));float w=.035+fwidth(r);
    float o=smoothstep(e+.05+w*.4,e+.05,r),b=smoothstep(e+w*.4,e,r),q=smoothstep(e*.62+w*.4,e*.62,r);float hole=smoothstep(u*.95-.1,u*.95,r+.001);if(u<.18)hole=1.;o*=hole;if(o<.02)discard;vec3 col=mix(vec3(.02,.015,.03),c,b);col=mix(col,vec3(2.2,2.15,2.),q);gl_FragColor=vec4(col,o);}`}));m.visible=false;m.renderOrder=8;m.frustumCulled=false;sc.add(m);BS.push({m,t:9,l:1,s:1})}
  let bi=0;G.burst=(x,y,z,s,c,ln=0)=>{const b=BS[bi=(bi+1)%5];b.t=0;b.l=ln?.12:.15;b.s=s;b.fr=-1;b.m.position.set(x,y,z);const q=b.m.material.uniforms;q.c.value.set(...c);q.ln.value=ln;q.sd.value=Math.random()*9;b.m.visible=true};
  const burstTick=dt=>{for(const b of BS)if(b.m.visible){b.t+=dt;const u=b.t/b.l,q=b.m.material.uniforms;if(u>=1){b.m.visible=false;continue}const fr=Math.floor(u*4);if(fr!==b.fr){b.fr=fr;q.sd.value+=1.37;q.u.value=fr/4;q.s.value=b.s*(.72+.12*fr)}}};
  // ---- lights
  const L=[],fix=G.fixL=[];G.light=(x,y,z,c,r=6,life=.1,k=1)=>{const fc=G.U.uFogC.value;if(fc.y>.6)k*=.4;L.push({x,y,z,c,r,t:life,l:life,k})};
  // ---- weather: a box of points or streaks wrapped around the camera
  const NW=900,wg=new T.InstancedBufferGeometry();wg.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3));wg.setIndex([0,1,2,0,2,3]);const sd=new Float32Array(NW*4);for(let i=0;i<NW*4;i++)sd[i]=Math.random();wg.setAttribute('sd',new T.InstancedBufferAttribute(sd,4));
  const wu={uT:U.uT,uC:{value:V3(1,1,1)},uV:{value:V3(0,-1,0)},uS:{value:new T.Vector2(.02,.02)},uB:{value:V3(16,9,16)},uSw:{value:.5},uK:{value:0},uSoft:{value:0},uCam:{value:V3()}};
  const wm=new T.Mesh(wg,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,side:T.DoubleSide,uniforms:wu,vertexShader:`attribute vec4 sd;uniform float uT,uSw,uK;uniform vec3 uV,uB;uniform vec2 uS;varying vec2 q;varying float a;varying float tw;
    void main(){q=position.xy;vec3 C=cameraPosition;vec3 p=sd.xyz*uB+uV*uT*(.7+.6*sd.w);p.x+=sin(uT*(.6+sd.w)+sd.y*40.)*uSw;p.z+=cos(uT*(.5+sd.w*.8)+sd.x*40.)*uSw;p=mod(p-C+uB*.5,uB)-uB*.5+C;
     vec4 v=viewMatrix*vec4(p,1.);vec3 d=mat3(viewMatrix)*normalize(uV+vec3(1e-4));vec2 u=uK>.5?normalize(d.xy+1e-5):vec2(0.,1.);vec2 s=uS*(.6+.8*sd.w);if(uK<.5){float r=sd.y*6.+uT*(sd.x-.5)*3.;u=vec2(sin(r),cos(r));}v.xy+=u*position.y*s.y+vec2(u.y,-u.x)*position.x*s.x;a=smoothstep(.6,2.2,-v.z)*smoothstep(uB.x*.5,uB.x*.3,length(p-C))*step(.02,p.y);tw=.55+.45*sin(uT*(2.+sd.x*5.)+sd.z*50.);gl_Position=projectionMatrix*v;}`,
    fragmentShader:'varying vec2 q;varying float a,tw;uniform vec3 uC;uniform float uSoft;void main(){float r=length(q);float k=smoothstep(1.,.2,r)*a;if(k<.01)discard;gl_FragColor=vec4(uC*k*mix(1.,tw,uSoft),k*(1.-uSoft)*.55);}'}));wm.frustumCulled=false;wm.renderOrder=7;wm.visible=false;sc.add(wm);
  G.weather=o=>{wm.visible=!!o;if(!o)return;wg.instanceCount=Math.min(NW,o.n||400);wu.uC.value.set(...o.c);wu.uV.value.set(...o.v);wu.uS.value.set(...o.s);wu.uB.value.set(...(o.b||[16,9,16]));wu.uSw.value=o.sw??.5;wu.uK.value=o.streak?1:0;wu.uSoft.value=o.glow?1:0};
  G.noMirror=[wm,pts];
  G.fxTick=function(dt){burstTick(Math.max(dt,Math.min(.033,(G.rdt||0)*.55)));
    for(let i=0;i<NS;i++){const p=S[i];if(p.t>0){p.t-=dt;const k=Math.exp(-1.9*dt);p.vx*=k;p.vy=p.vy*k-11*dt;p.vz*=k;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.y<.02&&p.vy<0){p.y=.02;p.vy*=-.42;p.vx*=.6;p.vz*=.6;if(G.mirror.on)p.t=Math.min(p.t,.03)}const u=clamp(p.t/p.l),h=u*u;sp[i*3]=p.x;sp[i*3+1]=p.y;sp[i*3+2]=p.z;const q=.026;sv[i*3]=p.vx*q;sv[i*3+1]=p.vy*q;sv[i*3+2]=p.vz*q;sc4[i*4]=p.c[0]*(.25+.75*u);sc4[i*4+1]=p.c[1]*h;sc4[i*4+2]=p.c[2]*h*h;sc4[i*4+3]=p.w}else sc4[i*4+3]=0}
    ap.needsUpdate=av.needsUpdate=ac.needsUpdate=true;
    for(let i=0;i<N;i++){const p=P[i];if(p.t>0){p.t-=dt;const k=Math.exp(-p.dr*dt);p.vx*=k;p.vy=p.vy*k-p.g*dt;p.vz*=k;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;const u=clamp(p.t/p.l),a=p.k===1?Math.sin(Math.pow(u,.6)*PI)*p.a:u*u*p.a;pos[i*3]=p.x;pos[i*3+1]=p.y;pos[i*3+2]=p.z;col[i*4]=p.c[0]*a;col[i*4+1]=p.c[1]*a;col[i*4+2]=p.c[2]*a;col[i*4+3]=a;sz[i*2]=p.s*(1+p.gs*(1-u));sz[i*2+1]=p.k}else sz[i*2]=0}
    pa.needsUpdate=ca.needsUpdate=sa.needsUpdate=true;pm.uniforms.H.value=G.H*.5;
    for(const r of R)if(r.on){r.t+=dt;const u=r.t/r.l;if(u>=1){r.on=0;r.m.visible=false;continue}const q=1-(1-u)*(1-u);r.u.r.value=lerp(r.r0,r.r1,q)/(r.r1*1.1);r.u.w.value=r.w/(r.r1*1.1);r.u.k.value=(1-u)*1.4}
    const LP=U.uLP.value,LC=U.uLC.value;let n=0;for(let q=L.length-1;q>=0&&n<3;q--){const l=L[q],w=l.k*clamp(l.t/l.l);LP[n].set(l.x,l.y,l.z,l.r);LC[n].set(l.c[0]*w,l.c[1]*w,l.c[2]*w);n++}
    for(const l of fix){if(n>=LP.length)break;const w=1+.14*Math.sin(U.uT.value*9+l.x)*Math.sin(U.uT.value*5.3+l.z);LP[n].set(l.x,l.y,l.z,l.r);LC[n].set(l.c[0]*w,l.c[1]*w,l.c[2]*w);n++}
    for(;n<LP.length;n++){LP[n].set(0,-999,0,1);LC[n].set(0,0,0)}
    for(let q=L.length-1;q>=0;q--){L[q].t-=dt;if(L[q].t<=0)L.splice(q,1)}
  };
  G.clearFx=()=>{for(const p of P)p.t=0;for(const p of S)p.t=0;for(const r of R){r.on=0;r.m.visible=false}L.length=0;for(const b of BS)b.m.visible=false};
};
}
