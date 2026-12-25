// Last Ember - "Last Light" renderer, the graphics-card half: a small WebGL2 deferred pipeline.
// The world is seen by an oblique camera: the ground keeps its square grid (1 unit = 1 world pixel) and height rises up the
// screen by K. Per frame: cached ground -> models into (albedo, normal, depth) -> shadow maps -> lights -> fog -> flames and
// particles -> bloom, grade, screen. look-lastlight.js decides what is in the scene; nothing in here knows the game.
(function (root) {
  'use strict';
  const K = 0.62, ZB = 24, ZR = 344, MAXB = 32, EXT = 8, RW = MAXB * 3 + EXT, RS = RW * 4, ROWS = 2048, TAU = Math.PI * 2;      // a row = 32 bones, then what has happened to this one body: a header and up to 7 wounds
  const HEAD = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D; precision highp sampler2DShadow; precision highp sampler2DArray;
const float K=${K.toFixed(3)}, ZB=${ZB}., ZR=${ZR}.; const vec3 VIEW=vec3(0.,${(K / Math.hypot(K, 1)).toFixed(5)},${(1 / Math.hypot(K, 1)).toFixed(5)});
uniform vec4 uCam;
vec4 proj(vec3 p){ return vec4(p.x*uCam.x+uCam.z,(p.y-K*p.z)*uCam.y+uCam.w,1.-2.*(p.z+ZB)/ZR,1.); }
vec3 unproj(vec2 uv,float d){ float z=(1.-d)*ZR-ZB; vec2 c=(uv*2.-1.-uCam.zw)/uCam.xy; return vec3(c.x,c.y+K*z,z); }
vec2 octE(vec3 n){ n/=abs(n.x)+abs(n.y)+abs(n.z); vec2 o=n.z>=0.?n.xy:(1.-abs(n.yx))*vec2(n.x>=0.?1.:-1.,n.y>=0.?1.:-1.); return o*.5+.5; }
vec3 octD(vec2 e){ e=e*2.-1.; vec3 n=vec3(e,1.-abs(e.x)-abs(e.y)); float t=max(-n.z,0.); n.x+=n.x>=0.?-t:t; n.y+=n.y>=0.?-t:t; return normalize(n); }
float h21(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
`;
  const FSQ = `out vec2 vU; void main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2); vU=p; gl_Position=vec4(p*2.-1.,0.,1.); }`;
  // The corner comes from a real vertex buffer in slot 0, not from gl_VertexID: with only per-instance data Chrome 146 on Direct3D reads slot 0's
  // floats as integers, so each spark filled the screen (white picture, 25 ms a frame). Software rendering does not show it: see tools/lastlight/lab/bench.
  const QUAD = `layout(location=0) in vec2 aQ; vec2 qv(){ return aQ; }`;

  const VS_MODEL = `layout(location=0) in vec3 aP; layout(location=1) in vec2 aGE; layout(location=2) in vec3 aN; layout(location=3) in float aM; layout(location=4) in vec4 aC; layout(location=5) in vec2 aB; layout(location=6) in float aW; layout(location=7) in vec2 aUV;
layout(location=8) in vec4 iA; layout(location=9) in vec4 iB; uniform sampler2D uBones;
#ifdef SHADOW
uniform mat4 uVP;
#else
out vec3 vN,vP,vL,vLN; out vec4 vC; out vec3 vT; out vec2 vGE; flat out float vM,vRow; out vec4 vB; out mat3 vR; out vec2 vUV;
#endif
void bone(float b,out vec4 r0,out vec4 r1,out vec4 r2){ int c=int(b+.5)*3, r=int(iA.x+.5); r0=texelFetch(uBones,ivec2(c,r),0); r1=texelFetch(uBones,ivec2(c+1,r),0); r2=texelFetch(uBones,ivec2(c+2,r),0); }
void main(){ vec3 p=aP/64.; vec4 a0,a1,a2,b0,b1,b2; bone(aB.x,a0,a1,a2); bone(aB.y,b0,b1,b2); float w=aW;
 a0=a0*w+b0*(1.-w); a1=a1*w+b1*(1.-w); a2=a2*w+b2*(1.-w); vec4 q=vec4(p,1.); vec3 P=vec3(dot(a0,q),dot(a1,q),dot(a2,q));
#ifdef SHADOW
 gl_Position=uVP*vec4(P,1.);
#else
 mat3 R=mat3(a0.x,a1.x,a2.x,a0.y,a1.y,a2.y,a0.z,a1.z,a2.z); vR=R; vN=R*aN; vP=P; vL=p; vLN=aN; vC=vec4(aC.rgb,aC.a); vT=iA.yzw; vGE=aGE; vM=aM; vRow=iA.x; vB=iB; vUV=aUV; gl_Position=proj(P);
#endif
}`;
  const FS_SHADOW = `void main(){}`;
  const FS_MODEL = `in vec3 vN,vP,vL,vLN; in vec4 vC; in vec3 vT; in vec2 vGE; flat in float vM,vRow; in vec4 vB; in mat3 vR; in vec2 vUV; uniform sampler2D uSkA,uSkN,uSkX,uBones; uniform sampler2DArray uDet; uniform sampler2D uNoise; uniform float uT;
layout(location=0) out vec4 oA; layout(location=1) out vec4 oN;
vec4 ex(int i){ return texelFetch(uBones,ivec2(${MAXB * 3}+i,int(vRow+.5)),0); }
void main(){ if(vB.y<0.&&h21(floor(gl_FragCoord.xy))>-vB.y) discard; float fles=0.;
#ifdef SKIN
 vec3 c=texture(uSkA,vUV,-.5).rgb, N=normalize(vR*(texture(uSkN,vUV,-.5).xyz*2.-1.)), sx=texture(uSkX,vUV).rgb; c*=c*mix(vec3(.56),vT*1.15,sx.b); float gl=sx.r, em=sx.g, shade=1., rim=1.-max(dot(N,VIEW),0.); fles=(1.-sx.b)*.75; { vec3 w0=abs(normalize(vLN)); vec3 mc=w0.x>w0.y&&w0.x>w0.z?texture(uDet,vec3(vL.yz*.085,0.)).xyz:w0.y>w0.z?texture(uDet,vec3(vL.xz*.085,0.)).xyz:texture(uDet,vec3(vL.xy*.085,0.)).xyz; c*=.62+.76*mc.x; N=normalize(N+vec3(mc.y-.5,mc.z-.5,0.)*.9); } c=mix(c,c*2.4+.012,rim*rim*rim*.7);
#else
 int m=int(vM+.5); fles=m==6||m>=13?1.:m==0?.8:0.; vec3 n=normalize(vLN), w=pow(abs(n),vec3(4.)); w/=w.x+w.y+w.z; float sc=m==3||m==4||m==11?.018:m==1||m==9?.05:m>=13?.07:.028; float ly=float(m);
 vec3 tx=texture(uDet,vec3(vL.yz*sc,ly),-.6).xyz, ty=texture(uDet,vec3(vL.xz*sc,ly),-.6).xyz, tz=texture(uDet,vec3(vL.xy*sc,ly),-.6).xyz; { float s2=sc*3.1; tx=tx*.62+.38*texture(uDet,vec3(vL.zy*s2+.3,ly),-.5).xzy; ty=ty*.62+.38*texture(uDet,vec3(vL.zx*s2+.3,ly),-.5).xzy; tz=tz*.62+.38*texture(uDet,vec3(vL.yx*s2+.3,ly),-.5).xzy; } float lum=dot(vec3(tx.x,ty.x,tz.x),w);
 float st=m==10?0.:m==0||m==5||m==6?1.5:2.1; vec3 d=vec3(0.,tx.y-.5,tx.z-.5)*w.x+vec3(ty.y-.5,0.,ty.z-.5)*w.y+vec3(tz.y-.5,tz.z-.5,0.)*w.z;
 vec3 N=normalize(vR*(n+d*st)); vec3 c=vC.rgb; c*=c; c*=mix(1.,.5+(lum-.5)*1.45+.5*lum,m==10?0.:.95)*(m==2||m==4||m==12||m==5?.62:m==10?1.:.8); if(m!=10){ float gr=texture(uNoise,vL.xy*.013+vL.z*.021+.4).b; c*=.62+.7*gr; c=mix(vec3(dot(c,vec3(.3,.6,.1))),c,.86); } if(m==9) c*=vT*1.5; float gl=vGE.x*(.75+.5*lum), em=vGE.y, shade=vC.a;
#endif
 float mn=texture(uNoise,vL.xy*.021+vL.z*.017).r;
 // what has been done to this body. A wound: xyz on the body at rest, w = radius (100 + r: a piece is gone; negative: blood that landed on it)
 vec4 hd=ex(0); vec3 nq=texture(uNoise,vec2(vL.x*.05+vL.z*.031,vL.y*.05-vL.z*.043)).rgb, mt=texture(uDet,vec3(vL.xz*.055+vL.y*.041,13.)).xyz; if(hd.x+hd.y>0.){ float wo=0.,deep=0.,run=0.,rm=0.; vec3 wd=vec3(0.); int nw=int(hd.x+.5);
  for(int i=0;i<7;i++){ if(i>=nw) break; vec4 w=ex(i+1); vec3 d=vL-w.xyz; float l=length(d), r=abs(w.w), sg=1.; if(w.w>=100.){ r=w.w-100.; float e=l/r+(nq.r-.5)*.9; if(e<1.) discard; rm=max(rm,1.-smoothstep(1.,1.42,e)); wd=d/r; }
   else if(w.w>0.){ float e=l/r+(nq.g-.5)*.95; float k=1.-smoothstep(.72,1.05,e); if(k>wo){ wo=k; wd=d/r; } deep=max(deep,1.-smoothstep(.1,.5,e)); }
   else run=max(run,1.-smoothstep(.62,.8,l/r+(nq.b-.5)*1.5));
   float q=length(d.xy+(nq.rg-.5)*2.6)/r; run=max(run,(1.-smoothstep(.2,.55,q))*step(d.z,0.)*smoothstep(-r*(3.+7.*nq.b),-r,d.z)); }
  float drip=smoothstep(1.02-hd.y*1.05,1.10-hd.y*.95,nq.b*.62+nq.r*.38+.16); run=max(run,drip*step(.01,hd.y)); vec3 bl=vec3(hd.w>.5?.045:.075,hd.w>.5?.055:.0035,hd.w>.5?.006:.0025); c=mix(c,bl*(.7+.6*mn)+c*bl*2.,run*.93); gl=mix(gl,.70+.16*nq.r,run); em*=1.-run*.8;
  vec3 meat=mix(vec3(.10,.006,.005),vec3(.40,.045,.028),mt.x*mt.x*1.5); if(hd.w>.5) meat=mix(vec3(.05,.05,.01),vec3(.26,.26,.05),mt.x); float ins=hd.z>.5?smoothstep(-.02,-.2,dot(normalize(vN),VIEW)):0.; 
  float fw=max(wo,max(rm,ins)); if(fw>0.){ vec3 mm=mix(meat,vec3(.52,.30,.13),smoothstep(.35,.0,abs(fw-.42))*(1.-ins)*.55); mm=mix(mm,vec3(.012,.0012,.001),deep*.85); mm*=1.-.45*ins; c=mix(c,mm,smoothstep(0.,.3,fw)); gl=mix(gl,.86,fw); em*=1.-fw; shade=mix(shade,1.,fw); N=ins>.5?normalize(-N+vR*vec3(mt.yz-.5,0.)*1.6):normalize(N-vR*normalize(wd+.001)*.75*max(wo*(1.-deep),rm)+vR*vec3(mt.y-.5,0.,mt.z-.5)*fw*1.7); fles=max(fles,fw); } fles=max(fles,run*.6); }
 em*=vB.w; if(vB.y>0.){ float ch=clamp(vB.y*1.5-mn*.5,0.,1.); c=mix(c,vec3(.012,.01,.009),ch); gl=mix(gl,.18,ch); float cr=smoothstep(.06,.0,abs(texture(uNoise,vL.xz*.045+vL.y*.03).g-.5))*ch*clamp((1.-vB.y)*6.,0.,1.); if(vB.y<1.){ c=mix(c,vec3(1.,.28,.05),cr); em=max(em,cr*.8);} }
 if(vB.y<0.){ c=mix(c,vT,.45); em=max(em,.22); }
 if(vB.z>0.){ float f=vB.z*clamp(.45+.6*N.z+mn*.4,0.,1.); c=mix(c,vec3(.17,.31,.42)*(.7+.6*mn),f*.78); gl=mix(gl,.72,f); }
 if(vB.x>0.){ em=max(em,vB.x*.22); c=mix(c,vec3(1.,.62,.42),vB.x*.45); }
 oA=vec4(sqrt(clamp(c*shade,0.,1.)),em); oN=vec4(octE(N),gl,1.-fles); }`;

  // ---- the ground, painted once into the cache
  // painted at one fixed scale, so every lookup names its mip level (uPx = map units per texel): with automatic ones inside the loops
  // Direct3D needs 3 s to compile this, twice, and the second time freezes the page
  const FS_GROUND = `in vec2 vU; uniform sampler2DArray uG,uGN; uniform sampler2D uNoise; uniform vec4 uMap; uniform vec4 uPath[24]; uniform int uNP; uniform vec2 uFire; uniform float uPx;
layout(location=0) out vec4 oA; layout(location=1) out vec4 oN;
float nz(vec2 p,float l){ return textureLod(uNoise,p,l).r; }
float fb(vec2 p,float s){ float l=log2(256.*s*uPx); return nz(p,l)*.5+nz(p*2.03+.3,l+1.021)*.27+nz(p*4.1+.7,l+2.036)*.15+nz(p*8.3,l+3.053)*.08; }
void lay(int i,vec2 p,float s,out vec3 c,out vec3 n){ vec2 u=p*s; mat2 r=mat2(.83,.56,-.56,.83); float k=smoothstep(.42,.58,nz(p*.0011+float(i)*.37,log2(256.*.0011*uPx))); vec2 v=r*u*1.13+.41; float L=float(i), l=log2(float(textureSize(uG,0).x)*s*uPx)-.7, m=l+.176; vec3 a=textureLod(uG,vec3(u,L),l).rgb,b=textureLod(uG,vec3(v,L),m).rgb; c=mix(a,b,k); c*=c; vec3 na=textureLod(uGN,vec3(u,L),l).rgb,nb=textureLod(uGN,vec3(v,L),m).rgb; nb.xy=(nb.xy-.5)*r+.5; n=mix(na,nb,k); }
void main(){ vec2 s=vec2(uMap.x+vU.x*uMap.z,uMap.y+(1.-vU.y)*uMap.w), p=s; float dF=distance(p,uFire); vec2 wp=p+(vec2(fb(p*.0016,.0016),fb(p*.0016+.5,.0016))-.5)*170.;
 float pd=1e5; for(int i=0;i<uNP;i++){ vec4 q=uPath[i]; vec2 a=q.xy,b=q.zw-a; float t=clamp(dot(wp-a,b)/dot(b,b),0.,1.); pd=min(pd,length(wp-a-b*t)); }
 float big=fb(p*.0008+.13,.0008), mid=fb(p*.0031+.6,.0031), fine=fb(p*.011,.011);
 float path=smoothstep(46.,12.,pd+(fine-.5)*34.), clear=smoothstep(345.,130.,dF+(mid-.5)*260.), ash=smoothstep(92.,30.,dF+(fine-.5)*46.);
 vec2 e=min(p,vec2(1960.,1080.)-p); float edge=smoothstep(230.,20.,min(e.x,e.y)+(big-.5)*260.);
 float gr=smoothstep(.44,.56,big+(mid-.5)*.5), lit=smoothstep(.46,.6,fb(p*.0019+.9,.0019));
 float w[6]; w[0]=.34; w[1]=lit*.72; w[2]=edge*1.3; w[3]=gr*1.05*(1.-edge*.7); w[4]=path*1.5; w[5]=ash*2.6; w[0]+=clear*1.3; w[1]*=1.-clear*.85; w[3]*=(1.-clear*.95)*(1.-path*.9); w[2]*=1.-path*.7; w[4]*=1.-ash;
 float sc[6]=float[6](.0036,.0044,.0052,.0042,.0040,.0058); vec3 ti[6]=vec3[6](vec3(.42,.34,.26),vec3(.235,.195,.15),vec3(.40,.35,.23),vec3(.175,.185,.11),vec3(.48,.40,.30),vec3(.40,.35,.32));
 vec3 C=vec3(0.),N=vec3(0.); float W=0.,mx=0.; vec3 cs[6],ns[6]; for(int i=0;i<6;i++){ if(w[i]<.02){ w[i]=0.; continue; } lay(i,p,sc[i],cs[i],ns[i]); w[i]=w[i]+ns[i].z*.55; mx=max(mx,w[i]); }
 float H=0.; for(int i=0;i<6;i++){ if(w[i]<=0.) continue; float k=max(0.,w[i]-mx+.22); C+=cs[i]*ti[i]*k; N+=ns[i]*k; W+=k; } C/=W; N/=W; H=N.z;
 C*=.62+.8*fb(p*.0055+.2,.0055); C*=mix(vec3(1.),vec3(.80,.92,1.06),edge*.7); vec2 nx=(N.xy-.5)*2.; float gl=.16+.16*(1.-H);
 float wet=smoothstep(.63,.72,fb(p*.0042+.45,.0042))*(1.-ash)*smoothstep(150.,240.,dF)*max(clear*1.2,max(path*1.2,.55)); float pud=smoothstep(.62,.92,wet*1.35-H*.4);
 C*=mix(1.,.55,wet); gl=mix(gl,.55,wet*.8); C=mix(C,vec3(.018,.02,.022),pud*.85); gl=mix(gl,.93,pud); nx*=1.-pud*.97; H*=1.-pud;
 C=mix(C,C*vec3(.5,.42,.4),ash*.5);
 vec3 n=normalize(vec3(nx.x*1.6,-nx.y*1.6,1.)); oA=vec4(sqrt(clamp(C*(.38+.9*H),0.,1.)),0.); oN=vec4(octE(n),gl,1.); gl_FragDepth=1.-(H*6.5-6.+ZB)/ZR; }`;
  // The blood is a thin liquid lying on the ground: uB = (blood, dried blood, bile, dried bile), depths in map units. It fills the ground up to a level, so its edge
  // follows every rut; a film lets the mud show through, a pool is nearly black
  const FS_BLIT = `in vec2 vU; uniform sampler2D uA,uN,uD,uB,uNoise; uniform vec4 uMap; uniform float uWet; layout(location=0) out vec4 oA; layout(location=1) out vec4 oN;
float hz(vec2 u){ return (1.-textureLod(uD,u,0.).r)*ZR-ZB; }
void main(){ vec2 c=(vU*2.-1.-uCam.zw)/uCam.xy; vec2 u=(c-uMap.xy)/uMap.zw; u.y=1.-u.y; if(u.x<0.||u.y<0.||u.x>1.||u.y>1.){ oA=vec4(0.); oN=vec4(.5,.5,0.,1.); gl_FragDepth=.999; return; } vec4 A=textureLod(uA,u,0.), N=textureLod(uN,u,0.); float dp=textureLod(uD,u,0.).r;
#ifdef SOFT
 { vec2 S=vec2(textureSize(uD,0)),t=u*S-.5,f=fract(t); ivec2 i=ivec2(floor(t)),m=ivec2(S)-1; float a=texelFetch(uD,clamp(i,ivec2(0),m),0).r,b=texelFetch(uD,clamp(i+ivec2(1,0),ivec2(0),m),0).r,c2=texelFetch(uD,clamp(i+ivec2(0,1),ivec2(0),m),0).r,d2=texelFetch(uD,clamp(i+1,ivec2(0),m),0).r; if(max(max(a,b),max(c2,d2))-min(min(a,b),min(c2,d2))<.03) dp=mix(mix(a,b,f.x),mix(c2,d2,f.x),f.y); }
#endif
 gl_FragDepth=dp;
 vec4 b=uWet>0.?textureLod(uB,u,0.):vec4(0.); if(b.x+b.y+b.z+b.w>.003){ vec2 e=1./vec2(textureSize(uB,0)); float z=(1.-dp)*ZR-ZB, zl=(hz(u+e*vec2(1.6,.4))+hz(u+e*vec2(-1.6,-.4))+hz(u+e*vec2(.4,-1.6))+hz(u+e*vec2(-.4,1.6)))*.25; float n1=textureLod(uNoise,c*.021,0.).r,n2=textureLod(uNoise,c*.083+.4,0.).g; vec3 al=A.rgb*A.rgb;
  float st=smoothstep(.16,.62,b.y+b.w+(n1-.5)*.5+(n2-.5)*.5), bi=(b.w+b.z*4.)/(b.y+b.w+(b.x+b.z)*4.+.001); al*=mix(vec3(1.),mix(vec3(.50,.10,.08),vec3(.46,.48,.14),bi),st*.86);
  float w=b.x+b.z, d=w*1.25-clamp((z-zl)*.55,-.5,1.4)-.05+(n2-.5)*.16*min(1.,w*4.); d*=smoothstep(.02,.09,w); float cv=smoothstep(0.,.16,d); if(cv>0.){ float q=min(d*1.5,3.); vec3 ab=mix(vec3(.75,8.5,9.5),vec3(4.2,2.3,12.),bi), sc=mix(vec3(.066,.0012,.0009),vec3(.075,.09,.006),bi); vec3 f=al*exp(-ab*q)+sc*(1.-exp(-q*2.6))*(.16+.70*exp(-q*1.5)); al=mix(al,f,cv);
   vec2 g=vec2(textureLod(uB,u+vec2(e.x,0.),0.).x-textureLod(uB,u-vec2(e.x,0.),0.).x,textureLod(uB,u-vec2(0.,e.y),0.).x-textureLod(uB,u+vec2(0.,e.y),0.).x)*.7; float lip=smoothstep(.0,.05,d)*smoothstep(.30,.05,d); vec3 nl=normalize(vec3(-g*(1.+lip*1.5)+(vec2(n1,n2)-.5)*.06,1.)); vec3 no=normalize(mix(octD(N.xy),nl,cv*smoothstep(0.,.35,d+.12))); N=vec4(octE(no),mix(N.z,mix(.52,.88,smoothstep(.10,.75,d))+.05*n2,cv),mix(N.w,.3,cv)); }
  A.rgb=sqrt(al); }
 oA=A; oN=N; }`;
  // one step of the flow: neighbours trade what stands higher (ground + liquid); a thin film clings; everything slowly dries into a stain. uImp: blasts push it outwards
  const FS_FLOW = `in vec2 vU; uniform sampler2D uB,uD; uniform vec4 uMap,uImp[4]; uniform int uNI; uniform float uDry,uFade; layout(location=0) out vec4 o; const float KF=.17;
float hz(vec2 u){ return (1.-textureLod(uD,u,0.).r)*ZR-ZB; }
float ht(vec2 u,vec2 e){ return min(9.,(hz(u)+hz(u+e*.4)+hz(u-e*.4))*.333); }
void main(){ vec2 u=vU,e=1./vec2(textureSize(uB,0)); for(int i=0;i<uNI;i++){ vec2 p=vec2(uMap.x+vU.x*uMap.z,uMap.y+(1.-vU.y)*uMap.w)-uImp[i].xy; float l=length(p)+.01; vec2 q=p/l*uImp[i].w*smoothstep(uImp[i].z,uImp[i].z*.15,l)*min(1.,l*.2); u-=vec2(q.x/uMap.z,-q.y/uMap.w); }
 vec4 c=textureLod(uB,u,0.); float qc=c.x+c.z, Sc=ht(vU,e)*.55+qc; vec2 w=c.xz; for(int i=0;i<4;i++){ vec2 d=i==0?vec2(e.x,0.):i==1?vec2(-e.x,0.):i==2?vec2(0.,e.y):vec2(0.,-e.y); vec4 n=textureLod(uB,u+d,0.); float qn=n.x+n.z, Sn=ht(vU+d,e)*.55+qn, dS=Sn-Sc; if(dS>0.) w+=n.xz/max(qn,1e-4)*min(dS*KF,qn*.22)*smoothstep(.09,.32,qn); else w-=c.xz/max(qc,1e-4)*min(-dS*KF,qc*.22)*smoothstep(.09,.32,qc); }
 w=max(w,vec2(0.)); vec2 s=max(c.yw,min(vec2(1.),w*4.5)); w*=uDry; s*=uFade; w*=uFade; o=vec4(min(w.x,2.),s.x,min(w.y,2.),s.y); }`;
  const FS_POUR = `in vec2 vQ; flat in vec4 v1,v2; uniform sampler2D uNoise; layout(location=0) out vec4 o; void main(){ float l=length(vQ)+(texture(uNoise,vQ*.21+v1.y).r-.5)*.55; float a=smoothstep(1.,.1,l); a*=a; o=vec4(v2.x*a,0.,v2.y*a,0.); }`;

  // ---- detail from the surfaces themselves: corners and contacts darken, edges catch the light. Multiplied (x2) into the colours
  const FS_AO = `in vec2 vU; uniform sampler2D uN,uD; uniform vec2 uRes; uniform float uK; layout(location=0) out vec4 o;
void main(){ vec2 px=vU*uRes; float d0=textureLod(uD,vU,0.).r; vec3 p=unproj(vU,d0), n=octD(textureLod(uN,vU,0.).xy); float a=(fract(52.9829189*fract(dot(floor(px),vec2(.06711056,.00583715)))))*6.283, oc=0.; for(int i=0;i<12;i++){ float f=(float(i)+.6)/12., R=1.5+15.*f*f; a+=2.39996; vec2 q=vU+vec2(cos(a),sin(a))*R*abs(uCam.xy)*.5; vec3 v=unproj(q,textureLod(uD,q,0.).r)-p; float l=length(v)+.01; oc+=max(0.,dot(n,v)/l-.14)*smoothstep(26.,6.,l); } o=vec4(clamp(1.-oc/12.*uK,0.,1.),0.,0.,d0); }`;
  const FS_AOB = `in vec2 vU; uniform sampler2D uA,uD,uN; uniform vec2 uPx,uQx; layout(location=0) out vec4 o;
void main(){ float d=textureLod(uD,vU,0.).r, s=0., W=0.; for(int i=0;i<9;i++){ vec2 k=vec2(float(i%3)-1.,float(i/3)-1.)*1.35; vec2 q=vU+k*uQx; float w=.02+smoothstep(.02,.003,abs(textureLod(uD,q,0.).r-d)); s+=textureLod(uA,q,0.).r*w; W+=w; } s/=W;
 vec3 l=octD(textureLod(uN,vU-vec2(uPx.x,0.),0.).xy), r=octD(textureLod(uN,vU+vec2(uPx.x,0.),0.).xy), t=octD(textureLod(uN,vU+vec2(0.,uPx.y),0.).xy), b=octD(textureLod(uN,vU-vec2(0.,uPx.y),0.).xy); float cv=(r.x-l.x)+(b.y-t.y); float f=s*(1.+clamp(cv*.30,-.32,.38)); o=vec4(vec3(sqrt(clamp(f,0.,1.9))*.5),1.); }`;

  // ---- marks on the ground (blood, scorch, tar) and soft contact shadows
  const VS_STAMP = QUAD + `layout(location=1) in vec4 a0; layout(location=2) in vec4 a1; layout(location=3) in vec4 a2; out vec2 vQ; flat out vec4 v1,v2; void main(){ vec2 q=qv(); vQ=q; v1=a1; v2=a2; float c=cos(a0.w),s=sin(a0.w); vec2 r=vec2(q.x*a1.w,q.y)*a0.z; r=vec2(r.x*c-r.y*s,r.x*s+r.y*c); gl_Position=vec4((a0.x+r.x)*uCam.x+uCam.z,(a0.y+r.y)*uCam.y+uCam.w,0.,1.); }`;
  const FS_STAMP = `in vec2 vQ; flat in vec4 v1,v2; uniform sampler2D uNoise; layout(location=0) out vec4 oA; layout(location=1) out vec4 oN;
void main(){ float ty=v1.x,sd=v1.y,al=v1.z; vec2 q=vQ; float l=length(q),a=atan(q.y,q.x),cov=0.,th=1.; vec2 u=vec2(cos(a),sin(a))*.13+sd; float n1=texture(uNoise,u).r,n2=texture(uNoise,u*3.7+.3).r,n3=texture(uNoise,q*.16+sd).r;
 if(ty<.5){ float w1=texture(uNoise,q*.10+sd).r,w2=texture(uNoise,q*.27-sd).g; float r=.40+(w1-.5)*.85+(w2-.5)*.42+.26*smoothstep(.62,.95,n2); r=max(r,.14); cov=smoothstep(r,r-.06,l)*smoothstep(1.,.93,l); vec2 g=q*5.+sd*31.,f=fract(g)-.5; float h=h21(floor(g)+floor(sd*97.)); float dr=smoothstep(.34*h*(1.15-l),.2*h*(1.15-l),length(f+vec2(h-.5,fract(h*7.)-.5)*.4))*step(.55,h)*step(l,.98); cov=max(cov,dr); th=smoothstep(.0,.35,r-l)*.6+.4*n3; }
 else if(ty<1.5){ float t=q.x*.5+.5; float wd=.62*sqrt(max(0.,t*(1.-t)))*2.*mix(.12,1.,t*t)+(n3-.5)*.2; float br=texture(uNoise,vec2(q.x*.06+sd,q.y*.55+sd*3.)).r; cov=smoothstep(wd,wd-.14,abs(q.y))*smoothstep(.0,.16,br-.30+.42*(t-.35)+(n3-.5)*.3); th=t*.6+br*.4; }
 else if(ty<2.5){ cov=smoothstep(1.,.12,l+(n3-.5)*.55)*(.75+.5*n1); th=.5; }
 else if(ty<3.5){ float w1=texture(uNoise,q*.11+sd).r; float r=.66+.42*(w1-.5)+.12*(n3-.5); cov=smoothstep(r,r-.05,l)*smoothstep(1.,.94,l); th=smoothstep(0.,.3,r-l); }
 else if(ty<4.5) cov=pow(max(0.,1.-l),1.4);
 else if(ty<5.5){ vec2 f=q*vec2(1.,1.25); f.y+=.12*f.x*f.x; float sole=smoothstep(1.,.86,length((f-vec2(.34,0.))/vec2(.60,.62))), heel=smoothstep(1.,.84,length((f-vec2(-.62,0.))/vec2(.32,.44))); cov=max(sole,heel)*smoothstep(.30,.52,n3+.18*sin(q.x*26.)+.1); th=.3; }      // a footprint
 else if(ty<6.5){ float t=q.x*.5+.5, br=texture(uNoise,vec2(q.x*.05+sd,q.y*.62+sd*3.)).r; cov=smoothstep(1.,.75,abs(q.y)+(n3-.5)*.3)*smoothstep(.36,.60,br+.28*(1.-t))*smoothstep(0.,.08,t)*smoothstep(1.,.45,t); th=br; }      // dragged through
 else { for(int k=0;k<3;k++){ float N=k==0?17.:k==1?29.:43., A=(a+3.14159)/6.28318*N+sd*3., id=mod(floor(A),N), h=h21(vec2(id,float(k)*7.+floor(sd*97.))), h2=fract(h*17.3), ln=(.22+.78*h*h)*(1.-.12*float(k)), off=(fract(A)-.5+(h2-.5)*.5)*6.28318/N*l, w=mix(.030,.006,l/ln)*(.6+.9*h2)*(.7+.6*n3); if(l<ln) cov=max(cov,smoothstep(w,w*.5,abs(off+(n3-.5)*.05*l))*step(.22,h2+.35*smoothstep(.5,.2,l))*step(.30+.25*l,texture(uNoise,vec2(l*1.7+h,h2)).g)); vec2 b=vec2(l-ln*(.72+.28*h2),off); cov=max(cov,smoothstep(1.,.6,length(b/vec2(.034,.014)/(.5+h2)))); } float c0=.13+.20*n1*n1; cov=max(cov,smoothstep(c0,c0-.05,l)); th=.55; }      // burst outwards
 cov*=al; if(cov<.004) discard; vec3 c=v2.rgb*mix(1.35,.62,th); oA=vec4(sqrt(c),cov); { vec2 sl=vec2(dFdx(cov*th),-dFdy(cov*th)); oN=vec4(clamp(.5-sl*.9+(vec2(n3,n1)-.5)*.10,.1,.9),v2.w,0.); } oN.a=cov*(ty>3.5&&ty<4.5?0.:.85); }`;

  // ---- light
  const SH = `uniform sampler2DShadow uSh; uniform mat4 uSM[12]; uniform vec4 uSR[12];
float shTap(int i,vec3 p,float r,float rn){ vec4 c=uSM[i]*vec4(p,1.); if(c.w<=0.) return 1.; vec3 q=c.xyz/c.w*.5+.5; if(any(lessThan(q.xy,vec2(.0)))||any(greaterThan(q.xy,vec2(1.)))||q.z>1.) return 1.; vec4 R=uSR[i]; vec2 b=R.zw*.004; vec2 u=clamp(R.xy+q.xy*R.zw,R.xy+b,R.xy+R.zw-b);
 float cs=cos(rn*6.283),sn=sin(rn*6.283); mat2 m=mat2(cs,sn,-sn,cs)*r; float s=0.;
#ifdef SOFT
 s+=texture(uSh,vec3(u+m*vec2(.95,.1),q.z)); s+=texture(uSh,vec3(u+m*vec2(-.35,.88),q.z)); s+=texture(uSh,vec3(u+m*vec2(-.72,-.55),q.z)); s+=texture(uSh,vec3(u+m*vec2(.3,-.6),q.z)); s+=texture(uSh,vec3(u+m*vec2(.12,.35),q.z)); return s*.2;
#else
 s+=texture(uSh,vec3(u+m*vec2(.7,.2),q.z)); s+=texture(uSh,vec3(u-m*vec2(.7,.2),q.z)); return s*.5;
#endif
}
float shade(int i,vec3 p,vec3 lp,float rn){ if(i<0) return 1.; if(i==0){ vec3 d=p-lp; if(abs(d.x)>abs(d.y)) i=d.x>0.?0:1; else i=d.y>0.?2:3; return shTap(i,p,.0016+.0035*smoothstep(60.,420.,length(d.xy)),rn); } return shTap(i,p,.0018,rn); }
`;
  const VS_LIGHT = QUAD + `layout(location=1) in vec4 a0; layout(location=2) in vec4 a1; layout(location=3) in vec4 a2; layout(location=4) in vec4 a3; flat out vec4 l0,l1,l2,l3; uniform float uTop; void main(){ l0=a0; l1=a1; l2=a2; l3=a3; vec2 q=qv(); float y=a0.y-K*a0.z; float r=a0.w; vec2 p=vec2(a0.x+q.x*r,q.y>0.?a0.y+r+4.:min(a0.y-r-K*uTop,y-r)); gl_Position=vec4(p.x*uCam.x+uCam.z,p.y*uCam.y+uCam.w,0.,1.); }`;
  // l0 = position, radius; l1 = colour, shadow index; l2 = direction, outer cosine (-2 = not a cone); l3 = inner cosine, fog amount, core size, wrap
  const LIGHTFN = `float fall(float d,float r,float c){ float x=d/r; x=1.-x*x*x*x; return max(0.,x)*max(0.,x)/(1.+d*d/(c*c)); }`;
  const FS_LIGHT = SH + LIGHTFN + `flat in vec4 l0,l1,l2,l3; uniform sampler2D uA,uN,uD; uniform vec2 uRes; layout(location=0) out vec4 o;
float near(vec3 p,vec3 L,float rn){
#ifdef SOFT
 for(int i=0;i<9;i++){ float t=(float(i)+.35+rn*.9)*1.55; vec3 q=p+L*t; vec4 c=proj(q); vec2 uv=c.xy*.5+.5; float z=(1.-textureLod(uD,uv,0.).r)*ZR-ZB, df=z-q.z; if(df>.3+t*.03&&df<7.) return .22+.5*float(i)/9.; }
#endif
 return 1.; }
void main(){ ivec2 px=ivec2(gl_FragCoord.xy); float d=texelFetch(uD,px,0).r; vec3 p=unproj(gl_FragCoord.xy/uRes,d); vec3 L=l0.xyz-p; float ds=length(L); if(ds>l0.w) discard; L/=max(ds,.01); float at=fall(ds,l0.w,l3.z);
 if(l2.w>-1.5){ float c=dot(-L,l2.xyz); at*=smoothstep(l2.w,l3.x,c); if(at<.0005) discard; }
 at/=1.+max(0.,max(l1.r,max(l1.g,l1.b))*at-2.4)*.34;      // right beside a lamp nothing bleaches white
 vec4 A=texelFetch(uA,px,0),B=texelFetch(uN,px,0); vec3 n=octD(B.xy),al=A.rgb*A.rgb; float nl=dot(n,L), w=l3.w; vec3 W3=vec3(w)+vec3(.42,.13,.07)*(1.-B.w); vec3 df=max(vec3(0.),(nl+W3)/(1.+W3)); float s=1.; if(l1.w>-.5&&df.r>0.){ float rn=h21(gl_FragCoord.xy); s=shade(int(l1.w+.5),p+n*1.6+L*1.2,l0.xyz,rn); if(s>.05) s*=near(p+n*.35,L,rn); } 
 vec3 h=normalize(L+VIEW); float gl=B.z, e=exp2(1.+gl*8.); float sp=min(5.,pow(max(dot(n,h),0.),e)*(e+8.)*.04*gl*gl*max(nl,0.)); float fr=.05+.6*gl*gl*pow(1.-max(dot(h,VIEW),0.),4.);
 o=vec4((al*df+vec3(sp*(.25+fr*2.)))*l1.rgb*at*s,0.); }`;
  const FS_AMB = `in vec2 vU; uniform sampler2D uA,uN,uD,uNoise; uniform sampler2DShadow uSun; uniform mat4 uSunM; uniform vec3 uSunD,uSunC,uSky,uGnd; uniform float uSunS; layout(location=0) out vec4 o;
void main(){ ivec2 px=ivec2(gl_FragCoord.xy); float d=texelFetch(uD,px,0).r; vec4 A=texelFetch(uA,px,0),B=texelFetch(uN,px,0); vec3 al=A.rgb*A.rgb,n=octD(B.xy),p=unproj(vU,d); float gl=B.z;
 float rd=clamp((al.r-al.b*3.)/(al.r+.002),0.,1.)*gl; vec3 sk=mix(uSky,vec3(dot(uSky,vec3(.3333)))*vec3(.66,.46,.42),rd);
 vec3 c=al*mix(uGnd,uSky,n.z*.5+.5); float gz=pow(1.-max(dot(n,VIEW),0.),3.); c+=sk*gz*(.10+.5*gl*gl*(.3+.7*B.w))*.55; float rz=reflect(-VIEW,n).z; { float rf=texture(uNoise,p.xy*.0045).r*.7+texture(uNoise,p.xy*.017+.3).g*.3; c+=sk*gl*gl*gl*.30*smoothstep(-.2,1.,rz)*smoothstep(.40,.80,rf)*.62*(.25+.75*B.w); }
 float nl=dot(n,uSunD); if(nl>-.2&&uSunS>0.){ float s=1.; vec4 q=uSunM*vec4(p+n*2.2,1.); vec3 u=q.xyz*.5+.5; if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.){ float a=h21(gl_FragCoord.xy)*6.283; mat2 m=mat2(cos(a),sin(a),-sin(a),cos(a))*.0012; s=(texture(uSun,vec3(u.xy+m*vec2(.9,.1),u.z))+texture(uSun,vec3(u.xy+m*vec2(-.4,.85),u.z))+texture(uSun,vec3(u.xy+m*vec2(-.6,-.65),u.z))+texture(uSun,vec3(u.xy+m*vec2(.25,-.4),u.z)))*.25; }
  float df=max(0.,(nl+.12)/1.12); vec3 h=normalize(uSunD+VIEW); float e=exp2(1.+gl*8.); float sp=min(2.2,pow(max(dot(n,h),0.),e)*(e+8.)*.04*gl*gl*max(nl,0.)); c+=(al*df+sp*mix(.3,.10,rd))*uSunC*s; }
 c+=al*A.a*A.a*9.; o=vec4(c,1.); }`;
  // ---- fog: light seen in the air, at a quarter of the resolution
  const FS_FOGB = `in vec2 vU; uniform sampler2D uD,uNoise; uniform vec4 uFog; uniform float uT; layout(location=0) out vec4 o; void main(){ float d=textureLod(uD,vU,0.).r; vec3 p=unproj(vU,d); vec2 q=unproj(vU,1.-(16.+ZB)/ZR).xy; float n=texture(uNoise,q*.00065+vec2(uT*.0045,uT*.0016)).r*.6+texture(uNoise,q*.0019-vec2(uT*.007,-uT*.003)).g*.4; float a=clamp((n-.34)*2.4,0.,1.); a*=clamp((62.-p.z)/62.,0.,1.); o=vec4(uFog.rgb*a*uFog.a,a*uFog.a); }`;
  const FS_FOGL = SH + LIGHTFN + `flat in vec4 l0,l1,l2,l3; uniform sampler2D uD,uNoise; uniform vec2 uRes; uniform float uT,uFogL; layout(location=0) out vec4 o;
void main(){ vec2 uv=gl_FragCoord.xy/uRes; float d=textureLod(uD,uv,0.).r; float zo=(1.-d)*ZR-ZB; float pz=max(20.,min(zo+4.,46.)); vec3 p=unproj(uv,1.-(pz+ZB)/ZR); vec3 L=l0.xyz-p; float ds=length(L.xy); if(ds>l0.w||l3.y<=0.) discard; float x=1.-ds/l0.w; float at=x*x/(1.+ds/(l3.z*.9));
 if(l2.w>-1.5){ vec2 a=normalize(-L.xy),b=normalize(l2.xy); at*=smoothstep(l2.w-.02,l3.x+.05,dot(a,b)); if(at<.0005) discard; }
 float s=1.; if(l1.w>-.5) s=shade(int(l1.w+.5),p,l0.xyz,h21(gl_FragCoord.xy)); float n=texture(uNoise,p.xy*.0016+vec2(uT*.012,uT*.004)).r*.6+texture(uNoise,p.xy*.0052-vec2(uT*.02,uT*.005)).g*.4; o=vec4(l1.rgb*at*s*(.35+1.3*n*n*1.6)*l3.y*uFogL,0.); }`;
  const FS_PLATE = `in vec2 vU; uniform sampler2D uA,uN,uD; layout(location=0) out vec4 oA; layout(location=1) out vec4 oN; void main(){ oA=textureLod(uA,vU,0.); oN=textureLod(uN,vU,0.); gl_FragDepth=textureLod(uD,vU,0.).r; }`;
  const FS_COPY = `in vec2 vU; uniform sampler2D uA; layout(location=0) out vec4 o; void main(){ o=textureLod(uA,vU,0.); }`;

  const FS_FOGC = `in vec2 vU; uniform sampler2D uA; layout(location=0) out vec4 o; void main(){ vec4 c=textureLod(uA,vU,0.); float m=max(c.r,max(c.g,c.b)); o=vec4(c.rgb/(1.+m*5.),c.a); }`;      // haze never whites the picture out
  // ---- flames
  const VS_FLAME = QUAD + `layout(location=1) in vec4 a0; layout(location=2) in vec4 a1; out vec2 vQ; flat out vec4 v1; void main(){ vec2 q=qv(); vQ=vec2(q.x,q.y*.5+.5); v1=a1; vec3 p=a0.xyz; gl_Position=vec4((p.x+q.x*a0.w)*uCam.x+uCam.z,(p.y-K*p.z-(q.y*.5+.5)*a1.x*a0.w)*uCam.y+uCam.w,1.-2.*(p.z+a0.w*.9+ZB)/ZR,1.); }`;
  const FS_FLAME = `in vec2 vQ; flat in vec4 v1; uniform sampler2D uNoise; uniform float uT; layout(location=0) out vec4 o;
void main(){ vec2 q=vQ; float t=uT*v1.w+v1.y*7., y=q.y; float n=texture(uNoise,vec2(q.x*.16+v1.y,y*.13-t*.17)).r, n2=texture(uNoise,vec2(q.x*.42+v1.y*3.,y*.30-t*.36)).g, n3=texture(uNoise,vec2(q.x*.95-v1.y,y*.62-t*.72)).b;
 float x=q.x+(n-.5)*1.5*y*(.5+y)+(n2-.5)*.45*y; float w=.60*pow(max(0.,1.-y),.72)*smoothstep(-.03,.16,y)+.02; float f=1.-abs(x)/w; f=f*.9+(n2-.5)*1.15*(.25+y)+(n3-.5)*.7*(.2+y)-y*.28; f*=smoothstep(1.,.72,y);
 float h=smoothstep(.02,.95,f); if(h<=.004) discard; vec3 c=mix(vec3(.42,.03,.004),vec3(1.25,.24,.018),smoothstep(0.,.45,h)); c=mix(c,vec3(1.9,.74,.10),smoothstep(.36,.8,h)); c=mix(c,vec3(2.7,1.65,.55),smoothstep(.78,1.,h)); float a=smoothstep(0.,.28,h); o=vec4(c*a*v1.z,a*.55); }`;

  // ---- every other bit in the air. a0 = position, size; a1 = rotation, stretch, type, seed; a2 = colour, alpha; a3 = age 0..1, lit, additive, -
  const VS_FX = QUAD + `layout(location=1) in vec4 a0; layout(location=2) in vec4 a1; layout(location=3) in vec4 a2; layout(location=4) in vec4 a3; out vec2 vQ; out vec3 vL; flat out vec4 v1,v2,v3; uniform vec4 uPL[24]; uniform int uNL; uniform vec3 uAmb;
void main(){ vec2 q=qv(); vQ=q; v1=a1; v2=a2; v3=a3; float c=cos(a1.x),s=sin(a1.x); vec2 r=vec2(q.x*a1.y,q.y)*a0.w; r=vec2(r.x*c-r.y*s,r.x*s+r.y*c); vec3 p=a0.xyz; vL=vec3(1.); if(a3.y>0.){ vL=uAmb; for(int i=0;i<uNL;i++){ vec4 a=uPL[i*2],b=uPL[i*2+1]; float d=distance(p,a.xyz); float x=max(0.,1.-d/a.w); vL+=b.rgb*x*x/(1.+d*d/(b.w*b.w)); } vL=mix(vec3(1.),min(vL,vec3(1.5)),a3.y); }
 gl_Position=vec4((p.x+r.x)*uCam.x+uCam.z,(p.y-K*p.z+r.y)*uCam.y+uCam.w,1.-2.*(min(p.z,ZR-ZB-2.)+ZB)/ZR,1.); }`;
  const FS_FX = `in vec2 vQ; in vec3 vL; flat in vec4 v1,v2,v3; uniform sampler2D uNoise; uniform float uT; layout(location=0) out vec4 o;
void main(){ int ty=int(v1.z+.5); vec2 q=vQ; float l=length(q),a=0.,t=v3.x; vec3 c=v2.rgb; float add=v3.z;
 if(ty==0){ a=pow(max(0.,1.-l),2.2); }                                                                    // glow
 else if(ty==1){ a=smoothstep(1.,.0,abs(q.y))*smoothstep(-1.,.7,q.x)*smoothstep(1.,.85,q.x); c*=1.+2.*smoothstep(.5,0.,abs(q.y)); }     // streak: head at +x
 else if(ty==2){ float n=texture(uNoise,q*.17+v1.w+vec2(0.,t*.06)).r,m=texture(uNoise,q*.41-v1.w-vec2(t*.1,0.)).g; a=smoothstep(1.,.15,l+(n-.5)*.9+(m-.5)*.45); a*=.55+.6*n; c*=.72+.56*m; c*=mix(1.12,.8,q.y*.5+.5); }               // smoke
 else if(ty==3){ float n=texture(uNoise,q*.15+v1.w-vec2(t*.22,0.)).r,m=texture(uNoise,q*.42+v1.w*2.-vec2(t*.5,0.)).g; float f=1.-l+(n-.5)*1.1+(m-.5)*.7-t*.55; float h=smoothstep(.0,.95,f); a=smoothstep(0.,.3,h)*(1.-t*t); vec3 k=mix(vec3(.35,.035,.006),vec3(1.2,.22,.02),smoothstep(0.,.45,h)); k=mix(k,vec3(1.9,.86,.17),smoothstep(.4,.95,h)*(1.-t*.7)); c*=k; }      // fire
 else if(ty==4){ float n=texture(uNoise,q*vec2(.13,.09)+v1.w*7.).r; vec2 k=vec2(q.x,q.y*(1.25+.7*q.x)); float e=length(k)+(n-.5)*1.1; a=smoothstep(.92,.66,e); c*=.7+.5*n; c+=vL*.55*smoothstep(.34,.1,length(k-vec2(.25,-.3)))*step(.5,v3.y); }                                    // drop
 else if(ty==5){ float w=v1.w; a=smoothstep(w,0.,abs(l-(1.-w)))*smoothstep(1.,.97,l); a*=.75+.5*texture(uNoise,q*.5+t).r; }                                     // ring
 else if(ty==6){ float an=atan(q.y,q.x); float k=abs(cos(an*2.5+v1.w)); float r=mix(.22,1.,pow(k,7.)); a=pow(max(0.,1.-l/r),1.3); c*=1.+4.*smoothstep(.4,0.,l); }                        // muzzle star
 else if(ty==7){ vec2 u=abs(q); float n=texture(uNoise,q*.12+v1.w).r; a=step(u.x+u.y*.7+(n-.5)*.7,.92); c*=.55+.9*smoothstep(.6,-.8,q.y+q.x*.4+(n-.5)); }                                 // chunk
 else if(ty==8){ a=smoothstep(1.,.2,abs(q.y)); c*=1.+5.*smoothstep(.35,0.,abs(q.y)); }                                                                                // bolt / beam body
 else if(ty==9){ float n=texture(uNoise,vec2(atan(q.y,q.x)*.16,l*.25-uT*.35)+v1.w).r; float r=.86; a=smoothstep(r-.42,r,l)*smoothstep(1.,r,l)*(.3+n*1.4); }                               // wide wall of light
 else if(ty==10){ float sw=atan(q.y,q.x)*3.+log(max(l,.05))*6.+uT*4.; a=(.5+.5*sin(sw))*smoothstep(1.,.2,l)*smoothstep(.05,.25,l); }                                    // vortex
 else if(ty==11){ a=smoothstep(1.,.6,abs(q.y)+q.x*q.x*.75); c*=.8+.4*q.y; }                                                                                                     // leaf
 else if(ty==13){ float n=texture(uNoise,vec2(q.x*2.2+uT*2.4,q.y*.12+v1.w)).r; a=smoothstep(1.,.0,abs(q.y))*smoothstep(-1.,-.35,q.x)*smoothstep(1.,.86,q.x)*(.6+.7*n); c*=1.+2.2*smoothstep(.3,0.,abs(q.y)); }                       // pillar of light, fading upwards (-x)
 else { a=smoothstep(1.,.9,l)*(.35+.65*smoothstep(.75,1.,l)); }                                                                                               // telegraph disc
 a*=v2.a; if(a<.003) discard; c*=vL; o=vec4(c*a,a*(1.-add)); }`;

  // ---- bloom and the final picture
  const FS_DOWN = `in vec2 vU; uniform sampler2D uA; uniform vec2 uPx; uniform float uTh; layout(location=0) out vec4 o; void main(){ vec3 c=textureLod(uA,vU+uPx*vec2(-.5,-.5),0.).rgb+textureLod(uA,vU+uPx*vec2(.5,-.5),0.).rgb+textureLod(uA,vU+uPx*vec2(-.5,.5),0.).rgb+textureLod(uA,vU+uPx*vec2(.5,.5),0.).rgb; c*=.25; if(uTh>0.){ float l=max(c.r,max(c.g,c.b)); c*=smoothstep(uTh*.55,uTh*1.9,l); c=min(c,vec3(9.)); } o=vec4(c,1.); }`;
  const FS_UP = `in vec2 vU; uniform sampler2D uA; uniform vec2 uPx; uniform float uK; layout(location=0) out vec4 o; void main(){ vec3 c=textureLod(uA,vU+uPx*vec2(-1.,0.),0.).rgb+textureLod(uA,vU+uPx*vec2(1.,0.),0.).rgb+textureLod(uA,vU+uPx*vec2(0.,-1.),0.).rgb+textureLod(uA,vU+uPx*vec2(0.,1.),0.).rgb+.6*(textureLod(uA,vU+uPx*vec2(.8,.8),0.).rgb+textureLod(uA,vU+uPx*vec2(-.8,.8),0.).rgb+textureLod(uA,vU+uPx*vec2(.8,-.8),0.).rgb+textureLod(uA,vU+uPx*vec2(-.8,-.8),0.).rgb); o=vec4(c/6.4*uK,0.); }`;
  const FS_TONE = `in vec2 vU; uniform sampler2D uA,uB; uniform float uT,uExp,uBloom,uSat,uVig,uRed; uniform vec3 uTint; uniform vec4 uHaze; layout(location=0) out vec4 o;
vec3 aces(vec3 x){ return clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0.,1.); }
void main(){ vec2 u=vU; vec2 c=(u*2.-1.-uCam.zw)/uCam.xy; vec2 h=(c-uHaze.xy)/uHaze.zw; float hz=exp(-dot(h,h))*step(0.,uHaze.z); u+=vec2(sin(c.y*.16+uT*9.)+sin(c.y*.29-uT*13.),cos(c.x*.19+uT*8.))*hz*vec2(.00055,.0004);
 vec3 x=textureLod(uA,u,0.).rgb; float mx=max(x.r,max(x.g,x.b)); x*=1./(1.+max(0.,mx-.9)*.42); x+=textureLod(uB,u,0.).rgb*uBloom; x*=uExp; float l=dot(x,vec3(.2126,.7152,.0722)); x=mix(vec3(l),x,uSat)*uTint; x=aces(x*.82); x=pow(x,vec3(1./2.2)); vec2 v=vU-.5; x*=1.-uVig*smoothstep(.18,.62,dot(v,v)*1.25); x=mix(x,x*vec3(1.05,.45,.4)+vec3(.05,0.,0.),uRed*smoothstep(.12,.45,dot(v,v))); o=vec4(x,dot(x,vec3(.299,.587,.114))); }`;
  const FS_FXAA = `in vec2 vU; uniform sampler2D uA; uniform vec2 uPx; uniform float uT; layout(location=0) out vec4 o; void main(){ vec4 M=textureLod(uA,vU,0.); float a=textureLod(uA,vU+uPx*vec2(-1,-1),0.).a,b=textureLod(uA,vU+uPx*vec2(1,-1),0.).a,c=textureLod(uA,vU+uPx*vec2(-1,1),0.).a,d=textureLod(uA,vU+uPx*vec2(1,1),0.).a,m=M.a; float lo=min(m,min(min(a,b),min(c,d))),hi=max(m,max(max(a,b),max(c,d))); vec3 r=M.rgb; if(hi-lo>max(.03,hi*.11)){ vec2 g=vec2(-((a+b)-(c+d)),(a+c)-(b+d)); float k=max((a+b+c+d)*.03125,.0078); g=clamp(g/(min(abs(g.x),abs(g.y))+k),-6.,6.)*uPx; vec3 A=.5*(textureLod(uA,vU-g*.1667,0.).rgb+textureLod(uA,vU+g*.1667,0.).rgb),B=A*.5+.25*(textureLod(uA,vU-g*.5,0.).rgb+textureLod(uA,vU+g*.5,0.).rgb); float lb=dot(B,vec3(.299,.587,.114)); r=lb<lo||lb>hi?A:B; }
 r*=1.+clamp((m-(a+b+c+d)*.25)*.8,-.07,.10)/max(m,.10);        // a touch of sharpness: skin and stone keep their grain
 r+=(h21(gl_FragCoord.xy+fract(uT)*61.)-.5)*.022; o=vec4(r,1.); }`;

  function create(canvas) {
    const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance', desynchronized: false, failIfMajorPerformanceCaveat: !root.LE_SOFT_GL });      // no real graphics card: null, and the flat look stands in (the lab sets LE_SOFT_GL)
    if (!gl) return null;
    const cbf = gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float');
    if (!cbf) return null;
    gl.getExtension('OES_texture_float_linear');
    const G = { gl, K, ZB, ZR, MAXB, ROWS, ok: true, soft: true, stats: { tris: 0 } };
    const progs = {};
    function prog(name, vs, fs, def) {
      const mkS = (t, src) => { const s = gl.createShader(t); gl.shaderSource(s, HEAD + (def || '') + src); gl.compileShader(s); return s; };
      const p = gl.createProgram(), a = mkS(gl.VERTEX_SHADER, vs), b = mkS(gl.FRAGMENT_SHADER, fs); gl.attachShader(p, a); gl.attachShader(p, b); gl.linkProgram(p);
      progs[name] = { p, a, b, u: null, name }; return progs[name];
    }
    function use(P) {
      if (!P.u) {
        if (!gl.getProgramParameter(P.p, gl.LINK_STATUS)) { if (gl.isContextLost()) throw new Error('gl lost'); throw new Error('shader ' + P.name + ': ' + (gl.getShaderInfoLog(P.a) || '') + (gl.getShaderInfoLog(P.b) || '') + (gl.getProgramInfoLog(P.p) || '')); }
        P.u = {}; const n = gl.getProgramParameter(P.p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const f = gl.getActiveUniform(P.p, i), k = f.name.replace('[0]', ''); P.u[k] = { l: gl.getUniformLocation(P.p, f.name), t: f.type, a: f.size > 1 }; }
      }
      gl.useProgram(P.p); cur = P; unit = 0; return P;
    }
    let cur = null, unit = 0;
    function U(k, v, target) {
      const q = cur.u[k]; if (!q) return;
      switch (q.t) {
        case gl.FLOAT: q.a ? gl.uniform1fv(q.l, v) : gl.uniform1f(q.l, v); break;
        case gl.FLOAT_VEC2: gl.uniform2fv(q.l, v); break; case gl.FLOAT_VEC3: gl.uniform3fv(q.l, v); break; case gl.FLOAT_VEC4: gl.uniform4fv(q.l, v); break;
        case gl.FLOAT_MAT4: gl.uniformMatrix4fv(q.l, false, v); break; case gl.INT: gl.uniform1i(q.l, v); break;
        default: gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(target || gl.TEXTURE_2D, v); gl.uniform1i(q.l, unit++);
      }
    }
    prog('model', VS_MODEL, FS_MODEL); prog('skin', VS_MODEL, FS_MODEL, '#define SKIN\n'); prog('shadow', VS_MODEL, FS_SHADOW, '#define SHADOW\n'); prog('ground', FSQ, FS_GROUND); prog('blit', FSQ, FS_BLIT, '#define SOFT\n'); prog('flow', FSQ, FS_FLOW); prog('pour', VS_STAMP, FS_POUR); prog('ao', FSQ, FS_AO); prog('aob', FSQ, FS_AOB); prog('stamp', VS_STAMP, FS_STAMP);
    prog('amb', FSQ, FS_AMB); prog('light', VS_LIGHT, FS_LIGHT, '#define SOFT\n'); prog('lightF', VS_LIGHT, FS_LIGHT); prog('fogB', FSQ, FS_FOGB); prog('fogL', VS_LIGHT, FS_FOGL); prog('copy', FSQ, FS_COPY); prog('plate', FSQ, FS_PLATE); prog('fogC', FSQ, FS_FOGC);
    prog('flame', VS_FLAME, FS_FLAME); prog('fx', VS_FX, FS_FX); prog('down', FSQ, FS_DOWN); prog('up', FSQ, FS_UP); prog('tone', FSQ, FS_TONE); prog('fxaa', FSQ, FS_FXAA);

    const tex = (w, h, ifmt, fmt, type, filt, wrap) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, ifmt, w, h); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filt); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filt); const wr = wrap || gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wr); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wr); return t; };
    const fbo = (cols, dep) => { const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); cols.forEach((t, i) => gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, t, 0)); if (dep) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, dep, 0); if (cols.length) gl.drawBuffers(cols.map((t, i) => gl.COLOR_ATTACHMENT0 + i)); else { gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); } return f; };
    const rgba8 = (w, h, f) => tex(w, h, gl.RGBA8, 0, 0, f || gl.NEAREST), dep = (w, h) => tex(w, h, gl.DEPTH_COMPONENT24, 0, 0, gl.NEAREST), hdr = (w, h) => tex(w, h, gl.RGBA16F, 0, 0, gl.LINEAR);
    const shadowTex = (w, h) => { const t = tex(w, h, gl.DEPTH_COMPONENT24, 0, 0, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL); return t; };

    // a tiling noise sheet (four independent fields)
    const NS = 256, nz = new Uint8Array(NS * NS * 4);
    { let sd = 99; const rn = () => ((sd = Math.imul(sd, 1664525) + 1013904223 >>> 0) / 4294967296); for (let ch = 0; ch < 4; ch++) { const f = new Float32Array(NS * NS); let am = 1, tot = 0; for (let o = 0; o < 5; o++) { const n = 6 << o, g = new Float32Array(n * n).map(rn); for (let y = 0; y < NS; y++) for (let x = 0; x < NS; x++) { const u = x / NS * n, v = y / NS * n, i = u | 0, j = v | 0; let a = u - i, b = v - j; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); const i1 = (i + 1) % n, j1 = (j + 1) % n; f[y * NS + x] += am * ((g[j * n + i] * (1 - a) + g[j * n + i1] * a) * (1 - b) + (g[j1 * n + i] * (1 - a) + g[j1 * n + i1] * a) * b); } tot += am; am *= .52; } let lo = 9, hi = 0; for (const v of f) { lo = Math.min(lo, v); hi = Math.max(hi, v); } for (let i = 0; i < f.length; i++) nz[i * 4 + ch] = Math.max(0, Math.min(255, ((f[i] - lo) / (hi - lo) - .5) * 1.25 * 255 + 127.5)); } }
    const noise = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, noise); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, NS, NS, 0, gl.RGBA, gl.UNSIGNED_BYTE, nz); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    // image strips (layers stacked downwards) -> texture arrays
    const arr = {};
    G.loadStrip = (key, img) => { const n = img.width, L = Math.round(img.height / n), t = gl.createTexture(), c = document.createElement('canvas'); c.width = n; c.height = img.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0); gl.bindTexture(gl.TEXTURE_2D_ARRAY, t); gl.texStorage3D(gl.TEXTURE_2D_ARRAY, Math.floor(Math.log2(n)) + 1, gl.RGBA8, n, n, L); for (let i = 0; i < L; i++) gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, n, n, 1, gl.RGBA, gl.UNSIGNED_BYTE, g.getImageData(0, i * n, n, n)); gl.generateMipmap(gl.TEXTURE_2D_ARRAY); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.LINEAR); const an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an) gl.texParameterf(gl.TEXTURE_2D_ARRAY, an.TEXTURE_MAX_ANISOTROPY_EXT, 4); arr[key] = t; };

    // skins: the painted sheets every body shares (colour, relief, shine + glow + tint). Without them bodies show their painted vertices
    let skin = null; const sheet = (img) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, img); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.BROWSER_DEFAULT_WEBGL); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAX_LEVEL, 6); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; };
    G.maxTex = gl.getParameter(gl.MAX_TEXTURE_SIZE); G.loadSkin = (a, n, x) => { skin = [sheet(a), sheet(n), sheet(x)]; };
    // ---- models
    const models = G.models = {}; const STR = 24;
    const iBuf = gl.createBuffer(); const IST = 32;
    function mesh(vtx, idx) {
      const vao = gl.createVertexArray(); gl.bindVertexArray(vao); const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, vtx, gl.STATIC_DRAW); const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
      const at = (l, n, t, nm, o) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, t, nm, STR, o); };
      at(0, 3, gl.SHORT, false, 0); at(1, 2, gl.UNSIGNED_BYTE, true, 6); at(2, 3, gl.BYTE, true, 8); at(3, 1, gl.UNSIGNED_BYTE, false, 11); at(4, 4, gl.UNSIGNED_BYTE, true, 12); at(5, 2, gl.UNSIGNED_BYTE, false, 16); at(6, 1, gl.UNSIGNED_BYTE, true, 18); at(7, 2, gl.UNSIGNED_SHORT, true, 20);
      gl.bindVertexArray(null); return { vao, n: idx.length };
    }
    G.addModels = (bin, list) => { for (const e of list) { const m = { name: e.n, j: e.j, b: e.b, pa: e.pa, lo3: e.lo3, hi3: e.hi3, bi: {}, skin: !!e.skin }; e.b.forEach((b, i) => { m.bi[b] = i; }); m.hi = mesh(new Uint8Array(bin, e.hi[0], e.hi[1] * STR), new Uint16Array(bin, e.hi[2], e.hi[3])); m.lo = mesh(new Uint8Array(bin, e.lo[0], e.lo[1] * STR), new Uint16Array(bin, e.lo[2], e.lo[3])); models[e.n] = m; } };
    G.addMesh = (name, vtx, idx) => { const q = mesh(vtx, idx); models[name] = { name, j: [[0, 0, 0]], b: ['root'], pa: [-1], bi: { root: 0 }, hi: q, lo: q }; };
    const bTex = tex(RW, ROWS, gl.RGBA32F, 0, 0, gl.NEAREST);

    // ---- targets that follow the canvas
    let T = null;
    let CW = 1, CH = 1;
    G.size = (w, h, cw, ch) => {
      CW = cw || w; CH = ch || h; if (canvas.width !== CW) canvas.width = CW; if (canvas.height !== CH) canvas.height = CH;
      if (T && T.w === w && T.h === h) return; if (T) { for (const t of T.tex) gl.deleteTexture(t); for (const f of T.fb) gl.deleteFramebuffer(f); }
      const q = T = { w, h, tex: [], fb: [] }, tt = (t) => (q.tex.push(t), t), ff = (f) => (q.fb.push(f), f);
      q.A = tt(rgba8(w, h)); q.N = tt(rgba8(w, h)); q.D = tt(dep(w, h)); q.H = tt(hdr(w, h)); q.L = tt(rgba8(w, h, gl.LINEAR)); q.fG = ff(fbo([q.A, q.N], q.D)); q.fA = ff(fbo([q.A], q.D)); q.fL = ff(fbo([q.H])); q.fF = ff(fbo([q.H], q.D)); q.fO = ff(fbo([q.L])); q.fA1 = ff(fbo([q.A])); q.ow = Math.ceil(w / 2); q.oh = Math.ceil(h / 2); q.O = tt(rgba8(q.ow, q.oh, gl.LINEAR)); q.fAO = ff(fbo([q.O]));
      q.fw = Math.ceil(w / 4); q.fh = Math.ceil(h / 4); q.F = tt(hdr(q.fw, q.fh)); q.fFog = ff(fbo([q.F])); q.B = []; let bw = w, bh = h; for (let i = 0; i < 6; i++) { bw = Math.max(2, bw >> 1); bh = Math.max(2, bh >> 1); const t = tt(hdr(bw, bh)); q.B.push({ t, f: ff(fbo([t])), w: bw, h: bh }); }
    };
    // ---- the cached ground
    let C = null; const mapCam = (m) => [2 / m[2], -2 / m[3], -1 - 2 * m[0] / m[2], 1 + 2 * m[1] / m[3]];
    G.ground = (map, s) => {
      const w = Math.min(4096, Math.round(map[2] * s)), h = Math.min(4096, Math.round(map[3] * s)); if (C && C.w === w && C.h === h) return false; if (C) { gl.deleteTexture(C.A); gl.deleteTexture(C.N); gl.deleteTexture(C.D); gl.deleteFramebuffer(C.f); gl.deleteFramebuffer(C.f2); if (C.P) { C.P.forEach((t) => gl.deleteTexture(t)); gl.deleteFramebuffer(C.fP); } for (const b of C.B) { gl.deleteTexture(b.t); gl.deleteFramebuffer(b.f); } }
      C = { w, h, map, A: rgba8(w, h, gl.LINEAR), N: rgba8(w, h, gl.LINEAR), D: dep(w, h) }; C.f = fbo([C.A, C.N], C.D); C.f2 = fbo([C.A, C.N]); C.cam = mapCam(map); C.bw = Math.round(map[2] / 2); C.bh = Math.round(map[3] / 2); C.B = [0, 1].map(() => { const t = hdr(C.bw, C.bh); return { t, f: fbo([t]) }; }); G.dryUp(); return true;
    };
    const state = (o) => { o.depth ? gl.enable(gl.DEPTH_TEST) : gl.disable(gl.DEPTH_TEST); gl.depthMask(!!o.write); gl.depthFunc(o.always ? gl.ALWAYS : gl.LEQUAL); o.cull ? gl.enable(gl.CULL_FACE) : gl.disable(gl.CULL_FACE); if (o.blend) { gl.enable(gl.BLEND); gl.blendFuncSeparate(...o.blend); } else gl.disable(gl.BLEND); };
    const tri = () => { gl.bindVertexArray(null); gl.drawArrays(gl.TRIANGLES, 0, 3); };
    G.paintGround = (paths, fire) => { gl.bindFramebuffer(gl.FRAMEBUFFER, C.f); gl.viewport(0, 0, C.w, C.h); state({ depth: 1, write: 1, always: 1 }); use(progs.ground); U('uG', arr.ground, gl.TEXTURE_2D_ARRAY); U('uGN', arr.groundN, gl.TEXTURE_2D_ARRAY); U('uNoise', noise); U('uMap', C.map); U('uPx', C.map[2] / C.w); U('uPath', paths); U('uNP', paths.length / 4); U('uFire', fire); tri(); };
    // the clean plate: the ground as it was before anybody bled on it. G.coat blends it back over what lies there, a strip at a time; with deep the
    // bodies' relief goes too
    G.keepPlate = () => { if (!C.P) { C.P = [rgba8(C.w, C.h), rgba8(C.w, C.h), dep(C.w, C.h)]; C.fP = fbo([C.P[0], C.P[1]], C.P[2]); } gl.bindFramebuffer(gl.READ_FRAMEBUFFER, C.f); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, C.fP); const b = (m) => gl.blitFramebuffer(0, 0, C.w, C.h, 0, 0, C.w, C.h, m, gl.NEAREST); gl.disable(gl.SCISSOR_TEST); gl.readBuffer(gl.COLOR_ATTACHMENT0); gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.NONE]); b(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.readBuffer(gl.COLOR_ATTACHMENT1); gl.drawBuffers([gl.NONE, gl.COLOR_ATTACHMENT1]); b(gl.COLOR_BUFFER_BIT); gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]); gl.readBuffer(gl.COLOR_ATTACHMENT0); };
    G.coat = (k, part, deep) => { if (!C.P) return; gl.enable(gl.SCISSOR_TEST); gl.scissor(0, Math.floor(C.h * part[0]), C.w, Math.ceil(C.h * part[1])); gl.bindFramebuffer(gl.FRAMEBUFFER, C.f); gl.viewport(0, 0, C.w, C.h); state({ depth: 1, write: deep, always: 1, blend: [gl.CONSTANT_ALPHA, gl.ONE_MINUS_CONSTANT_ALPHA, gl.CONSTANT_ALPHA, gl.ONE_MINUS_CONSTANT_ALPHA] }); gl.blendColor(0, 0, 0, k); use(progs.plate); U('uA', C.P[0]); U('uN', C.P[1]); U('uD', C.P[2]); tri(); gl.disable(gl.SCISSOR_TEST); };

    // ---- instances. add(model, matrices 3x4 per bone (Float32Array 12*n) or null + base matrix, tint, fx)
    const bones = new Float32Array(RS * ROWS); let rows = 0; const queues = new Map();
    G.begin = () => { rows = 0; queues.clear(); };
    // returns the row, so the caller can queue the same pose again (shadow only, other pass)
    G.pose = (M, n, ext) => { if (rows >= ROWS) return -1; const o = rows * RS; bones.set(n === undefined || n * 12 === M.length ? M : M.subarray(0, n * 12), o); if (ext) bones.set(ext, o + MAXB * 12); else bones[o + MAXB * 12] = bones[o + MAXB * 12 + 1] = 0; return rows++; };
    G.add = (pass, name, row, r, g, b, flash, burn, frost, glow) => { if (row < 0 || !models[name]) return; let q = queues.get(pass); if (!q) queues.set(pass, q = new Map()); let a = q.get(name); if (!a) q.set(name, a = []); a.push(row, r, g, b, flash, burn, frost, glow); };
    function flushBones() { if (!rows) return; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, bTex); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, RW, rows, gl.RGBA, gl.FLOAT, bones, 0); }
    let iData = new Float32Array(8 * 4096), iOff = new Map();
    function flushInst() { let n = 0; iOff.clear(); for (const [pass, q] of queues) for (const [name, a] of q) { if ((n + a.length) > iData.length) { const o = iData; iData = new Float32Array(o.length * 2); iData.set(o); } iData.set(a, n); iOff.set(pass + '|' + name, [n * 4, a.length / 8]); n += a.length; } gl.bindBuffer(gl.ARRAY_BUFFER, iBuf); gl.bufferData(gl.ARRAY_BUFFER, iData.subarray(0, n), gl.STREAM_DRAW); }
    function drawPass(pass, lo, kind) { const q = queues.get(pass); if (!q) return; for (const name of q.keys()) { if (kind !== undefined && kind !== !!(skin && models[name].skin)) continue; const o = iOff.get(pass + '|' + name), m = models[name], me = lo ? m.lo : m.hi; gl.bindVertexArray(me.vao); gl.bindBuffer(gl.ARRAY_BUFFER, iBuf); for (let i = 0; i < 2; i++) { gl.enableVertexAttribArray(8 + i); gl.vertexAttribPointer(8 + i, 4, gl.FLOAT, false, IST, o[0] + i * 16); gl.vertexAttribDivisor(8 + i, 1); } gl.drawElementsInstanced(gl.TRIANGLES, me.n, gl.UNSIGNED_SHORT, 0, o[1]); G.stats.tris += me.n / 3 * o[1]; } gl.bindVertexArray(null); }
    function models2(cam, pass) { use(progs.model); U('uCam', cam); U('uBones', bTex); U('uDet', arr.detail, gl.TEXTURE_2D_ARRAY); U('uNoise', noise); U('uT', G.t || 0); drawPass(pass, false, false); if (skin) { use(progs.skin); U('uCam', cam); U('uBones', bTex); U('uDet', arr.detail, gl.TEXTURE_2D_ARRAY); U('uSkA', skin[0]); U('uSkN', skin[1]); U('uSkX', skin[2]); U('uNoise', noise); drawPass(pass, false, true); } }
    // draw a queued pass into the ground cache for good
    G.bake = (pass, solid) => { flushBones(); flushInst(); gl.bindFramebuffer(gl.FRAMEBUFFER, C.f); gl.viewport(0, 0, C.w, C.h); state({ depth: 1, write: 1 }); if (!solid) gl.depthMask(true); models2(C.cam, pass); };

    // ---- the blood on the ground (see FS_FLOW)
    let wetT = 0; G.dryUp = () => { if (!C) return; wetT = 0; for (const b of C.B) { gl.bindFramebuffer(gl.FRAMEBUFFER, b.f); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); } };
    // data: x, y, size, rotation | -, seed, -, stretch | blood, bile, -, -
    G.pour = (data, n) => { if (!n || !C) return; wetT = 240; gl.bindFramebuffer(gl.FRAMEBUFFER, C.B[0].f); gl.viewport(0, 0, C.bw, C.bh); state({ blend: [gl.ONE, gl.ONE, gl.ONE, gl.ONE] }); use(progs.pour); U('uCam', C.cam); U('uNoise', noise); quads(data, n, 3); };
    G.flow = (n, dt, imp, ni, fade) => { if (!C || wetT <= 0) return; wetT -= dt; for (let i = 0; i < n; i++) { gl.bindFramebuffer(gl.FRAMEBUFFER, C.B[1].f); gl.viewport(0, 0, C.bw, C.bh); state({}); use(progs.flow); U('uB', C.B[0].t); U('uD', C.D); U('uMap', C.map); U('uImp', imp); U('uNI', i ? 0 : ni); U('uDry', Math.exp(-dt / n / 45)); U('uFade', i ? 1 : fade); tri(); C.B.reverse(); } };

    // ---- plain instanced quads
    const qBuf = gl.createBuffer(), qVao = {}, qCorner = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, qCorner); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    function quads(data, n, k) { gl.bindBuffer(gl.ARRAY_BUFFER, qBuf); gl.bufferData(gl.ARRAY_BUFFER, data.subarray(0, n * k * 4), gl.STREAM_DRAW); let v = qVao[k]; if (!v) { v = qVao[k] = gl.createVertexArray(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, qBuf); for (let i = 0; i < k; i++) { gl.enableVertexAttribArray(i + 1); gl.vertexAttribPointer(i + 1, 4, gl.FLOAT, false, k * 16, i * 16); gl.vertexAttribDivisor(i + 1, 1); } gl.bindBuffer(gl.ARRAY_BUFFER, qCorner); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); } gl.bindVertexArray(v); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n); gl.bindVertexArray(null); }
    const DECAL = [gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE_MINUS_SRC_ALPHA];
    G.stamp = (data, n) => { if (!n || !C) return; gl.bindFramebuffer(gl.FRAMEBUFFER, C.f2); gl.viewport(0, 0, C.w, C.h); state({ blend: DECAL }); use(progs.stamp); U('uCam', C.cam); U('uNoise', noise); quads(data, n, 3); };

    // ---- shadows
    const SA = 2048, shA = shadowTex(SA, SA), fSh = fbo([], shA), sunT = shadowTex(SA, SA), fSun = fbo([], sunT);
    const SM = new Float32Array(16 * 12), SR = new Float32Array(48); for (let i = 0; i < 4; i++) SR.set([(i & 1) * .5, (i >> 1) * .25, .5, .25], i * 4); for (let i = 0; i < 8; i++) SR.set([(i & 3) * .25, .5 + (i >> 2) * .25, .25, .25], 16 + i * 4);
    const VW = []; for (let i = 0; i < 12; i++) VW.push([0, 0, 1, 0, 0, 0]);      // each shadow view on the plan: where from, which way, how wide, how far
    const persp = (out, o, p, f, tx, ty, n, fr) => { const l = Math.hypot(...f); { const v = VW[o / 16], g = Math.hypot(f[0], f[1]) || 1; v[0] = p[0]; v[1] = p[1]; v[2] = f[0] / g; v[3] = f[1] / g; v[4] = tx; v[5] = fr; } f = f.map((v) => v / l); let r = [f[1], -f[0], 0]; const rl = Math.hypot(...r) || 1; r = r.map((v) => v / rl); const u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]], A = (fr + n) / (fr - n), B = -2 * fr * n / (fr - n), d = (v) => -(v[0] * p[0] + v[1] * p[1] + v[2] * p[2]); for (let c = 0; c < 3; c++) { out[o + c * 4] = r[c] / tx; out[o + c * 4 + 1] = u[c] / ty; out[o + c * 4 + 2] = f[c] * A; out[o + c * 4 + 3] = f[c]; } out[o + 12] = d(r) / tx; out[o + 13] = d(u) / ty; out[o + 14] = d(f) * A + B; out[o + 15] = d(f); };
    G.fireShadow = (p, far) => { const D = [[1, 0], [-1, 0], [0, 1], [0, -1]]; for (let i = 0; i < 4; i++) persp(SM, i * 16, p, [D[i][0], D[i][1], -.12], 1.03, 1.7, 9, far); };
    G.spotShadow = (i, p, dir, half, far) => persp(SM, (4 + i) * 16, p, dir, half, half, 7, far);
    const sunM = new Float32Array(16);
    function sunMatrix(d, cx, cy, hw, hh) { const f = d.map((v) => -v); let r = [f[1], -f[0], 0]; const rl = Math.hypot(...r); r = r.map((v) => v / rl); const u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]]; const ex = Math.abs(r[0]) * hw + Math.abs(r[1]) * hh + 30, ey = Math.abs(u[0]) * hw + Math.abs(u[1]) * hh + Math.abs(u[2]) * 130 + 30, ez = Math.abs(f[0]) * hw + Math.abs(f[1]) * hh + 200, p = [cx, cy, 30]; const dd = (v) => -(v[0] * p[0] + v[1] * p[1] + v[2] * p[2]); for (let c = 0; c < 3; c++) { sunM[c * 4] = r[c] / ex; sunM[c * 4 + 1] = u[c] / ey; sunM[c * 4 + 2] = f[c] / ez; sunM[c * 4 + 3] = 0; } sunM[12] = dd(r) / ex; sunM[13] = dd(u) / ey; sunM[14] = dd(f) / ez; sunM[15] = 1; }

    // only what stands in a light's view is drawn into its shadow map (eight lamps and a big horde would otherwise mean the whole horde nine times)
    function castersFor(i) {
      const all = queues.get('cast'), v = VW[i], out = new Map(); if (!all) return; for (const [name, a] of all) { let q = null; for (let k = 0; k < a.length; k += 8) { const o = a[k] * RS, x = bones[o + 3] - v[0], y = bones[o + 7] - v[1], f = x * v[2] + y * v[3]; if (f < -90 || f > v[5] + 90 || Math.abs(x * v[3] - y * v[2]) > Math.max(0, f) * v[4] + 100) continue; if (!q) out.set(name, q = []); for (let j = 0; j < 8; j++) q.push(a[k + j]); } } queues.set('cast' + i, out);
    }
    // ---- one frame. F = everything the scene decided
    // how long the card itself needs for a frame, asked now and then; answers through G.cardMs (null where the browser does not tell)
    const TQ = gl.getExtension('EXT_disjoint_timer_query_webgl2'); let tq = null, tn = 0; G.cardMs = null; G.cardN = 0;
    G.timed = (F) => {
      if (tq && gl.getQueryParameter(tq, gl.QUERY_RESULT_AVAILABLE)) { if (!gl.getParameter(TQ.GPU_DISJOINT_EXT)) { G.cardMs = gl.getQueryParameter(tq, gl.QUERY_RESULT) / 1e6; G.cardN++; } gl.deleteQuery(tq); tq = null; }
      if (!TQ || tq || ++tn % 45) return G.frame(F); tq = gl.createQuery(); gl.beginQuery(TQ.TIME_ELAPSED_EXT, tq); G.frame(F); gl.endQuery(TQ.TIME_ELAPSED_EXT);
    };
    G.frame = (F) => {
      G.t = F.t; G.stats.tris = 0; const cam = F.cam, w = T.w, h = T.h, L = F.lights, nL = F.nLights; flushBones(); if (F.fireOn) for (let i = 0; i < 4; i++) castersFor(i); for (let i = 0; i < F.nSpots; i++) castersFor(4 + i); flushInst();
      // shadows
      gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.6, 3); state({ depth: 1, write: 1 }); gl.bindFramebuffer(gl.FRAMEBUFFER, fSh); gl.viewport(0, 0, SA, SA); gl.clear(gl.DEPTH_BUFFER_BIT); use(progs.shadow); U('uBones', bTex); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, null);
      const shot = (i) => { gl.viewport(SR[i * 4] * SA, SR[i * 4 + 1] * SA, SR[i * 4 + 2] * SA, SR[i * 4 + 3] * SA); U('uVP', SM.subarray(i * 16, i * 16 + 16)); drawPass('cast' + i, true); };
      if (F.fireOn) for (let i = 0; i < 4; i++) shot(i); for (let i = 0; i < F.nSpots; i++) { shot(4 + i); }
      if (F.sunShadow) { gl.bindFramebuffer(gl.FRAMEBUFFER, fSun); gl.viewport(0, 0, SA, SA); gl.clear(gl.DEPTH_BUFFER_BIT); sunMatrix(F.sunDir, F.view[0] + F.view[2] / 2, F.view[1] + F.view[3] / 2, F.view[2] / 2 + 60, F.view[3] / 2 + 60); U('uVP', sunM); drawPass('cast', true); drawPass('castSun', true); }
      gl.disable(gl.POLYGON_OFFSET_FILL);
      // surfaces
      gl.bindFramebuffer(gl.FRAMEBUFFER, T.fG); gl.viewport(0, 0, w, h); state({ depth: 1, write: 1, always: 1 }); use(progs.blit); U('uCam', cam); U('uA', C.A); U('uN', C.N); U('uD', C.D); U('uMap', C.map); U('uB', C.B[0].t); U('uNoise', noise); U('uWet', wetT > 0 ? 1 : 0); tri();
      if (F.nDyn) { state({ blend: DECAL }); use(progs.stamp); U('uCam', cam); U('uNoise', noise); quads(F.dyn, F.nDyn, 3); }
      if (F.nBlob) { gl.bindFramebuffer(gl.FRAMEBUFFER, T.fA); state({ blend: DECAL }); use(progs.stamp); U('uCam', cam); U('uNoise', noise); quads(F.blobs, F.nBlob, 3); gl.bindFramebuffer(gl.FRAMEBUFFER, T.fG); }
      state({ depth: 1, write: 1 }); models2(cam, 'main');
      if (F.ao > 0) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, T.fAO); gl.viewport(0, 0, T.ow, T.oh); state({}); use(progs.ao); U('uCam', cam); U('uN', T.N); U('uD', T.D); U('uRes', [T.ow, T.oh]); U('uK', F.ao); tri();
        gl.bindFramebuffer(gl.FRAMEBUFFER, T.fA1); gl.viewport(0, 0, w, h); state({ blend: [gl.DST_COLOR, gl.SRC_COLOR, gl.ZERO, gl.ONE] }); use(progs.aob); U('uA', T.O); U('uD', T.D); U('uN', T.N); U('uPx', [1 / w, 1 / h]); U('uQx', [1 / T.ow, 1 / T.oh]); tri();
      }
      // light
      const lit = () => { U('uSh', shA); U('uSM', SM); U('uSR', SR); };
      gl.bindFramebuffer(gl.FRAMEBUFFER, T.fL); state({}); use(progs.amb); U('uCam', cam); U('uNoise', noise); U('uA', T.A); U('uN', T.N); U('uD', T.D); U('uSun', sunT); U('uSunM', sunM); U('uSunD', F.sunDir); U('uSunC', F.sunCol); U('uSky', F.sky); U('uGnd', F.gnd); U('uSunS', F.sunShadow ? 1 : 0); tri();
      if (nL) { state({ blend: [gl.ONE, gl.ONE, gl.ZERO, gl.ONE] }); use(G.soft ? progs.light : progs.lightF); U('uCam', cam); U('uTop', 90); U('uA', T.A); U('uN', T.N); U('uD', T.D); U('uRes', [w, h]); lit(); quads(L, nL, 4); }
      // fog
      if (F.fog[3] > 0) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, T.fFog); gl.viewport(0, 0, T.fw, T.fh); state({}); use(progs.fogB); U('uCam', cam); U('uD', T.D); U('uNoise', noise); U('uFog', F.fog); U('uT', F.t); tri();
        if (nL) { state({ blend: [gl.ONE, gl.ONE, gl.ZERO, gl.ONE] }); use(progs.fogL); U('uCam', cam); U('uTop', 40); U('uD', T.D); U('uNoise', noise); U('uRes', [T.fw, T.fh]); U('uT', F.t); U('uFogL', F.fogLight); lit(); quads(L, nL, 4); }
        gl.bindFramebuffer(gl.FRAMEBUFFER, T.fL); gl.viewport(0, 0, w, h); state({ blend: [gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE] }); use(progs.fogC); U('uA', T.F); tri();
      }
      // flames, sparks, smoke
      gl.bindFramebuffer(gl.FRAMEBUFFER, T.fF); gl.viewport(0, 0, w, h); state({ depth: 1, blend: [gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE] });
      if (F.nFx) { use(progs.fx); U('uCam', cam); U('uNoise', noise); U('uT', F.t); U('uPL', F.pl); U('uNL', F.nPl); U('uAmb', F.fxAmb); quads(F.fx, F.nFx, 4); }
      if (F.nFlame) { use(progs.flame); U('uCam', cam); U('uNoise', noise); U('uT', F.t); quads(F.flames, F.nFlame, 2); }
      // bloom
      state({}); let src = T.H, sw = w, sh = h; const NB = T.B.length; for (let i = 0; i < NB; i++) { const b = T.B[i]; gl.bindFramebuffer(gl.FRAMEBUFFER, b.f); gl.viewport(0, 0, b.w, b.h); use(progs.down); U('uA', src); U('uPx', [1 / sw, 1 / sh]); U('uTh', i ? 0 : F.bloomTh); tri(); src = b.t; sw = b.w; sh = b.h; }
      state({ blend: [gl.ONE, gl.ONE, gl.ZERO, gl.ONE] }); for (let i = NB - 2; i >= 0; i--) { const b = T.B[i], a = T.B[i + 1]; gl.bindFramebuffer(gl.FRAMEBUFFER, b.f); gl.viewport(0, 0, b.w, b.h); use(progs.up); U('uA', a.t); U('uPx', [1 / a.w, 1 / a.h]); U('uK', .92); tri(); }
      // picture
      gl.bindFramebuffer(gl.FRAMEBUFFER, T.fO); gl.viewport(0, 0, w, h); state({}); use(progs.tone); U('uCam', cam); U('uA', T.H); U('uB', T.B[0].t); U('uT', F.t); U('uExp', F.exposure); U('uBloom', F.bloom); U('uSat', F.sat); U('uVig', F.vig); U('uRed', F.red); U('uTint', F.tint); U('uHaze', F.haze); tri();
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, CW, CH); use(progs.fxaa); U('uA', T.L); U('uPx', [1 / w, 1 / h]); U('uT', F.t); tri();
    };
    G.mask = (out) => { gl.bindFramebuffer(gl.FRAMEBUFFER, T.fG); gl.readBuffer(gl.COLOR_ATTACHMENT1); gl.readPixels(0, 0, T.w, T.h, gl.RGBA, gl.UNSIGNED_BYTE, out); gl.readBuffer(gl.COLOR_ATTACHMENT0); };      // art tools only: which pixels hold a model
    // shaders compile on the browser's own threads: true once all are done (asking any sooner would freeze the page)
    const par = gl.getExtension('KHR_parallel_shader_compile'); G.compiled = () => !par || gl.isContextLost() || Object.values(progs).every((p) => gl.getProgramParameter(p.p, par.COMPLETION_STATUS_KHR));
    G.ready = () => arr.ground && arr.groundN && arr.detail && Object.keys(models).length > 0;
    G.compileAll = () => Object.values(progs).map((p) => { try { use(p); return ""; } catch (e) { return e.message; } }).filter(Boolean);
    // Graphics drivers finish a shader, a mesh or a texture only when it is first drawn, which used to freeze the first night for a moment
    // each time. Draw everything once, with nothing to see, while the page is still loading.
    G.warm = (F) => {
      G.compileAll(); const zero = new Float32Array(MAXB * 12), row0 = () => { G.begin(); return G.pose(zero); }, soft = G.soft, q = new Float32Array(64); let row = row0(); for (const n of Object.keys(models)) G.add('env', n, row, 1, 1, 1, 0, 0, 0, 0); G.bake('env'); G.stamp(q, 1); G.pour(q, 1); G.flow(1, .016, new Float32Array(16), 0, 1); G.dryUp();
      for (const s of [true, false]) { G.soft = s; row = row0(); for (const n of Object.keys(models)) for (const p of ['main', 'cast', 'castSun']) G.add(p, n, row, 1, 1, 1, 0, 0, 0, 0); G.fireShadow([0, 0, 38], 700); G.spotShadow(0, [0, 0, 38], [1, 0, -.1], .5, 300); G.frame(Object.assign({}, F, { lights: q, nLights: 1, nSpots: 1, fireOn: true, sunShadow: true, dyn: q, nDyn: 1, blobs: q, nBlob: 1, fx: q, nFx: 1, flames: q, nFlame: 1, fog: [.02, .02, .02, .3], ao: 1 })); }
      G.soft = soft; G.begin();
    };
    G.lost = () => gl.isContextLost();
    return G;
  }
  root.LLGL = { create, K, ZB, ZR, MAXB, EXT };
})(window);
