// ---------- across the canyon: a bridge in every area, and a task + a puzzle on the far side ----------
// Gulch: mine trestle -> gold rush (find 5 nuggets, dump them in the cart) + fix the mine track (rotate rail tiles)
// Badlands: stone arch -> lost eggs (carry 4 eggs home to the nest) + footprint memory (repeat the glowing sequence)
// Frozen Night: ice bridge -> ice fishing (catch 3 glowing fish) + star pillars (light all five; each one flips its neighbours)
// Jungle Falls: timber bridge -> light the 4 temple torches to unseal the chest + glyph pillars (match the tablet)
// Progress is saved per area in S.areas[a].q (bit 1 = task, bit 2 = puzzle); co-op guests keep their own copy.
const QB=[60,185,S_MID[2]+40,S_MID[3]-29];                         // where each bridge crosses
const QZONE=[[22,104],[146,230],[S_MID[2]-2,S_MID[2]+86],[S_MID[3]-40,S_MID[3]+44]];   // far-side walkable stretch
const Q={a:[],carry:null,dbg:{}};
const QG=(()=>{try{const v=JSON.parse(localStorage.getItem('canyon-gq-v1'));return Array.isArray(v)?v:[0,0,0,0]}catch(e){return[0,0,0,0]}})();
function qBits(a){return (typeof CO!=='undefined'&&CO.role==='guest')?(QG[a]||0):(S.areas[a].q||0)}
function qDone(a,b){return !!(qBits(a)&b)}
function qMark(a,b){if(typeof CO!=='undefined'&&CO.role==='guest'){QG[a]=(QG[a]||0)|b;try{localStorage.setItem('canyon-gq-v1',JSON.stringify(QG))}catch(e){}}else{S.areas[a].q=(S.areas[a].q||0)|b;dirty=true}}
const qfp=(a,ds,dd)=>{const o={};P2W(QB[a]+ds,-(RIM+dd),o);o.y=hAt(o.x,o.z);o.ry=Math.atan2(o.nx,o.nz);return o};   // a far-side spot; ry faces the canyon
const qd=(o,x,z)=>Math.hypot(P.pos.x-(x!==undefined?x:o.x),P.pos.z-(z!==undefined?z:o.z));
function qReward(a,b,title){qMark(a,b);const guest=CO.role==='guest',whole=Math.max(autoRate(a)*PM()*300,AREAS[a].goal*.003);if(!guest)addGK(2);yetiPay(a,whole);fanfare();
  ST.quests=(ST.quests||0)+1;if(b===2)ST.puzzles=(ST.puzzles||0)+1;(typeof stSave==="function"&&stSave());banner(title,(guest?'':'+2 Golden Kernels · ')+money$(whole*price(a)),1)}
const qStone=STD(0x8a8676,{roughness:.95,flatShading:true}),qWood=STD(0x8a5c32,{roughness:.85}),qDark=STD(0x14110c,{roughness:1}),qGold=STD(0xffc21a,{metalness:.6,roughness:.25,emissive:col(0x6a4300),emissiveIntensity:.6});
const qGlow=(g,c,k,x,y,z)=>{const s=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:new T.Color(...c),transparent:true,depthWrite:false,blending:T.AdditiveBlending}));s.scale.setScalar(k);s.position.set(x||0,y||0,z||0);g.add(s);return s};
const qGroup=o=>{const g=new T.Group();g.position.set(o.x,o.y,o.z);g.rotation.y=o.ry;scene.add(g);g.updateMatrixWorld(true);return g};
function qLabel(text,bg,fg){const c=document.createElement('canvas');c.width=256;c.height=64;const x=c.getContext('2d');x.fillStyle=bg;x.fillRect(0,0,256,64);x.fillStyle=fg;x.font='bold 30px system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(text,128,34);
  const t=new T.CanvasTexture(c);return new T.Mesh(new T.PlaneGeometry(2.4,.6),new T.MeshStandardMaterial({map:t,roughness:.8}))}

// ---------- bridges (the Jungle's timber bridge is built with the jungle) ----------
function qBridge(a,style){const s=QB[a],o={};P2W(s,RIM+1,o);const ax=o.x,az=o.z,ay=hAt(o.x,o.z);P2W(s,-(RIM+1),o);const bx=o.x,bz=o.z,by=hAt(o.x,o.z);
  const sag=style==='trestle'?.6:style==='arch'?-3.6:-2.2,B={ax,az,ay,bx,bz,by,s,sag,w2:style==='arch'?2.6:1.7,top:style==='arch'?.3:.13};BRIDGES.push(B);
  const ang=Math.atan2(bx-ax,bz-az),px=Math.cos(ang),pz=-Math.sin(ang),L=Math.hypot(bx-ax,bz-az);
  const at=(t,e,h)=>new T.Vector3(ax+(bx-ax)*t+px*e,ay+(by-ay)*t-Math.sin(t*Math.PI)*sag+(h||0),az+(bz-az)*t+pz*e);
  const G=[],dum=new T.Object3D(),up=new T.Vector3(0,1,0);
  const seg=(p1,p2,w,h,c)=>{const g=new T.BoxGeometry(w,h,p1.distanceTo(p2));dum.position.copy(p1).add(p2).multiplyScalar(.5);dum.up.copy(up);dum.lookAt(p2);dum.updateMatrix();g.applyMatrix4(dum.matrix);G.push(tint(g,c))};
  const geo=(g,x,y,z,c,ry,rx,sx,sy,sz)=>{dum.position.set(x,y,z);dum.rotation.set(rx||0,ry||0,0,'YXZ');dum.scale.set(sx||1,sy||1,sz||1);dum.updateMatrix();g.applyMatrix4(dum.matrix);dum.scale.set(1,1,1);G.push(tint(g,c))};
  const N=40,extra=[];
  if(style==='trestle'){
    const woods=[0x9a6a3e,0x8a5c32,0x7e5430];for(let i=0;i<=N;i++){const p=at(i/N,0,0);geo(new T.BoxGeometry(3,.2,L/N*.8),p.x,p.y,p.z,woods[i%3],ang)}
    for(let i=0;i<N;i++){const t0=i/N,t1=(i+1)/N;[-.55,.55].forEach(e=>seg(at(t0,e,.16),at(t1,e,.16),.12,.1,0x8a8f98));[-1.2,1.2].forEach(e=>seg(at(t0,e,-.25),at(t1,e,-.25),.3,.3,0x5e3f22))}
    // timber bents down to the canyon floor, X-braced
    for(let i=1;i<8;i++){const t=i/8,c=at(t,0,0),fy=hAt(c.x,c.z)-.5;[-1.6,1.6].forEach(e=>seg(at(t,e,-.3),new T.Vector3(c.x+px*e*1.6,fy,c.z+pz*e*1.6),.3,.3,0x6a4626));
      for(let k=0;k<3;k++){const y0=c.y-.3-(c.y-fy)*k/3,y1=c.y-.3-(c.y-fy)*(k+1)/3,w0=1.6*(1+.6*k/3),w1=1.6*(1+.6*(k+1)/3);seg(new T.Vector3(c.x-px*w0,y0,c.z-pz*w0),new T.Vector3(c.x+px*w1,y1,c.z+pz*w1),.14,.14,0x7a5230);seg(new T.Vector3(c.x+px*w0,y0,c.z+pz*w0),new T.Vector3(c.x-px*w1,y1,c.z-pz*w1),.14,.14,0x7a5230);seg(new T.Vector3(c.x-px*w1,y1,c.z-pz*w1),new T.Vector3(c.x+px*w1,y1,c.z+pz*w1),.16,.16,0x6a4626)}}
    for(let i=0;i<=10;i++){const t=i/10;[-1.55,1.55].forEach(e=>seg(at(t,e,-.1),at(t,e,1.1),.16,.16,0x6a4626))}for(let i=0;i<10;i++)[-1.55,1.55].forEach(e=>seg(at(i/10,e,1.1),at((i+1)/10,e,1.1),.14,.12,0x8a5c32));
  }else if(style==='arch'){
    // a natural sandstone arch: banded rock, thick where it meets the canyon walls
    const bands=[0xb8643a,0xc87a48,0xa8542e,0xd08a58,0x9c4c2a];for(let i=0;i<=N;i++){const t=i/N,p=at(t,0,0),th=1.6+Math.pow(Math.abs(t-.5)*2,3)*12;
      geo(new T.BoxGeometry(4.6,th,L/N*1.25),p.x,p.y-th/2+.3,p.z,bands[i%5],ang,0,1,1,1);
      if(i%3===0)[-1,1].forEach(e=>geo(new T.DodecahedronGeometry(.9+Math.random()*.6,0),p.x+px*e*2.2,p.y-th*.6,p.z+pz*e*2.2,bands[(i+2)%5],Math.random()*3,Math.random()))}
    for(let i=0;i<=N;i++){const p=at(i/N,0,.3);geo(new T.BoxGeometry(4.2,.12,L/N*1.1),p.x,p.y,p.z,i%2?0xd49a68:0xc88c5c,ang)}
    for(let i=0;i<=12;i++){const t=i/12;[-1,1].forEach(e=>{const p=at(t,e*2.05,.55);geo(new T.DodecahedronGeometry(.35,0),p.x,p.y,p.z,0x9c4c2a,t*7,t*3)})}
  }else{
    // an ice bridge: clear ice blocks under a snowy deck, low ice parapets with blue lamps, icicles underneath
    for(let i=0;i<=N;i++){const t=i/N,p=at(t,0,0);geo(new T.BoxGeometry(3.4,.3,L/N*1.05),p.x,p.y+.05,p.z,i%2?0xf4f8ff:0xe8f0ff,ang);[-1.6,1.6].forEach(e=>{const q=at(t,e,.4);geo(new T.BoxGeometry(.4,.8,L/N*1.05),q.x,q.y,q.z,0xbfe6ff,ang)})}
    const ice=new T.Mesh(new T.BufferGeometry(),STD(0xa8dcff,{roughness:.08,metalness:.1,transparent:true,opacity:.72,emissive:col(0x2a6aa8),emissiveIntensity:.5}));const IG=[];
    for(let i=0;i<=N;i++){const t=i/N,p=at(t,0,-.7),th=1.1+Math.pow(Math.abs(t-.5)*2,3)*6;const g=new T.BoxGeometry(3.6,th,L/N*1.05);dum.position.set(p.x,p.y-th/2+.4,p.z);dum.rotation.set(0,ang,0);dum.updateMatrix();g.applyMatrix4(dum.matrix);IG.push(tint(g,0xffffff));
      if(i%2===0)for(let k=0;k<2;k++){const c=new T.ConeGeometry(.12+Math.random()*.1,.8+Math.random()*1.4,6).rotateX(Math.PI);dum.position.set(p.x+px*(Math.random()*3-1.5),p.y-th+.1-.5,p.z+pz*(Math.random()*3-1.5));dum.rotation.set(0,0,0);dum.updateMatrix();c.applyMatrix4(dum.matrix);IG.push(tint(c,0xffffff))}}
    ice.geometry=merge(IG);ice.material.vertexColors=true;scene.add(ice);
    for(let i=0;i<=8;i++){const t=i/8;[-1.6,1.6].forEach(e=>{const q=at(t,e,1);const l=new T.Mesh(new T.SphereGeometry(.16,10,8),new T.MeshBasicMaterial({color:new T.Color(.6,1.4,2.2)}));l.position.copy(q);scene.add(l);extra.push(l)})}}
  // landings: a short stone or timber pad at each end
  [[0,-1],[1,1]].forEach(([t,sg])=>{const c=at(t,0,0),gy=t?by:ay;for(let k=0;k<4;k++){const off=-sg*(.6+k*.8);geo(new T.BoxGeometry(style==='arch'?4.6:3.6,.25,.75),c.x+Math.sin(ang)*off,gy+.05,c.z+Math.cos(ang)*off,style==='ice'?0xe8f0ff:style==='arch'?0xc88c5c:0x8a5c32,ang)}});
  const mesh=new T.Mesh(merge(G),STD(0xffffff,{vertexColors:true,roughness:style==='ice'?.5:.88,flatShading:style==='arch'}));mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh);return B}
qBridge(0,'trestle');qBridge(1,'arch');qBridge(2,'ice');

// ---------- interactables ----------
// each: {a, x,z, r (reach), text() -> prompt or '', use()}
const QI=[];const qAdd=(a,o,r,text,use)=>{const it={a,x:o.x,z:o.z,r,text,use};QI.push(it);return it};
let QNEAR=null;
function questPrompt(){QNEAR=null;let best=1e9;for(const it of QI){if(it.a!==curA)continue;const d=qd(it);if(d<it.r&&d<best){const t=it.text();if(t){best=d;QNEAR={it,t}}}}return QNEAR?QNEAR.t:''}
function questUse(){questPrompt();if(QNEAR)QNEAR.it.use()}
const qTicks=[];
const QTIPS=['There\'s a gold mine across the trestle bridge. Go take a look!','Cross the stone arch: lost dino eggs need a hand getting home','Cross the ice bridge: there\'s a frozen lake and some strange star pillars','The temple across the bridge is sealed. Its torches have gone out'];
function questTick(dt,t){for(const f of qTicks)f(dt,t);
  // a one-time nudge the first time you come near each bridge
  {const a=curA,B=BRIDGES.find(b=>Math.abs(b.s-QB[a])<1);if(B&&!((ST.qtip||0)&(1<<a))&&Math.hypot(P.pos.x-B.ax,P.pos.z-B.az)<12){ST.qtip=(ST.qtip||0)|(1<<a);(typeof stSave==="function"&&stSave());toast(QTIPS[a])}}
  if(Q.carry){const c=Q.carry;camera.getWorldDirection(QV);const k=P.tp?1.1:.9;c.position.set(P.pos.x+QV.x*k,P.pos.y+(P.tp?1.1:1.05),P.pos.z+QV.z*k)}}
const QV=new T.Vector3();
const blip=(f,d)=>tone('triangle',f,f*1.01,.18,d||.25);

// ================= SUNSET GULCH =================
{const a=0;
 // the mine: a rock mound with a timbered portal, rails out to an ore cart
 const M=qfp(a,16,20),g=qGroup(M),m=part(g);
 const rock=STD(0xb0623a,{roughness:.95,flatShading:true});m(new T.DodecahedronGeometry(6,1),rock,0,0,3.5).scale.set(1.3,.75,.8);m(new T.DodecahedronGeometry(3.5,0),rock,-5,-.5,4).scale.set(1,.8,.9);m(new T.DodecahedronGeometry(3,0),rock,5.5,-.5,4.5);
 m(new T.BoxGeometry(2.6,3.2,1.5),qDark,0,1.6,-.2);[-1.5,1.5].forEach(x=>m(new T.BoxGeometry(.4,3.6,.4),qWood,x,1.8,-.9));m(new T.BoxGeometry(3.8,.5,.5),qWood,0,3.7,-.9);
 const sign=qLabel('GOLD MINE','#5a3a1e','#ffd23a');sign.position.set(0,4.4,-1.05);sign.rotation.y=Math.PI;g.add(sign);
 const lamp=m(new T.SphereGeometry(.16,10,8),new T.MeshBasicMaterial({color:new T.Color(2.4,1.6,.6)}),1.5,3,-1.3);qGlow(g,[2,1.2,.4],2.2,1.5,3,-1.3);
 for(let i=0;i<9;i++){m(new T.BoxGeometry(1.8,.12,.3),qWood,0,.08,-1.2-i*.7);}[-.5,.5].forEach(x=>m(new T.BoxGeometry(.08,.1,6.4),STD(0x8a8f98,{metalness:.6,roughness:.4}),x,.18,-4));
 const cart=new T.Group();cart.position.set(0,.2,-6.2);g.add(cart);const cm=part(cart);const iron=STD(0x5a5e66,{metalness:.5,roughness:.5});
 cm(new T.CylinderGeometry(1.15,.8,1,4,1,true),iron,0,.75,0,0,Math.PI/4).material.side=T.DoubleSide;cm(new T.BoxGeometry(1.1,.1,1.1),iron,0,.25,0);[-1,1].forEach(x=>[-1,1].forEach(z=>cm(new T.CylinderGeometry(.22,.22,.12,12),qDark,x*.55,.15,z*.45,0,0,Math.PI/2)));
 const ore=cm(new T.DodecahedronGeometry(.55,0),qGold,0,1.1,0);ore.scale.set(1.2,.5,1.2);ore.visible=false;
 const cartP=qfp(a,16,13.8);
 // gold nuggets hidden around the far side
 const spots=[[-24,8],[-10,24],[4,6],[30,12],[38,25]],NG=[];const got=()=>NG.filter(n=>!n.g.visible).length;
 spots.forEach(([ds,dd])=>{const o=qfp(a,ds,dd),n=new T.Group();n.position.set(o.x,o.y+.45,o.z);scene.add(n);const nm=part(n);for(let k=0;k<3;k++)nm(new T.DodecahedronGeometry(.18+k*.04,0),qGold,(k-1)*.2,k*.06,(k%2)*.12);qGlow(n,[1.6,1.2,.3],1.6);NG.push({g:n,o})});
 const doneT=()=>qDone(a,1);Q.dbg.ng=NG;Q.dbg.cart=cartP;
 qAdd(a,cartP,3,()=>doneT()?'':got()<5?`Find gold nuggets on this side of the canyon (${got()}/5)`:'<kbd>E</kbd>Dump the gold in the ore cart',()=>{if(doneT()||got()<5)return;ore.visible=true;crunch();flash(new T.Vector3(cartP.x,cartP.y+1.5,cartP.z),4);qReward(a,1,'GOLD RUSH!')});
 qTicks.push((dt,t)=>{const fin=doneT();if(fin)ore.visible=true;NG.forEach((n,i)=>{if(!n.g.visible)return;if(fin){n.g.visible=false;return}n.g.rotation.y+=dt*1.5;n.g.position.y=n.o.y+.45+Math.sin(t*2+i)*.12;
   if(curA===a&&qd(n.o)<1.7){n.g.visible=false;ding(true);flash(n.g.position,2);toast(`Gold nugget! ${got()}/5`+(got()===5?': take them to the ore cart by the mine':''))}})});
 // the track puzzle: rotate rail tiles so the line runs from the buffer stop to the chute
 const C=qfp(a,-14,13),pg=qGroup(C),pm=part(pg),TS=2.4;pm(new T.BoxGeometry(TS*3+1.2,.18,TS*3+1.2),STD(0x8a5a36,{roughness:1}),0,.05,0);
 const railM=STD(0x9aa0a8,{metalness:.6,roughness:.35});
 // cells (c,r): c across 0..2 (x), r 0..2 (z). Directions N(-z),E(+x),S(+z),W(-x)
 const SOL={'0,2':['c',0],'0,1':['c',2],'1,1':['s',0],'2,1':['c',0],'2,0':['c',2]},TL=[];
 const conns=(ty,k)=>(ty==='s'?[1,3]:[3,0]).map(d=>(d+k)%4).sort().join();
 for(let r=0;r<3;r++)for(let c=0;c<3;c++){const key=c+','+r,sol=SOL[key],ty=sol?sol[0]:(Math.random()<.5?'s':'c');const tg=new T.Group();tg.position.set((c-1)*TS,.16,(r-1)*TS);pg.add(tg);const tm=part(tg);
   tm(new T.BoxGeometry(TS*.96,.14,TS*.96),STD((r+c)%2?0x7a5230:0x8a6038,{roughness:.9}),0,0,0);
   const inner=new T.Group();tg.add(inner);const im=part(inner);
   if(ty==='s'){[-.42,.42].forEach(z=>im(new T.BoxGeometry(TS,.1,.1),railM,0,.12,z));for(let i=0;i<4;i++)im(new T.BoxGeometry(.24,.06,1.2),qWood,-TS/2+.3+i*.6,.08,0)}
   else{[TS/2-.42,TS/2+.42].forEach(R=>{const tor=im(new T.TorusGeometry(R,.05,6,16,Math.PI/2),railM,-TS/2,.12,-TS/2,Math.PI/2);tor.rotation.set(Math.PI/2,0,0)});for(let i=0;i<4;i++){const an=(i+.5)/4*Math.PI/2;im(new T.BoxGeometry(.24,.06,1.2),qWood,-TS/2+Math.cos(an)*TS/2,.08,-TS/2+Math.sin(an)*TS/2,0,-an+Math.PI/2)}}
   const k=Math.floor(Math.random()*4);TL.push({c,r,ty,k,sol,inner,tg,cur:k*Math.PI/2})}
 if(TL.every(x=>!x.sol||conns(x.ty,x.k)===conns(x.sol[0],x.sol[1])))TL[3].k=(TL[3].k+1)%4;
 TL.forEach(x=>{x.n=x.k;x.cur=x.n*Math.PI/2});
 // buffer stop on the west, chute on the east
 pm(new T.BoxGeometry(1.2,.2,2.4),qWood,-TS*1.5-.9,.2,TS);[-.42,.42].forEach(z=>pm(new T.BoxGeometry(1.4,.1,.1),railM,-TS*1.5-.7,.3,TS+z));pm(new T.BoxGeometry(.3,.8,1.4),STD(0xc83a2a),-TS*2-.2,.5,TS);
 const chute=new T.Group();chute.position.set(TS*1.5+1.4,0,-TS);pg.add(chute);const chm=part(chute);chm(new T.BoxGeometry(2,1.6,2),qWood,0,.8,0);chm(new T.BoxGeometry(1.6,.1,1.6),qDark,0,1.62,0);const pile=chm(new T.DodecahedronGeometry(.7,0),qGold,0,1.7,0);pile.scale.set(1.3,.5,1.3);pile.visible=false;
 const pcart=new T.Group();pg.add(pcart);const pcm=part(pcart);pcm(new T.CylinderGeometry(.6,.42,.55,4,1,true),iron,0,.55,0,0,Math.PI/4).material.side=T.DoubleSide;pcm(new T.DodecahedronGeometry(.32,0),qGold,0,.75,0);pcart.position.set(-TS*1.5-.6,.2,TS);
 const PATH=[[-1.9,1],[-1,1],[-1,0],[0,0],[1,0],[1,-1],[1.9,-1]].map(([x,z])=>new T.Vector3(x*TS,.2,z*TS));
 Q.dbg.tl=TL;const solved=()=>TL.every(x=>!x.sol||conns(x.ty,x.k)===conns(x.sol[0],x.sol[1]));let run=-1;
 pg.updateMatrixWorld(true);TL.forEach(x=>{const w=new T.Vector3();x.tg.getWorldPosition(w);qAdd(a,{x:w.x,z:w.z},TS*.62,()=>qDone(a,2)||run>=0?'':'<kbd>E</kbd>Rotate the track',()=>{if(qDone(a,2)||run>=0)return;x.k=(x.k+1)%4;x.n++;scrape();if(solved()){run=0;blip(660,.4);toast('The track connects!')}})});
 const BS=qfp(a,-14-TS*1.5,13);qAdd(a,C,7.5,()=>qDone(a,2)?'':(QNEAR?'':'Rotate the rail tiles so the cart can reach the chute'),()=>{});
 qTicks.push((dt,t)=>{TL.forEach(x=>{if(qDone(a,2)&&x.sol&&x.k!==x.sol[1]&&run<0){x.k=x.sol[1];x.n=x.k;x.cur=x.n*Math.PI/2}const want=x.n*Math.PI/2;x.cur+=(want-x.cur)*Math.min(1,dt*10);x.inner.rotation.y=-x.cur});
   if(qDone(a,2)&&run<0){pile.visible=true;pcart.position.copy(PATH[PATH.length-1])}
   if(run>=0){run+=dt*1.4;const i=Math.min(PATH.length-2,Math.floor(run)),f=Math.min(1,run-i);pcart.position.lerpVectors(PATH[i],PATH[i+1],f);if(run>=PATH.length-1){run=-1;pile.visible=true;qReward(a,2,'TRACK FIXED!')}}})}

// ================= DINOSAUR BADLANDS =================
{const a=1;
 const N=qfp(a,14,16),g=qGroup(N),m=part(g);const twig=STD(0x7a5a34,{roughness:1}),hay=STD(0xd8b860,{roughness:1});
 m(new T.TorusGeometry(1.7,.45,8,20),twig,0,.35,0,Math.PI/2);m(new T.CircleGeometry(1.5,20),hay,0,.2,0,-Math.PI/2);for(let i=0;i<22;i++){const an=i/22*6.28;m(new T.CylinderGeometry(.05,.05,1.6,5),twig,Math.cos(an)*1.8,.55,Math.sin(an)*1.8,Math.random(),an,Math.PI/2+.3)}
 const sign=qLabel('NEST','#6a3a1e','#fff3c8');sign.position.set(0,1.9,-2.4);sign.rotation.y=Math.PI;g.add(sign);m(new T.BoxGeometry(.15,1.6,.15),qWood,0,.9,-2.3);
 const eggTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.fillStyle='#f4ead0';x.fillRect(0,0,64,64);for(let i=0;i<40;i++){x.fillStyle=i%2?'#7aa04a':'#a86a3a';x.beginPath();x.arc(Math.random()*64,Math.random()*64,1.5+Math.random()*3,0,7);x.fill()}return new T.CanvasTexture(c)})();
 const eggM=new T.MeshStandardMaterial({map:eggTex,roughness:.6});
 const mkEgg=()=>{const e=new T.Mesh(new T.SphereGeometry(.32,14,10),eggM);e.scale.set(1,1.3,1);e.castShadow=true;return e};
 const EG=[[-26,10],[-6,26],[26,7],[36,22]].map(([ds,dd],i)=>{const o=qfp(a,ds,dd),e=mkEgg();e.position.set(o.x,o.y+.42,o.z);scene.add(e);const gl=qGlow(e,[1.4,1.2,.6],1.3);return{e,o,state:0,i}});   // 0 lost,1 carried,2 home
 Q.dbg.eg=EG;Q.dbg.nest=N;const home=()=>EG.filter(x=>x.state===2).length;
 const nestSpot=k=>{const an=k/4*6.28;return new T.Vector3(N.x+Math.cos(an)*.6,N.y+.5,N.z+Math.sin(an)*.6)};
 EG.forEach(x=>qAdd(a,x.o,1.9,()=>x.state===0&&!Q.carry&&!qDone(a,1)?'<kbd>E</kbd>Pick up the dino egg':'',()=>{if(x.state||Q.carry)return;x.state=1;Q.carry=x.e;x.e.scale.set(.6,.78,.6);blip(520)}));
 const babies=[];
 qAdd(a,N,3.2,()=>qDone(a,1)?'':Q.carry&&EG.some(x=>x.state===1)?'<kbd>E</kbd>Put the egg back in the nest':`Lost dino eggs are scattered over here: bring them home (${home()}/4)`,()=>{const x=EG.find(x=>x.state===1);if(!x)return;x.state=2;Q.carry=null;x.e.scale.set(1,1.3,1);x.e.position.copy(nestSpot(home()-1));ding();
   if(home()===4){EG.forEach(x=>x.e.visible=false);hatch();qReward(a,1,'EGGS HATCHED!')}else toast(`Egg home! ${home()}/4`)});
 function hatch(){for(let k=0;k<4;k++){const b=MK.raptor();b.scale.setScalar(.32);const p=nestSpot(k);b.position.set(p.x,N.y+.2,p.z);b.rotation.y=Math.random()*6;scene.add(b);babies.push(b)}}
 let hatched=false;
 // footprint memory: a totem starts the sequence; step on the stones in the same order
 const F=qfp(a,-16,13),fg=qGroup(F),fm=part(fg);const slabM=[],pads=[];
 for(let i=0;i<6;i++){const c=i%3,r=Math.floor(i/3);const sg=new T.Group();sg.position.set((c-1)*2.6,0,(r-.5)*2.8);fg.add(sg);const sm2=part(sg);
   const mat=STD(0xb87a52,{roughness:.9,emissive:col(0xffa030),emissiveIntensity:0});slabM.push(mat);sm2(new T.CylinderGeometry(1.05,1.15,.3,7),mat,0,.15,0);
   const fp=STD(0x5a3020,{roughness:1});sm2(new T.CylinderGeometry(.28,.3,.06,10),fp,0,.32,.15);[-.35,0,.35].forEach((x,j)=>sm2(new T.BoxGeometry(.13,.06,.55),fp,x,.32,-.25,0,x*.9,0));
   const w=new T.Vector3();fg.updateMatrixWorld(true);sg.getWorldPosition(w);pads.push(w)}
 const tot=new T.Group();tot.position.set(0,0,-3.4);fg.add(tot);const tm=part(tot);tm(new T.CylinderGeometry(.6,.75,1.2,7),qStone,0,.6,0);tm(new T.DodecahedronGeometry(.6,0),STD(0xe8dcc0,{roughness:.8}),0,1.6,0).scale.set(1,.8,1.4);[-1,1].forEach(x=>tm(new T.SphereGeometry(.12,8,6),qDark,x*.28,1.7,.55));
 const TP={x:0,z:0};{const w=new T.Vector3();fg.updateMatrixWorld(true);tot.getWorldPosition(w);TP.x=w.x;TP.z=w.z}
 const NOTES=[392,440,523,587,659,784];let seq=[],mode='idle',show=0,inp=0,lastPad=-1,lit=[0,0,0,0,0,0];Q.dbg.pads=pads;Q.dbg.tot=TP;Q.dbg.mem=()=>({seq,mode,inp});
 qAdd(a,TP,2.4,()=>qDone(a,2)?'':mode==='idle'?'<kbd>E</kbd>Touch the totem: watch the footprints':mode==='input'?'Step on the footprints in the same order':'Watch…',()=>{if(qDone(a,2)||mode!=='idle')return;seq=[];for(let i=0;i<5;i++){let k;do k=Math.floor(Math.random()*6);while(k===seq[i-1]);seq.push(k)}mode='show';show=-.6;inp=0;lastPad=-1});
 qTicks.push((dt,t)=>{
   if(qDone(a,1)&&!hatched){hatched=true;EG.forEach(x=>x.e.visible=false);if(Q.carry&&EG.some(x=>x.e===Q.carry))Q.carry=null;if(!babies.length)hatch()}babies.forEach((b,k)=>{b.position.y=N.y+.2+Math.abs(Math.sin(t*3+k))*.25;b.rotation.y+=dt*(k%2?.6:-.6)});
   EG.forEach(x=>{if(x.state===0&&x.e.visible){x.e.rotation.z=Math.sin(t*2+x.i)*.15}});
   for(let i=0;i<6;i++){lit[i]=Math.max(0,lit[i]-dt*2.2);slabM[i].emissiveIntensity=qDone(a,2)?.35+Math.sin(t*2+i)*.15:lit[i]*1.6}
   if(mode==='show'){const prev=Math.floor(show/.8);show+=dt;const k=Math.floor(show/.8);if(k!==prev&&k>=0&&k<seq.length){lit[seq[k]]=1;blip(NOTES[seq[k]],.35)}if(show>seq.length*.8+.3){mode='input';toast('Your turn: step on them in order')}}
   else if(mode==='input'&&curA===a){let on=-1;pads.forEach((p,i)=>{if(Math.hypot(P.pos.x-p.x,P.pos.z-p.z)<1.05)on=i});
     if(on>=0&&on!==lastPad){lit[on]=1;if(on===seq[inp]){blip(NOTES[on],.3);inp++;if(inp===seq.length){mode='idle';qReward(a,2,'PERFECT MEMORY!')}}else{tone('sawtooth',160,90,.2,.4);toast('Wrong footprint! Touch the totem to try again');mode='idle'}}lastPad=on}})}

// ================= FROZEN NIGHT =================
{const a=2;
 // a frozen lake with three fishing holes and a little hut
 const L=qfp(a,18,16),g=qGroup(L),m=part(g);
 m(new T.CylinderGeometry(8.5,8.8,.3,40),STD(0x9fd6f4,{roughness:.06,metalness:.15,emissive:col(0x1a4a7a),emissiveIntensity:.35}),0,.1,0);
 const HOLES=[[-3.5,-2],[2.5,-3.2],[1,3.2]].map(([x,z])=>{m(new T.CylinderGeometry(.75,.75,.04,20),STD(0x0a2a44,{roughness:.2}),x,.27,z);m(new T.TorusGeometry(.8,.12,6,20),STD(0xeaf6ff,{roughness:.6}),x,.28,z,Math.PI/2);const w=new T.Vector3(x,0,z);g.localToWorld(w);return{x:w.x,z:w.z,lx:x,lz:z}});
 const hut=new T.Group();hut.position.set(6,0,6.5);hut.rotation.y=-.8;g.add(hut);const hm=part(hut);hm(new T.BoxGeometry(3,2.4,2.6),STD(0x8a4a2a,{roughness:.85}),0,1.2,0);hm(new T.ConeGeometry(2.4,1.4,4),STD(0xf4f8ff),0,3.1,0,0,Math.PI/4);hm(new T.BoxGeometry(.9,1.6,.1),qDark,0,.8,-1.31);
 const sign=qLabel('ICE FISHING','#1c3a5a','#bfe8ff');sign.position.set(0,2.2,-1.34);sign.rotation.y=Math.PI;hut.add(sign);
 const bob=new T.Mesh(new T.SphereGeometry(.13,10,8),STD(0xff3a2a,{emissive:col(0x801010),emissiveIntensity:.6}));bob.visible=false;scene.add(bob);
 const fishM=STD(0x7af0ff,{emissive:col(0x2ab8ff),emissiveIntensity:1.2,roughness:.3}),fish=new T.Group();{const fm=part(fish);fm(new T.SphereGeometry(.3,12,8),fishM,0,0,0).scale.set(1.6,.8,.6);fm(new T.ConeGeometry(.25,.4,4),fishM,-.55,0,0,0,0,Math.PI/2)}fish.visible=false;scene.add(fish);
 let F={st:'idle',t:0,h:null,n:0},jump=-1;Q.dbg.holes=HOLES;Q.dbg.F=()=>F;
 HOLES.forEach(h=>qAdd(a,h,1.7,()=>qDone(a,1)?'':F.st==='idle'?`<kbd>E</kbd>Drop a line (${F.n}/3 glowing fish)`:F.st==='wait'&&F.h===h?'Waiting for a bite…':F.st==='bite'&&F.h===h?'<kbd>E</kbd>BITE! Reel it in!':'',()=>{
   if(qDone(a,1))return;if(F.st==='idle'){F={st:'wait',t:1.6+Math.random()*3,h,n:F.n};bob.visible=true;bob.position.set(h.x,L.y+.3,h.z);blip(300,.15)}
   else if(F.st==='bite'&&F.h===h){F.n++;ding(true);jump=0;fish.position.set(h.x,L.y+.3,h.z);fish.visible=true;bob.visible=false;F.st='idle';if(F.n>=3){qReward(a,1,'CATCH OF THE NIGHT!')}else toast(`Caught a glowing fish! ${F.n}/3`)}
   else if(F.st==='wait'&&F.h===h){toast('Too early! It swam off');F.st='idle';bob.visible=false}}));
 // star pillars: five ice obelisks in a ring; touching one flips it and both neighbours. Light them all.
 const SC=qfp(a,-12,14),sg=qGroup(SC),smm=part(sg);smm(new T.CylinderGeometry(5.6,5.8,.2,30),STD(0xdfeefa,{roughness:.8}),0,.06,0);
 const ST5=[];for(let i=0;i<5;i++){const an=i/5*Math.PI*2,x=Math.sin(an)*4,z=Math.cos(an)*4;smm(new T.CylinderGeometry(.35,.6,3,4),STD(0xa8dcff,{roughness:.1,transparent:true,opacity:.85,emissive:col(0x1a4a7a),emissiveIntensity:.4}),x,1.6,z,0,an);
   const mat=STD(0xfff0a0,{emissive:col(0xffd040),emissiveIntensity:0,roughness:.3}),star=smm(new T.OctahedronGeometry(.42,0),mat,x,3.5,z);const gl=qGlow(sg,[2,1.8,.8],3,x,3.5,z);const w=new T.Vector3(x,0,z);sg.localToWorld(w);ST5.push({on:false,mat,star,gl,x:w.x,z:w.z})}
 Q.dbg.st5=ST5;do{ST5.forEach(s=>s.on=Math.random()<.5)}while(ST5.every(s=>s.on));
 ST5.forEach((s,i)=>qAdd(a,s,1.8,()=>qDone(a,2)?'':'<kbd>E</kbd>Touch the star pillar',()=>{if(qDone(a,2))return;[i-1,i,i+1].forEach(j=>{const q=ST5[(j+5)%5];q.on=!q.on});blip(s.on?880:440,.3);if(ST5.every(q=>q.on)){qReward(a,2,'THE STARS ALIGN!');flash(new T.Vector3(SC.x,SC.y+6,SC.z),8)}}));
 qAdd(a,SC,6.5,()=>qDone(a,2)||QNEAR?'':'Light all five stars. Each pillar flips its neighbours too.',()=>{});
 qTicks.push((dt,t)=>{
   if(F.st==='wait'){F.t-=dt;bob.position.y=L.y+.3+Math.sin(t*4)*.03;if(F.t<=0){F.st='bite';F.t=1.1;tone('square',900,700,.12,.12)}}
   else if(F.st==='bite'){F.t-=dt;bob.position.y=L.y+.15+Math.sin(t*30)*.08;if(F.t<=0){F.st='idle';bob.visible=false;if(curA===a)toast('It got away! Try again')}}
   if(jump>=0){jump+=dt;const h=Math.sin(Math.min(1,jump/1.1)*Math.PI)*2.2;fish.position.y=L.y+.3+h;fish.rotation.z=Math.sin(t*20)*.4+jump*3;if(jump>1.1){jump=-1;fish.visible=false}}
   const all=qDone(a,2);ST5.forEach((s,i)=>{const on=all||s.on;s.mat.emissiveIntensity+=((on?1.6:0)-s.mat.emissiveIntensity)*Math.min(1,dt*6);s.gl.visible=on;s.star.rotation.y+=dt*(on?1.5:.3);if(all)s.gl.scale.setScalar(3+Math.sin(t*2+i)*.6)})})}

// ================= JUNGLE FALLS =================
{const a=3;
 // four torches around the temple court; light them all to unseal the chest
 const TX=TEMPLE.x,TZ=TEMPLE.z,tnx=TEMPLE.nx,tnz=TEMPLE.nz,sx=tnz,sz=-tnx;
 const tpos=[[13,-5.5],[13,5.5],[2,-11],[2,11]].map(([f,sd])=>({x:TX+tnx*f+sx*sd,z:TZ+tnz*f+sz*sd}));
 const TOR=tpos.map(p=>{const g=new T.Group();g.position.set(p.x,hAt(p.x,p.z),p.z);scene.add(g);const m=part(g);m(new T.CylinderGeometry(.12,.16,2.2,8),qWood,0,1.1,0);m(new T.CylinderGeometry(.42,.25,.5,10),qStone,0,2.35,0);
   const fl=m(new T.ConeGeometry(.3,.9,8),new T.MeshBasicMaterial({color:new T.Color(3,1.5,.35)}),0,3,0);fl.castShadow=false;const gl=qGlow(g,[2.2,1.1,.3],3,0,3,0);return{g,fl,gl,on:false,x:p.x,z:p.z}});
 Q.dbg.tor=TOR;const torchesDone=()=>S.areas[a].chest||qDone(a,1);
 window.torchesLit=()=>torchesDone()||TOR.every(x=>x.on);
 TOR.forEach(x=>qAdd(a,x,2,()=>torchesDone()||x.on?'':'<kbd>E</kbd>Light the torch',()=>{if(x.on||torchesDone())return;x.on=true;nz('bandpass',700,1,.3,.5);blip(330);const n=TOR.filter(q=>q.on).length;
   if(n===4){qMark(a,1);fanfare();banner('THE CHEST UNSEALS','Open it at the foot of the temple stairs',0)}else toast(`Torch lit ${n}/4: light them all to unseal the temple chest`)}));
 qAdd(a,{x:TX+tnx*11.5,z:TZ+tnz*11.5},3,()=>!torchesDone()&&!TOR.every(q=>q.on)?'The chest is sealed: light the four temple torches':'',()=>{});
 // glyph pillars: turn each pillar to match the tablet
 const glyph=(k)=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.fillStyle='#8a8670';x.fillRect(0,0,128,128);x.strokeStyle='#2a5a30';x.fillStyle='#2fb88a';x.lineWidth=9;x.lineCap='round';
   if(k===0){x.beginPath();x.arc(64,64,20,0,7);x.fill();for(let i=0;i<8;i++){const an=i/8*6.28;x.beginPath();x.moveTo(64+Math.cos(an)*30,64+Math.sin(an)*30);x.lineTo(64+Math.cos(an)*46,64+Math.sin(an)*46);x.stroke()}}
   else if(k===1){x.beginPath();x.arc(64,64,38,0,7);x.fill();x.fillStyle='#8a8670';x.beginPath();x.arc(84,52,34,0,7);x.fill()}
   else if(k===2){x.beginPath();x.moveTo(24,96);x.bezierCurveTo(24,40,64,96,64,60);x.bezierCurveTo(64,24,104,60,104,30);x.stroke();x.beginPath();x.arc(104,28,9,0,7);x.fill()}
   else{x.beginPath();x.ellipse(64,64,22,44,.6,0,7);x.fill();x.strokeStyle='#8a8670';x.lineWidth=5;x.beginPath();x.moveTo(40,98);x.lineTo(88,30);x.stroke()}
   x.strokeStyle='#5a5644';x.lineWidth=6;x.strokeRect(5,5,118,118);const t=new T.CanvasTexture(c);return new T.MeshStandardMaterial({map:t,roughness:.85,emissive:col(0x0a3a2a),emissiveIntensity:.2})};
 const GM=[0,1,2,3].map(glyph);const target=[0,1,2,3].sort(()=>Math.random()-.5);
 const GP=[],G0=qfp(a,22,9);const gg=qGroup(G0);const gm=part(gg);
 for(let i=0;i<4;i++){const x=(i-1.5)*2.6;gm(new T.CylinderGeometry(.55,.65,1.6,8),qStone,x,.8,0);const top=new T.Group();top.position.set(x,2.15,0);gg.add(top);
   const mats=[qStone,qStone,qStone,qStone,qStone,qStone];const cube=new T.Mesh(new T.BoxGeometry(1.3,1.3,1.3),qStone);top.add(cube);
   for(let f=0;f<4;f++){const pl=new T.Mesh(new T.PlaneGeometry(1.15,1.15),GM[f]);const an=f*Math.PI/2;pl.position.set(Math.sin(an)*.66,0,Math.cos(an)*.66);pl.rotation.y=an;top.add(pl)}
   let k=Math.floor(Math.random()*4);const w=new T.Vector3(x,0,0);gg.localToWorld(w);GP.push({top,k,cur:k,x:w.x,z:w.z})}
 Q.dbg.gp=GP;Q.dbg.target=target;Q.dbg.face=p=>((p.k%4)+4)%4;if(GP.every((p,i)=>p.k===target[i]))GP[0].k=(GP[0].k+1)%4;GP.forEach(p=>p.cur=p.k);
 // the tablet behind the pillars shows the answer
 const tab=new T.Group();tab.position.set(0,0,-3.2);gg.add(tab);const tbm=part(tab);[-2.9,2.9].forEach(x=>tbm(new T.BoxGeometry(.5,4.4,.5),qStone,x,2.2,0));tbm(new T.BoxGeometry(6.4,2,.5),qStone,0,4.3,0);for(let i=0;i<4;i++){const pl=new T.Mesh(new T.PlaneGeometry(1.2,1.2),GM[target[i]]);pl.position.set((i-1.5)*1.45,4.3,.26);tab.add(pl)}
 // visible face: the glyph that faces the canyon (+z in the group) is face index (4-k)%4 rotated... we track by k directly
 const face=p=>((p.k%4)+4)%4;
 const idol=new T.Group();idol.position.set(0,-3,1.8);gg.add(idol);{const im=part(idol);im(new T.CylinderGeometry(.5,.6,1.4,10),qGold,0,.7,0);im(new T.SphereGeometry(.5,12,10),qGold,0,1.7,0);[-1,1].forEach(e=>im(new T.SphereGeometry(.1,8,6),STD(0x2fb88a,{emissive:col(0x1a8a6a)}),e*.2,1.8,.45));qGlow(idol,[2,1.5,.4],3,0,1.4,0)}
 GP.forEach((p,i)=>qAdd(a,p,1.9,()=>qDone(a,2)?'':'<kbd>E</kbd>Turn the glyph pillar',()=>{if(qDone(a,2))return;p.k++;nz('lowpass',300,.7,.4,.3);if(GP.every((q,j)=>face(q)===target[j])){blip(660,.5);qReward(a,2,'THE IDOL RISES!')}}));
 qAdd(a,G0,6,()=>qDone(a,2)||QNEAR?'':'Turn the pillars to match the tablet behind them',()=>{});
 qTicks.push((dt,t)=>{const lit=torchesDone();TOR.forEach(x=>{const on=lit||x.on;x.fl.visible=x.gl.visible=on;if(on)x.fl.scale.set(1,.85+Math.sin(t*14+x.x)*.15,1)});
   GP.forEach((p,i)=>{if(qDone(a,2)&&face(p)!==target[i]){p.k=target[i];p.cur=p.k}p.cur+=(p.k-p.cur)*Math.min(1,dt*8);p.top.rotation.y=-p.cur*Math.PI/2});
   idol.position.y+=((qDone(a,2)?0:-3)-idol.position.y)*Math.min(1,dt*1.5);idol.rotation.y+=dt*.8})}

// keep scenery out of the walkways: nothing solid to clip through on the far side except these
function questBlock(x,z){for(const it of QBLOCK)if(Math.hypot(x-it.x,z-it.z)<it.r)return true;return false}
const QBLOCK=[];{const add=(o,r)=>QBLOCK.push({x:o.x,z:o.z,r});
  {const M=qfp(0,16,20);P2W(QB[0]+16,-(RIM+23.5),M);add(M,4.2)}   // the mine mound
  {const o={};const L=qfp(2,18,16);const w=new T.Vector3(6,0,6.5);const g=new T.Object3D();g.position.set(L.x,L.y,L.z);g.rotation.y=L.ry;g.updateMatrixWorld(true);g.localToWorld(w);add(w,2)}   // fishing hut
  add({x:TEMPLE.x,z:TEMPLE.z},8.6)}                                  // the pyramid
