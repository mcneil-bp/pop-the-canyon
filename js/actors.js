// ================= ACTORS: tools, character, helpers, events, collectibles =================
const metal=STD(0xb8bcc8,{metalness:.7,roughness:.3}),dark=STD(0x2a2a2a,{roughness:.5}),wood=STD(0x8a5a32,{roughness:.8});
const glowM=c=>new T.MeshBasicMaterial({color:new T.Color(...c)});
const glassM=new T.MeshStandardMaterial({color:0xdff4ff,transparent:true,opacity:.3,roughness:.02,metalness:.3,side:T.DoubleSide});
// beam look per tool model: color, width, opacity, sky (beam comes from the sky)
const TOOLFX=[{c:[2.4,2,1.2],w:.4,o:.3},{c:[1.4,1.8,2.2],w:.6,o:.18},{c:[3,1.6,.6],w:.6,o:.3},{c:[.8,2.6,1.2],w:.5,o:.35},{c:[2,2,2],w:.8,o:.25},{c:[3,1.2,.3],w:1,o:.45},{c:[3.5,.6,1.4],w:7,o:.55,sky:1},{c:[4,2.2,.5],w:1.6,o:.5},
  {c:[3,2.2,.8],w:.35,o:.4},{c:[3,1.2,.3],w:.7,o:.4},{c:[2,1.6,1.2],w:.9,o:.25},{c:[3,.8,2.4],w:.8,o:.4},{c:[3.5,1.4,.4],w:1.1,o:.45},{c:[.9,2.2,3],w:1.2,o:.4},{c:[4,1.4,.3],w:1.4,o:.5},{c:[4,.8,.4],w:9,o:.55,sky:1},
  {c:[3,1.6,.6],w:.4,o:.3},{c:[2.4,1.4,.8],w:.55,o:.3},{c:[3.5,1.6,.4],w:.7,o:.4},{c:[3.5,1,.3],w:.9,o:.4},{c:[2.6,2.6,3],w:1.2,o:.35},{c:[1.2,3.5,.8],w:1.3,o:.45},{c:[.6,3.2,1.6],w:8,o:.5,sky:1},{c:[4,2.6,1],w:2,o:.55},
  {c:[3,2.6,1.6],w:.4,o:.3},{c:[3.5,1.6,.4],w:.6,o:.35},{c:[2.2,3.2,.6],w:.7,o:.35},{c:[3.4,3,.8],w:.9,o:.4},{c:[3.2,1.4,.8],w:1,o:.4},{c:[3.5,1,.6],w:1.3,o:.45},{c:[1.2,2.2,4],w:1.6,o:.5},{c:[4,3.4,1.6],w:9,o:.55,sky:1}];
// Tools: grip at the origin, pointing forward along -z. tip = where the beam starts.
function makeTool(k){const g=new T.Group();const m=(geo,mat,x,y,z,rx=0,ry=0,rz=0)=>{const o=new T.Mesh(geo,mat);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.castShadow=true;g.add(o);return o};const tip=new T.Object3D();g.add(tip);const H=Math.PI/2;
  const handle=(c=0x7a3a1a,len=.55)=>m(new T.CylinderGeometry(.07,.085,len,12),STD(c,{roughness:.5}),0,0,0);
  switch(k){
  case 0:handle();m(new T.TorusGeometry(.42,.075,14,40),STD(0xd4a13a,{metalness:.85,roughness:.25}),0,.72,0);m(new T.CircleGeometry(.4,32),glassM,0,.72,0);tip.position.set(0,.72,-.05);break;
  case 1:{const p=STD(0xff7ab0,{roughness:.35});handle(0xff7ab0);m(new T.SphereGeometry(.3,20,14),p,0,.45,.15);m(new T.CylinderGeometry(.18,.22,.7,18),p,0,.45,-.3,H);m(new T.CylinderGeometry(.2,.2,.07,18),dark,0,.45,-.66,H);tip.position.set(0,.45,-.72);break}
  case 2:{handle(0x3a3a44,.6);m(new T.CylinderGeometry(.06,.06,.5,8),metal,0,.5,-.15,.6);const cone=m(new T.ConeGeometry(.42,.5,24,1,true),STD(0xc8ccd4,{metalness:.8,roughness:.2,side:T.DoubleSide}),0,.75,-.45,-H);m(new T.SphereGeometry(.14,14,10),glowM([5,2.6,.8]),0,.75,-.4);tip.position.set(0,.75,-.6);break}
  case 3:{handle(0x2a2a30);m(new T.BoxGeometry(.42,.38,.8),STD(0x7ad0ff,{roughness:.3,metalness:.3}),0,.42,-.2);m(new T.CylinderGeometry(.08,.14,.5,16),metal,0,.42,-.8,H);m(new T.SphereGeometry(.3,20,10,0,6.283,0,Math.PI/2.6),metal,0,.42,-1.05,-H);m(new T.SphereGeometry(.07,10,8),glowM([1,4,1.5]),0,.42,-1.15);tip.position.set(0,.42,-1.18);break}
  case 4:{handle(0x2a2a2a,.4);const r=STD(0xe2362a,{roughness:.3,metalness:.2});m(new T.SphereGeometry(.4,22,16),r,0,.55,-.1).scale.set(1,.85,1);m(new T.CylinderGeometry(.07,.13,.75,14),r,0,.62,-.62,H+.4);m(new T.SphereGeometry(.07,10,8),dark,0,.92,-.1);tip.position.set(0,.85,-.95);break}
  case 5:{handle(0x3a3a44);m(new T.CylinderGeometry(.15,.19,1,16),STD(0x5a5a62,{metalness:.6,roughness:.4}),0,.3,-.4,H);m(new T.CylinderGeometry(.22,.15,.28,16),STD(0xff6a1a,{emissive:col(0xff4a00),emissiveIntensity:1.5}),0,.3,-.98,H);m(new T.TorusGeometry(.19,.05,8,20),STD(0xffc21a,{metalness:.6}),0,.3,.05);tip.position.set(0,.3,-1.1);break}
  case 6:{m(new T.BoxGeometry(.4,.6,.16),STD(0x3a3a44,{roughness:.4}),0,.15,0);m(new T.CylinderGeometry(.1,.1,.05,16),glowM([4,.4,.4]),0,.3,-.09,H);m(new T.BoxGeometry(.26,.16,.02),glowM([.4,2,3]),0,.05,-.09);m(new T.CylinderGeometry(.015,.015,.5,6),metal,.14,.65,0);m(new T.SphereGeometry(.04,8,6),glowM([4,.4,.4]),.14,.9,0);tip.position.set(.14,.9,0);break}
  case 7:{handle(0x3a3a44,.5);m(new T.SphereGeometry(.3,24,18),glowM([6,3.6,1.2]),0,.62,0);m(new T.TorusGeometry(.38,.025,8,30),metal,0,.62,0);m(new T.TorusGeometry(.38,.025,8,30),metal,0,.62,0,0,H);tip.position.set(0,.62,-.3);break}
  case 8:{m(new T.DodecahedronGeometry(.16,0),STD(0x6a6a72,{roughness:.8}),0,0,0);m(new T.BoxGeometry(.08,.08,.45),metal,.06,.12,-.2);m(new T.SphereGeometry(.05,8,6),glowM([5,3,1]),.06,.14,-.45);tip.position.set(.06,.14,-.45);break}
  case 9:{m(new T.CylinderGeometry(.06,.07,1.1,10),wood,0,.3,-.2,-.5);m(new T.SphereGeometry(.18,14,10),STD(0x111111,{roughness:.2}),0,.78,-.5);m(new T.ConeGeometry(.16,.45,12),glowM([5,2,.4]),0,1.05,-.55);tip.position.set(0,1,-.55);break}
  case 10:{handle(0x6a3a1a,.4);const b=m(new T.BoxGeometry(.5,.25,.7),STD(0x8a5a32),0,.35,-.2);m(new T.BoxGeometry(.52,.08,.66),STD(0x5a2a1a),0,.5,-.2);m(new T.ConeGeometry(.08,.4,10),metal,0,.35,-.75,-H);tip.position.set(0,.35,-.95);break}
  case 11:{handle(0x3a3a44,.45);m(new T.CylinderGeometry(.2,.2,.8,18),new T.MeshStandardMaterial({color:0xff66cc,transparent:true,opacity:.45,roughness:.05}),0,.42,-.35,H);for(let i=0;i<3;i++)m(new T.SphereGeometry(.09+i*.02,10,8),glowM([4,1,3]),(i-1)*.05,.42,-.15-i*.22);m(new T.ConeGeometry(.12,.25,14),metal,0,.42,-.85,-H);tip.position.set(0,.42,-.95);break}
  case 12:{const r=m(new T.DodecahedronGeometry(.32,1),STD(0x3a2a24,{roughness:.9,emissive:col(0xff4a00),emissiveIntensity:.7}),0,.2,-.1);tip.position.set(0,.2,-.45);break}
  case 13:{handle(0x2a3a5a);m(new T.CylinderGeometry(.2,.24,1.2,18),STD(0x4a7aa8,{metalness:.5,roughness:.3}),0,.38,-.45,H);m(new T.TorusGeometry(.24,.05,8,20),metal,0,.38,-1.05);m(new T.SphereGeometry(.08,10,8),glowM([1,2.4,3.5]),0,.38,-1.06);tip.position.set(0,.38,-1.1);break}
  case 14:{handle(0x3a3a44,.35);m(new T.CylinderGeometry(.3,.3,.6,20),glassM,0,.5,-.1);m(new T.ConeGeometry(.24,.35,14),STD(0x5a3a2a),0,.42,-.1);m(new T.SphereGeometry(.07,10,8),glowM([5,1.6,.3]),0,.6,-.1);m(new T.CylinderGeometry(.32,.32,.06,20),metal,0,.82,-.1);tip.position.set(0,.6,-.3);break}
  case 16:{const o=STD(0xff8a3a,{roughness:.8});m(new T.BoxGeometry(.36,.12,.5),o,0,.1,-.1).scale.set(1,1,1);m(new T.SphereGeometry(.2,14,10),o,0,.12,-.1).scale.set(1,.45,1.3);m(new T.SphereGeometry(.06,10,8),glowM([5,2.4,.8]),0,.2,-.38);tip.position.set(0,.2,-.42);break}
  case 17:{const mug=STD(0xffffff,{roughness:.35});m(new T.CylinderGeometry(.22,.2,.42,20),mug,0,.4,-.15);m(new T.TorusGeometry(.12,.035,8,18),mug,.24,.4,-.15,0,H);m(new T.CylinderGeometry(.2,.2,.02,20),STD(0x6a3a1a,{roughness:.3}),0,.6,-.15);
    for(let i=0;i<3;i++)m(new T.SphereGeometry(.07+i*.02,10,8),glowM([2.2,2,1.8]),(i-1)*.04,.72+i*.12,-.15-i*.04);tip.position.set(0,.65,-.3);break}
  case 18:{m(new T.CylinderGeometry(.04,.05,1.1,8),wood,0,.3,-.25,-.55);[0,1.3,2.6].forEach(a=>m(new T.CylinderGeometry(.05,.05,.32,8),wood,Math.cos(a)*.08,.8,-.55+Math.sin(a)*.08,H,a,0));m(new T.ConeGeometry(.17,.5,12),glowM([5,2,.4]),0,1.02,-.58);m(new T.ConeGeometry(.09,.3,10),glowM([5,4,1.2]),0,1,-.58);tip.position.set(0,1.05,-.6);break}
  case 19:{handle(0x3a3a44,.35);m(new T.BoxGeometry(.6,.5,.3),STD(0xd8d8de,{metalness:.4,roughness:.35}),0,.45,-.25);for(let i=0;i<4;i++)m(new T.CylinderGeometry(.025,.025,.5,8),glowM([5,1.4,.3]),-.18+i*.12,.45,-.41,0,0,H);m(new T.BoxGeometry(.62,.06,.32),dark,0,.72,-.25);tip.position.set(0,.45,-.5);break}
  case 20:{handle(0x2a2a30,.4);const r=STD(0xe2362a,{roughness:.35,metalness:.2});m(new T.BoxGeometry(.6,.45,.6),r,0,.45,-.2);m(new T.CylinderGeometry(.13,.16,.6,16),r,0,.75,-.55,-1);m(new T.CylinderGeometry(.15,.15,.05,16),glowM([3,3,3.5]),0,.92,-.78,-1);m(new T.BoxGeometry(.64,.1,.64),dark,0,.2,-.2);tip.position.set(0,.95,-.84);break}
  case 21:{handle(0x2a5a2a,.4);const gr=STD(0x4aa84a,{roughness:.45});m(new T.SphereGeometry(.3,18,14),gr,0,.55,-.15);m(new T.SphereGeometry(.2,16,12),gr,0,.5,-.45).scale.set(1,.75,1.4);[-1,1].forEach(s=>{m(new T.SphereGeometry(.07,10,8),STD(0xffffff),s*.15,.72,-.32);m(new T.SphereGeometry(.035,8,6),dark,s*.17,.73,-.38);m(new T.ConeGeometry(.06,.22,8),STD(0xffd23a),s*.16,.86,-.05,-.4)});
    m(new T.SphereGeometry(.09,10,8),glowM([1.6,4,1]),0,.46,-.72);tip.position.set(0,.46,-.78);break}
  case 22:{m(new T.CylinderGeometry(.035,.045,.9,10),STD(0xe8e8f4,{metalness:.5,roughness:.3}),0,.3,0);m(new T.OctahedronGeometry(.18,0),glowM([.6,3.4,1.8]),0,.85,0).scale.set(1,1.6,1);m(new T.TorusGeometry(.2,.02,8,24),glowM([2.4,.8,3]),0,.85,0,H);tip.position.set(0,1.1,0);break}
  case 23:{m(new T.CylinderGeometry(.26,.3,.18,20),wood,0,.1,0);m(new T.SphereGeometry(.32,24,18),glassM,0,.42,0);m(new T.SphereGeometry(.13,16,12),glowM([6,3.8,1.2]),0,.42,0);for(let i=0;i<8;i++){const a=i*.8;m(new T.SphereGeometry(.025,6,5),STD(0xffffff,{emissive:col(0xffffff),emissiveIntensity:.8}),Math.cos(a)*.2,.3+(i%3)*.12,Math.sin(a)*.2)}tip.position.set(0,.6,-.25);break}
  case 24:{handle(0x6a4a2a,.5);const sh=STD(0x6a4a2e,{roughness:.9,flatShading:true});m(new T.SphereGeometry(.28,14,10,0,Math.PI*2,0,Math.PI/2),sh,0,.42,-.2,Math.PI);m(new T.SphereGeometry(.24,14,10),STD(0xfff8ee,{roughness:.6}),0,.42,-.2).scale.set(1,.25,1);m(new T.CylinderGeometry(.05,.05,.3,8),dark,0,.25,-.2);m(new T.SphereGeometry(.08,10,8),glowM([3,2.6,1.6]),0,.5,-.2);tip.position.set(0,.55,-.2);break}
  case 25:{const bam=STD(0xc8a050,{roughness:.6});m(new T.CylinderGeometry(.05,.06,1,8),bam,0,.35,-.15,-.3);for(let i=0;i<3;i++)m(new T.TorusGeometry(.065,.015,6,12),STD(0x6a4a2a),0,.1+i*.25,-.08-i*.08,Math.PI/2-.3);m(new T.CylinderGeometry(.14,.09,.25,10),STD(0x8a5a2e,{roughness:.8}),0,.85,-.32,-.3);m(new T.ConeGeometry(.16,.45,10),glowM([5,2.2,.4]),0,1.1,-.4,-.3);m(new T.ConeGeometry(.08,.28,8),glowM([5,4,1.4]),0,1.08,-.4,-.3);tip.position.set(0,1.15,-.42);break}
  case 26:{m(new T.CylinderGeometry(.22,.22,.5,18,1,true),glassM,0,.3,-.1);m(new T.CylinderGeometry(.24,.24,.06,18),STD(0x8a6a44),0,.57,-.1);m(new T.CylinderGeometry(.22,.22,.04,18),STD(0x8a6a44),0,.05,-.1);for(let i=0;i<9;i++)m(new T.SphereGeometry(.03,6,5),glowM([2.6,3.4,.6]),Math.cos(i*2.4)*.13,.12+(i%4)*.11,-.1+Math.sin(i*2.4)*.13);m(new T.TorusGeometry(.12,.015,6,14),dark,0,.7,-.1);tip.position.set(0,.4,-.35);break}
  case 27:{const ban=STD(0xffd23a,{roughness:.4});handle(0x4a3a22,.35);const c=new T.TorusGeometry(.42,.11,10,18,Math.PI*.7);const b=m(c,ban,0,.25,-.35,0,Math.PI/2,.2);m(new T.SphereGeometry(.05,8,6),STD(0x4a3a22),0,.68,-.65);m(new T.BoxGeometry(.12,.18,.3),STD(0x2a7ad8,{roughness:.3}),0,.15,-.1);m(new T.CylinderGeometry(.07,.09,.18,10),glowM([3.2,2.8,.8]),0,.32,-.78,-1.2);tip.position.set(0,.34,-.86);break}
  case 28:{handle(0x6a4a2a,.4);const red=STD(0xe2362a,{roughness:.4}),blu=STD(0x2a7ad8,{roughness:.4});m(new T.SphereGeometry(.24,16,12),red,0,.5,-.1).scale.set(1,1.1,1.1);m(new T.ConeGeometry(.13,.3,10),STD(0xfff1c8),0,.45,-.38,-Math.PI/2);m(new T.ConeGeometry(.12,.18,10),dark,0,.34,-.32,-Math.PI/2-.4);
    [-1,1].forEach(s=>{m(new T.SphereGeometry(.07,10,8),STD(0xffffff),s*.15,.6,-.22);m(new T.SphereGeometry(.035,8,6),dark,s*.17,.61,-.27);m(new T.BoxGeometry(.05,.3,.14),blu,s*.24,.42,0,0,0,s*.3)});m(new T.ConeGeometry(.06,.28,6),STD(0xffd23a),0,.78,0,-.3);m(new T.SphereGeometry(.06,10,8),glowM([3,1.4,.8]),0,.42,-.55);tip.position.set(0,.42,-.6);break}
  case 29:{m(new T.CylinderGeometry(.03,.04,.8,8),STD(0x3f8a2e),0,.3,0);const pet=STD(0xff4a6a,{roughness:.45,side:T.DoubleSide,emissive:col(0x400010)});for(let i=0;i<6;i++){const an=i/6*Math.PI*2,q=m(new T.SphereGeometry(.2,10,8),pet,Math.cos(an)*.2,.74,Math.sin(an)*.2);q.scale.set(1,.18,.5);q.rotation.y=-an;q.rotation.z=.6}m(new T.SphereGeometry(.12,12,10),glowM([5,1.8,.3]),0,.78,0);[-1,1].forEach(s=>m(new T.SphereGeometry(.12,8,6),STD(0x4fae3a),s*.12,.3,0).scale.set(1,.2,.5));tip.position.set(0,.85,-.05);break}
  case 30:{handle(0x6a4a2a,.3);const wd=STD(0x8a5a2e,{roughness:.7}),skin=STD(0xf0d8a8,{roughness:.6});m(new T.CylinderGeometry(.3,.24,.42,18),wd,0,.42,-.2,H);m(new T.CylinderGeometry(.31,.31,.03,18),skin,0,.42,-.42,H);for(let i=0;i<6;i++){const an=i/6*Math.PI*2;m(new T.BoxGeometry(.02,.4,.02),STD(0xe2362a),Math.cos(an)*.27,.42+Math.sin(an)*.27,-.2,H)}m(new T.SphereGeometry(.07,10,8),glowM([1.2,2.4,4]),0,.42,-.46);tip.position.set(0,.42,-.5);break}
  case 31:{m(new T.CylinderGeometry(.06,.08,.55,10),STD(0xc8a050),0,.2,0);m(new T.TorusGeometry(.26,.05,10,26),STD(0xffd23a,{metalness:.6,roughness:.25}),0,.68,0,H);m(new T.CircleGeometry(.24,24),STD(0xfff3c0,{emissive:col(0xffe080),emissiveIntensity:1.4,transparent:true,opacity:.85}),0,.68,-.01).rotation.y=Math.PI;for(let i=0;i<8;i++){const an=i/8*Math.PI*2;m(new T.ConeGeometry(.04,.16,5),STD(0xffd23a),Math.cos(an)*.37,.68+Math.sin(an)*.37,0,0,0,an-Math.PI/2)}tip.position.set(0,.68,-.1);break}
  case 15:{m(new T.BoxGeometry(.5,.25,.4),STD(0xffd23a,{roughness:.4}),0,.12,0);m(new T.CylinderGeometry(.16,.16,.12,20),glowM([4,.4,.3]),0,.3,0);m(new T.BoxGeometry(.52,.04,.42),dark,0,.02,0);tip.position.set(0,.36,0);break}
  default:if(typeof extraTool==='function')extraTool(k,m,handle,tip,H)
  }
  g.userData.tip=tip;return g}

// ================= CHARACTER =================
const SKIN=STD(0xffc89a,{roughness:.55}),GLOVE=STD(0xffffff,{roughness:.45}),SHIRT=STD(0xe2362a,{roughness:.5});
function glove(){const g=new T.Group();const p=new T.Mesh(new T.SphereGeometry(.13,16,12),GLOVE);p.scale.set(1,.9,1.15);g.add(p);const th=new T.Mesh(new T.SphereGeometry(.055,10,8),GLOVE);th.position.set(-.1,.04,-.06);g.add(th);
  const cuff=new T.Mesh(new T.CylinderGeometry(.11,.12,.08,14),GLOVE);cuff.position.y=.13;g.add(cuff);g.traverse(o=>{if(o.isMesh)o.castShadow=true});return g}
function makeChar(shirt){const ch=new T.Group(),arm=new T.Group(),hand=new T.Group();const SH=shirt||SHIRT;
{const wht=STD(0xffffff,{roughness:.5}),navy=STD(0x2a3a6a,{roughness:.6}),shoe=STD(0x3a2010,{roughness:.6});
 const a=(g,m,x,y,z,p=ch)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;p.add(o);return o};
 ch.userData.legs=[-.2,.2].map(x=>{const lg=new T.Group();lg.position.set(x,.8,0);ch.add(lg);a(new T.CylinderGeometry(.15,.15,.7,14),navy,0,-.35,0,lg);a(new T.SphereGeometry(.19,14,10),shoe,0,-.68,-.07,lg).scale.set(1,.7,1.45);return lg});
 a(new T.CylinderGeometry(.46,.5,.9,24),SH,0,1.2,0);a(new T.SphereGeometry(.46,24,14,0,6.283,0,Math.PI/2),SH,0,1.65,0);a(new T.SphereGeometry(.5,24,14,0,6.283,Math.PI/2,Math.PI/2),navy,0,.78,0);
 [1.0,1.35].forEach(y=>a(new T.CylinderGeometry(.475,.49,.13,24),wht,0,y,0));a(new T.SphereGeometry(.5,28,20),SKIN,0,2.35,0);
 a(new T.CylinderGeometry(.4,.48,.5,24),wht,0,2.86,0);a(new T.CylinderGeometry(.485,.485,.13,24),SH,0,2.66,0);
 const eyeM=STD(0x1a1a1a,{roughness:.2});[-.17,.17].forEach(x=>{a(new T.SphereGeometry(.07,12,10),eyeM,x,2.42,-.44);a(new T.SphereGeometry(.09,12,10),STD(0xff8a8a,{roughness:.8}),x*1.5,2.25,-.38).scale.set(1,.6,.4)});
 const sm=a(new T.TorusGeometry(.12,.025,6,16,Math.PI),STD(0x6a2a1a),0,2.2,-.46);sm.rotation.z=Math.PI;
 const armL=new T.Group();armL.position.set(-.55,1.65,0);armL.rotation.z=.3;ch.add(armL);a(new T.CylinderGeometry(.12,.12,.65,12),SH,0,-.32,0,armL);const gl=glove();gl.position.set(0,-.72,0);armL.add(gl);ch.userData.armL=armL;
 arm.position.set(.55,1.65,0);ch.add(arm);a(new T.CylinderGeometry(.12,.12,.65,12),SH,0,-.32,0,arm);const gr=glove();gr.position.set(0,-.72,0);arm.add(gr);hand.position.set(0,-.74,0);arm.add(hand)}
ch.scale.setScalar(.72);ch.userData.arm=arm;ch.userData.hand=hand;return ch}
const character=makeChar();scene.add(character);const charArm=character.userData.arm,charHand=character.userData.hand;
// first-person rig: sleeve + glove + tool, attached to the camera
const fpRig=new T.Group();camera.add(fpRig);fpRig.position.set(.4,-.4,-.8);
{const sl=new T.Mesh(new T.CylinderGeometry(.075,.09,.7,16),SHIRT);sl.position.set(.12,-.1,.32);sl.rotation.set(1.25,0,-.35);fpRig.add(sl);
 const cf=new T.Mesh(new T.CylinderGeometry(.085,.085,.05,16),STD(0xffffff));cf.position.set(.02,-.01,.02);cf.rotation.set(1.25,0,-.35);fpRig.add(cf);
 const gl=glove();gl.scale.setScalar(.62);gl.rotation.set(-1.2,0,.3);gl.position.set(0,0,-.02);fpRig.add(gl)}
let fpTool=null,tpTool=null,toolKey='';
function equip(){const a=curArea(),k=AREAS[a].toolModel[A_().L.pop];const key=a+':'+k;if(key===toolKey)return;toolKey=key;if(fpTool)fpRig.remove(fpTool);if(tpTool)charHand.remove(tpTool);
  fpTool=makeTool(k);fpTool.scale.setScalar(.3);if(k===0)fpTool.rotation.y=-.7;fpTool.position.set(0,-.02,-.02);fpTool.rotation.x=.08;if(k!==0)fpTool.rotation.y=-.06;fpRig.add(fpTool);
  tpTool=makeTool(k);tpTool.scale.setScalar(.9);tpTool.rotation.set(-Math.PI/2,0,0);charHand.add(tpTool);document.getElementById('toolname').textContent=AREAS[a].tools[A_().L.pop]}
const beam=new T.Mesh(new T.CylinderGeometry(.03,.42,1,20,1,true),new T.MeshBasicMaterial({color:new T.Color(2.4,2,1.2),transparent:true,opacity:.3,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false}));beam.visible=false;beam.frustumCulled=false;scene.add(beam);

// ================= HELPER MODELS =================
const MK={};
const part=(g)=>(geo,mat,x,y,z,rx=0,ry=0,rz=0)=>{const o=new T.Mesh(geo,mat);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.castShadow=true;g.add(o);return o};
MK.cart=()=>{const g=new T.Group(),m=part(g);m(new T.BoxGeometry(1.4,.8,.9),STD(0xe2362a,{roughness:.45}),0,.9,0);m(new T.BoxGeometry(1.1,.9,.75),new T.MeshStandardMaterial({color:0xfff2cc,transparent:true,opacity:.35,roughness:.05}),0,1.75,0);
  for(let i=0;i<6;i++){const p=new T.Mesh(PGlo,popMat);p.position.set((Math.random()-.5)*.8,1.45+Math.random()*.3,(Math.random()-.5)*.5);p.scale.setScalar(.45);g.add(p)}
  m(new T.ConeGeometry(.85,.4,4),STD(0xfff3dc),0,2.45,0,0,Math.PI/4);[-.5,.5].forEach(x=>m(new T.CylinderGeometry(.28,.28,.12,16),dark,x,.3,.5,Math.PI/2));return g};
MK.robot=()=>{const g=new T.Group(),m=part(g);const w=STD(0xf2f4f8,{metalness:.35,roughness:.28}),red=STD(0xe2362a,{roughness:.35}),dk=STD(0x2a2d36,{roughness:.5}),ch=STD(0xc8ced8,{metalness:.7,roughness:.2});
  m(new T.CylinderGeometry(.3,.38,.25,16),dk,0,.22,0);m(new T.SphereGeometry(.24,14,10),dk,0,.2,0).scale.set(1,.7,1);// wheel base
  m(new T.CylinderGeometry(.42,.48,.75,20),w,0,.78,0);m(new T.TorusGeometry(.47,.05,8,24),red,0,.5,0,Math.PI/2);m(new T.TorusGeometry(.43,.04,8,24),red,0,1.12,0,Math.PI/2);
  m(new T.BoxGeometry(.34,.24,.05),dk,0,.82,-.46);m(new T.CircleGeometry(.05,10),glowM([.4,2.4,.8]),-.08,.86,-.49).rotation.y=Math.PI;m(new T.CircleGeometry(.05,10),glowM([2.6,1.8,.3]),.08,.86,-.49).rotation.y=Math.PI;// chest panel
  m(new T.SphereGeometry(.4,20,14),w,0,1.5,0);m(new T.SphereGeometry(.34,18,12,0,Math.PI*2,0,Math.PI/2),dk,0,1.5,-.08,-Math.PI/2).scale.set(1,1,.55);// visor
  [-1,1].forEach(s=>{m(new T.CircleGeometry(.075,14),glowM([.5,2.5,3]),s*.13,1.55,-.3).rotation.y=Math.PI;m(new T.CylinderGeometry(.08,.08,.1,12),ch,s*.41,1.5,0,0,0,Math.PI/2);
    m(new T.SphereGeometry(.1,10,8),ch,s*.5,1.05,-.05);m(new T.CylinderGeometry(.05,.05,.45,8),ch,s*.52,.95,-.25,-1.2);m(new T.SphereGeometry(.08,10,8),dk,s*.48,.88,-.48)});
  m(new T.CylinderGeometry(.025,.025,.42,6),ch,0,2.0,0);m(new T.SphereGeometry(.08,10,8),glowM([3,.6,.4]),0,2.23,0);
  popBucket(g,0,.98,-.55,.55);return g};
MK.duster=()=>{const g=new T.Group(),m=part(g);const y=STD(0xffc21a,{roughness:.35}),red=STD(0xe2362a,{roughness:.35}),dk=STD(0x2a2d36,{roughness:.5}),ch=STD(0xd0d6de,{metalness:.7,roughness:.2});
  const fus=m(new T.LatheGeometry([[0,0],[.3,.1],[.52,.6],[.55,1.6],[.42,2.8],[.18,3.8],[.08,4.0]].map(([a,b])=>new T.Vector2(a,b)),18),y,0,0,-1.9,Math.PI/2);
  m(new T.CylinderGeometry(.42,.5,.4,18),red,0,0,-1.95,Math.PI/2);m(new T.SphereGeometry(.16,10,8),ch,0,0,-2.2);// cowling + spinner
  [.62,-.32].forEach(yy=>{m(new T.BoxGeometry(6.6,.1,1.05),y,0,yy,-.55);[-1,1].forEach(s=>m(new T.BoxGeometry(.5,.11,1.06),red,s*3.05,yy,-.55))});
  [-2.2,-1.2,1.2,2.2].forEach(x=>{m(new T.CylinderGeometry(.03,.03,.95,6),dk,x,.15,-.3);m(new T.CylinderGeometry(.03,.03,.95,6),dk,x,.15,-.8)});
  m(new T.BoxGeometry(2.2,.08,.55),y,0,.12,1.85);const fin=new T.Shape();fin.moveTo(0,0);fin.lineTo(.7,0);fin.lineTo(.55,.85);fin.lineTo(.2,.85);const fm=new T.Mesh(new T.ExtrudeGeometry(fin,{depth:.06,bevelEnabled:false}),red);fm.rotation.y=-Math.PI/2;fm.position.set(.03,.15,1.55);fm.castShadow=true;g.add(fm);
  m(new T.SphereGeometry(.34,14,10,0,Math.PI*2,0,Math.PI/2),STD(0x9fdcff,{roughness:.05,metalness:.2,transparent:true,opacity:.6}),0,.42,-.15).scale.set(1,.8,1.4);
  m(new T.SphereGeometry(.15,10,8),SKIN,0,.6,-.1);m(new T.SphereGeometry(.16,10,8,0,6.283,0,1.4),STD(0x7a4a22,{roughness:.7}),0,.66,-.1);
  [-1,1].forEach(s=>{m(new T.CylinderGeometry(.04,.04,2.6,6),ch,s*1.6,-.42,-.3,0,0,Math.PI/2);m(new T.CylinderGeometry(.18,.18,.4,8),dk,s*.45,-.62,-.9,0,0,Math.PI/2);m(new T.CylinderGeometry(.03,.03,.45,6),dk,s*.45,-.42,-.9)});
  const prop=new T.Group();prop.position.set(0,0,-2.3);g.add(prop);const pm=part(prop);pm(new T.BoxGeometry(2.0,.14,.05),dk,0,0,0);pm(new T.BoxGeometry(.14,2.0,.05),dk,0,0,0);
  g.userData.prop=prop;g.userData.fly=1;return g};
const smokeTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),gr=g.createRadialGradient(32,32,4,32,32,32);gr.addColorStop(0,'rgba(120,110,105,.9)');gr.addColorStop(1,'rgba(120,110,105,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);return new T.CanvasTexture(c)})();
const lavaM=glowM([5,1.6,.25]);
MK.volcano=()=>{const g=new T.Group();const cg=new T.CylinderGeometry(1.6,6,7.5,28,8,true);const p=cg.attributes.position,c=new Float32Array(p.count*3),k=new T.Color(),lo=col(0x3a2620),hi=col(0x7a3a22);
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(z,x),n=1+.12*Math.sin(a*5+y)+.08*Math.sin(a*11-y*2);p.setXYZ(i,x*n,y,z*n);k.copy(lo).lerp(hi,(y+3.75)/7.5);c[i*3]=k.r;c[i*3+1]=k.g;c[i*3+2]=k.b}
  cg.setAttribute('color',new T.BufferAttribute(c,3));cg.computeVertexNormals();const cone=new T.Mesh(cg,STD(0xffffff,{vertexColors:true,roughness:.95,side:T.DoubleSide}));cone.position.y=3.75;cone.castShadow=true;g.add(cone);
  const pool=new T.Mesh(new T.CircleGeometry(1.55,24),lavaM);pool.rotation.x=-Math.PI/2;pool.position.y=6.9;g.add(pool);
  for(let i=0;i<4;i++){const a=i/4*6.283+.4+Math.random()*.5;const s=new T.Mesh(new T.CylinderGeometry(1.8,3.3,2.6+Math.random()*1.4,6,1,true,a,.22),lavaM);s.position.y=6.2;g.add(s)}
  const sm=[];for(let i=0;i<5;i++){const s=new T.Sprite(new T.SpriteMaterial({map:smokeTex,transparent:true,depthWrite:false,opacity:.5}));s.userData.t=i/5;g.add(s);sm.push(s)}g.userData.smoke=sm;g.userData.cool=1+Math.random()*2;g.userData.mouth=new T.Vector3(0,7.2,0);return g};
MK.blimp=()=>{const g=new T.Group();const env=new T.Mesh(new T.SphereGeometry(5,28,18),STD(0xe2362a,{roughness:.45}));env.scale.set(2.2,1,1);env.castShadow=true;g.add(env);
  const band=new T.Mesh(new T.CylinderGeometry(5.05,5.05,1.6,28,1,true),STD(0xffffff,{roughness:.45,side:T.DoubleSide}));band.rotation.z=Math.PI/2;g.add(band);const cab=new T.Mesh(new T.BoxGeometry(4,1.2,1.6),STD(0xffd23a,{roughness:.4}));cab.position.y=-5.3;g.add(cab);
  [[-9,0,0],[-9.5,1.8,0],[-9.5,-1.8,0]].forEach(([x,y,z],i)=>{const f=new T.Mesh(new T.BoxGeometry(2.4,i?1.6:.15,i?.15:3.4),STD(0xffffff));f.position.set(x,y,z);g.add(f)});
  const tx=signTex('POP SHOP','#e2362a','#ffffff','#e2362a');[-1,1].forEach(s=>{const pl=new T.Mesh(new T.PlaneGeometry(9,2.8),new T.MeshStandardMaterial({map:tx,transparent:true}));pl.position.set(0,0,5.06*s);if(s<0)pl.rotation.y=Math.PI;g.add(pl)});g.userData.fly=1;return g};
const dinoG=STD(0x4f9a4a,{roughness:.55}),dinoBelly=STD(0xd9e6a0,{roughness:.6});
MK.raptor=()=>{const g=new T.Group(),m=part(g);const skin=STD(0x5aa84a,{roughness:.55}),dark=STD(0x3b7a35,{roughness:.6}),belly=STD(0xe6efb4,{roughness:.6}),crest=STD(0xff8a2a,{roughness:.5}),claw=STD(0x2a2420,{roughness:.4}),white=STD(0xffffff,{roughness:.3}),black=STD(0x111111,{roughness:.2}),mouth=STD(0xc2464a,{roughness:.6});
  // body, belly and back stripes
  m(new T.SphereGeometry(.5,20,14),skin,0,1.25,0,.14).scale.set(.85,.82,1.5);m(new T.SphereGeometry(.46,18,12),belly,0,1.1,-.08,.14).scale.set(.72,.62,1.25);
  [-.35,0,.35].forEach(z=>m(new T.SphereGeometry(.2,10,8),dark,0,1.62,z).scale.set(1.5,.35,.55));
  // neck and head
  m(new T.CylinderGeometry(.17,.22,.7,12),skin,0,1.68,-.72,-.75);
  const head=new T.Group();head.position.set(0,1.98,-1.02);g.add(head);const hm=part(head);
  hm(new T.SphereGeometry(.27,18,14),skin,0,0,0).scale.set(.92,.85,1.15);hm(new T.SphereGeometry(.22,16,12),skin,0,-.03,-.3).scale.set(.8,.6,1.4);
  hm(new T.SphereGeometry(.2,14,10),belly,0,-.17,-.24,.28).scale.set(.75,.32,1.3);hm(new T.SphereGeometry(.16,12,8),mouth,0,-.11,-.27,.14).scale.set(.7,.25,1.2);
  for(let i=0;i<4;i++)[-1,1].forEach(s=>hm(new T.ConeGeometry(.022,.07,5),white,s*(.1-i*.012),-.1,-.42+i*.07,Math.PI));
  [-1,1].forEach(s=>{hm(new T.SphereGeometry(.085,12,10),white,s*.17,.07,-.1);hm(new T.SphereGeometry(.045,10,8),black,s*.215,.08,-.13);hm(new T.BoxGeometry(.12,.04,.16),dark,s*.15,.16,-.1,0,0,s*.25);
    hm(new T.SphereGeometry(.018,6,5),black,s*.05,.02,-.6)});
  for(let i=0;i<5;i++)m(new T.ConeGeometry(.07,.26-i*.02,6),crest,0,2.2-i*.11,-.92+i*.19,-.35);
  // little arms
  [-1,1].forEach(s=>{m(new T.CylinderGeometry(.06,.05,.42,8),skin,s*.3,1.3,-.62,.9,0,s*.25);m(new T.ConeGeometry(.03,.12,5),claw,s*.33,1.12,-.8,2.2)});
  // legs (animated): thigh, shin, foot, toe claws and the big raptor claw
  g.userData.legs=[-1,1].map(s=>{const L=new T.Group();L.position.set(s*.28,1.15,.15);g.add(L);const lm=part(L);
    lm(new T.SphereGeometry(.3,14,10),skin,0,-.12,0).scale.set(.65,1,.85);lm(new T.CylinderGeometry(.1,.08,.6,10),skin,0,-.55,.12,-.35);
    lm(new T.BoxGeometry(.2,.1,.42),skin,0,-.86,-.05);[-.06,.06].forEach(x=>lm(new T.ConeGeometry(.035,.14,5),claw,x,-.86,-.3,-Math.PI/2));lm(new T.ConeGeometry(.045,.2,6),claw,0,-.72,-.12,-.5);return L});
  // tail (animated), tapering in two pieces
  const tail=new T.Group();tail.position.set(0,1.32,.68);g.add(tail);const tm=part(tail);
  tm(new T.CylinderGeometry(.14,.3,1,12),skin,0,0,.48,Math.PI/2);const tip=new T.Group();tip.position.set(0,0,.95);tail.add(tip);part(tip)(new T.ConeGeometry(.14,1,10),skin,0,0,.48,Math.PI/2);
  [.25,.6].forEach(z=>tm(new T.SphereGeometry(.16,8,6),dark,0,.18,z).scale.set(1.3,.35,.7));
  g.userData.tail=tail;g.userData.tailTip=tip;g.userData.head=head;return g};
MK.ptero=()=>{const g=new T.Group(),m=part(g);const c=STD(0xb06a44,{roughness:.55}),mem=STD(0xd8885a,{roughness:.6,side:T.DoubleSide}),dk=STD(0x6a3a22,{roughness:.6}),crest=STD(0xe2362a,{roughness:.45}),eye=STD(0xffd23a,{emissive:col(0x402000)});
  m(new T.SphereGeometry(.5,16,12),c,0,0,0).scale.set(.85,.75,1.6);m(new T.SphereGeometry(.32,14,10),STD(0xf0c8a0,{roughness:.6}),0,-.22,-.15).scale.set(.8,.6,1.3);
  m(new T.CylinderGeometry(.16,.24,.6,10),c,0,.25,-.85,-1.1);
  const hd=new T.Group();hd.position.set(0,.45,-1.15);g.add(hd);const hm=part(hd);hm(new T.SphereGeometry(.26,14,10),c,0,0,0).scale.set(.9,.9,1.1);hm(new T.ConeGeometry(.14,1.3,10),STD(0xe8c070,{roughness:.5}),0,-.05,-.8,-Math.PI/2);
  const cr=new T.Shape();cr.moveTo(0,0);cr.lineTo(.9,.45);cr.lineTo(.2,-.05);const cm=new T.Mesh(new T.ExtrudeGeometry(cr,{depth:.05,bevelEnabled:false}),crest);cm.rotation.y=Math.PI/2;cm.position.set(.025,.12,.05);hd.add(cm);
  [-1,1].forEach(s=>{hm(new T.SphereGeometry(.06,8,6),eye,s*.17,.08,-.12);hm(new T.SphereGeometry(.03,6,5),dk,s*.2,.08,-.15)});
  m(new T.ConeGeometry(.12,1.1,8),c,0,0,1.25,Math.PI/2);[-1,1].forEach(s=>m(new T.CylinderGeometry(.05,.04,.45,6),dk,s*.2,-.42,.35,.6));
  const wing=s=>{const p=new T.Group();p.position.set(s*.35,.12,-.2);g.add(p);const bone=new T.Mesh(new T.CylinderGeometry(.06,.04,3.8,6),c);bone.rotation.z=Math.PI/2;bone.position.set(s*1.9,.1,-.25);bone.castShadow=true;p.add(bone);
    const sh=new T.Shape();sh.moveTo(0,.15);sh.lineTo(3.8,-.1);sh.lineTo(3.2,-.9);sh.lineTo(1.8,-1.35);sh.lineTo(.4,-1.1);sh.lineTo(0,-.8);const w=new T.Mesh(new T.ShapeGeometry(sh),mem);w.rotation.x=Math.PI/2;if(s<0)w.scale.x=-1;w.position.z=-.3;w.castShadow=true;p.add(w);
    const cl=new T.Mesh(new T.ConeGeometry(.05,.18,5),dk);cl.position.set(s*3.85,.1,-.25);p.add(cl);return p};
  g.userData.wings=[wing(1),wing(-1)];g.userData.fly=1;return g};
MK.trike=()=>{const g=new T.Group(),m=part(g);const c=STD(0x5a7ab8,{roughness:.55});m(new T.SphereGeometry(1,18,14),c,0,1.2,0).scale.set(.9,.75,1.5);m(new T.SphereGeometry(.55,14,10),c,0,1.25,-1.4);
  const fr=m(new T.CircleGeometry(1,20),STD(0x8ab0e8,{side:T.DoubleSide}),0,1.6,-1.1);[[-.3,1.7],[.3,1.7],[0,1.25]].forEach(([x,y],i)=>m(new T.ConeGeometry(.1,i<2?.9:.5,8),STD(0xf3ead2),x,y,-1.9,-Math.PI/2));
  [[-.5,-.6],[.5,-.6],[-.5,.7],[.5,.7]].forEach(([x,z])=>m(new T.CylinderGeometry(.2,.22,.7,10),c,x,.35,z));g.userData.head=fr;return g};
MK.brachio=()=>{const g=new T.Group(),m=part(g);const c=STD(0x7aa86a,{roughness:.6});m(new T.SphereGeometry(3,20,14),c,0,4,0).scale.set(1,.8,1.6);
  const neck=new T.Group();neck.position.set(0,5.5,-3.2);g.add(neck);const nm=part(neck);nm(new T.CylinderGeometry(.7,1.1,9,14),c,0,4.2,-1.5,-.35);nm(new T.SphereGeometry(1.1,14,10),c,0,8.4,-3.1).scale.set(.9,.8,1.4);nm(new T.SphereGeometry(.12,8,6),STD(0x111111),.6,8.7,-3.8);
  [[-1.4,-2],[1.4,-2],[-1.4,2],[1.4,2]].forEach(([x,z])=>m(new T.CylinderGeometry(.7,.7,3.2,12),c,x,1.6,z));m(new T.ConeGeometry(.6,6,10),c,0,3.6,6,Math.PI/2-.2);g.userData.neck=neck;g.userData.mouth=new T.Vector3(0,14,-8);g.userData.cool=2+Math.random()*2;return g};
MK.meteor=()=>{const g=new T.Group();const r=new T.Mesh(new T.DodecahedronGeometry(1.4,1),STD(0x3a2a24,{roughness:.9,emissive:col(0xff5a00),emissiveIntensity:1.2}));g.add(r);
  const sp=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:new T.Color(4,2,.6),transparent:true,depthWrite:false,blending:T.AdditiveBlending}));sp.scale.setScalar(6);g.add(sp);g.userData.rock=r;g.userData.t=Math.random();g.userData.fly=1;return g};
// ---------- Frozen Night helpers (all face -z) ----------
MK.penguin=()=>{const g=new T.Group(),m=part(g),blk=STD(0x22252e,{roughness:.5}),wht=STD(0xffffff,{roughness:.5}),org=STD(0xff9a2a,{roughness:.5});
  m(new T.SphereGeometry(.42,18,14),blk,0,.6,0).scale.set(1,1.35,.95);m(new T.SphereGeometry(.34,16,12),wht,0,.55,-.12).scale.set(.95,1.2,.8);m(new T.SphereGeometry(.28,16,12),blk,0,1.22,0);
  m(new T.ConeGeometry(.08,.22,8),org,0,1.18,-.3,-Math.PI/2);[-1,1].forEach(s=>{m(new T.SphereGeometry(.06,8,6),wht,s*.1,1.3,-.22);m(new T.SphereGeometry(.03,6,5),STD(0x111111),s*.1,1.31,-.27);m(new T.BoxGeometry(.18,.05,.26),org,s*.14,.04,-.08)});
  g.userData.flip=[-1,1].map(s=>{const f=new T.Group();f.position.set(s*.4,.8,0);g.add(f);part(f)(new T.SphereGeometry(.12,10,8),blk,s*.05,-.22,0).scale.set(.45,1.6,.8);return f});
  const sc=new T.Mesh(new T.TorusGeometry(.27,.07,8,18),STD(0xe2362a,{roughness:.6}));sc.position.y=1.02;sc.rotation.x=Math.PI/2;g.add(sc);return g};
MK.plow=()=>{const g=new T.Group(),m=part(g),or=STD(0xff8a1a,{roughness:.35,metalness:.1}),or2=STD(0xe06a10,{roughness:.4}),dk=STD(0x2a2d36,{roughness:.6}),gl=STD(0x9fd8ff,{roughness:.05,metalness:.2}),ye=STD(0xffd23a,{roughness:.4}),ch=STD(0xd0d6de,{metalness:.7,roughness:.2}),wh=STD(0xffffff,{roughness:.5});
  m(new T.BoxGeometry(2.2,.6,4.4),dk,0,.75,0);m(new T.BoxGeometry(2.3,.75,4.2),or,0,1.35,0);m(new T.BoxGeometry(2.32,.12,4.22),wh,0,1.2,0);// chassis, body, stripe
  m(new T.BoxGeometry(2.0,1.3,1.7),or,0,2.35,-1.0);m(new T.BoxGeometry(2.04,.1,1.74),or2,0,3.03,-1.0);
  m(new T.BoxGeometry(1.84,.75,.05),gl,0,2.45,-1.87);[-1,1].forEach(s=>{m(new T.BoxGeometry(.05,.65,1.2),gl,s*1.01,2.45,-1.05);m(new T.BoxGeometry(.06,.2,.32),ch,s*1.2,2.4,-1.75);m(new T.CylinderGeometry(.12,.12,.06,12),STD(0xfff6c0,{emissive:col(0xffd080),emissiveIntensity:1.2}),s*.75,1.55,-2.12,Math.PI/2)});
  [-.55,.55].forEach(x=>m(new T.SphereGeometry(.16,12,8),STD(0xff8a1a,{emissive:col(0xff6a00),emissiveIntensity:2}),x,3.15,-1.0));m(new T.BoxGeometry(1.4,.1,.22),dk,0,3.1,-1.0);
  m(new T.CylinderGeometry(.1,.1,1.2,10),ch,.8,3.0,-.2);// exhaust
  m(new T.BoxGeometry(2.0,1.0,1.9),wh,0,2.15,1.15);m(new T.BoxGeometry(2.04,.12,1.94),ye,0,2.7,1.15);popBucket(g,0,2.95,1.15,1.55);// hopper
  // curved blade with frame arms
  const bl=new T.Mesh(new T.CylinderGeometry(1.15,1.15,3.4,24,1,true,Math.PI*1.18,Math.PI*.64),STD(0xffd23a,{side:T.DoubleSide,roughness:.35,metalness:.15}));bl.rotation.z=Math.PI/2;bl.position.set(0,1.05,-2.65);bl.castShadow=true;g.add(bl);
  m(new T.BoxGeometry(3.42,.12,.1),dk,0,.1,-2.95);[-1,1].forEach(s=>m(new T.BoxGeometry(.12,.12,1.1),dk,s*.8,.9,-2.15));for(let i=-2;i<=2;i++)m(new T.BoxGeometry(.06,.7,.04),dk,i*.6,1.05,-2.3);
  g.userData.wheels=[[-1.15,-1.3],[1.15,-1.3],[-1.15,1.3],[1.15,1.3]].map(([x,z])=>wheel(g,x,.55,z,.55,.45));return g};
MK.sled=()=>{const g=new T.Group(),m=part(g),body=STD([0x2a7ad8,0xe2362a,0x2fc48d,0x8a5cff][Math.floor(Math.random()*4)],{roughness:.35}),dk=STD(0x2a2a2e,{roughness:.6}),ch=STD(0xcccccc,{metalness:.6,roughness:.25});
  m(new T.BoxGeometry(1,.5,2.2),body,0,.6,0);m(new T.SphereGeometry(.5,14,10),body,0,.62,-1.05).scale.set(1,.6,1);m(new T.BoxGeometry(.9,.3,1.1),dk,0,.95,.45);m(new T.BoxGeometry(.8,.4,.06),STD(0x9fd8ff,{transparent:true,opacity:.6}),0,1.05,-.6,-.5);
  [-1,1].forEach(s=>{m(new T.BoxGeometry(.12,.06,2.4),ch,s*.55,.12,-.1);m(new T.BoxGeometry(.06,.4,.06),ch,s*.55,.32,-.8)});m(new T.CylinderGeometry(.03,.03,.9,8),ch,0,1.15,-.5,0,0,Math.PI/2);
  const r=new T.Group();r.position.set(0,1.05,.4);g.add(r);const rm=part(r);rm(new T.CylinderGeometry(.22,.26,.6,12),STD(0xff8a1a),0,.3,0);rm(new T.SphereGeometry(.2,14,10),SKIN,0,.75,0);rm(new T.SphereGeometry(.21,14,10,0,6.283,0,1.6),STD(0x2a2a2e),0,.8,0);rm(new T.BoxGeometry(.3,.1,.05),STD(0x9fd8ff,{emissive:col(0x4a8ad8),emissiveIntensity:.6}),0,.76,-.19);
  return g};
MK.combine=()=>{const g=new T.Group(),m=part(g),gr=STD(0x3f9a3a,{roughness:.35,metalness:.1}),gr2=STD(0x2f7a2e,{roughness:.4}),ye=STD(0xffd23a,{roughness:.4}),dk=STD(0x2a2d36,{roughness:.6}),gl=STD(0x9fd8ff,{roughness:.05,metalness:.2}),ch=STD(0xd0d6de,{metalness:.7,roughness:.2});
  m(new T.BoxGeometry(2.6,1.9,4.4),gr,0,2.05,0);for(let i=0;i<5;i++)m(new T.BoxGeometry(2.64,.06,.08),gr2,0,1.4+i*.3,1.2);m(new T.BoxGeometry(2.62,.14,4.42),ye,0,1.15,0);
  m(new T.BoxGeometry(2.3,1.2,2.0),gr,0,3.55,.8);m(new T.BoxGeometry(2.0,.6,1.8),STD(0xffe9a8,{roughness:.6}),0,4.15,.8);// grain tank with popcorn
  for(let i=0;i<10;i++)m(new T.IcosahedronGeometry(.22,0),STD(0xfff3d8,{roughness:.7,flatShading:true}),-.75+(i%5)*.38,4.5,.3+Math.floor(i/5)*.8);
  m(new T.BoxGeometry(1.6,1.4,1.5),gl,0,3.65,-1.3);m(new T.BoxGeometry(1.7,.12,1.6),gr2,0,4.4,-1.3);[-.55,.55].forEach(x=>m(new T.CylinderGeometry(.1,.1,.08,12),STD(0xfff6c0,{emissive:col(0xffd080),emissiveIntensity:1.2}),x,4.38,-2.12,Math.PI/2));
  m(new T.BoxGeometry(1.2,.7,.7),SKIN,0,3.4,-1.2).scale.set(.3,1,.4);m(new T.SphereGeometry(.16,10,8),SKIN,0,3.75,-1.2);m(new T.CylinderGeometry(.2,.2,.1,12),STD(0x3f9a3a),0,3.92,-1.2);// driver
  m(new T.BoxGeometry(4.6,.75,1.3),ye,0,.85,-2.95);m(new T.BoxGeometry(4.7,.1,1.4),dk,0,.45,-2.95);for(let i=0;i<9;i++)m(new T.ConeGeometry(.1,.45,6),ch,-2+i*.5,.45,-3.6,-Math.PI/2);
  [-1,1].forEach(s=>m(new T.BoxGeometry(.1,1.0,1.3),ye,s*2.3,1.25,-2.95));
  const reel=new T.Group();reel.position.set(0,1.45,-3.2);g.add(reel);const rm=part(reel);rm(new T.CylinderGeometry(.08,.08,4.4,8),dk,0,0,0,0,0,Math.PI/2);for(let i=0;i<6;i++){const an=i/6*Math.PI*2,b=rm(new T.BoxGeometry(4.3,.08,.08),ye,0,0,0);b.position.set(0,Math.cos(an)*.55,Math.sin(an)*.55)}
  const chute=m(new T.CylinderGeometry(.26,.26,3.4,12),ye,1.6,3.6,.6,0,0,-.9);m(new T.CylinderGeometry(.3,.26,.4,12),dk,2.95,4.7,.6,0,0,-.9);g.userData.mouth=new T.Vector3(3.0,4.8,.6);
  m(new T.CylinderGeometry(.1,.1,1.0,10),ch,-.9,4.6,1.6);
  g.userData.reel=reel;g.userData.wheels=[[-1.35,-1.2,1.0],[1.35,-1.2,1.0],[-1.35,1.5,.6],[1.35,1.5,.6]].map(([x,z,r])=>wheel(g,x,r,z,r,.55));return g};
MK.aurora=()=>{const g=new T.Group(),m=part(g);
  const ice=STD(0xbfe6ff,{roughness:.15,metalness:.1,flatShading:true}),snow=STD(0xf6fbff,{roughness:.9,flatShading:true}),steel=STD(0x3d4a6a,{metalness:.55,roughness:.3}),dk=STD(0x22263a,{roughness:.5}),brass=STD(0xffc94a,{metalness:.6,roughness:.25});
  m(new T.CylinderGeometry(2.5,2.9,.9,6),ice,0,.45,0);m(new T.CylinderGeometry(2.55,2.55,.18,6),snow,0,.95,0);
  for(let i=0;i<6;i++){const an=i/6*Math.PI*2+.5;m(new T.OctahedronGeometry(.45,0),ice,Math.cos(an)*2.7,.6,Math.sin(an)*2.7).scale.set(.6,1.6,.6)}
  const tur=new T.Group();tur.position.y=1.1;g.add(tur);const tm=part(tur);
  tm(new T.CylinderGeometry(1.7,1.8,.35,24),steel,0,.18,0);tm(new T.TorusGeometry(1.72,.09,8,32),brass,0,.36,0,Math.PI/2);
  const core=new T.Mesh(new T.IcosahedronGeometry(.95,1),new T.MeshStandardMaterial({color:0x6affd0,emissive:new T.Color(.2,1,.7),roughness:.1,flatShading:true}));core.position.y=1.15;tur.add(core);
  const glass=new T.Mesh(new T.SphereGeometry(1.35,24,16,0,Math.PI*2,0,Math.PI/2),new T.MeshStandardMaterial({color:0xcff4ff,roughness:.05,metalness:.1,transparent:true,opacity:.28,depthWrite:false}));glass.position.y=.38;tur.add(glass);
  // barrel points UP and out over the canyon
  const barrel=new T.Group();barrel.position.set(0,1.2,-.3);barrel.rotation.x=.62;tur.add(barrel);const bm=part(barrel);
  bm(new T.CylinderGeometry(.42,.62,4.6,20),steel,0,0,-2.4,Math.PI/2);bm(new T.CylinderGeometry(.7,.7,.5,20),dk,0,0,-.2,Math.PI/2);
  const coils=[-1.3,-2.5,-3.7].map(z=>{const c=new T.Mesh(new T.TorusGeometry(.66,.13,10,26),new T.MeshStandardMaterial({color:0x2a3a5a,emissive:new T.Color(0,0,0),roughness:.3,metalness:.4}));c.position.z=z;barrel.add(c);return c});
  [-1,1].forEach(s=>bm(new T.BoxGeometry(.08,.7,2.6),brass,s*.62,0,-2.4));
  const tip=new T.Mesh(new T.OctahedronGeometry(.48,0),new T.MeshStandardMaterial({color:0xc8a0ff,emissive:new T.Color(.6,.3,1.2),roughness:.1,flatShading:true}));tip.position.z=-5;tip.scale.set(1,1,1.6);barrel.add(tip);
  const mouth=new T.Object3D();mouth.position.set(0,0,-5.6);barrel.add(mouth);
  g.userData.mouthObj=mouth;g.userData.barrel=barrel;g.userData.tur=tur;g.userData.coils=coils;g.userData.core=core;g.userData.tip=tip;return g};
// Yeti: the Frozen Night's signature helper. Big, few, and each one rolls a popcorn snowball you can kick.
MK.yeti=()=>{const g=new T.Group(),m=part(g);
  const fur=STD(0xf4f8ff,{roughness:.95,flatShading:true}),fur2=STD(0xdfe9f8,{roughness:.95,flatShading:true}),skin=STD(0x5f9fe0,{roughness:.6}),skin2=STD(0x3f7cc0,{roughness:.6}),horn=STD(0xeadfc4,{roughness:.5,flatShading:true}),dk=STD(0x16202e,{roughness:.4}),wh=STD(0xffffff,{roughness:.3});
  // body: a pear of fur clumps
  m(new T.IcosahedronGeometry(1.05,1),fur,0,1.45,0).scale.set(1.05,1.2,.92);
  const clump=(x,y,z,r,mt=fur)=>m(new T.IcosahedronGeometry(r,0),mt,x,y,z);
  for(let i=0;i<30;i++){const an=i/30*Math.PI*2*3.1,h=.6+((i*7)%13)/13*1.55,sq=1-.13*Math.abs(h-1.35);clump(Math.cos(an)*.93*sq,h,Math.sin(an)*.82*sq,.22+((i*5)%4)*.03,i%4?fur:fur2)}
  m(new T.SphereGeometry(.55,16,12),skin,0,1.35,-.72).scale.set(1,1.15,.4);// blue chest patch
  // head
  m(new T.IcosahedronGeometry(.72,1),fur,0,2.72,-.05);for(let i=0;i<9;i++){const an=i/9*Math.PI*2;clump(Math.cos(an)*.62,2.95+Math.sin(i*2.3)*.12,Math.sin(an)*.55+.05,.24,i%2?fur:fur2)}
  m(new T.SphereGeometry(.5,20,14),skin,0,2.62,-.5).scale.set(1.05,.95,.6);
  m(new T.SphereGeometry(.2,12,10),skin2,0,2.55,-.78).scale.set(1.3,.8,.7);// snout
  m(new T.SphereGeometry(.07,8,6),dk,0,2.62,-.92);
  [-1,1].forEach(s=>{m(new T.SphereGeometry(.13,12,10),wh,s*.2,2.78,-.82);m(new T.SphereGeometry(.07,10,8),dk,s*.2,2.78,-.93);m(new T.SphereGeometry(.025,6,5),wh,s*.2+.03,2.81,-.99);
    m(new T.BoxGeometry(.16,.04,.04),dk,s*.2,2.97,-.86,0,0,s*.25);// brows
    const hn=m(new T.ConeGeometry(.13,.55,8),horn,s*.5,3.25,-.05,0,0,-s*.75);hn.scale.set(1,1,1);m(new T.ConeGeometry(.09,.3,8),horn,s*.78,3.48,-.05,0,0,-s*1.35);
    // big feet with blue soles + toes
    m(new T.CylinderGeometry(.3,.36,.5,10),fur2,s*.45,.32,0);m(new T.SphereGeometry(.34,12,8),skin2,s*.45,.08,-.18).scale.set(1.1,.35,1.4);
    for(let t=-1;t<=1;t++)m(new T.SphereGeometry(.09,8,6),dk,s*.45+t*.13,.1,-.62).scale.set(1,.7,1)});
  // smile with two teeth
  m(new T.TorusGeometry(.16,.03,6,14,Math.PI),dk,0,2.42,-.78,0,0,Math.PI);m(new T.BoxGeometry(.07,.08,.04),wh,-.06,2.33,-.82);m(new T.BoxGeometry(.07,.08,.04),wh,.06,2.33,-.82);
  // arms on shoulder pivots, with blue hands
  g.userData.arms=[-1,1].map(s=>{const a=new T.Group();a.position.set(s*1.05,2.1,-.05);g.add(a);const am=part(a);
    a.rotation.z=s*.22;am(new T.IcosahedronGeometry(.3,1),fur2,0,-.05,0);am(new T.CylinderGeometry(.24,.3,1.3,8),fur2,0,-.65,0);for(let i=0;i<5;i++)am(new T.IcosahedronGeometry(.2,0),i%2?fur:fur2,s*.1*(i%2?1:-1),-.2-i*.26,(i%2?.1:-.08));
    am(new T.SphereGeometry(.27,12,10),skin,0,-1.4,0).scale.set(1,.9,1.1);return a});
  return g};
function yetiBall(){const g=new T.Group(),m=part(g);const snow=STD(0xf7fbff,{roughness:.85,flatShading:true});m(new T.IcosahedronGeometry(1,2),snow,0,0,0);
  const pm=STD(0xffd86a,{roughness:.6,flatShading:true}),pm2=STD(0xfff1c8,{roughness:.7,flatShading:true});for(let j=0;j<34;j++){const v=new T.Vector3(Math.random()-.5,Math.random()-.5,Math.random()-.5).normalize();const p=m(new T.IcosahedronGeometry(.2+Math.random()*.12,0),j%3?pm2:pm,v.x*1.02,v.y*1.02,v.z*1.02);p.userData.small=true}
  g.visible=false;scene.add(g);return g}
// T-rex stomper: the Badlands' signature helper. Big, few, and it gets hungry: feed it kernels for a huge stomp.
MK.trex=()=>{const g=new T.Group(),m=part(g);
  const skin=STD(0x6a9440,{roughness:.55}),dark=STD(0x46682a,{roughness:.6}),belly=STD(0xe8e2a8,{roughness:.6}),tooth=STD(0xfffbe8,{roughness:.4}),eye=STD(0xffb020,{roughness:.3,emissive:col(0x402000)}),dk=STD(0x1a1a14,{roughness:.5}),claw=STD(0x3a3226,{roughness:.5});
  const body=new T.Group();body.position.y=2.2;g.add(body);const bm=part(body);
  bm(new T.SphereGeometry(1,20,16),skin,0,0,0).scale.set(1.05,1.1,1.6);bm(new T.SphereGeometry(.8,16,12),belly,0,-.35,-.45).scale.set(.95,.85,1.15);
  for(let i=0;i<6;i++)bm(new T.ConeGeometry(.16,.4,6),dark,0,1.02-i*.02,-.9+i*.42).scale.set(.6,1,1.2);// back ridges
  for(let i=0;i<5;i++)bm(new T.SphereGeometry(.5,12,8),dark,0,.62-i*.02,-.9+i*.45).scale.set(1.25,.28,.32);// darker bands across the back
  // neck + head with an opening jaw
  bm(new T.CylinderGeometry(.5,.78,1.2,18),skin,0,.78,-1.4,-.75);bm(new T.SphereGeometry(.55,16,12),skin,0,1.15,-1.8);
  const head=new T.Group();head.position.set(0,1.3,-1.95);body.add(head);const hm=part(head);
  // rounded skull + long tapered snout
  hm(new T.SphereGeometry(.62,22,16),skin,0,.18,.05).scale.set(1,.88,1.08);
  hm(new T.SphereGeometry(.5,18,14),skin,0,.06,-.7).scale.set(.82,.72,1.35);hm(new T.SphereGeometry(.34,14,10),skin,0,.06,-1.25).scale.set(1,.85,.9);// deep rounded snout
  hm(new T.SphereGeometry(.42,16,12),dark,0,.42,-.42).scale.set(.7,.25,1.5);// ridge along the top
  [-1,1].forEach(s=>{hm(new T.SphereGeometry(.17,12,10),dark,s*.36,.48,-.02).scale.set(1,.55,1.5);// brow
    hm(new T.SphereGeometry(.14,14,12),eye,s*.42,.3,-.06);hm(new T.BoxGeometry(.03,.16,.06),dk,s*.53,.3,-.1);hm(new T.SphereGeometry(.03,6,5),STD(0xffffff),s*.53,.35,-.14);// eye with slit pupil
    hm(new T.SphereGeometry(.06,8,6),dk,s*.13,.22,-1.5);// nostril
    hm(new T.SphereGeometry(.22,12,10),skin,s*.42,-.05,-.2).scale.set(.7,.8,1.2);// cheek
    for(let i=0;i<7;i++)hm(new T.ConeGeometry(.045,.17,6),tooth,s*(.36-i*.03),-.24,-.4-i*.15,Math.PI)});
  // lower jaw: rounded, with a red mouth and teeth
  head.scale.setScalar(1.22);const jaw=new T.Group();jaw.position.set(0,-.24,.12);head.add(jaw);const jm=part(jaw);
  jm(new T.SphereGeometry(.5,16,12),skin,0,-.1,-.72).scale.set(.75,.32,1.55);jm(new T.SphereGeometry(.45,14,10),belly,0,-.17,-.6).scale.set(.68,.22,1.45);
  jm(new T.SphereGeometry(.42,14,10),STD(0xc84a4a,{roughness:.6}),0,.0,-.72).scale.set(.62,.12,1.35);jm(new T.SphereGeometry(.16,10,8),STD(0xe07070,{roughness:.6}),0,.04,-.55).scale.set(1,.4,1.8);// tongue
  for(let i=0;i<6;i++)[-1,1].forEach(s=>jm(new T.ConeGeometry(.04,.14,5),tooth,s*(.3-i*.022),.07,-.45-i*.17));
  // tiny arms
  [-1,1].forEach(s=>{const a=bm(new T.CylinderGeometry(.08,.1,.55,8),skin,s*.62,-.05,-1.15,-.9,0,s*.3);bm(new T.ConeGeometry(.05,.14,5),claw,s*.66,-.32,-1.42,-2.2)});
  // tail
  const tail=new T.Group();tail.position.set(0,.1,1.45);body.add(tail);const tm=part(tail);tm(new T.ConeGeometry(.7,3.2,14),skin,0,.0,1.5,Math.PI/2+.12);for(let i=0;i<4;i++)tm(new T.ConeGeometry(.12,.3,6),dark,0,.55-i*.12,.3+i*.6);
  // legs on hip pivots
  const legs=[-1,1].map(s=>{const L=new T.Group();L.position.set(s*.72,1.95,.25);g.add(L);const lm=part(L);
    lm(new T.SphereGeometry(.62,16,12),skin,0,-.25,0).scale.set(.85,1.35,1.2);lm(new T.CylinderGeometry(.34,.26,1.2,14),skin,0,-1.05,.18,.25);
    lm(new T.SphereGeometry(.38,14,10),skin,0,-1.8,-.18).scale.set(.9,.4,1.3);for(let c=-1;c<=1;c++)lm(new T.ConeGeometry(.08,.25,5),claw,c*.18,-1.85,-.62,-Math.PI/2);return L});
  // speech bubble shown when hungry
  const bc=document.createElement('canvas');bc.width=256;bc.height=128;const x=bc.getContext('2d');x.fillStyle='#fff8e0';x.strokeStyle='#4a2a12';x.lineWidth=8;
  x.beginPath();x.roundRect?x.roundRect(8,8,240,92,30):x.rect(8,8,240,92);x.fill();x.stroke();x.beginPath();x.moveTo(110,98);x.lineTo(128,124);x.lineTo(146,98);x.fill();x.stroke();
  x.fillStyle='#e2362a';x.font='bold 40px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('FEED ME!',128,56);
  const bub=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(bc),depthTest:false,fog:false}));bub.scale.set(2.6,1.3,1);bub.position.set(0,5.4,-1.2);bub.visible=false;bub.renderOrder=5;g.add(bub);
  const out=new T.Group();g.scale.setScalar(1.3);out.add(g);out.userData={body,head,jaw,tail,legs,bubble:bub};return out};
// ================= JUNGLE FALLS: helpers =================
// Monkey on a branch stump (sits on the far rim and throws popcorn across).
MK.monkey=()=>{const g=new T.Group(),m=part(g),fur=STD(0x7a4a2a,{roughness:.8}),face=STD(0xf0c898,{roughness:.6}),dk=STD(0x1a1410),log=STD(0x6a4a2e,{roughness:.9});
  m(new T.CylinderGeometry(.35,.45,1.2,10),log,0,.6,0);m(new T.CylinderGeometry(.36,.36,.08,10),STD(0xc8a070),0,1.21,0);
  const b=new T.Group();b.position.y=1.25;g.add(b);const bm=part(b);
  bm(new T.SphereGeometry(.36,14,10),fur,0,.45,0).scale.set(1,1.15,.9);bm(new T.SphereGeometry(.24,12,10),face,0,.4,-.2).scale.set(.9,1.1,.6);
  const hd=new T.Group();hd.position.set(0,.98,0);b.add(hd);const hm=part(hd);hm(new T.SphereGeometry(.3,14,12),fur,0,0,0);hm(new T.SphereGeometry(.22,12,10),face,0,-.05,-.17).scale.set(1.1,.9,.7);
  [-1,1].forEach(s=>{hm(new T.SphereGeometry(.12,10,8),fur,s*.3,.05,0);hm(new T.SphereGeometry(.07,8,6),face,s*.31,.05,-.03);hm(new T.SphereGeometry(.05,8,6),dk,s*.09,.06,-.32)});
  hm(new T.TorusGeometry(.07,.015,6,12,Math.PI),dk,0,-.1,-.33,0,0,Math.PI);
  const arms=[-1,1].map(s=>{const a=new T.Group();a.position.set(s*.32,.7,0);b.add(a);const am=part(a);am(new T.CylinderGeometry(.07,.08,.55,8),fur,0,-.27,0);am(new T.SphereGeometry(.09,8,6),face,0,-.56,0);return a});
  [-1,1].forEach(s=>bm(new T.CylinderGeometry(.08,.09,.45,8),fur,s*.18,.05,-.15,1.2));
  const tail=new T.Group();tail.position.set(0,.2,.3);b.add(tail);const tc=new T.Mesh(new T.TorusGeometry(.35,.04,6,16,Math.PI*1.4),fur);tc.position.set(0,-.3,.2);tc.rotation.y=Math.PI/2;tail.add(tc);
  g.userData.arms=arms;g.userData.head=hd;g.userData.tail=tail;g.userData.body=b;return g};
// Toucan: black body, big orange-and-yellow beak, wings that flap.
MK.toucan=()=>{const g=new T.Group(),m=part(g),blk=STD(0x1a1a20,{roughness:.5}),wht=STD(0xfff6d8,{roughness:.5}),beak=STD(0xff8a1a,{roughness:.35}),beak2=STD(0xffd23a,{roughness:.35});
  m(new T.SphereGeometry(.5,14,12),blk,0,0,0).scale.set(.9,.9,1.4);m(new T.SphereGeometry(.32,12,10),wht,0,.12,-.5).scale.set(1,1,.6);m(new T.SphereGeometry(.32,12,10),blk,0,.3,-.6);
  const bk=m(new T.ConeGeometry(.22,1.1,12),beak,0,.25,-1.3,-Math.PI/2);bk.scale.set(1,1,1.25);m(new T.ConeGeometry(.1,.35,8),beak2,0,.27,-1.83,-Math.PI/2);m(new T.SphereGeometry(.07,8,6),STD(0x2a9ad8),.18,.38,-.75);m(new T.SphereGeometry(.07,8,6),STD(0x2a9ad8),-.18,.38,-.75);
  m(new T.ConeGeometry(.25,.8,8),blk,0,-.05,.85,Math.PI/2).scale.set(1,1,.35);
  const wings=[-1,1].map(s=>{const p=new T.Group();p.position.set(s*.35,.15,0);g.add(p);const w=new T.Mesh(new T.BoxGeometry(1.4,.06,.7),blk);w.position.set(s*.7,0,.05);w.castShadow=true;p.add(w);const tip=new T.Mesh(new T.BoxGeometry(.4,.07,.5),wht);tip.position.set(s*1.3,0,.1);p.add(tip);return p});
  g.scale.setScalar(1.45);const out=new T.Group();out.add(g);out.userData={wings,fly:1};return out};
// Waterfall wheel: a big wooden water wheel on the rim, a flume bringing water, and a stone lever plate on the land side.
MK.wwheel=()=>{const g=new T.Group(),m=part(g),wd=STD(0x8a5a2e,{roughness:.8}),wd2=STD(0x6a4520,{roughness:.85}),st=STD(0x7a7a6a,{roughness:.9,flatShading:true}),ir=STD(0x4a4a50,{metalness:.5,roughness:.4});
  [-1,1].forEach(s=>{m(new T.BoxGeometry(.4,3.6,.4),wd2,s*1.3,1.8,0);m(new T.BoxGeometry(.6,.4,1.4),st,s*1.3,.2,0)});m(new T.CylinderGeometry(.12,.12,2.9,10),ir,0,3.3,0,0,0,Math.PI/2);
  const wh=new T.Group();wh.position.set(0,3.3,0);g.add(wh);const wm=part(wh);
  [-.55,.55].forEach(x=>{wm(new T.TorusGeometry(2.4,.12,8,32),wd,x,0,0,0,Math.PI/2);wm(new T.TorusGeometry(.6,.1,8,20),wd,x,0,0,0,Math.PI/2)});
  for(let i=0;i<12;i++){const an=i/12*Math.PI*2;wm(new T.BoxGeometry(1.25,.1,1.0),wd2,0,Math.cos(an)*2.35,Math.sin(an)*2.35,an);if(i%2===0)wm(new T.BoxGeometry(.1,4.6,.12),wd,0,0,0,an)}
  // flume on stilts bringing water over the top, with an animated water strip
  m(new T.BoxGeometry(.9,.3,4.6),wd,0,6.2,2.6);[-1,1].forEach(s=>m(new T.BoxGeometry(.08,.35,4.6),wd2,s*.45,6.35,2.6));[1.4,3.6].forEach(z=>[-1,1].forEach(s=>m(new T.BoxGeometry(.18,6,.18),wd2,s*.4,3,z+.6)));
  const water=new T.Mesh(new T.PlaneGeometry(.7,4.4),new T.MeshStandardMaterial({color:0x7ad0ff,roughness:.05,metalness:.1,transparent:true,opacity:.8,emissive:new T.Color(.05,.15,.25)}));water.rotation.x=-Math.PI/2;water.position.set(0,6.38,2.6);g.add(water);
  const fall=new T.Mesh(new T.PlaneGeometry(.7,3.4),new T.MeshStandardMaterial({color:0xbfe8ff,roughness:.05,transparent:true,opacity:.6,emissive:new T.Color(.1,.2,.3),side:T.DoubleSide}));fall.position.set(0,4.6,.25);g.add(fall);
  // lever plate (on the land side, +z) and a sign post
  const plate=new T.Mesh(new T.CylinderGeometry(.9,1,.2,18),new T.MeshStandardMaterial({color:0x6aa8d8,roughness:.4,emissive:new T.Color(.1,.5,.9),emissiveIntensity:1}));plate.position.set(2.6,.1,5.6);plate.receiveShadow=true;g.add(plate);
  m(new T.CylinderGeometry(.08,.08,1.6,8),wd2,3.8,.8,5.6);const lev=new T.Group();lev.position.set(3.8,1.5,5.6);g.add(lev);const lm=part(lev);lm(new T.CylinderGeometry(.05,.05,1,8),ir,0,.45,0,0,0,.6);lm(new T.SphereGeometry(.13,10,8),STD(0xe2362a),-.27,.85,0);
  g.userData.wheel=wh;g.userData.plate=plate;g.userData.lever=lev;g.userData.fall=fall;g.userData.water=water;return g};
// Elephant: big friendly elephant with a curling trunk that sprays popcorn.
MK.elephant=()=>{const g=new T.Group(),m=part(g),sk=STD(0x9aa0b0,{roughness:.7}),sk2=STD(0x8a90a0,{roughness:.7}),pk=STD(0xf0b0b8,{roughness:.6}),dk=STD(0x1a1a20),tusk=STD(0xfffbe8,{roughness:.4});
  m(new T.SphereGeometry(1.4,18,14),sk,0,2.4,.2).scale.set(1,.95,1.35);
  [[-.75,-.9],[.75,-.9],[-.75,1.2],[.75,1.2]].forEach(([x,z])=>{m(new T.CylinderGeometry(.42,.46,1.6,12),sk2,x,.8,z);m(new T.CylinderGeometry(.47,.47,.12,12),STD(0xe8e0d0),x,.06,z)});
  const hd=new T.Group();hd.position.set(0,3.0,-1.6);g.add(hd);const hm=part(hd);hm(new T.SphereGeometry(.95,16,12),sk,0,0,0).scale.set(1,1,.95);
  [-1,1].forEach(s=>{const e=hm(new T.SphereGeometry(.9,14,10),sk2,s*1.0,.1,.25);e.scale.set(.25,1,.85);hm(new T.SphereGeometry(.7,12,8),pk,s*1.08,.1,.22).scale.set(.12,.8,.65);
    hm(new T.SphereGeometry(.12,10,8),STD(0xffffff),s*.4,.3,-.72);hm(new T.SphereGeometry(.07,8,6),dk,s*.42,.3,-.8);hm(new T.ConeGeometry(.08,.7,8),tusk,s*.35,-.55,-.75,-1.9)});
  const trunk=[];let par=hd,len=.5;for(let i=0;i<6;i++){const seg=new T.Group();seg.position.set(0,i?-len:-.45,i?0:-.7);par.add(seg);const r=.34-i*.04;const c=new T.Mesh(new T.CylinderGeometry(r*.9,r,len,10),sk);c.position.y=-len/2;c.castShadow=true;seg.add(c);trunk.push(seg);par=seg}
  const nose=new T.Object3D();nose.position.y=-len;par.add(nose);
  const tl=m(new T.CylinderGeometry(.04,.06,1.1,6),sk2,0,2.4,2.1,-.6);
  // a little popcorn bucket hat
  m(new T.CylinderGeometry(.35,.28,.45,14),STD(0xe2362a,{roughness:.4}),0,4.05,-1.5);m(new T.SphereGeometry(.3,10,8),STD(0xfff3d8,{roughness:.7,flatShading:true}),0,4.3,-1.5).scale.set(1,.5,1);
  g.userData.trunk=trunk;g.userData.nose=nose;g.userData.head=hd;return g};
// Temple idol: a carved stone head with a feathered headdress, ear spools and glowing jade eyes; it breathes popcorn fire.
MK.idol=()=>{const g=new T.Group(),m=part(g),st=STD(0x9a957e,{roughness:.85}),st2=STD(0x7a7664,{roughness:.9}),dk=STD(0x2a2620,{roughness:.8}),moss=STD(0x4f8a34,{roughness:.9,flatShading:true}),gold=STD(0xffc21a,{metalness:.55,roughness:.3}),jade=STD(0x2fae7a,{roughness:.35});
  // stepped plinth
  m(new T.BoxGeometry(6,.8,5.4),st2,0,.4,0);m(new T.BoxGeometry(5,.7,4.6),st,0,1.15,0);m(new T.BoxGeometry(6.1,.18,5.5),moss,0,.82,0);
  // rounded head with a carved face
  m(new T.CylinderGeometry(2.05,2.25,4.4,14),st,0,4.0,0).scale.set(1,1,.92);m(new T.SphereGeometry(2.05,18,10,0,Math.PI*2,0,Math.PI/2),st,0,6.2,0).scale.set(1,.35,.92);// carved stone head
  m(new T.SphereGeometry(.9,16,12),st2,0,5.15,-1.75).scale.set(2.1,.45,.6);// heavy brow
  [-1,1].forEach(s=>{const socket=m(new T.SphereGeometry(.55,16,12),dk,s*.85,4.55,-1.78);socket.scale.set(1.1,.7,.45);
    const eye=m(new T.SphereGeometry(.38,16,12),new T.MeshStandardMaterial({color:0x5affc8,emissive:new T.Color(.3,2,1.2),roughness:.2}),s*.85,4.55,-1.92);eye.scale.set(1.1,.7,.4);eye.userData.eye=1;
    m(new T.CylinderGeometry(.55,.55,.3,18),gold,s*2.15,4.1,-.2,0,0,Math.PI/2);m(new T.CylinderGeometry(.3,.3,.32,14),jade,s*2.2,4.1,-.2,0,0,Math.PI/2);// ear spools
    m(new T.SphereGeometry(.45,12,10),st2,s*1.3,3.55,-1.6).scale.set(1,.7,.6)});// cheeks
  m(new T.ConeGeometry(.45,1.3,4),st2,0,4.0,-2.05,-.35,Math.PI/4).scale.set(1,1,.8);// nose
  m(new T.TorusGeometry(.85,.2,10,24,Math.PI),st2,0,2.95,-1.85,0,0,Math.PI);// lips
  m(new T.SphereGeometry(.78,16,10),dk,0,2.85,-1.85).scale.set(1,.55,.35);// open mouth
  for(let i=0;i<5;i++)m(new T.BoxGeometry(.22,.22,.12),STD(0xe8e0c8),-.5+i*.25,3.2,-2.05);
  m(new T.BoxGeometry(.9,.35,.5),st2,0,1.95,-1.6);// chin
  // headdress: gold band with jade gem and a fan of feathers
  m(new T.CylinderGeometry(2.2,2.3,.6,24,1,true),gold,0,6.4,0).material.side=T.DoubleSide;m(new T.SphereGeometry(.38,14,10),jade,0,6.45,-2.15).scale.set(1,1,.6);
  const fc=[0x2a9ad8,0x3fae3a,0xe2362a,0xffd23a,0x2a9ad8,0x3fae3a,0xe2362a];fc.forEach((c,i)=>{const an=-1.1+i*.37,f=m(new T.SphereGeometry(.5,10,8),STD(c,{roughness:.5}),Math.sin(an)*1.9,7.9+Math.cos(an)*.6,.2);f.scale.set(.4,1.9,.15);f.rotation.z=-an*.9});
  for(let i=0;i<9;i++)m(new T.IcosahedronGeometry(.3+((i*7)%5)*.08,0),moss,Math.cos(i*1.7)*2.1,2.3+((i*5)%9)*.45,Math.sin(i*1.7)*1.6+.4);
  // hanging vine
  const vg=new T.CylinderGeometry(.05,.05,3,5);[-1.6,1.4].forEach(x=>m(vg,STD(0x3f8a2e),x,4.6,-1.4));
  const mouth=new T.Object3D();mouth.position.set(0,2.85,-2.3);g.add(mouth);g.userData.mouth=mouth;return g};
// golden banana bunches the monkeys toss to you
function bananaBunch(){const g=new T.Group(),m=part(g),y=new T.MeshStandardMaterial({color:0xffd23a,emissive:new T.Color(.22,.14,0),roughness:.4}),tipM=STD(0x4a3a22);
  for(let i=0;i<5;i++){const b=m(new T.TorusGeometry(.42,.11,8,14,Math.PI*.7),y,0,0,0,0,i*1.25,.25);b.position.y=.1}m(new T.CylinderGeometry(.06,.06,.3,6),STD(0x6a4a2a),0,.45,0);
  for(let i=0;i<5;i++){const an=i*1.25;m(new T.SphereGeometry(.05,6,5),tipM,Math.cos(an)*.42,.18,Math.sin(an)*.42)}
  // a soft ring on the ground and a thin light pillar mark the spot without washing out the bananas
  const ring=new T.Mesh(new T.RingGeometry(.75,.95,28),new T.MeshBasicMaterial({color:new T.Color(1.6,1.2,.3),transparent:true,opacity:.7,depthWrite:false,side:T.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.y=-.45;g.add(ring);
  const pil=new T.Mesh(new T.CylinderGeometry(.12,.12,7,8,1,true),new T.MeshBasicMaterial({color:new T.Color(1.4,1.1,.3),transparent:true,opacity:.25,depthWrite:false,blending:T.AdditiveBlending}));pil.position.y=3.6;g.add(pil);
  g.userData.ring=ring;g.visible=false;scene.add(g);return g}
const CAP={astro:10,sat:6,cow:4,lander:2,station:1,alien:10,drone:6,slime:4,ufo:3,mother:1,sheep:10,eagle:6,storm:3,goose:2,airship:2,crab:10,jelly:6,clam:4,puffer:4,whale:2,golem:10,bat:6,geode:4,gworm:3,prism:3,gummy:10,cupcake:6,gumball:4,ccloud:3,train:2,cart:12,robot:8,duster:4,volcano:3,blimp:2,raptor:8,ptero:4,trike:10,trex:3,monkey:10,toucan:6,wwheel:4,elephant:3,idol:2,brachio:3,meteor:3,penguin:12,plow:4,sled:6,yeti:4,combine:2,aurora:3};
const HV=AREAS.map(()=>({}));
const dispN=n=>n?Math.min(99,1+Math.floor(Math.log2(n)*1.6)):0;
function syncHelpers(){AREAS.forEach((A,a)=>{const st=S.areas[a],Z=AZ[a],px=APX[a];A.helperModel.forEach((id,i)=>{const arr=HV[a][id]||(HV[a][id]=[]);const want=Math.min(CAP[id],dispN(st.own[i]));
  while(arr.length<want){const o=MK[id]();o.userData.model=id;const k=arr.length;o.userData.k=k;o.userData.ph=Math.random()*6;o.userData.t=o.userData.t||Math.random();o.userData.a=a;if(o.userData.cool===undefined)o.userData.cool=Math.random()*2;
    if(id==='cart'||id==='trike'){const z=Z+5+k*2.6,x=cx(z)+RIM+1.6;o.position.set(x,hAt(x,z),z);o.rotation.y=Math.PI/2}
    if(id==='volcano'||id==='brachio'){const z=Z-26+k*22,x=cx(z)-RIM-(id==='brachio'?9:5.5);o.position.set(x,hAt(x,z)-.6,z);if(id==='brachio')o.rotation.y=-Math.PI/2+.3}
    o.scale.setScalar(.001);o.userData.s=0;scene.add(o);arr.push(o)}
  while(arr.length>want){const o=arr.pop();scene.remove(o);['ball','beam','col'].forEach(k=>{if(o.userData[k])scene.remove(o.userData[k])})}
  const sg=evoStage(st.own[i]);arr.forEach(o=>evoDecorate(o,sg))})})}
// ---------- helper evolutions: looks for Shiny, Turbo, Golden, Cosmic ----------
const EVO_SCALE=[1,1.08,1.16,1.25,1.36];
// ---------- helper evolutions v2: physical upgrades instead of flags and rings ----------
// Shiny: fresh glossy paint + gear on top (hard hat / beacon). Turbo: jetpack or exhaust with flame.
// Golden: gold crown, gold belt / pinstripe, gold-edged pack. Cosmic: galaxy trim with gold edges, glowing gem, blue flames.
// The helper's own colours never change.
const EVO_CREATURE=new Set(['raptor','ptero','trike','trex','monkey','toucan','elephant','brachio','penguin','yeti','robot']);
const GALAXY_TEX=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');
  const gr=g.createLinearGradient(0,0,256,256);gr.addColorStop(0,'#120638');gr.addColorStop(.5,'#2a0c5a');gr.addColorStop(1,'#06184a');g.fillStyle=gr;g.fillRect(0,0,256,256);
  for(let i=0;i<6;i++){const x=Math.random()*256,y=Math.random()*256,r=40+Math.random()*60,rg=g.createRadialGradient(x,y,0,x,y,r);rg.addColorStop(0,i%2?'rgba(255,90,200,.35)':'rgba(80,200,255,.3)');rg.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=rg;g.fillRect(0,0,256,256)}
  for(let i=0;i<160;i++){const x=Math.random()*256,y=Math.random()*256,r=Math.random()<.15?3.2:1.6;g.fillStyle=`rgba(255,255,255,${.5+Math.random()*.5})`;g.beginPath();g.arc(x,y,r,0,7);g.fill()}
  const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(2,2);return t})();
const EVO_GOLD=STD(0xf0b020,{roughness:.28,metalness:.55,side:T.DoubleSide});EVO_GOLD.emissive=new T.Color(0x4a2600);
const EVO_GALAXY=new T.MeshStandardMaterial({map:GALAXY_TEX,emissiveMap:GALAXY_TEX,emissive:new T.Color(.55,.55,.7),roughness:.3,metalness:.1});
const EVO_GALAXY2=new T.MeshStandardMaterial({map:GALAXY_TEX,emissiveMap:GALAXY_TEX,emissive:new T.Color(1.1,1.1,1.4),roughness:.3,metalness:.1,side:T.DoubleSide});
const EVO_PACK=STD(0xd23a2a,{roughness:.35,metalness:.2});
const EVO_GEM=new T.MeshStandardMaterial({color:0x7af0ff,emissive:new T.Color(.2,.9,1.4),roughness:.1});
const evoMats2=new Map();
// surface area of a mesh in the helper's own space (decides which colour is the skin)
function evoArea(m){const g=m.geometry,p=g.attributes.position,ix=g.index,e=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3();m.updateMatrixWorld(true);let s=0;const n=ix?ix.count:p.count;
  for(let i=0;i<n;i+=3){const i0=ix?ix.getX(i):i,i1=ix?ix.getX(i+1):i+1,i2=ix?ix.getX(i+2):i+2;a.fromBufferAttribute(p,i0).applyMatrix4(m.matrixWorld);b.fromBufferAttribute(p,i1).applyMatrix4(m.matrixWorld);c.fromBufferAttribute(p,i2).applyMatrix4(m.matrixWorld);s+=e.subVectors(b,a).cross(c.sub(a)).length()*.5}return s}
function evoPaint(m,sg){if(!m||!m.isMeshStandardMaterial)return m;const key=m.uuid+':'+Math.min(sg,3);if(evoMats2.has(key))return evoMats2.get(key);
  const c=m.clone(),hsl={};c.color.getHSL(hsl);c.color.setHSL(hsl.h,Math.min(1,hsl.s*1.25+.05),Math.min(.9,hsl.l*1.08));c.roughness=Math.min(c.roughness,sg>=2?.3:.4);c.metalness=Math.max(c.metalness,.08);
  // Golden: a rich metallic sheen with a warm gold glint on the main colour
  if(sg>=3){c.color.lerp(new T.Color(0xffc040),.05);c.metalness=.32;c.roughness=.2;c.emissive=c.color.clone().multiplyScalar(.12)}evoMats2.set(key,c);return c}
function flameMesh(cosmic){const g=new T.Group();const outer=new T.Mesh(new T.ConeGeometry(.18,.7,10),new T.MeshBasicMaterial({color:cosmic?new T.Color(.5,.7,2.2):new T.Color(2.2,.9,.2),transparent:true,opacity:.9,depthWrite:false,blending:T.AdditiveBlending}));
  const inner=new T.Mesh(new T.ConeGeometry(.09,.45,8),new T.MeshBasicMaterial({color:cosmic?new T.Color(1.6,1.8,2.4):new T.Color(2.4,2,1),transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
  outer.rotation.x=inner.rotation.x=Math.PI;outer.position.y=-.35;inner.position.y=-.22;g.add(outer,inner);g.userData.flame=true;return g}
function evoDecorate(o,sg){const u=o.userData;if(u.evo===sg)return;
  o.children.filter(c=>c.userData.evoPart).forEach(c=>o.remove(c));u.flames=[];u.ring=u.spark=u.aura=null;
  const id=u.model||'';const creature=EVO_CREATURE.has(id);
  // measure once in local space
  if(!u.bb){const p=o.position.clone(),r=o.rotation.clone(),s=o.scale.clone();o.position.set(0,0,0);o.rotation.set(0,0,0);o.scale.set(1,1,1);o.updateMatrixWorld(true);
    u.bb=new T.Box3().setFromObject(o);let best=null;const vol=new Map(),meshes=[];o.traverse(m=>{if(m.isMesh&&!m.userData.evoPart){const bx=new T.Box3().setFromObject(m),sz=bx.getSize(new T.Vector3()),v=evoArea(m);meshes.push({m,v,bx});vol.set(m.material,(vol.get(m.material)||0)+v);if(sz.x+sz.z>.3&&(!best||bx.max.y>best.max.y))best=bx}});if(!best)best=u.bb;
    const c=best.getCenter(new T.Vector3());u.topP=new T.Vector3(c.x,best.max.y,c.z);
    // long-bodied creatures (dinos) wear their hat on the head: the highest sizeable part in the front third
    {const L=u.bb.min.z+(u.bb.max.z-u.bb.min.z)*.38;let hb=null;meshes.forEach(e=>{const bs=e.bx.getSize(new T.Vector3()),cz=(e.bx.min.z+e.bx.max.z)/2;if(cz<L&&bs.x+bs.z>.3&&bs.x>.12&&(!hb||e.bx.max.y>hb.max.y))hb=e.bx});u.headTop=hb?new T.Vector3((hb.min.x+hb.max.x)/2,hb.max.y,(hb.min.z+hb.max.z)/2):null}
    // the main colour (most volume) becomes the skin; other colours are trim
    let dom=null,dv=-1;vol.forEach((v,m)=>{if(!m.color||m.transparent||!m.isMeshStandardMaterial)return;if(v>dv){dv=v;dom=m}});u.dom=dom;
    let torso=null;meshes.forEach(e=>{e.m.userData.rank=e.m.material===dom?'skin':(e.bx.getSize(new T.Vector3()).length()<.2?'tiny':'trim');const bs=e.bx.getSize(new T.Vector3()),dims=[bs.x,bs.y,bs.z].sort((x,y)=>x-y);e.vol=bs.x*bs.y*bs.z;if(e.m.material===dom&&dims[0]>dims[2]*.2&&(!torso||e.vol>torso.vol))torso=e});
    {const tot=meshes.reduce((n,e)=>n+e.v,0);let acc=0;u.trimM=[];
      meshes.filter(e=>{const mt=e.m.material;if(mt===dom||!mt.isMeshStandardMaterial||mt.transparent||!mt.color)return false;const hsl={};mt.color.getHSL(hsl);return hsl.l>.12&&!(hsl.s<.15&&hsl.l>.8)&&!(hsl.s<.1)})
        .sort((x,y)=>x.v-y.v).forEach(e=>{if(u.trimM.length<7&&acc+e.v<=tot*.16){u.trimM.push(e.m);acc+=e.v}})}
    const tb=torso?torso.bx:u.bb,ts=tb.getSize(new T.Vector3());u.tb=tb.clone();u.flat=ts.z>ts.y*1.15;u.packK=[ts.x,ts.y,ts.z].sort((x,y)=>x-y)[1];
    // upright bodies wear the jetpack on the back; long horizontal bodies (dinos) wear it like a saddle on top
    u.backP=u.flat?new T.Vector3((tb.min.x+tb.max.x)/2,tb.max.y-ts.y*.08,(tb.min.z+tb.max.z)/2):new T.Vector3((tb.min.x+tb.max.x)/2,(tb.min.y+tb.max.y)/2+ts.y*.12,tb.max.z);
    o.position.copy(p);o.rotation.copy(r);o.scale.copy(s);o.updateMatrixWorld(true)}
  // the helper keeps its own colours and design at every stage; evolutions only add gear and trim on top
  o.traverse(m=>{if(!m.isMesh||m.userData.evoPart)return;if(!m.userData.m0)m.userData.m0=m.material;m.material=m.userData.m0});
  const bb=u.bb,sz=bb.getSize(new T.Vector3()),k=Math.max(.5,Math.min(2.4,Math.max(sz.x,sz.y,sz.z)/2.4)),cx=(bb.min.x+bb.max.x)/2,cy=(bb.min.y+bb.max.y)/2;
  const add=m=>{m.userData.evoPart=true;o.add(m);return m};const tp=u.topP;
  if(sg>=1){if(creature){const g=new T.Group();
      if(sg>=3){const band=new T.Mesh(new T.CylinderGeometry(.3,.32,.16,16,1,true),sg>=4?EVO_GALAXY2:EVO_GOLD);band.material.side=T.DoubleSide;g.add(band);for(let j=0;j<5;j++){const an=j/5*Math.PI*2;const sp=new T.Mesh(new T.ConeGeometry(.08,.24,5),EVO_GOLD);sp.position.set(Math.cos(an)*.29,.18,Math.sin(an)*.29);g.add(sp);const b=new T.Mesh(new T.SphereGeometry(.04,8,6),EVO_GOLD);b.position.set(Math.cos(an)*.29,.31,Math.sin(an)*.29);g.add(b)}
        if(sg>=4){const gem=new T.Mesh(new T.OctahedronGeometry(.1,0),EVO_GEM);gem.position.set(0,.06,-.33);g.add(gem)}g.position.y=.06}
      else{const hat=new T.Mesh(new T.SphereGeometry(.3,16,10,0,Math.PI*2,0,Math.PI/2),STD(0xffc21a,{roughness:.35}));const brim=new T.Mesh(new T.CylinderGeometry(.38,.38,.04,18),STD(0xffc21a,{roughness:.35}));
        const ridge=new T.Mesh(new T.BoxGeometry(.07,.08,.56),STD(0xf0a800,{roughness:.35}));ridge.position.y=.27;g.add(hat,brim,ridge);if(sg>=2){const gg=new T.Mesh(new T.TorusGeometry(.09,.03,8,14),STD(0x333a44,{metalness:.5,roughness:.3}));[-1,1].forEach(s=>{const l=gg.clone();l.position.set(s*.12,.1,-.28);g.add(l);const gl=new T.Mesh(new T.CircleGeometry(.08,14),new T.MeshStandardMaterial({color:0x8fe0ff,emissive:new T.Color(.1,.4,.6),roughness:.05}));gl.position.set(s*.12,.1,-.3);gl.rotation.y=Math.PI;g.add(gl)})}}
      const hp=u.flat&&u.headTop?u.headTop:tp;g.scale.setScalar(k*(sg>=3?.6:.75)*(u.flat?.7:1));g.position.add(new T.Vector3(hp.x,hp.y-.02*k,hp.z));add(g)}
    else{const g=new T.Group();const base=new T.Mesh(new T.CylinderGeometry(.16,.2,.1,12),sg>=3?EVO_GOLD:STD(0x333a44,{roughness:.4}));const dome=new T.Mesh(new T.SphereGeometry(.15,14,10,0,Math.PI*2,0,Math.PI/2),new T.MeshStandardMaterial({color:sg>=4?0x7af0ff:0xffa020,emissive:sg>=4?new T.Color(.3,1,1.6):new T.Color(1.4,.6,0),roughness:.2,transparent:true,opacity:.92}));dome.position.y=.05;g.add(base,dome);
      g.scale.setScalar(k*.8);g.position.set(tp.x,tp.y,tp.z);add(g);u.beacon=dome}}
  if(sg>=2){const packMat=sg>=4?EVO_GALAXY2:EVO_PACK,pipeMat=sg>=3?EVO_GOLD:STD(0x9aa4b0,{roughness:.25,metalness:.7});
    if(creature){const g=new T.Group();const pack=new T.Mesh(new T.BoxGeometry(.5,.55,.24),packMat);g.add(pack);if(sg>=3){[-.29,.29].forEach(y=>{const e=new T.Mesh(new T.BoxGeometry(.54,.06,.28),EVO_GOLD);e.position.y=y;g.add(e)})}[-1,1].forEach(s=>{const c=new T.Mesh(new T.CylinderGeometry(.09,.11,.42,10),pipeMat);c.position.set(s*.17,-.12,.1);g.add(c);const f=flameMesh(sg>=4);f.position.set(s*.17,-.33,.1);g.add(f);u.flames.push(f)});
      const pk=Math.min(k*.7,u.packK*.75);g.scale.setScalar(pk);g.position.copy(u.backP);if(u.flat){g.rotation.x=-Math.PI/2+.25;g.position.y+=.1*pk}else g.position.z+=.08*pk;add(g)}
    else{[-1,1].forEach(s=>{const g=new T.Group();const p=new T.Mesh(new T.CylinderGeometry(.08,.1,.5,10),pipeMat);p.rotation.x=Math.PI/2;g.add(p);const f=flameMesh(sg>=4);f.rotation.x=-Math.PI/2;f.position.z=.25;g.add(f);u.flames.push(f);
      g.scale.setScalar(Math.max(1,k*1.1));g.position.set(cx+s*sz.x*.24,bb.min.y+sz.y*.32,bb.max.z+.15*k);add(g)})}}
  // Golden and Cosmic: the helper's small accent parts (claws, horns, hubs, trims, buttons) turn gold, then galaxy; the body keeps its colours
  if(sg>=3&&u.trimM)u.trimM.forEach(m=>{if(sg>=4){m.material=EVO_GALAXY2}else{if(!m.userData.mG){const b=m.userData.m0,c=b.color?b.color.clone().lerp(new T.Color(0xffc21a),.8):new T.Color(0xffc21a);
      m.userData.mG=new T.MeshStandardMaterial({color:c,metalness:.55,roughness:.28,emissive:c.clone().multiplyScalar(.18),side:b.side,flatShading:b.flatShading})}m.material=m.userData.mG}});
  u.es=EVO_SCALE[sg];u.evo=sg}
function evoAnim(o,dt,t){const u=o.userData;if(u.flames)u.flames.forEach((f,j)=>{const s=.8+Math.sin(t*30+j*2)*.15+Math.random()*.15;f.scale.set(1,s,1)});
  if(u.beacon)u.beacon.rotation.y+=dt*4;GALAXY_TEX.offset.x=(t*.02)%1}
// ---------- rides ----------
const RIDES={};
const wheel=(g,x,y,z,r=.32,w=.28)=>{const wg=new T.Group();wg.position.set(x,y,z);g.add(wg);const t=new T.Mesh(new T.CylinderGeometry(r,r,w,18),STD(0x2a2a2e,{roughness:.7}));t.rotation.z=Math.PI/2;t.castShadow=true;wg.add(t);
  const hub=new T.Mesh(new T.CylinderGeometry(r*.45,r*.45,w+.02,12),STD(0xffd23a,{roughness:.4}));hub.rotation.z=Math.PI/2;wg.add(hub);return wg};
const glowDisc=(r,c)=>{const m=new T.Mesh(new T.CircleGeometry(r,24),new T.MeshBasicMaterial({color:c,transparent:true,opacity:.9,blending:T.AdditiveBlending,depthWrite:false,fog:false,side:T.DoubleSide}));m.rotation.x=-Math.PI/2;return m};
function popBucket(g,x,y,z,s=1){const m=part(g);const b=m(new T.CylinderGeometry(.34*s,.26*s,.55*s,14,1,true),STD(0xffffff,{side:T.DoubleSide}),x,y,z);for(let i=0;i<4;i++)m(new T.CylinderGeometry(.345*s,.345*s,.55*s*.98,14,1,true,i*Math.PI/2,Math.PI/4),STD(0xe2362a,{side:T.DoubleSide}),x,y,z);
  for(let i=0;i<7;i++){const p=new T.Mesh(PG,popMat);p.scale.setScalar(.16*s);p.position.set(x+(Math.random()-.5)*.4*s,y+.28*s+Math.random()*.15*s,z+(Math.random()-.5)*.4*s);g.add(p)}}
RIDES.kart=()=>{const g=new T.Group(),m=part(g),red=STD(0xe2362a,{roughness:.3,metalness:.1}),cream=STD(0xfff1d6,{roughness:.45}),yel=STD(0xffd23a,{roughness:.35}),dk=STD(0x24242a,{roughness:.6}),chrome=STD(0xd8dde4,{metalness:.7,roughness:.2});
  m(new T.BoxGeometry(1.05,.28,2.3),red,0,.38,.05);
  const nose=m(new T.LatheGeometry([[0,0],[.42,.05],[.5,.4],[.44,.8],[.26,1.05],[0,1.12]].map(([x,y])=>new T.Vector2(x,y)),16),red,0,.42,-1.05,-Math.PI/2);nose.scale.set(1.1,1,.55);
  m(new T.BoxGeometry(1.7,.08,.32),yel,0,.32,-1.85);// front wing
  [-1,1].forEach(s=>{m(new T.CylinderGeometry(.22,.22,1.1,12),red,s*.62,.42,.25,Math.PI/2);m(new T.BoxGeometry(.06,.1,1),yel,s*.84,.46,.25)});
  m(new T.BoxGeometry(.72,.12,.7),dk,0,.56,.3);m(new T.BoxGeometry(.72,.55,.12),dk,0,.82,.66,-.2);// seat
  m(new T.BoxGeometry(.9,.06,.06),cream,0,.53,-.3);// dash stripe
  m(new T.TorusGeometry(.19,.04,8,20),dk,0,.86,-.3,-.95);m(new T.CylinderGeometry(.03,.03,.45,6),dk,0,.7,-.4,-.95);
  // spoiler with popcorn badge
  [-1,1].forEach(s=>m(new T.BoxGeometry(.06,.4,.12),dk,s*.45,.82,1.15));m(new T.BoxGeometry(1.25,.06,.36),yel,0,1.04,1.18,-.12);
  const badge=m(new T.CylinderGeometry(.12,.12,.03,14),cream,0,1.09,1.18,-.12);
  [-.22,.22].forEach(x=>{m(new T.CylinderGeometry(.06,.08,.5,10),chrome,x,.48,1.38,Math.PI/2-.25)});
  popBucket(g,.52,.92,.88,.62);
  g.userData.wheels=[[-.78,.3,-1.05],[.78,.3,-1.05],[-.82,.36,.85],[.82,.36,.85]].map(([x,y,z],i)=>wheel(g,x,y,z,i>1?.36:.3,i>1?.36:.26));
  g.userData.seat=.5;g.userData.mount=new T.Vector3(0,.95,-1.15);g.userData.fp='wheel';return g};
RIDES.hover=()=>{const g=new T.Group(),m=part(g),grn=STD(0x2f9a45,{roughness:.35,metalness:.1}),grn2=STD(0x247a36,{roughness:.4}),yel=STD(0xffd23a,{roughness:.35}),dk=STD(0x22242a,{roughness:.6}),chrome=STD(0xd8dde4,{metalness:.7,roughness:.2});
  m(new T.BoxGeometry(1.3,.35,2.6),grn2,0,.7,0);// chassis
  m(new T.BoxGeometry(1.1,.55,1.5),grn,0,1.0,-.62);m(new T.BoxGeometry(1.12,.12,1.52),yel,0,1.3,-.62);// hood + yellow stripe
  m(new T.BoxGeometry(.95,.5,.06),dk,0,1.0,-1.39);for(let i=0;i<4;i++)m(new T.BoxGeometry(.85,.04,.07),chrome,0,.83+i*.11,-1.41);// grille
  [-1,1].forEach(s=>{const h=m(new T.CylinderGeometry(.1,.1,.06,14),new T.MeshStandardMaterial({color:0xfff6c0,emissive:new T.Color(1.2,1,.5)}),s*.38,1.18,-1.42,Math.PI/2)});
  m(new T.CylinderGeometry(.08,.08,.9,10),chrome,.4,1.65,-.9);m(new T.CylinderGeometry(.12,.08,.14,10),dk,.4,2.12,-.9);// exhaust stack
  m(new T.BoxGeometry(.85,.14,.75),dk,0,1.05,.42);m(new T.BoxGeometry(.85,.6,.12),dk,0,1.35,.78,-.15);// seat
  [-1,1].forEach(s=>{m(new T.CylinderGeometry(.05,.05,1.4,8),yel,s*.58,1.75,.75);m(new T.CylinderGeometry(.05,.05,1.1,8),yel,s*.58,2.42,.2,Math.PI/2)});
  m(new T.CylinderGeometry(.05,.05,1.2,8),yel,0,2.45,.75,0,0,Math.PI/2);m(new T.BoxGeometry(1.3,.06,1.25),yel,0,2.47,.18);// roll cage + canopy
  m(new T.TorusGeometry(.2,.04,8,20),dk,0,1.42,-.1,-.9);
  const pads=[[-.8,-.95],[.8,-.95],[-.82,.9],[.82,.9]].map(([x,z],i)=>{const r=i>1?.5:.4;m(new T.CylinderGeometry(r,r*1.1,.3,20),dk,x,.42,z);m(new T.TorusGeometry(r*1.05,.06,8,24),chrome,x,.3,z,Math.PI/2);
    m(new T.CylinderGeometry(r*1.18,r*1.25,.1,20),yel,x,.62,z);
    const d=glowDisc(r*.92,new T.Color(.4,1.6,2.2));d.position.set(x,.26,z);g.add(d);return d});
  popBucket(g,0,1.55,.95,.9);g.userData.pads=pads;g.userData.seat=.95;g.userData.mount=new T.Vector3(0,1.55,-1.25);g.userData.hover=true;g.userData.fp='wheel';return g};
RIDES.rocket=()=>{const g=new T.Group(),m=part(g),blu=STD(0x2a7ad8,{roughness:.3,metalness:.15}),wht=STD(0xffffff,{roughness:.35}),red=STD(0xe2362a,{roughness:.35}),dk=STD(0x22242a,{roughness:.6}),chrome=STD(0xd8dde4,{metalness:.75,roughness:.2});
  const body=m(new T.LatheGeometry([[0,0],[.18,.08],[.38,.35],[.5,.8],[.52,1.5],[.48,2.1],[.4,2.45],[.36,2.55]].map(([x,y])=>new T.Vector2(x,y)),22),blu,0,.85,-1.25,-Math.PI/2);// nose points forward (-z)
  body.rotation.x=Math.PI/2;body.position.z=-1.3;
  m(new T.TorusGeometry(.51,.05,8,26),wht,0,.85,-.2);m(new T.TorusGeometry(.5,.05,8,26),wht,0,.85,.55);
  m(new T.SphereGeometry(.34,16,10,0,Math.PI*2,0,Math.PI/2),new T.MeshStandardMaterial({color:0x9fe6ff,roughness:.05,transparent:true,opacity:.55}),0,1.22,-.65).scale.set(1,.7,1.4);// windshield
  m(new T.BoxGeometry(.62,.12,.85),dk,0,1.32,.3);// seat
  m(new T.CylinderGeometry(.035,.035,.6,8),chrome,0,1.5,-.55,-.35);m(new T.CylinderGeometry(.03,.03,.85,8),chrome,0,1.78,-.65,0,0,Math.PI/2);[-1,1].forEach(s=>m(new T.CylinderGeometry(.05,.05,.16,8),dk,s*.43,1.78,-.65,0,0,Math.PI/2));
  // tail fins: one up, two angled down-out
  [[0,.62],[2.2,.5],[-2.2,.5]].forEach(([rz,len])=>{const fg=new T.Group();fg.position.set(0,.85,1.0);fg.rotation.z=rz;g.add(fg);const f=new T.Mesh(new T.BoxGeometry(.06,len,.7),red);f.position.set(0,.4+len/2,.1);f.rotation.x=-.35;f.castShadow=true;fg.add(f)});
  // main nozzle + side boosters with flames
  const flames=[];const noz=(x,y,r,len)=>{m(new T.CylinderGeometry(r*.8,r,len,16,1,true),chrome,x,y,1.4+len/2-.2,Math.PI/2);const f=new T.Mesh(new T.ConeGeometry(r*.85,r*4.5,12),new T.MeshBasicMaterial({color:new T.Color(2.2,1.1,.3),transparent:true,opacity:.85,blending:T.AdditiveBlending,depthWrite:false,fog:false}));f.rotation.x=-Math.PI/2;f.position.set(x,y,1.4+len-.2+r*2.2);g.add(f);flames.push(f)};
  noz(0,.85,.32,.5);[-1,1].forEach(s=>{m(new T.CylinderGeometry(.16,.16,1.3,14),wht,s*.62,.68,.55,Math.PI/2);m(new T.ConeGeometry(.16,.35,14),red,s*.62,.68,-.27,-Math.PI/2);noz(s*.62,.68,.14,.25)});
  const d=glowDisc(.8,new T.Color(1.6,.8,2));d.position.set(0,.1,0);g.add(d);
  g.userData.flames=flames;g.userData.pads=[d];g.userData.seat=.8;g.userData.mount=new T.Vector3(0,1.25,-1.45);g.userData.hover=true;g.userData.fp='bars';return g};
// ---------- rides styled to match each area ----------
// Same ride shapes everywhere, but each area repaints them and adds its own touches:
// Badlands = bone, stone and lava; Frozen Night = ice, snow and skis. Gulch keeps the classic popcorn colours.
const RIDE_PAL=[null,
  {0xe2362a:0xe8dcc0,0xffd23a:0x8a5a2e,0x2f9a45:0x9a8670,0x247a36:0x7a6650,0x2a7ad8:0x3a302c,0xffffff:0xe8dcc0,flame:[2.4,.9,.15],pad:[2.2,1,.2]},
  {0xe2362a:0x4aa8f0,0xffd23a:0xffffff,0x2f9a45:0xe6f2ff,0x247a36:0xb8d4ee,0x2a7ad8:0xeef6ff,0xffffff:0x9fd4ff,flame:[.5,1.2,2.6],pad:[.5,1.5,2.4]},
  {0xe2362a:0x3fae3a,0xffd23a:0xd8b860,0x2f9a45:0xc8a860,0x247a36:0xa8884a,0x2a7ad8:0xe2362a,0xffffff:0xffd23a,flame:[2.6,1.6,.3],pad:[.6,2.4,.7]},
  {0xe2362a:0xff6fb0,0xffd23a:0x8ae8d0,0x2f9a45:0xfff0f6,0x247a36:0xf0c8dc,0x2a7ad8:0xb88af0,0xffffff:0xfff6c8,flame:[2.6,1,2],pad:[2.4,.9,1.8]}];   // 4: candy
function themedRide(type,a){const g=RIDES[type](),th=(AREAS[a]&&AREAS[a].rideTheme)||0,P_=RIDE_PAL[th];if(!P_)return g;
  const swap=new Map();g.traverse(o=>{if(!o.isMesh)return;const mt=o.material;
    if(mt.isMeshBasicMaterial&&mt.blending===T.AdditiveBlending){if(o.geometry.type==='ConeGeometry')mt.color.setRGB(...P_.flame);else mt.color.setRGB(...P_.pad);return}
    if(!mt.color||!mt.isMeshStandardMaterial)return;const hx=mt.color.clone().convertLinearToSRGB().getHex();
    let key=null;for(const k in P_){if(k==='flame'||k==='pad')continue;const c=new T.Color(+k);if(Math.abs(c.r-((hx>>16)&255)/255)+Math.abs(c.g-((hx>>8)&255)/255)+Math.abs(c.b-(hx&255)/255)<.06){key=k;break}}
    if(key===null)return;if(!swap.has(mt)){const c=mt.clone();c.color=col(P_[key]);if(th===1&&+key===0x2a7ad8){c.roughness=.8;c.emissive=col(0x2a0800)}if(th===2){c.roughness=Math.min(c.roughness,.25);c.metalness=Math.max(c.metalness,.15)}swap.set(mt,c)}o.material=swap.get(mt)});
  const m=part(g),bone=STD(0xf2ead2,{roughness:.6}),lava=new T.MeshStandardMaterial({color:0xff7a1a,emissive:new T.Color(1.6,.5,.05),roughness:.4}),stone=STD(0x8a7a6a,{roughness:.9,flatShading:true}),
    ice=STD(0xcff0ff,{roughness:.08,metalness:.1,transparent:true,opacity:.85,flatShading:true}),snow=STD(0xffffff,{roughness:.9,flatShading:true});
  if(th===1){// Badlands: bone horns, stone wheels, lava glow
    (g.userData.wheels||[]).forEach(w=>w.children.forEach(c=>{c.material=c.geometry.parameters.radiusTop<.2?bone:stone}));
    if(type==='kart'){[-1,1].forEach(s=>m(new T.ConeGeometry(.09,.55,8),bone,s*.32,.75,-1.6,-1.2,0,-s*.3));m(new T.ConeGeometry(.12,.5,8),bone,0,1.3,1.18,-.6);for(let i=0;i<3;i++)m(new T.ConeGeometry(.07,.25,6),bone,0,.62,-.6+i*.35)}
    if(type==='hover'){m(new T.SphereGeometry(.26,12,10),bone,0,1.05,-1.5).scale.set(1,.85,.8);[-1,1].forEach(s=>{m(new T.SphereGeometry(.07,8,6),STD(0x1a1410),s*.1,1.1,-1.7);m(new T.ConeGeometry(.08,.45,8),bone,s*.32,1.35,-1.45,-.3,0,-s*.6)});for(let i=0;i<4;i++)m(new T.ConeGeometry(.08,.3,6),bone,0,2.6,-.35+i*.35)}
    if(type==='rocket'){[-.2,.55].forEach(z=>m(new T.TorusGeometry(.5,.045,8,26),lava,0,.85,z));m(new T.ConeGeometry(.1,.5,8),bone,0,1.3,-.95,-.9)}}
  if(th===2){// Frozen Night: skis, icicles, snow caps
    if(type==='kart'){[-1,1].forEach(s=>{const sk=m(new T.BoxGeometry(.22,.06,1.6),STD(0xd0d6de,{metalness:.7,roughness:.2}),s*.78,.04,-1.0);m(new T.BoxGeometry(.22,.06,.3),STD(0xd0d6de,{metalness:.7,roughness:.2}),s*.78,.12,-1.86,.5)});m(new T.BoxGeometry(1.3,.1,.42),snow,0,1.11,1.18,-.12)}
    if(type==='hover'){m(new T.BoxGeometry(1.36,.12,1.3),snow,0,2.55,.18);[[-.82,-.95],[.82,-.95],[-.84,.9],[.84,.9]].forEach(([x,z])=>{for(let i=0;i<4;i++){const an=i/4*Math.PI*2;m(new T.ConeGeometry(.06,.32,5),ice,x+Math.cos(an)*.48,.4,z+Math.sin(an)*.48,Math.PI)}})}
    if(type==='rocket'){m(new T.SphereGeometry(.3,10,8),snow,0,1.38,.3).scale.set(1.2,.35,1.6);for(let i=0;i<3;i++){const an=-Math.PI/2+i*2.1;m(new T.OctahedronGeometry(.16,0),ice,Math.cos(an)*.85,.85+Math.sin(an)*.85,1.35).scale.set(1,1.8,1)}}}
  if(th===3){// Jungle Falls: leaves, bamboo and parrot feathers
    const leaf=STD(0x2f9a2e,{roughness:.6,side:T.DoubleSide}),bam=STD(0xd8c070,{roughness:.6}),leafM=(x,y,z,rx,ry,s)=>{const q=m(new T.SphereGeometry(.5,10,6),leaf,x,y,z,rx,ry,0);q.scale.set(.45*s,.06,1.1*s);return q};
    if(type==='kart'){leafM(-.3,1.12,1.25,.2,.5,1);leafM(.3,1.12,1.25,.2,-.5,1);for(let i=0;i<3;i++)m(new T.TorusGeometry(.12,.025,6,12),bam,0,.55,-.6+i*.4,Math.PI/2)}
    if(type==='hover'){[-1,1].forEach(s=>[.75,-.4].forEach(z=>{const p=m(new T.CylinderGeometry(.06,.06,1.5,8),bam,s*.66,1.75,z);for(let i=0;i<3;i++)m(new T.TorusGeometry(.065,.015,6,10),STD(0xa88a40),s*.66,1.2+i*.45,z,Math.PI/2)}));leafM(0,2.56,.18,0,0,1.6);leafM(.3,2.58,.5,.1,.8,1.1)}
    if(type==='rocket'){[[0xffd23a,-.25],[0x2a7ad8,0],[0x3fae3a,.25]].forEach(([c,x])=>m(new T.ConeGeometry(.08,.9,6),STD(c,{roughness:.5}),x,1.55,1.3,-.5));leafM(0,1.28,.3,0,0,.8)}}
  if(th===4&&typeof candyRide==='function')candyRide(type,g,m);if(th===5&&typeof crystalRide==='function')crystalRide(type,g,m);if(typeof RIDEHOOK!=='undefined'&&RIDEHOOK[th])RIDEHOOK[th](type,g,m);
  return g}
const rideG=new T.Group();scene.add(rideG);const fpRide=new T.Group();camera.add(fpRide);fpRide.visible=false;
let rideKey='',rideMesh=null,mountTool=null,fpMount=null;
const rideType=()=>BASE.boots.ride[A_().L.boots]||0;
function equipRide(){const type=rideType(),k=AREAS[curArea()].toolModel[A_().L.pop],key=type+':'+k+':'+curArea();if(key===rideKey)return;rideKey=key;
  while(rideG.children.length)rideG.remove(rideG.children[0]);while(fpRide.children.length)fpRide.remove(fpRide.children[0]);rideMesh=mountTool=fpMount=null;if(!type)return;
  rideMesh=themedRide(type,curArea());rideG.add(rideMesh);mountTool=makeTool(k);mountTool.scale.setScalar(1.25);mountTool.position.copy(rideMesh.userData.mount);rideMesh.add(mountTool);
  // first-person dashboard: the front of the ride, your mounted popper and the steering
  const col=type==='kart'?0xe2362a:type==='hover'?0x3fa84a:0x2a7ad8,dk=STD(0x2a2a2e,{roughness:.6}),fm=part(fpRide);
  fm(new T.BoxGeometry(1.3,.12,.7),STD(col,{roughness:.4}),0,-.78,-1.05,.12);
  if(rideMesh.userData.fp==='wheel'){fm(new T.TorusGeometry(.17,.03,8,24),dk,0,-.56,-.62,-.6);fm(new T.CylinderGeometry(.025,.025,.3,6),dk,0,-.66,-.72,-.6)}
  else{fm(new T.CylinderGeometry(.02,.02,.7,8),STD(0xcccccc,{metalness:.6,roughness:.25}),0,-.55,-.7,0,0,Math.PI/2);[-1,1].forEach(s=>fm(new T.CylinderGeometry(.035,.035,.14,8),dk,s*.37,-.55,-.7,0,0,Math.PI/2))}
  fpMount=makeTool(k);fpMount.scale.setScalar(.34);fpMount.position.set(0,-.5,-.95);fpRide.add(fpMount)}
function clearHelpers(){HV.forEach(h=>{for(const id in h){h[id].forEach(o=>scene.remove(o));h[id]=[]}})}

// ================= EVENTS VISUALS =================
const goldCob=new T.Group();{const c=new T.Mesh(new T.CylinderGeometry(.17,.13,.75,12),new T.MeshStandardMaterial({color:col(0xffd23a),metalness:.8,roughness:.2,emissive:col(0xffa000),emissiveIntensity:1.2}));c.rotation.z=.35;goldCob.add(c);
  const sp=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:new T.Color(3,2.4,.8),transparent:true,depthWrite:false,blending:T.AdditiveBlending}));sp.scale.setScalar(1.8);goldCob.add(sp);goldCob.userData.sp=sp}
goldCob.visible=false;scene.add(goldCob);
const torn=new T.Group();{const fun=new T.Mesh(new T.CylinderGeometry(2.6,.5,7,24,1,true),new T.MeshBasicMaterial({color:new T.Color(1.4,1.3,1.1),transparent:true,opacity:.18,side:T.DoubleSide,depthWrite:false}));fun.position.y=3.5;torn.add(fun);
  const im=new T.InstancedMesh(PGlo,popMat,70);im.frustumCulled=false;torn.add(im);torn.userData.im=im}
torn.visible=false;scene.add(torn);
const RAINN=500,rainP=new Float32Array(RAINN*3);const rainG=new T.BufferGeometry();rainG.setAttribute('position',new T.BufferAttribute(rainP,3));
const rain=new T.Points(rainG,new T.PointsMaterial({size:.22,map:glowTex,color:new T.Color(3,2.2,.5),transparent:true,depthWrite:false,blending:T.AdditiveBlending}));rain.frustumCulled=false;rain.visible=false;scene.add(rain);
for(let i=0;i<RAINN;i++){rainP[i*3]=(Math.random()-.5)*40;rainP[i*3+1]=Math.random()*20;rainP[i*3+2]=(Math.random()-.5)*40}

// ================= COLLECTIBLES =================
const FINDS=[];
{const shapes=[c=>new T.Mesh(new T.BoxGeometry(.5,.35,.3),STD(c,{roughness:.4})),c=>new T.Mesh(new T.SphereGeometry(.28,14,10),STD(c,{roughness:.4})),c=>new T.Mesh(new T.CylinderGeometry(.2,.2,.45,14),STD(c,{roughness:.4})),c=>new T.Mesh(new T.TorusGeometry(.25,.1,10,20),STD(c,{roughness:.4}))];
 const cols=[0x45b4ff,0xff6fa0,0xffd23a,0x8a5cff,0x2fc48d,0xff8a1f,0xffffff,0xe2362a];
 AREAS.forEach((A,a)=>{seed=500+a*31;const px=APX[a],Z=AZ[a];A.finds.items.forEach((name,i)=>{let x,z,tries=0;do{const fu=1+rnd()*44,fv=-30+rnd()*62;x=FX(a,fu,fv);z=FZ(a,fu,fv);tries++}while((inField(a,x,z)||Math.hypot(x-STANDS[a].pos.x,z-STANDS[a].pos.z)<5||W2P(x,z).d<RIM+1.5||PW.d>RIM+54||areaAtS(PW.s)!==a)&&tries<400);
   const g=new T.Group();g.position.set(x,hAt(x,z),z);scene.add(g);
   if(a===0){const o=shapes[i%4](cols[i%8]);o.position.y=.3;o.castShadow=true;g.add(o)}
   else if(A.night){const ice=new T.Mesh(new T.BoxGeometry(.9,.75,.8),ICEM);ice.position.y=.38;ice.rotation.y=i;ice.castShadow=true;g.add(ice);const o=shapes[i%4](cols[(i+3)%8]);o.position.y=.38;o.scale.setScalar(.7);g.add(o)}
   else if(A.jungle){const st=new T.Mesh(new T.CylinderGeometry(.45,.55,.5,8),STD(0x7a7a6a,{roughness:.9,flatShading:true}));st.position.y=.25;st.castShadow=true;g.add(st);const mo=new T.Mesh(new T.CylinderGeometry(.47,.47,.08,8),STD(0x4f8a34,{roughness:.9}));mo.position.y=.5;g.add(mo);const o=shapes[i%4](cols[(i+5)%8]);o.position.y=.75;o.scale.setScalar(.7);o.castShadow=true;g.add(o);for(let j=0;j<3;j++){const lf=new T.Mesh(new T.SphereGeometry(.3,8,6),STD(0x3f9a2e,{roughness:.7}));lf.scale.set(.5,.08,1);lf.position.set(Math.cos(j*2.1)*.5,.08,Math.sin(j*2.1)*.5);lf.rotation.y=-j*2.1;g.add(lf)}}
   else{const mound=new T.Mesh(new T.SphereGeometry(.7,14,8,0,6.283,0,Math.PI/2),STD(0x9a8070,{roughness:1}));mound.scale.y=.45;g.add(mound);const b=new T.Mesh(new T.CylinderGeometry(.09,.12,.9,8),bone);b.position.set(.1,.32,0);b.rotation.z=1.1;g.add(b);const k=new T.Mesh(new T.SphereGeometry(.15,10,8),bone);k.position.set(.48,.5,0);g.add(k)}
   const sp=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:new T.Color(2.4,2,1),transparent:true,depthWrite:false,blending:T.AdditiveBlending}));sp.position.y=.7;sp.scale.setScalar(1.2);g.add(sp);
   FINDS.push({a,i,name,g,sp,x,z,y:hAt(x,z)+.4})})})}

// ================= GIANT (ending) =================
const giant=new T.Group();giant.visible=false;scene.add(giant);
{const m=(geo,mat,x,y,z)=>{const o=new T.Mesh(geo,mat);o.position.set(x,y,z);giant.add(o);return o};
 m(new T.SphereGeometry(22,40,30),SKIN,0,0,0);m(new T.CylinderGeometry(18,22,10,32),STD(0xffffff),0,22,0);m(new T.CylinderGeometry(22.2,22.2,4,32),SHIRT,0,17,0);
 const sg=STD(0x111111,{roughness:.2,metalness:.5});m(new T.BoxGeometry(13,6,2),sg,-8,4,19);m(new T.BoxGeometry(13,6,2),sg,8,4,19);m(new T.BoxGeometry(5,1.2,1.5),sg,0,5,19.5);
 const smile=m(new T.TorusGeometry(8,1.4,12,32,Math.PI),STD(0x8a2a1a),0,-6,19);smile.rotation.z=Math.PI;
 const hand=new T.Group();hand.position.set(30,-6,10);giant.add(hand);const cup=new T.Mesh(new T.CylinderGeometry(5,4,14,24),SHIRT);hand.add(cup);const lid=new T.Mesh(new T.CylinderGeometry(5.2,5.2,1,24),STD(0xffffff));lid.position.y=7;hand.add(lid);
 const straw=new T.Mesh(new T.CylinderGeometry(.5,.5,9,10),STD(0xffffff));straw.position.set(1.5,11,0);straw.rotation.z=-.3;hand.add(straw);const fist=new T.Mesh(new T.SphereGeometry(6.5,20,16),SKIN);fist.position.set(0,-2,5);hand.add(fist)}
// ---------- fences between areas ----------
// A fence runs across the mesa at every area border, with one gate by the canyon rim, so you only cross into the
// next or previous area on purpose. GATE_W is the gate's width measured out from the rim.
const GATE_W=8;
function signTex(txt){const c=document.createElement('canvas');c.width=512;c.height=128;const g=c.getContext('2d');g.fillStyle='#4a2a12';g.fillRect(0,0,512,128);
  g.strokeStyle='#ffd23a';g.lineWidth=8;g.strokeRect(6,6,500,116);g.fillStyle='#ffe9a8';g.font='bold 46px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,256,66);const t=new T.CanvasTexture(c);return t}
const FENCES=[];
(function buildFences(){const wood=STD(0x8a5a2e,{roughness:.85}),wood2=STD(0x6e4520,{roughness:.85}),snow=STD(0xf6fbff,{roughness:.9});
  for(let i=1;i<AREAS.length;i++){if(AREAS[i].moon)continue;const s=SB[i],g=new T.Group(),m=part(g),icy=!!(AREAS[i].night||AREAS[i-1].night),o={},o2={};
    // fence posts and rails from just past the gate to the middle of the mesa
    let prev=null;for(let d=RIM+GATE_W;d<=RIM+44.01;d+=2.6){P2W(s,d,o);const y=hAt(o.x,o.z);m(new T.BoxGeometry(.28,1.7,.28),wood2,o.x,y+.75,o.z);if(icy)m(new T.BoxGeometry(.34,.14,.34),snow,o.x,y+1.66,o.z);
      if(prev){[.55,1.15].forEach(h=>{const mx=(prev.x+o.x)/2,mz=(prev.z+o.z)/2,my=(prev.y+y)/2+h,L=Math.hypot(o.x-prev.x,o.z-prev.z);const r=m(new T.BoxGeometry(L,.16,.1),wood,mx,my,mz);r.rotation.y=-Math.atan2(o.z-prev.z,o.x-prev.x)})}prev={x:o.x,z:o.z,y}}
    // the gate: two tall posts by the rim and an arch with a sign on each side naming the area you would walk into
    const pa=P2W(s,RIM+.6,{}),pb=P2W(s,RIM+GATE_W,{}),ya=hAt(pa.x,pa.z),yb=hAt(pb.x,pb.z),top=Math.max(ya,yb)+4.2;
    [[pa,ya],[pb,yb]].forEach(([p,y])=>{const hh=top-y+.4;m(new T.BoxGeometry(.42,hh,.42),wood2,p.x,y+hh/2,p.z);if(icy)m(new T.BoxGeometry(.5,.18,.5),snow,p.x,y+hh+.05,p.z)});
    const mx=(pa.x+pb.x)/2,mz=(pa.z+pb.z)/2,L=Math.hypot(pb.x-pa.x,pb.z-pa.z),ang=-Math.atan2(pb.z-pa.z,pb.x-pa.x);
    const beam=m(new T.BoxGeometry(L+.6,.3,.3),wood,mx,top,mz);beam.rotation.y=ang;
    P2W(s+1,RIM+4,o);P2W(s-1,RIM+4,o2);const tx=o.x-o2.x,tz=o.z-o2.z,tl=Math.hypot(tx,tz)||1;// direction of travel into area i
    [['To '+AREAS[i].name,1],['To '+AREAS[i-1].name,-1]].forEach(([txt,side])=>{const pl=new T.Mesh(new T.PlaneGeometry(L*.8,L*.2),new T.MeshBasicMaterial({map:signTex(txt),fog:false}));
      pl.position.set(mx-tx/tl*.17*side,top-.75,mz-tz/tl*.17*side);pl.lookAt(pl.position.x-tx/tl*side,pl.position.y,pl.position.z-tz/tl*side);g.add(pl)});
    scene.add(g);FENCES.push({s,g})}})();
// ================= JUNGLE FALLS: world =================
var JUNGLE_OBJS=[];const BRIDGE={},TEMPLE={},BSAG=1.2;
// the rope bridge is walkable: returns the plank height under (x,z), or null if you are not on it
// every walkable bridge: {ax,az,ay,bx,bz,by,sag,w2} (sag<0 arches upward)
const BRIDGES=[];
// height of a bridge deck at t (0..1 along it): ramps up off the land at each end to ride above a full canyon of popcorn, then sags or arches
function bridgeH(B,t){const r=B.rT||.12,sm=x=>x<=0?0:x>=1?1:x*x*(3-2*x);return B.ay+(B.by-B.ay)*t+(B.lift||0)*sm(t/r)*sm((1-t)/r)-Math.sin(t*Math.PI)*B.sag}
function bridgeY(x,z){for(const B of BRIDGES){const dx=B.bx-B.ax,dz=B.bz-B.az,L2=dx*dx+dz*dz,t=((x-B.ax)*dx+(z-B.az)*dz)/L2;if(t<0||t>1)continue;
  const lx=B.ax+dx*t-x,lz=B.az+dz*t-z;if(lx*lx+lz*lz>B.w2)continue;return bridgeH(B,t)+(B.top||.13)}return null}
const BRIDGE_END=RIM+9,BRIDGE_LIFT=5;
let WATERU=null,JMIST=null;
function jungleMood(j){JUNGLE_OBJS.forEach(o=>o.visible=j>.03);if(JMIST)JMIST.material.opacity=j*.3}
function jungleTick(dt,px,py,pz){if(WATERU)WATERU.time.value=timeU.value;
  const sp=window.__jspray;if(sp&&JMIST&&JMIST.visible)sp.forEach(S_=>{const p=S_.pts.geometry.attributes.position;for(let i=0;i<S_.ph.length;i++){let q=(S_.ph[i]+=dt*.12);if(q>1)q=S_.ph[i]-=1;const e=(((i*.618)%1)-.5)*S_.w*1.3,out=q*7;p.setXYZ(i,S_.x+S_.tx*e+S_.nx*out,S_.y+1+q*12+Math.sin(i+q*6)*.5,S_.z+S_.tz*e+S_.nz*out)}p.needsUpdate=true;S_.pts.material.opacity=.5});
  if(BFLY.length&&JMIST&&JMIST.visible)BFLY.forEach((b,i)=>{const u=b.userData;u.t+=dt;const r=6+((i*3)%7);b.position.set(px+Math.cos(u.t*.35+i)*r+Math.sin(u.t*.9+i*2)*2,hAt(px,pz)+1.2+Math.sin(u.t*.7+i)*1.1+(i%3)*.5,pz+Math.sin(u.t*.3+i*1.7)*r);b.rotation.y=u.t*.35+i+Math.PI/2;u.w.forEach((w,k)=>w.rotation.z=(k?-1:1)*(.3+Math.abs(Math.sin(u.t*14+i))*1.1))});
  if(JTORCH.length)JTORCH.forEach((f,i)=>{const s=1+Math.sin(timeU.value*13+i*2)*.12+Math.random()*.08;f.scale.set(s,s*1.15,s)});
  if(!JMIST||JMIST.material.opacity<.01)return;JMIST.position.set(px,py-3,pz);JMIST.rotation.y+=dt*.02}
const BFLY=[],JTORCH=[];
// the fence down the middle of the mesa, between the near and far legs of the horseshoe
{const wood=STD(0x8a5a2e,{roughness:.85}),wood2=STD(0x6e4520,{roughness:.85}),pts=[],o={};
 // trace the line where the two halves of the map meet: walk inward from the far leg / spiral until the near half is closer
 for(let s=L1+LB+4;s<=SPEND+4;s+=2.6){let lo=RIM+2,hi=RIM+2;for(let d=RIM+2;d<260;d+=2){P2W(s,d,o);W2P(o.x,o.z);if(PW.eW<PW.eE){hi=d;break}lo=d;hi=-1}if(hi<0)continue;
   for(let k=0;k<8;k++){const m=(lo+hi)/2;P2W(s,m,o);W2P(o.x,o.z);if(PW.eW<PW.eE)hi=m;else lo=m}P2W(s,(lo+hi)/2,o);if(PW.eW<RIM+6)continue;pts.push([o.x,hAt(o.x,o.z),o.z])}
 const post=new T.InstancedMesh(new T.BoxGeometry(.28,1.7,.28),wood2,pts.length),rail=new T.InstancedMesh(new T.BoxGeometry(.1,.16,1),wood,(pts.length-1)*2),d=new T.Object3D();
 pts.forEach(([x,y,z],i)=>{d.position.set(x,y+.75,z);d.rotation.set(0,0,0);d.scale.set(1,1,1);d.updateMatrix();post.setMatrixAt(i,d.matrix);
   if(i){const [px,py,pz]=pts[i-1],L=Math.hypot(x-px,z-pz);if(L>6){d.scale.set(0,0,0);d.updateMatrix();rail.setMatrixAt((i-1)*2,d.matrix);rail.setMatrixAt((i-1)*2+1,d.matrix);return}[.55,1.15].forEach((hh,k)=>{d.position.set((x+px)/2,(y+py)/2+hh,(z+pz)/2);d.rotation.set(0,Math.atan2(x-px,z-pz),0);d.scale.set(1,1,L);d.updateMatrix();rail.setMatrixAt((i-1)*2+k,d.matrix)})}});
 [post,rail].forEach(m=>{m.castShadow=true;m.receiveShadow=true;scene.add(m)})}
const JA=AREAS.findIndex(A=>A.jungle);
// where the Jungle's ground helpers stand: spread from the rim back into the mesa so they never pile up (trees keep clear of them)
const JSPOT=JA>=0?{wheel:[SB[JA]+10,SB[JA]+50,SB[JA]+78,SB[JA+1]-10],ele:[[SB[JA]+14,RIM+22],[SB[JA]+40,RIM+24],[SB[JA]+62,RIM+21]],idol:[[SB[JA]+26,RIM+40],[SB[JA+1]-12,RIM+40]]}:null;
const JKEEP=JSPOT?[...JSPOT.ele.map(([s,d])=>[s,d,6]),...JSPOT.idol.map(([s,d])=>[s,d,6.5])]:[];
if(JA>=0){const a=JA,s0=SB[a],s1=SB[a+1],sm=S_MID[a],o={};seed=901;
  const bark=STD(0x6a4a2e,{roughness:.9}),bark2=STD(0x8a6a44,{roughness:.85}),leafA=STD(0x2f8a2e,{roughness:.7,flatShading:true}),leafB=STD(0x4fae3a,{roughness:.7,flatShading:true}),leafC=STD(0x1f6a2a,{roughness:.7,flatShading:true});
  const stone=STD(0x8a8a7a,{roughness:.9,flatShading:true}),stone2=STD(0x6f7464,{roughness:.9,flatShading:true}),moss=STD(0x4f8a34,{roughness:.9,flatShading:true});
  const okSpot=(x,z,r)=>!inField(a,x,z)&&Math.hypot(x-STANDS[a].pos.x,z-STANDS[a].pos.z)>r+5&&Math.hypot(x-ax(a,2.5),z-AZ[a])>r+4&&!JKEEP.some(k=>{const w=W2P(x,z);return Math.hypot(w.s-k[0],w.d-k[1])<k[2]+r*.5});
  // --- trees: broadleaf (trunk + stacked leaf clumps) and palms, mostly on the far (east) rim so the play side stays open
  const trunkG=new T.CylinderGeometry(.35,.6,1,8);trunkG.translate(0,.5,0);const clumpG=new T.IcosahedronGeometry(1,0);
  const palmLeaf=(()=>{const g=new T.PlaneGeometry(.7,4,1,6);const p=g.attributes.position;for(let i=0;i<p.count;i++){const t=(p.getY(i)+2)/4;p.setX(i,p.getX(i)*Math.sin(t*Math.PI)*1.4);p.setZ(i,t*4);p.setY(i,-t*t*1.8)}g.computeVertexNormals();return g})();
  const NT=150,tr=new T.InstancedMesh(trunkG,bark,NT),cl=new T.InstancedMesh(clumpG,leafA,NT*3),cl2=new T.InstancedMesh(clumpG,leafB,NT*2),NP=40,pt=new T.InstancedMesh(trunkG,bark2,NP),pl=new T.InstancedMesh(palmLeaf,STD(0x3a9a34,{roughness:.7,side:T.DoubleSide}),NP*7),dd=new T.Object3D();
  let ti=0,ci=0,c2=0,pi=0,li=0;
  const TPL=P2W(sm+18,-(RIM+20),{});const TX=TPL.x,TZ=TPL.z;
  for(let t=0;t<4000&&(ti<NT||pi<NP);t++){const s=s0+4+rnd()*(s1-s0-8),out=rnd()<.75,d=out?-(RIM+4+rnd()*34):RIM+16+rnd()*30;P2W(s,d,o);if(!out&&!okSpot(o.x,o.z,3))continue;if(!out&&JKEEP.some(k=>Math.hypot(s-k[0],d-k[1])<k[2]))continue;if(Math.hypot(o.x-TX,o.z-TZ)<16)continue;if(out&&s>sm-36&&s<sm+2&&d>-(RIM+17))continue;   // a clearing from the bridge to the glyph pillars
    const y=hAt(o.x,o.z);
    if(rnd()<.8&&ti<NT){const big=out&&rnd()<.18,h=big?15+rnd()*6:6+rnd()*7,sc=big?1.5:.8+rnd()*.6;dd.position.set(o.x,y-.2,o.z);dd.rotation.set(0,rnd()*6,0);dd.scale.set(sc,h,sc);dd.updateMatrix();tr.setMatrixAt(ti++,dd.matrix);
      for(let k=0;k<3;k++){const r=(2.2+rnd()*1.4)*sc;dd.position.set(o.x+(rnd()-.5)*2.4,y+h-.5+k*1.1-(k===2?2.2:0),o.z+(rnd()-.5)*2.4);dd.rotation.set(rnd()*3,rnd()*3,rnd()*3);dd.scale.set(r,r*.75,r);dd.updateMatrix();(k===1&&c2<NT*2?(cl2.setMatrixAt(c2++,dd.matrix)):cl.setMatrixAt(ci++,dd.matrix))}}
    else if(pi<NP){const h=7+rnd()*5,lean=(rnd()-.5)*.4;dd.position.set(o.x,y-.2,o.z);dd.rotation.set(lean,rnd()*6,0);dd.scale.set(.45,h,.45);dd.updateMatrix();pt.setMatrixAt(pi++,dd.matrix);
      const top=new T.Vector3(0,h,0).applyEuler(new T.Euler(lean,0,0));for(let k=0;k<7;k++){dd.position.set(o.x+top.x,y+top.y-.3,o.z+top.z);dd.rotation.set(0,k/7*Math.PI*2+rnd()*.3,0,'YXZ');dd.scale.setScalar(.9+rnd()*.3);dd.updateMatrix();pl.setMatrixAt(li++,dd.matrix)}}}
  tr.count=ti;cl.count=ci;cl2.count=c2;pt.count=pi;pl.count=li;[tr,cl,cl2,pt,pl].forEach(m=>{m.castShadow=true;m.receiveShadow=true;scene.add(m)});
  // --- ferns and bushes on the play side
  {const N=320,bu=new T.InstancedMesh(new T.IcosahedronGeometry(.7,0),leafC,N);let k=0;for(let t=0;t<3000&&k<N;t++){const s=s0+3+rnd()*(s1-s0-6),d=rnd()<.5?-(RIM+1+rnd()*30):RIM+1+rnd()*46;P2W(s,d,o);if(d>0&&!okSpot(o.x,o.z,1.5))continue;
     dd.position.set(o.x,hAt(o.x,o.z)+.1,o.z);dd.rotation.set(0,rnd()*6,0);const sc=.6+rnd()*1;dd.scale.set(sc*1.3,sc*.8,sc*1.3);dd.updateMatrix();bu.setMatrixAt(k++,dd.matrix)}bu.count=k;bu.castShadow=true;scene.add(bu)}
  // --- vines hanging down both canyon walls
  {const N=170,vg=new T.CylinderGeometry(.05,.05,1,5);vg.translate(0,-.5,0);const vm=new T.InstancedMesh(vg,STD(0x3f8a2e,{roughness:.8}),N),lm=new T.InstancedMesh(new T.SphereGeometry(.22,6,4),leafB,N*3);let li2=0;
   for(let i=0;i<N;i++){const s=s0+rnd()*(s1-s0),side=rnd()<.5?1:-1,d=side*(RIM-.3);P2W(s,d,o);const y=hAt(o.x,o.z)+.1,len=5+rnd()*14;dd.position.set(o.x,y,o.z);dd.rotation.set((rnd()-.5)*.15,0,(rnd()-.5)*.15);dd.scale.set(1,len,1);dd.updateMatrix();vm.setMatrixAt(i,dd.matrix);
     for(let k=0;k<3;k++){dd.position.set(o.x+(rnd()-.5)*.4,y-len*(.2+k*.3),o.z+(rnd()-.5)*.4);dd.rotation.set(0,0,0);dd.scale.set(1.3,.6,1.3);dd.updateMatrix();lm.setMatrixAt(li2++,dd.matrix)}}
   lm.count=li2;scene.add(vm);scene.add(lm)}
  // --- giant flowers
  const flower=(x,z,sc,pc)=>{const g=new T.Group(),y=hAt(x,z);g.position.set(x,y,z);g.scale.setScalar(sc);g.rotation.y=rnd()*6;scene.add(g);const m=part(g);
    m(new T.CylinderGeometry(.12,.16,1.6,8),STD(0x3f8a2e),0,.8,0);const pm=STD(pc,{roughness:.5,side:T.DoubleSide});
    for(let i=0;i<6;i++){const an=i/6*Math.PI*2,p=m(new T.SphereGeometry(.7,12,8),pm,Math.cos(an)*.75,1.65,Math.sin(an)*.75);p.scale.set(1,.18,.55);p.rotation.y=-an;p.rotation.z=.35}
    m(new T.SphereGeometry(.42,14,10),STD(0xffd23a,{roughness:.4,emissive:col(0x402800)}),0,1.75,0).scale.set(1,.55,1);for(let i=0;i<10;i++){const an=i*.63;m(new T.SphereGeometry(.07,6,5),STD(0xfff3d8),Math.cos(an)*.25,1.95,Math.sin(an)*.25)}
    [-1,1].forEach(s2=>m(new T.SphereGeometry(.6,10,6),leafB,s2*.7,.5,0).scale.set(1,.15,.5));return g};
  for(let i=0;i<12;i++){const out=i%3===0,s=s0+10+((i*37)%(s1-s0-20)),d=out?-(RIM+3+(i%4)*5):RIM+3+(i%5)*7;P2W(s,d,o);if(!out&&!okSpot(o.x,o.z,2))continue;flower(o.x,o.z,1.2+(i%3)*.5,[0xff5a8a,0xff8a2a,0xc86aff,0xff3a3a][i%4])}
  // --- three big waterfalls pouring from the far rim into the canyon
  WATERU={time:{value:0}};const waterMat=new T.ShaderMaterial({uniforms:WATERU,transparent:true,depthWrite:false,side:T.DoubleSide,
    vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform float time;varying vec2 vU;float hsh(float n){return fract(sin(n)*43758.5);}void main(){float col=floor(vU.x*26.);float sp=.8+hsh(col)*.9;float st=sin(vU.x*55.+sin(vU.x*13.)*3.)*.5+.5;float fl=fract(vU.y*2.2*sp+time*1.5*sp+hsh(col+7.)*3.);float streak=smoothstep(.0,.2,fl)*smoothstep(1.,.55,fl);vec3 deep=vec3(.35,.7,.85),foam=vec3(1.);float lip=smoothstep(.12,0.,vU.y);float base=smoothstep(.75,1.,vU.y);vec3 c=mix(deep,foam,clamp(streak*.65+st*.25+lip+base*.8,0.,1.));float edge=smoothstep(0.,.1,vU.x)*smoothstep(1.,.9,vU.x);gl_FragColor=vec4(c,(.7+.3*streak)*edge*(1.-smoothstep(.9,1.,vU.y)*.5));}'});
  const JSPRAY=[];window.__jspray=JSPRAY;
  const foamM=new T.SpriteMaterial({map:glowTex,color:new T.Color(1.6,1.7,1.8),transparent:true,depthWrite:false,opacity:.75});
  [[sm-42,11],[sm+2,15],[sm+46,10]].forEach(([s,w])=>{P2W(s,-(RIM+.5),o);const top=hAt(o.x,o.z)+.6,bx=o.x,bz=o.z,nx=o.nx,nz=o.nz;P2W(s,-6,o);const bot=-.5,fx=o.x,fz=o.z;
    // a curved sheet from the lip, bowing out and down to the floor
    const N=14,pos=[],uv=[],idx=[];for(let i=0;i<=N;i++){const t=i/N,y=top+(bot-top)*t,out=Math.sin(t*Math.PI*.5)*4+t*2;[-1,1].forEach((e,j)=>{const tx=-nz,tz=nx;pos.push(bx+tx*e*w/2+nx*out,y,bz+tz*e*w/2+nz*out);uv.push(j,t)})}
    for(let i=0;i<N;i++){const q=i*2;idx.push(q,q+1,q+2,q+1,q+3,q+2)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);
    const m=new T.Mesh(g,waterMat);m.renderOrder=2;scene.add(m);
    // spray: mist puffs rising from where the water lands, plus a strip of foam along the lip
    {const n=60,pp=new Float32Array(n*3),ph=new Float32Array(n);for(let i=0;i<n;i++)ph[i]=Math.random();const gg=new T.BufferGeometry();gg.setAttribute('position',new T.BufferAttribute(pp,3));
     const pts=new T.Points(gg,new T.PointsMaterial({size:3.2,map:glowTex,color:new T.Color(1.3,1.45,1.5),transparent:true,opacity:.55,depthWrite:false}));pts.frustumCulled=false;scene.add(pts);
     JSPRAY.push({pts,ph,x:bx+nx*(Math.sin(Math.PI*.5)*4+2),z:bz+nz*6,y:bot,w,tx:-nz,tz:nx,nx,nz})}
    for(let k=0;k<4;k++){const sp=new T.Sprite(foamM);const e=(k/3-.5)*w;sp.position.set(bx-nz*e+nx*.6,top+.2,bz+nx*e+nz*.6);sp.scale.setScalar(2.2);scene.add(sp)}
    const rock=STD(0x5a6a5a,{roughness:.9,flatShading:true});for(let k=0;k<4;k++){const r=new T.Mesh(new T.DodecahedronGeometry(1.2+Math.random(),0),rock);r.position.set(bx+(Math.random()-.5)*w*1.2,top-.4,bz+(Math.random()-.5)*w*1.2);r.castShadow=true;scene.add(r)}});
  // --- temple ruins on the far plateau: stepped pyramid with a stairway, plus fallen columns
  {P2W(sm+18,-(RIM+20),o);const g=new T.Group(),y=hAt(o.x,o.z);g.position.set(o.x,y-.3,o.z);g.rotation.y=Math.atan2(-o.nx,-o.nz);scene.add(g);const m=part(g);TEMPLE.x=o.x;TEMPLE.z=o.z;TEMPLE.nx=o.nx;TEMPLE.nz=o.nz;
   // a Maya-style step pyramid: sloped tiers, a steep central stairway with balustrades, a shrine and roof comb on top, vines and moss
   const sq=(rt,rb,h)=>new T.CylinderGeometry(rt*Math.SQRT2,rb*Math.SQRT2,h,4,1).rotateY(Math.PI/4);
   const st1=STD(0x8a8670,{roughness:.95,flatShading:true}),st2=STD(0x77735e,{roughness:.95,flatShading:true}),st3=STD(0x9e9880,{roughness:.9,flatShading:true}),dark=STD(0x14120c,{roughness:1}),
     jade=STD(0x2fb88a,{roughness:.3,emissive:col(0x1a8a6a),emissiveIntensity:.6}),gld=STD(0xffc21a,{metalness:.5,roughness:.3,emissive:col(0x6a4a00),emissiveIntensity:.4});
   m(new T.BoxGeometry(17,.8,17),st2,0,.4,0);
   const T5=5,TH=2.3;let top=.8;for(let i=0;i<T5;i++){const wb=7.6-i*1.3,wt=wb-.5;m(sq(wt,wb,TH),i%2?st1:st2,0,top+TH/2,0);m(sq(wt+.12,wt+.12,.28),st3,0,top+TH-.1,0);
     // a recessed carved band on each tier face
     [0,1,2,3].forEach(f=>{const an=f*Math.PI/2;const q=m(new T.BoxGeometry(wt*1.5,.35,.12),dark,Math.sin(an)*(wt+.18),top+TH*.55,Math.cos(an)*(wt+.18));q.rotation.y=an;q.castShadow=false});top+=TH}
   // stairway on the -z face: solid steps climbing to the top platform, with sloped balustrades
   const z0=-8.7,z1=-(7.6-4*1.3-.5)-.05,NS=26;for(let i=0;i<NS;i++){const f=(i+1)/NS,h=.8+(top-.8)*f,z=z0+(z1-z0)*f;m(new T.BoxGeometry(3.4,.32,.5),i%2?st3:st1,0,h-.16,z).castShadow=false;
     m(new T.BoxGeometry(3.4,h-.32,.34),st2,0,(h-.32)/2,z+.05).castShadow=false}
   const sl=Math.atan2(top-.8,z1-z0),len=Math.hypot(top-.8,z1-z0);[-1,1].forEach(e=>{const b=m(new T.BoxGeometry(.75,.7,len+.6),st3,e*2.05,.8+(top-.8)/2+.25,(z0+z1)/2);b.rotation.x=-sl;
     // feathered-serpent heads at the foot of each balustrade
     const hd=new T.Group();hd.position.set(e*2.05,1.05,z0-.5);g.add(hd);const hm=part(hd);hm(new T.BoxGeometry(1.1,1.1,1.5),st3,0,0,0);hm(new T.BoxGeometry(1.15,.35,1.3),st1,0,-.55,-.2);hm(new T.BoxGeometry(1.0,.18,.2),dark,0,-.28,-.76);
     [-.3,.3].forEach(x=>hm(new T.SphereGeometry(.13,8,6),jade,x,.25,-.74));hm(new T.ConeGeometry(.22,.5,6),st1,e*.45,.7,.2,.3*e,0,-.4*e)});
   // shrine on top: doorway, cornice, roof comb, jade emblem
   const ty=top;m(new T.BoxGeometry(4.4,3.2,3.8),st3,0,ty+1.6,.2);m(new T.BoxGeometry(1.5,2.2,.3),dark,0,ty+1.1,-1.62);[-1,1].forEach(e=>m(new T.BoxGeometry(.5,2.4,.4),st1,e*1.05,ty+1.2,-1.72));
   m(new T.BoxGeometry(5,.45,4.4),st2,0,ty+3.4,.2);m(new T.BoxGeometry(4.2,.35,3.6),st1,0,ty+3.8,.2);
   const comb=m(new T.BoxGeometry(3.4,2.6,.5),st3,0,ty+5.2,.6);for(let i=0;i<3;i++)m(new T.BoxGeometry(.6,.9,.6),dark,-1+i,ty+5.1,.6).castShadow=false;
   m(new T.CylinderGeometry(.55,.55,.2,16),jade,0,ty+2.55,-1.75,Math.PI/2);m(new T.TorusGeometry(.62,.1,6,18),gld,0,ty+2.55,-1.8);
   // braziers on the platform corners
   [-1,1].forEach(e=>{m(new T.CylinderGeometry(.45,.3,.7,10),st1,e*1.6,ty+.35,-1.25);const fl=m(new T.ConeGeometry(.3,.8,8),new T.MeshBasicMaterial({color:new T.Color(3,1.6,.4)}),e*1.6,ty+1.05,-1.25);fl.castShadow=false;
     const gl=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:new T.Color(2,1.1,.3),transparent:true,depthWrite:false,blending:T.AdditiveBlending}));gl.scale.setScalar(2.4);gl.position.set(e*1.6,ty+1.1,-1.25);g.add(gl)});
   // moss, hanging vines and a few ferns at the base
   const vine=STD(0x2f6a22,{roughness:.8}),leafM=STD(0x3f8a2a,{roughness:.7,side:T.DoubleSide});
   [[-5.2,-1],[4.6,1],[-3.2,1],[6,-1],[2.4,-1]].forEach(([x,f],i)=>{const zf=(i%2?1:-1)*(7.2-(i%3)*1.3);const pts=[];const h0=.8+TH*(5-(i%3)-.3);for(let k=0;k<=6;k++){const t=k/6;pts.push(new T.Vector3(x+Math.sin(t*5+i)*.3,h0-t*(h0-.6),zf+(zf>0?1:-1)*(t*1.3)))}
     g.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),16,.07,5),vine));for(let k=1;k<6;k++){const p=pts[k];const l=new T.Mesh(new T.PlaneGeometry(.45,.25),leafM);l.position.copy(p);l.rotation.set(rnd()*3,rnd()*3,0);g.add(l)}});
   for(let i=0;i<14;i++){const an=rnd()*6.28,r=8+rnd()*1.2;const f=new T.Mesh(new T.ConeGeometry(.6+rnd()*.5,1+rnd()*.8,5),leafM);f.position.set(Math.cos(an)*r,.9,Math.sin(an)*r);if(Math.abs(Math.cos(an)*r)<2.6&&Math.sin(an)<0)continue;g.add(f)}
   // a few standing and toppled columns around the court
   [[-10.5,-6,0],[10.5,-6,0],[-11,5,1],[11.2,4,0]].forEach(([x,z,fall])=>{const c=m(new T.CylinderGeometry(.6,.7,fall?5:4.2,10),st1,x,fall?.65:2.1,z);if(fall)c.rotation.z=Math.PI/2;else m(new T.BoxGeometry(1.7,.45,1.7),st3,x,4.4,z)})}
  // the temple treasure: a golden chest at the foot of the stairs (open it once for Golden Kernels and a pile of money)
  {const cx_=TEMPLE.x+TEMPLE.nx*11.5,cz_=TEMPLE.z+TEMPLE.nz*11.5,y=hAt(cx_,cz_);const g=new T.Group();g.position.set(cx_,y,cz_);g.rotation.y=Math.atan2(TEMPLE.nx,TEMPLE.nz);scene.add(g);const m=part(g),gold=STD(0xffc21a,{metalness:.55,roughness:.28}),wd=STD(0x7a4a22,{roughness:.7});
   m(new T.BoxGeometry(1.6,.9,1),wd,0,.45,0);[-.6,0,.6].forEach(x=>m(new T.BoxGeometry(.14,.94,1.04),gold,x,.45,0));const lid=new T.Group();lid.position.set(0,.9,.5);g.add(lid);const lm=part(lid);lm(new T.CylinderGeometry(.5,.5,1.6,14,1,false,0,Math.PI),wd,0,0,-.5,0,0,Math.PI/2);lm(new T.BoxGeometry(.3,.3,.12),gold,0,.1,-1.02);
   const glow=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:new T.Color(2.4,1.8,.5),transparent:true,depthWrite:false,blending:T.AdditiveBlending}));glow.scale.setScalar(4);glow.position.y=1;g.add(glow);TEMPLE.chest=g;TEMPLE.lid=lid;TEMPLE.glow=glow}
  // --- the canyon bridge: a sturdy timber deck on two log stringers, railed posts and big log anchor towers at each end
  {const s=sm-29;P2W(s,BRIDGE_END,o);const ax2=o.x,az2=o.z,ay=hAt(o.x,o.z);P2W(s,-BRIDGE_END,o);const bx=o.x,bz=o.z,by=hAt(o.x,o.z);Object.assign(BRIDGE,{ax:ax2,az:az2,ay,bx,bz,by,s,sag:BSAG,w2:1.7,lift:BRIDGE_LIFT});BRIDGES.push(BRIDGE);
   const ang=Math.atan2(bx-ax2,bz-az2),px=Math.cos(ang),pz=-Math.sin(ang),ux=Math.sin(ang),uz=Math.cos(ang),L=Math.hypot(bx-ax2,bz-az2);
   BRIDGE.rT=9/L;const at=(t,e,h)=>new T.Vector3(ax2+(bx-ax2)*t+px*e,bridgeH(BRIDGE,t)+(h||0),az2+(bz-az2)*t+pz*e);
   const G=[],dum=new T.Object3D(),up=new T.Vector3(0,1,0);
   const seg=(p1,p2,w,h,c)=>{const len=p1.distanceTo(p2);const g=new T.BoxGeometry(w,h,len);dum.position.copy(p1).add(p2).multiplyScalar(.5);dum.up.copy(up);dum.lookAt(p2);dum.updateMatrix();g.applyMatrix4(dum.matrix);G.push(tint(g,c))};
   const box=(x,y,z,w,h,d,c,ry,rx)=>{const g=new T.BoxGeometry(w,h,d);dum.position.set(x,y,z);dum.rotation.set(rx||0,ry||0,0,'YXZ');dum.scale.set(1,1,1);dum.updateMatrix();g.applyMatrix4(dum.matrix);G.push(tint(g,c))};
   const cyl=(x,y,z,r,h,c)=>{G.push(tint(new T.CylinderGeometry(r*.9,r,h,10).translate(x,y+h/2,z),c))};
   const woods=[0x9a6a3e,0x8a5c32,0xa8784a,0x7e5430,0x946638];
   // deck planks, tilted to follow the slope
   const N=46;for(let i=0;i<=N;i++){const t=i/N,p=at(t,0,0),q=at(Math.min(1,t+.01),0,0),r0=at(Math.max(0,t-.01),0,0),pitch=-Math.atan2(q.y-r0.y,(Math.min(1,t+.01)-Math.max(0,t-.01))*L);
     box(p.x,p.y,p.z,3.1,.2,L/N*.86,woods[(i*7)%5],ang,pitch)}
   // two log stringers under the planks, and a lower pair of beams tied in with cross braces
   for(let i=0;i<N;i++){const t0=i/N,t1=(i+1)/N;[-1.25,1.25].forEach(e=>{seg(at(t0,e,-.22),at(t1,e,-.22),.34,.3,0x5e3f22)})}
   // posts, top rails, mid ropes and X braces
   const P=12;for(let i=0;i<=P;i++){const t=i/P;[-1.5,1.5].forEach(e=>{const b=at(t,e,-.35),tp=at(t,e,1.3);seg(b,tp,.22,.22,0x6a4626)})}
   for(let i=0;i<P;i++){const t0=i/P,t1=(i+1)/P;[-1.5,1.5].forEach(e=>{seg(at(t0,e,1.3),at(t1,e,1.3),.2,.16,0x8a5c32);seg(at(t0,e,.65),at(t1,e,.65),.07,.07,0xc8a878);seg(at(t0,e,1.2),at(t1,e,.05),.06,.06,0xc8a878);seg(at(t0,e,.05),at(t1,e,1.2),.06,.06,0xc8a878)});
     const m0=at((t0+t1)/2,-1.3,-.4),m1=at((t0+t1)/2,1.3,-.4);seg(m0,m1,.14,.14,0x5e3f22)}
   // anchor towers and landings at both ends
   [[0,-1],[1,1]].forEach(([t,sg])=>{const c=at(t,0,0),gy=t?by:ay;
     [-1.75,1.75].forEach(e=>{const x=c.x+px*e,z=c.z+pz*e;cyl(x,gy-1.2,z,.34,6.8,0x5e3f22);cyl(x,gy+5.4,z,.4,.25,0x3e2a16);
       const bk=new T.Vector3(x-ux*sg*3.2,gy,z-uz*sg*3.2);seg(new T.Vector3(x,gy+5,z),bk,.07,.07,0xc8a878);box(bk.x,gy+.2,bk.z,.3,.7,.3,0x5e3f22,ang)});
     seg(new T.Vector3(c.x-px*2.2,gy+4.9,c.z-pz*2.2),new T.Vector3(c.x+px*2.2,gy+4.9,c.z+pz*2.2),.36,.4,0x6e4a28);
     seg(new T.Vector3(c.x-px*1.75,gy+2.4,c.z-pz*1.75),new T.Vector3(c.x+px*1.75,gy+4.6,c.z+pz*1.75),.16,.16,0x6a4626);seg(new T.Vector3(c.x+px*1.75,gy+2.4,c.z+pz*1.75),new T.Vector3(c.x-px*1.75,gy+4.6,c.z-pz*1.75),.16,.16,0x6a4626);
     // landing: a plank platform on stone footings so the deck meets the ground cleanly
     for(let k=0;k<6;k++){const off=-sg*(.4+k*.62);box(c.x+ux*off,gy+.1,c.z+uz*off,3.6,.2,.56,woods[(k*3)%5],ang)}
     [-1.6,1.6].forEach(e=>box(c.x+px*e-ux*sg*2,gy-.5,c.z+pz*e-uz*sg*2,.9,1.2,4.2,0x8a8a78,ang))});
   const mesh=new T.Mesh(merge(G),STD(0xffffff,{vertexColors:true,roughness:.85}));mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh)}
  // --- butterflies fluttering around you
  {const cs=[0x2a9ad8,0xff8a2a,0xffd23a,0xe2362a,0xc86aff,0x3fd0c8];for(let i=0;i<18;i++){const b=new T.Group(),c=STD(cs[i%6],{roughness:.5,side:T.DoubleSide,emissive:col(cs[i%6]),emissiveIntensity:.25});
     const w=[-1,1].map(s=>{const p=new T.Group();const q=new T.Mesh(new T.CircleGeometry(.16,10),c);q.position.x=s*.16;q.rotation.x=-Math.PI/2;p.add(q);const q2=new T.Mesh(new T.CircleGeometry(.11,8),c);q2.position.set(s*.12,0,.15);q2.rotation.x=-Math.PI/2;p.add(q2);b.add(p);return p});
     b.add(new T.Mesh(new T.CylinderGeometry(.015,.015,.22,5),STD(0x1a1a14)).rotateX(Math.PI/2));b.userData={t:Math.random()*30,w};b.visible=false;scene.add(b);BFLY.push(b);JUNGLE_OBJS.push(b)}}
  // --- soft sunbeams slanting through the far trees
  {const c=document.createElement('canvas');c.width=16;c.height=128;const x=c.getContext('2d'),gr=x.createLinearGradient(0,0,0,128);gr.addColorStop(0,'rgba(255,250,210,0)');gr.addColorStop(.25,'rgba(255,250,210,.9)');gr.addColorStop(1,'rgba(255,250,210,0)');x.fillStyle=gr;x.fillRect(0,0,16,128);
   const tex=new T.CanvasTexture(c),mat=new T.MeshBasicMaterial({map:tex,transparent:true,opacity:.16,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,fog:false});
   for(let i=0;i<7;i++){P2W(s0+15+i*16,-(RIM+8+(i%3)*9),o);const pl=new T.Mesh(new T.PlaneGeometry(3.5+(i%2)*2,34),mat);pl.position.set(o.x,hAt(o.x,o.z)+15,o.z);pl.rotation.set(0,i*.9,.35);scene.add(pl);JUNGLE_OBJS.push(pl)}}
  // --- big tropical leaves (monstera-style) along the paths and around the stand
  {const lg=new T.SphereGeometry(.6,10,6);lg.scale(1,.06,1.6);lg.translate(0,0,1);const N=140,lm2=new T.InstancedMesh(lg,STD(0x2f8a3a,{roughness:.6}),N);let k=0;
   for(let t=0;t<2000&&k<N;t+=1){const s=s0+3+rnd()*(s1-s0-6),d=RIM+3+rnd()*40;P2W(s,d,o);if(!okSpot(o.x,o.z,1))continue;const y=hAt(o.x,o.z);for(let j=0;j<5&&k<N;j++){dd.position.set(o.x,y+.15,o.z);dd.rotation.set(-.5-rnd()*.5,j*1.26+rnd()*.4,0,'YXZ');dd.scale.setScalar(.9+rnd()*.7);dd.updateMatrix();lm2.setMatrixAt(k++,dd.matrix)}}
   lm2.count=k;lm2.castShadow=true;scene.add(lm2)}
  // --- tiki torches beside the stand
  {const sp=STANDS[a].pos;const bam=STD(0xc8a050,{roughness:.6});[[-3.2,-2.4],[3.2,-2.4],[-3.2,2.6]].forEach(([dx,dz])=>{const x=sp.x+dx,z=sp.z+dz,y=hAt(x,z);const t=new T.Mesh(new T.CylinderGeometry(.09,.12,2.6,8),bam);t.position.set(x,y+1.3,z);t.castShadow=true;scene.add(t);
     const cup=new T.Mesh(new T.CylinderGeometry(.22,.14,.35,10),STD(0x6a4a2a,{roughness:.8}));cup.position.set(x,y+2.7,z);scene.add(cup);const f=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:new T.Color(3,1.6,.4),transparent:true,depthWrite:false,blending:T.AdditiveBlending}));f.position.set(x,y+3.15,z);f.scale.set(.9,1.2,1);scene.add(f);JTORCH.push(f);
     const fl=new T.Mesh(new T.ConeGeometry(.16,.55,8),new T.MeshBasicMaterial({color:new T.Color(3,1.5,.3)}));fl.position.set(x,y+3.1,z);scene.add(fl);JTORCH.push(fl)})}
  // --- humid mist motes drifting around the player
  {const n=420,p=new Float32Array(n*3);for(let i=0;i<n;i++){p[i*3]=(Math.random()-.5)*60;p[i*3+1]=Math.random()*14;p[i*3+2]=(Math.random()-.5)*60}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));
   JMIST=new T.Points(g,new T.PointsMaterial({size:.5,map:glowTex,color:new T.Color(1.4,1.8,1.2),transparent:true,opacity:0,depthWrite:false}));JMIST.frustumCulled=false;JMIST.visible=false;scene.add(JMIST);JUNGLE_OBJS.push(JMIST)}
}
