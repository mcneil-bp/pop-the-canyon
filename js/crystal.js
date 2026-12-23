// ================= CRYSTAL CAVERNS (stage 6): the first stage of the spiral =================
// A violet twilight canyon full of glowing crystal spires, glowing mushrooms, stalagmites and rock arches, with a teal glowing river.
// Signature helpers: geode spawners (jump on a rolling geode to crack it open for a bonus)
// and prism towers (step into the light ring to overcharge one for 15 s of triple pay).
const KA=AREAS.findIndex(A=>A.crystal);
let KMOTES=null,KRIVER=null;
const KQ=KA>=0?{bridge:SB[KA]+104,task:[-30,15,10],puzzle:[24,15,8]}:null;
const crysCols=[0xb07aff,0x5ae8ff,0xff7ad8,0x7affc8,0x8a9aff];
const glowMat=(c,k)=>new T.MeshStandardMaterial({color:c,roughness:.15,metalness:.1,emissive:col(c),emissiveIntensity:k===undefined?.8:k,flatShading:true});
function crystalMood(r){if(KMOTES){KMOTES.visible=r>.03;KMOTES.material.opacity=r*.9}}
// a hexagonal crystal (prism with a pointed tip), base at the origin
function crysGeo(h,w){const g=new T.CylinderGeometry(w,w*1.05,h,6);g.translate(0,h/2,0);const tip=new T.ConeGeometry(w,w*1.6,6);tip.translate(0,h+w*.8,0);return merge([tint(g,0xffffff),tint(tip,0xffffff)])}

// ---------- helper models ----------
// Rock golem: a chunky little rock creature with crystals growing out of its back
MK.golem=()=>{const g=new T.Group(),rock=STD(0x5a566e,{roughness:.9,flatShading:true}),rock2=STD(0x46425a,{roughness:.9,flatShading:true});const b=new T.Group();g.add(b);const m=part(b);
  m(new T.DodecahedronGeometry(.75,0),rock,0,1.15,0).scale.set(1.1,1,.9);m(new T.DodecahedronGeometry(.45,0),rock2,0,2.05,-.12);
  [-1,1].forEach(s=>{m(new T.DodecahedronGeometry(.32,0),rock2,s*.85,1.2,-.05);m(new T.DodecahedronGeometry(.25,0),rock,s*.9,.65,-.1);m(new T.DodecahedronGeometry(.3,0),rock2,s*.35,.3,0)});
  [-1,1].forEach(s=>m(new T.SphereGeometry(.08,8,6),glowMat(0x5ae8ff,2),s*.16,2.1,-.5));
  const c=crysCols[Math.floor(Math.random()*5)];for(let i=0;i<4;i++){const q=new T.Mesh(crysGeo(.7+i%2*.4,.13),glowMat(c,.9));q.position.set((i-1.5)*.28,1.5,.45);q.rotation.set(-.5,0,(i-1.5)*.3);b.add(q)}
  b.scale.setScalar(1.35);g.userData.body=b;return g};
// Glow bat: dark body, glowing veined wings that flap
MK.bat=()=>{const g=new T.Group(),m=part(g),fur=STD(0x2a2438,{roughness:.8}),c=[0x5ae8ff,0xb07aff,0xff7ad8][Math.floor(Math.random()*3)];
  m(new T.SphereGeometry(.4,12,10),fur,0,0,0).scale.set(1,.9,1.3);m(new T.SphereGeometry(.28,12,10),fur,0,.15,-.45);[-1,1].forEach(s=>{m(new T.ConeGeometry(.1,.3,6),fur,s*.14,.42,-.45);m(new T.SphereGeometry(.05,8,6),glowMat(c,2.5),s*.1,.2,-.68)});
  const wm=new T.MeshStandardMaterial({color:0x3a2a5a,emissive:col(c),emissiveIntensity:.7,roughness:.6,side:T.DoubleSide,transparent:true,opacity:.92});
  const wings=[-1,1].map(s=>{const w=new T.Group();w.position.set(s*.3,.05,0);g.add(w);const sh=new T.Shape();sh.moveTo(0,0);sh.lineTo(s*1.6,.4);sh.lineTo(s*1.3,-.3);sh.lineTo(s*.8,-.1);sh.lineTo(s*.5,-.45);sh.lineTo(0,-.2);
    const wg=new T.Mesh(new T.ShapeGeometry(sh),wm);wg.rotation.x=-Math.PI/2;w.add(wg);return w});g.userData.wings=wings;g.scale.setScalar(1.3);const o=new T.Group();o.add(g);o.userData.wings=wings;return o};
// Geode spawner: a rocky cave mouth crusted with crystals; it rolls out geodes (the geode itself is a separate mesh)
MK.geode=()=>{const g=new T.Group(),m=part(g),rock=STD(0x4a465e,{roughness:.95,flatShading:true});
  m(new T.DodecahedronGeometry(2.6,1),rock,0,.8,0).scale.set(1.3,.9,1.1);m(new T.CircleGeometry(1.3,16),STD(0x0a0814),0,1.1,-2.75,0,Math.PI);
  for(let i=0;i<11;i++){const c=crysCols[i%5],an=i/11*Math.PI*2,el=.35+(i%3)*.25,q=new T.Mesh(crysGeo(1.4+(i%3)*.7,.28+(i%2)*.1),glowMat(c,.9));
    const nx=Math.cos(an)*Math.cos(el),ny=Math.sin(el),nz=Math.sin(an)*Math.cos(el);q.position.set(nx*2.6*1.3,.8+ny*2.2,nz*2.6*1.1);q.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(nx,ny,nz).normalize());if(nz<-.5&&Math.abs(nx)<.4)continue;g.add(q)}
  m(new T.SphereGeometry(.3,8,6),glowMat(0xffd27a,2),0,1.1,-2.4);
  return g};
function geodeBall(){const g=new T.Group(),sh=new T.Mesh(new T.DodecahedronGeometry(1,1),STD(0x6a6278,{roughness:.95,flatShading:true}));g.add(sh);
  for(let i=0;i<6;i++){const q=new T.Mesh(new T.OctahedronGeometry(.25,0),glowMat(crysCols[i%5],1.2));q.position.setFromSphericalCoords(.92,Math.acos(1-2*(i+.5)/6),i*2.4);g.add(q)}
  const inside=new T.Group();inside.visible=false;g.add(inside);for(let i=0;i<14;i++){const q=new T.Mesh(crysGeo(.4+Math.random()*.4,.08),glowMat(crysCols[i%5],1.6));q.position.set((Math.random()-.5)*1.2,0,(Math.random()-.5)*1.2);inside.add(q)}
  g.userData.shell=sh;g.userData.inside=inside;g.visible=false;scene.add(g);return g}
// Glowworm: a long chain of glowing segments that arcs out of the ground and dives back in
MK.gworm=()=>{const g=new T.Group(),segs=[],c=[0x7affc8,0x5ae8ff,0xc0ff7a][Math.floor(Math.random()*3)];
  for(let i=0;i<12;i++){const r=.55-i*.025,s=new T.Mesh(new T.SphereGeometry(r,12,10),new T.MeshStandardMaterial({color:c,roughness:.3,emissive:col(c),emissiveIntensity:i%2?.5:1.1}));s.castShadow=true;scene.add(s);segs.push(s)}
  const nub=new T.Mesh(new T.SphereGeometry(.3,8,6),STD(0x2a2238));nub.position.y=-.1;g.add(nub);
  const head=segs[0];[-1,1].forEach(sd=>{const e=new T.Mesh(new T.SphereGeometry(.1,8,6),STD(0x101018));e.position.set(sd*.22,.18,-.42);head.add(e);const a=new T.Mesh(new T.CylinderGeometry(.03,.03,.5,5),STD(0x2a4a3a));a.position.set(sd*.2,.55,-.1);a.rotation.z=-sd*.4;head.add(a);
    const tip=new T.Mesh(new T.SphereGeometry(.09,8,6),glowMat(0xffffff,2.4));tip.position.set(sd*.3,.8,-.1);head.add(tip)});
  const hole=new T.Mesh(new T.RingGeometry(.7,1.2,18),new T.MeshStandardMaterial({color:0x2a2238,roughness:1,side:T.DoubleSide}));hole.rotation.x=-Math.PI/2;g.userData.holes=[hole,hole.clone()];g.userData.holes.forEach(h=>scene.add(h));
  g.userData.segs=segs;return g};
// Prism tower: a tall crystal on a stone base, with a glowing light ring on the land side (+z)
MK.prism=()=>{const g=new T.Group(),m=part(g),st=STD(0x4a465e,{roughness:.9,flatShading:true});
  m(new T.CylinderGeometry(1.6,2,1.2,6),st,0,.6,0);m(new T.CylinderGeometry(1.2,1.5,.6,6),st,0,1.5,0);
  const pr=new T.Mesh(crysGeo(6.5,.85),new T.MeshStandardMaterial({color:0xe8f4ff,roughness:.05,metalness:.2,transparent:true,opacity:.82,emissive:col(0x8a9aff),emissiveIntensity:.6,flatShading:true}));pr.position.y=1.8;g.add(pr);
  for(let i=0;i<4;i++){const q=new T.Mesh(crysGeo(2+i*.4,.3),glowMat(crysCols[i],.9));const an=i/4*6.28;q.position.set(Math.cos(an)*1.1,1.6,Math.sin(an)*1.1);q.rotation.set(Math.sin(an)*.35,0,-Math.cos(an)*.35);g.add(q)}
  const ring=new T.Mesh(new T.RingGeometry(1,1.45,32),new T.MeshBasicMaterial({color:new T.Color(1.6,1.4,2.6),transparent:true,opacity:.8,side:T.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.set(0,.08,4);g.add(ring);
  const beams=[0xff5a5a,0xffd05a,0x5aff8a,0x5ab4ff,0xc05aff].map(c=>{const b=new T.Mesh(new T.CylinderGeometry(.09,.09,1,6),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(2.2),transparent:true,opacity:.75,blending:T.AdditiveBlending,depthWrite:false}));b.visible=false;scene.add(b);return b});
  g.userData.pr=pr;g.userData.lring=ring;g.userData.beams=beams;return g};

// ---------- tools 40-47 ----------
TOOLFX.push({c:[1.8,1.2,3.6],w:.4,o:.32},{c:[1.2,3.6,2.4],w:.55,o:.35},{c:[2.8,1,3.6],w:.7,o:.4},{c:[2,2.6,3.6],w:.85,o:.4},{c:[3.6,2.6,1],w:1,o:.42},{c:[2.4,1.4,3.6],w:1.2,o:.45},{c:[3,3,3.6],w:1.6,o:.5},{c:[1,3.6,2.6],w:9,o:.55,sky:1});
const extraTool0=typeof extraTool==='function'?extraTool:null;
extraTool=function(k,m,handle,tip,H){if(k<40){if(extraTool0)extraTool0(k,m,handle,tip,H);return}switch(k){
  case 40:{handle(0x4a465e,.5);const q=m(crysGeo(.5,.09),glowMat(0xb07aff,1.4),0,.25,-.15,-H);tip.position.set(0,.25,-.8);break}
  case 41:{m(new T.CylinderGeometry(.07,.07,.9,8),glowMat(0x7affc8,1.6),0,.35,-.1,-.4);m(new T.CylinderGeometry(.09,.09,.12,8),STD(0x2a2a30),0,-.05,0,-.4);tip.position.set(0,.75,-.32);break}
  case 42:{handle(0x2a2438,.45);m(new T.BoxGeometry(.36,.34,.7),STD(0x3a2a5a,{roughness:.4,metalness:.3}),0,.42,-.2);const c=m(crysGeo(.5,.12),glowMat(0xb07aff,1.4),0,.42,-.55,-H);m(new T.TorusGeometry(.2,.03,6,14),STD(0xd0c0ff,{metalness:.6,roughness:.2}),0,.42,-.6);tip.position.set(0,.42,-1.2);break}
  case 43:{handle(0x6a6a7a,.4);for(let i=0;i<4;i++)m(new T.CylinderGeometry(.04,.04,.5+i*.12,8),STD(0xd8e4ff,{metalness:.8,roughness:.15}),(i-1.5)*.1,.5+i*.06,-.15);m(new T.SphereGeometry(.09,10,8),glowMat(0x5ae8ff,2),0,.95,-.15);tip.position.set(0,.95,-.2);break}
  case 44:{handle(0x4a3a2a,.35);m(new T.CylinderGeometry(.18,.22,.08,12),STD(0x3a3a40,{metalness:.5}),0,.25,-.1);m(new T.CylinderGeometry(.16,.16,.36,12,1,true),glassM,0,.47,-.1);m(new T.SphereGeometry(.1,10,8),glowMat(0xffd27a,3),0,.47,-.1);m(new T.CylinderGeometry(.2,.18,.08,12),STD(0x3a3a40,{metalness:.5}),0,.69,-.1);m(new T.TorusGeometry(.1,.02,6,12),STD(0x3a3a40),0,.8,-.1);tip.position.set(0,.47,-.3);break}
  case 45:{handle(0x2a2438,.45);m(new T.DodecahedronGeometry(.3,0),STD(0x6a6278,{roughness:.9,flatShading:true}),0,.5,-.3);m(new T.CylinderGeometry(.12,.16,.5,10),STD(0x4a465e,{roughness:.5}),0,.5,-.65,H);for(let i=0;i<4;i++)m(new T.OctahedronGeometry(.08,0),glowMat(crysCols[i],1.6),Math.cos(i*1.6)*.25,.5+Math.sin(i*1.6)*.25,-.3);tip.position.set(0,.5,-.92);break}
  case 46:{m(new T.CylinderGeometry(.05,.06,.8,8),STD(0xd8e4ff,{metalness:.7,roughness:.2}),0,.3,0);const p=new T.Mesh(new T.CylinderGeometry(.22,.22,.45,3),new T.MeshStandardMaterial({color:0xffffff,roughness:.02,transparent:true,opacity:.8,emissive:col(0xc8d8ff),emissiveIntensity:.8}));p.position.set(0,.88,0);p.rotation.z=H;g_add(m,p);tip.position.set(0,.88,-.05);break}
  case 47:{m(new T.CylinderGeometry(.07,.09,.55,10),STD(0x4a465e),0,.2,0);for(let i=0;i<5;i++){const q=m(crysGeo(.35+i*.06,.06),glowMat(crysCols[i],1.6),Math.cos(i*1.25)*.14,.5,Math.sin(i*1.25)*.14);q.rotation.set(Math.sin(i*1.25)*.4,0,-Math.cos(i*1.25)*.4)}tip.position.set(0,.95,0);break}
}};
function g_add(m,p){m(p.geometry,p.material,p.position.x,p.position.y,p.position.z,p.rotation.x,p.rotation.y,p.rotation.z)}

// ---------- the ride, crystal style ----------
RIDE_PAL[5]={0xe2362a:0x7a4ad8,0xffd23a:0x5ae8ff,0x2f9a45:0x3a3458,0x247a36:0x2a2648,0x2a7ad8:0xc07aff,0xffffff:0xd8e4ff,flame:[1,1.8,3.4],pad:[1.6,1,3]};
function crystalRide(type,g,m){const c=(cl,i)=>{const q=new T.Mesh(crysGeo(.5+i*.08,.08),glowMat(cl,1.3));return q};
  const add=(q,x,y,z,rx,rz)=>{q.position.set(x,y,z);q.rotation.set(rx||0,0,rz||0);g.add(q)};
  if(type==='kart'){[-1,1].forEach(s=>add(c(0x5ae8ff,1),s*.4,1.15,1.15,.2,-s*.3));add(c(0xb07aff,2),0,.7,-1.5,-1)}
  if(type==='hover'){[[-.82,-.95],[.82,-.95],[-.84,.9],[.84,.9]].forEach(([x,z],i)=>add(c(crysCols[i],i%2),x,.5,z,Math.PI));add(c(0xb07aff,3),0,2.6,.2)}
  if(type==='rocket'){for(let i=0;i<3;i++){const an=-Math.PI/2+i*2.1;add(c(crysCols[i],1),Math.cos(an)*.6,.85+Math.sin(an)*.6,1.1,1.2,0)}}}

// where the ground helpers live on the mesa side (s, d): spread out and clear of the stand and field
const KSPOT=KA>=0?{geode:[[SB[KA]+18,RIM+19],[SB[KA]+44,RIM+24],[SB[KA]+112,RIM+20],[SB[KA]+136,RIM+22]],prism:[[SB[KA]+30,RIM+6],[SB[KA]+102,RIM+6],[SB[KA]+128,RIM+6]],worm:[[SB[KA]+56,RIM+8],[SB[KA]+120,RIM+10],[SB[KA]+96,RIM+28]]}:null;
const KKEEP=KSPOT?[...KSPOT.geode.map(([s,d])=>[s,d,6]),...KSPOT.prism.map(([s,d])=>[s,d,5]),...KSPOT.worm.map(([s,d])=>[s,d,7])]:[];
// ---------- the world ----------
if(KA>=0){const a=KA,s0=SB[a],s1=Math.min(SB[a+1],CEND),sm=S_MID[a],o={};seed=1301;
  const STAND=STANDS[a].pos,okMesa=(x,z,r)=>!inField(a,x,z)&&Math.hypot(x-STAND.x,z-STAND.z)>8+r&&areaAt(x,z)===a&&Math.hypot(x-FX(a,2.5,0),z-FZ(a,2.5,0))>5+r;
  const farKeep=(s,dd,r)=>{if(Math.abs(s-KQ.bridge)<7+r&&dd<14+r)return false;for(const k of [KQ.task,KQ.puzzle])if(Math.hypot(s-(KQ.bridge+k[0]),dd-k[1])<k[2]+r+2)return false;return true};
  const spot=(r,d0,d1,side,tries)=>{for(let t=0;t<(tries||60);t++){const s=s0+8+rnd()*(s1-s0-12),dd=d0+rnd()*(d1-d0),sd=side||(rnd()<.5?1:-1);P2W(s,sd*(RIM+dd),o);
      if(sd>0?(s<s0+14&&dd<52)||!okMesa(o.x,o.z,r)||KKEEP.some(k=>Math.hypot(s-k[0],dd+RIM-k[1])<k[2]+r):!farKeep(s,dd,r))continue;return{x:o.x,z:o.z,y:hAt(o.x,o.z),s,dd,sd,nx:o.nx,nz:o.nz}}return null};
  const dum=new T.Object3D();
  const inst=(geo,mat,list,f,cols)=>{if(cols&&mat.emissive&&mat.emissiveIntensity>0){const L=list.map(p=>({p,m:new T.Matrix4()}));list.forEach((p,i)=>{f(p,i);dum.updateMatrix();L[i].m.copy(dum.matrix)});
      cols.forEach((cc,ci)=>{const sub=L.filter((_,i)=>i%cols.length===ci);if(!sub.length)return;const m2=mat.clone();m2.color=col(cc);m2.emissive=col(cc);const im=new T.InstancedMesh(geo,m2,sub.length);sub.forEach((e,i)=>im.setMatrixAt(i,e.m));im.castShadow=true;scene.add(im)});return}
    {const im=new T.InstancedMesh(geo,mat,Math.max(1,list.length));list.forEach((p,i)=>{f(p,i);dum.updateMatrix();im.setMatrixAt(i,dum.matrix);if(cols)im.setColorAt(i,col(cols[i%cols.length]))});im.count=list.length;im.castShadow=true;im.receiveShadow=true;scene.add(im);return im}};
  const many=(n,r,d0,d1,side)=>{const L=[];for(let i=0;i<n;i++){const p=spot(r,d0,d1,side);if(p)L.push(p)}return L};
  // a glowing teal river on the canyon floor
  {const pos=[],idx=[],n=Math.ceil((s1+2-s0)/2);for(let i=0;i<=n;i++){const s=s0-2+i*2;[-6.9,6.9].forEach(d=>{P2W(s,d,o);pos.push(o.x,-.18,o.z)})}for(let i=0;i<n;i++){const q=i*2;idx.push(q,q+2,q+1,q+1,q+2,q+3)}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();KRIVER=new T.Mesh(g,STD(0x1a8aa8,{roughness:.08,metalness:.2,emissive:col(0x0a6a8a),emissiveIntensity:.9}));scene.add(KRIVER)}
  // crystal spire clusters (big ones further back, small ones everywhere), each cluster several hex crystals
  const cluster=(n,big)=>{const parts=[];for(let i=0;i<n;i++){const h=big?4+rnd()*7:1+rnd()*2.2,w=big?.6+rnd()*.5:.2+rnd()*.18,g=crysGeo(h,w),an=rnd()*6.28,r=i?(big?1:.3)+rnd()*(big?1.6:.5):0;
    dum.position.set(Math.cos(an)*r,-.2,Math.sin(an)*r);dum.rotation.set(Math.sin(an)*(i?.35:0),0,-Math.cos(an)*(i?.35:0));dum.scale.set(1,1,1);dum.updateMatrix();g.applyMatrix4(dum.matrix);parts.push(g)}return merge(parts)};
  const bigG=cluster(6,true),smallG=cluster(5,false);
  inst(bigG,glowMat(0xffffff,.45),many(26,3,6,48),p=>{const k=.8+rnd()*.6;dum.position.set(p.x,p.y,p.z);dum.rotation.set(0,rnd()*6,0);dum.scale.set(k,k,k)},crysCols);
  inst(smallG,glowMat(0xffffff,.55),many(110,1,2,44),p=>{const k=.7+rnd()*.7;dum.position.set(p.x,p.y,p.z);dum.rotation.set(0,rnd()*6,0);dum.scale.set(k,k,k)},crysCols);
  // crystals growing on the canyon walls
  {const L=[];for(let i=0;i<90;i++){const s=s0+4+rnd()*(s1-s0-8),sd=rnd()<.5?1:-1,dd=9+rnd()*17;P2W(s,sd*dd,o);L.push({x:o.x,z:o.z,y:hAt(o.x,o.z),nx:o.nx*sd,nz:o.nz*sd})}
   inst(smallG,glowMat(0xffffff,.65),L,p=>{const k=.6+rnd()*.9;dum.position.set(p.x,p.y,p.z);dum.rotation.set(-p.nz*.6,rnd()*6,p.nx*.6);dum.scale.set(k,k,k)},crysCols)}
  // glowing mushrooms
  {const stem=new T.CylinderGeometry(.12,.18,1.2,8);stem.translate(0,.6,0);const cap=new T.SphereGeometry(.7,14,10,0,Math.PI*2,0,Math.PI/2);cap.scale(1,.55,1);cap.translate(0,1.15,0);const L=many(80,1,2,46);
   inst(stem,STD(0xd8d0e8,{roughness:.6}),L,p=>{const k=.6+rnd()*1.2;p.k=k;dum.position.set(p.x,p.y-.05,p.z);dum.rotation.set(0,0,(rnd()-.5)*.2);dum.scale.set(k,k,k)});
   inst(cap,new T.MeshStandardMaterial({color:0xffffff,roughness:.4,emissive:col(0xffffff),emissiveIntensity:.6}),L,p=>{dum.position.set(p.x,p.y-.05,p.z);dum.scale.set(p.k,p.k,p.k)},[0x5ae8ff,0x7affc8,0xb07aff,0xff7ad8])}
  // stalagmites and boulders
  inst(new T.ConeGeometry(1,1,7),STD(0x4a465e,{roughness:.9,flatShading:true}),many(70,1.2,3,50),p=>{const k=.6+rnd()*1.2;dum.position.set(p.x,p.y+k*1.6,p.z);dum.rotation.set(0,rnd()*6,0);dum.scale.set(k,k*3.4,k)});
  inst(new T.DodecahedronGeometry(1,0),STD(0x3e3a52,{roughness:.95,flatShading:true}),many(40,1.6,3,56),p=>{const k=.5+rnd()*1.4;dum.position.set(p.x,p.y+k*.25,p.z);dum.rotation.set(rnd()*3,rnd()*3,rnd()*3);dum.scale.set(k*1.3,k*.8,k)});
  // rock arches on the far side
  [[-50,34],[10,44],[52,32]].forEach(([ds,dd])=>{P2W(KQ.bridge+ds,-(RIM+dd),o);const g=new T.Group();g.position.set(o.x,hAt(o.x,o.z)-1,o.z);g.rotation.y=Math.atan2(o.nx,o.nz)+Math.PI/2+(rnd()-.5);scene.add(g);
    const G=[];for(let i=0;i<=16;i++){const an=i/16*Math.PI,x=Math.cos(an)*7,y=Math.sin(an)*9,b=new T.DodecahedronGeometry(1.8-Math.sin(an)*.5,0);b.translate(x,y,0);G.push(tint(b,i%3?0x4a465e:0x5a5470))}
    const m=new T.Mesh(merge(G),STD(0xffffff,{vertexColors:true,roughness:.95,flatShading:true}));m.castShadow=m.receiveShadow=true;g.add(m);
    for(let i=0;i<5;i++){const q=new T.Mesh(crysGeo(1+rnd(),.2),glowMat(crysCols[i],1));const an=.4+i*.55;q.position.set(Math.cos(an)*7,Math.sin(an)*9-1.2,0);q.rotation.z=Math.PI;g.add(q)}});
  // firefly motes drifting around you in the caverns
  {const n=240,p=new Float32Array(n*3),c=new Float32Array(n*3);for(let i=0;i<n;i++){p[i*3]=(Math.random()-.5)*60;p[i*3+1]=Math.random()*14;p[i*3+2]=(Math.random()-.5)*60;const q=col(crysCols[i%5]);c[i*3]=q.r*2.5;c[i*3+1]=q.g*2.5;c[i*3+2]=q.b*2.5}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('color',new T.BufferAttribute(c,3));KMOTES=new T.Points(g,new T.PointsMaterial({size:.3,map:glowTex,vertexColors:true,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending}));KMOTES.frustumCulled=false;KMOTES.visible=false;scene.add(KMOTES)}}
function crystalTick(dt,px,py,pz){if(KMOTES&&KMOTES.visible){KMOTES.position.set(px,py-2,pz);const p=KMOTES.geometry.attributes.position,t=timeU.value;for(let i=0;i<p.count;i+=5){p.setY(i,(p.getY(i)+Math.sin(t+i)*dt*.6+14)%14)}p.needsUpdate=true}
  if(KRIVER)KRIVER.material.emissiveIntensity=.8+Math.sin(timeU.value*1.3)*.2}

// ---------- helpers at work ----------
const PR_BOOST=15,PR_COOL=25;
function crystalHelperTick(o,u,id,k,a,st,h,dt,t,here){const sm=S_MID[a],s0=SB[a],s1=Math.min(SB[a+1],CEND);
  if(id==='golem'){let s=s0+10+k*13;const ss=sm-7+(AFR[a].V.x*0);P2W(s,RIM+1.9,RO);const step=Math.abs(Math.sin(t*2.4+k*1.1));o.position.set(RO.x,hAt(RO.x,RO.z)+step*.15,RO.z);o.rotation.y=Math.atan2(RO.nx,RO.nz);
    u.body.rotation.z=Math.sin(t*2.4+k*1.1)*.08;u.t+=dt*Math.min(5,1+st.own[A_i(a,id)]/Math.max(1,h[id].length)*.3);
    if(u.t>1&&here){u.t=0;tmp.set(RO.x-RO.nx*.8,o.position.y+2.3,RO.z-RO.nz*.8);spawnPop(tmp,lobTo(tmp,s+(Math.random()-.5)*4,RIM*(.1+Math.random()*.6),a,4.5+Math.random()*2),.85);if(Math.hypot(o.position.x-P.pos.x,o.position.z-P.pos.z)<16)popSnd(.3)}return}
  if(id==='bat'){u.ph=(u.ph||k*1.7)+dt*.3;const s=sm+Math.sin(u.ph*.55+k)*58,d=Math.cos(u.ph*.9+k*2)*13;P2W(s,d,RO);o.position.set(RO.x,LEVEL[a]+14+k*1.8+Math.sin(u.ph*3)*1.4,RO.z);
    P2W(s+Math.cos(u.ph*.55+k)*.5,d-Math.sin(u.ph*.9+k*2)*.6,LG1);o.rotation.y=Math.atan2(-(LG1.x-RO.x),-(LG1.z-RO.z));o.userData.wings.forEach((w,i)=>w.rotation.z=(i?-1:1)*Math.sin(t*11+k)*.8);
    if(here&&Math.random()<dt*7)spawnPop(tmp.set(o.position.x,o.position.y-.4,o.position.z),new T.Vector3((Math.random()-.5)*1.5,-2,(Math.random()-.5)*1.5),1.1);return}
  if(id==='geode'){const [gs,gd]=KSPOT.geode[k%4];P2W(gs,gd,RO);o.position.set(RO.x,hAt(RO.x,RO.z)-.4,RO.z);o.rotation.y=Math.atan2(-RO.nx,-RO.nz);   // the cave mouth faces the canyon
    if(!u.ball)u.ball=geodeBall();const B=u.ball;if(u.q===undefined){u.q=-k*.3;u.crack=0}
    if(u.crack>0){u.crack-=dt;B.userData.inside.visible=true;B.userData.shell.visible=false;B.scale.setScalar(1+.3*(1-u.crack/1.2));if(u.crack<=0){B.visible=false;u.q=-.6}return}
    u.q+=dt*.07*(1+Math.min(1,st.own[A_i(a,id)]/60));if(u.q<0){B.visible=false;return}
    const f=Math.min(1,u.q),d=gd-2-(gd-2-(RIM+.5))*f,r=1.1;P2W(gs,d,RO);const gy=hAt(RO.x,RO.z)+r;B.visible=true;B.userData.inside.visible=false;B.userData.shell.visible=true;B.scale.setScalar(r);B.position.set(RO.x,gy,RO.z);B.rotation.x-=dt*2.5;
    if(here&&!ST.geodeTip&&Math.hypot(P.pos.x-RO.x,P.pos.z-RO.z)<14){ST.geodeTip=1;toast('Geodes roll toward the rim. Jump on one to crack it open for a bonus!')}
    // jump on it: you're above it and coming down
    if(here&&Math.hypot(P.pos.x-RO.x,P.pos.z-RO.z)<r+.9&&P.pos.y>gy+r*.4&&P.vel.y<=0){const whole=helperShare(a,'geode',h)*h.geode.length*30*PM();yetiPay(a,whole);ST.geode=(ST.geode||0)+1;u.crack=1.2;P.vel.y=7;P.onGround=false;flash(B.position,4);crunch();ding(true);
      for(let j=0;j<18;j++)spawnPop(B.position,lobTo(B.position,gs+(Math.random()-.5)*8,RIM*(Math.random()-.3),a,6+Math.random()*4),1.2);const sp=screenOf(YV.copy(B.position).add(AV2.set(0,2,0)));if(sp)floatAt(sp.x,sp.y,`CRACK! +${fmt(whole)} popcorn`);return}
    if(f>=1){if(here){flash(B.position,2);for(let j=0;j<8;j++)spawnPop(B.position,lobTo(B.position,gs+(Math.random()-.5)*6,RIM*(Math.random()-.3),a,4+Math.random()*3),1)}B.visible=false;u.q=-.4}return}
  if(id==='gworm'){const [ws,wd]=KSPOT.worm[k%3];u.ph=(u.ph||k*1.3)+dt*.45;const c=u.ph%4,on=c<2.2,f=c/2.2;const segs=u.segs;
    P2W(ws-4,wd,RO);const ax=RO.x,az=RO.z;P2W(ws+4,wd,LG1);const bx=LG1.x,bz=LG1.z;u.holes[0].position.set(ax,hAt(ax,az)+.05,az);u.holes[1].position.set(bx,hAt(bx,bz)+.05,bz);o.position.set(ax,hAt(ax,az)-.25,az);
    segs.forEach((sg,i)=>{const q=f*1.5-i*.07;if(!on||q<0||q>1){sg.visible=false;return}sg.visible=true;const x=ax+(bx-ax)*q,z=az+(bz-az)*q;sg.position.set(x,hAt(x,z)-.4+Math.sin(q*Math.PI)*4.5,z)});
    if(on&&here&&f>.3&&f<.4&&Math.random()<dt*30){tmp.copy(segs[0].position);spawnPop(tmp,lobTo(tmp,ws+(Math.random()-.5)*8,RIM*(Math.random()*.8-.2),a,6+Math.random()*3),1.2)}return}
  if(id==='prism'){const [ps,pd]=KSPOT.prism[k%3];P2W(ps,pd,RO);o.position.set(RO.x,hAt(RO.x,RO.z),RO.z);o.rotation.y=Math.atan2(RO.nx,RO.nz);
    if(u.boost===undefined){u.boost=0;u.cool=0;u.fire=0}u.boost=Math.max(0,u.boost-dt);u.cool=Math.max(0,u.cool-dt);const on=u.boost>0;u.fire-=dt;
    const ready=u.cool<=0&&!on;u.lring.material.opacity=ready?.55+Math.sin(t*4)*.35:.12;u.pr.material.emissiveIntensity=on?1.6+Math.sin(t*12)*.4:.6;
    // beams: fan out across the canyon now and then (constantly while overcharged)
    const show=on||u.fire>0;if(u.fire<-3.5&&here){u.fire=1.2}
    const top=new T.Vector3();u.pr.getWorldPosition(top);top.y+=6;u.beams.forEach((b,i)=>{b.visible=show&&here;if(!b.visible)return;const tg=P2W(ps+(i-2)*7+Math.sin(t*2+i)*2,-RIM*.2+(i%2)*6,{});const to=new T.Vector3(tg.x,LEVEL[a]+1,tg.z);
      b.position.copy(top).add(to).multiplyScalar(.5);b.scale.set(1,top.distanceTo(to),1);b.lookAt(to);b.rotateX(Math.PI/2)});
    if(here){const pw=new T.Vector3();u.lring.getWorldPosition(pw);if(ready&&Math.hypot(P.pos.x-pw.x,P.pos.z-pw.z)<1.4){u.boost=PR_BOOST;u.cool=PR_BOOST+PR_COOL;popSnd(.8);ding(true);flash(top,4);ST.prism=(ST.prism||0)+1;toast('Prism overcharged! It pays triple for 15 seconds.')}
      if(!ST.prismTip&&Math.hypot(P.pos.x-o.position.x,P.pos.z-o.position.z)<12){ST.prismTip=1;toast('Step into the glowing ring by a prism tower to overcharge it!')}
      if(on){const whole=helperShare(a,'prism',h)*3*dt*PM();yetiPay(a,whole);u.acc=(u.acc||0)+whole;if((u.accT=(u.accT||0)+dt)>1.2){const sp=screenOf(YV.copy(o.position).add(AV2.set(0,9,0)));if(sp)floatAt(sp.x,sp.y,'+'+fmt(u.acc));u.acc=0;u.accT=0}}
      if(show&&Math.random()<dt*(on?30:12)){const i=Math.floor(Math.random()*5),tg=P2W(ps+(i-2)*7,-RIM*.2+(i%2)*6,{});spawnPop(new T.Vector3(tg.x,LEVEL[a]+1.5,tg.z),new T.Vector3((Math.random()-.5)*3,5+Math.random()*4,(Math.random()-.5)*3),1.2)}}
    return}}
