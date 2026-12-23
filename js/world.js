// ================= WORLD: renderer, terrain, areas, landmarks =================
const T=window.THREE;
const SET='canyon-settings-v1';
let settings={sens:1,inv:false,q:'high',vol:.7,mus:.5};
try{Object.assign(settings,JSON.parse(localStorage.getItem(SET))||{})}catch(e){}
function saveSettings(){try{localStorage.setItem(SET,JSON.stringify(settings))}catch(e){}}

const view=document.getElementById('view');
const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
let PR=1;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;
view.appendChild(renderer.domElement);
const col=h=>new T.Color(h).convertSRGBToLinear();
const camera=new T.PerspectiveCamera(70,1,.05,1000);camera.rotation.order='YXZ';
const scene=new T.Scene();scene.add(camera);
const timeU={value:0};
scene.fog=new T.FogExp2(col(0xf2a083),.0022);
const SUN_DIR=new T.Vector3(-.82,.2,.38).normalize();
const hasPost=!!(T.EffectComposer&&T.UnrealBloomPass&&T.RenderPass&&T.ShaderPass);
let composer=null,bloom=null,usePost=false;

// sky
const skyMat=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,
  uniforms:{top:{value:col(0x3d74c9)},mid:{value:col(0xffb070)},bot:{value:col(0xff8a55)},sun:{value:SUN_DIR},gamma:{value:0},glowK:{value:1},glowC:{value:new T.Color(1,.55,.25)}},
  vertexShader:'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform vec3 top,mid,bot,sun,glowC;uniform float gamma,glowK;varying vec3 v;void main(){float h=v.y;vec3 k=h>0.?mix(mid,top,pow(min(1.,h*1.7),.6)):mix(mid,bot,min(1.,-h*3.));float s=max(0.,dot(v,sun));k+=glowC*pow(s,8.)*.8*glowK+mix(vec3(.8,.85,1.),vec3(1.,.8,.5),glowK)*pow(s,90.)*2.5+vec3(1.,.95,.8)*smoothstep(.9985,.9992,s)*14.;if(gamma>.5)k=pow(k,vec3(1./2.2));gl_FragColor=vec4(k,1.);}`});
const SKYM=new T.Mesh(new T.SphereGeometry(800,48,24),skyMat);scene.add(SKYM);
// the sky dome follows the camera so it is never clipped, however far across the map you are
scene.onBeforeRender=(r,sc,c)=>{SKYM.position.copy(c.position);SKYM.updateMatrixWorld()};
const hemi=new T.HemisphereLight(col(0xa9c4ff),col(0x8a4a30),.75);scene.add(hemi);
const sunL=new T.DirectionalLight(col(0xffc890),3.0);sunL.castShadow=true;sunL.shadow.mapSize.set(1024,1024);
{const s=sunL.shadow.camera;s.left=-26;s.right=26;s.top=26;s.bottom=-26;s.near=1;s.far=200}
sunL.shadow.bias=-.0004;sunL.shadow.normalBias=.05;scene.add(sunL,sunL.target);

function setupRender(){
  usePost=hasPost&&settings.q==='high';PR=settings.q==='high'?Math.min(devicePixelRatio||1,1.25):Math.min(devicePixelRatio||1,1)*.85;renderer.setPixelRatio(PR);
  if(usePost){renderer.toneMapping=T.NoToneMapping;renderer.outputEncoding=T.LinearEncoding;
    if(!composer){const opts={type:T.HalfFloatType,format:T.RGBAFormat};const rt=renderer.capabilities.isWebGL2&&T.WebGLMultisampleRenderTarget?new T.WebGLMultisampleRenderTarget(4,4,opts):new T.WebGLRenderTarget(4,4,opts);
      composer=new T.EffectComposer(renderer,rt);composer.addPass(new T.RenderPass(scene,camera));bloom=new T.UnrealBloomPass(new T.Vector2(256,256),.36,.5,1.4);composer.addPass(bloom);
      composer.addPass(new T.ShaderPass({uniforms:{tDiffuse:{value:null},exposure:{value:.98}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader:`uniform sampler2D tDiffuse;uniform float exposure;varying vec2 vUv;vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
        void main(){vec3 c=texture2D(tDiffuse,vUv).rgb*exposure;c=aces(c);c=pow(c,vec3(1./2.2));float l=dot(c,vec3(.299,.587,.114));c=mix(vec3(l),c,1.06);c=mix(c,c*vec3(1.04,1.,.94),.35);c=c*c*(3.-2.*c)*.25+c*.75;vec2 q=vUv-.5;c*=1.-dot(q,q)*.55;gl_FragColor=vec4(c,1.);}`}))}}
  else{renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.0;renderer.outputEncoding=T.sRGBEncoding}
  skyMat.uniforms.gamma.value=usePost?0:1;
  scene.traverse(o=>{if(o.material){const ms=Array.isArray(o.material)?o.material:[o.material];ms.forEach(m=>m.needsUpdate=true)}});
  resize();
}
function resize(){const w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();if(composer){composer.setPixelRatio(PR);composer.setSize(w,h);bloom.resolution.set(w*PR/4,h*PR/4)}}
addEventListener('resize',resize);

// helpers
const STD=(c,o={})=>new T.MeshStandardMaterial(Object.assign({color:col(c),roughness:.75,metalness:0},o));
function merge(list){const gs=list.map(g=>g.index?g.toNonIndexed():g);let n=0;gs.forEach(g=>n+=g.attributes.position.count);const P=new Float32Array(n*3),N=new Float32Array(n*3),C=new Float32Array(n*3);let o=0;
  gs.forEach(g=>{P.set(g.attributes.position.array,o*3);N.set(g.attributes.normal.array,o*3);if(g.attributes.color)C.set(g.attributes.color.array,o*3);else C.fill(1,o*3,(o+g.attributes.position.count)*3);o+=g.attributes.position.count});
  const r=new T.BufferGeometry();r.setAttribute('position',new T.BufferAttribute(P,3));r.setAttribute('normal',new T.BufferAttribute(N,3));r.setAttribute('color',new T.BufferAttribute(C,3));return r}
const tint=(g,c)=>{const k=col(c),a=new Float32Array(g.attributes.position.count*3);for(let i=0;i<a.length;i+=3){a[i]=k.r;a[i+1]=k.g;a[i+2]=k.b}g.setAttribute('color',new T.BufferAttribute(a,3));return g};
let seed=11;const rnd=()=>{seed=(seed*16807)%2147483647;return(seed-1)/2147483646};
function windify(m,amt,flat){m.customProgramCacheKey=()=>'wind'+amt+(flat?'f':'');m.onBeforeCompile=s=>{s.uniforms.uTime=timeU;if(flat)s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 geometryNormal=normal;');
  s.vertexShader='uniform float uTime;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  #ifdef USE_INSTANCING
  vec4 wp=instanceMatrix*vec4(0.,0.,0.,1.);
  #else
  vec4 wp=vec4(0.);
  #endif
  float hh=max(0.,position.y);float w=sin(uTime*1.6+wp.x*.3+wp.z*.22)*.6+sin(uTime*2.7+wp.x*.9-wp.z*.4)*.25;transformed.x+=w*hh*hh*${amt.toFixed(3)};transformed.z+=w*hh*hh*${(amt*.55).toFixed(3)};`)};return m}
const sstep=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
const glowTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,255,240,1)');gr.addColorStop(.25,'rgba(255,220,140,.8)');gr.addColorStop(1,'rgba(255,160,60,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);return new T.CanvasTexture(c)})();
function signTex(text,bg,fg,stripe){const cv=document.createElement('canvas');cv.width=640;cv.height=200;const g=cv.getContext('2d');const tex=new T.CanvasTexture(cv);tex.encoding=T.sRGBEncoding;
  const draw=()=>{g.fillStyle=bg;g.fillRect(0,0,640,200);g.fillStyle=stripe;g.fillRect(0,0,640,22);g.fillRect(0,178,640,22);g.fillStyle=fg;g.font='112px "Lilita One", Impact, sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(text,320,108);tex.needsUpdate=true};draw();document.fonts&&document.fonts.ready.then(draw);return tex}

// ================= TERRAIN =================
const cx=z=>10*Math.sin(z*.035);
const n2=(x,z)=>Math.sin(x*.21+z*.13)*.5+Math.sin(x*.07-z*.19)*.8+Math.sin(x*.5+z*.41)*.2+Math.sin(x*.031+z*.027)*1.2;
const RIM=28,DEPTH=30,ZMIN=-188,ZMAX=60;
// ---- the horseshoe: the canyon runs south (leg 1), turns in a U-bend around the mesa, and comes back north (leg 2).
// Any point can be described by s (distance along the canyon) and d (distance from the centre line, + toward the mesa).
const BZ=-188,BR=95,BX=cx(BZ)+BR,L1=ZMAX-BZ,LB=Math.PI*BR;
const cx2=z=>BX+BR+8*Math.sin((z-BZ)*.03);
const SEND=L1+LB+L1;   // the far end of the horseshoe (north end of leg 2)
// ---- the spiral: past the horseshoe the canyon keeps going north (seg A), sweeps round a huge half circle over the top of the map
// toward the west (the arc), then runs south down the west side (seg C). d stays + toward the inside (the mesa).
const XA=cx2(ZMAX),ZN=90,RB=180,XB=XA-RB,XC=XB-RB,S_B0=SEND+(ZN-ZMAX),S_C0=S_B0+Math.PI*RB,S_START=-22;
const SB=[-1e9,122,L1,L1+LB,L1+LB+126,SEND];for(let i=6;i<=AREAS.length;i++)SB.push(SB[i-1]+((AREAS[i-1]&&AREAS[i-1].len)||150));SB.push(1e9);   // where each area starts along the canyon (the last entry ends the last area)
const CEND=SB[AREAS.length];   // the canyon is only carved up to the end of the last area that exists
// the Moon finale is a canyon of its own, far away from the Earth (beyond the camera's reach). Its s range follows the end of the spiral.
const MOONI=AREAS.findIndex(A=>A.moon),SPEND=MOONI>=0?SB[MOONI]:CEND,S_M0=SPEND,MEND=CEND,MZ=-3000,MX0=-160,MZL=-2000;
const mcz=x=>MZ+10*Math.sin((x-MX0)*.02);
const PW={s:0,d:0,e:0,p:0,sW:0,eW:1e9,sE:0,eE:1e9};
// distance that counts for carving/nearest: past the carved ends the canyon is capped with a round end
const effD=(s,d,p)=>p===6?(s<S_M0?Math.hypot(S_M0-s,d):s>MEND?Math.hypot(s-MEND,d):Math.abs(d)):s<S_START?Math.hypot(S_START-s,d):s>SPEND?Math.hypot(s-SPEND,d):Math.abs(d);
function W2P(x,z){let bs=0,bd=0,be=1e9,bp=0;PW.eW=PW.eE=1e9;
  const cand=(s,d,p)=>{const e=effD(s,d,p);if(p<2){if(e<PW.eW){PW.eW=e;PW.sW=s}}else if(e<PW.eE){PW.eE=e;PW.sE=s}if(e<be){be=e;bs=s;bd=d;bp=p}};
  if(MOONI>=0&&z<MZL){cand(S_M0+(x-MX0),z-mcz(x),6);PW.s=bs;PW.d=bd;PW.e=be;PW.p=bp;return PW}
  if(z>=BZ){cand(ZMAX-z,x-cx(z),0);if(z<=ZMAX)cand(L1+LB+(z-BZ),cx2(z)-x,2)}
  else{const vx=x-BX,vz=z-BZ;cand(L1+BR*(Math.atan2(vz,vx)+Math.PI),BR-Math.hypot(vx,vz),1)}
  if(z>=ZMAX&&z<=ZN)cand(SEND+(z-ZMAX),XA-x,3);
  if(z>=ZN){const vx=x-XB,vz=z-ZN;cand(S_B0+RB*Math.atan2(vz,vx),RB-Math.hypot(vx,vz),4)}
  else cand(S_C0+(ZN-z),x-XC,5);
  PW.s=bs;PW.d=bd;PW.e=be;PW.p=bp;return PW}
function P2W(s,d,out){out=out||{x:0,z:0,nx:0,nz:0};if(MOONI>=0&&s>=S_M0){out.x=MX0+(s-S_M0);out.z=mcz(out.x)+d;out.nx=0;out.nz=1;return out}if(s<=L1){out.z=ZMAX-s;out.x=cx(out.z)+d;out.nx=1;out.nz=0}
  else if(s<=L1+LB){const th=(s-L1)/BR-Math.PI,r=BR-d;out.x=BX+r*Math.cos(th);out.z=BZ+r*Math.sin(th);out.nx=-Math.cos(th);out.nz=-Math.sin(th)}
  else if(s<=SEND){out.z=BZ+(s-L1-LB);out.x=cx2(out.z)-d;out.nx=-1;out.nz=0}
  else if(s<=S_B0){out.z=ZMAX+(s-SEND);out.x=XA-d;out.nx=-1;out.nz=0}
  else if(s<=S_C0){const ph=(s-S_B0)/RB,r=RB-d;out.x=XB+r*Math.cos(ph);out.z=ZN+r*Math.sin(ph);out.nx=-Math.cos(ph);out.nz=-Math.sin(ph)}
  else{out.z=ZN-(s-S_C0);out.x=XC+d;out.nx=1;out.nz=0}return out}   // nx,nz: unit vector pointing toward the mesa
const areaAtS=s=>{let a=0;while(a<AREAS.length&&s>=SB[a+1])a++;return a};
const areaAt=(x,z)=>areaAtS(W2P(x,z).s);
const cDist=(x,z)=>W2P(x,z).e;
function hAt(x,z){const d=cDist(x,z);if(d<7)return -.7+n2(x,z)*.12;const t=Math.min(1,(d-7)/(RIM-7))*4;const step=Math.floor(t)+sstep(.55,1,t%1);
  if(d>=RIM)return DEPTH+n2(x,z)*.5+Math.max(0,(d-RIM-4))*.04+(z<MZL&&typeof moonH==='function'?moonH(x,z,d):0);return step/4*DEPTH+n2(x*1.7,z*1.7)*.7*(1-t/4)+Math.sin(z*.6+x*.2)*.35+Math.sin(z*1.7-x*.9)*.18}
// each area's home patch (spawn, stand, field) is laid out in a local frame: U points from the rim into the mesa, V runs along it
const AFR=AREAS.map((A,i)=>{if(A.sp){const o=P2W(SB[i]+A.standS,RIM+1.2,{});return{x:o.x,z:o.z,U:{x:o.nx,z:o.nz},V:{x:-o.nz,z:o.nx},mir:false}}
  const mir=!!A.mir,x=A.PX!==undefined?A.PX:mir?cx2(A.Z)-RIM-1.2:cx(A.Z)+RIM+1.2;return{x,z:A.Z,U:{x:mir?-1:1,z:0},V:{x:0,z:1},mir}});
const AZ=AFR.map(f=>f.z),APX=AFR.map(f=>f.x);
const FX=(a,u,v)=>AFR[a].x+AFR[a].U.x*u+AFR[a].V.x*v,FZ=(a,u,v)=>AFR[a].z+AFR[a].U.z*u+AFR[a].V.z*v;
const frameYaw=a=>Math.atan2(AFR[a].U.x,AFR[a].U.z);
// areas on the far side of the horseshoe (leg 2) have the mesa to the WEST, so their field, stand and spawn are mirrored
const MX=AREAS.map(a=>a.mir?-1:1),ax=(a,off)=>APX[a]+MX[a]*off;   // legacy (straight-leg areas only)
const FSC=LB/(Math.PI*70);   // how much bigger the Frozen bend is than it used to be (spreads its landmarks and helpers)
const S_MID=AREAS.map((a,i)=>(Math.max(SB[i],-15)+Math.min(SB[i+1],CEND))/2);
const inField=(a,x,z)=>{const F=AFR[a],rx=x-F.x,rz=z-F.z,u=rx*F.U.x+rz*F.U.z,v=rx*F.V.x+rz*F.V.z;return u>14&&u<35&&v>-15&&v<15};
{const G=new T.PlaneGeometry(610,800,320,430);G.rotateX(-Math.PI/2);G.translate(0,0,20);
 const p=G.attributes.position,C=new Float32Array(p.count*3),c=new T.Color(),c2=new T.Color(),c3=new T.Color();
 const PAL=AREAS.map(a=>({b:a.bands.map(col),rA:col(a.rimA),rB:col(a.rimB),s:col(a.sand),f:col(a.floor),f2:a.field?col(a.field):null}));
 const c4=new T.Color(),c5=new T.Color();const dirt=col(0x8a6a3a);
 const colorFor=(P,x,z,y,d,out)=>{
   if(d>=RIM-.5){const m=sstep(.2,.9,Math.sin(x*.08+z*.05)*.5+.5+(W2P(x,z).d>0?.35:-.2));out.copy(P.s).lerp(P.rA,m*.85).lerp(P.rB,Math.max(0,Math.sin(x*.3+z*.21))*.35*m);
     for(let a=0;a<AREAS.length;a++)if(inField(a,x,z))out.copy(P.f2||dirt).lerp(P.rA,.25)}
   else if(y<.4)out.copy(P.f);
   else{const f=(y+n2(x*.4,z*.4)*.5)/2.6,b=Math.floor(f),fr=f-b;out.copy(P.b[((b%7)+7)%7]);c3.copy(P.b[(((b+1)%7)+7)%7]);out.lerp(c3,sstep(.75,1,fr))}
   if(d<RIM)out.multiplyScalar(.74+.26*Math.min(1,y/DEPTH));return out};
 // which area's colours a point takes: along the canyon by area; on the plateaus, a soft snow line south of the mesa
 const palW=(x,z,d)=>{const s=W2P(x,z).s,a=areaAtS(s);let wB=sstep(-72,-52,z),wF=0;
   if(AREAS.length>2){if(d<RIM)wF=a===2?1:0;else wF=sstep(-172,-198,z)}
   if(a>=3&&d<RIM){wB=1}
   // Jungle Falls: everything nearer the far leg of the horseshoe than the near leg, within the Jungle's stretch of canyon
   // areas past the bend (leg 2 and the spiral): weight by which side of the mesa is nearer, then by that area's stretch of canyon
   const wL=[];W2P(x,z);{const wE=sstep(-6,6,PW.eW-PW.eE),s2=PW.sE;for(let J=3;J<AREAS.length;J++)wL[J]=wE*sstep(SB[J]-6,SB[J]+22,s2)*(J===AREAS.length-1?1:1-sstep(SB[J+1]-8,SB[J+1]+8,s2))}
   return{wB,wF,wL}};
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),y=hAt(x,z);p.setY(i,y)}
 G.computeVertexNormals();const nm=G.attributes.normal;
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),y=p.getY(i),d=cDist(x,z);
   colorFor(PAL[1],x,z,y,d,c2);colorFor(PAL[0],x,z,y,d,c);const pw=palW(x,z,d);c.lerp(c2,1-pw.wB);if(pw.wF>0){colorFor(PAL[2],x,z,y,d,c4);c.lerp(c4,pw.wF)}pw.wL.forEach((w,J)=>{if(w>0){colorFor(PAL[J],x,z,y,d,c5);c.lerp(c5,w)}});
   if(d<RIM){const ny=nm.getY(i);c.multiplyScalar(.82+.24*ny)}
   C[i*3]=c.r;C[i*3+1]=c.g;C[i*3+2]=c.b}
 G.setAttribute('color',new T.BufferAttribute(C,3));
 const terr=new T.Mesh(G,STD(0xffffff,{vertexColors:true,roughness:.92}));terr.receiveShadow=true;terr.castShadow=true;scene.add(terr)}
const riverMat=STD(0x2f8fd0,{roughness:.06,metalness:.25,emissive:col(0x0a3050),emissiveIntensity:.4});
{const sEnd=SPEND+6,n=Math.ceil((sEnd+15)/2),pos=[],idx=[],o={};for(let i=0;i<=n;i++){const s=-15+i*2;[-6.5,6.5].forEach(d=>{P2W(s,d,o);pos.push(o.x,-.25,o.z)})}
 for(let i=0;i<n;i++){const a=i*2;idx.push(a,a+2,a+1,a+1,a+2,a+3)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
 const rv=new T.Mesh(g,riverMat);scene.add(rv)}

// ================= POPCORN =================
function popGeo(seg){const parts=[],core=new T.SphereGeometry(.3,seg,Math.max(4,seg-2));tint(core,0xfff3d8);parts.push(core);
  [[1,.3,.2],[-.8,.5,.4],[.2,.9,-.5],[-.3,-.4,.9],[.6,-.6,-.6],[-.5,.2,-.9]].forEach(([x,y,z],i)=>{const s=new T.SphereGeometry(.17+((i*37)%7)/70,seg,Math.max(4,seg-2));const v=new T.Vector3(x,y,z).normalize().multiplyScalar(.26);s.translate(v.x,v.y,v.z);tint(s,i===4?0xffd56a:i%2?0xffffff:0xfff6e4);parts.push(s)});
  const hull=new T.SphereGeometry(.09,6,4);hull.scale(1,.6,1);hull.translate(.05,-.3,.02);tint(hull,0xb8731c);parts.push(hull);return merge(parts)}
const popMat=STD(0xffffff,{vertexColors:true,roughness:.55,emissive:col(0x3a2008),emissiveIntensity:.25});
const PG=popGeo(6),PGlo=popGeo(5);
// fill shown on the bar: half log curve (fast, fun start) + half power curve (the late game still moves)
// the log curve starts where each area's popping really begins, so the bar tracks play time from the first minute
const pvOf=(f,a)=>{const g=AREAS[a].goal,lo=Math.log10(100*AREAS[a].vm),lg=Math.max(0,(Math.log10(f+1)-lo)/(Math.log10(g)-lo)),pw=Math.pow(Math.max(0,f)/g,.3);return Math.min(1,Math.max(0,.5*lg+.5*pw))};
const pv=a=>pvOf(S.areas[a].fill,a);
const levelOf=p=>-1+31.4*p;
const LEVEL=AREAS.map(()=>levelOf(0));
const levelAt=(x,z)=>LEVEL[Math.min(AREAS.length-1,areaAt(x,z))];
const FILLS=AREAS.map((A,a)=>{const s0=Math.max(SB[a],-12),s1=Math.min(SB[a+1],CEND+2),ns=Math.max(2,Math.round((s1-s0)*.7)),nd=72,pos=[],cols=[],idx=[],c=new T.Color(),ca=col(0xfff1d2),cb=col(0xffe39a),cw=col(0xffffff),o={};
  const tA=A.popTint?col(A.popTint):null;
  for(let j=0;j<=ns;j++)for(let i=0;i<=nd;i++){const s=s0+(s1-s0)*j/ns,dd=-45+90*i/nd;P2W(s,dd,o);const X=o.x,z=o.z;const bump=Math.pow(Math.abs(Math.sin(X*.62+z*.41)),.6)*.9+Math.pow(Math.abs(Math.sin(X*1.1-z*.77)),.6)*.6+Math.abs(Math.sin(X*2.3+z*2.1))*.3;
    pos.push(X,bump-Math.pow(Math.max(0,Math.abs(dd)-28),1.3)*.9,z);const k=Math.sin(X*1.7+z*1.3)*.5+.5;c.copy(ca).lerp(cw,k*.6).lerp(cb,Math.max(0,Math.sin(X*.37-z*.53))*.45);if(tA)c.lerp(tA,.18);cols.push(c.r,c.g,c.b)}
  for(let j=0;j<ns;j++)for(let i=0;i<nd;i++){const q=j*(nd+1)+i;idx.push(q,q+nd+1,q+1,q+1,q+nd+1,q+nd+2)}
  const FG=new T.BufferGeometry();FG.setAttribute('position',new T.Float32BufferAttribute(pos,3));FG.setAttribute('color',new T.Float32BufferAttribute(cols,3));FG.setIndex(idx);FG.computeVertexNormals();
  const nm=FG.attributes.normal;for(let i=0;i<nm.count;i++)if(nm.getY(i)<0)nm.setXYZ(i,-nm.getX(i),-nm.getY(i),-nm.getZ(i));
  const m=new T.Mesh(FG,STD(0xffffff,{vertexColors:true,roughness:.6,emissive:col(0x6a4a24),emissiveIntensity:.45,side:T.DoubleSide}));m.receiveShadow=true;m.position.y=-3;scene.add(m);return m});
// resting popcorn (for the area you're in)
const RN1=1700,RN2=1500;const rest1=new T.InstancedMesh(PG,popMat,RN1),rest2=new T.InstancedMesh(PGlo,popMat,RN2);[rest1,rest2].forEach(m=>{m.receiveShadow=true;m.frustumCulled=false;scene.add(m)});
const restSeed=Array.from({length:RN1+RN2},()=>[Math.random(),Math.random()*2-1,Math.random(),Math.random(),Math.random(),Math.random()]);
let restLevel=-99,restArea=-1;
const RO={};
function relayout(a){const lv=Math.min(LEVEL[a],30.5);const dm=new T.Object3D();const s0=Math.max(SB[a],-12),s1=Math.min(SB[a+1],CEND+2),sm=S_MID[a];
  const put=(im,n,off,near)=>{for(let i=0;i<n;i++){const r=restSeed[i+off];const s=near?Math.max(s0+1,Math.min(s1-1,sm-33+r[0]*55)):s0+3+r[0]*(s1-s0-6);let dd=r[1]*RIM,ok=false,x,z;for(let k=0;k<7;k++){P2W(s,dd,RO);x=RO.x;z=RO.z;if(hAt(x,z)<lv+.2){ok=true;break}dd*=.72}
    dm.position.set(x,lv+1+r[2]*.8,z);dm.rotation.set(r[3]*6,r[4]*6,r[5]*6);dm.scale.setScalar(ok&&lv>-.5?(near?2:2.5)+r[2]*1.2:.0001);dm.updateMatrix();im.setMatrixAt(i,dm.matrix)}im.instanceMatrix.needsUpdate=true};
  put(rest1,RN1,0,true);put(rest2,RN2,RN1,false);restLevel=lv;restArea=a}
// popcorn on top of the OTHER areas' canyons, so finished areas still look full of popcorn when you look back at them
const FARN=1600,farSeed=Array.from({length:FARN},()=>[Math.random(),Math.random()*2-1,Math.random(),Math.random(),Math.random(),Math.random()]);
const FAR=AREAS.map(()=>{const m=new T.InstancedMesh(PGlo,popMat,FARN);m.frustumCulled=false;m.receiveShadow=true;m.visible=false;m.userData.lv=-99;scene.add(m);return m});
function farLayout(a){const m=FAR[a],lv=Math.min(LEVEL[a],30.5),dm=new T.Object3D(),s0=Math.max(SB[a],-12),s1=Math.min(SB[a+1],CEND+2);
  for(let i=0;i<FARN;i++){const r=farSeed[i],s=s0+2+r[0]*(s1-s0-4);let dd=r[1]*RIM,ok=false;for(let k=0;k<6;k++){P2W(s,dd,RO);if(hAt(RO.x,RO.z)<lv+.2){ok=true;break}dd*=.72}
    dm.position.set(RO.x,lv+.9+r[2]*.7,RO.z);dm.rotation.set(r[3]*6,r[4]*6,r[5]*6);dm.scale.setScalar(ok?2.6+r[2]*1.3:.0001);dm.updateMatrix();m.setMatrixAt(i,dm.matrix)}
  m.instanceMatrix.needsUpdate=true;m.userData.lv=lv}
function farTick(cur){AREAS.forEach((A,a)=>{const m=FAR[a],show=a!==cur&&LEVEL[a]>-.5;m.visible=show;if(show&&Math.abs(Math.min(LEVEL[a],30.5)-m.userData.lv)>.3)farLayout(a)})}
// flying popcorn pool
const FN=800,PN=300,fly=new T.InstancedMesh(PGlo,popMat,FN),flyP=[];fly.frustumCulled=false;scene.add(fly);
for(let i=0;i<FN;i++)flyP.push({p:new T.Vector3(),v:new T.Vector3(),r:new T.Vector3(),on:false,t:0,s:1});
let flyI=0,flyJ=0;const dmy=new T.Object3D();
// players' tools use the first PN slots, helpers and bursts use the rest, so heavy popping never wipes out helper popcorn
function spawnPop(p,v,s=1,pl=false){const f=pl?flyP[flyJ++%PN]:flyP[PN+(flyI++%(FN-PN))];f.p.copy(p);f.v.copy(v);f.r.set(Math.random()*6,Math.random()*6,0);f.on=true;f.t=0;f.s=s}
const flashes=[];for(let i=0;i<16;i++){const s=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:new T.Color(2,1.6,1),transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false}));s.visible=false;scene.add(s);flashes.push({s,t:1})}
let fi=0;function flash(p,k=1){const F=flashes[fi++%flashes.length];F.s.position.copy(p);F.t=0;F.k=k;F.s.visible=true}

// ================= RIM: grass, flowers, corn, stands =================
let grass=null;
function buildGrass(){if(grass){scene.remove(grass);grass.geometry.dispose()}
  const bl=new T.PlaneGeometry(.09,.75,1,4);const bp=bl.attributes.position,bc=new Float32Array(bp.count*3),base=col(0x2f5a1e),tip=col(0xaabf5a),cc=new T.Color();
  for(let i=0;i<bp.count;i++){const y=bp.getY(i)+.375;bp.setY(i,y);bp.setX(i,bp.getX(i)*(1-y/.8));bp.setZ(i,y*y*.25);cc.copy(base).lerp(tip,y/.75);bc[i*3]=cc.r;bc[i*3+1]=cc.g;bc[i*3+2]=cc.b}
  bl.setAttribute('color',new T.BufferAttribute(bc,3));const bn=bl.attributes.normal;for(let i=0;i<bn.count;i++)bn.setXYZ(i,0,1,0);
  const per=settings.q==='high'?9000:3500,n=per*AREAS.length;const im=new T.InstancedMesh(bl,windify(STD(0xffffff,{vertexColors:true,side:T.DoubleSide,roughness:.8}),.55,true),n),d=new T.Object3D();let k=0;seed=77;const tA=col(0xffffff),tB=col(0xe8d890);
  AREAS.forEach((A,a)=>{const px=APX[a],Z=AZ[a];let made=0;
    for(let tries=0;made<per&&tries<per*5;tries++){const gu=-1+rnd()*46,gv=-32+rnd()*66,x=FX(a,gu,gv),z=FZ(a,gu,gv);if(cDist(x,z)<RIM+.6||areaAtS(PW.s)!==a)continue;const m=Math.sin(x*.08+z*.05)*.5+.5+.35;if(rnd()>sstep(.2,.9,m)*(a?.75:1)*(A.grassK===undefined?1:A.grassK))continue;
      if(Math.hypot(x-FX(a,9,-7),z-FZ(a,9,-7))<4.5)continue;if(inField(a,x,z)&&rnd()<.8)continue;
      d.position.set(x,hAt(x,z)-.03,z);d.rotation.set(0,rnd()*6.28,0);const s=.6+rnd()*.8;d.scale.set(s,s*(.7+rnd()*.5),s);d.updateMatrix();im.setMatrixAt(k,d.matrix);im.setColorAt(k,A.grassTint?col(A.grassTint):tA);k++;made++}});
  im.count=k;scene.add(im);grass=im}
{seed=5;const n=700,im=new T.InstancedMesh(new T.SphereGeometry(.09,8,6),STD(0xffffff,{roughness:.5}),n),d=new T.Object3D(),cs=[0xff6fa0,0xffffff,0xffd23a,0xb98aff,0xff8a4a];let k=0;
 AREAS.forEach((A,a)=>{const px=APX[a],Z=AZ[a];for(let t=0;t<3000&&k<(a+1)*350;t++){const fu=rnd()*44,fv=-30+rnd()*62,x=FX(a,fu,fv),z=FZ(a,fu,fv);if(A.night||cDist(x,z)<RIM+1||areaAtS(PW.s)!==a||inField(a,x,z))continue;d.position.set(x,hAt(x,z)+.4+rnd()*.25,z);d.scale.set(1,.6,1);d.updateMatrix();im.setMatrixAt(k,d.matrix);im.setColorAt(k,col(cs[k%5]));k++}});
 im.count=k;scene.add(im)}
// cornfields: one per area
const CORN=[],COBS=[];
{const stalk=new T.CylinderGeometry(.06,.09,2.9,6);stalk.translate(0,1.45,0);tint(stalk,0x6a9a32);
 const leaf=(a,y,len)=>{const g=new T.PlaneGeometry(.22,len,1,4);const p=g.attributes.position;for(let i=0;i<p.count;i++){const t=(p.getY(i)+len/2)/len;p.setY(i,t*len*.55);p.setZ(i,t*len*.8);p.setX(i,p.getX(i)*(1-t*.8));p.setY(i,p.getY(i)-t*t*len*.45)}g.translate(0,y,0);g.rotateY(a);g.computeVertexNormals();return tint(g,0x7fb53c)};
 const tassel=new T.ConeGeometry(.1,.5,5);tassel.translate(0,3.1,0);tint(tassel,0xd9b45a);
 const plant=merge([stalk,leaf(0,.7,1.2),leaf(2.1,1.1,1.3),leaf(4.2,1.5,1.2),leaf(1.2,2,1),leaf(3.3,2.4,.9),tassel]);
 const plantMat=windify(STD(0xffffff,{vertexColors:true,side:T.DoubleSide,roughness:.7}),.03);
 AREAS.forEach((A,a)=>{seed=21+a*7;const cob=new T.CylinderGeometry(.13,.1,.6,10);cob.rotateZ(.35);cob.translate(.14,1.75,0);tint(cob,A.cob);
   const husk=new T.ConeGeometry(.13,.36,8);husk.rotateZ(.35);husk.translate(.25,2.1,0);tint(husk,A.husk);const cobG=merge([cob,husk]);
   const COLS=16,ROWS=24,n=COLS*ROWS,px=APX[a],Z=AZ[a];const pm=new T.InstancedMesh(plant,plantMat,n),cm=new T.InstancedMesh(cobG,STD(0xffffff,{vertexColors:true,roughness:.45}),n);
   for(let i=0;i<n;i++){const cu=15+(i%COLS)*1.3+(rnd()-.5)*.35,cv=-14+Math.floor(i/COLS)*1.2+(rnd()-.5)*.35,x=FX(a,cu,cv),z=FZ(a,cu,cv),y=hAt(x,z),ry=rnd()*6.28,sc=.85+rnd()*.3;
     dmy.position.set(x,y,z);dmy.rotation.set(0,ry,0);dmy.scale.setScalar(sc);dmy.updateMatrix();pm.setMatrixAt(i,dmy.matrix);cm.setMatrixAt(i,dmy.matrix);
     CORN.push({a,k:i,x,y,z,ry,sc,ready:1,grow:1,cx:x+Math.cos(ry)*.18*sc,cy:y+1.85*sc,cz:z-Math.sin(ry)*.18*sc})}
   [pm,cm].forEach(m=>{m.castShadow=true;m.receiveShadow=true;scene.add(m)});COBS.push(cm)})}
function setCob(c){dmy.position.set(c.x,c.y,c.z);dmy.rotation.set(0,c.ry,0);dmy.scale.setScalar(c.sc*Math.max(.001,c.grow));dmy.updateMatrix();COBS[c.a].setMatrixAt(c.k,dmy.matrix);COBS[c.a].instanceMatrix.needsUpdate=true}
// POP SHOP stands
const STANDS=AREAS.map((A,a)=>{const pos=new T.Vector3(FX(a,9,-7),0,FZ(a,9,-7));pos.y=hAt(pos.x,pos.z);
  const st=new T.Group();st.position.copy(pos);st.rotation.y=frameYaw(a)+Math.PI+(AFR[a].mir?-.4:.4);scene.add(st);
  const add=(g,m,x,y,z)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;st.add(o);return o};
  const main=A.stand.main,red=STD(main,{roughness:.45}),cream=STD(0xfff3dc,{roughness:.5});
  add(new T.BoxGeometry(5,2.2,2.4),red,0,1.1,0);add(new T.BoxGeometry(5.3,.22,2.8),cream,0,2.3,.05);
  [[-2.4,1.25],[2.4,1.25],[-2.4,-1.1],[2.4,-1.1]].forEach(([x,z])=>add(new T.CylinderGeometry(.08,.08,2.1,10),cream,x,3.35,z));
  for(let i=0;i<8;i++){const aw=add(new T.CylinderGeometry(.34,.34,2.9,10,1,false,0,Math.PI),i%2?cream:red,-2.45+i*.7,4.35,.2);aw.rotation.z=Math.PI/2;aw.rotation.y=Math.PI/2;aw.scale.set(1,1,.55)}
  const tex=signTex(A.stand.text,A.stand.bg,A.stand.fg,A.stand.stripe);
  add(new T.BoxGeometry(3.9,1.2,.14),new T.MeshStandardMaterial({map:tex,roughness:.5,emissive:new T.Color(1,1,1),emissiveMap:tex,emissiveIntensity:.3}),0,5.45,.3);
  const bulbM=new T.MeshBasicMaterial({color:new T.Color(5,3.6,1.6)});for(let i=0;i<14;i++){const t=i/13;add(new T.SphereGeometry(.07,8,6),bulbM,-1.9+t*3.8,6.1,.38);add(new T.SphereGeometry(.07,8,6),bulbM,-1.9+t*3.8,4.8,.38)}
  const bk=new T.Group();bk.position.set(-1.6,2.4,.6);st.add(bk);for(let i=0;i<10;i++){const s=new T.Mesh(new T.CylinderGeometry(.5,.36,1,20,1,true,i/10*6.283,6.283/10),STD(i%2?0xffffff:main,{side:T.DoubleSide,roughness:.5}));s.position.y=.5;s.castShadow=true;bk.add(s)}
  for(let i=0;i<9;i++){const m=new T.Mesh(PG,popMat);m.position.set((Math.random()-.5)*.6,1+Math.random()*.3,(Math.random()-.5)*.6);m.scale.setScalar(.55);bk.add(m)}
  if(a===0){const warm=new T.PointLight(col(0xffc070),3,9,2);warm.position.set(0,4.6,1.6);st.add(warm)}
  return{pos,obj:st}});

// ================= DECOR =================
const rockM=STD(0xc4683c,{roughness:.9}),rockM2=STD(0x8e8080,{roughness:.9});
function lumpRock(){const g=new T.IcosahedronGeometry(1,2);const p=g.attributes.position;for(let i=0;i<p.count;i++){const k=1+Math.sin(p.getX(i)*3)*Math.sin(p.getZ(i)*2.4)*.15+Math.sin(p.getY(i)*4.1+p.getX(i))*.06;p.setXYZ(i,p.getX(i)*k,p.getY(i)*k*.75,p.getZ(i)*k)}g.computeVertexNormals();return g}
const ROCKG=lumpRock();
AREAS.forEach((A,a)=>{if(a>1)return;const px=APX[a],Z=AZ[a];[[px+4,Z+9,1.2],[px+1,Z-10,.8],[px+13,Z+20,1.6],[cx(Z-10)-RIM-3,Z-10,2],[cx(Z-30)-RIM-6,Z-30,1.4],[px+30,Z-20,1.3],[px+30,Z+24,1.1]].forEach(([x,z,s])=>{const r=new T.Mesh(ROCKG,a?rockM2:rockM);r.position.set(x,hAt(x,z)+.2*s,z);r.scale.setScalar(s);r.rotation.y=x;r.castShadow=r.receiveShadow=true;scene.add(r)})});
const cactM=STD(0x3f9a4a,{roughness:.6});
function cactus(x,y,z,s,i){const g=new T.Group();g.position.set(x,y,z);g.scale.setScalar(s);g.rotation.y=i*1.3;scene.add(g);const a=(geo,X,Y,Z,rz=0)=>{const m=new T.Mesh(geo,cactM);m.position.set(X,Y,Z);m.rotation.z=rz;m.castShadow=true;g.add(m)};
  a(new T.CylinderGeometry(.45,.5,3.4,16),0,1.7,0);a(new T.SphereGeometry(.45,16,12),0,3.4,0);const arm=k=>{a(new T.CylinderGeometry(.27,.27,.9,12),.7*k,1.9,0,Math.PI/2);a(new T.CylinderGeometry(.27,.27,1.1,12),1.15*k,2.45,0);a(new T.SphereGeometry(.27,12,10),1.15*k,3,0)};arm(1);if(i%2)arm(-1);
  const f=new T.Mesh(new T.SphereGeometry(.16,10,8),STD(0xff6fa0));f.position.set(0,3.85,0);g.add(f);return g}
{const px=APX[0],Z=AZ[0];[[px+6,Z+12],[px+3,Z-22],[cx(-8)-RIM-6,-8],[cx(30)-RIM-4,30],[px+44,Z+10]].forEach(([x,z],i)=>cactus(x,hAt(x,z),z,1,i))}
{const px=APX[1],Z=AZ[1];[[px+7,Z+13],[px+30,Z-12],[cx(Z+20)-RIM-5,Z+20]].forEach(([x,z],i)=>cactus(x,hAt(x,z),z,.8,i))}

// ================= LANDMARKS: Sunset Gulch =================
cactus(cx(-4)+1,-.6,-4,5,1);
{const bz=26,b=new T.Group();b.position.set(cx(bz)+1.5,-.2,bz);b.rotation.set(.08,.5,.16);scene.add(b);const add=(g,m,x,y,z)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;b.add(o)};
 add(new T.BoxGeometry(2.6,2.8,9),STD(0xffc21a,{roughness:.4}),0,1.6,0);add(new T.BoxGeometry(2.66,.8,8.6),STD(0x9fdcff,{roughness:.05,metalness:.3}),0,2.4,0);add(new T.BoxGeometry(2.7,.25,9.05),STD(0x2a6fc0),0,1.4,0)}
const BANDS0=AREAS[0].bands.map(col),BANDS1=AREAS[1].bands.map(col);
function rockify(g,amt,bandY,B){const p=g.attributes.position;const c=new Float32Array(p.count*3),k=new T.Color();
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);const n=1+amt*(Math.sin(x*1.7+y*.9)*Math.sin(z*1.3+y*.7)+.4*Math.sin(x*3.1-z*2.7));p.setXYZ(i,x*n,y,z*n);
    k.copy(B[((Math.floor((y+bandY)/2.4)%B.length)+B.length)%B.length]);c[i*3]=k.r;c[i*3+1]=k.g;c[i*3+2]=k.b}
  g.setAttribute('color',new T.BufferAttribute(c,3));g.computeVertexNormals();return g}
const rockVC=STD(0xffffff,{vertexColors:true,roughness:.92});
{const az=-34,g=new T.Group();g.position.set(cx(az),0,az);g.rotation.y=.25;scene.add(g);
 [-5.5,5.5].forEach(x=>{const leg=new T.Mesh(rockify(new T.CylinderGeometry(2.1,3.4,21,14,10),.12,9.5,BANDS0),rockVC);leg.position.set(x,9.5,0);leg.castShadow=leg.receiveShadow=true;g.add(leg)});
 const tg=rockify(new T.TorusGeometry(5.5,2.1,14,36,Math.PI),.06,20,BANDS0);const top=new T.Mesh(tg,rockVC);top.position.y=19.5;top.castShadow=top.receiveShadow=true;g.add(top)}
const balloon=new T.Group();
{const bz=30,b=balloon;b.position.set(cx(bz)-3,10.5,bz);scene.add(b);
 for(let i=0;i<8;i++){const s=new T.Mesh(new T.SphereGeometry(4,24,18,i/8*6.283,6.283/8),STD([0xe2362a,0xffd23a,0x45b4ff,0xffffff][i%4],{roughness:.6}));s.position.y=8;s.scale.y=1.15;s.castShadow=true;b.add(s)}
 const bk=new T.Mesh(new T.CylinderGeometry(1.1,.9,1.2,12),STD(0x9a5a2e,{roughness:.9}));bk.position.y=1.3;bk.castShadow=true;b.add(bk);
 for(let i=0;i<4;i++){const a=i/4*6.283+.78;const rp=new T.Mesh(new T.CylinderGeometry(.03,.03,4.6,4),STD(0x5a3a1a));rp.position.set(Math.cos(a)*1.6,3.9,Math.sin(a)*1.6);rp.rotation.set(Math.sin(a)*.25,0,-Math.cos(a)*.25);b.add(rp)}
 const fl=new T.Mesh(new T.ConeGeometry(.35,.9,10),new T.MeshBasicMaterial({color:new T.Color(4,2,.6)}));fl.position.y=3.2;b.add(fl);
 const tether=new T.Mesh(new T.CylinderGeometry(.04,.04,11,4),STD(0x5a3a1a));tether.position.y=-4.8;b.add(tether);b.userData.tether=tether;b.userData.lift=-1}
{const lz=-12;let lx=cx(lz)-23.3;const g=new T.Group();g.position.set(lx,hAt(lx,lz)-.2,lz);g.rotation.y=Math.PI/2;scene.add(g);const m=(geo,mat,x,y,z)=>{const o=new T.Mesh(geo,mat);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o);return o};
 const wood=STD(0x8a5a32,{roughness:.85});m(new T.BoxGeometry(5,2.6,3.4),wood,0,1.3,0);const roof=m(new T.ConeGeometry(4.2,1.8,4),STD(0x2f6a3a,{roughness:.7}),0,3.5,0);roof.rotation.y=Math.PI/4;roof.scale.set(1,1,.75);
 m(new T.BoxGeometry(.6,1.6,.6),STD(0x8a7a6a),1.4,3.9,.4);const win=new T.MeshBasicMaterial({color:new T.Color(2.2,1.6,.7)});[-1.4,1.4].forEach(x=>m(new T.BoxGeometry(.8,.7,.05),win,x,1.5,1.72));m(new T.BoxGeometry(.9,1.6,.05),STD(0x5a3a1a),0,.8,1.72)}

// ================= LANDMARKS: Dinosaur Badlands =================
const bone=STD(0xf1e6cc,{roughness:.6});
{const z=-100;const tp=new T.Mesh(new T.CircleGeometry(5,32),STD(0x15100c,{roughness:.05,metalness:.3}));tp.rotation.x=-Math.PI/2;tp.position.set(cx(z),-.55,z);scene.add(tp);
 const tusk=new T.Mesh(new T.TorusGeometry(1.4,.22,8,20,Math.PI*.8),bone);tusk.position.set(cx(z)+1,0,z+.5);tusk.rotation.set(0,.4,.3);scene.add(tusk)}
{const z=-140,g=new T.Group();g.position.set(cx(z)+1,-.6,z);scene.add(g);const nest=new T.Mesh(new T.TorusGeometry(3.4,1.1,10,28),STD(0x7a5a32,{roughness:1}));nest.rotation.x=Math.PI/2;nest.position.y=.6;g.add(nest);
 [[0,0],[1.2,.8],[-1.1,.9]].forEach(([x,z],i)=>{const e=new T.Mesh(new T.SphereGeometry(1.3,20,16),STD(i?0xe9dcc0:0xf4ead6,{roughness:.5}));e.scale.y=1.35;e.position.set(x,1.8,z);e.castShadow=true;g.add(e)})}
function boneTrex(){const g=new T.Group();const m=(geo,x,y,z,rx=0,ry=0,rz=0)=>{const o=new T.Mesh(geo,bone);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.castShadow=true;g.add(o);return o};
  for(let i=0;i<18;i++){const t=i/17,x=-6+t*13,y=7.5+Math.sin(t*Math.PI*.9)*1.6-(t>.6?(t-.6)*9:0);m(new T.SphereGeometry(.42-.22*t,10,8),x,y,0)}
  for(let i=0;i<7;i++){const x=-3.6+i*.8;m(new T.TorusGeometry(1.6-i*.12,.13,6,18,Math.PI),x,7.6,0,0,Math.PI/2,Math.PI)}
  const sk=m(new T.SphereGeometry(1.2,16,12),-7.4,9.6,0);sk.scale.set(1.6,1,.9);const jaw=m(new T.BoxGeometry(2.4,.35,1.1),-7.9,8.6,0,0,0,-.15);
  for(let i=0;i<6;i++)m(new T.ConeGeometry(.08,.35,6),-8.8+i*.35,8.95,.45,Math.PI);
  m(new T.SphereGeometry(.18,8,6),-7.6,10,.75);
  [[-1.6,.9],[-1.6,-.9]].forEach(([x,z])=>{m(new T.CylinderGeometry(.28,.22,3.6,8),x+.4,5.4,z,0,0,.25);m(new T.CylinderGeometry(.22,.18,3.6,8),x-.2,2,z,0,0,-.2);m(new T.BoxGeometry(1.4,.3,.6),x-.4,.15,z)});
  [[-5,.6],[-5,-.6]].forEach(([x,z])=>m(new T.CylinderGeometry(.1,.08,1.4,6),x,7.2,z,0,0,.9));return g}
{const z=-118,t=boneTrex();t.position.set(cx(z),-.6,z);t.rotation.y=.4;scene.add(t)}
{const z=-160;for(let i=0;i<7;i++){const r=new T.Mesh(new T.TorusGeometry(11+Math.sin(i/6*Math.PI)*2,.75,10,30,Math.PI),bone);r.position.set(cx(z),7.5,z-7+i*2.3);r.castShadow=true;scene.add(r)}
 const sp=new T.Mesh(new T.CylinderGeometry(.9,.9,16,10),bone);sp.rotation.x=Math.PI/2;sp.position.set(cx(z),20.5,z);scene.add(sp)}
[-112,-150,-172].forEach((z,i)=>{const sp=new T.Group();const xr=cx(z)-RIM+3.5+(i%2)*1;sp.position.set(xr,25,z);sp.rotation.y=Math.PI/2;scene.add(sp);
  for(let k=0;k<40;k++){const a=k*.42,r=.2+k*.07;const s=new T.Mesh(new T.SphereGeometry(.25+k*.012,8,6),STD(0xe6d4b0,{roughness:.7}));s.position.set(Math.cos(a)*r,Math.sin(a)*r,0);sp.add(s)}});
// ================= DAMS (inside the canyon) + GATES (on the rim) between areas =================
const ICEM=STD(0xbfe6ff,{roughness:.15,metalness:.1,transparent:true,opacity:.86,emissive:col(0x2a5a8a),emissiveIntensity:.35});
function buildDam(s,cols,mat){const n=80,im=new T.InstancedMesh(ROCKG,mat||STD(0xffffff,{roughness:.95}),n),d=new T.Object3D(),o={};
  for(let i=0;i<n;i++){const y=(i%8)*4.2-1+rnd(),w=7+(y/30)*(RIM-7)+1;P2W(s+(rnd()-.5)*5,(rnd()*2-1)*w,o);d.position.set(o.x,y,o.z);const sc=3+rnd()*2.5;d.scale.set(sc,sc*.9,sc);d.rotation.set(rnd()*6,rnd()*6,0);d.updateMatrix();im.setMatrixAt(i,d.matrix);im.setColorAt(i,col(cols[i%cols.length]))}
  im.castShadow=im.receiveShadow=true;scene.add(im);return im}
seed=99;buildDam(SB[1],[0xa45a3a,0x8a7570,0xb87a52,0x7a6a6a]);
if(AREAS.length>2){seed=98;buildDam(SB[2],[0xdff4ff,0xbfe6ff,0xa8d8ff,0xffffff],ICEM);seed=97;buildDam(SB[3],[0xdff4ff,0xbfe6ff,0xa8d8ff,0xffffff],ICEM)}
// gates: the way into area i stays blocked until area i-1 is full
const GATES=[null];
function signTex2(title,l1,l2,bg,fg,ink){const cv=document.createElement('canvas');cv.width=512;cv.height=256;const g=cv.getContext('2d');const tex=new T.CanvasTexture(cv);tex.encoding=T.sRGBEncoding;
  const dr=()=>{g.fillStyle=bg;g.fillRect(0,0,512,256);g.strokeStyle=ink;g.lineWidth=14;g.strokeRect(7,7,498,242);g.fillStyle=fg;g.font='64px "Lilita One",Impact,sans-serif';g.textAlign='center';g.fillText(title,256,100);g.fillStyle=ink;g.font='38px "Lilita One",Impact,sans-serif';g.fillText(l1,256,165);g.fillText(l2,256,212);tex.needsUpdate=true};dr();document.fonts&&document.fonts.ready.then(dr);return tex}
function makeGate(s,mats,tex,seedv){const G={rocks:[],on:true,t:-1,sign:[]},o={};seed=seedv;
  for(let i=0;i<34;i++){P2W(s+(rnd()-.5)*6,RIM+.5+rnd()*50,o);const sc=1.4+rnd()*2.4;const r=new T.Mesh(ROCKG,mats[i%mats.length]);r.position.set(o.x,hAt(o.x,o.z)+sc*.4+rnd()*sc,o.z);r.scale.setScalar(sc);r.rotation.set(rnd()*6,rnd()*6,0);r.castShadow=r.receiveShadow=true;
    r.userData.v=new T.Vector3();r.userData.p0=r.position.clone();r.userData.r0=r.rotation.clone();r.userData.s0=sc;scene.add(r);G.rocks.push(r)}
  P2W(s-7,RIM+9.2,o);const post=new T.Mesh(new T.CylinderGeometry(.1,.1,2.6,8),STD(0x5a3a1a));post.position.set(o.x,hAt(o.x,o.z)+1.3,o.z);scene.add(post);
  const sg=new T.Mesh(new T.PlaneGeometry(2.6,1.3),new T.MeshStandardMaterial({map:tex,side:T.DoubleSide}));sg.position.set(o.x,hAt(o.x,o.z)+2.6,o.z);{const b=P2W(s-14,RIM+9.2,{});sg.rotation.y=Math.atan2(b.x-o.x,b.z-o.z)}sg.castShadow=true;scene.add(sg);G.sign=[post,sg];return G}
function resetGate(G){G.t=-1;G.on=true;G.rocks.forEach(r=>{r.position.copy(r.userData.p0);r.rotation.copy(r.userData.r0);r.scale.setScalar(r.userData.s0);r.visible=true});G.sign.forEach(o=>o.visible=true)}
function hideGate(G){G.on=false;G.rocks.forEach(r=>r.visible=false);G.sign.forEach(o=>o.visible=false)}
function openGate(i){const G=GATES[i];if(!G||!G.on)return;G.t=0;const o=P2W(SB[i],0,{});G.rocks.forEach(r=>r.userData.v.set(-o.nx*(6+Math.random()*10)+(Math.random()-.5)*6,8+Math.random()*10,-o.nz*(6+Math.random()*10)+(Math.random()-.5)*6))}
function gateTick(dt){GATES.forEach(G=>{if(!G||G.t<0||!G.on)return;G.t+=dt;G.rocks.forEach(r=>{r.userData.v.y-=14*dt;r.position.addScaledVector(r.userData.v,dt);r.rotation.x+=dt*3;if(G.t>2.5)r.scale.multiplyScalar(.95)});if(G.t>1)G.sign.forEach(o=>o.visible=false);if(G.t>4)hideGate(G)})}
GATES[1]=makeGate(SB[1],[rockM,rockM2],signTex2('ROCKSLIDE','Fill the canyon to clear','Dinosaur Badlands ahead','#f3e2b8','#b8241a','#5a3a1a'),123);
if(AREAS.length>2)GATES[2]=makeGate(SB[2],[ICEM,STD(0xffffff,{roughness:.6})],signTex2('AVALANCHE','Fill the Badlands to clear','Frozen Night ahead','#e8f6ff','#2a6ab8','#1a3a5a'),124);
if(AREAS.length>3)GATES[3]=makeGate(SB[3],[STD(0x5a7a3a,{roughness:.8,flatShading:true}),STD(0x3f8a2e,{roughness:.7,flatShading:true})],signTex2('VINE WALL','Fill the Frozen Night to clear','Jungle Falls ahead','#e8ffd8','#2f7a2e','#1a3a1a'),125);
if(AREAS.length>4){seed=96;buildDam(SB[4],[0xff9ac8,0xffe08a,0x9ae0c8,0xc8a8f0]);GATES[4]=makeGate(SB[4],[STD(0xff8ac0,{roughness:.35}),STD(0x8ad8c0,{roughness:.35}),STD(0xffd86a,{roughness:.35})],signTex2('GUMDROP WALL','Fill Jungle Falls to clear','Candy Canyon ahead','#fff0f8','#e0408a','#6a2a4a'),126)}
if(AREAS.length>5){seed=131;buildDam(SB[5],[0x5a5470,0x8a5ad8,0x5ae8ff,0x46425a]);GATES[5]=makeGate(SB[5],[STD(0x8a5ad8,{roughness:.2,emissive:col(0x4a2a98),emissiveIntensity:.7,flatShading:true}),STD(0x5ae8ff,{roughness:.2,emissive:col(0x2a8aa8),emissiveIntensity:.7,flatShading:true}),STD(0x4a465e,{roughness:.9,flatShading:true})],signTex2('CRYSTAL WALL','Fill Candy Canyon to clear','Crystal Caverns ahead','#f0ecff','#6a3ad8','#2a1a4a'),151)}
// later stages describe their own gate: A.gate={t:'TITLE',dam:[4 colours],m:[3 colours],bg,fg,ink}
AREAS.forEach((A,i)=>{if(i<6||!A.gate||A.moon)return;const g=A.gate;seed=150+i;buildDam(SB[i],g.dam);GATES[i]=makeGate(SB[i],g.m.map((c,j)=>STD(c,{roughness:j===2?.9:.35,flatShading:true,emissive:col(g.glow&&j<2?c:0),emissiveIntensity:g.glow&&j<2?.5:0})),signTex2(g.t,'Fill '+AREAS[i-1].name.replace(/^The /,'the ')+' to clear',A.name+' ahead',g.bg,g.fg,g.ink),150+i)});
const slide=GATES[1];const resetSlide=()=>GATES.forEach(G=>G&&resetGate(G));
// clouds & motes
const cloudMat=STD(0xffffff,{roughness:1,emissive:col(0xff9a70),emissiveIntensity:.35});
{const cm=cloudMat;seed=3;
 for(let i=0;i<12;i++){const g=new T.Group(),n=4+Math.floor(rnd()*4);for(let k=0;k<n;k++){const s=new T.Mesh(new T.SphereGeometry(3+rnd()*3,20,14),cm);s.position.set(k*4.2-n*2.1,rnd()*2,rnd()*3);s.scale.y=.6;g.add(s)}const a=-.6+i*.55+rnd()*.3,d=190+rnd()*100;g.position.set(Math.cos(a)*-d+30,40+rnd()*35,Math.sin(a)*d-60);g.lookAt(30,40,-60);scene.add(g)}}
const MN=260,mp=new Float32Array(MN*3);for(let i=0;i<MN;i++){mp[i*3]=(Math.random()-.5)*50;mp[i*3+1]=Math.random()*22;mp[i*3+2]=(Math.random()-.5)*50}
const mGeo=new T.BufferGeometry();mGeo.setAttribute('position',new T.BufferAttribute(mp,3));const motes=new T.Points(mGeo,new T.PointsMaterial({size:.18,map:glowTex,color:new T.Color(2,1.6,1),transparent:true,depthWrite:false,blending:T.AdditiveBlending}));motes.frustumCulled=false;scene.add(motes);

// ================= FROZEN NIGHT MOOD: night sky, stars, northern lights, snow =================
const MOODS=[{top:0x3d74c9,mid:0xffb070,bot:0xff8a55,fog:0xf2a083,fogD:.0022,hS:0xa9c4ff,hG:0x8a4a30,hI:.75,sun:0xffc890,sunI:3,glow:1,cl:.35,clC:0xff9a70},
             {top:0x081238,mid:0x23377a,bot:0x2c3f86,fog:0x2a3d72,fogD:.0026,hS:0x9ab8ff,hG:0x3a4a80,hI:1.15,sun:0xc4d4ff,sunI:1.7,glow:.25,cl:.06,clC:0x6a7ad8},
             {top:0x2f8ac8,mid:0xd8f0a0,bot:0xa8e08a,fog:0xb8dca0,fogD:.0034,hS:0xd0ffd0,hG:0x3a6a2a,hI:.85,sun:0xfff0b0,sunI:2.8,glow:.8,cl:.3,clC:0xfff8e0},
             {top:0x6a9cf0,mid:0xffb4dc,bot:0xff9ac8,fog:0xf2a8cc,fogD:.0024,hS:0xffd8ec,hG:0x8a5a78,hI:.72,sun:0xfff0f6,sunI:2.25,glow:.8,cl:.45,clC:0xffa8d4},
             {top:0x120a30,mid:0x4a2a7a,bot:0x2a6a8a,fog:0x3a2a62,fogD:.0026,hS:0xc0a8ff,hG:0x1a4a5a,hI:1.05,sun:0xd8c8ff,sunI:1.6,glow:.35,cl:.12,clC:0x8a6ad8,stars:.85},
             {top:0x08386a,mid:0x1a88a8,bot:0x3ab8c0,fog:0x2a90a8,fogD:.0028,hS:0x8ad8f0,hG:0x1a4a5a,hI:.8,sun:0xc8fff0,sunI:2.1,glow:.5,cl:.3,clC:0x9ae8f0},
             {top:0x2a70d8,mid:0x7ab8f8,bot:0xc8e4ff,fog:0xa8d0f8,fogD:.0016,hS:0xd8ecff,hG:0x5a7a4a,hI:.8,sun:0xfff4e0,sunI:2.7,glow:.9,cl:.6,clC:0xffffff},
             {top:0x08081e,mid:0x24144e,bot:0x2a6a4a,fog:0x1e3030,fogD:.0024,hS:0x9ad8c0,hG:0x2a1a4a,hI:.9,sun:0xc8ffd8,sunI:1.6,glow:.3,cl:.1,clC:0x5aff9a,stars:.95},
             {top:0x000003,mid:0x03030a,bot:0x0a0a14,fog:0x05050a,fogD:.0011,hS:0xd0d8f0,hG:0x2a2a32,hI:.6,sun:0xffffff,sunI:2.6,glow:0,cl:0,clC:0x000000,stars:1}];   // 8: the Moon, black sky   // 7: alien, green glow under two moons
// 6: sky, bright high noon
// 5: reef, sunlit shallows   // 4: crystal, violet twilight   // 3: candy, pastel pink afternoon   // 2: jungle, humid green morning
const MC=MOODS.map(m=>{const o={};for(const k in m)o[k]=typeof m[k]==='number'&&m[k]>255?col(m[k]):m[k];return o});
// stars
const NIGHT_OBJS=[];
const starMat=new T.PointsMaterial({size:2.4,sizeAttenuation:false,color:new T.Color(2,2,2.2),transparent:true,opacity:0,depthWrite:false,fog:false});
{const n=900,p=new Float32Array(n*3);for(let i=0;i<n;i++){const u=Math.random()*2-1,a=Math.random()*6.283,y=Math.abs(u)*.92+.08,r=Math.sqrt(1-y*y);p[i*3]=Math.cos(a)*r*700;p[i*3+1]=y*700;p[i*3+2]=Math.sin(a)*r*700}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));const st=new T.Points(g,starMat);st.frustumCulled=false;st.renderOrder=-1;st.visible=false;scene.add(st);NIGHT_OBJS.push(st)}
// northern lights: rippling curtains above the bend
const auroraU={time:timeU,amt:{value:0}};
const auroraMat=new T.ShaderMaterial({uniforms:auroraU,transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,fog:false,
  vertexShader:'uniform float time;varying vec2 vU;void main(){vU=uv;vec3 p=position;p.z+=sin(uv.x*14.+time*.6)*6.+sin(uv.x*31.-time*.9)*2.;p.y+=sin(uv.x*9.+time*.4)*3.;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
  fragmentShader:'uniform float time,amt;varying vec2 vU;void main(){float y=clamp(vU.y,0.,1.);float band=smoothstep(0.,.25,y)*pow(max(1.-y,0.),1.6);float rays=.55+.45*sin(vU.x*90.+time*1.3+sin(vU.x*13.+time)*3.);float wave=.6+.4*sin(vU.x*7.-time*.5);vec3 c=mix(vec3(.15,1.,.45),vec3(.7,.25,1.),smoothstep(.35,1.,y));gl_FragColor=vec4(c*band*rays*wave*amt*1.6,1.);}'});
{[[0,-345,78,300,-.1],[-70,-330,96,240,.45],[85,-360,88,260,-.4]].forEach(([x,z,y,w,ry])=>{const g=new T.PlaneGeometry(w,55,90,1);g.translate(0,27,0);const m=new T.Mesh(g,auroraMat);m.position.set(BX+x,y,z);m.rotation.y=ry;m.frustumCulled=false;m.visible=false;scene.add(m);NIGHT_OBJS.push(m)})}
// snowfall around the player
const SNN=900,snP=new Float32Array(SNN*3),snV=new Float32Array(SNN);for(let i=0;i<SNN;i++){snP[i*3]=(Math.random()-.5)*70;snP[i*3+1]=Math.random()*34;snP[i*3+2]=(Math.random()-.5)*70;snV[i]=.6+Math.random()*1.1}
const snGeo=new T.BufferGeometry();snGeo.setAttribute('position',new T.BufferAttribute(snP,3));
const snowMat=new T.PointsMaterial({size:.22,map:glowTex,color:new T.Color(1.6,1.7,2),transparent:true,opacity:0,depthWrite:false});
const snow=new T.Points(snGeo,snowMat);snow.frustumCulled=false;snow.visible=false;scene.add(snow);NIGHT_OBJS.push(snow);
let moodK=-1;const _mc=new T.Color();
let moodJ=-1;const MJ={};
// k: how night-like (Frozen Night), j: how jungle-like. The day mood is blended toward the jungle mood first, then toward night.
let moodC=-1,moodR=-1;
// c: how candy-like (Candy Canyon), blended in after the jungle
// k: how night-like (Frozen Night). W[m]: how much of themed mood m (2 jungle, 3 candy, 4 crystal, 5 reef, 6 sky, 7 alien, 8 moon) is blended in
const MOODHOOK=[],STAGETICK=[];   // MOODHOOK[m](w): stage scripts react to their own mood weight (motes, bubbles, ...)
let moodW=[];
function setMood(k,W){let ch=Math.abs(k-moodK)>=.002;for(let m=2;m<MC.length;m++)if(Math.abs((W[m]||0)-(moodW[m]||0))>=.002)ch=true;if(!ch)return;moodK=k;moodW=W.slice();
  for(const q in MC[0]){const a0=MC[0][q];if(typeof a0==='number'){let v=a0;for(let m=2;m<MC.length;m++)if(W[m])v+=(MC[m][q]-a0)*W[m];MJ[q]=v}else{const c=a0.clone();for(let m=2;m<MC.length;m++)if(W[m])c.lerp(MC[m][q],W[m]);MJ[q]=c}}
  for(let m=2;m<MC.length;m++)if(MOODHOOK[m])MOODHOOK[m](W[m]||0);
  if(typeof jungleMood==="function")jungleMood(W[2]||0);if(typeof candyMood==='function')candyMood(W[3]||0);if(typeof crystalMood==='function')crystalMood(W[4]||0);
  const A=MJ,B=MC[1],L=(a,b)=>_mc.copy(a).lerp(b,k);let stars=0;for(let m=2;m<MC.length;m++)stars=Math.max(stars,(W[m]||0)*(MOODS[m].stars||0));
  skyMat.uniforms.top.value.copy(L(A.top,B.top));skyMat.uniforms.mid.value.copy(L(A.mid,B.mid));skyMat.uniforms.bot.value.copy(L(A.bot,B.bot));skyMat.uniforms.glowK.value=A.glow+(B.glow-A.glow)*k;
  scene.fog.color.copy(L(A.fog,B.fog));scene.fog.density=A.fogD+(B.fogD-A.fogD)*k;hemi.color.copy(L(A.hS,B.hS));hemi.groundColor.copy(L(A.hG,B.hG));hemi.intensity=A.hI+(B.hI-A.hI)*k;
  sunL.color.copy(L(A.sun,B.sun));sunL.intensity=A.sunI+(B.sunI-A.sunI)*k;cloudMat.emissive.copy(L(A.clC,B.clC));cloudMat.emissiveIntensity=A.cl+(B.cl-A.cl)*k;
  starMat.opacity=Math.max(0,k*1.4-.3,stars);snowMat.opacity=k*.9;auroraU.amt.value=k;NIGHT_OBJS.forEach(o=>o.visible=k>.03||(o.material===starMat&&stars>.03));if(typeof motes!=='undefined')motes.material.opacity=1-k*.8}
function snowTick(dt,px,py,pz){if(snowMat.opacity<.01)return;for(let i=0;i<SNN;i++){let y=snP[i*3+1]-snV[i]*dt*2.2;if(y<-4)y+=34;snP[i*3+1]=y;snP[i*3]+=Math.sin(timeU.value*.7+i)*dt*.3}snGeo.attributes.position.needsUpdate=true;snow.position.set(px,py-6,pz)}

// ================= FROZEN NIGHT LANDMARKS =================
let RINK=null;
function MKP(){const g=new T.Group(),blk=STD(0x22252e,{roughness:.5}),wht=STD(0xffffff,{roughness:.5}),org=STD(0xff9a2a,{roughness:.5});const m=(geo,mat,x,y,z)=>{const q=new T.Mesh(geo,mat);q.position.set(x,y,z);q.castShadow=true;g.add(q);return q};
  m(new T.SphereGeometry(.42,14,10),blk,0,.6,0).scale.set(1,1.35,.95);m(new T.SphereGeometry(.34,12,10),wht,0,.55,-.12).scale.set(.95,1.2,.8);m(new T.SphereGeometry(.28,12,10),blk,0,1.22,0);m(new T.ConeGeometry(.08,.22,8),org,0,1.18,-.3).rotation.x=-Math.PI/2;return g}
if(AREAS.length>2&&AREAS[2].night){const a=2,sm=S_MID[a],o={};const snowM=STD(0xf4f8ff,{roughness:.7}),snowM2=STD(0xe0ecfa,{roughness:.75}),dk=STD(0x2a2a3a,{roughness:.6});
 const at=(s,d,yOff)=>{P2W(s,d,o);return new T.Vector3(o.x,(yOff===undefined?hAt(o.x,o.z):yOff),o.z)};const face=(g)=>{g.rotation.y=Math.atan2(o.nx,o.nz)};
 // igloo village on the canyon floor
 [[-46,-4],[-40,5],[-33,-2],[-28,6]].forEach(([ds,dd],i)=>{const p=at(sm+ds*FSC,dd);const g=new T.Group();g.position.copy(p);g.position.y=-.6;g.rotation.y=i*1.3;scene.add(g);
   const dome=new T.Mesh(new T.SphereGeometry(2.4,20,12,0,6.283,0,Math.PI/2),snowM);dome.castShadow=dome.receiveShadow=true;g.add(dome);
   for(let r=1;r<4;r++){const ring=new T.Mesh(new T.TorusGeometry(2.4*Math.cos(r*.38),.04,6,30),snowM2);ring.rotation.x=Math.PI/2;ring.position.y=2.4*Math.sin(r*.38);g.add(ring)}
   const tun=new T.Mesh(new T.CylinderGeometry(.9,.9,1.6,14,1,false,0,Math.PI),snowM);tun.rotation.set(0,0,Math.PI/2);tun.rotation.order='ZYX';tun.position.set(0,0,2.4);tun.rotation.y=Math.PI/2;g.add(tun);
   const door=new T.Mesh(new T.CircleGeometry(.7,16,0,Math.PI),new T.MeshBasicMaterial({color:new T.Color(2.4,1.6,.6)}));door.position.set(0,0,3.21);g.add(door)});
 // yeti statue (waist deep at the third milestone)
 {const p=at(sm+30*FSC,8);const g=new T.Group();g.position.copy(p);g.position.y=-.6;face(g);g.rotation.y+=Math.PI;scene.add(g);const fur=STD(0xeef2ff,{roughness:.9}),face2=STD(0x8ab0d8,{roughness:.6});
  const m=(geo,mat,x,y,z)=>{const q=new T.Mesh(geo,mat);q.position.set(x,y,z);q.castShadow=true;g.add(q);return q};
  m(new T.SphereGeometry(3.4,20,16),fur,0,6.4,0).scale.set(1,1.35,.85);[-1,1].forEach(s=>{m(new T.CylinderGeometry(1.1,1.3,4.4,12),fur,s*1.5,2.2,0);m(new T.CylinderGeometry(.9,1,5,12),fur,s*3.6,7,0).rotation.z=s*.5});
  m(new T.SphereGeometry(2.1,18,14),fur,0,11.6,0);m(new T.SphereGeometry(1.3,16,12),face2,0,11.4,-1.4).scale.set(1.1,.95,.6);[-1,1].forEach(s=>m(new T.SphereGeometry(.22,10,8),dk,s*.45,11.8,-2.05));
  m(new T.TorusGeometry(.4,.1,8,16,Math.PI),dk,0,10.9,-2.05).rotation.z=Math.PI}
 // ice-skating rink on an outer ledge, with skating penguins
 {const p=at(sm-8*FSC,-18.5);const g=new T.Group();g.position.copy(p);g.position.y=hAt(o.x,o.z)+.05;scene.add(g);
  const rink=new T.Mesh(new T.CircleGeometry(5.5,40),STD(0xbfe6ff,{roughness:.05,metalness:.3,emissive:col(0x2a5a8a),emissiveIntensity:.3}));rink.rotation.x=-Math.PI/2;g.add(rink);
  const rail=new T.Mesh(new T.TorusGeometry(5.6,.15,8,48),STD(0xe2362a,{roughness:.5}));rail.rotation.x=Math.PI/2;rail.position.y=.5;g.add(rail);
  for(let i=0;i<3;i++){const pg=MKP();pg.scale.setScalar(1.3);const an=i*2.1;pg.position.set(Math.cos(an)*3,0,Math.sin(an)*3);pg.rotation.y=-an;pg.userData.skate=an;g.add(pg)}RINK=g}
 // woolly mammoth frozen in an ice block, high on a wall ledge
 {const p=at(sm-22*FSC,-21);const g=new T.Group();g.position.copy(p);g.position.y=hAt(o.x,o.z)-.2;face(g);scene.add(g);
  const fur=STD(0x7a4a2a,{roughness:.9}),bone=STD(0xf2ead8,{roughness:.5});const m=(geo,mat,x,y,z)=>{const q=new T.Mesh(geo,mat);q.position.set(x,y,z);g.add(q);return q};
  m(new T.SphereGeometry(2.6,18,14),fur,0,3.6,0).scale.set(1.35,1,1);m(new T.SphereGeometry(1.5,16,12),fur,-3.2,4.4,0);[[-1.8,-1],[-1.8,1],[1.8,-1],[1.8,1]].forEach(([x,z])=>m(new T.CylinderGeometry(.6,.6,2.4,10),fur,x,1.2,z));
  [-1,1].forEach(s=>{const t=m(new T.TorusGeometry(1.2,.16,8,20,Math.PI*.9),bone,-4.1,3.4,s*.6);t.rotation.set(0,Math.PI/2,0)});m(new T.CylinderGeometry(.35,.15,2.4,10),fur,-4.4,2.9,0).rotation.z=.3;
  const ice=new T.Mesh(new T.BoxGeometry(10.5,7.5,6),ICEM);ice.position.y=3.6;ice.castShadow=true;g.add(ice)}
 // giant snowman on the canyon floor (the nose is the last thing above the popcorn)
 {const p=at(sm+52*FSC,2);const g=new T.Group();g.position.copy(p);g.position.y=-.6;face(g);g.rotation.y+=Math.PI;scene.add(g);const m=(geo,mat,x,y,z)=>{const q=new T.Mesh(geo,mat);q.position.set(x,y,z);q.castShadow=true;g.add(q);return q};
  m(new T.SphereGeometry(6.5,24,18),snowM,0,5.8,0);m(new T.SphereGeometry(4.8,22,16),snowM,0,15.6,0);m(new T.SphereGeometry(3.4,20,16),snowM,0,22.8,0);
  [-1,1].forEach(s=>m(new T.SphereGeometry(.38,10,8),dk,s*1.1,23.8,-3.05));m(new T.ConeGeometry(.55,3.6,12),STD(0xff7a1a,{roughness:.5}),0,23,-4.6).rotation.x=-Math.PI/2;
  for(let i=0;i<3;i++)m(new T.SphereGeometry(.5,10,8),dk,0,13.8+i*2.2,-4.4+Math.abs(i-1)*.2);m(new T.TorusGeometry(3.4,.7,10,26),STD(0xe2362a,{roughness:.6}),0,20,0).rotation.x=Math.PI/2;
  m(new T.CylinderGeometry(2.4,2.4,3.2,20),dk,0,27.4,0);m(new T.CylinderGeometry(3.6,3.6,.3,24),dk,0,25.9,0)}
 // frozen waterfall down the outer wall
 {const p=at(sm-58*FSC,-RIM+1.5);const g=new T.Group();g.position.set(p.x,0,p.z);face(g);scene.add(g);
  const fall=new T.Mesh(new T.PlaneGeometry(9,31,10,16),new T.MeshStandardMaterial({color:col(0xcfeeff),roughness:.08,metalness:.2,transparent:true,opacity:.82,emissive:col(0x3a7ab8),emissiveIntensity:.45,side:T.DoubleSide}));
  const fp=fall.geometry.attributes.position;for(let i=0;i<fp.count;i++)fp.setZ(i,Math.sin(fp.getY(i)*.6+fp.getX(i))*.4);fall.geometry.computeVertexNormals();fall.position.set(0,14.8,.6);g.add(fall);
  for(let i=0;i<14;i++){const ic=new T.Mesh(new T.ConeGeometry(.3+Math.random()*.4,2+Math.random()*3,8),ICEM);ic.rotation.x=Math.PI;ic.position.set(-4.5+i*.7,29.5-Math.random(),1.2);g.add(ic)}}
 // snowy pines on the rims (instanced)
 {const tree=merge([tint(new T.CylinderGeometry(.25,.35,1.6,8).translate(0,.8,0),0x5a3a22),tint(new T.ConeGeometry(2.2,3.2,10).translate(0,2.6,0),0x2f6a4a),tint(new T.ConeGeometry(1.7,2.6,10).translate(0,4.1,0),0x3a7a52),tint(new T.ConeGeometry(1.1,2,10).translate(0,5.4,0),0x3f8a5a),
   tint(new T.ConeGeometry(1.25,.8,10).translate(0,5.9,0),0xf4f8ff),tint(new T.ConeGeometry(1.9,.7,10).translate(0,4.6,0),0xf4f8ff)]);
  const n=190,im=new T.InstancedMesh(tree,STD(0xffffff,{vertexColors:true,roughness:.8}),n),d=new T.Object3D();let k=0;seed=314;
  for(let t=0;t<2000&&k<n;t++){const s=SB[a]-10+rnd()*(SB[a+1]-SB[a]+20),dd=-(RIM+3+rnd()*34);if(a===2&&s>S_MID[2]+10&&s<S_MID[2]+82&&dd>-(RIM+28))continue;   // the far-side lake and star pillars
    P2W(s,dd,o);if(inField(a,o.x,o.z)||Math.hypot(o.x-APX[a]-9,o.z-AZ[a]+7)<7||cDist(o.x,o.z)<RIM+2)continue;
    d.position.set(o.x,hAt(o.x,o.z)-.1,o.z);const sc=.8+rnd()*.9;d.scale.set(sc,sc*(.9+rnd()*.4),sc);d.rotation.y=rnd()*6;d.updateMatrix();im.setMatrixAt(k++,d.matrix)}im.count=k;im.castShadow=true;scene.add(im)}
}
