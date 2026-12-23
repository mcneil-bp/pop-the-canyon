// ================= SKY ISLANDS (stage 8): up above the clouds, where little islands float =================
// Signature helpers: storm clouds (stand under one while it crackles to set off a thunderclap) and golden geese (find and grab their golden eggs).
const YA=AREAS.findIndex(A=>A.sky);
const YQ=YA>=0?{bridge:SB[YA]+70,spots:[[-30,15,13],[30,15,7]],balloon:[-30,15],slide:[30,15]}:null;
let YWIND=null,YMILLS=[],YISLES=[],YBALLS=[];

// ---------- helper models ----------
MK.sheep=()=>{const g=new T.Group(),b=new T.Group();g.add(b);const m=part(b),wool=STD(0xffffff,{roughness:1}),face=STD(0x3a3440,{roughness:.7});
  for(let i=0;i<9;i++)m(new T.SphereGeometry(.45+Math.random()*.15,10,8),wool,(Math.random()-.5)*.9,.95+Math.random()*.35,(Math.random()-.5)*1.1);
  m(new T.SphereGeometry(.3,12,10),face,0,1.2,-.8).scale.set(.9,1,1.2);[-1,1].forEach(s=>{m(new T.SphereGeometry(.07,8,6),STD(0xffffff),s*.13,1.3,-1.08);m(new T.BoxGeometry(.22,.08,.12),face,s*.3,1.3,-.7,0,0,s*.4)});m(new T.SphereGeometry(.25,10,8),wool,0,1.5,-.65);
  const legs=[[-.3,-.4],[.3,-.4],[-.3,.4],[.3,.4]].map(([x,z])=>{const l=m(new T.CylinderGeometry(.08,.07,.6,6),face,x,.3,z);return l});g.userData.body=b;g.userData.legs=legs;return g};
MK.eagle=()=>{const g=new T.Group(),m=part(g),br=STD(0x6a4a2a,{roughness:.8}),wh=STD(0xffffff,{roughness:.8}),yl=STD(0xffc21a,{roughness:.5});
  m(new T.SphereGeometry(.45,12,10),br,0,0,0).scale.set(.9,.8,1.6);m(new T.SphereGeometry(.3,12,10),wh,0,.15,-.7);m(new T.ConeGeometry(.1,.3,6),yl,0,.08,-1,-Math.PI/2);[-1,1].forEach(s=>m(new T.SphereGeometry(.05,6,5),STD(0x101010),s*.14,.22,-.88));
  m(new T.BoxGeometry(.6,.06,.5),wh,0,0,.85);const wings=[-1,1].map(s=>{const w=new T.Group();w.position.set(s*.35,.1,0);g.add(w);const wm=part(w);wm(new T.BoxGeometry(1.6,.06,.7),br,s*.8,0,0);wm(new T.BoxGeometry(.8,.05,.5),br,s*1.9,0,.1);return w});
  g.userData.wings=wings;const o=new T.Group();o.add(g);o.userData.wings=wings;g.scale.setScalar(1.4);return o};
MK.storm=()=>{const g=new T.Group(),m=part(g),cm=new T.MeshStandardMaterial({color:0x6a7088,roughness:1,emissive:col(0x8aa0ff),emissiveIntensity:0});
  for(let i=0;i<8;i++){const an=i/8*6.28;m(new T.SphereGeometry(1.1+Math.random()*.5,12,10),cm,Math.cos(an)*1.3,7+Math.random()*.6,Math.sin(an)*1)}m(new T.SphereGeometry(1.6,12,10),cm,0,7.6,0);
  const bolt=new T.Mesh(new T.CylinderGeometry(.12,.12,1,5),new T.MeshBasicMaterial({color:new T.Color(2.6,2.6,3.2)}));bolt.visible=false;scene.add(bolt);
  const pad=new T.Mesh(new T.RingGeometry(1.4,1.9,28),new T.MeshBasicMaterial({color:new T.Color(1.6,1.6,2.8),transparent:true,opacity:.3,side:T.DoubleSide}));pad.rotation.x=-Math.PI/2;pad.position.y=.08;g.add(pad);
  const drops=[];for(let i=0;i<10;i++){const d=new T.Mesh(new T.CylinderGeometry(.02,.02,.4,4),new T.MeshBasicMaterial({color:0xa8c8ff,transparent:true,opacity:.7}));g.add(d);drops.push(d)}
  g.userData.cm=cm;g.userData.bolt=bolt;g.userData.pad=pad;g.userData.drops=drops;return g};
MK.goose=()=>{const g=new T.Group(),b=new T.Group();g.add(b);const m=part(b),gold=STD(0xffd23a,{roughness:.3,metalness:.4,emissive:col(0x6a4a00),emissiveIntensity:.4}),or=STD(0xff8a1a,{roughness:.5});
  m(new T.SphereGeometry(.55,14,12),gold,0,.75,0).scale.set(.9,.85,1.3);m(new T.CylinderGeometry(.12,.16,.7,8),gold,0,1.3,-.5,.3);m(new T.SphereGeometry(.22,12,10),gold,0,1.65,-.62);m(new T.ConeGeometry(.09,.3,6),or,0,1.6,-.88,-Math.PI/2);
  [-1,1].forEach(s=>{m(new T.SphereGeometry(.05,6,5),STD(0x101010),s*.1,1.7,-.75);m(new T.CylinderGeometry(.04,.04,.4,5),or,s*.18,.22,0);m(new T.BoxGeometry(.18,.03,.22),or,s*.18,.02,-.06);m(new T.SphereGeometry(.35,10,8),gold,s*.42,.8,.05).scale.set(.3,.7,1)});
  m(new T.ConeGeometry(.2,.35,6),gold,0,.9,.7,Math.PI/2.5);const crown=m(new T.CylinderGeometry(.14,.12,.12,6,1,true),STD(0xffffff,{metalness:.8,roughness:.1,emissive:col(0xffffff),emissiveIntensity:.2}),0,1.9,-.6);
  const egg=new T.Group();const em=new T.Mesh(new T.SphereGeometry(.4,16,12),new T.MeshStandardMaterial({color:0xffd23a,metalness:.7,roughness:.15,emissive:col(0xffa000),emissiveIntensity:.6}));em.scale.set(.8,1,.8);egg.add(em);
  const eg=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:new T.Color(2.4,1.8,.5),transparent:true,depthWrite:false,blending:T.AdditiveBlending}));eg.scale.setScalar(2.2);egg.add(eg);egg.visible=false;scene.add(egg);
  g.userData.body=b;g.userData.egg=egg;return g};
MK.airship=()=>{const g=new T.Group(),m=part(g),env=STD(0xe84a4a,{roughness:.5}),st=STD(0xffffff,{roughness:.5}),wood=STD(0x8a5a2a,{roughness:.8}),br=STD(0xc8a050,{metalness:.6,roughness:.3});
  m(new T.SphereGeometry(3,22,16),env,0,4,0).scale.set(1,1,2.4);for(let i=0;i<5;i++)m(new T.TorusGeometry(3.02,.1,6,28),st,0,4,-5+i*2.5).scale.set(1,1,1);
  [-1,1].forEach(s=>m(new T.BoxGeometry(.15,2.2,2),env,s*1.6,4.6,6.4,0,0,s*.6));m(new T.BoxGeometry(.15,2.4,2),env,0,6,6.4);
  m(new T.BoxGeometry(2,1.1,4),wood,0,.5,0);m(new T.BoxGeometry(2.2,.15,4.2),br,0,1.05,0);for(let i=0;i<4;i++)m(new T.CylinderGeometry(.04,.04,2.4,4),br,(i%2?1:-1)*.9,2.1,(i<2?-1:1)*1.6);
  const props=[-1,1].map(s=>{const p=new T.Group();p.position.set(s*1.5,.6,2.2);g.add(p);const pm=part(p);pm(new T.BoxGeometry(.12,1.6,.08),wood,0,0,0);pm(new T.SphereGeometry(.14,8,6),br,0,0,0);return p});
  g.userData.props=props;return g};

// ---------- tools 56-63 ----------
TOOLFX.push({c:[3.6,2.4,1.2],w:.4,o:.32},{c:[3.2,3.2,3.2],w:.55,o:.35},{c:[2.4,3,3.6],w:.7,o:.4},{c:[2.6,2.6,3.6],w:.85,o:.42},{c:[3.6,1.6,1.6],w:1,o:.42},{c:[2,2.8,3.6],w:1.2,o:.45},{c:[3.6,3.4,1.6],w:1.6,o:.5},{c:[2.8,3.4,3.6],w:9,o:.55,sky:1});
{const prev=extraTool;extraTool=function(k,m,handle,tip,H){if(k<56||k>63)return prev(k,m,handle,tip,H);const wh=STD(0xffffff,{roughness:.5}),gold=STD(0xffc21a,{metalness:.6,roughness:.25}),bl=STD(0x3a8ae8,{roughness:.4});switch(k){
  case 56:{m(new T.CylinderGeometry(.04,.04,.8,6),STD(0x8a6a4a),0,.3,0);[0xff5a5a,0xffd05a,0x5ad8ff,0x8aff6a].forEach((c,i)=>m(new T.ConeGeometry(.16,.35,3),STD(c,{side:T.DoubleSide}),Math.cos(i*1.57)*.15,.75,Math.sin(i*1.57)*.15,Math.PI/2,0,i*1.57));tip.position.set(0,.75,0);break}
  case 57:{m(new T.CylinderGeometry(.03,.04,.8,6),gold,0,.3,0);for(let i=0;i<5;i++)m(new T.ConeGeometry(.07,.6,5),wh,Math.sin(i)*.06,.85+i*.05,Math.cos(i)*.06,0,0,(i-2)*.15);tip.position.set(0,1.1,0);break}
  case 58:{handle(0x5a7a9a,.45);m(new T.CylinderGeometry(.3,.18,.6,14,1,true),STD(0xd8e8ff,{side:T.DoubleSide}),0,.42,-.3,H);for(let i=0;i<3;i++)m(new T.TorusGeometry(.2+i*.04,.03,6,14),bl,0,.42,-.1-i*.18);tip.position.set(0,.42,-.75);break}
  case 59:{handle(0x6a5a8a,.4);m(new T.ConeGeometry(.28,.7,12,1,true),STD(0xffd23a,{metalness:.5,roughness:.2,side:T.DoubleSide}),0,.5,-.3,H);m(new T.CylinderGeometry(.06,.06,.4,8),gold,0,.5,.1,H);tip.position.set(0,.5,-.7);break}
  case 60:{m(new T.CylinderGeometry(.04,.04,.6,6),STD(0x8a6a4a),0,.2,0);const k2=new T.Shape();k2.moveTo(0,.5);k2.lineTo(.3,0);k2.lineTo(0,-.6);k2.lineTo(-.3,0);k2.lineTo(0,.5);m(new T.ShapeGeometry(k2),STD(0xff5a5a,{side:T.DoubleSide}),0,.95,0);m(new T.BoxGeometry(.6,.02,.02),STD(0x3a2a1a),0,.95,.01);tip.position.set(0,1.3,0);break}
  case 61:{handle(0x3a4a5a,.45);m(new T.CylinderGeometry(.24,.3,.9,14),STD(0xe8f0ff,{metalness:.4,roughness:.3}),0,.45,-.3,H);m(new T.TorusGeometry(.3,.06,8,16),bl,0,.45,-.75);for(let i=0;i<4;i++)m(new T.BoxGeometry(.5,.04,.2),wh,Math.cos(i*1.57)*.28,.45+Math.sin(i*1.57)*.28,-.1,0,0,i*1.57);tip.position.set(0,.45,-1);break}
  case 62:{m(new T.CylinderGeometry(.04,.05,1,8),STD(0x9aa8b8,{metalness:.8,roughness:.2}),0,.4,0);const b=new T.Shape();b.moveTo(0,0);b.lineTo(.15,.25);b.lineTo(.05,.25);b.lineTo(.18,.5);b.lineTo(-.04,.22);b.lineTo(.06,.22);b.lineTo(0,0);m(new T.ExtrudeGeometry(b,{depth:.05,bevelEnabled:false}),sgMat(0xffe85a,1.4),-.08,.9,0);tip.position.set(0,1.3,0);break}
  case 63:{m(new T.CylinderGeometry(.07,.09,.5,10),STD(0x5a6a8a),0,.2,0);for(let i=0;i<4;i++)m(new T.TorusGeometry(.12+i*.07,.035,6,16,Math.PI*1.5),sgMat([0xffffff,0xd8ecff,0xa8d8ff,0x8ac8ff][i],1),0,.6+i*.1,0,Math.PI/2,0,i);tip.position.set(0,.95,0);break}}}}

// ---------- ride theme ----------
RIDE_PAL[7]={0xe2362a:0x3a8ae8,0xffd23a:0xffffff,0x2f9a45:0xe8f0ff,0x247a36:0xc8d8ec,0x2a7ad8:0xffd23a,0xffffff:0xffffff,flame:[2.6,2.8,3.6],pad:[2.2,2.6,3.6]};
RIDEHOOK[7]=(type,g)=>{const wh=STD(0xffffff,{roughness:1}),add=(geo,mat,x,y,z)=>{const q=new T.Mesh(geo,mat);q.position.set(x,y,z);g.add(q)};
  if(type==='kart'){[-1,1].forEach(s=>{add(new T.SphereGeometry(.35,10,8),wh,s*.9,.4,1.1);add(new T.SphereGeometry(.3,10,8),wh,s*.9,.4,-1.1)})}
  if(type==='hover'){for(let i=0;i<6;i++)add(new T.SphereGeometry(.45,10,8),wh,Math.cos(i)*1.1,.1,Math.sin(i)*1.1)}
  if(type==='rocket'){[-1,1].forEach(s=>{const w=new T.Mesh(new T.BoxGeometry(1.2,.05,.4),wh);w.position.set(s*.7,.6,.6);g.add(w)})}};

// ---------- the world ----------
const YSPOT=YA>=0?{storm:[[SB[YA]+26,RIM+12],[SB[YA]+108,RIM+12],[SB[YA]+132,RIM+20]],goose:[[SB[YA]+42,RIM+24],[SB[YA]+120,RIM+30]]}:null;
const YKEEP=YSPOT?[...YSPOT.storm.map(([s,d])=>[s,d,6]),...YSPOT.goose.map(([s,d])=>[s,d,12])]:[];
if(YA>=0){const K=stageKit(YA,YKEEP,YQ),{o,dum,many,inst}=K;seed=1801;
  K.river(0x8ad8ff,0x4aa8e8,.5);
  // floating islands: an upside-down rock cone with a grassy top and a tree or two; some drift above the mesa, some over the canyon
  const isle=(r)=>{const g=new T.Group(),m=part(g);const cone=new T.ConeGeometry(r,r*2.2,9,3);const pa=cone.attributes.position;for(let i=0;i<pa.count;i++){pa.setX(i,pa.getX(i)*(1+(Math.random()-.5)*.25));pa.setZ(i,pa.getZ(i)*(1+(Math.random()-.5)*.25))}cone.computeVertexNormals();
    m(cone,STD(0xb8a890,{roughness:.95,flatShading:true}),0,-r*1.1,0,Math.PI);m(new T.CylinderGeometry(r*1.02,r*1.02,.5,9),STD(0x7ad85a,{roughness:.8,flatShading:true}),0,.05,0);
    for(let i=0;i<Math.floor(r/1.4)+1;i++){const x=(Math.random()-.5)*r,z=(Math.random()-.5)*r;m(new T.CylinderGeometry(.12,.18,1.4,6),STD(0x8a5a2a),x,.9,z);m(new T.IcosahedronGeometry(.8+Math.random()*.4,0),STD([0x5ac84a,0x8ad85a,0xffa8d8][i%3],{flatShading:true}),x,2,z)}
    if(Math.random()<.4){const wf=new T.Mesh(new T.PlaneGeometry(1,r*4),new T.MeshStandardMaterial({color:0xc8ecff,emissive:col(0x5aa8e8),emissiveIntensity:.4,transparent:true,opacity:.7,side:T.DoubleSide}));wf.position.set(r*.9,-r*2,0);wf.rotation.y=Math.PI/2;g.add(wf)}
    scene.add(g);return g};
  for(let i=0;i<16;i++){const r=1.8+rnd()*3.4,over=i%3===0;let x,z;if(over){P2W(K.s0+10+rnd()*(K.s1-K.s0-20),(rnd()-.5)*20,o);x=o.x;z=o.z}else{const p=K.spot(r+4,6,60,rnd()<.35?-1:1);if(!p)continue;x=p.x;z=p.z}
    const g=isle(r);const y=over?LEVEL[YA]+18+rnd()*16:hAt(x,z)+10+rnd()*22;g.position.set(x,y,z);g.rotation.y=rnd()*6;YISLES.push({g,y0:y,ph:rnd()*6,over})}
  // windmills on the mesa
  for(let i=0;i<4;i++){const p=K.spot(4,8,46,1);if(!p)continue;const g=new T.Group();g.position.set(p.x,p.y,p.z);g.rotation.y=Math.atan2(p.nx,p.nz)+Math.PI;scene.add(g);const m=part(g);
    m(new T.CylinderGeometry(1,1.6,7,8),STD(0xf4ece0,{roughness:.8}),0,3.5,0);m(new T.ConeGeometry(1.4,1.6,8),STD(0xd8483a),0,7.8,0);m(new T.BoxGeometry(.6,1,.1),STD(0x5a3a1a),0,.6,-1.5);
    const hub=new T.Group();hub.position.set(0,6.6,-1.3);g.add(hub);for(let k=0;k<4;k++){const bl=new T.Mesh(new T.BoxGeometry(.7,4.2,.08),STD(0xffffff,{roughness:.8}));bl.position.set(0,2.2,0);const arm=new T.Group();arm.rotation.z=k*Math.PI/2;arm.add(bl);hub.add(arm)}YMILLS.push(hub)}
  // puffy clouds along the canyon walls and on the plateaus
  {const cg=merge([0,1,2,3,4].map(i=>{const s=new T.SphereGeometry(1,10,8);s.translate((i-2)*1.2,Math.sin(i)*.3,Math.cos(i*2)*.4);return tint(s,0xffffff)}));
   const L=[];for(let i=0;i<70;i++){const s=K.s0+4+rnd()*(K.s1-K.s0-8),sd=rnd()<.5?1:-1,dd=6+rnd()*20;P2W(s,sd*dd,o);L.push({x:o.x,z:o.z,y:hAt(o.x,o.z)+1})}
   inst(cg,STD(0xffffff,{roughness:1,emissive:col(0xffffff),emissiveIntensity:.25}),L,p=>{const k=1+rnd()*1.6;dum.position.set(p.x,p.y,p.z);dum.rotation.set(0,rnd()*6,0);dum.scale.set(k,k*.6,k)});
   inst(cg,STD(0xffffff,{roughness:1,emissive:col(0xffffff),emissiveIntensity:.25}),many(30,3,4,58),p=>{const k=1+rnd()*1.3;dum.position.set(p.x,p.y+.4,p.z);dum.rotation.set(0,rnd()*6,0);dum.scale.set(k,k*.55,k)})}
  // flowers, rocks, little bushes
  inst(new T.IcosahedronGeometry(.6,0),STD(0xffffff,{flatShading:true}),many(110,.8,2,52),p=>{const k=.5+rnd()*.8;dum.position.set(p.x,p.y+.3*k,p.z);dum.rotation.set(0,rnd()*6,0);dum.scale.set(k,k*.8,k)},[0x5ac84a,0x7ad85a,0xffa8d8,0xfff08a]);
  inst(new T.DodecahedronGeometry(1,0),STD(0xd8d0c4,{roughness:.95,flatShading:true}),many(40,1.6,3,56),p=>{const k=.5+rnd()*1.2;dum.position.set(p.x,p.y+k*.2,p.z);dum.rotation.set(rnd()*3,rnd()*3,rnd()*3);dum.scale.set(k*1.3,k*.7,k)});
  // hot air balloons drifting about, and a rainbow over the far side
  [0xff5a5a,0xffd05a,0x5ad8ff,0x8aff6a].forEach((c,i)=>{const g=new T.Group(),m=part(g);m(new T.SphereGeometry(2.2,16,12),STD(c,{roughness:.5}),0,3,0).scale.set(1,1.15,1);m(new T.ConeGeometry(1.6,1.6,16),STD(c),0,.9,0,Math.PI);m(new T.BoxGeometry(.9,.7,.9),STD(0x8a5a2a),0,-.7,0);
    for(let k=0;k<4;k++)m(new T.CylinderGeometry(.03,.03,1.4,4),STD(0x5a3a1a),(k%2?.4:-.4),-.1,(k<2?.4:-.4));P2W(K.s0+20+i*35,(i%2?-1:1)*(RIM+20+rnd()*20),o);g.position.set(o.x,hAt(o.x,o.z)+22+i*4,o.z);scene.add(g);YBALLS.push({g,y0:g.position.y,ph:i*1.7})});
  {const sp=farSpot(YQ.bridge,0,60),g=new T.Group();g.position.set(sp.x,sp.y-6,sp.z);g.rotation.y=sp.ry+Math.PI/2;scene.add(g);[0xff4a4a,0xff9a3a,0xffe84a,0x5ad84a,0x3a9aff,0x8a5aff].forEach((c,i)=>{const r=new T.Mesh(new T.TorusGeometry(46-i*1.6,.8,6,48,Math.PI),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(1.3),transparent:true,opacity:.55,fog:false,depthWrite:false}));g.add(r)})}
  YWIND=K.drift(160,.5,[0xffffff],18,.55)}
MOODHOOK[6]=w=>{driftMood(YWIND,w)};
STAGETICK.push((dt,px,py,pz)=>{if(!YWIND)return;const p=YWIND.geometry.attributes.position;if(YWIND.visible){YWIND.position.set(px,py-2,pz);for(let i=0;i<p.count;i++){let x=p.getX(i)+dt*9;if(x>30)x-=60;p.setX(i,x)}p.needsUpdate=true}
  const t=timeU.value;YMILLS.forEach((h,i)=>h.rotation.z+=dt*(.8+i*.1));YISLES.forEach(s=>s.g.position.y=s.y0+Math.sin(t*.5+s.ph)*.8);YBALLS.forEach(b=>{b.g.position.y=b.y0+Math.sin(t*.3+b.ph)*2;b.g.rotation.y+=dt*.05})});

// ---------- helpers at work ----------
function skyHelperTick(o,u,id,k,a,st,h,dt,t,here){
  if(id==='sheep'){rimWalk(o,u,k,a,st,h,id,dt,t,here,11,.2,1.1);u.legs.forEach((l,i)=>l.rotation.x=Math.sin(t*8+k+i*1.6)*.4);return}
  if(id==='eagle'){flyAbout(o,u,k,a,dt,t,here,16,.32,tt=>o.userData.wings.forEach((w,i)=>w.rotation.z=(i?-1:1)*Math.sin(tt*3)*.35));return}
  if(id==='storm'){const [ss,sd]=YSPOT.storm[k%3];P2W(ss,sd,RO);o.position.set(RO.x,hAt(RO.x,RO.z),RO.z);if(u.c===undefined){u.c=k*3;u.z=0}
    u.c+=dt*(1+Math.min(1,st.own[A_i(a,id)]/80));const C=16,c=u.c%C,charged=c>11,win=c>11&&c<15.5;u.z=Math.max(0,u.z-dt);
    u.cm.emissiveIntensity=win?(Math.random()<.25?1.4:.3):0;u.cm.color.setHex(win?0x4a4e68:0x6a7088);u.pad.material.opacity=win?.5+Math.sin(t*12)*.3:.12;
    u.drops.forEach((d,i)=>{const f=(t*1.6+i*.37)%1;d.position.set(Math.sin(i*2.3)*1.4,6.2-f*6,Math.cos(i*2.3)*1.1);d.visible=charged});
    u.bolt.visible=u.z>0;
    const zap=(big)=>{const from=new T.Vector3(o.position.x,o.position.y+6.4,o.position.z);P2W(ss,-(RIM*.2),LG1);const to=new T.Vector3(LG1.x,LEVEL[a]+.5,LG1.z);if(big)to.set(o.position.x,o.position.y,o.position.z);
      u.bolt.position.copy(from).add(to).multiplyScalar(.5);u.bolt.scale.set(1,from.distanceTo(to),1);u.bolt.lookAt(to);u.bolt.rotateX(Math.PI/2);u.z=.25;flash(to,big?4:2);boom&&boom()};
    if(here&&!ST.stormTip&&Math.hypot(P.pos.x-o.position.x,P.pos.z-o.position.z)<10){ST.stormTip=1;toast('When a storm cloud crackles, stand right under it to set off a thunderclap!')}
    if(here&&win&&Math.hypot(P.pos.x-o.position.x,P.pos.z-o.position.z)<1.9){zap(true);const whole=helperShare(a,'storm',h)*h.storm.length*25*PM();bonusPay(a,whole,o.position,'THUNDERCLAP!');ST.thunder=(ST.thunder||0)+1;popBurst(a,o.position,ss,18,6);u.c=C*Math.ceil(u.c/C)+.01;return}
    if(c>=15.5&&!u.fired){u.fired=true;if(here){zap(false);popBurst(a,LG1.x!==undefined?new T.Vector3(LG1.x,LEVEL[a]+1,LG1.z):o.position,ss,6,3)}}if(c<11)u.fired=false;return}
  if(id==='goose'){const [gs,gd]=YSPOT.goose[k%2];if(u.ph===undefined){u.ph=k*2;u.lay=8+k*5}u.ph+=dt*.35;P2W(gs+Math.cos(u.ph)*7,gd+Math.sin(u.ph*1.4)*5,RO);const gy=hAt(RO.x,RO.z);
    o.position.set(RO.x,gy+Math.abs(Math.sin(t*6+k))*.08,RO.z);o.rotation.y=-u.ph+Math.PI;u.body.rotation.z=Math.sin(t*6+k)*.1;
    const E=u.egg;if(!E.visible){u.lay-=dt*(1+Math.min(1,st.own[A_i(a,id)]/60));if(u.lay<=0){const an=Math.random()*6.28,r=4+Math.random()*7;P2W(gs+Math.cos(an)*r,Math.max(RIM+4,gd+Math.sin(an)*r),LG1);E.position.set(LG1.x,hAt(LG1.x,LG1.z)+.45,LG1.z);E.visible=true;if(here&&Math.hypot(P.pos.x-o.position.x,P.pos.z-o.position.z)<30)toast(ST.eggTip?'A golden egg was laid nearby!':'The golden goose laid a golden egg! Find it and grab it.');ST.eggTip=1}}
    else{E.rotation.y+=dt*2;E.position.y+=Math.sin(t*3)*.002;if(here&&Math.hypot(P.pos.x-E.position.x,P.pos.z-E.position.z)<1.5){E.visible=false;u.lay=26;const whole=helperShare(a,'goose',h)*h.goose.length*30*PM();bonusPay(a,whole,E.position,'GOLDEN EGG!');ST.egg=(ST.egg||0)+1;ding(true);flash(E.position,3);popBurst(a,E.position,gs,14)}}
    return}
  if(id==='airship'){bigLap(o,u,k,a,dt,t,here,30,Math.PI);u.props.forEach(p=>p.rotation.z+=dt*14);return}}

// ---------- the rainbow bridge and the far side ----------
BSTYLE.sky={sag:-1.6,deck:({at,geo,N,L,ang,pitch})=>{const RC=[0xff4a4a,0xff9a3a,0xffe84a,0x5ad84a,0x3a9aff,0x8a5aff];for(let i=0;i<=N;i++){const t=i/N;RC.forEach((c,j)=>{const p=at(t,(j-2.5)*.55,0);geo(new T.BoxGeometry(.56,.22,L/N*1.02),p.x,p.y,p.z,c,ang,pitch(t))})}},
  extra:({at})=>{const cw=STD(0xffffff,{roughness:1,emissive:col(0xffffff),emissiveIntensity:.3});for(let i=0;i<=14;i++){const t=i/14;[-1,1].forEach(e=>{const p=at(t,e*1.9,-.4);const c=new T.Mesh(new T.SphereGeometry(.55+Math.random()*.3,10,8),cw);c.position.copy(p);c.scale.y=.7;scene.add(c)})}
    for(let i=0;i<=8;i++){const t=i/8;[-1.75,1.75].forEach(e=>{const l=new T.Mesh(new T.SphereGeometry(.14,10,8),new T.MeshBasicMaterial({color:new T.Color(2.4,2.4,2.6)}));l.position.copy(at(t,e,.9));scene.add(l);const p=new T.Mesh(new T.CylinderGeometry(.05,.05,.9,6),STD(0xffffff));p.position.copy(at(t,e,.45));scene.add(p)})}}};
if(YA>=0)QSTAGE.push(()=>{const a=YA;QB[a]=YQ.bridge;QZONE[a]=[SB[a]+4,Math.min(SB[a+1],CEND)-4];QTIPS[a]='Cross the rainbow bridge: a balloon pop and a sliding picture puzzle are waiting';qBridge(a,'sky');
 // balloon pop: 12 balloons float up all over the far side. Pop them all (jump for the high ones) before time runs out.
 const B0=qfp(a,YQ.balloon[0],YQ.balloon[1]),bg=qGroup(B0),bm=part(bg);bm(new T.BoxGeometry(2,1,1.2),STD(0x3a8ae8),0,.6,0);bm(new T.BoxGeometry(2.2,.12,1.4),STD(0xffffff),0,1.15,0);[-1,1].forEach(s=>bm(new T.CylinderGeometry(.35,.35,.15,14),STD(0x2a2a2a),s*.7,.2,.65,Math.PI/2));
 for(let i=0;i<5;i++){const c=[0xff5a5a,0xffd05a,0x5ad8ff,0x8aff6a,0xff8ad8][i];bm(new T.SphereGeometry(.35,12,10),STD(c,{roughness:.3}),(i-2)*.35,2.4+Math.sin(i)*.3,0).scale.set(1,1.2,1);bm(new T.CylinderGeometry(.01,.01,1.2,4),STD(0x5a5a5a),(i-2)*.35,1.7,0)}
 const sign=qLabel('BALLOON POP','#3a8ae8','#ffffff');sign.position.set(0,3.6,.8);bg.add(sign);
 const BAL=[];for(let i=0;i<12;i++){const c=[0xff5a5a,0xffd05a,0x5ad8ff,0x8aff6a,0xff8ad8,0xffffff][i%6],g=new T.Group();const b=new T.Mesh(new T.SphereGeometry(.5,14,12),STD(c,{roughness:.25,emissive:col(c),emissiveIntensity:.3}));b.scale.set(1,1.2,1);g.add(b);
   const s=new T.Mesh(new T.CylinderGeometry(.01,.01,1.4,4),STD(0x6a6a6a));s.position.y=-1.3;g.add(s);g.visible=false;scene.add(g);BAL.push({g,x:0,z:0,y:0,on:false})}
 let BP={on:false,t:0,n:0};Q.dbg.bp=()=>BP;Q.dbg.bal=BAL;
 const start=()=>{BP={on:true,t:60,n:0};BAL.forEach((b,i)=>{const ds=-60+((i*37)%120)+(Math.random()-.5)*8,dd=4+((i*11)%24);const p=qfp(a,ds,dd);b.x=p.x;b.z=p.z;b.y=p.y+1.6+(i%3)*.7;b.on=true;b.g.visible=true;b.g.position.set(b.x,b.y,b.z)});toast('Pop all 12 balloons in 60 seconds! Jump for the high ones.')};
 qAdd(a,B0,3,()=>qDone(a,1)?'':BP.on?`Balloons popped: ${BP.n}/12 · ${Math.ceil(BP.t)}s left`:'<kbd>E</kbd>Release the balloons (pop 12 in 60 seconds)',()=>{if(qDone(a,1)||BP.on)return;start()});
 qTicks.push((dt,t)=>{if(!BP.on)return;BP.t-=dt;BAL.forEach((b,i)=>{if(!b.on)return;b.g.position.y=b.y+Math.sin(t*1.5+i)*.25;
     if(Math.hypot(P.pos.x-b.x,P.pos.z-b.z)<1.3&&Math.abs(P.pos.y+1-b.g.position.y)<1.5){b.on=false;b.g.visible=false;BP.n++;blip(700+BP.n*40,.15);flash(b.g.position,1.5);if(BP.n>=12){BP.on=false;qReward(a,1,'ALL POPPED!')}}});
   if(BP.on&&BP.t<=0){BP.on=false;BAL.forEach(b=>{b.on=false;b.g.visible=false});toast(`Time! ${BP.n} of 12 popped. Try again!`)}});
 // sliding picture: slide the 8 tiles back into place to finish the sky picture
 const S0=qfp(a,YQ.slide[0],YQ.slide[1]),sg=qGroup(S0),sm=part(sg);sm(new T.BoxGeometry(8.4,.3,8.4),STD(0xe8e4d8,{roughness:.9}),0,.1,0);const sign2=qLabel('SKY PICTURE','#3a8ae8','#ffffff');sign2.position.set(0,2.4,-4.6);sign2.rotation.y=Math.PI;sg.add(sign2);
 const pic=document.createElement('canvas');pic.width=pic.height=384;{const x=pic.getContext('2d');const gr=x.createLinearGradient(0,0,0,384);gr.addColorStop(0,'#3a8ae8');gr.addColorStop(1,'#c8ecff');x.fillStyle=gr;x.fillRect(0,0,384,384);x.fillStyle='#ffd84a';x.beginPath();x.arc(290,90,52,0,7);x.fill();
   ['#ff4a4a','#ff9a3a','#ffe84a','#5ad84a','#3a9aff','#8a5aff'].forEach((c,i)=>{x.strokeStyle=c;x.lineWidth=12;x.beginPath();x.arc(150,330,190-i*12,Math.PI,0);x.stroke()});x.fillStyle='#ffffff';[[80,120,40],[120,110,50],[160,125,38],[240,250,44],[290,240,54],[330,258,38]].forEach(([cx,cy,r])=>{x.beginPath();x.arc(cx,cy,r,0,7);x.fill()});
   x.fillStyle='#7ad85a';x.beginPath();x.ellipse(192,384,240,70,0,0,7);x.fill();x.fillStyle='#ffffff';x.font='bold 40px sans-serif';x.fillText('1   2   3',60,40);}
 const TL=[];let gap=8;for(let i=0;i<8;i++){const c=document.createElement('canvas');c.width=c.height=128;c.getContext('2d').drawImage(pic,(i%3)*128,Math.floor(i/3)*128,128,128,0,0,128,128);const x=c.getContext('2d');x.strokeStyle='#2a4a7a';x.lineWidth=6;x.strokeRect(3,3,122,122);
   const m=new T.Mesh(new T.BoxGeometry(2.5,.4,2.5),[STD(0x2a4a7a),STD(0x2a4a7a),new T.MeshStandardMaterial({map:new T.CanvasTexture(c),roughness:.6}),STD(0x2a4a7a),STD(0x2a4a7a),STD(0x2a4a7a)]);sg.add(m);TL.push({m,at:i,home:i,y:0})}
 const posOf=c=>[((c%3)-1)*2.7,.45,(Math.floor(c/3)-1)*2.7];const adj=(c1,c2)=>{const r1=Math.floor(c1/3),r2=Math.floor(c2/3);return(r1===r2&&Math.abs(c1-c2)===1)||Math.abs(c1-c2)===3};
 const slide=i=>{const t=TL[i];if(!adj(t.at,gap))return false;const g0=gap;gap=t.at;t.at=g0;return true};
 {let last=-1;for(let n=0;n<40;n++){const opts=TL.map((t,i)=>i).filter(i=>adj(TL[i].at,gap)&&i!==last);const i=opts[Math.floor(Math.random()*opts.length)];slide(i);last=i}if(TL.every(t=>t.at===t.home)){slide(TL.findIndex(t=>adj(t.at,gap)))}}
 TL.forEach(t=>{const p=posOf(t.at);t.m.position.set(...p)});Q.dbg.skytl=TL;Q.dbg.slide=i=>{if(slide(i)&&TL.every(t=>t.at===t.home)&&!qDone(a,2))qReward(a,2,'PICTURE PERFECT!')};Q.dbg.gap=()=>gap;
 TL.forEach((t,i)=>{const w=t.m.getWorldPosition(new T.Vector3());
   t.it=qAdd(a,w,1.5,()=>qDone(a,2)?'':adj(t.at,gap)?'<kbd>E</kbd>Slide the tile':'',()=>{if(qDone(a,2))return;if(slide(i)){blip(640,.15);if(TL.every(q=>q.at===q.home))qReward(a,2,'PICTURE PERFECT!')}})});
 qAdd(a,S0,6,()=>qDone(a,2)||QNEAR?'':'Slide the tiles into the gap to put the sky picture back together',()=>{});
 qTicks.push((dt)=>{TL.forEach(t=>{const p=posOf(t.at);t.m.position.x+=(p[0]-t.m.position.x)*Math.min(1,dt*10);t.m.position.z+=(p[2]-t.m.position.z)*Math.min(1,dt*10);const v=t.m.getWorldPosition(new T.Vector3());t.it.x=v.x;t.it.z=v.z})})});
