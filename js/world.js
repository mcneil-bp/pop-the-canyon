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
  uniforms:{top:{value:col(0x3d74c9)},mid:{value:col(0xffb070)},bot:{value:col(0xff8a55)},sun:{value:SUN_DIR},gamma:{value:0}},
  vertexShader:'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform vec3 top,mid,bot,sun;uniform float gamma;varying vec3 v;void main(){float h=v.y;vec3 k=h>0.?mix(mid,top,pow(min(1.,h*1.7),.6)):mix(mid,bot,min(1.,-h*3.));float s=max(0.,dot(v,sun));k+=vec3(1.,.55,.25)*pow(s,8.)*.8+vec3(1.,.8,.5)*pow(s,90.)*2.5+vec3(1.,.95,.8)*smoothstep(.9985,.9992,s)*14.;if(gamma>.5)k=pow(k,vec3(1./2.2));gl_FragColor=vec4(k,1.);}`});
scene.add(new T.Mesh(new T.SphereGeometry(800,48,24),skyMat));
scene.add(new T.HemisphereLight(col(0xa9c4ff),col(0x8a4a30),.75));
const sunL=new T.DirectionalLight(col(0xffc890),3.0);sunL.castShadow=true;sunL.shadow.mapSize.set(1024,1024);
{const s=sunL.shadow.camera;s.left=-26;s.right=26;s.top=26;s.bottom=-26;s.near=1;s.far=200}
sunL.shadow.bias=-.0004;sunL.shadow.normalBias=.05;scene.add(sunL,sunL.target);

function setupRender(){
  usePost=hasPost&&settings.q==='high';PR=settings.q==='high'?Math.min(devicePixelRatio||1,1.25):Math.min(devicePixelRatio||1,1)*.85;renderer.setPixelRatio(PR);
  if(usePost){renderer.toneMapping=T.NoToneMapping;renderer.outputEncoding=T.LinearEncoding;
    if(!composer){const opts={type:T.HalfFloatType,format:T.RGBAFormat};const rt=renderer.capabilities.isWebGL2&&T.WebGLMultisampleRenderTarget?new T.WebGLMultisampleRenderTarget(4,4,opts):new T.WebGLRenderTarget(4,4,opts);
      composer=new T.EffectComposer(renderer,rt);composer.addPass(new T.RenderPass(scene,camera));bloom=new T.UnrealBloomPass(new T.Vector2(256,256),.45,.55,.95);composer.addPass(bloom);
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
const areaAt=z=>z>-62?0:1;
function hAt(x,z){const d=Math.abs(x-cx(z));if(d<7)return -.7+n2(x,z)*.12;const t=Math.min(1,(d-7)/(RIM-7))*4;const step=Math.floor(t)+sstep(.55,1,t%1);
  if(d>=RIM)return DEPTH+n2(x,z)*.5+Math.max(0,(d-RIM-4))*.04;return step/4*DEPTH+n2(x*1.7,z*1.7)*.7*(1-t/4)+Math.sin(z*.6+x*.2)*.35+Math.sin(z*1.7-x*.9)*.18}
const AZ=AREAS.map(a=>a.Z),APX=AREAS.map(a=>cx(a.Z)+RIM+1.2);
const inField=(a,x,z)=>x>APX[a]+14&&x<APX[a]+35&&z>AZ[a]-15&&z<AZ[a]+15;
{const G=new T.PlaneGeometry(260,290,170,200);G.rotateX(-Math.PI/2);G.translate(20,0,-70);
 const p=G.attributes.position,C=new Float32Array(p.count*3),c=new T.Color(),c2=new T.Color(),c3=new T.Color();
 const PAL=AREAS.map(a=>({b:a.bands.map(col),rA:col(a.rimA),rB:col(a.rimB),s:col(a.sand),f:col(a.floor)}));const dirt=col(0x8a6a3a);
 const colorFor=(P,x,z,y,d,out)=>{
   if(d>=RIM-.5){const m=sstep(.2,.9,Math.sin(x*.08+z*.05)*.5+.5+(x>cx(z)?.35:-.2));out.copy(P.s).lerp(P.rA,m*.85).lerp(P.rB,Math.max(0,Math.sin(x*.3+z*.21))*.35*m);
     for(let a=0;a<AREAS.length;a++)if(inField(a,x,z))out.copy(dirt).lerp(P.rA,.25)}
   else if(y<.4)out.copy(P.f);
   else{const f=(y+n2(x*.4,z*.4)*.5)/2.6,b=Math.floor(f),fr=f-b;out.copy(P.b[((b%7)+7)%7]);c3.copy(P.b[(((b+1)%7)+7)%7]);out.lerp(c3,sstep(.75,1,fr))}
   if(d<RIM)out.multiplyScalar(.74+.26*Math.min(1,y/DEPTH));return out};
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),y=hAt(x,z);p.setY(i,y)}
 G.computeVertexNormals();const nm=G.attributes.normal;
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),y=p.getY(i),d=Math.abs(x-cx(z));const w=sstep(-72,-52,z);
   colorFor(PAL[1],x,z,y,d,c2);colorFor(PAL[0],x,z,y,d,c);c.lerp(c2,1-w);
   if(d<RIM){const ny=nm.getY(i);c.multiplyScalar(.82+.24*ny)}
   C[i*3]=c.r;C[i*3+1]=c.g;C[i*3+2]=c.b}
 G.setAttribute('color',new T.BufferAttribute(C,3));
 const terr=new T.Mesh(G,STD(0xffffff,{vertexColors:true,roughness:.92}));terr.receiveShadow=true;terr.castShadow=true;scene.add(terr)}
const riverMat=STD(0x2f8fd0,{roughness:.06,metalness:.25,emissive:col(0x0a3050),emissiveIntensity:.4});
{const g=new T.PlaneGeometry(13,290,1,140);const rp=g.attributes.position;for(let i=0;i<rp.count;i++){const z=-rp.getY(i)-70;rp.setX(i,rp.getX(i)+cx(z))}
 const rv=new T.Mesh(g,riverMat);rv.rotation.x=-Math.PI/2;rv.position.set(0,-.25,-70);scene.add(rv)}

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
const levelAt=z=>LEVEL[areaAt(z)];
const FILLS=AREAS.map((A,a)=>{const len=A.zN-A.zS,FG=new T.PlaneGeometry(90,len,72,Math.round(len*.7));FG.rotateX(-Math.PI/2);const fp=FG.attributes.position,fc=new Float32Array(fp.count*3),c=new T.Color(),ca=col(0xfff1d2),cb=col(0xffe39a),cw=col(0xffffff);const zc=(A.zN+A.zS)/2;
  for(let i=0;i<fp.count;i++){const x=fp.getX(i),z=fp.getZ(i)+zc,X=x+cx(z);fp.setX(i,X);fp.setZ(i,z);const bump=Math.pow(Math.abs(Math.sin(X*.62+z*.41)),.6)*.9+Math.pow(Math.abs(Math.sin(X*1.1-z*.77)),.6)*.6+Math.abs(Math.sin(X*2.3+z*2.1))*.3;
    fp.setY(i,bump-Math.pow(Math.max(0,Math.abs(x)-28),1.3)*.9);const k=Math.sin(X*1.7+z*1.3)*.5+.5;c.copy(ca).lerp(cw,k*.6).lerp(cb,Math.max(0,Math.sin(X*.37-z*.53))*.45);fc[i*3]=c.r;fc[i*3+1]=c.g;fc[i*3+2]=c.b}
  FG.setAttribute('color',new T.BufferAttribute(fc,3));FG.computeVertexNormals();const m=new T.Mesh(FG,STD(0xffffff,{vertexColors:true,roughness:.6,emissive:col(0x2a1606),emissiveIntensity:.3}));m.receiveShadow=true;m.position.y=-3;scene.add(m);return m});
// resting popcorn (for the area you're in)
const RN1=1700,RN2=1500;const rest1=new T.InstancedMesh(PG,popMat,RN1),rest2=new T.InstancedMesh(PGlo,popMat,RN2);[rest1,rest2].forEach(m=>{m.receiveShadow=true;m.frustumCulled=false;scene.add(m)});
const restSeed=Array.from({length:RN1+RN2},()=>[Math.random(),Math.random()*2-1,Math.random(),Math.random(),Math.random(),Math.random()]);
let restLevel=-99,restArea=-1;
function relayout(a){const lv=Math.min(LEVEL[a],30.5);const dm=new T.Object3D();const A=AREAS[a],Z=AZ[a];
  const put=(im,n,off,near)=>{for(let i=0;i<n;i++){const r=restSeed[i+off];const z=near?Z-22+r[0]*55:A.zS+3+r[0]*(A.zN-A.zS-6);let x=cx(z)+r[1]*RIM,ok=false;for(let k=0;k<7;k++){if(hAt(x,z)<lv+.2){ok=true;break}x=cx(z)+(x-cx(z))*.72}
    dm.position.set(x,lv+1+r[2]*.8,z);dm.rotation.set(r[3]*6,r[4]*6,r[5]*6);dm.scale.setScalar(ok&&lv>-.5?(near?2:2.5)+r[2]*1.2:.0001);dm.updateMatrix();im.setMatrixAt(i,dm.matrix)}im.instanceMatrix.needsUpdate=true};
  put(rest1,RN1,0,true);put(rest2,RN2,RN1,false);restLevel=lv;restArea=a}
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
    for(let tries=0;made<per&&tries<per*5;tries++){const x=px-1+rnd()*46,z=Z-32+rnd()*66;if(Math.abs(x-cx(z))<RIM+.6)continue;const m=Math.sin(x*.08+z*.05)*.5+.5+.35;if(rnd()>sstep(.2,.9,m)*(a?.75:1))continue;
      if(Math.hypot(x-(px+9),z-(Z-7))<4.5)continue;if(inField(a,x,z)&&rnd()<.8)continue;
      d.position.set(x,hAt(x,z)-.03,z);d.rotation.set(0,rnd()*6.28,0);const s=.6+rnd()*.8;d.scale.set(s,s*(.7+rnd()*.5),s);d.updateMatrix();im.setMatrixAt(k,d.matrix);im.setColorAt(k,a?tB:tA);k++;made++}});
  im.count=k;scene.add(im);grass=im}
{seed=5;const n=700,im=new T.InstancedMesh(new T.SphereGeometry(.09,8,6),STD(0xffffff,{roughness:.5}),n),d=new T.Object3D(),cs=[0xff6fa0,0xffffff,0xffd23a,0xb98aff,0xff8a4a];let k=0;
 AREAS.forEach((A,a)=>{const px=APX[a],Z=AZ[a];for(let t=0;t<3000&&k<(a+1)*350;t++){const x=px+rnd()*44,z=Z-30+rnd()*62;if(Math.abs(x-cx(z))<RIM+1||inField(a,x,z))continue;d.position.set(x,hAt(x,z)+.4+rnd()*.25,z);d.scale.set(1,.6,1);d.updateMatrix();im.setMatrixAt(k,d.matrix);im.setColorAt(k,col(cs[k%5]));k++}});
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
   for(let i=0;i<n;i++){const x=px+15+(i%COLS)*1.3+(rnd()-.5)*.35,z=Z-14+Math.floor(i/COLS)*1.2+(rnd()-.5)*.35,y=hAt(x,z),ry=rnd()*6.28,sc=.85+rnd()*.3;
     dmy.position.set(x,y,z);dmy.rotation.set(0,ry,0);dmy.scale.setScalar(sc);dmy.updateMatrix();pm.setMatrixAt(i,dmy.matrix);cm.setMatrixAt(i,dmy.matrix);
     CORN.push({a,k:i,x,y,z,ry,sc,ready:1,grow:1,cx:x+Math.cos(ry)*.18*sc,cy:y+1.85*sc,cz:z-Math.sin(ry)*.18*sc})}
   [pm,cm].forEach(m=>{m.castShadow=true;m.receiveShadow=true;scene.add(m)});COBS.push(cm)})}
function setCob(c){dmy.position.set(c.x,c.y,c.z);dmy.rotation.set(0,c.ry,0);dmy.scale.setScalar(c.sc*Math.max(.001,c.grow));dmy.updateMatrix();COBS[c.a].setMatrixAt(c.k,dmy.matrix);COBS[c.a].instanceMatrix.needsUpdate=true}
// POP SHOP stands
const STANDS=AREAS.map((A,a)=>{const pos=new T.Vector3(APX[a]+9,0,AZ[a]-7);pos.y=hAt(pos.x,pos.z);
  const st=new T.Group();st.position.copy(pos);st.rotation.y=-Math.PI/2+.4;scene.add(st);
  const add=(g,m,x,y,z)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;st.add(o);return o};
  const main=a?0x3f8a5a:0xe2362a,red=STD(main,{roughness:.45}),cream=STD(0xfff3dc,{roughness:.5});
  add(new T.BoxGeometry(5,2.2,2.4),red,0,1.1,0);add(new T.BoxGeometry(5.3,.22,2.8),cream,0,2.3,.05);
  [[-2.4,1.25],[2.4,1.25],[-2.4,-1.1],[2.4,-1.1]].forEach(([x,z])=>add(new T.CylinderGeometry(.08,.08,2.1,10),cream,x,3.35,z));
  for(let i=0;i<8;i++){const aw=add(new T.CylinderGeometry(.34,.34,2.9,10,1,false,0,Math.PI),i%2?cream:red,-2.45+i*.7,4.35,.2);aw.rotation.z=Math.PI/2;aw.rotation.y=Math.PI/2;aw.scale.set(1,1,.55)}
  const tex=a?signTex('DINO POPS','#ffd23a','#2f6a3a','#3f8a5a'):signTex('POP SHOP','#ffd23a','#b8241a','#e2362a');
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
AREAS.forEach((A,a)=>{const px=APX[a],Z=AZ[a];[[px+4,Z+9,1.2],[px+1,Z-10,.8],[px+13,Z+20,1.6],[cx(Z-10)-RIM-3,Z-10,2],[cx(Z-30)-RIM-6,Z-30,1.4],[px+40,Z-20,1.3],[px+30,Z+24,1.1]].forEach(([x,z,s])=>{const r=new T.Mesh(ROCKG,a?rockM2:rockM);r.position.set(x,hAt(x,z)+.2*s,z);r.scale.setScalar(s);r.rotation.y=x;r.castShadow=r.receiveShadow=true;scene.add(r)})});
const cactM=STD(0x3f9a4a,{roughness:.6});
function cactus(x,y,z,s,i){const g=new T.Group();g.position.set(x,y,z);g.scale.setScalar(s);g.rotation.y=i*1.3;scene.add(g);const a=(geo,X,Y,Z,rz=0)=>{const m=new T.Mesh(geo,cactM);m.position.set(X,Y,Z);m.rotation.z=rz;m.castShadow=true;g.add(m)};
  a(new T.CylinderGeometry(.45,.5,3.4,16),0,1.7,0);a(new T.SphereGeometry(.45,16,12),0,3.4,0);const arm=k=>{a(new T.CylinderGeometry(.27,.27,.9,12),.7*k,1.9,0,Math.PI/2);a(new T.CylinderGeometry(.27,.27,1.1,12),1.15*k,2.45,0);a(new T.SphereGeometry(.27,12,10),1.15*k,3,0)};arm(1);if(i%2)arm(-1);
  const f=new T.Mesh(new T.SphereGeometry(.16,10,8),STD(0xff6fa0));f.position.set(0,3.85,0);g.add(f);return g}
{const px=APX[0],Z=AZ[0];[[px+6,Z+12],[px+3,Z-22],[cx(-8)-RIM-6,-8],[cx(30)-RIM-4,30],[px+44,Z+10]].forEach(([x,z],i)=>cactus(x,hAt(x,z),z,1,i))}
{const px=APX[1],Z=AZ[1];[[px+7,Z+13],[px+42,Z-12],[cx(Z+20)-RIM-5,Z+20]].forEach(([x,z],i)=>cactus(x,hAt(x,z),z,.8,i))}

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
// ================= DAM + RIM ROCKSLIDE =================
{const n=80,im=new T.InstancedMesh(ROCKG,STD(0xffffff,{roughness:.95}),n),d=new T.Object3D();seed=99;
 for(let i=0;i<n;i++){const y=(i%8)*4.2-1+rnd(),w=7+(y/30)*(RIM-7)+1,x=cx(-62)+(rnd()*2-1)*w;d.position.set(x,y,-62+(rnd()-.5)*5);const s=3+rnd()*2.5;d.scale.set(s,s*.9,s);d.rotation.set(rnd()*6,rnd()*6,0);d.updateMatrix();im.setMatrixAt(i,d.matrix);im.setColorAt(i,col([0xa45a3a,0x8a7570,0xb87a52,0x7a6a6a][i%4]))}
 im.castShadow=im.receiveShadow=true;scene.add(im)}
const slide={rocks:[],on:true,t:-1};
function resetSlide(){slide.t=-1;slide.on=true;slide.rocks.forEach(r=>{r.position.copy(r.userData.p0);r.rotation.copy(r.userData.r0);r.scale.setScalar(r.userData.s0);r.visible=true});slide.sign.forEach(o=>o.visible=true)}
{seed=123;for(let i=0;i<34;i++){const x=cx(-62)+RIM+.5+rnd()*50,z=-62+(rnd()-.5)*6;const s=1.4+rnd()*2.4;const r=new T.Mesh(ROCKG,i%2?rockM:rockM2);r.position.set(x,hAt(x,z)+s*.4+rnd()*s,z);r.scale.setScalar(s);r.rotation.set(rnd()*6,rnd()*6,0);r.castShadow=r.receiveShadow=true;r.userData.v=new T.Vector3();r.userData.p0=r.position.clone();r.userData.r0=r.rotation.clone();r.userData.s0=s;scene.add(r);slide.rocks.push(r)}
 const cv=document.createElement('canvas');cv.width=512;cv.height=256;const g=cv.getContext('2d');const tex=new T.CanvasTexture(cv);tex.encoding=T.sRGBEncoding;
 const dr=()=>{g.fillStyle='#f3e2b8';g.fillRect(0,0,512,256);g.strokeStyle='#5a3a1a';g.lineWidth=14;g.strokeRect(7,7,498,242);g.fillStyle='#b8241a';g.font='64px "Lilita One",Impact,sans-serif';g.textAlign='center';g.fillText('ROCKSLIDE',256,100);g.fillStyle='#5a3a1a';g.font='38px "Lilita One",Impact,sans-serif';g.fillText('Fill the canyon to clear',256,165);g.fillText('Dinosaur Badlands ahead',256,212);tex.needsUpdate=true};dr();document.fonts&&document.fonts.ready.then(dr);
 const x=APX[0]+8,z=-55;const post=new T.Mesh(new T.CylinderGeometry(.1,.1,2.6,8),STD(0x5a3a1a));post.position.set(x,hAt(x,z)+1.3,z);scene.add(post);
 const sg=new T.Mesh(new T.PlaneGeometry(2.6,1.3),new T.MeshStandardMaterial({map:tex,side:T.DoubleSide}));sg.position.set(x,hAt(x,z)+2.6,z);sg.castShadow=true;scene.add(sg);slide.sign=[post,sg]}
// clouds & motes
{const cm=STD(0xffffff,{roughness:1,emissive:col(0xff9a70),emissiveIntensity:.35});seed=3;
 for(let i=0;i<12;i++){const g=new T.Group(),n=4+Math.floor(rnd()*4);for(let k=0;k<n;k++){const s=new T.Mesh(new T.SphereGeometry(3+rnd()*3,20,14),cm);s.position.set(k*4.2-n*2.1,rnd()*2,rnd()*3);s.scale.y=.6;g.add(s)}const a=-.6+i*.55+rnd()*.3,d=190+rnd()*100;g.position.set(Math.cos(a)*-d+30,40+rnd()*35,Math.sin(a)*d-60);g.lookAt(30,40,-60);scene.add(g)}}
const MN=260,mp=new Float32Array(MN*3);for(let i=0;i<MN;i++){mp[i*3]=(Math.random()-.5)*50;mp[i*3+1]=Math.random()*22;mp[i*3+2]=(Math.random()-.5)*50}
const mGeo=new T.BufferGeometry();mGeo.setAttribute('position',new T.BufferAttribute(mp,3));const motes=new T.Points(mGeo,new T.PointsMaterial({size:.18,map:glowTex,color:new T.Color(2,1.6,1),transparent:true,depthWrite:false,blending:T.AdditiveBlending}));motes.frustumCulled=false;scene.add(motes);
