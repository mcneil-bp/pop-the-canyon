// ================= SUNKEN REEF (stage 7): an old dried-up seabed, still full of coral, kelp and treasure =================
// Signature helpers: giant clams (walk in while one is open to grab its pearl) and pufferfish (bump one to make it puff up and burst).
const RA=AREAS.findIndex(A=>A.reef);
const RQ=RA>=0?{bridge:SB[RA]+80,spots:[[-34,18,14],[28,15,8]],trail:[-34,18],shells:[28,15]}:null;
const reefCols=[0xff6a5a,0xff9a4a,0xffd05a,0xc05ad8,0x3ad8c8,0xff7ab8];
const RAYTEX=(()=>{const cv=document.createElement('canvas');cv.width=8;cv.height=128;const x=cv.getContext('2d'),gr=x.createLinearGradient(0,0,0,128);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(.5,'rgba(255,255,255,.7)');gr.addColorStop(.85,'rgba(255,255,255,1)');gr.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=gr;x.fillRect(0,0,8,128);return new T.CanvasTexture(cv)})();
let RBUB=null,RRAYS=[],RFISH=null,RFISHD=[];

// ---------- helper models ----------
MK.crab=()=>{const g=new T.Group(),b=new T.Group();g.add(b);const m=part(b),sh=STD(0xe8483a,{roughness:.5}),dk=STD(0xb02a20,{roughness:.6}),wh=STD(0xffffff),bk=STD(0x101010);
  m(new T.SphereGeometry(.8,16,12),sh,0,.75,0).scale.set(1.3,.6,1);[-1,1].forEach(s=>{const e=m(new T.CylinderGeometry(.05,.05,.4,6),dk,s*.28,1.25,-.45);m(new T.SphereGeometry(.12,10,8),wh,s*.28,1.47,-.45);m(new T.SphereGeometry(.06,8,6),bk,s*.28,1.5,-.55)});
  const claws=[-1,1].map(s=>{const c=new T.Group();c.position.set(s*1.05,.85,-.5);b.add(c);const cm=part(c);cm(new T.CylinderGeometry(.09,.1,.6,8),dk,0,0,0,0,0,s*.9);cm(new T.SphereGeometry(.28,12,10),sh,s*.3,.25,-.1).scale.set(1,1.2,.7);cm(new T.ConeGeometry(.12,.35,8),sh,s*.42,.48,-.1,0,0,-s*.4);return c});
  for(let i=0;i<3;i++)[-1,1].forEach(s=>{const l=m(new T.CylinderGeometry(.05,.04,.8,6),dk,s*(.95+i*.05),.4,-.15+i*.3);l.rotation.z=s*.9});
  g.userData.body=b;g.userData.claws=claws;return g};
MK.jelly=()=>{const g=new T.Group(),c=[0xff8ad8,0x8ad8ff,0xc08aff,0xffd08a][Math.floor(Math.random()*4)];
  const bell=new T.Mesh(new T.SphereGeometry(1,20,14,0,Math.PI*2,0,Math.PI/2),new T.MeshStandardMaterial({color:c,emissive:col(c),emissiveIntensity:.6,transparent:true,opacity:.75,roughness:.2,side:T.DoubleSide}));bell.scale.set(1,.8,1);g.add(bell);
  const inner=new T.Mesh(new T.SphereGeometry(.5,12,10),new T.MeshStandardMaterial({color:0xffffff,emissive:col(c),emissiveIntensity:1.4}));inner.position.y=.25;g.add(inner);
  const tents=[];for(let i=0;i<8;i++){const an=i/8*6.28,t=new T.Mesh(new T.CylinderGeometry(.04,.015,2.4,5),new T.MeshStandardMaterial({color:c,emissive:col(c),emissiveIntensity:.9,transparent:true,opacity:.8}));t.position.set(Math.cos(an)*.65,-1.2,Math.sin(an)*.65);g.add(t);tents.push(t)}
  g.userData.bell=bell;g.userData.tents=tents;return g};
MK.clam=()=>{const g=new T.Group(),m=part(g),sh=STD(0xc8a8d8,{roughness:.5,flatShading:true}),sh2=STD(0xa888c0,{roughness:.5,flatShading:true});
  const shellGeo=()=>{const geo=new T.SphereGeometry(2,18,8,0,Math.PI*2,0,Math.PI/2);geo.scale(1,.45,.85);return geo};
  m(shellGeo(),sh2,0,.2,0,Math.PI);const lid=new T.Group();lid.position.set(0,.2,.9);g.add(lid);const lm=new T.Mesh(shellGeo(),sh);lm.position.set(0,0,-.9);lid.add(lm);
  for(let i=0;i<7;i++){const r=new T.Mesh(new T.CylinderGeometry(.07,.07,3.4,6),sh2);r.rotation.x=Math.PI/2;r.rotation.z=(i-3)*.22;r.position.set(0,.55,-.9);r.scale.set(1,.95,1);lid.add(r)}
  m(new T.CylinderGeometry(1.7,1.7,.15,18),STD(0xff9ab8,{roughness:.4}),0,.25,0);
  const pearl=new T.Mesh(new T.SphereGeometry(.42,18,14),new T.MeshStandardMaterial({color:0xfff8f0,roughness:.05,metalness:.3,emissive:col(0xfff0e0),emissiveIntensity:.5}));pearl.position.set(0,.7,0);g.add(pearl);
  g.userData.lid=lid;g.userData.pearl=pearl;return g};
MK.puffer=()=>{const g=new T.Group(),c=[0xffd05a,0xff9a4a,0x8ad8ff][Math.floor(Math.random()*3)],m=part(g),sk=STD(c,{roughness:.45}),belly=STD(0xfff4d8,{roughness:.5});
  const body=new T.Group();g.add(body);const bm=part(body);bm(new T.SphereGeometry(.6,16,12),sk,0,0,0);bm(new T.SphereGeometry(.5,14,10),belly,0,-.18,-.12).scale.set(1,.7,1);
  [-1,1].forEach(s=>{bm(new T.SphereGeometry(.16,10,8),STD(0xffffff),s*.3,.15,-.45);bm(new T.SphereGeometry(.08,8,6),STD(0x101010),s*.32,.16,-.58);bm(new T.ConeGeometry(.15,.3,6),sk,s*.55,0,0,0,0,s*Math.PI/2)});
  bm(new T.ConeGeometry(.25,.4,6),sk,0,0,.7,-Math.PI/2);bm(new T.TorusGeometry(.12,.04,6,12),STD(0xd85a4a),0,-.08,-.6);
  const spikes=new T.Group();spikes.visible=false;body.add(spikes);for(let i=0;i<26;i++){const p=new T.Mesh(new T.ConeGeometry(.06,.3,5),STD(0xfff0c0));const v=new T.Vector3().setFromSphericalCoords(.62,Math.acos(1-2*(i+.5)/26),i*2.4);p.position.copy(v);p.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.clone().normalize());spikes.add(p)}
  g.userData.pbody=body;g.userData.spikes=spikes;return g};
MK.whale=()=>{const g=new T.Group(),m=part(g),sk=STD(0x3a6a9a,{roughness:.5}),bl=STD(0xe8f0f4,{roughness:.6});
  m(new T.SphereGeometry(3,22,16),sk,0,0,0).scale.set(1,.85,2);m(new T.SphereGeometry(2.6,20,14),bl,0,-.8,-.4).scale.set(1,.6,1.8);
  for(let i=0;i<6;i++)m(new T.BoxGeometry(.08,.05,3.6),STD(0xc8d4dc),(i-2.5)*.42,-2.1,-.6);
  [-1,1].forEach(s=>{m(new T.SphereGeometry(.22,10,8),STD(0x101820),s*2.3,.5,-3.6);m(new T.BoxGeometry(2.4,.25,1),sk,s*3.2,-1,-1,0,s*.3,s*.5)});
  const tail=new T.Group();tail.position.set(0,0,5.4);g.add(tail);const tm=part(tail);tm(new T.ConeGeometry(1.2,2.6,10),sk,0,0,.6,Math.PI/2);tm(new T.BoxGeometry(4.4,.25,1.4),sk,0,0,2.1);
  const spout=[];for(let i=0;i<8;i++){const d=new T.Mesh(new T.SphereGeometry(.35,8,6),STD(0xffffff,{transparent:true,opacity:.8}));d.visible=false;g.add(d);spout.push(d)}
  g.userData.tail=tail;g.userData.spout=spout;return g};

// ---------- tools 48-55 ----------
TOOLFX.push({c:[3.4,2.2,1.6],w:.4,o:.32},{c:[3.6,1.4,1.8],w:.55,o:.35},{c:[1.4,3,3.6],w:.7,o:.4},{c:[3.6,2.8,2],w:.85,o:.4},{c:[2,2.6,3],w:1,o:.42},{c:[1.2,3.4,3],w:1.2,o:.45},{c:[1,2.8,3.6],w:1.6,o:.5},{c:[1.4,3.6,3.4],w:9,o:.55,sky:1});
{const prev=extraTool;extraTool=function(k,m,handle,tip,H){if(k<48||k>55)return prev(k,m,handle,tip,H);const cor=STD(0xff7a5a,{roughness:.4}),gold=STD(0xffc21a,{metalness:.6,roughness:.25}),iron=STD(0x5a6470,{metalness:.6,roughness:.35});switch(k){
  case 48:{handle(0x8a6a4a,.5);const s=m(new T.ConeGeometry(.22,.5,10),STD(0xffd8c0,{roughness:.4}),0,.3,-.15,-H);m(new T.TorusGeometry(.18,.05,6,12),STD(0xffb8a0),0,.3,-.05,-H);tip.position.set(0,.3,-.5);break}
  case 49:{m(new T.CylinderGeometry(.05,.06,.8,8),STD(0x6a4a3a),0,.3,0);for(let i=0;i<4;i++)m(new T.CylinderGeometry(.03,.05,.4,6),cor,Math.cos(i*1.6)*.08,.8,Math.sin(i*1.6)*.08,Math.sin(i*1.6)*.6,0,-Math.cos(i*1.6)*.6);m(new T.SphereGeometry(.08,8,6),sgMat(0x5af8ff,1.6),0,.85,0);tip.position.set(0,.95,0);break}
  case 50:{handle(0x2a7a8a,.45);m(new T.CylinderGeometry(.2,.24,.7,14),STD(0x3ab8c8,{roughness:.3}),0,.42,-.2,H);m(new T.SphereGeometry(.22,14,10),new T.MeshStandardMaterial({color:0xe0ffff,transparent:true,opacity:.5,roughness:0}),0,.42,-.62);tip.position.set(0,.42,-.85);break}
  case 51:{handle(0x8a6a4a,.4);const c=m(new T.ConeGeometry(.25,.8,12),STD(0xffe0c8,{roughness:.4}),0,.5,-.25,H);for(let i=0;i<4;i++)m(new T.TorusGeometry(.2-i*.04,.03,6,12),STD(0xffb090),0,.5,-.05-i*.15,0);tip.position.set(0,.5,-.7);break}
  case 52:{m(new T.CylinderGeometry(.06,.06,.9,8),iron,0,.35,0);m(new T.TorusGeometry(.12,.04,6,12),iron,0,.85,0);m(new T.BoxGeometry(.5,.08,.08),iron,0,.7,0);m(new T.TorusGeometry(.32,.06,6,16,Math.PI),iron,0,-.05,0,0,0,Math.PI);tip.position.set(0,-.1,0);break}
  case 53:{m(new T.CylinderGeometry(.04,.04,1.1,8),gold,0,.4,0);m(new T.BoxGeometry(.5,.06,.06),gold,0,.95,0);[-.22,0,.22].forEach(x=>m(new T.ConeGeometry(.05,.3,6),gold,x,1.1,0));tip.position.set(0,1.2,0);break}
  case 54:{handle(0x2a3a4a,.45);m(new T.CylinderGeometry(.24,.3,.9,14),iron,0,.45,-.3,H);m(new T.TorusGeometry(.3,.06,8,16),gold,0,.45,-.75);m(new T.SphereGeometry(.12,10,8),sgMat(0x5af8ff,1.8),0,.45,-.78);tip.position.set(0,.45,-1);break}
  case 55:{m(new T.CylinderGeometry(.07,.09,.5,10),STD(0x2a5a7a),0,.2,0);for(let i=0;i<3;i++)m(new T.TorusGeometry(.2+i*.08,.04,6,16,Math.PI),sgMat([0x3ad8ff,0x5af8e8,0xffffff][i],1.2),0,.6+i*.1,0,0,0,0);tip.position.set(0,.9,0);break}}}}

// ---------- ride theme ----------
RIDE_PAL[6]={0xe2362a:0xe8483a,0xffd23a:0x3ad8c8,0x2f9a45:0x2a7a9a,0x247a36:0x1a5a7a,0x2a7ad8:0xffd05a,0xffffff:0xfff4e0,flame:[1,2.6,3.2],pad:[1,2.4,3]};
RIDEHOOK[6]=(type,g,m)=>{const sh=STD(0xffd8c0,{roughness:.4}),add=(geo,mat,x,y,z,rx,ry,rz)=>{const q=new T.Mesh(geo,mat);q.position.set(x,y,z);q.rotation.set(rx||0,ry||0,rz||0);g.add(q)};
  if(type==='kart'){[-1,1].forEach(s=>add(new T.ConeGeometry(.22,.5,10),sh,s*.45,1.05,1.2,-.5,0,0));add(new T.TorusGeometry(.3,.08,8,16),STD(0xff6a5a),0,.9,-1.6,Math.PI/2)}
  if(type==='hover'){add(new T.SphereGeometry(.4,12,10),new T.MeshStandardMaterial({color:0xe0ffff,transparent:true,opacity:.45}),0,2.4,.2);[-1,1].forEach(s=>add(new T.TorusGeometry(.3,.1,8,14),STD(0xff6a5a),s*1,.6,0,Math.PI/2))}
  if(type==='rocket'){add(new T.ConeGeometry(.3,.6,10),sh,0,.6,1.3,Math.PI/2)}};

// ---------- the world ----------
const RSPOT=RA>=0?{clam:[[SB[RA]+20,RIM+20],[SB[RA]+46,RIM+26],[SB[RA]+118,RIM+22],[SB[RA]+136,RIM+18]],puffer:[[SB[RA]+30,RIM+9],[SB[RA]+58,RIM+13],[SB[RA]+104,RIM+10],[SB[RA]+128,RIM+12]]}:null;
const RKEEP=RSPOT?[...RSPOT.clam.map(([s,d])=>[s,d,5]),...RSPOT.puffer.map(([s,d])=>[s,d,7])]:[];
if(RA>=0){const K=stageKit(RA,RKEEP,RQ),{o,dum,many,inst}=K;seed=1701;
  K.river(0x1aa8c8,0x0a7a9a,.7);
  // branching coral: a trunk with a few arms, merged
  const branchCoral=()=>{const G=[];const arm=(x,y,z,h,rx,rz,r)=>{const g=new T.CylinderGeometry(r*.7,r,h,6);g.translate(0,h/2,0);g.rotateX(rx);g.rotateZ(rz);g.translate(x,y,z);G.push(tint(g,0xffffff));const t=new T.SphereGeometry(r*.8,6,5);t.translate(0,h,0);t.rotateX(rx);t.rotateZ(rz);t.translate(x,y,z);G.push(tint(t,0xffffff))};
    arm(0,0,0,1.6,0,0,.2);for(let i=0;i<5;i++){const an=i*1.3;arm(0,.5+i*.2,0,1+Math.random(),Math.sin(an)*.7,Math.cos(an)*.7,.13)}return merge(G)};
  const brain=new T.SphereGeometry(1,14,10);brain.scale(1,.7,1);
  const fan=(()=>{const sh=new T.Shape();sh.moveTo(0,0);sh.quadraticCurveTo(-1.6,1,-1.1,2.2);sh.quadraticCurveTo(0,2.8,1.1,2.2);sh.quadraticCurveTo(1.6,1,0,0);return new T.ShapeGeometry(sh)})();
  inst(branchCoral(),STD(0xffffff,{roughness:.6}),many(90,1.2,2,48),p=>{const k=.8+rnd()*1.1;dum.position.set(p.x,p.y-.1,p.z);dum.rotation.set(0,rnd()*6,0);dum.scale.set(k,k,k)},reefCols);
  inst(brain,STD(0xffffff,{roughness:.8,flatShading:true}),many(60,1.4,2,50),p=>{const k=.6+rnd()*1.2;dum.position.set(p.x,p.y,p.z);dum.rotation.set(0,rnd()*6,0);dum.scale.set(k,k,k)},[0xe8a05a,0xc05ad8,0x8ae05a,0xff8a6a]);
  {const fm=new T.MeshStandardMaterial({color:0xffffff,side:T.DoubleSide,roughness:.6});inst(fan,fm,many(40,1.2,2,46),p=>{const k=.45+rnd()*.5;dum.position.set(p.x,p.y-.1,p.z);dum.rotation.set(0,rnd()*6,0);dum.scale.set(k,k,k)},[0xc05ad8,0xff6a8a,0xffb04a])}
  // coral on the canyon walls too
  {const L=[];for(let i=0;i<110;i++){const s=K.s0+4+rnd()*(K.s1-K.s0-8),sd=rnd()<.5?1:-1,dd=9+rnd()*17;P2W(s,sd*dd,o);L.push({x:o.x,z:o.z,y:hAt(o.x,o.z)})}
   inst(branchCoral(),STD(0xffffff,{roughness:.6}),L,p=>{const k=.5+rnd()*.8;dum.position.set(p.x,p.y-.1,p.z);dum.rotation.set(0,rnd()*6,0);dum.scale.set(k,k,k)},reefCols)}
  // swaying kelp
  {const g=new T.PlaneGeometry(.9,6,1,12);g.translate(0,3,0);{const pa=g.attributes.position;for(let i=0;i<pa.count;i++){const y=pa.getY(i),x=pa.getX(i);pa.setX(i,x*(1-y/6*.75)+Math.sin(y*1.3)*.35)}g.computeVertexNormals()}const km=new T.MeshStandardMaterial({color:0xffffff,side:T.DoubleSide,roughness:.7});
   km.onBeforeCompile=sh=>{sh.uniforms.time=timeU;sh.vertexShader='uniform float time;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n  float sw=position.y*position.y*.012;\n  #ifdef USE_INSTANCING\n  vec4 wp=instanceMatrix*vec4(0.,0.,0.,1.);\n  #else\n  vec4 wp=vec4(0.);\n  #endif\n  transformed.x+=sin(time*1.1+wp.x*.3+wp.z*.2+position.y*.4)*sw;transformed.z+=cos(time*.9+wp.x*.2+position.y*.3)*sw*.6;')};
   const kl=[];for(let i=0;i<34;i++){const c0=K.spot(2,3,40);if(!c0)continue;for(let j=0;j<5;j++)kl.push({x:c0.x+(rnd()-.5)*3,z:c0.z+(rnd()-.5)*3,y:c0.y})}inst(g,km,kl,p=>{const k=.7+rnd()*.6;dum.position.set(p.x,hAt(p.x,p.z)-.2,p.z);dum.rotation.set(0,rnd()*6,0);dum.scale.set(k,k*(.7+rnd()*.6),k)},[0x2a7a3a,0x3a8a2a,0x5a7a1a,0x1a6a4a])}
  // anemones, starfish, shells, barnacled rocks
  {const an=new T.CylinderGeometry(.5,.6,.5,10);const tops=[];for(let i=0;i<14;i++){const g=new T.CylinderGeometry(.04,.06,.6,4);const a2=i/14*6.28;g.translate(Math.cos(a2)*.35,.55,Math.sin(a2)*.35);tops.push(g)}const ag=merge([tint(an,0xffffff),...tops.map(g=>tint(g,0xffffff))]);
   inst(ag,STD(0xffffff,{roughness:.5}),many(60,.8,2,46),p=>{const k=.6+rnd()*.8;dum.position.set(p.x,p.y-.1,p.z);dum.rotation.set(0,rnd()*6,0);dum.scale.set(k,k,k)},[0xff6ab8,0xffa04a,0x8a5ad8,0x3ad8c8])}
  {const sh=new T.Shape();for(let i=0;i<10;i++){const r=i%2?.18:.5,a2=i/10*6.28+Math.PI/2;i?sh.lineTo(Math.cos(a2)*r,Math.sin(a2)*r):sh.moveTo(Math.cos(a2)*r,Math.sin(a2)*r)}const sg=new T.ExtrudeGeometry(sh,{depth:.12,bevelEnabled:false});sg.rotateX(-Math.PI/2);
   inst(sg,STD(0xffffff,{roughness:.6}),many(90,.4,1,50),p=>{const k=.6+rnd()*.8;dum.position.set(p.x,p.y+.02,p.z);dum.rotation.set(0,rnd()*6,0);dum.scale.set(k,k,k)},[0xff7a4a,0xffc04a,0xff5a8a,0xc85ad8])}
  inst(new T.ConeGeometry(.5,.6,10,1),STD(0xffffff,{roughness:.5}),many(70,.4,1,50),p=>{const k=.5+rnd()*.7;dum.position.set(p.x,p.y+.2*k,p.z);dum.rotation.set(0,rnd()*6,rnd()*.5);dum.scale.set(k,k,k)},[0xfff0e0,0xffd8c0,0xe8c8f0]);
  inst(new T.DodecahedronGeometry(1,0),STD(0x8a7a6a,{roughness:.95,flatShading:true}),many(50,1.6,3,56),p=>{const k=.6+rnd()*1.4;dum.position.set(p.x,p.y+k*.2,p.z);dum.rotation.set(rnd()*3,rnd()*3,rnd()*3);dum.scale.set(k*1.3,k*.7,k)});
  // sunken ship on the far side, an anchor and a few treasure chests
  {const sp=farSpot(RQ.bridge,10,40),g=new T.Group();g.position.set(sp.x,sp.y-1.5,sp.z);g.rotation.set(.12,sp.ry+1.2,.25);g.scale.setScalar(1.5);scene.add(g);const m=part(g),wood=STD(0x6a4a2a,{roughness:.9}),wood2=STD(0x4a3220,{roughness:.9});
   m(new T.CylinderGeometry(3.2,2.2,16,10,1,false,0,Math.PI),wood,0,2.2,0,Math.PI/2,0,Math.PI);for(let i=0;i<7;i++)m(new T.BoxGeometry(6.6,.3,.3),wood2,0,2.4,-7+i*2.3);
   m(new T.CylinderGeometry(.25,.3,11,8),wood2,0,7,-1.5,.2);m(new T.CylinderGeometry(.2,.25,7,8),wood2,0,5.5,4.5,-.4);const sail=new T.Mesh(new T.PlaneGeometry(4,4.5,4,4),new T.MeshStandardMaterial({color:0xe8dcc0,side:T.DoubleSide,roughness:.9,transparent:true,opacity:.85}));sail.position.set(0,7.5,-1.3);sail.rotation.set(.2,0,.1);g.add(sail);
   m(new T.BoxGeometry(3.4,2,3),wood,0,3.6,6.5);[-1,1].forEach(s=>{for(let i=0;i<3;i++)m(new T.CylinderGeometry(.35,.35,.2,10),STD(0x2a2018),s*3.05,2.6,-4+i*4,0,0,Math.PI/2)})}
  [[-60,22],[48,34],[-10,48]].forEach(([ds,dd],i)=>{const sp=farSpot(RQ.bridge,ds,dd),g=new T.Group();g.position.set(sp.x,sp.y,sp.z);g.rotation.y=sp.ry+i;scene.add(g);const m=part(g);
    if(i===0){const ir=STD(0x4a5460,{metalness:.5,roughness:.6});m(new T.CylinderGeometry(.25,.25,4,8),ir,0,2,0,0,0,.25);m(new T.TorusGeometry(1.4,.22,8,20,Math.PI),ir,.5,.4,0,0,0,Math.PI+.25);m(new T.TorusGeometry(.4,.12,6,12),ir,-.5,4.1,0)}
    else{m(new T.BoxGeometry(1.6,1,1.1),STD(0x7a4a22),0,.5,0);m(new T.CylinderGeometry(.55,.55,1.6,12,1,false,0,Math.PI),STD(0x8a5a2a),0,1,0,0,0,Math.PI/2);m(new T.BoxGeometry(1.7,.15,.15),STD(0xffc21a,{metalness:.6}),0,1,.56);qGlowS(g,[2.4,1.8,.6],2.4,0,1.4,0)}});
  // shafts of light slanting down into the reef, and a gentle stream of bubbles around you
  for(let i=0;i<7;i++){P2W(K.s0+12+i*(K.s1-K.s0-24)/6,(i%2?-1:1)*(6+rnd()*20),o);const g=new T.CylinderGeometry(2.5+rnd()*2,6+rnd()*3,70,12,1,true);g.translate(0,35,0);
    const m=new T.Mesh(g,new T.MeshBasicMaterial({map:RAYTEX,color:new T.Color(.5,.95,1),transparent:true,opacity:.07,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false}));m.position.set(o.x,0,o.z);m.rotation.set(.25,rnd()*6,.15);m.visible=false;scene.add(m);RRAYS.push(m)}
  RBUB=K.drift(260,.35,[0xd8ffff,0xa8f0ff,0xffffff],22,.7);
  // schools of little fish circling over the canyon
  {const body=new T.SphereGeometry(.35,8,6);body.scale(.5,.7,1.4);const tail=new T.ConeGeometry(.3,.4,4);tail.rotateX(-Math.PI/2);tail.translate(0,0,.65);const fg=merge([tint(body,0xffffff),tint(tail,0xffffff)]);
   RFISH=new T.InstancedMesh(fg,STD(0xffffff,{roughness:.4}),72);const fc=[0xffd05a,0x3ad8ff,0xff7a5a,0xffffff];for(let i=0;i<72;i++){RFISH.setColorAt(i,col(fc[Math.floor(i/18)]));const sc=Math.floor(i/18);P2W(K.s0+20+sc*(K.s1-K.s0-40)/3,0,o);RFISHD.push({cx:o.x,cz:o.z,r:4+rnd()*5,ph:rnd()*6,y:9+sc*2+rnd()*3,sp:.5+rnd()*.3,dir:sc%2?1:-1})}
   RFISH.frustumCulled=false;RFISH.visible=false;scene.add(RFISH)}}
function qGlowS(g,c,k,x,y,z){const s=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:new T.Color(...c),transparent:true,depthWrite:false,blending:T.AdditiveBlending}));s.scale.setScalar(k);s.position.set(x,y,z);g.add(s);return s}
MOODHOOK[5]=w=>{driftMood(RBUB,w);RRAYS.forEach(r=>r.visible=w>.03);RRAYS.forEach(r=>r.material.opacity=.05*w);if(RFISH)RFISH.visible=w>.03};
const _fm=new T.Object3D();
STAGETICK.push((dt,px,py,pz)=>{driftTick(RBUB,dt,px,py,pz,1.6,.5);if(RFISH&&RFISH.visible){const t=timeU.value;RFISHD.forEach((f,i)=>{const a2=f.ph+t*f.sp*f.dir;_fm.position.set(f.cx+Math.cos(a2)*f.r,LEVEL[RA]+f.y+Math.sin(t*2+i)*.3,f.cz+Math.sin(a2)*f.r);_fm.rotation.set(0,-a2+(f.dir>0?Math.PI:0),0);_fm.updateMatrix();RFISH.setMatrixAt(i,_fm.matrix)});RFISH.instanceMatrix.needsUpdate=true}});

// ---------- helpers at work ----------
function reefHelperTick(o,u,id,k,a,st,h,dt,t,here){
  if(id==='crab'){rimWalk(o,u,k,a,st,h,id,dt,t,here,12,.08,1.2);o.rotation.y+=Math.PI/2;u.claws.forEach((c,i)=>c.rotation.x=Math.sin(t*6+k+i*2)*.4);return}
  if(id==='jelly'){flyAbout(o,u,k,a,dt,t,here,11,.2,tt=>{const p=Math.sin(tt*2.2);u.bell.scale.set(1+p*.12,.8-p*.15,1+p*.12);u.tents.forEach((q,i)=>q.rotation.x=Math.sin(tt*2.2+i)*.25)});o.rotation.y=0;o.position.y+=Math.sin(t*2.2+k)*.6;return}
  if(id==='clam'){const [cs,cd]=RSPOT.clam[k%4];P2W(cs,cd,RO);o.position.set(RO.x,hAt(RO.x,RO.z),RO.z);o.rotation.y=Math.atan2(-RO.nx,-RO.nz);
    if(u.cyc===undefined)u.cyc=k*3;u.cyc+=dt*(1+Math.min(1,st.own[A_i(a,id)]/80));const C=14,c=u.cyc%C,open=c>8&&c<13.2,ang=c<8?0:c<9?(c-8):c<12.2?1:c<13.2?1-(c-12.2):0;u.lid.rotation.x=-ang*1.05;
    u.pearl.visible=!u.got;u.pearl.material.emissiveIntensity=open?1+Math.sin(t*6)*.4:.3;if(c<1)u.got=false;
    if(here&&!ST.clamTip&&Math.hypot(P.pos.x-o.position.x,P.pos.z-o.position.z)<10){ST.clamTip=1;toast('Giant clams open up now and then. Walk into one while it is open to grab the pearl!')}
    if(here&&open&&!u.got&&ang>.6&&Math.hypot(P.pos.x-o.position.x,P.pos.z-o.position.z)<2.2){u.got=true;const whole=helperShare(a,'clam',h)*h.clam.length*25*PM();const pp=u.pearl.getWorldPosition(new T.Vector3());bonusPay(a,whole,pp,'PEARL!');ST.pearl=(ST.pearl||0)+1;ding(true);flash(pp,3);popBurst(a,pp,cs,16);u.cyc=12.2}
    return}
  if(id==='puffer'){const [ps,pd]=RSPOT.puffer[k%4];if(u.ph===undefined){u.ph=k;u.puff=0;u.cool=0}u.ph+=dt*.6;u.cool=Math.max(0,u.cool-dt);u.puff=Math.max(0,u.puff-dt);
    P2W(ps+Math.cos(u.ph)*6,pd+Math.sin(u.ph*1.3)*4,RO);const gy=hAt(RO.x,RO.z);o.position.set(RO.x,gy+1.6+Math.sin(t*2+k)*.25,RO.z);o.rotation.y=-u.ph+Math.PI;
    const big=u.puff>0?Math.min(1,(1.6-u.puff)*6,u.puff*2):0;u.pbody.scale.setScalar(1+big*1.3);u.spikes.visible=big>.2;
    if(here&&!ST.pufTip&&Math.hypot(P.pos.x-o.position.x,P.pos.z-o.position.z)<9){ST.pufTip=1;toast('Bump into a pufferfish to make it puff up and burst popcorn!')}
    if(here&&u.cool<=0&&Math.hypot(P.pos.x-o.position.x,P.pos.z-o.position.z)<1.6&&Math.abs(P.pos.y+1-o.position.y)<2.4){u.puff=1.6;u.cool=12;const whole=helperShare(a,'puffer',h)*h.puffer.length*20*PM();bonusPay(a,whole,o.position,'PUFF!');ST.puff=(ST.puff||0)+1;crunch();popSnd(1);flash(o.position,3);popBurst(a,o.position,ps,14,4)}
    return}
  if(id==='whale'){bigLap(o,u,k,a,dt,t,here,24,Math.PI);u.tail.rotation.x=Math.sin(t*1.2+k)*.25;u.sp=(u.sp||k*3)+dt;const sc=u.sp%9,on=sc<1.6&&here;
    u.spout.forEach((d,i)=>{d.visible=on;if(on){const f=(sc*2+i*.18)%1.6/1.6;d.position.set(Math.sin(i*2.4)*f*1.6,2.6+f*5,-1.5+Math.cos(i*2.4)*f*1.6);d.scale.setScalar(1-f*.6);d.material.opacity=.8*(1-f)}});
    if(on&&Math.random()<dt*12){const p=o.localToWorld(new T.Vector3(0,4,-1.5));spawnPop(p,new T.Vector3((Math.random()-.5)*5,6,(Math.random()-.5)*5),1.2)}return}}

// ---------- the rope bridge and the far side ----------
BSTYLE.reef={sag:-2.2,deck:({at,seg,geo,N,L,ang,pitch})=>{const woods=[0x9a7a4a,0x8a6a3a,0xa8885a];for(let i=0;i<=N;i++){const t=i/N,p=at(t,0,0);if(i%5!==2)geo(new T.BoxGeometry(3.1,.18,L/N*.7),p.x,p.y,p.z,woods[i%3],ang,pitch(t))}
    for(let i=0;i<N;i++)[-1.2,1.2].forEach(e=>seg(at(i/N,e,-.12),at((i+1)/N,e,-.12),.16,.16,0x6a5030))},
  extra:({at})=>{const rope=STD(0xc8a870,{roughness:.9}),PN=10;for(let i=0;i<=PN;i++){const t=i/PN;[-1.6,1.6].forEach((e,k)=>{const b=at(t,e,0),tp=at(t,e,1.3);const post=new T.Mesh(new T.CylinderGeometry(.09,.11,1.3,8),STD(0x6a4a2a));post.position.copy(b).add(tp).multiplyScalar(.5);scene.add(post);
      if(i%2===0){const buoy=new T.Mesh(new T.SphereGeometry(.3,12,10),STD(k?0xff5a4a:0xffffff,{roughness:.4}));buoy.position.copy(at(t,e*1.25,.4));scene.add(buoy)}})}
    for(let i=0;i<PN*3;i++)[-1.6,1.6].forEach(e=>{const t0=i/(PN*3),t1=(i+1)/(PN*3),sag=h=>Math.sin(((h*PN*3)%3)/3*Math.PI)*-.25;const p1=at(t0,e,1.2+sag(t0)),p2=at(t1,e,1.2+sag(t1));const r=new T.Mesh(new T.CylinderGeometry(.05,.05,p1.distanceTo(p2),5),rope);r.position.copy(p1).add(p2).multiplyScalar(.5);r.lookAt(p2);r.rotateX(Math.PI/2);scene.add(r)})}};
if(RA>=0)QSTAGE.push(()=>{const a=RA;QB[a]=RQ.bridge;QZONE[a]=[SB[a]+4,Math.min(SB[a+1],CEND)-4];QTIPS[a]='Cross the rope bridge: there\'s a treasure trail to follow and a game of shell match';qBridge(a,'reef');
 // treasure trail: read the old map, then follow the glowing X marks one by one to the buried chest
 const M0=qfp(a,RQ.trail[0],RQ.trail[1]),mg=qGroup(M0),mm=part(mg);mm(new T.BoxGeometry(.2,2.2,.2),qWood,-.9,1.1,0);mm(new T.BoxGeometry(.2,2.2,.2),qWood,.9,1.1,0);
 const map=mm(new T.PlaneGeometry(2,1.4),new T.MeshStandardMaterial({map:(()=>{const c=document.createElement('canvas');c.width=256;c.height=180;const x=c.getContext('2d');x.fillStyle='#e8d4a0';x.fillRect(0,0,256,180);x.strokeStyle='#8a5a2a';x.lineWidth=4;x.setLineDash([10,8]);x.beginPath();x.moveTo(20,150);x.bezierCurveTo(80,40,150,170,220,40);x.stroke();x.setLineDash([]);x.strokeStyle='#c0201a';x.lineWidth=8;x.beginPath();x.moveTo(205,25);x.lineTo(235,55);x.moveTo(235,25);x.lineTo(205,55);x.stroke();x.fillStyle='#5a3a1a';x.font='bold 22px serif';x.fillText('TREASURE TRAIL',38,172);return new T.CanvasTexture(c)})(),side:T.DoubleSide}),0,1.7,.12);
 const chestG=new T.Group();mg.add(chestG);chestG.position.set(0,0,-3);const cm=part(chestG);cm(new T.BoxGeometry(1.6,1,1.1),STD(0x7a4a22),0,.5,0);const lid=new T.Group();lid.position.set(0,1,.55);chestG.add(lid);const lm=part(lid);lm(new T.CylinderGeometry(.55,.55,1.6,12,1,false,0,Math.PI),STD(0x8a5a2a),0,0,-.55,0,0,Math.PI/2);
 cm(new T.BoxGeometry(1.7,.15,.15),STD(0xffc21a,{metalness:.6}),0,1,.56);const gold=qGlow(chestG,[2.6,2,.6],0,0,1.3,0);
 const XS=[[-58,10],[-22,26],[22,22],[60,12],[46,27],[0,6]].map(([ds,dd])=>qfp(a,ds,dd));
 const X=new T.Group();scene.add(X);const xm=new T.MeshBasicMaterial({color:new T.Color(2.6,.6,.4)});[-1,1].forEach(s=>{const b=new T.Mesh(new T.BoxGeometry(2.2,.08,.35),xm);b.rotation.y=s*Math.PI/4;b.position.y=.1;X.add(b)});
 const beam=new T.Mesh(new T.CylinderGeometry(.4,.6,26,10,1,true),new T.MeshBasicMaterial({color:new T.Color(1,.8,.4),transparent:true,opacity:.25,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));beam.position.y=13;X.add(beam);X.visible=false;
 let TT={on:false,i:0};Q.dbg.tt=()=>TT;Q.dbg.xs=XS;
 const place=()=>{const p=XS[TT.i];X.position.set(p.x,hAt(p.x,p.z),p.z);X.visible=true};
 qAdd(a,M0,3,()=>qDone(a,1)?'':TT.on?`Follow the glowing X (${TT.i+1}/${XS.length})`:'<kbd>E</kbd>Read the treasure map',()=>{if(qDone(a,1)||TT.on)return;TT={on:true,i:0};place();toast('Follow the glowing X marks to find the treasure!')});
 qTicks.push((dt,t)=>{if(qDone(a,1)){lid.rotation.x=-1.2;gold.scale.setScalar(3+Math.sin(t*3)*.4);X.visible=false;return}X.rotation.y+=dt;beam.material.opacity=.2+Math.sin(t*4)*.08;
   if(TT.on&&qd(X.position)<2.2){TT.i++;ding(true);flash(X.position,2);if(TT.i>=XS.length){TT.on=false;X.visible=false;qReward(a,1,'TREASURE FOUND!')}else{toast(`Found it! ${XS.length-TT.i} more to go`);place()}}});
 // shell match: 8 clam shells hide 4 pairs of coloured pearls. Open two at a time and match them all.
 const S0=qfp(a,RQ.shells[0],RQ.shells[1]),sg=qGroup(S0),sm=part(sg);sm(new T.BoxGeometry(11,.2,6),STD(0xe8d4a8,{roughness:.9}),0,.05,0);const sign=qLabel('SHELL MATCH','#0a5a6a','#ffe8b0');sign.position.set(0,2.2,-3.4);sign.rotation.y=Math.PI;sg.add(sign);
 const PC=[0xff6a8a,0x5ad8ff,0xffd05a,0x8aff6a];let order=[0,0,1,1,2,2,3,3];for(let i=7;i>0;i--){const j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]]}
 const SH=order.map((c,i)=>{const g=new T.Group();g.position.set(((i%4)-1.5)*2.5,.2,(Math.floor(i/4)-.5)*2.6);sg.add(g);const m=part(g);m(new T.SphereGeometry(.85,14,8,0,Math.PI*2,0,Math.PI/2),STD(0xd8b8e0,{flatShading:true}),0,0,0,Math.PI).scale.set(1,.45,.85);
   const lidG=new T.Group();lidG.position.set(0,0,.7);g.add(lidG);const l=new T.Mesh(new T.SphereGeometry(.85,14,8,0,Math.PI*2,0,Math.PI/2),STD(0xe8c8f0,{flatShading:true}));l.scale.set(1,.45,.85);l.position.z=-.7;lidG.add(l);
   const pm=new T.MeshStandardMaterial({color:PC[c],emissive:col(PC[c]),emissiveIntensity:.8,roughness:.1});const pearl=m(new T.SphereGeometry(.3,14,10),pm,0,.2,0);g.updateMatrixWorld(true);const w=new T.Vector3();g.localToWorld(w);return{c,open:false,done:false,lid:lidG,x:w.x,z:w.z,ang:0}});
 Q.dbg.sh=SH;let up=[],wait=0;
 SH.forEach((s,i)=>qAdd(a,s,1.3,()=>qDone(a,2)||s.done||s.open?'':'<kbd>E</kbd>Open the shell',()=>{if(qDone(a,2)||s.done||s.open||up.length>=2)return;s.open=true;up.push(s);blip(600+s.c*90,.2);
   if(up.length===2){if(up[0].c===up[1].c){up.forEach(q=>q.done=true);up=[];ding(true);if(SH.every(q=>q.done))qReward(a,2,'PERFECT MATCH!');else toast('A match!')}else wait=1.1}}));
 Q.dbg.shopen=i=>{const s=SH[i];if(s.done||s.open||up.length>=2)return;s.open=true;up.push(s);if(up.length===2){if(up[0].c===up[1].c){up.forEach(q=>q.done=true);up=[];if(SH.every(q=>q.done))qReward(a,2,'PERFECT MATCH!')}else wait=.01}};
 qAdd(a,S0,6,()=>qDone(a,2)||QNEAR?'':'Open two shells at a time and find all four matching pairs',()=>{});
 qTicks.push((dt,t)=>{if(wait>0){wait-=dt;if(wait<=0){up.forEach(q=>q.open=false);up=[];tone('sine',300,200,.12,.2)}}SH.forEach(s=>{const want=(s.open||s.done||qDone(a,2))?1:0;s.ang+=(want-s.ang)*Math.min(1,dt*8);s.lid.rotation.x=-s.ang*1.1})})});
