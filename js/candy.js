// ================= CANDY CANYON (stage 5): world, helpers, tools, ride touches =================
// The last stretch of the horseshoe's far leg. Pastel layer-cake canyon walls, a chocolate river, cotton candy trees,
// giant lollipops and candy canes, gumdrops, rock candy on the walls and frosting dripping over the rims.
// Signature helpers: the gumball machine (step on its coin pad: a gumball avalanche, triple pay for 15 s)
// and the licorice express (runs along the far rim dumping boxcars; sometimes a golden ticket flies out to you).
const CA=AREAS.findIndex(A=>A.candy);
const CANDY_OBJS=[];let CSPARK=null,CRIVER=null;
// where the far-side activities sit (used by quests.js too): the bridge, the candy catch and the gumdrop grid
const CQ=CA>=0?{bridge:S_MID[CA]+10,catch:[-26,16,10],grid:[22,15,6.5]}:null;
function candyMood(c){if(CSPARK)CSPARK.material.opacity=c*.85;CANDY_OBJS.forEach(o=>o.visible=c>.03)}
const candyCols=[0xff6fb0,0x7ad8c8,0xffd86a,0xb88af0,0xff9a5a,0x8ac8ff,0xfff0f6];
function stripeTex(a,b,n,diag){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.fillStyle=a;x.fillRect(0,0,128,128);x.fillStyle=b;
  for(let i=-n;i<n*2;i++){x.beginPath();if(diag){x.moveTo(i*128/n,0);x.lineTo(i*128/n+64/n,0);x.lineTo(i*128/n+64/n+128,128);x.lineTo(i*128/n+128,128)}else{x.rect(0,i*128/n,128,64/n)}x.fill()}
  const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.encoding=T.sRGBEncoding;return t}
function swirlTex(cA,cB){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle=cA;x.fillRect(0,0,256,256);x.strokeStyle=cB;x.lineWidth=18;x.lineCap='round';
  x.beginPath();for(let i=0;i<=300;i++){const a=i/300*Math.PI*2*3.2,r=4+i/300*118;x.lineTo(128+Math.cos(a)*r,128+Math.sin(a)*r)}x.stroke();x.strokeStyle='rgba(255,255,255,.55)';x.lineWidth=6;x.stroke();
  const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;return t}
const candyCane=stripeTex('#ffffff','#e8283a',6,true),mintStripe=stripeTex('#ffffff','#2fb88a',6,true);

// ---------- helper models ----------
// Gummy bear: wobbly translucent bear (each one a random flavour)
MK.gummy=()=>{const g=new T.Group(),c=[0xff3a4a,0x4ad84a,0xffc21a,0xff8a1a,0xb85aff][Math.floor(Math.random()*5)];
  const gm=new T.MeshStandardMaterial({color:c,roughness:.12,metalness:0,transparent:true,opacity:.86,emissive:col(c),emissiveIntensity:.18});
  const b=new T.Group();g.add(b);const m=part(b);m(new T.SphereGeometry(.5,16,12),gm,0,.75,0).scale.set(1,1.15,.85);m(new T.SphereGeometry(.38,16,12),gm,0,1.45,0);
  [-1,1].forEach(s=>{m(new T.SphereGeometry(.14,10,8),gm,s*.27,1.75,0);m(new T.SphereGeometry(.17,10,8),gm,s*.42,.95,-.05);m(new T.SphereGeometry(.2,10,8),gm,s*.24,.25,-.05).scale.set(1,.8,1.1)});
  m(new T.SphereGeometry(.15,10,8),gm,0,1.38,-.32).scale.set(1,.8,.7);[-1,1].forEach(s=>m(new T.SphereGeometry(.05,8,6),STD(0x1a1014),s*.13,1.55,-.31));m(new T.SphereGeometry(.04,8,6),STD(0x1a1014),0,1.42,-.42);
  g.userData.body=b;return g};
// Cupcake copter: frosted cupcake with a cherry and a little propeller on top
MK.cupcake=()=>{const g=new T.Group(),m=part(g),cup=STD([0xff8ac0,0x8ad8f0,0xb8f08a][Math.floor(Math.random()*3)],{roughness:.6}),fr=STD(0xfff4f8,{roughness:.45}),fr2=STD(0xffb4d8,{roughness:.45});
  m(new T.CylinderGeometry(.62,.45,.7,16),cup,0,.35,0);for(let i=0;i<16;i++){const an=i/16*Math.PI*2;m(new T.BoxGeometry(.04,.7,.06),STD(0xffffff,{roughness:.6}),Math.cos(an)*.55,.35,Math.sin(an)*.55,0,-an,-.12*Math.cos(0))}
  m(new T.CylinderGeometry(.68,.66,.25,18),fr,0,.8,0);m(new T.TorusGeometry(.5,.18,10,20),fr2,0,.95,0,Math.PI/2);m(new T.TorusGeometry(.3,.15,10,18),fr,0,1.17,0,Math.PI/2);m(new T.ConeGeometry(.2,.35,12),fr2,0,1.4,0);
  for(let i=0;i<14;i++){const an=i*2.4,r=.25+(i%3)*.15;m(new T.CylinderGeometry(.025,.025,.1,5),STD(candyCols[i%6]),Math.cos(an)*r,1.0+(i%3)*.12,Math.sin(an)*r,1.2,an,0)}
  m(new T.SphereGeometry(.16,12,10),STD(0xe0182a,{roughness:.2}),0,1.62,0);m(new T.CylinderGeometry(.015,.015,.22,5),STD(0x3a6a2a),.03,1.82,0,0,0,.3);
  const prop=new T.Group();prop.position.set(0,1.95,0);g.add(prop);const pm=part(prop);pm(new T.BoxGeometry(1.6,.03,.16),STD(0xffffff,{roughness:.4}),0,0,0);pm(new T.BoxGeometry(.16,.03,1.6),STD(0xffffff,{roughness:.4}),0,0,0);
  [-1,1].forEach(s=>m(new T.SphereGeometry(.07,8,6),STD(0x2a1a1e),s*.2,.42,-.55));m(new T.TorusGeometry(.12,.02,6,12,Math.PI),STD(0x2a1a1e),0,.32,-.58,0,0,Math.PI);
  g.userData.prop=prop;return g};
// Gumball machine: red stand, glass globe full of gumballs, a crank and a chute; a gold coin pad on the land side (+z)
MK.gumball=()=>{const g=new T.Group(),m=part(g),red=STD(0xe2283a,{roughness:.3,metalness:.1}),chrome=STD(0xe0e4ea,{metalness:.8,roughness:.2});
  m(new T.CylinderGeometry(1.1,1.4,.5,20),red,0,.25,0);m(new T.CylinderGeometry(.6,.9,2.6,16),red,0,1.8,0);m(new T.CylinderGeometry(1.25,1.15,1.2,20),red,0,3.6,0);
  const globe=m(new T.SphereGeometry(1.9,24,18),new T.MeshStandardMaterial({color:0xdff4ff,transparent:true,opacity:.28,roughness:.02,metalness:.2,side:T.DoubleSide}),0,5.6,0);globe.castShadow=false;
  const balls=new T.Group();balls.position.set(0,5.4,0);g.add(balls);const bm=part(balls);for(let i=0;i<46;i++){const u=Math.random(),v=Math.random()*Math.PI*2,r=Math.cbrt(u)*1.45,y=(Math.random()*1.7-1.1);const rr=Math.sqrt(Math.max(0,r*r-y*y*.3));bm(new T.SphereGeometry(.28,10,8),STD(candyCols[i%7],{roughness:.25}),Math.cos(v)*rr,y,Math.sin(v)*rr)}
  m(new T.CylinderGeometry(.75,1.2,.5,20),chrome,0,7.5,0);m(new T.SphereGeometry(.3,12,10),red,0,7.9,0);
  const crank=new T.Group();crank.position.set(0,3.6,1.28);g.add(crank);const cm=part(crank);cm(new T.CylinderGeometry(.35,.35,.12,16),chrome,0,0,0,Math.PI/2);cm(new T.BoxGeometry(.9,.12,.12),chrome,0,0,.08);cm(new T.SphereGeometry(.12,8,6),STD(0x222222),.45,0,.16);
  m(new T.BoxGeometry(.7,.5,1.4),chrome,0,3.2,-1.3,-.4);m(new T.BoxGeometry(.6,.1,1.2),STD(0x333333),0,3.45,-1.4,-.4);
  const plate=new T.Mesh(new T.CylinderGeometry(.9,1,.2,20),new T.MeshStandardMaterial({color:0xffc21a,roughness:.3,metalness:.5,emissive:new T.Color(.9,.6,.05),emissiveIntensity:1}));plate.position.set(0,.1,3.6);plate.receiveShadow=true;g.add(plate);
  const coin=new T.Mesh(new T.TorusGeometry(.5,.08,8,24),STD(0xfff0a0,{metalness:.6,roughness:.2}));coin.rotation.x=Math.PI/2;coin.position.set(0,.25,3.6);g.add(coin);
  g.userData.balls=balls;g.userData.crank=crank;g.userData.plate=plate;return g};
// Cotton candy cloud: a fluffy pink-and-blue cloud with a sleepy smile
MK.ccloud=()=>{const g=new T.Group(),m=part(g),p1=STD(0xffb4dc,{roughness:.9}),p2=STD(0xb4dcff,{roughness:.9});const puffs=[];
  [[0,0,0,2.2,p1],[1.9,-.2,.3,1.6,p2],[-1.9,-.1,-.2,1.7,p1],[.9,.9,-.4,1.5,p2],[-.8,1,.4,1.4,p1],[2.9,-.5,-.4,1.1,p1],[-2.9,-.4,.4,1.2,p2]].forEach(([x,y,z,r,mt])=>puffs.push(m(new T.SphereGeometry(r,14,10),mt,x,y,z)));
  [-1,1].forEach(s=>m(new T.TorusGeometry(.22,.05,6,12,Math.PI),STD(0x6a3a5a),s*.6,.1,-2.05,0,0,0));m(new T.TorusGeometry(.35,.06,6,14,Math.PI),STD(0x6a3a5a),0,-.5,-2.0,0,0,Math.PI);
  [-1,1].forEach(s=>m(new T.SphereGeometry(.25,10,8),STD(0xff7ab0,{roughness:.8}),s*1.05,-.35,-1.85).scale.set(1,.6,.4));
  g.userData.puffs=puffs;return g};
// Licorice express: a black licorice engine with peppermint wheels and two hopper cars of popcorn
MK.train=()=>{const g=new T.Group(),blk=STD(0x1a1418,{roughness:.35}),red=STD(0xd8203a,{roughness:.35}),gold=STD(0xffc21a,{metalness:.5,roughness:.3}),wheels=[];
  const pep=new T.MeshStandardMaterial({map:swirlTex('#ffffff','#e8283a'),roughness:.4});
  const car=(z,engine)=>{const c=new T.Group();c.position.z=z;g.add(c);const m=part(c);
    if(engine){m(new T.CylinderGeometry(.75,.75,2.6,16),blk,0,1.35,-.3,Math.PI/2);[-1.2,-.4,.4].forEach(zz=>m(new T.TorusGeometry(.77,.07,6,18),red,0,1.35,zz));m(new T.BoxGeometry(1.6,1.7,1.3),red,0,1.6,1.4);m(new T.BoxGeometry(1.75,.15,1.5),blk,0,2.5,1.4);
      m(new T.CylinderGeometry(.22,.3,1,12),blk,0,2.4,-1.1);m(new T.CylinderGeometry(.38,.22,.35,12),gold,0,3,-1.1);m(new T.SphereGeometry(.22,10,8),STD(0xfff6c8,{emissive:col(0xffe08a),emissiveIntensity:1}),0,1.5,-1.65);
      m(new T.BoxGeometry(1.5,.3,.25),red,0,.4,-1.75);[-1,1].forEach(s=>m(new T.BoxGeometry(.5,.5,.06),STD(0xbfe8ff,{roughness:.05}),s*.5,1.9,.74))}
    else{m(new T.BoxGeometry(1.6,1.1,2.2),[red,STD(0xff8ac0,{roughness:.35})][Math.abs(z)%2>.5?1:0]||red,0,1.15,0);m(new T.BoxGeometry(1.7,.12,2.3),gold,0,1.72,0);
      for(let i=0;i<10;i++)m(new T.SphereGeometry(.32,8,6),STD(0xfff3d8,{roughness:.6}),(Math.random()-.5)*1.1,1.8+Math.random()*.25,(Math.random()-.5)*1.7)}
    m(new T.BoxGeometry(1.4,.3,engine?3.2:2.3),blk,0,.55,engine?.2:0);
    (engine?[-1.1,0,1.2]:[-.7,.7]).forEach(zz=>[-1,1].forEach(s=>{const w=new T.Mesh(new T.CylinderGeometry(.42,.42,.16,18),[STD(0x1a1418),pep,pep]);w.rotation.z=Math.PI/2;w.position.set(s*.75,.42,zz);w.castShadow=true;c.add(w);wheels.push(w)}));return c};
  car(0,true);car(3.5,false);car(6.3,false);g.userData.wheels=wheels;
  const smoke=[];for(let i=0;i<5;i++){const sp=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:new T.Color(1,.85,.95),transparent:true,opacity:.5,depthWrite:false}));g.add(sp);sp.userData.t=i/5;smoke.push(sp)}g.userData.smoke=smoke;return g};
// golden ticket (flies out of the train to you)
function goldenTicket(){const g=new T.Group(),c=document.createElement('canvas');c.width=256;c.height=128;const x=c.getContext('2d');x.fillStyle='#ffcf2a';x.fillRect(0,0,256,128);x.strokeStyle='#a86a00';x.lineWidth=8;x.strokeRect(8,8,240,112);
  x.fillStyle='#7a4a00';x.font='bold 34px system-ui,sans-serif';x.textAlign='center';x.fillText('GOLDEN',128,58);x.fillText('TICKET',128,98);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;
  const pl=new T.Mesh(new T.PlaneGeometry(1.3,.65),new T.MeshStandardMaterial({map:t,side:T.DoubleSide,metalness:.4,roughness:.3,emissive:col(0x6a4a00),emissiveIntensity:.6}));pl.position.y=.6;g.add(pl);
  const ring=new T.Mesh(new T.RingGeometry(1,1.25,32),new T.MeshBasicMaterial({color:new T.Color(2,1.6,.4),transparent:true,opacity:.7,side:T.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.y=.05;g.add(ring);g.userData.ring=ring;g.userData.card=pl;
  g.visible=false;scene.add(g);return g}

// ---------- tools 32-39 ----------
TOOLFX.push({c:[3.2,1.2,2.4],w:.4,o:.32},{c:[2.4,3,1.2],w:.55,o:.33},{c:[3.5,1,1],w:.7,o:.38},{c:[3.4,1.4,2.8],w:.85,o:.4},{c:[3,2.4,1.4],w:1,o:.42},{c:[1.6,2.4,3.6],w:1.2,o:.45},{c:[3.6,2,3],w:1.6,o:.5},{c:[3.6,3,3.6],w:9,o:.55,sky:1});
function extraTool(k,m,handle,tip,H){switch(k){
  case 32:{m(new T.CylinderGeometry(.03,.03,.9,8),STD(0xffffff,{roughness:.4}),0,.3,0);const d=m(new T.CylinderGeometry(.32,.32,.1,28),new T.MeshStandardMaterial({map:swirlTex('#ff5aa8','#ffe066'),roughness:.3}),0,.82,0,H);m(new T.SphereGeometry(.07,10,8),glowM([4,1.6,3]),0,.82,-.07);tip.position.set(0,.82,-.1);break}
  case 33:{handle(0xff8ac0,.45);m(new T.CylinderGeometry(.16,.2,.6,14),STD(0x7ad8c8,{roughness:.3}),0,.45,-.25,H);m(new T.SphereGeometry(.18,12,10,0,Math.PI*2,0,Math.PI/2),STD(0xffd86a,{roughness:.25}),0,.45,-.58,-H);m(new T.SphereGeometry(.07,10,8),glowM([2.4,3.4,1.2]),0,.45,-.64);tip.position.set(0,.45,-.68);break}
  case 34:{const cane=new T.MeshStandardMaterial({map:candyCane,roughness:.3});m(new T.CylinderGeometry(.08,.08,1,12),cane,0,.3,-.1,-.25);m(new T.TorusGeometry(.22,.08,10,20,Math.PI),cane,.22,.78,-.22,0,0,0);m(new T.CylinderGeometry(.12,.15,.3,12),STD(0xe2283a,{roughness:.3}),.44,.68,-.3,H);m(new T.SphereGeometry(.07,10,8),glowM([4,1.2,1]),.44,.68,-.48);tip.position.set(.44,.68,-.5);break}
  case 35:{handle(0x2a2a30,.45);m(new T.SphereGeometry(.3,18,14),STD(0xff7ab8,{roughness:.2}),0,.5,-.25);m(new T.CylinderGeometry(.1,.14,.4,12),STD(0xff7ab8,{roughness:.2}),0,.5,-.62,H);m(new T.SphereGeometry(.16,12,10),new T.MeshStandardMaterial({color:0xffb4dc,transparent:true,opacity:.6,roughness:.05}),0,.5,-.9);tip.position.set(0,.5,-.92);break}
  case 36:{handle(0xffffff,.35);m(new T.CylinderGeometry(.2,.2,.55,16),STD(0xfff0f6,{roughness:.35}),0,.55,-.1);m(new T.CylinderGeometry(.21,.21,.16,16),STD(0xb88af0,{roughness:.35}),0,.88,-.1);for(let i=0;i<6;i++)m(new T.CylinderGeometry(.03,.03,.06,6),STD(candyCols[i]),Math.cos(i)*.12,.97,-.1+Math.sin(i)*.12);tip.position.set(0,1,-.1);break}
  case 37:{m(new T.CylinderGeometry(.04,.05,.9,8),STD(0xffffff,{roughness:.3}),0,.3,0);const rc=STD(0x8ad8ff,{roughness:.05,metalness:.2,transparent:true,opacity:.85,emissive:col(0x2a6aa8),emissiveIntensity:.6,flatShading:true});
    for(let i=0;i<7;i++){const q=m(new T.OctahedronGeometry(.13+(i%3)*.04,0),i%2?rc:STD(0xffb4f0,{roughness:.05,transparent:true,opacity:.85,emissive:col(0xa83a8a),emissiveIntensity:.6,flatShading:true}),Math.cos(i*1.3)*.13,.8+(i%4)*.09,Math.sin(i*1.3)*.13);q.scale.set(1,1.6,1)}tip.position.set(0,1.05,0);break}
  case 38:{handle(0x7ad8c8,.4);m(new T.CylinderGeometry(.28,.22,.42,16),STD(0x7ad8c8,{roughness:.3}),0,.4,-.15);m(new T.SphereGeometry(.42,16,12),STD(0xffb4dc,{roughness:.95}),0,.85,-.15).scale.set(1,.8,1);m(new T.SphereGeometry(.28,12,10),STD(0xb4dcff,{roughness:.95}),.22,1.05,-.1);tip.position.set(0,1,-.4);break}
  case 39:{m(new T.CylinderGeometry(.06,.08,.55,10),STD(0xffffff),0,.2,0);[0xff5a5a,0xffa03a,0xffe050,0x5ad85a,0x5ab4ff,0xb05aff].forEach((c,i)=>m(new T.TorusGeometry(.42-i*.05,.035,8,30,Math.PI),STD(c,{emissive:col(c),emissiveIntensity:.5}),0,.55,0));m(new T.SphereGeometry(.12,10,8),STD(0xffffff,{roughness:.9}),-.42,.55,0);m(new T.SphereGeometry(.12,10,8),STD(0xffffff,{roughness:.9}),.42,.55,0);tip.position.set(0,.95,0);break}
}}

// ---------- the ride, candy style: lollipop antennas, gumdrop lights, sprinkles and cotton candy ----------
function candyRide(type,g,m){const pop=new T.MeshStandardMaterial({map:swirlTex('#ff5aa8','#fff6c8'),roughness:.3}),gum=c=>STD(c,{roughness:.2,emissive:col(c),emissiveIntensity:.25}),cc=STD(0xffb4dc,{roughness:.95});
  if(type==='kart'){[-1,1].forEach(s=>{m(new T.CylinderGeometry(.02,.02,.9,6),STD(0xffffff),s*.4,1.5,1.15);m(new T.CylinderGeometry(.16,.16,.05,18),pop,s*.4,1.98,1.15,Math.PI/2)});[0xff6fb0,0x7ad8c8,0xffd86a].forEach((c,i)=>m(new T.SphereGeometry(.09,10,8),gum(c),-.25+i*.25,.75,-1.62))}
  if(type==='hover'){m(new T.SphereGeometry(.42,12,10),cc,-.3,2.75,.2);m(new T.SphereGeometry(.36,12,10),STD(0xb4dcff,{roughness:.95}),.3,2.72,.3);[[-.82,-.95],[.82,-.95],[-.84,.9],[.84,.9]].forEach(([x,z],i)=>m(new T.SphereGeometry(.13,10,8),gum(candyCols[i]),x,.55,z))}
  if(type==='rocket'){const cane=new T.MeshStandardMaterial({map:candyCane,roughness:.3});[-.2,.55].forEach(z=>m(new T.TorusGeometry(.5,.05,8,26),cane,0,.85,z));m(new T.SphereGeometry(.16,12,10),STD(0xe0182a,{roughness:.2}),0,.85,-2.45);m(new T.CylinderGeometry(.02,.02,.3,5),STD(0x3a6a2a),.05,1.05,-2.45,0,0,.4)}}

// ---------- the world ----------
if(CA>=0){const a=CA,s0=SB[a],s1=Math.min(SB[a+1],SEND),sm=S_MID[a],o={};seed=1201;
  const STAND=STANDS[a].pos,okMesa=(x,z,r)=>!inField(a,x,z)&&Math.hypot(x-STAND.x,z-STAND.z)>8+r&&areaAt(x,z)===a;
  const farKeep=(s,dd,r)=>{if(Math.abs(s-CQ.bridge)<7+r&&dd<14+r)return false;for(const k of [CQ.catch,CQ.grid])if(Math.hypot(s-(CQ.bridge+k[0]),dd-k[1])<k[2]+r+2)return false;return true};
  // spot on the mesa side (d>0) or the far side (d<0), clear of the field, stand, gate, bridge and activities
  const spot=(r,d0,d1,side,tries)=>{for(let t=0;t<(tries||60);t++){const s=s0+8+rnd()*(s1-s0-12),dd=d0+rnd()*(d1-d0),sd=side||(rnd()<.5?1:-1);P2W(s,sd*(RIM+dd),o);
      if(sd>0?(s<s0+14&&dd<52)||!okMesa(o.x,o.z,r):!farKeep(s,dd,r))continue;return{x:o.x,z:o.z,y:hAt(o.x,o.z),s,dd,sd,nx:o.nx,nz:o.nz}}return null};
  const dum=new T.Object3D();
  const inst=(geo,mat,list,f,cols)=>{const im=new T.InstancedMesh(geo,mat,Math.max(1,list.length));list.forEach((p,i)=>{f(p,i);dum.updateMatrix();im.setMatrixAt(i,dum.matrix);if(cols)im.setColorAt(i,col(cols[i%cols.length]))});im.count=list.length;im.castShadow=true;im.receiveShadow=true;scene.add(im);return im};
  const many=(n,r,d0,d1,side)=>{const L=[];for(let i=0;i<n;i++){const p=spot(r,d0,d1,side);if(p)L.push(p)}return L};
  // chocolate river over the canyon floor
  {const pos=[],idx=[],n=Math.ceil((SEND+20-s0)/2);for(let i=0;i<=n;i++){const s=s0-4+i*2;[-6.9,6.9].forEach(d=>{P2W(s,d,o);pos.push(o.x,-.18,o.z)})}for(let i=0;i<n;i++){const q=i*2;idx.push(q,q+2,q+1,q+1,q+2,q+3)}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();CRIVER=new T.Mesh(g,STD(0x5a2e16,{roughness:.12,metalness:.15,emissive:col(0x2a1004),emissiveIntensity:.5}));scene.add(CRIVER)}
  // cotton candy trees: a white stick and a big fluffy puff, pink / blue / mint / lilac
  {const stick=new T.CylinderGeometry(.12,.16,4.2,8);stick.translate(0,2.1,0);const L=many(70,2.2,3,40);
   inst(stick,STD(0xfff6ee,{roughness:.6}),L,p=>{const k=.8+rnd()*.6;dum.position.set(p.x,p.y-.1,p.z);dum.rotation.set(0,0,(rnd()-.5)*.15);dum.scale.set(k,k,k)});
   const puffG=merge([new T.IcosahedronGeometry(1.6,1),new T.IcosahedronGeometry(1.1,1).translate(1.1,-.3,.3),new T.IcosahedronGeometry(1.15,1).translate(-1,-.2,-.4),new T.IcosahedronGeometry(1,1).translate(.2,.7,-.9)].map(g=>tint(g,0xffffff)));
   inst(puffG,STD(0xffffff,{vertexColors:true,roughness:.95,flatShading:true}),L,p=>{const k=.8+rnd()*.6;dum.position.set(p.x,p.y-.1+4.4*k,p.z);dum.rotation.set(0,rnd()*6,0);dum.scale.set(k,k*.85,k)},[0xffb4dc,0xb4dcff,0xb4f0d8,0xd8c0ff,0xffc8e0])}
  // giant lollipops on the rims and the skyline
  {const disc=new T.CylinderGeometry(1.8,1.8,.35,32);const mats=[['#ff5aa8','#fff6c8'],['#7ad8c8','#ffffff'],['#ffb43a','#ff5a5a'],['#b88af0','#fff0f6']].map(c=>new T.MeshStandardMaterial({map:swirlTex(...c),roughness:.25}));
   many(18,2.4,4,44).forEach((p,i)=>{const g=new T.Group();g.position.set(p.x,p.y,p.z);g.rotation.y=Math.atan2(p.nx,p.nz)+(rnd()-.5)*1.2;scene.add(g);const m=part(g);const h=5+rnd()*4;
     m(new T.CylinderGeometry(.12,.14,h,8),STD(0xffffff,{roughness:.5}),0,h/2,0);const d=m(disc,mats[i%4],0,h+1.6,0,Math.PI/2);d.rotation.z=(rnd()-.5)*.3;
     m(new T.TorusGeometry(1.8,.08,8,40),STD(0xffffff,{roughness:.3,transparent:true,opacity:.6}),0,h+1.6,0)})}
  // candy canes stuck in the ground
  {const caneM=[new T.MeshStandardMaterial({map:candyCane,roughness:.3}),new T.MeshStandardMaterial({map:mintStripe,roughness:.3})];
   many(22,1.6,3,42).forEach((p,i)=>{const g=new T.Group();g.position.set(p.x,p.y-.2,p.z);g.rotation.set((rnd()-.5)*.2,rnd()*6,(rnd()-.5)*.2);scene.add(g);const m=part(g);const h=4+rnd()*3;
     m(new T.CylinderGeometry(.32,.32,h,14),caneM[i%2],0,h/2,0);m(new T.TorusGeometry(.9,.32,12,22,Math.PI),caneM[i%2],.9,h,0)})}
  // gumdrops (glossy sugar), sprinkles and rock candy
  inst(new T.SphereGeometry(1,14,10,0,Math.PI*2,0,Math.PI*.55),STD(0xffffff,{roughness:.35,flatShading:false}),many(80,1.2,2,46),p=>{const k=.5+rnd()*1.1;dum.position.set(p.x,p.y-.2*k,p.z);dum.rotation.set(0,rnd()*6,0);dum.scale.set(k,k*1.15,k)},candyCols);
  inst(new T.CylinderGeometry(.05,.05,.3,6),STD(0xffffff,{roughness:.5}),many(900,.1,.5,36),p=>{dum.position.set(p.x,p.y+.05,p.z);dum.rotation.set(Math.PI/2,rnd()*6,0);dum.scale.set(1,1,1)},candyCols);
  {const L=[];for(let i=0;i<70;i++){const s=s0+6+rnd()*(s1-s0-10),sd=rnd()<.5?1:-1,dd=9+rnd()*17;P2W(s,sd*dd,o);L.push({x:o.x,z:o.z,y:hAt(o.x,o.z)})}
   inst(new T.OctahedronGeometry(1,0),STD(0xffffff,{roughness:.05,metalness:.2,transparent:true,opacity:.85,emissive:col(0x3a2a4a),emissiveIntensity:.5,flatShading:true}),L,p=>{const k=.5+rnd()*1.2;dum.position.set(p.x,p.y+k*.6,p.z);dum.rotation.set(rnd()*.6,rnd()*6,rnd()*.6);dum.scale.set(k*.7,k*1.8,k*.7)},[0x8ad8ff,0xffb4f0,0xfff08a,0xb4ffd8,0xd8b4ff])}
  // frosting dripping over both rims
  {const L=[];for(let s=s0+2;s<s1;s+=1.6)[-1,1].forEach(sd=>{P2W(s+rnd(),sd*(RIM-.6),o);L.push({x:o.x,z:o.z,y:hAt(o.x,o.z)})});
   inst(new T.SphereGeometry(.7,10,8),STD(0xffffff,{roughness:.35}),L,p=>{const k=.5+rnd()*.5;dum.position.set(p.x,p.y-1.1-rnd()*.9,p.z);dum.rotation.set(0,0,0);dum.scale.set(k*.8,k*(2.2+rnd()*2.2),k*.8)},[0xfff6fa,0xffd4e8,0xfff6fa,0xfff6fa])}
  // ice cream towers and a gingerbread house as landmarks
  {const scoops=[0xffc8e0,0xc8f0d8,0xfff0c0,0x8a5a3a,0xd8c0ff];[[-40,40],[6,48],[46,38],[-10,56]].forEach(([ds,dd],i)=>{P2W(sm+ds,-(RIM+dd),o);const y=hAt(o.x,o.z),g=new T.Group();g.position.set(o.x,y,o.z);scene.add(g);const m=part(g);const h=9+i*2;
    const cone=new T.Mesh(new T.ConeGeometry(2.6,h,16),new T.MeshStandardMaterial({map:stripeTex('#d89a4a','#b8782a',8,true),roughness:.7}));cone.rotation.x=Math.PI;cone.position.y=h/2;cone.castShadow=true;g.add(cone);
    for(let k=0;k<3;k++)m(new T.SphereGeometry(2.8-k*.4,18,14),STD(scoops[(i+k)%5],{roughness:.6}),(k%2-.5)*.4,h+1.6+k*2.6,0);m(new T.SphereGeometry(.5,12,10),STD(0xe0182a,{roughness:.2}),0,h+8.5,0)})}
  {const p=spot(5,12,24,1,400)||spot(5,10,30,1,400);if(p){const g=new T.Group();g.position.set(p.x,p.y,p.z);g.rotation.y=Math.atan2(-p.nx,-p.nz);scene.add(g);const m=part(g);const gb=STD(0xb8743a,{roughness:.8}),ic=STD(0xffffff,{roughness:.4});
    m(new T.BoxGeometry(5,3.6,4),gb,0,1.8,0);[-1,1].forEach(s=>{const r=m(new T.BoxGeometry(3.2,.35,4.6),gb,s*1.25,4.4,0,0,0,-s*.75);m(new T.BoxGeometry(3.3,.15,4.7),ic,s*1.3,4.62,0,0,0,-s*.75)});
    m(new T.BoxGeometry(1.2,2,.1),STD(0x6a3a1a),0,1,-2.02);m(new T.SphereGeometry(.14,8,6),STD(0xffd86a),.4,1,-2.08);[-1,1].forEach(s=>{m(new T.BoxGeometry(1,1,.1),STD(0xbfe8ff,{emissive:col(0x6a8aa8),emissiveIntensity:.4}),s*1.6,2.2,-2.02);m(new T.BoxGeometry(1.15,1.15,.06),ic,s*1.6,2.2,-2.05)});
    for(let i=0;i<10;i++)m(new T.SphereGeometry(.18,8,6),STD(candyCols[i%6],{roughness:.25}),-2.3+i*.5,3.7,-2.1);m(new T.CylinderGeometry(.3,.3,1.4,10),new T.MeshStandardMaterial({map:candyCane,roughness:.3}),1.6,5.2,.8)}}
  // licorice track along the far rim for the express
  {const t0=s0+10,t1=CQ.bridge-9,pts=[];for(let s=t0;s<=t1;s+=1.5)pts.push(s);const rail=new T.InstancedMesh(new T.BoxGeometry(.18,.16,1.6),STD(0xd8203a,{roughness:.35}),pts.length*2),tie=new T.InstancedMesh(new T.BoxGeometry(2.2,.12,.35),STD(0x1a1418,{roughness:.4}),pts.length);
   pts.forEach((s,i)=>{P2W(s,-(RIM+2.6),o);const y=hAt(o.x,o.z),ang=Math.atan2(-o.nz,o.nx);dum.position.set(o.x,y+.06,o.z);dum.rotation.set(0,ang,0);dum.scale.set(1,1,1);dum.updateMatrix();tie.setMatrixAt(i,dum.matrix);
     [-.75,.75].forEach((e,k)=>{dum.position.set(o.x+o.nx*e,y+.17,o.z+o.nz*e);dum.rotation.set(0,ang,0);dum.updateMatrix();rail.setMatrixAt(i*2+k,dum.matrix)})});[rail,tie].forEach(m=>{m.receiveShadow=true;scene.add(m)});window.CTRACK=[t0+4,t1-4]}
  // pastel sparkles drifting around you in Candy Canyon
  {const n=260,p=new Float32Array(n*3),c=new Float32Array(n*3);for(let i=0;i<n;i++){p[i*3]=(Math.random()-.5)*60;p[i*3+1]=Math.random()*18;p[i*3+2]=(Math.random()-.5)*60;const q=col(candyCols[i%6]);c[i*3]=q.r*2;c[i*3+1]=q.g*2;c[i*3+2]=q.b*2}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('color',new T.BufferAttribute(c,3));CSPARK=new T.Points(g,new T.PointsMaterial({size:.25,map:glowTex,vertexColors:true,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending}));CSPARK.frustumCulled=false;CSPARK.visible=false;scene.add(CSPARK);CANDY_OBJS.push(CSPARK)}}
function candyTick(dt,px,py,pz){if(CSPARK&&CSPARK.visible){CSPARK.position.set(px,py-2,pz);CSPARK.rotation.y+=dt*.05;const p=CSPARK.geometry.attributes.position;for(let i=0;i<p.count;i+=7){let y=p.getY(i)+dt*.6;if(y>18)y=0;p.setY(i,y)}p.needsUpdate=true}
  if(CRIVER)CRIVER.material.emissiveIntensity=.45+Math.sin(timeU.value*.8)*.08}

// ---------- helpers at work ----------
const GB_BOOST=15,GB_COOL=25;const TICKET={o:null,t:0,from:null,to:null,val:0,cool:16};
function candyHelperTick(o,u,id,k,a,st,h,dt,t,here){const sm=S_MID[a],s0=SB[a],s1=Math.min(SB[a+1],SEND);
  if(id==='gummy'){let s=s0+12+k*9.6;if(Math.abs(s-(sm-7))<5)s=sm-7+(s<sm-7?-5:5);P2W(s,RIM+1.7,RO);const hop=Math.abs(Math.sin(t*3.2+k*1.3));o.position.set(RO.x,hAt(RO.x,RO.z)+hop*.45,RO.z);o.rotation.y=Math.atan2(RO.nx,RO.nz);
    u.body.scale.set(1.4*(1+(1-hop)*.12),1.4*(1-(1-hop)*.14+hop*.05),1.4*(1+(1-hop)*.12));u.t+=dt*Math.min(5,1+st.own[A_i(a,id)]/Math.max(1,h[id].length)*.3);
    if(u.t>1&&here){u.t=0;tmp.set(RO.x-RO.nx*.6,o.position.y+1.6,RO.z-RO.nz*.6);spawnPop(tmp,lobTo(tmp,s+(Math.random()-.5)*4,RIM*(.1+Math.random()*.6),a,4+Math.random()*2),.8);if(Math.hypot(o.position.x-P.pos.x,o.position.z-P.pos.z)<16)popSnd(.3)}return}
  if(id==='cupcake'){u.ph=(u.ph||k*1.7)+dt*.25;const s=sm+Math.sin(u.ph*.6+k)*44,d=Math.cos(u.ph*.9+k*2)*13;P2W(s,d,RO);o.position.set(RO.x,LEVEL[a]+16+k*2.2+Math.sin(u.ph*2)*1.2,RO.z);
    o.rotation.y+=dt*.6;o.rotation.z=Math.sin(u.ph*2)*.08;u.prop.rotation.y+=dt*30;if(here&&Math.random()<dt*7)spawnPop(tmp.set(o.position.x,o.position.y-.3,o.position.z),new T.Vector3((Math.random()-.5)*1.5,-2,(Math.random()-.5)*1.5),1.1);return}
  if(id==='gumball'){const spots=[s0+20,s0+44,sm+22,s1-16],s=spots[k%4];P2W(s,RIM+5,RO);o.position.set(RO.x,hAt(RO.x,RO.z),RO.z);o.rotation.y=Math.atan2(RO.nx,RO.nz);
    if(u.boost===undefined){u.boost=0;u.cool=0}u.boost=Math.max(0,u.boost-dt);u.cool=Math.max(0,u.cool-dt);const on=u.boost>0;
    u.crank.rotation.z-=dt*(on?9:.4);u.balls.rotation.y+=dt*(on?3:.15);u.balls.position.y=5.4+(on?Math.abs(Math.sin(t*12))*.08:0);
    const ready=u.cool<=0&&!on;u.plate.material.emissiveIntensity=ready?.8+Math.sin(t*4)*.5:.1;
    if(here){const pw=new T.Vector3();u.plate.getWorldPosition(pw);if(ready&&Math.hypot(P.pos.x-pw.x,P.pos.z-pw.z)<1.4){u.boost=GB_BOOST;u.cool=GB_BOOST+GB_COOL;popSnd(.8);ding(true);flash(pw,3);ST.gumball=(ST.gumball||0)+1;toast('Gumball avalanche! This machine pays triple for 15 seconds.')}
      if(!ST.gumballTip&&Math.hypot(P.pos.x-o.position.x,P.pos.z-o.position.z)<12){ST.gumballTip=1;toast('Step on the gold coin pad in front of a gumball machine for a gumball avalanche!')}
      if(on){const whole=helperShare(a,'gumball',h)*3*dt*PM();yetiPay(a,whole);u.acc=(u.acc||0)+whole;if((u.accT=(u.accT||0)+dt)>1.2){const sp=screenOf(YV.copy(o.position).add(AV2.set(0,9,0)));if(sp)floatAt(sp.x,sp.y,'+'+fmt(u.acc));u.acc=0;u.accT=0}}
      if(Math.random()<dt*(on?30:5)){tmp.set(o.position.x-RO.nx*1.6,o.position.y+3.4,o.position.z-RO.nz*1.6);spawnPop(tmp,lobTo(tmp,s+(Math.random()-.5)*8,RIM*(Math.random()*.9-.2),a,on?8+Math.random()*4:4+Math.random()*2),on?1.3:1.1)}}
    return}
  if(id==='ccloud'){u.ph=(u.ph||k*2)+dt*.12;const s=sm+(k-1)*36+Math.sin(u.ph)*10,d=Math.sin(u.ph*.7+k)*9;P2W(s,d,RO);o.position.set(RO.x,LEVEL[a]+27+k*3+Math.sin(u.ph*3)*.8,RO.z);o.rotation.y=Math.atan2(-RO.nx,-RO.nz);
    u.puffs.forEach((p,i)=>p.scale.setScalar(1+Math.sin(t*1.5+i)*.04));if(here&&Math.random()<dt*24)spawnPop(tmp.set(o.position.x+(Math.random()-.5)*6,o.position.y-1.6,o.position.z+(Math.random()-.5)*3),new T.Vector3((Math.random()-.5)*1.5,-1.5,(Math.random()-.5)*1.5),1.2);return}
  if(id==='train'){const tr=window.CTRACK||[s0+14,s1-14];u.ph=(u.ph||k)+dt*.05;const q=(Math.sin(u.ph*Math.PI*2/2+k*2)+1)/2,dir=Math.cos(u.ph*Math.PI+k*2);const s=tr[0]+(tr[1]-tr[0])*q;P2W(s,-(RIM+2.6),RO);
    o.position.set(RO.x,hAt(RO.x,RO.z)+.15,RO.z);{const Dx=dir>0?RO.nz:-RO.nz,Dz=dir>0?-RO.nx:RO.nx;o.rotation.y=Math.atan2(-Dx,-Dz)}u.wheels.forEach(w=>w.rotation.x-=dt*4*Math.sign(dir||1));
    u.smoke.forEach(sp=>{sp.userData.t=(sp.userData.t+dt*.5)%1;const qq=sp.userData.t;sp.position.set(0,3.2+qq*3,-1.1+qq*1.5);sp.scale.setScalar(.6+qq*1.8);sp.material.opacity=.5*(1-qq)});
    if(here&&Math.random()<dt*14){tmp.set(o.position.x+RO.nx*1.4,o.position.y+2,o.position.z+RO.nz*1.4);spawnPop(tmp,lobTo(tmp,s+(Math.random()-.5)*6,-RIM*(Math.random()*.7),a,4+Math.random()*3),1.15)}
    if(k===0&&here)ticketTick(a,h,dt,o);return}}
function ticketTick(a,h,dt,train){const B=TICKET;if(!B.o)B.o=goldenTicket();const o=B.o;
  if(B.t===0){B.cool-=dt;const w=W2P(P.pos.x,P.pos.z);if(B.cool<=0&&Math.abs(w.d)>RIM&&Math.abs(w.d)<RIM+32){B.from=new T.Vector3(train.position.x,train.position.y+3,train.position.z);const ang=Math.random()*6.28,r=2.5+Math.random()*2;
      B.to=new T.Vector3(P.pos.x+Math.cos(ang)*r,0,P.pos.z+Math.sin(ang)*r);if(!legal(B.to.x,B.to.z))B.to.set(P.pos.x,0,P.pos.z);B.to.y=hAt(B.to.x,B.to.z)+.4;B.t=.001;B.val=helperShare(a,'train',h)*h.train.length*40*PM();o.visible=true;popSnd(.5);
      if(!ST.ticketTip){ST.ticketTip=1;toast('A golden ticket flew out of the Licorice express! Grab it before it blows away.')}}return}
  B.t+=dt;if(B.t<2.4){const q=B.t/2.4;o.position.lerpVectors(B.from,B.to,q);o.position.y+=Math.sin(q*Math.PI)*24;o.userData.card.rotation.y+=dt*8;return}
  const life=B.t-2.4;o.position.copy(B.to);o.userData.card.position.y=.6+Math.sin(life*4)*.12;o.userData.card.rotation.y+=dt*2;const sc=1+Math.sin(life*5)*.12;o.userData.ring.scale.set(sc,sc,sc);
  if(Math.hypot(P.pos.x-B.to.x,P.pos.z-B.to.z)<1.6){yetiPay(a,B.val);ST.ticket=(ST.ticket||0)+1;flash(o.position,3);ding(true);const sp=screenOf(YV.copy(o.position).add(AV2.set(0,1.5,0)));if(sp)floatAt(sp.x,sp.y,`GOLDEN TICKET! +${fmt(B.val)} popcorn`);B.t=0;B.cool=20+Math.random()*14;o.visible=false;return}
  if(life>9){B.t=0;B.cool=14+Math.random()*10;o.visible=false}}
