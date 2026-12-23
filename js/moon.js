// ================= THE MOON (finale): the FBI recruits you to fill a canyon on the Moon and save the world =================
// The Moon is its own canyon far from Earth. From it you can see Earth, with the popcorn spiral on it.
// Signature helpers: the moon cow (bump it and it leaps over the canyon into a popcorn explosion) and lunar landers (reach one before it takes off to unload a bonus).
const MA=MOONI;
const MQ=MA>=0?{bridge:SB[MA]+150,spots:[[-40,15,14],[34,14,8]],golf:[-40,12],phase:[34,14]}:null;
const MCR=[];   // craters: [x,z,r,depth]
if(MA>=0){seed=2001;const home=P2W(SB[MA]+AREAS[MA].standS,RIM+20,{});for(let i=0;i<60&&MCR.length<26;i++){const s=SB[MA]+rnd()*(MEND-SB[MA]),side=rnd()<.6?1:-1,dd=RIM+14+rnd()*(side>0?110:60);const p=P2W(s,side*dd,{});
  if(Math.hypot(p.x-home.x,p.z-home.z)<70)continue;if(side<0&&Math.abs(s-MQ.bridge)<70&&dd<RIM+40)continue;MCR.push([p.x,p.z,5+rnd()*12,1+rnd()*2.4])}}
function moonH(x,z,d){let h=0;for(const c of MCR){const q=Math.hypot(x-c[0],z-c[1])/c[2];if(q<1)h-=c[3]*(1-q*q)-c[3]*.25;else if(q<1.45)h+=c[3]*.25*Math.sin((q-1)/.45*Math.PI)}return h}
let MEARTH=null,MSTARS=false,MDUST=null;
const mPal=[0x8a8a90,0x7a7a80,0x9a9aa0,0x6a6a70];

// ---------- helper models ----------
const suitM=STD(0xf4f4f0,{roughness:.6}),visorM=new T.MeshStandardMaterial({color:0xffc21a,metalness:.9,roughness:.1,emissive:col(0x6a4a00),emissiveIntensity:.4});
MK.astro=()=>{const g=new T.Group(),b=new T.Group();g.add(b);const m=part(b);m(new T.CylinderGeometry(.45,.5,1,12),suitM,0,.95,0);m(new T.SphereGeometry(.42,16,12),suitM,0,1.75,0);m(new T.SphereGeometry(.3,14,10),visorM,0,1.78,-.2).scale.set(1,.8,.6);
  m(new T.BoxGeometry(.7,.8,.35),STD(0xd8d8d0),0,1.1,.4);m(new T.BoxGeometry(.2,.15,.05),STD(0xe84a3a),.15,1.25,-.5);[-1,1].forEach(s=>{m(new T.CylinderGeometry(.13,.12,.7,8),suitM,s*.6,1.05,0,0,0,s*.3);m(new T.CylinderGeometry(.16,.15,.6,8),suitM,s*.2,.3,0);m(new T.BoxGeometry(.25,.15,.38),STD(0x5a5a62),s*.2,.05,-.05)});
  m(new T.CylinderGeometry(.03,.03,.6,5),STD(0x9a9aa0),.25,2.3,.25);g.userData.body=b;return g};
MK.sat=()=>{const g=new T.Group(),m=part(g),gold=STD(0xffc21a,{metalness:.8,roughness:.25}),pan=new T.MeshStandardMaterial({color:0x2a3a8a,metalness:.5,roughness:.3,emissive:col(0x0a1a4a),emissiveIntensity:.5});
  m(new T.BoxGeometry(1,1,1.4),gold,0,0,0);[-1,1].forEach(s=>{m(new T.BoxGeometry(2.6,.05,1),pan,s*1.9,0,0);m(new T.CylinderGeometry(.04,.04,.6,5),STD(0xc8c8d0),s*.7,0,0,0,0,Math.PI/2)});
  m(new T.SphereGeometry(.6,14,8,0,Math.PI*2,0,Math.PI/2.5),STD(0xe8e8ec,{side:T.DoubleSide}),0,-.6,-.4,Math.PI);m(new T.CylinderGeometry(.03,.03,.9,5),STD(0xc8c8d0),0,.8,0);m(new T.SphereGeometry(.08,8,6),sgMat(0xff5a5a,2),0,1.25,0);return g};
MK.cow=()=>{const g=new T.Group(),b=new T.Group();g.add(b);const m=part(b),wh=STD(0xffffff,{roughness:.8}),bk=STD(0x1a1a1a,{roughness:.8}),pk=STD(0xffb0c0,{roughness:.6});
  m(new T.BoxGeometry(1.1,1,1.9),wh,0,1.2,0);[[.3,.2],[-.35,-.4],[.2,-.6]].forEach(([x,z])=>m(new T.BoxGeometry(.5,.55,.5),bk,x+.32*Math.sign(x),1.4,z).scale.set(.2,1,1));m(new T.BoxGeometry(.5,.4,.5),bk,-.33,1.3,.5).scale.set(.2,1,1);
  m(new T.BoxGeometry(.7,.7,.7),wh,0,1.6,-1.15);m(new T.BoxGeometry(.6,.35,.2),pk,0,1.42,-1.55);[-1,1].forEach(s=>{m(new T.SphereGeometry(.07,6,5),bk,s*.2,1.8,-1.51);m(new T.ConeGeometry(.07,.3,6),STD(0xe8e0c8),s*.28,2.05,-1.1);m(new T.BoxGeometry(.3,.12,.15),wh,s*.45,1.8,-1.05)});
  const legs=[[-.4,-.7],[.4,-.7],[-.4,.7],[.4,.7]].map(([x,z])=>m(new T.BoxGeometry(.22,.8,.22),wh,x,.4,z));m(new T.SphereGeometry(.2,8,6),pk,0,.65,.4);m(new T.CylinderGeometry(.03,.03,.7,4),wh,0,1.3,1,.6);
  const helm=m(new T.SphereGeometry(.62,16,12),new T.MeshStandardMaterial({color:0xd8f0ff,transparent:true,opacity:.3,roughness:0}),0,1.65,-1.2);g.userData.body=b;g.userData.legs=legs;return g};
MK.lander=()=>{const g=new T.Group(),m=part(g),gold=STD(0xffc21a,{metalness:.7,roughness:.35}),sil=STD(0xc8c8d0,{metalness:.6,roughness:.3});
  m(new T.CylinderGeometry(1.6,1.6,1.2,8),gold,0,1.6,0);m(new T.BoxGeometry(2,1.6,2),sil,0,3,0);m(new T.CylinderGeometry(.5,.8,.6,8),STD(0x3a3a42),0,.9,0);m(new T.BoxGeometry(.6,.6,.05),STD(0x101018),0,3.2,-1.02);
  for(let i=0;i<4;i++){const an=i*1.57+.78;m(new T.CylinderGeometry(.07,.07,2.2,6),sil,Math.cos(an)*1.9,.9,Math.sin(an)*1.9,Math.sin(an)*.5,0,-Math.cos(an)*.5);m(new T.CylinderGeometry(.35,.35,.08,10),sil,Math.cos(an)*2.4,.05,Math.sin(an)*2.4)}
  const beacon=m(new T.SphereGeometry(.2,10,8),sgMat(0xff5a3a,2.4),0,3.95,0);const flame=new T.Mesh(new T.ConeGeometry(.6,2.4,10),new T.MeshBasicMaterial({color:new T.Color(3,2,1),transparent:true,opacity:.8,blending:T.AdditiveBlending,depthWrite:false}));flame.rotation.x=Math.PI;flame.position.y=-.4;g.add(flame);
  const ring=new T.Mesh(new T.RingGeometry(2.6,3,32),new T.MeshBasicMaterial({color:new T.Color(2.6,1.6,.6),transparent:true,opacity:.6,side:T.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.visible=false;scene.add(ring);
  g.userData.beacon=beacon;g.userData.flame=flame;g.userData.lring=ring;return g};
MK.station=()=>{const g=new T.Group(),m=part(g),sil=STD(0xd8d8e0,{metalness:.6,roughness:.3}),pan=new T.MeshStandardMaterial({color:0x2a3a8a,metalness:.5,roughness:.3,emissive:col(0x0a1a4a),emissiveIntensity:.5});
  m(new T.CylinderGeometry(1.2,1.2,16,12),sil,0,0,0,0,0,Math.PI/2);const ring=new T.Group();g.add(ring);const rm=part(ring);rm(new T.TorusGeometry(7,.7,10,32),sil,0,0,0,0,Math.PI/2,0);for(let i=0;i<4;i++)rm(new T.CylinderGeometry(.2,.2,7,6),sil,0,Math.cos(i*1.57)*3.5,Math.sin(i*1.57)*3.5,i*1.57);
  [-1,1].forEach(s=>{for(let k=0;k<2;k++)m(new T.BoxGeometry(.1,9,3.4),pan,s*(5+k*4),0,0)});for(let i=0;i<8;i++)m(new T.SphereGeometry(.18,8,6),sgMat(i%2?0xff5a3a:0x5ad8ff,2.2),(i-3.5)*2,1.3,0);g.userData.sring=ring;return g};

// ---------- tools 72-79 ----------
TOOLFX.push({c:[3,3,3.2],w:.4,o:.32},{c:[3.6,3.4,2],w:.55,o:.35},{c:[3.6,2,1.2],w:.7,o:.4},{c:[3.2,1.8,1.2],w:.85,o:.42},{c:[2,3,3.6],w:1,o:.42},{c:[3.6,2.6,1],w:1.2,o:.45},{c:[2.4,1.4,3.6],w:1.6,o:.5},{c:[3.6,3.6,3.6],w:9,o:.55,sky:1});
{const prev=extraTool;extraTool=function(k,m,handle,tip,H){if(k<72||k>79)return prev(k,m,handle,tip,H);const sil=STD(0xc8c8d0,{metalness:.7,roughness:.25}),rk=STD(0x8a8a90,{roughness:.95,flatShading:true});switch(k){
  case 72:{handle(0x5a5a62,.5);m(new T.DodecahedronGeometry(.25,0),rk,0,.3,-.2);tip.position.set(0,.3,-.45);break}
  case 73:{m(new T.CylinderGeometry(.04,.04,.9,8),sil,0,.35,0);const st=new T.Shape();for(let i=0;i<10;i++){const r=i%2?.1:.25,a=i/10*6.28+Math.PI/2;i?st.lineTo(Math.cos(a)*r,Math.sin(a)*r):st.moveTo(Math.cos(a)*r,Math.sin(a)*r)}m(new T.ExtrudeGeometry(st,{depth:.06,bevelEnabled:false}),sgMat(0xffe85a,1.6),0,.95,0);tip.position.set(0,.95,0);break}
  case 74:{handle(0x3a3a42,.45);m(new T.CylinderGeometry(.14,.14,.7,10),STD(0xffffff),0,.42,-.25,H);m(new T.ConeGeometry(.14,.3,10),STD(0xe84a3a),0,.42,-.75,-H);[-1,1].forEach(s=>m(new T.BoxGeometry(.04,.2,.2),STD(0xe84a3a),s*.15,.42,0));tip.position.set(0,.42,-.95);break}
  case 75:{m(new T.CylinderGeometry(.05,.05,.9,8),STD(0x5a4a3a),0,.3,0);m(new T.DodecahedronGeometry(.3,0),STD(0x4a3a3a,{flatShading:true,emissive:col(0xff5a1a),emissiveIntensity:.5}),0,.85,0);tip.position.set(0,.85,0);break}
  case 76:{handle(0x3a3a42,.45);m(new T.CylinderGeometry(.22,.28,.9,14),sil,0,.45,-.3,H);m(new T.SphereGeometry(.2,12,10),sgMat(0x8ad8ff,2),0,.45,-.78);m(new T.ConeGeometry(.15,.5,8),new T.MeshBasicMaterial({color:new T.Color(1,2.4,3.4),transparent:true,opacity:.5}),0,.45,-.2,-H);tip.position.set(0,.45,-1);break}
  case 77:{m(new T.CylinderGeometry(.06,.08,.5,10),STD(0x6a4a2a),0,.2,0);m(new T.SphereGeometry(.24,14,10),sgMat(0xffa83a,2.4),0,.65,0);for(let i=0;i<6;i++)m(new T.ConeGeometry(.06,.3,6),sgMat(0xff6a1a,2),Math.cos(i*1.05)*.3,.65+Math.sin(i*1.05)*.3,0,0,0,-i*1.05+Math.PI/2);tip.position.set(0,.65,0);break}
  case 78:{m(new T.BoxGeometry(.4,.35,.45),STD(0x1a1a22,{metalness:.6}),0,.25,0);m(new T.SphereGeometry(.16,12,10),STD(0x000000),0,.25,-.28);m(new T.TorusGeometry(.24,.03,6,20),sgMat(0xa85aff,2),0,.25,-.28);tip.position.set(0,.25,-.35);break}
  case 79:{m(new T.CylinderGeometry(.07,.09,.5,10),STD(0x2a2a32),0,.2,0);m(new T.SphereGeometry(.18,14,10),sgMat(0xffffff,3),0,.7,0);for(let i=0;i<3;i++)m(new T.TorusGeometry(.28+i*.06,.02,6,20),sgMat([0xff5a5a,0x5ad8ff,0xffe85a][i],2),0,.7,0,i,i*.8,0);tip.position.set(0,.7,0);break}}}}

// ---------- ride theme ----------
RIDE_PAL[9]={0xe2362a:0xf4f4f0,0xffd23a:0xe84a3a,0x2f9a45:0xc8c8d0,0x247a36:0x9a9aa0,0x2a7ad8:0xffc21a,0xffffff:0xffffff,flame:[3.6,2.4,1.2],pad:[3.4,2.4,1.4]};
RIDEHOOK[9]=(type,g)=>{const add=(geo,mat,x,y,z)=>{const q=new T.Mesh(geo,mat);q.position.set(x,y,z);g.add(q)};if(type==='kart')add(new T.CylinderGeometry(.03,.03,1.2,5),STD(0xc8c8d0),.5,1.6,1.1);if(type==='kart')add(new T.SphereGeometry(.4,12,8,0,Math.PI*2,0,Math.PI/2.5),STD(0xe8e8ec,{side:T.DoubleSide}),.5,2.2,1.1);
  if(type==='hover')add(new T.SphereGeometry(.5,12,10),visorM,0,2.4,.2)};

// ---------- the world ----------
const MSPOT=MA>=0?{cow:[[SB[MA]+40,RIM+18],[SB[MA]+90,RIM+26],[SB[MA]+190,RIM+22],[SB[MA]+250,RIM+18]],lander:[[SB[MA]+70,RIM+40],[SB[MA]+200,RIM+42]]}:null;
const MKEEP=MSPOT?[...MSPOT.cow.map(([s,d])=>[s,d,7]),...MSPOT.lander.map(([s,d])=>[s,d,14])]:[];
if(MA>=0){const K=stageKit(MA,MKEEP,MQ),{o,dum,many,inst}=K;seed=2002;
  // the Moon's own ground: grey regolith, darker seas, banded canyon walls
  {const cx=MX0+(MEND-S_M0)/2,G=new T.PlaneGeometry(860,620,300,216);G.rotateX(-Math.PI/2);G.translate(cx,0,MZ+40);const p=G.attributes.position,C=new Float32Array(p.count*3),c=new T.Color(),c2=new T.Color();
   const bands=AREAS[MA].bands.map(col);for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),y=hAt(x,z);p.setY(i,y);const d=cDist(x,z);
     if(d<7)c.setHex(0x3a3a42);else if(d<RIM){const f=(y+n2(x*.4,z*.4)*.5)/2.6;c.copy(bands[((Math.floor(f)%7)+7)%7]).multiplyScalar(.45+.2*Math.min(1,y/DEPTH))}
     else{const n=n2(x*.012,z*.012),m2=n2(x*.05+9,z*.05),k=.36+n*.08+m2*.05;c.setRGB(k,k,k*1.04);if(n<-.25)c.multiplyScalar(.7)}C[i*3]=c.r;C[i*3+1]=c.g;C[i*3+2]=c.b}
   G.computeVertexNormals();G.setAttribute('color',new T.BufferAttribute(C,3));const mesh=new T.Mesh(G,STD(0xffffff,{vertexColors:true,roughness:1,flatShading:false}));mesh.receiveShadow=true;scene.add(mesh)}
  // boulders and pebbles
  inst(new T.DodecahedronGeometry(1,0),STD(0x9a9aa0,{roughness:1,flatShading:true}),many(110,1.6,3,90),p=>{const k=.4+rnd()*1.6;dum.position.set(p.x,p.y+k*.15,p.z);dum.rotation.set(rnd()*3,rnd()*3,rnd()*3);dum.scale.set(k*1.2,k*.8,k)});
  {const L=[];for(let i=0;i<90;i++){const s=K.s0+4+rnd()*(K.s1-K.s0-8),sd=rnd()<.5?1:-1,dd=9+rnd()*17;P2W(s,sd*dd,o);L.push({x:o.x,z:o.z,y:hAt(o.x,o.z)})}
   inst(new T.DodecahedronGeometry(1,0),STD(0x7a7a80,{roughness:1,flatShading:true}),L,p=>{const k=.5+rnd()*1.2;dum.position.set(p.x,p.y,p.z);dum.rotation.set(rnd()*3,rnd()*3,rnd()*3);dum.scale.set(k,k*.7,k)})}
  // moon base domes, solar panels, an antenna, old landing stage and a flag with a popcorn bucket on it
  for(let i=0;i<3;i++){const p=K.spot(6,20,70,1);if(!p)continue;const g=new T.Group();g.position.set(p.x,p.y,p.z);scene.add(g);const m=part(g);m(new T.SphereGeometry(4+i,20,12,0,Math.PI*2,0,Math.PI/2),STD(0xe8e8ec,{roughness:.5}),0,0,0);
    m(new T.CylinderGeometry(1.2,1.2,3,12,1,false,0,Math.PI),STD(0xd8d8dc),0,1.4,-(4+i),Math.PI/2,0,0);for(let k=0;k<5;k++)m(new T.BoxGeometry(.5,.5,.05),sgMat(0xffd27a,1.2),Math.cos(k*.6-1.2)*(3.9+i),1.6,Math.sin(k*.6-1.2)*(3.9+i))}
  for(let i=0;i<6;i++){const p=K.spot(3,10,80,1);if(!p)continue;const g=new T.Group();g.position.set(p.x,p.y,p.z);g.rotation.y=rnd()*6;scene.add(g);const m=part(g);m(new T.CylinderGeometry(.1,.1,1.4,6),STD(0xc8c8d0),0,.7,0);m(new T.BoxGeometry(4,.08,2),new T.MeshStandardMaterial({color:0x2a3a8a,metalness:.5,roughness:.3,emissive:col(0x0a1a4a),emissiveIntensity:.4}),0,1.5,0,.5)}
  {const fl=farSpot(MQ.bridge,-6,24),g=new T.Group();g.position.set(fl.x,fl.y,fl.z);g.rotation.y=fl.ry+.6;scene.add(g);const m=part(g);m(new T.CylinderGeometry(.05,.05,3.6,6),STD(0xd8d8dc,{metalness:.7}),0,1.8,0);m(new T.CylinderGeometry(.03,.03,1.6,5),STD(0xd8d8dc),.8,3.5,0,0,0,Math.PI/2);
    const cv=document.createElement('canvas');cv.width=160;cv.height=100;const x=cv.getContext('2d');x.fillStyle='#e84a3a';x.fillRect(0,0,160,100);x.fillStyle='#ffffff';for(let i=0;i<5;i++)x.fillRect(i*32+4,0,14,100);x.fillStyle='#ffd23a';x.beginPath();x.arc(80,50,26,0,7);x.fill();x.fillStyle='#e84a3a';x.font='bold 30px sans-serif';x.textAlign='center';x.fillText('POP',80,61);
    const f=new T.Mesh(new T.PlaneGeometry(1.6,1),new T.MeshStandardMaterial({map:new T.CanvasTexture(cv),side:T.DoubleSide}));f.position.set(.8,3,0);g.add(f)}
  // Earth hanging in the black sky, with the popcorn spiral on it
  {const cv=document.createElement('canvas');cv.width=1024;cv.height=512;const x=cv.getContext('2d');x.fillStyle='#1a4a9a';x.fillRect(0,0,1024,512);const rr=(a,b)=>a+Math.random()*(b-a);
   x.fillStyle='#3a8a3a';[[180,180,120,80],[260,330,70,110],[520,160,150,90],[560,300,90,120],[760,200,130,100],[880,360,70,50],[400,420,60,30]].forEach(([cx,cy,w,h])=>{x.beginPath();for(let i=0;i<14;i++){const a=i/14*6.28,r=1+Math.sin(i*2.7)*.18;x.lineTo(cx+Math.cos(a)*w*r,cy+Math.sin(a)*h*r)}x.closePath();x.fill()});
   x.fillStyle='#b8a060';[[560,170,50,30],[770,220,40,30]].forEach(([cx,cy,w,h])=>{x.beginPath();x.ellipse(cx,cy,w,h,0,0,7);x.fill()});
   // the popcorn spiral: a glowing white-gold spiral on the big continent facing the Moon
   x.save();x.translate(530,210);x.lineCap='round';[[30,'rgba(255,220,120,.35)'],[16,'#fff6dc'],[7,'#ffe08a']].forEach(([lw,c])=>{x.strokeStyle=c;x.lineWidth=lw;x.beginPath();for(let a=0;a<14;a+=.05){const r=4+a*5.6;x.lineTo(Math.cos(a)*r,Math.sin(a)*r*.8)}x.stroke()});x.restore();
   x.fillStyle='rgba(255,255,255,.75)';for(let i=0;i<40;i++){x.beginPath();x.ellipse(rr(0,1024),rr(20,492),rr(20,70),rr(6,14),rr(-.3,.3),0,7);x.fill()}x.fillStyle='rgba(255,255,255,.9)';x.fillRect(0,0,1024,22);x.fillRect(0,490,1024,22);
   const tex=new T.CanvasTexture(cv);tex.encoding=T.sRGBEncoding;MEARTH=new T.Group();const e=new T.Mesh(new T.SphereGeometry(95,48,32),new T.MeshBasicMaterial({map:tex,fog:false}));e.rotation.y=-1.6;MEARTH.add(e);
   const atm=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:new T.Color(.5,.9,2.2),transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false}));atm.scale.setScalar(270);MEARTH.add(atm);
   const sh=new T.Mesh(new T.SphereGeometry(95.6,48,32,0,Math.PI),new T.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.55,fog:false,depthWrite:false}));sh.rotation.y=Math.PI*1.1;MEARTH.add(sh);
   MEARTH.position.set(MX0+(MEND-S_M0)/2,300,MZ-600);MEARTH.userData.e=e;scene.add(MEARTH)}
  MDUST=K.drift(140,.3,[0xffffff,0xd8e0ff],14,.6)}
MOODHOOK[8]=w=>{driftMood(MDUST,w);if(MEARTH)MEARTH.visible=w>.05;const st=NIGHT_OBJS[0];if(st){if(w>.05){st.position.copy(camera.position);MSTARS=true}else if(MSTARS){st.position.set(0,0,0);MSTARS=false}}};
STAGETICK.push((dt,px,py,pz)=>{driftTick(MDUST,dt,px,py,pz,.25,.3);if(MSTARS&&NIGHT_OBJS[0])NIGHT_OBJS[0].position.copy(camera.position);if(MEARTH&&MEARTH.visible)MEARTH.userData.e.rotation.y+=dt*.01});

// ---------- helpers at work ----------
function moonHelperTick(o,u,id,k,a,st,h,dt,t,here){
  if(id==='astro'){rimWalk(o,u,k,a,st,h,id,dt,t,here,14,0,1.1);const hop=Math.abs(Math.sin(t*1.6+k*.9));o.position.y+=hop*1.4;return}
  if(id==='sat'){flyAbout(o,u,k,a,dt,t,here,18,.18);o.rotation.z=Math.sin(t*.5+k)*.2;return}
  if(id==='cow'){const [cs,cd]=MSPOT.cow[k%4];if(u.j===undefined){u.j=-1;u.cool=0}u.cool=Math.max(0,u.cool-dt);P2W(cs,cd,RO);const hx=RO.x,hz=RO.z,hy=hAt(hx,hz);
    if(u.j<0){o.position.set(hx+Math.sin(t*.3+k)*1.5,hy,hz+Math.cos(t*.25+k)*1.5);o.rotation.y=Math.atan2(-RO.nx,-RO.nz)+Math.sin(t*.4+k)*.6;u.body.rotation.x=Math.sin(t*2+k)*.03;u.legs.forEach(l=>l.rotation.x=0);
      if(here&&!ST.cowTip&&Math.hypot(P.pos.x-o.position.x,P.pos.z-o.position.z)<10){ST.cowTip=1;toast('Bump the moon cow to make it jump over the canyon!')}
      if(here&&u.cool<=0&&Math.hypot(P.pos.x-o.position.x,P.pos.z-o.position.z)<2){u.j=0;P2W(cs,-RIM*.1,LG1);u.tx=LG1.x;u.tz=LG1.z;u.fx=o.position.x;u.fz=o.position.z;tone('sine',220,140,.5,.3);setTimeout(()=>tone('sine',180,120,.6,.3),250);ST.cow=(ST.cow||0)+1}}
    else{u.j+=dt;const T1=2.6,T2=5.6;if(u.j<T1){const f=u.j/T1;o.position.set(u.fx+(u.tx-u.fx)*f,hy+Math.sin(f*Math.PI)*24+(LEVEL[a]-hy)*f,u.fz+(u.tz-u.fz)*f);o.rotation.x=0;u.body.rotation.x=-.3+f*.6;u.legs.forEach((l,i)=>l.rotation.x=Math.sin(t*14+i)*.6)}
      else if(!u.landed){u.landed=true;const p=new T.Vector3(u.tx,LEVEL[a]+1,u.tz);if(here){const whole=helperShare(a,'cow',h)*h.cow.length*25*PM();bonusPay(a,whole,p,'MOO-NSHOT!');boom();flash(p,5);popBurst(a,p,cs,22,7)}}
      else if(u.j<T2){const f=(u.j-T1)/(T2-T1);o.position.set(u.tx+(u.fx-u.tx)*f,LEVEL[a]+(hy-LEVEL[a])*f+Math.sin(f*Math.PI)*16,u.tz+(u.fz-u.tz)*f);u.legs.forEach((l,i)=>l.rotation.x=Math.sin(t*10+i)*.4)}
      else{u.j=-1;u.landed=false;u.cool=14}}
    return}
  if(id==='lander'){const [ls,ld]=MSPOT.lander[k%2];if(u.c===undefined){u.c=k*12;u.spot=null}u.c+=dt;const C=34,c=u.c%C;const R=u.lring;
    if(c<.05||!u.spot){const an=Math.random()*6.28,r=Math.random()*14;P2W(ls+Math.cos(an)*r,Math.max(RIM+12,ld+Math.sin(an)*r),LG1);u.spot={x:LG1.x,z:LG1.z,y:hAt(LG1.x,LG1.z)};u.got=false}
    const sp=u.spot;let y;if(c<5){y=sp.y+(1-c/5)*(1-c/5)*40;u.flame.visible=true}else if(c<17){y=sp.y;u.flame.visible=false}else if(c<22){const f=(c-17)/5;y=sp.y+f*f*40;u.flame.visible=true}else{y=sp.y+60;u.flame.visible=false}
    o.position.set(sp.x,y,sp.z);o.visible=c<22;const landed=c>=5&&c<17&&!u.got;R.visible=landed&&here;R.position.set(sp.x,sp.y+.08,sp.z);u.beacon.material.emissiveIntensity=landed?(Math.sin(t*10)>0?3:.2):.4;u.flame.scale.set(1,.8+Math.random()*.4,1);
    if(here&&landed&&c<5.5&&Math.hypot(P.pos.x-sp.x,P.pos.z-sp.z)<60&&!u.told){u.told=true;toast(ST.landTip?'A lunar lander touched down nearby!':'A lunar lander touched down! Reach it before it takes off to unload the cargo.');ST.landTip=1}if(c>17)u.told=false;
    if(here&&landed&&Math.hypot(P.pos.x-sp.x,P.pos.z-sp.z)<3){u.got=true;const whole=helperShare(a,'lander',h)*h.lander.length*30*PM();bonusPay(a,whole,o.position,'CARGO!');ST.cargo=(ST.cargo||0)+1;ding(true);flash(o.position,3);popBurst(a,o.position,ls,16);u.c=17+k*0}
    return}
  if(id==='station'){bigLap(o,u,k,a,dt,t,here,42,Math.PI/2);u.sring.rotation.x+=dt*.3;return}}

// ---------- the FBI scene: once the Alien Crater is full, agents arrive and send you to the Moon ----------
let FBI=null;
function fbiPeople(){const g=new T.Group(),m=part(g),blk=STD(0x16161a,{roughness:.6}),van=STD(0x14141a,{roughness:.35,metalness:.3}),gl=STD(0x2a3440,{roughness:.05,metalness:.6});
  const V=new T.Group();g.add(V);const vm=part(V);vm(new T.BoxGeometry(2.6,2.2,5.4),van,0,1.6,0);vm(new T.BoxGeometry(2.5,1.2,1.4),van,0,1.1,-3.2);vm(new T.BoxGeometry(2.3,.9,.1),gl,0,2.1,-2.72,-.3);[[-1.2,-2.6],[1.2,-2.6],[-1.2,1.8],[1.2,1.8]].forEach(([x,z])=>vm(new T.CylinderGeometry(.45,.45,.3,14),STD(0x0a0a0a),x,.45,z,0,0,Math.PI/2));
  [-1,1].forEach(s=>vm(new T.BoxGeometry(.3,.15,.05),sgMat(0xfff4d8,2),s*.9,1.1,-3.92));
  const agents=[0,1].map(i=>{const a=new T.Group();g.add(a);const am=part(a),skin=STD(i?0xc89a7a:0x8a5a3a,{roughness:.6});am(new T.BoxGeometry(.7,1,.4),blk,0,1.35,0);am(new T.BoxGeometry(.18,.5,.05),STD(0xffffff),0,1.6,-.21);am(new T.BoxGeometry(.06,.4,.06),STD(0x101010),0,1.55,-.24);
    am(new T.SphereGeometry(.28,14,10),skin,0,2.1,0);am(new T.BoxGeometry(.46,.1,.06),STD(0x050505,{metalness:.8,roughness:.05}),0,2.14,-.26);[-1,1].forEach(s=>{am(new T.BoxGeometry(.24,.85,.24),blk,s*.18,.45,0);am(new T.BoxGeometry(.18,.7,.2),blk,s*.46,1.4,0)});
    if(!i)am(new T.BoxGeometry(.6,.4,.12),STD(0x3a2a1a),.5,1,0);return a});
  return{g,V,agents}}
const FBILINES=[['AGENT FULLER','Don\'t be alarmed. We\'ve been watching you for a while.'],['AGENT KERN','Nine canyons. Filled. With popcorn. Do you have any idea how rare that is?'],
  ['AGENT FULLER','There\'s a canyon on the Moon. A big one. If nobody fills it... well. We\'d rather not say.'],['AGENT KERN','The world needs someone with your skills. Your tools, your helpers and your perks all come with you.'],['AGENT FULLER','Pack a snack. You leave right now.']];
function fbiScene(){if(FBI||MA<0)return;ended=true;mouseDown=false;if(document.exitPointerLock)document.exitPointerLock();const F=fbiPeople();scene.add(F.g);ST.fbi=1;(typeof stSave==='function'&&stSave());
  const pw=W2P(P.pos.x,P.pos.z),fo=P2W(pw.s,0,{}),dir=new T.Vector3(fo.nx,0,fo.nz).normalize();const side=new T.Vector3(-dir.z,0,dir.x);const base=P.pos.clone();
  FBI={F,t:0,i:-1,dir,side,base};
  const ov=document.createElement('div');ov.id='fbi';ov.style.cssText='position:fixed;left:50%;bottom:7%;transform:translateX(-50%);width:min(720px,90vw);background:rgba(8,8,12,.92);color:#fff;border:3px solid #fff;border-radius:14px;padding:18px 22px;font:600 20px system-ui,sans-serif;z-index:60;display:none;box-shadow:0 10px 40px rgba(0,0,0,.5)';
  ov.innerHTML='<div id="fbiWho" style="font:900 15px system-ui;letter-spacing:.12em;color:#ffd23a;margin-bottom:6px"></div><div id="fbiTxt"></div><div style="text-align:right;margin-top:12px"><button id="fbiNext" class="cta">Next</button></div>';document.body.appendChild(ov);
  const next=()=>{if(!FBI)return;FBI.i++;if(FBI.i<FBILINES.length){$('fbiWho').textContent=FBILINES[FBI.i][0];$('fbiTxt').textContent=FBILINES[FBI.i][1];$('fbiNext').textContent=FBI.i===FBILINES.length-1?'Go to the Moon!':'Next';blip(500,.08)}else goMoon(true)};
  $('fbiNext').addEventListener('click',next);FBI.key=e=>{if(FBI&&FBI.i>=0&&(e.key==='e'||e.key==='E'||e.key===' '||e.key==='Enter')){e.preventDefault();next()}};addEventListener('keydown',FBI.key);FBI.next=next;FBI.ov=ov}
function fbiTick(dt){if(!FBI)return;FBI.t+=dt;if(typeof character!=='undefined')character.visible=false;const {F,dir,side,base}=FBI,t=FBI.t;const vanAt=Math.max(9,40-t*14);const vp=base.clone().addScaledVector(dir,vanAt).addScaledVector(side,4.2);F.V.position.set(vp.x,hAt(vp.x,vp.z),vp.z);F.V.rotation.y=Math.atan2(-dir.x,-dir.z)+Math.PI;
  F.agents.forEach((ag,i)=>{const w=Math.min(1,Math.max(0,(t-2.6-i*.4)/1.6)),from=base.clone().addScaledVector(dir,9).addScaledVector(side,i?2.4:5.8),to=base.clone().addScaledVector(dir,4.6).addScaledVector(side,i?-1.1:1.1),p=from.lerp(to,w);
    ag.visible=t>2.4;ag.position.set(p.x,hAt(p.x,p.z)+(w<1?Math.abs(Math.sin(t*7))*.08:0),p.z);ag.rotation.y=Math.atan2(dir.x,dir.z)});
  camera.position.set(base.x,base.y+1.7,base.z);camera.lookAt(base.x+dir.x*6,base.y+1.6,base.z+dir.z*6);
  if(t>4.4&&FBI.i<0){FBI.ov.style.display='block';FBI.next()}}
function goMoon(first){const fl=document.createElement('div');fl.style.cssText='position:fixed;inset:0;background:#fff;z-index:70;opacity:0;transition:opacity .6s';document.body.appendChild(fl);requestAnimationFrame(()=>fl.style.opacity=1);tone('sine',200,1400,1.2,.25);
  setTimeout(()=>{if(FBI){scene.remove(FBI.F.g);removeEventListener('keydown',FBI.key);FBI.ov.remove();FBI=null}const x=FX(MA,2.5,0),z=FZ(MA,2.5,0);P.pos.set(x,hAt(x,z),z);P.vel.set(0,0,0);P.yaw=frameYaw(MA);ended=false;
    setTimeout(()=>{fl.style.opacity=0;setTimeout(()=>fl.remove(),700)},150);if(first){banner('The Moon',AREAS[MA].enterMsg,1);fanfare()}lockPointer();save()},700)}
function goEarth(){const fl=document.createElement('div');fl.style.cssText='position:fixed;inset:0;background:#fff;z-index:70;opacity:0;transition:opacity .6s';document.body.appendChild(fl);requestAnimationFrame(()=>fl.style.opacity=1);tone('sine',1400,200,1.2,.25);
  setTimeout(()=>{const p=FX(MA-1,6,-12),q=FZ(MA-1,6,-12);P.pos.set(p,hAt(p,q),q);P.vel.set(0,0,0);P.yaw=frameYaw(MA-1);setTimeout(()=>{fl.style.opacity=0;setTimeout(()=>fl.remove(),700)},150);save()},700)}
STAGETICK.push(dt=>fbiTick(dt));

// ---------- the truss bridge, launch pads and the far side ----------
BSTYLE.moon={sag:-.6,deck:({at,seg,geo,N,L,ang,pitch})=>{for(let i=0;i<=N;i++){const t=i/N,p=at(t,0,0);geo(new T.BoxGeometry(3.2,.2,L/N*.9),p.x,p.y,p.z,i%2?0xb8b8c0:0xa8a8b0,ang,pitch(t))}
    for(let i=0;i<N;i++){const t0=i/N,t1=(i+1)/N;[-1.6,1.6].forEach(e=>{seg(at(t0,e,-.2),at(t1,e,-.2),.2,.2,0x8a8a92);seg(at(t0,e,1.1),at(t1,e,1.1),.12,.12,0xd8d8dc);seg(at(t0,e,-.2),at(t1,e,1.1),.08,.08,0x9a9aa2)})}},
  extra:({at})=>{for(let i=0;i<=10;i++){const t=i/10;[-1.6,1.6].forEach(e=>{const l=new T.Mesh(new T.SphereGeometry(.13,8,6),new T.MeshBasicMaterial({color:new T.Color(3,1.8,.6)}));l.position.copy(at(t,e,1.3));scene.add(l)})}}};
function rocketPad(g){const m=part(g),sil=STD(0xd8d8dc,{metalness:.5,roughness:.35});m(new T.CylinderGeometry(3,3.2,.5,20),STD(0x5a5a62),0,.25,0);m(new T.CylinderGeometry(.9,.9,5,16),STD(0xffffff),0,3,0);m(new T.ConeGeometry(.9,1.8,16),STD(0xe84a3a),0,6.4,0);
  for(let i=0;i<3;i++){const an=i*2.09;m(new T.BoxGeometry(.1,1.4,1),STD(0xe84a3a),Math.cos(an)*1,1.2,Math.sin(an)*1,0,-an,0)}m(new T.CylinderGeometry(.35,.35,.1,12),STD(0x3a8ae8),0,4.2,-.88,Math.PI/2);for(let i=0;i<8;i++)m(new T.SphereGeometry(.12,8,6),sgMat(0xffd23a,2),Math.cos(i*.79)*2.8,.55,Math.sin(i*.79)*2.8)}
if(MA>=0)QSTAGE.push(()=>{const a=MA;QB[a]=MQ.bridge;QZONE[a]=[SB[a]+4,MEND-4];QTIPS[a]='Cross the truss bridge: play a round of moon golf and set the moon phase dials';qBridge(a,'moon');
 // launch pads: Earth (beside the Alien Crater stand) and the Moon (beside the Moon stand)
 {const ex=FX(a-1,6,-14),ez=FZ(a-1,6,-14),g=new T.Group();g.position.set(ex,hAt(ex,ez),ez);scene.add(g);rocketPad(g);g.visible=false;const sign=qLabel('TO THE MOON','#14141a','#ffd23a');sign.position.set(0,2.6,3.2);g.add(sign);
  qAdd(a-1,{x:ex,z:ez},3.4,()=>S.unlocked>=a?'<kbd>E</kbd>Fly to the Moon':'',()=>{if(S.unlocked>=a)goMoon(false)});qTicks.push(()=>{g.visible=S.unlocked>=a})}
 {const mx=FX(a,6,-14),mz=FZ(a,6,-14),g=new T.Group();g.position.set(mx,hAt(mx,mz),mz);scene.add(g);rocketPad(g);const sign=qLabel('BACK TO EARTH','#14141a','#5ad8ff');sign.position.set(0,2.6,3.2);g.add(sign);
  qAdd(a,{x:mx,z:mz},3.4,()=>'<kbd>E</kbd>Fly back to Earth',()=>goEarth())}
 // moon golf: hit the ball from the tee toward the flag. Aim with where you look: look higher to hit farther. Sink 3 holes.
 const G0=qfp(a,MQ.golf[0],MQ.golf[1]),gg=qGroup(G0),gm=part(gg);gm(new T.BoxGeometry(3,.2,3),STD(0x5ab84a,{roughness:.8}),0,.1,0);gm(new T.CylinderGeometry(.05,.05,.3,6),STD(0xffffff),0,.35,0);
 const bag=gm(new T.CylinderGeometry(.3,.3,1.2,10),STD(0xe84a3a),1.6,.6,0,.2);const sign=qLabel('MOON GOLF','#14141a','#ffffff');sign.position.set(0,2.4,1.6);gg.add(sign);
 const ball=new T.Mesh(new T.SphereGeometry(.18,12,10),STD(0xffffff,{roughness:.3,emissive:col(0xffffff),emissiveIntensity:.3}));scene.add(ball);const tee=new T.Vector3(G0.x,G0.y+.55,G0.z);ball.position.copy(tee);
 const HOLES=[[-40,26],[-14,27],[-64,8]].map(([ds,dd])=>qfp(a,ds+MQ.golf[0]+40,dd));
 const flag=new T.Group();scene.add(flag);const fm=part(flag);fm(new T.CylinderGeometry(.04,.04,3,6),STD(0xffffff),0,1.5,0);fm(new T.PlaneGeometry(1,.6),STD(0xffd23a,{side:T.DoubleSide,emissive:col(0xffa000),emissiveIntensity:.5}),.5,2.7,0);
 const cup=new T.Mesh(new T.RingGeometry(.6,1.6,24),new T.MeshBasicMaterial({color:new T.Color(1,2.4,1),transparent:true,opacity:.55,side:T.DoubleSide}));cup.rotation.x=-Math.PI/2;flag.add(cup);
 let GF={hole:0,fly:false,v:new T.Vector3(),t:0};Q.dbg.golf=()=>GF;Q.dbg.golfHoles=HOLES;
 const showHole=()=>{const h=HOLES[Math.min(GF.hole,2)];flag.position.set(h.x,hAt(h.x,h.z),h.z)};showHole();
 const shoot=(dx,dz,spd)=>{GF.fly=true;GF.t=0;ball.position.copy(tee);GF.v.set(dx*spd*.7071,spd*.7071,dz*spd*.7071);tone('triangle',900,500,.1,.25)};
 Q.dbg.golfShot=(dx,dz,spd)=>shoot(dx,dz,spd);
 qAdd(a,G0,2.2,()=>qDone(a,1)?'':GF.fly?'':`<kbd>E</kbd>Swing! Hole ${GF.hole+1}/3 · aim with your view, look higher to hit farther`,()=>{if(qDone(a,1)||GF.fly)return;const d=new T.Vector3();camera.getWorldDirection(d);const hz=Math.hypot(d.x,d.z)||1;shoot(d.x/hz,d.z/hz,7+Math.min(1,Math.max(0,d.y+.35))*11)});
 qTicks.push((dt,t)=>{if(qDone(a,1)){flag.visible=false;return}if(!GF.fly)return;GF.t+=dt;const gy=hAt(ball.position.x,ball.position.z)+.18;GF.v.y-=6*dt;ball.position.addScaledVector(GF.v,dt);
   if(ball.position.y<=gy){ball.position.y=gy;if(GF.v.y<-1.5)GF.v.y*=-.35;else GF.v.y=0;GF.v.x*=.86;GF.v.z*=.86}
   const h=HOLES[GF.hole],dh=Math.hypot(ball.position.x-h.x,ball.position.z-h.z),slow=Math.hypot(GF.v.x,GF.v.z)<.4&&ball.position.y<=gy+.01;
   if(dh<1.8&&ball.position.y<gy+1){GF.fly=false;GF.hole++;ding(true);flash(ball.position,2);ball.position.copy(tee);if(GF.hole>=3){qReward(a,1,'HOLE IN ONE... ISH!');flag.visible=false}else{toast(`In the hole! Hole ${GF.hole+1} of 3 next`);showHole()}return}
   if(slow||GF.t>9){GF.fly=false;toast(dh<6?'So close! Try again.':'Missed. Try again!');ball.position.copy(tee)}});
 // moon phase dials: set each of the four dials to match the phases painted on the board
 const P0=qfp(a,MQ.phase[0],MQ.phase[1]),pg=qGroup(P0),pm=part(pg);pm(new T.BoxGeometry(6,3,.3),STD(0x2a2a32),0,2.4,-2.6);const s2=qLabel('MOON PHASES','#14141a','#ffffff');s2.position.set(0,4.3,-2.4);pg.add(s2);
 const phTex=n=>{const cv=document.createElement('canvas');cv.width=cv.height=128;const x=cv.getContext('2d'),r=50,L='#eeeef2',D='#22222c';x.fillStyle='#0a0a12';x.fillRect(0,0,128,128);x.fillStyle=D;x.beginPath();x.arc(64,64,r,0,7);x.fill();
   if(n===4){x.fillStyle=L;x.beginPath();x.arc(64,64,r,0,7);x.fill()}else if(n!==0){const right=n<4,k=Math.abs(Math.cos(n/8*Math.PI*2))*r;x.fillStyle=L;x.beginPath();x.arc(64,64,r,-Math.PI/2,Math.PI/2,!right);x.fill();
     if(n===1||n===7){x.fillStyle=D;x.beginPath();x.ellipse(64,64,k,r,0,0,7);x.fill()}else if(n===3||n===5){x.fillStyle=L;x.beginPath();x.ellipse(64,64,k,r,0,0,7);x.fill()}}return new T.CanvasTexture(cv)};
 const PT=[0,1,2,3,4,5,6,7].map(phTex);const want=[1,3,4,6].sort(()=>Math.random()-.5);
 want.forEach((n,i)=>{const q=new T.Mesh(new T.PlaneGeometry(1.2,1.2),new T.MeshBasicMaterial({map:PT[n]}));q.position.set((i-1.5)*1.4,2.4,-2.44);pg.add(q)});
 const DI=want.map((n,i)=>{const g=new T.Group();g.position.set((i-1.5)*2.2,0,0);pg.add(g);const m=part(g);m(new T.CylinderGeometry(.5,.6,1.1,10),STD(0x8a8a92,{flatShading:true}),0,.55,0);
   const face=new T.Mesh(new T.CircleGeometry(.6,24),new T.MeshBasicMaterial({map:PT[0]}));face.position.set(0,1.25,0);face.rotation.x=-Math.PI/2.6;g.add(face);g.updateMatrixWorld(true);const w=new T.Vector3();g.localToWorld(w);let cur=Math.floor(Math.random()*8);if(cur===n)cur=(cur+3)%8;face.material.map=PT[cur];return{n,cur,face,x:w.x,z:w.z}});
 Q.dbg.di=DI;const turn=d=>{d.cur=(d.cur+1)%8;d.face.material.map=PT[d.cur];d.face.material.needsUpdate=true;blip(500+d.cur*60,.12);if(DI.every(q=>q.cur===q.n)&&!qDone(a,2))qReward(a,2,'PERFECT PHASES!')};Q.dbg.turn=i=>turn(DI[i]);
 DI.forEach(d=>qAdd(a,d,1.1,()=>qDone(a,2)?'':'<kbd>E</kbd>Turn the dial',()=>{if(!qDone(a,2))turn(d)}));
 qAdd(a,P0,6,()=>qDone(a,2)||QNEAR?'':'Turn each dial until it matches the moon phase above it',()=>{})});
