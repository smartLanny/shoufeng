// What a blade leaves behind: a cut of brush ink, bright along the edge, breaking into dry strokes at the tail
'use strict';
{
const T=THREE,TN=81,TH=14;
class Trail{
  constructor(){const g=this.g=new T.BufferGeometry();this.p=new Float32Array(TN*6);this.life=.17;const a=new Float32Array(TN*4);for(let i=0;i<TN;i++){a[i*4]=a[i*4+2]=i/(TN-1);a[i*4+3]=1}
    g.setAttribute('position',this.pa=new T.BufferAttribute(this.p,3));this.pa.setUsage(T.DynamicDrawUsage);g.setAttribute('uv',new T.BufferAttribute(a,2));const ix=[];for(let i=0;i<TN-1;i++)ix.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);g.setIndex(ix);
    this.m=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{uN:G.U.uN,c:{value:V3(1,1,1)},k:{value:0},s:{value:1},sd:{value:0},big:{value:0}},
      vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
      // x runs from the blade (0) back along the cut (1); y from the guard (0) to the point (1)
      fragmentShader:`varying vec2 v;uniform sampler2D uN;uniform vec3 c;uniform float k,sd,big;
      void main(){float x=v.x,y=v.y;
        float st=texture2D(uN,vec2(x*.10+sd,y*1.35+sd*.7)).r*.6+texture2D(uN,vec2(x*.16+sd,y*3.1)).b*.4;
        float wear=1.-k;                                   // 0 fresh, 1 gone
        float inn=mix(mix(.56,.40,big),1.02,pow(x,.62));    // the band narrows to the point's own path
        float body=smoothstep(inn-.02,inn+.05,y);
        float dry=smoothstep(.0,.16,1.12-x*.62-wear*1.25-(1.-st)*1.02*(.18+x*.95+wear*.7));
        float edge=smoothstep(.93-.05*(1.-x),.955,y)*smoothstep(1.,.985,y);
        float a=body*dry*(.62-.3*x);a=max(a,edge*smoothstep(1.,.55,x+wear*.6)*.95);a*=smoothstep(0.,.02,x+.012);
        if(a<.02)discard;
        vec3 q=c/max(max(c.r,c.g),max(c.b,.01));
        float hot=smoothstep(.5,.0,x)*smoothstep(.45,.95,y);
        vec3 o=mix(q*.55,q*1.05,smoothstep(.3,.8,y));o=mix(o,vec3(1.9,1.9,1.85)*mix(q,vec3(1.),.75),hot*.6);o=mix(o,vec3(2.3),edge*.8);
        o=mix(vec3(.02,.02,.045),o,smoothstep(inn+.03,inn+.085,y));   // one ink line on the inside
        gl_FragColor=vec4(o,a);}`}));
    g.addEventListener('dispose',()=>this.m.material.dispose());
    this.m.frustumCulled=false;this.m.visible=false;this.m.renderOrder=4;this.on=false;this.k=0;this.h=[]}
  // a smooth curve through the last poses of the blade
  build(){const H=this.h,n=H.length,p=this.p,cr=(a,b,c,d,u)=>{const m=(c-a)*.5,q=(d-b)*.5,u2=u*u,u3=u2*u;return(2*u3-3*u2+1)*b+(u3-2*u2+u)*m+(3*u2-2*u3)*c+(u3-u2)*q};
    for(let i=0;i<TN;i++){const w=i/(TN-1)*(n-1),k=Math.min(n-2,w|0),u=w-k,A=H[Math.max(0,k-1)],B=H[k],C=H[k+1],D=H[Math.min(n-1,k+2)],o=i*6;let L=0;const d=[0,0,0];for(let e=0;e<3;e++){p[o+e]=cr(A[e],B[e],C[e],D[e],u);d[e]=cr(A[e+3],B[e+3],C[e+3],D[e+3],u);L+=d[e]*d[e]}L=lerp(B[6],C[6],u)/(Math.sqrt(L)||1);for(let e=0;e<3;e++)p[o+3+e]=p[o+e]+d[e]*L}
    this.pa.needsUpdate=true}
  add(a,b,dt){const h=this.h;if(!this.on){h.length=0;this.on=true;this.m.material.uniforms.sd.value=Math.random()*3}const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,L=hyp(dx,dy,dz)||1;for(const q of h)q[7]+=dt;const N=[a.x,a.y,a.z,dx/L,dy/L,dz/L,L,0];
    // a wide turn between two frames is filled in along the arc
    const O=h[0];if(O){const an=Math.acos(clamp(O[3]*N[3]+O[4]*N[4]+O[5]*N[5],-1,1)),m=Math.min(4,Math.ceil(an/.35));for(let i=1;i<m;i++){const u=i/m,s=Math.sin(an)||1,p=Math.sin((1-u)*an)/s,q=Math.sin(u*an)/s;h.unshift([lerp(O[0],N[0],u),lerp(O[1],N[1],u),lerp(O[2],N[2],u),O[3]*p+N[3]*q,O[4]*p+N[4]*q,O[5]*p+N[5]*q,lerp(O[6],L,u),dt*(1-u)])}}
    h.unshift(N);while(h.length>TH+8||(h.length>4&&h[h.length-1][7]>this.life))h.pop();
    let t=0;for(let i=1;i<h.length;i++){const A=h[i-1],B=h[i];t+=Math.acos(clamp(A[3]*B[3]+A[4]*B[4]+A[5]*B[5],-1,1))+hyp(A[0]-B[0],A[1]-B[1],A[2]-B[2])*.6}this.arc=t;this.k=1;if(h.length>1)this.build()}
  // nothing is drawn until the blade has really travelled; when the world stops the stroke dries where it is
  tick(dt,act,a,b){if(dt>0){if(act)this.add(a,b,dt);else if(this.on){this.k-=dt*7.5;if(this.k<=0){this.on=false;this.h.length=0}}}else if(this.on)this.k=Math.max(0,this.k-G.rdt*7);
    const u=this.m.material.uniforms;this.m.visible=this.on&&this.h.length>2&&this.arc>.45;u.k.value=clamp(this.k)*clamp(this.arc*1.1-.3);u.big.value=damp(u.big.value,this.big?1:0,20,.016)}
}
G.Trail=Trail;
}
