// A thin sheet of water: mirrors the scene, moves with the wind, and rings where feet land
'use strict';
{
const T=THREE,U=G.U,NR=8;
G.initWater=function(){
  const rt=new T.WebGLRenderTarget(4,4,{...G.rgbTarget,type:G.hdr?T.HalfFloatType:T.UnsignedByteType,minFilter:T.LinearFilter,magFilter:T.LinearFilter,samples:0});
  const gl=G.r.getContext(),spent=[gl.DEPTH_ATTACHMENT],hidden=[];
  const vc=new T.PerspectiveCamera(),M=new T.Matrix4(),pl=new T.Plane(),cp=new T.Vector4(),q=new T.Vector4(),V=V3(),tg=V3();
  const rip=Array.from({length:NR},()=>new T.Vector4(0,0,-1,0));let ri=0;
  const u={uR:{value:rt.texture},uM:{value:M},uRp:{value:rip.map(()=>new T.Vector4())},uRings:{value:0},uCol:{value:V3(.05,.06,.07)},uAl:{value:.5},uRf:{value:1},uChop:{value:1},uRain:{value:0},uN:U.uN,uT:U.uT,uCam:U.uCam,uDisc:U.uDisc,uFogC:U.uFogC,uFogD:U.uFogD,uFogK:U.uFogK,uFogS:U.uFogS,uSunC:U.uSunC,uSunD:U.uSunD};
  const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:u,vertexShader:'uniform mat4 uM;varying vec4 r;varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;r=uM*p;gl_Position=projectionMatrix*viewMatrix*p;}',
  fragmentShader:`varying vec4 r;varying vec3 w;uniform sampler2D uR,uN;uniform float uT,uAl,uRf,uChop,uRain,uFogK,uFogS;uniform float uDisc;uniform vec3 uCam,uCol,uFogC,uFogD,uSunC,uSunD;uniform vec4 uRp[${NR}];uniform int uRings;
  float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  void main(){vec3 V=uCam-w;float D=length(V);V/=D;vec2 x=w.xz;
   vec2 a=texture2D(uN,x*.09+vec2(uT*.012,uT*.007)).rg-.5,b=texture2D(uN,x*.31-vec2(uT*.017,-uT*.011)).rg-.5;vec2 n=(a*.6+b*.4)*.20*uChop;
   for(int i=0;i<uRings;i++){
     vec4 p=uRp[i];vec2 d=x-p.xy;float l=length(d)+.001,h=l-p.z;
     if(abs(h)<1.)n+=d/l*sin(h*22.)*exp(-25.*h*h)*p.w;
   }
   // Filter the 50 radian ripple over the projected pixel footprint.
   if(uRain>0.){vec2 dx=dFdx(x),dy=dFdy(x);for(int k=0;k<2;k++){float freq=k==0?2.3:3.1;vec2 g=x*freq+float(k)*7.3;vec2 i=floor(g),f=fract(g)-.5;float h=h1(i),t=fract(uT*1.3+h);vec2 c=(vec2(h1(i+3.),h1(i+8.))-.5)*.5;vec2 d=f-c;float l=length(d)+.001,ring=l-t*.5;if(abs(ring)<.09){vec2 axis=d/l;float band=length(vec2(dot(dx,axis),dot(dy,axis)))*freq;
      n+=axis*sin(ring*50.)*(1.-smoothstep(0.,.09,abs(ring)))*(1.-t)*uRain*.16*exp(-104.*band*band);}}}
   float at=1./(1.+D*.05);vec2 s=r.xy/r.w,eg=smoothstep(vec2(0.),vec2(.14),min(s,1.-s));s+=n*at*vec2(.55,1.)*eg;
   // Integrate across a pixel only when the ripple stretches the reflection.
   vec2 dx=dFdx(s),dy=dFdy(s),size=vec2(textureSize(uR,0));
   float sx=length(dx*size),sy=length(dy*size),span=max(sx,sy);
   vec3 R=textureLod(uR,clamp(s,.002,.998),0.).rgb;
   if(span>1.){
     vec2 h=(sx>sy?dx:dy)*min(.333,1.65/span);
     vec3 p=textureLod(uR,clamp(s-h,.002,.998),0.).rgb+textureLod(uR,clamp(s+h,.002,.998),0.).rgb;
     R=mix(R,p*.5,smoothstep(1.,2.7,span)*.625);
   }
   R=min(R,vec3(6.));
   vec3 N=normalize(vec3(n.x*1.6,1.,n.y*1.6));float f=.06+.94*pow(1.-max(0.,dot(N,V)),3.2);f=clamp(f*uRf,0.,1.);
   vec3 H=normalize(normalize(uSunD)+V);float gl=smoothstep(.34,.42,pow(max(0.,dot(N,H)),520.))*.55*step(.01,uDisc);
   vec3 c=mix(uCol,R,f)+uSunC*gl;float al=mix(uAl,1.,f);
   float df=1.-exp(-max(0.,D-uFogS)*uFogK);c=mix(c,uFogC,clamp(df,0.,.94));al=mix(al,1.,df);
   gl_FragColor=vec4(c,al);}`});
  const me=new T.Mesh(new T.PlaneGeometry(260,260).rotateX(-PI/2),mat);me.visible=false;me.renderOrder=1;G.scene.add(me);
  const m=G.mirror={on:false,mesh:me,u,y:0,q:.5,set(o){this.on=me.visible=!!o;if(!o)return;this.y=o.y??.03;me.position.y=this.y;u.uCol.value.set(...(o.col||[.05,.06,.07]));u.uAl.value=o.al??.5;u.uRf.value=o.rf??1;u.uChop.value=o.chop??1;u.uRain.value=o.rain??0;for(const p of rip)p.w=0},
   ripple(x,z,k=1){const p=rip[ri=(ri+1)%NR];p.set(x,z,U.uT.value,k)},
   size(W,H){rt.setSize(Math.max(4,W*this.q|0),Math.max(4,H*this.q|0))},
   draw(r,sc){const c=G.cam,y=this.y;vc.fov=c.fov;vc.aspect=c.aspect;vc.near=c.near;vc.far=c.far;vc.position.set(c.position.x,2*y-c.position.y,c.position.z);
     tg.set(0,0,-1).applyQuaternion(c.quaternion).add(c.position);tg.y=2*y-tg.y;vc.up.set(0,1,0).applyQuaternion(c.quaternion).reflect(V.set(0,1,0));vc.lookAt(tg);vc.updateMatrixWorld();vc.projectionMatrix.copy(c.projectionMatrix);
     M.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1);M.multiply(vc.projectionMatrix);M.multiply(vc.matrixWorldInverse);
     pl.setFromNormalAndCoplanarPoint(V.set(0,1,0),tg.set(0,y+.005,0));pl.applyMatrix4(vc.matrixWorldInverse);cp.set(pl.normal.x,pl.normal.y,pl.normal.z,pl.constant);const P=vc.projectionMatrix.elements;q.x=(Math.sign(cp.x)+P[8])/P[0];q.y=(Math.sign(cp.y)+P[9])/P[5];q.z=-1;q.w=(1+P[10])/P[14];cp.multiplyScalar(2/cp.dot(q));P[2]=cp.x;P[6]=cp.y;P[10]=cp.z+1;P[14]=cp.w;
     // Radius and damping are constant over a ring. Keep the original event order.
     let n=0;for(const p of rip)if(p.w>0){const age=U.uT.value-p.z,a=.13*p.w*Math.exp(-2.2*age);
       if(a>1e-8)u.uRp.value[n++].set(p.x,p.y,age*1.5,a)}
     u.uRings.value=n;
     U.uCam.value.copy(vc.position);me.visible=false;for(const o of G.noMirror||[])if(o.visible){hidden.push(o);o.visible=false}
     G.inMirror=true;r.setRenderTarget(rt);r.render(sc,vc);gl.invalidateFramebuffer(gl.DRAW_FRAMEBUFFER,spent);G.inMirror=false;r.shadowMap.autoUpdate=false;me.visible=true;for(const o of hidden)o.visible=true;hidden.length=0}};
};
}
