// ================= ALIEN CRATER (stage 9): the end of the spiral, where something landed long ago =================
// Signature helpers: space slime (squish it and it splits into three little blobs) and tractor beam UFOs (step into the beam to float; it pays triple while you're up).
const XA9=AREAS.findIndex(A=>A.alien);
const XQ=XA9>=0?{bridge:SB[XA9]+72,spots:[[-32,15,14],[30,14,7]],catchS:[-32,15],pad:[30,14]}:null;
const aCols=[0x5aff9a,0xa85aff,0x5ad8ff,0xffe85a];
let XMOTE=null,XMOONS=null,XFLOAT=null;

// ---------- helper models ----------
MK.alien=()=>{const g=new T.Group(),b=new T.Group();g.add(b);const m=part(b),sk=STD(0x7ae86a,{roughness:.45}),suit=STD(0xb8c0d0,{metalness:.5,roughness:.3}),bk=STD(0x101018,{roughness:.1});
  m(new T.CylinderGeometry(.35,.4,.8,12),suit,0,.7,0);m(new T.SphereGeometry(.55,16,12),sk,0,1.55,0).scale.set(1,1.1,.95);
  [-1,1].forEach(s=>{m(new T.SphereGeometry(.2,12,10),bk,s*.22,1.6,-.42).scale.set(1,1.4,.6);m(new T.SphereGeometry(.05,6,5),STD(0xffffff),s*.25,1.7,-.52);m(new T.CylinderGeometry(.025,.025,.6,5),sk,s*.25,2.25,0,0,0,-s*.3);m(new T.SphereGeometry(.09,8,6),sgMat(0xffe85a,1.6),s*.34,2.55,0);
    m(new T.CylinderGeometry(.08,.08,.55,6),sk,s*.5,.85,0,0,0,s*.5);m(new T.CylinderGeometry(.1,.1,.35,6),suit,s*.18,.15,0)});
  m(new T.TorusGeometry(.38,.05,6,16),sgMat(0x5ad8ff,1),0,.95,0,Math.PI/2);g.userData.body=b;return g};
MK.drone=()=>{const g=new T.Group(),m=part(g),mt=STD(0xc8d0dc,{metalness:.7,roughness:.25});m(new T.CylinderGeometry(1.2,.4,.4,20),mt,0,0,0);m(new T.CylinderGeometry(.4,1.2,.2,20),mt,0,-.3,0);
  m(new T.SphereGeometry(.55,16,10,0,Math.PI*2,0,Math.PI/2),new T.MeshStandardMaterial({color:0x8affc8,transparent:true,opacity:.6,roughness:0,emissive:col(0x2a8a5a),emissiveIntensity:.5}),0,.15,0);
  const lights=[];for(let i=0;i<6;i++){const l=m(new T.SphereGeometry(.09,8,6),sgMat(aCols[i%4],1.8),Math.cos(i*1.05)*1.15,-.05,Math.sin(i*1.05)*1.15);lights.push(l)}g.userData.lights=lights;return g};
MK.slime=()=>{const g=new T.Group(),c=[0x5aff9a,0xa85aff,0x5ad8ff][Math.floor(Math.random()*3)],mat=new T.MeshStandardMaterial({color:c,roughness:.1,transparent:true,opacity:.85,emissive:col(c),emissiveIntensity:.35});
  const body=new T.Mesh(new T.SphereGeometry(1.3,20,16),mat);body.scale.set(1,.75,1);body.position.y=.9;g.add(body);[-1,1].forEach(s=>{const e=new T.Mesh(new T.SphereGeometry(.2,10,8),STD(0xffffff));e.position.set(s*.4,1.25,-1.05);g.add(e);const p=new T.Mesh(new T.SphereGeometry(.1,8,6),STD(0x101010));p.position.set(s*.42,1.25,-1.22);g.add(p)});
  const minis=[0,1,2].map(()=>{const q=new T.Mesh(new T.SphereGeometry(.55,14,10),mat);q.scale.set(1,.75,1);q.visible=false;scene.add(q);return q});g.userData.sb=body;g.userData.minis=minis;return g};
MK.ufo=()=>{const g=new T.Group(),m=part(g),mt=STD(0x9aa4b4,{metalness:.8,roughness:.2});const top=new T.Group();top.position.y=9;g.add(top);const tm=part(top);
  tm(new T.CylinderGeometry(2.6,.9,.7,24),mt,0,0,0);tm(new T.CylinderGeometry(.9,2.6,.35,24),mt,0,-.5,0);tm(new T.SphereGeometry(1.1,18,12,0,Math.PI*2,0,Math.PI/2),new T.MeshStandardMaterial({color:0xa8ffd8,transparent:true,opacity:.6,roughness:0,emissive:col(0x3aaa7a),emissiveIntensity:.6}),0,.3,0);
  const lights=[];for(let i=0;i<10;i++){lights.push(tm(new T.SphereGeometry(.14,8,6),sgMat(aCols[i%4],2),Math.cos(i*.63)*2.5,-.1,Math.sin(i*.63)*2.5))}
  const beam=new T.Mesh(new T.CylinderGeometry(.8,2,9,24,1,true),new T.MeshBasicMaterial({color:new T.Color(.8,2.4,1.4),transparent:true,opacity:.22,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));beam.position.y=4.3;g.add(beam);
  const ring=new T.Mesh(new T.RingGeometry(1.5,2,30),new T.MeshBasicMaterial({color:new T.Color(1,2.6,1.6),transparent:true,opacity:.5,side:T.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.y=.08;g.add(ring);
  g.userData.top=top;g.userData.beam=beam;g.userData.uring=ring;g.userData.lights=lights;return g};
MK.mother=()=>{const g=new T.Group(),m=part(g),mt=STD(0x6a7488,{metalness:.8,roughness:.25}),dk=STD(0x2a3040,{metalness:.6,roughness:.4});
  m(new T.CylinderGeometry(9,3,2,36),mt,0,0,0);m(new T.CylinderGeometry(3,9,1,36),dk,0,-1.4,0);m(new T.CylinderGeometry(3.5,4.5,1.6,24),mt,0,1.6,0);m(new T.SphereGeometry(2.6,20,12,0,Math.PI*2,0,Math.PI/2),new T.MeshStandardMaterial({color:0xa8ffd8,transparent:true,opacity:.55,emissive:col(0x3aaa7a),emissiveIntensity:.8}),0,2.3,0);
  const ring=new T.Group();g.add(ring);for(let i=0;i<24;i++){const l=new T.Mesh(new T.SphereGeometry(.28,8,6),sgMat(aCols[i%4],2.2));l.position.set(Math.cos(i*.26)*8.6,-.3,Math.sin(i*.26)*8.6);ring.add(l)}
  for(let i=0;i<6;i++)m(new T.CylinderGeometry(.6,.6,.2,12),sgMat(0x5aff9a,1.4),Math.cos(i*1.05)*5,-1.95,Math.sin(i*1.05)*5);g.userData.mring=ring;return g};

// ---------- tools 64-71 ----------
TOOLFX.push({c:[1.4,3.6,2],w:.4,o:.32},{c:[2.6,1.4,3.6],w:.55,o:.35},{c:[3.6,1.2,1.4],w:.7,o:.4},{c:[1.4,3,3.6],w:.85,o:.42},{c:[3,1.4,3.6],w:1,o:.42},{c:[1.6,3.6,1.6],w:1.2,o:.45},{c:[3.6,3,3.6],w:1.6,o:.5},{c:[3.6,3.6,2],w:9,o:.55,sky:1});
{const prev=extraTool;extraTool=function(k,m,handle,tip,H){if(k<64||k>71)return prev(k,m,handle,tip,H);const mt=STD(0xc8d0dc,{metalness:.7,roughness:.25}),dk=STD(0x2a3040,{metalness:.5,roughness:.4});switch(k){
  case 64:{handle(0x3a4458,.45);m(new T.CylinderGeometry(.08,.12,.5,10),mt,0,.4,-.2,H);m(new T.SphereGeometry(.1,10,8),sgMat(0x5aff9a,2),0,.4,-.48);tip.position.set(0,.4,-.55);break}
  case 65:{m(new T.CylinderGeometry(.04,.04,.9,8),mt,0,.35,0);m(new T.ConeGeometry(.1,.3,8),mt,0,.95,0);m(new T.TorusGeometry(.14,.03,6,14),sgMat(0xa85aff,1.6),0,.75,0,Math.PI/2);tip.position.set(0,1.1,0);break}
  case 66:{handle(0x2a3040,.45);m(new T.BoxGeometry(.3,.3,.7),mt,0,.42,-.15);m(new T.CylinderGeometry(.06,.06,.5,8),dk,0,.42,-.7,H);[-1,1].forEach(s=>m(new T.BoxGeometry(.05,.25,.3),sgMat(0xff5a5a,1.4),s*.17,.42,-.1));tip.position.set(0,.42,-1);break}
  case 67:{handle(0x3a4458,.4);for(let i=0;i<3;i++)m(new T.TorusGeometry(.12+i*.08,.03,6,18),sgMat(0x5ad8ff,1.4),0,.5,-.2-i*.12);tip.position.set(0,.5,-.6);break}
  case 68:{m(new T.BoxGeometry(.4,.35,.45),mt,0,.25,0);for(let i=0;i<4;i++)m(new T.CylinderGeometry(.05,.05,.25,6),mt,(i-1.5)*.1,.55,-.15);m(new T.SphereGeometry(.12,10,8),sgMat(0xa85aff,2),0,.25,-.25);tip.position.set(0,.3,-.3);break}
  case 69:{handle(0x2a3040,.45);m(new T.CylinderGeometry(.24,.3,.9,14),dk,0,.45,-.3,H);for(let i=0;i<3;i++)m(new T.TorusGeometry(.28,.05,8,16),sgMat(0x5aff9a,1.6),0,.45,-.1-i*.25);tip.position.set(0,.45,-1);break}
  case 70:{m(new T.CylinderGeometry(.04,.05,.9,8),STD(0x1a1a2a,{metalness:.8,roughness:.2}),0,.35,0);m(new T.OctahedronGeometry(.18,0),sgMat(0xffffff,2.4),0,.95,0);for(let i=0;i<3;i++)m(new T.TorusGeometry(.26,.02,6,16),sgMat(aCols[i],1.6),0,.95,0,i*1,i*.7,0);tip.position.set(0,.95,0);break}
  case 71:{m(new T.CylinderGeometry(.07,.09,.5,10),dk,0,.2,0);m(new T.SphereGeometry(.22,14,10),sgMat(0xffe85a,2.6),0,.7,0);for(let i=0;i<8;i++)m(new T.ConeGeometry(.04,.3,5),sgMat(0xff9a3a,2),Math.cos(i*.79)*.3,.7+Math.sin(i*.79)*.3,0,0,0,-i*.79+Math.PI/2);tip.position.set(0,.7,0);break}}}}

// ---------- ride theme ----------
RIDE_PAL[8]={0xe2362a:0x5aff9a,0xffd23a:0xa85aff,0x2f9a45:0x6a7488,0x247a36:0x4a5468,0x2a7ad8:0x5ad8ff,0xffffff:0xd8e0ec,flame:[1,3.6,2],pad:[1.4,3.4,2.2]};
RIDEHOOK[8]=(type,g)=>{const add=(geo,mat,x,y,z,rx)=>{const q=new T.Mesh(geo,mat);q.position.set(x,y,z);q.rotation.x=rx||0;g.add(q)};
  if(type==='kart'){[-1,1].forEach(s=>add(new T.CylinderGeometry(.03,.03,.9,5),STD(0xc8d0dc),s*.4,1.5,1.2));[-1,1].forEach(s=>add(new T.SphereGeometry(.1,8,6),sgMat(0x5aff9a,2),s*.4,1.95,1.2))}
  if(type==='hover'){add(new T.TorusGeometry(1.3,.08,8,28),sgMat(0x5aff9a,1.8),0,.2,0,Math.PI/2)}
  if(type==='rocket'){add(new T.TorusGeometry(.7,.06,8,20),sgMat(0xa85aff,1.8),0,.85,.4,0)}};

// ---------- the world ----------
const XSPOT=XA9>=0?{slime:[[SB[XA9]+22,RIM+18],[SB[XA9]+48,RIM+26],[SB[XA9]+116,RIM+20],[SB[XA9]+134,RIM+16]],ufo:[[SB[XA9]+30,RIM+8],[SB[XA9]+104,RIM+8],[SB[XA9]+128,RIM+26]]}:null;
const XKEEP=XSPOT?[...XSPOT.slime.map(([s,d])=>[s,d,7]),...XSPOT.ufo.map(([s,d])=>[s,d,6])]:[];
if(XA9>=0){const K=stageKit(XA9,XKEEP,XQ),{o,dum,many,inst}=K;seed=1901;
  K.river(0x3aff8a,0x1aaa5a,1);
  // glowing bulb plants: a stalk with a glowing ball on top
  {const st=new T.CylinderGeometry(.06,.1,1.6,6);st.translate(0,.8,0);const bulb=new T.SphereGeometry(.32,10,8);bulb.translate(0,1.75,0);const L=many(120,.7,2,48);
   inst(st,STD(0x3a5a4a,{roughness:.7}),L,p=>{const k=.7+rnd()*1.3;p.k=k;dum.position.set(p.x,p.y-.05,p.z);dum.rotation.set((rnd()-.5)*.3,rnd()*6,(rnd()-.5)*.3);p.r=dum.rotation.clone();dum.scale.set(k,k,k)});
   inst(bulb,sgMat(0xffffff,1.1,{flatShading:false,roughness:.2}),L,p=>{dum.position.set(p.x,p.y-.05,p.z);dum.rotation.copy(p.r);dum.scale.set(p.k,p.k,p.k)},aCols)}
  // tentacle plants (curled cones), green crystals, glowing-spotted rocks
  {const G=[];for(let i=0;i<5;i++){const c=new T.ConeGeometry(.18,2.2,6);c.translate(0,1.1,0);c.rotateZ(.4);c.rotateY(i*1.26);G.push(tint(c,0xffffff))}const tg=merge(G);
   inst(tg,STD(0xffffff,{roughness:.5,flatShading:true}),many(70,1,2,46),p=>{const k=.6+rnd()*.9;dum.position.set(p.x,p.y-.1,p.z);dum.rotation.set(0,rnd()*6,0);dum.scale.set(k,k,k)},[0x8a3ad8,0x3aa86a,0xd83a8a,0x3a8ad8])}
  inst(crysGeo(2.6,.4),sgMat(0xffffff,.7),many(50,1.4,3,50),p=>{const k=.5+rnd()*1.2;dum.position.set(p.x,p.y-.2,p.z);dum.rotation.set((rnd()-.5)*.6,rnd()*6,(rnd()-.5)*.6);dum.scale.set(k,k,k)},[0x5aff9a,0x3ad8a8,0x8aff5a]);
  {const L=[];for(let i=0;i<80;i++){const s=K.s0+4+rnd()*(K.s1-K.s0-8),sd=rnd()<.5?1:-1,dd=9+rnd()*17;P2W(s,sd*dd,o);L.push({x:o.x,z:o.z,y:hAt(o.x,o.z),nx:o.nx*sd,nz:o.nz*sd})}
   inst(crysGeo(1.4,.22),sgMat(0xffffff,.9),L,p=>{const k=.6+rnd()*.9;dum.position.set(p.x,p.y,p.z);dum.rotation.set(-p.nz*.6,rnd()*6,p.nx*.6);dum.scale.set(k,k,k)},[0x5aff9a,0xa85aff])}
  inst(new T.DodecahedronGeometry(1,0),STD(0x3a3848,{roughness:.9,flatShading:true}),many(60,1.6,3,56),p=>{const k=.6+rnd()*1.4;dum.position.set(p.x,p.y+k*.2,p.z);dum.rotation.set(rnd()*3,rnd()*3,rnd()*3);dum.scale.set(k*1.3,k*.7,k)});
  // little craters on the plateaus
  {const rg=new T.TorusGeometry(2,.45,6,18);rg.rotateX(Math.PI/2);inst(rg,STD(0x4a4a5a,{roughness:.95,flatShading:true}),many(24,3,4,56),p=>{const k=.6+rnd()*1.2;dum.position.set(p.x,p.y,p.z);dum.rotation.set(0,rnd()*6,0);dum.scale.set(k,k*.6,k)})}
  // radio dishes on the mesa
  for(let i=0;i<3;i++){const p=K.spot(3,10,48,1);if(!p)continue;const g=new T.Group();g.position.set(p.x,p.y,p.z);g.rotation.y=rnd()*6;scene.add(g);const m=part(g),mt=STD(0xd8dce4,{metalness:.5,roughness:.35});
    m(new T.CylinderGeometry(.3,.5,4,8),mt,0,2,0);const d=m(new T.SphereGeometry(2.4,20,10,0,Math.PI*2,0,Math.PI/3.2),new T.MeshStandardMaterial({color:0xe8ecf4,metalness:.4,roughness:.3,side:T.DoubleSide}),0,4.6,0,-2.2);m(new T.CylinderGeometry(.04,.04,2,5),mt,0,5,.9,-.9);m(new T.SphereGeometry(.15,8,6),sgMat(0xff5a5a,2),0,5.8,1.6)}
  // a crashed saucer on the far side, half buried, smoking
  {const sp=farSpot(XQ.bridge,2,40),g=new T.Group();g.position.set(sp.x,hAt(sp.x,sp.z)-1.6,sp.z);g.rotation.set(.22,sp.ry,.14);scene.add(g);const m=part(g),mt=STD(0x8a94a4,{metalness:.8,roughness:.3});
    m(new T.CylinderGeometry(7,2.5,1.8,30),mt,0,1,0);m(new T.CylinderGeometry(2.5,7,.8,30),STD(0x4a5060,{metalness:.6}),0,-.2,0);m(new T.SphereGeometry(2.4,18,10,0,Math.PI*2,0,Math.PI/2),new T.MeshStandardMaterial({color:0x8affc8,transparent:true,opacity:.5,emissive:col(0x2a8a5a),emissiveIntensity:.8}),0,1.8,0);
    for(let i=0;i<12;i++)m(new T.SphereGeometry(.25,8,6),sgMat(i%3?0x5aff9a:0xff5a5a,i%4?1.6:.2),Math.cos(i*.52)*6.6,.8,Math.sin(i*.52)*6.6)}
  // two big moons and a ringed planet in the sky
  {XMOONS=new T.Group();scene.add(XMOONS);const sp=farSpot(XQ.bridge,0,300);const mk=(r,c,x,y,z)=>{const s=new T.Mesh(new T.SphereGeometry(r,24,18),new T.MeshBasicMaterial({color:c,fog:false}));s.position.set(x,y,z);XMOONS.add(s);return s};
   XMOONS.position.set(sp.x,0,sp.z);mk(26,0xc8f0d8,-60,150,0);mk(14,0xe8c8ff,70,110,40);const pl=mk(34,0x8a6ad8,10,230,-80);const ring=new T.Mesh(new T.RingGeometry(44,62,48),new T.MeshBasicMaterial({color:0xd8c8ff,transparent:true,opacity:.6,side:T.DoubleSide,fog:false}));ring.position.copy(pl.position);ring.rotation.set(1.2,.3,0);XMOONS.add(ring);XMOONS.visible=false}
  XMOTE=K.drift(200,.4,[0x5aff9a,0xa85aff,0x5ad8ff],16,.9)}
MOODHOOK[7]=w=>{driftMood(XMOTE,w);if(XMOONS)XMOONS.visible=w>.05};
STAGETICK.push((dt,px,py,pz)=>{driftTick(XMOTE,dt,px,py,pz,.5,.6)});

// ---------- helpers at work ----------
function alienHelperTick(o,u,id,k,a,st,h,dt,t,here){
  if(id==='alien'){rimWalk(o,u,k,a,st,h,id,dt,t,here,12,.5,1.2);o.position.y+=Math.abs(Math.sin(t*4+k))*.3;return}
  if(id==='drone'){flyAbout(o,u,k,a,dt,t,here,12,.45);o.rotation.y=t*2+k;u.lights.forEach((l,i)=>l.visible=((t*6+i)|0)%3!==0);return}
  if(id==='slime'){const [ss,sd]=XSPOT.slime[k%4];if(u.ph===undefined){u.ph=k;u.split=0}u.ph+=dt*.4;u.split=Math.max(0,u.split-dt);P2W(ss+Math.cos(u.ph)*3,sd+Math.sin(u.ph*1.3)*2,RO);const gy=hAt(RO.x,RO.z);
    o.position.set(RO.x,gy,RO.z);o.rotation.y=-u.ph;const wob=Math.sin(t*3+k);const on=u.split>0;u.sb.visible=!on;o.children.forEach(c=>{if(c!==u.sb)c.visible=!on});u.sb.scale.set(1+wob*.08,.75-wob*.06,1+wob*.08);
    u.minis.forEach((q,i)=>{q.visible=on;if(on){const f=Math.min(1,(15-u.split)/1.2),an=i*2.09+u.ph,r=f*4.5;q.position.set(RO.x+Math.cos(an)*r,gy+.45+Math.abs(Math.sin(t*6+i))*1.2*f,RO.z+Math.sin(an)*r);
      if(u.split>1.5&&Math.random()<dt*1.2&&here){popBurst(a,q.position,ss,3,3)}}});
    if(here&&!ST.slimeTip&&Math.hypot(P.pos.x-o.position.x,P.pos.z-o.position.z)<10){ST.slimeTip=1;toast('Squish a space slime to split it into three popcorn-bursting blobs!')}
    if(here&&!on&&Math.hypot(P.pos.x-o.position.x,P.pos.z-o.position.z)<2){u.split=15;const whole=helperShare(a,'slime',h)*h.slime.length*25*PM();bonusPay(a,whole,o.position,'SQUISH!');ST.squish=(ST.squish||0)+1;tone('sine',300,90,.25,.3);flash(o.position,2);popBurst(a,o.position,ss,12,4)}
    return}
  if(id==='ufo'){const [us,ud]=XSPOT.ufo[k%3];P2W(us,ud,RO);const gy=hAt(RO.x,RO.z);o.position.set(RO.x,gy,RO.z);if(u.lift===undefined){u.lift=0;u.cool=0}
    u.top.position.y=9+Math.sin(t*1.2+k)*.4;u.top.rotation.y+=dt*.8;u.lights.forEach((l,i)=>l.visible=((t*5+i)|0)%2===0);u.cool=Math.max(0,u.cool-dt);const ready=u.cool<=0&&u.lift<=0;
    u.beam.material.opacity=ready?.2+Math.sin(t*5)*.06:u.lift>0?.45:.05;u.uring.material.opacity=ready?.5:.1;
    if(here&&!ST.ufoTip&&Math.hypot(P.pos.x-o.position.x,P.pos.z-o.position.z)<10){ST.ufoTip=1;toast('Step into a UFO\'s tractor beam to float. It pays triple while you\'re up!')}
    if(here&&ready&&Math.hypot(P.pos.x-o.position.x,P.pos.z-o.position.z)<1.8){u.lift=7;ST.beam=(ST.beam||0)+1;tone('sine',200,900,1.2,.2)}
    if(u.lift>0){u.lift-=dt;const up=Math.min(1,(7-u.lift)/1.5),y=gy+up*6+Math.sin(t*3)*.2;if(here){P.pos.x+=(o.position.x-P.pos.x)*Math.min(1,dt*3);P.pos.z+=(o.position.z-P.pos.z)*Math.min(1,dt*3);P.pos.y=y;P.vel.set(0,0,0);P.onGround=false
      const whole=helperShare(a,'ufo',h)*3*dt*PM();yetiPay(a,whole);u.acc=(u.acc||0)+whole;if((u.accT=(u.accT||0)+dt)>1.2){const sp=screenOf(YV.copy(o.position).add(AV2.set(0,8,0)));if(sp)floatAt(sp.x,sp.y,'+'+fmt(u.acc));u.acc=0;u.accT=0}
      if(Math.random()<dt*20)spawnPop(new T.Vector3(o.position.x,y+1,o.position.z),new T.Vector3((Math.random()-.5)*6,2,(Math.random()-.5)*6),1.1)}
      if(u.lift<=0){u.cool=22}}
    return}
  if(id==='mother'){bigLap(o,u,k,a,dt,t,here,36,0);o.rotation.y=t*.15;u.mring.rotation.y=-t*.6;return}}

// ---------- the energy bridge and the far side ----------
BSTYLE.energy={sag:-.8,deck:({at,seg,geo,N,L,ang,pitch})=>{for(let i=0;i<N;i++){const t0=i/N,t1=(i+1)/N;[-1.5,1.5].forEach(e=>seg(at(t0,e,-.15),at(t1,e,-.15),.25,.3,0x4a5468))}for(let i=0;i<=N;i+=4){const p=at(i/N,0,-.35);geo(new T.BoxGeometry(3.4,.2,.4),p.x,p.y,p.z,0x3a4458,ang,pitch(i/N))}},
  extra:({at,L,ang,pitch})=>{const N=40,G=[],dm=new T.Object3D();for(let i=0;i<=N;i++){const t=i/N,p=at(t,0,0),g=new T.BoxGeometry(2.9,.12,L/N*.96);dm.position.copy(p);dm.rotation.set(pitch(t),ang,0,'YXZ');dm.updateMatrix();g.applyMatrix4(dm.matrix);G.push(g)}
    const deck=new T.Mesh(merge(G),new T.MeshStandardMaterial({color:0x5aff9a,transparent:true,opacity:.45,emissive:col(0x2aaa6a),emissiveIntensity:.9,roughness:.1}));scene.add(deck);
    for(let i=0;i<N;i++)[-1.55,1.55].forEach(e=>{const p1=at(i/N,e,.95),p2=at((i+1)/N,e,.95);const r=new T.Mesh(new T.CylinderGeometry(.05,.05,p1.distanceTo(p2),5),new T.MeshBasicMaterial({color:new T.Color(1.2,3,1.8)}));r.position.copy(p1).add(p2).multiplyScalar(.5);r.lookAt(p2);r.rotateX(Math.PI/2);scene.add(r)});
    for(let i=0;i<=8;i++){const t=i/8;[-1.55,1.55].forEach(e=>{const p=new T.Mesh(new T.CylinderGeometry(.08,.1,1,6),STD(0x8a94a4,{metalness:.7}));p.position.copy(at(t,e,.45));scene.add(p)})}}};
if(XA9>=0)QSTAGE.push(()=>{const a=XA9;QB[a]=XQ.bridge;QZONE[a]=[SB[a]+4,Math.min(SB[a+1],CEND)-4];QTIPS[a]='Cross the energy bridge: little aliens escaped their ship, and a strange keypad wants a code';qBridge(a,'energy');
 // catch the escaped blorbs: four little aliens run from you. Corner them and grab them to send them home.
 const C0=qfp(a,XQ.catchS[0],XQ.catchS[1]),cg=qGroup(C0),cm=part(cg);cm(new T.CylinderGeometry(1.8,2,.3,20),STD(0x8a94a4,{metalness:.7}),0,.15,0);const pad=cm(new T.CircleGeometry(1.5,24),new T.MeshBasicMaterial({color:new T.Color(1,2.6,1.6)}),0,.32,0,-Math.PI/2);
 const sign=qLabel('CATCH THE BLORBS','#0a1a14','#5aff9a');sign.position.set(0,2.6,1.6);cg.add(sign);
 const BL=[0x5aff9a,0xa85aff,0x5ad8ff,0xffe85a].map((c,i)=>{const g=new T.Group(),b=new T.Mesh(new T.SphereGeometry(.45,14,10),new T.MeshStandardMaterial({color:c,emissive:col(c),emissiveIntensity:.5,roughness:.2}));b.scale.set(1,.8,1);b.position.y=.4;g.add(b);
   [-1,1].forEach(s=>{const e=new T.Mesh(new T.SphereGeometry(.1,8,6),STD(0x101010));e.position.set(s*.16,.55,-.38);g.add(e);const an=new T.Mesh(new T.CylinderGeometry(.02,.02,.4,4),STD(c));an.position.set(s*.15,.9,0);an.rotation.z=-s*.3;g.add(an)});scene.add(g);
   const an=i/4*6.28,p=qfp(a,XQ.catchS[0]+Math.cos(an)*12,Math.max(4,Math.min(27,XQ.catchS[1]+Math.sin(an)*9)));return{g,x:p.x,z:p.z,st:'run',vx:0,vz:0,t:0}});
 Q.dbg.bl=BL;let got=0;
 qAdd(a,C0,3,()=>qDone(a,1)?'':got?`Blorbs caught: ${got}/4`:'Four little aliens escaped! Catch them all',()=>{});
 qTicks.push((dt,t)=>{BL.forEach((b,i)=>{if(qDone(a,1)||b.st==='home'){b.g.position.set(C0.x+Math.cos(i*1.57+t)*1,C0.y+.3+Math.abs(Math.sin(t*4+i))*.3,C0.z+Math.sin(i*1.57+t)*1);return}
     const dx=b.x-P.pos.x,dz=b.z-P.pos.z,d=Math.hypot(dx,dz);b.t-=dt;
     if(d<8&&curA===a){const sp=4.6;let nx=b.x+dx/d*sp*dt+Math.sin(t*3+i)*dt*2,nz=b.z+dz/d*sp*dt+Math.cos(t*2.6+i)*dt*2;if(!legal(nx,nz)||W2P(nx,nz).d>-(RIM+2)){nx=b.x+dz/d*sp*dt*(i%2?1:-1);nz=b.z-dx/d*sp*dt*(i%2?1:-1)}if(legal(nx,nz)&&W2P(nx,nz).d<=-(RIM+2)){b.x=nx;b.z=nz}}
     else if(b.t<0){b.t=1+Math.random()*2;b.vx=(Math.random()-.5)*2;b.vz=(Math.random()-.5)*2}else{const nx=b.x+b.vx*dt,nz=b.z+b.vz*dt;if(legal(nx,nz)&&W2P(nx,nz).d<=-(RIM+2)){b.x=nx;b.z=nz}}
     b.g.position.set(b.x,hAt(b.x,b.z)+Math.abs(Math.sin(t*9+i))*.4,b.z);b.g.rotation.y=Math.atan2(dx,dz)+Math.PI;
     if(d<1.3){b.st='home';got++;blip(800+got*80,.2);flash(b.g.position,2);if(got>=4)qReward(a,1,'ALL BLORBS HOME!');else toast(`Got one! ${got}/4 blorbs caught`)}})});
 // the alien keypad: four pillars show glyphs with glowing dots. Press the glyphs in order of their dots, fewest first.
 const K0=qfp(a,XQ.pad[0],XQ.pad[1]),kg=qGroup(K0),km=part(kg);km(new T.BoxGeometry(4.2,1.2,.6),STD(0x3a4458,{metalness:.5}),0,.6,0);const sign2=qLabel('ALIEN KEYPAD','#0a1a14','#a85aff');sign2.position.set(0,2.6,.35);kg.add(sign2);
 const glyph=(n,c)=>{const cv=document.createElement('canvas');cv.width=cv.height=128;const x=cv.getContext('2d');x.fillStyle='#0a1410';x.fillRect(0,0,128,128);x.strokeStyle=c;x.lineWidth=9;x.lineCap='round';x.beginPath();
   [[[30,30,98,98],[98,30,30,98]],[[64,20,64,108],[30,64,98,64],[40,30,88,30]],[[30,100,64,25],[64,25,98,100],[42,72,86,72]],[[30,30,30,98],[30,64,98,30],[30,64,98,98]],[[64,64,40,0]],[[30,40,98,40],[30,88,98,88],[64,40,64,88]]][n].forEach(sg=>{if(sg.length===4){x.moveTo(sg[0],sg[1]);x.lineTo(sg[2],sg[3])}else{x.moveTo(sg[0]+sg[2],sg[1]);x.arc(sg[0],sg[1],sg[2],0,7)}});x.stroke();return new T.CanvasTexture(cv)};
 const order=[0,1,2,3,4,5].sort(()=>Math.random()-.5).slice(0,4);const KEYS=[];
 [0,1,2,3,4,5].forEach((gl,i)=>{const b=km(new T.BoxGeometry(.55,.55,.18),new T.MeshStandardMaterial({map:glyph(gl,'#5aff9a'),emissive:col(0x5aff9a),emissiveIntensity:0}),(i-2.5)*.66,.78,.36);const w=new T.Vector3((i-2.5)*.66,0,.9);kg.localToWorld(w);KEYS.push({gl,b,x:w.x,z:w.z})});
 order.forEach((gl,j)=>{const ds=XQ.pad[0]+[-14,-6,8,16][j],dd=XQ.pad[1]+[8,13,10,6][j];const p=qfp(a,ds,dd),g=qGroup(p),m=part(g);m(new T.BoxGeometry(1.2,3.2,1.2),STD(0x2a2e3a,{roughness:.8,flatShading:true}),0,1.6,0);
   const face=new T.Mesh(new T.PlaneGeometry(.9,.9),new T.MeshBasicMaterial({map:glyph(gl,'#a85aff')}));face.position.set(0,2.4,.61);g.add(face);const n=[3,1,4,2][j];for(let d=0;d<n;d++)m(new T.SphereGeometry(.1,8,6),sgMat(0x5aff9a,2),(d-(n-1)/2)*.24,1.6,.62)});
 const want=order.map((gl,j)=>({gl,n:[3,1,4,2][j]})).sort((p,q)=>p.n-q.n).map(p=>p.gl);let typed=[];Q.dbg.kwant=want;
 const press=gl=>{if(qDone(a,2))return;typed.push(gl);const k=KEYS.find(q=>q.gl===gl);k.b.material.emissiveIntensity=1.2;blip(500+typed.length*120,.15);
   if(typed[typed.length-1]!==want[typed.length-1]){tone('sawtooth',160,90,.3,.25);toast('Wrong code! The keypad resets.');typed=[];setTimeout(()=>KEYS.forEach(q=>q.b.material.emissiveIntensity=0),400);return}
   if(typed.length===want.length){qReward(a,2,'ACCESS GRANTED!')}};Q.dbg.kpress=press;
 KEYS.forEach(k=>qAdd(a,k,.6,()=>qDone(a,2)?'':'<kbd>E</kbd>Press the glyph',()=>press(k.gl)));
 qAdd(a,K0,7,()=>qDone(a,2)||QNEAR?'':'Find the four glyph pillars nearby. Press their glyphs in order of their glowing dots, fewest first',()=>{});
 qTicks.push((dt,t)=>{if(qDone(a,2))KEYS.forEach((k,i)=>k.b.material.emissiveIntensity=.8+Math.sin(t*4+i)*.3)})});
