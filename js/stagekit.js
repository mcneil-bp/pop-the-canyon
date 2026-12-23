// ================= STAGE KIT: shared building blocks for the spiral stages (Sunken Reef onward) =================
const RIDEHOOK=[],BSTYLE={},QSTAGE=[];
const sgMat=(c,k,extra)=>new T.MeshStandardMaterial(Object.assign({color:c,roughness:.3,emissive:col(c),emissiveIntensity:k===undefined?.6:k,flatShading:true},extra||{}));
// spots for a stage: helpers' homes on the mesa (keep), and the far-side activities (sq: {bridge, spots:[[ds,dd,r]]})
function stageKit(a,keep,sq){const s0=SB[a],s1=Math.min(SB[a+1],CEND),o={},dum=new T.Object3D(),STAND=STANDS[a].pos;
  const okMesa=(x,z,r)=>!inField(a,x,z)&&Math.hypot(x-STAND.x,z-STAND.z)>8+r&&areaAt(x,z)===a&&Math.hypot(x-FX(a,2.5,0),z-FZ(a,2.5,0))>5+r;
  const farKeep=(s,dd,r)=>{if(Math.abs(s-sq.bridge)<7+r&&dd<14+r)return false;for(const k of sq.spots)if(Math.hypot(s-(sq.bridge+k[0]),dd-k[1])<k[2]+r+2)return false;return true};
  const spot=(r,d0,d1,side,tries)=>{for(let t=0;t<(tries||60);t++){const s=s0+8+rnd()*(s1-s0-12),dd=d0+rnd()*(d1-d0),sd=side||(rnd()<.5?1:-1);P2W(s,sd*(RIM+dd),o);
      if(sd>0?(s<s0+14&&dd<52)||!okMesa(o.x,o.z,r)||keep.some(k=>Math.hypot(s-k[0],dd+RIM-k[1])<k[2]+r):!farKeep(s,dd,r))continue;return{x:o.x,z:o.z,y:hAt(o.x,o.z),s,dd,sd,nx:o.nx,nz:o.nz}}return null};
  const many=(n,r,d0,d1,side)=>{const L=[];for(let i=0;i<n;i++){const p=spot(r,d0,d1,side);if(p)L.push(p)}return L};
  // instanced scenery; with cols on a glowing material each colour gets its own material so the glow matches
  const inst=(geo,mat,list,f,cols)=>{const M=list.map((p,i)=>{f(p,i);dum.updateMatrix();return dum.matrix.clone()});
    const groups=cols&&mat.emissiveIntensity>0?cols.map((c,ci)=>({c,idx:M.map((_,i)=>i).filter(i=>i%cols.length===ci)})):[{c:null,idx:M.map((_,i)=>i)}];
    groups.forEach(gp=>{if(!gp.idx.length)return;let m2=mat;if(gp.c!==null){m2=mat.clone();m2.color=col(gp.c);if(m2.emissive)m2.emissive=col(gp.c)}const im=new T.InstancedMesh(geo,m2,gp.idx.length);
      gp.idx.forEach((i,j)=>{im.setMatrixAt(j,M[i]);if(cols&&gp.c===null)im.setColorAt(j,col(cols[i%cols.length]))});im.castShadow=true;im.receiveShadow=true;scene.add(im)})};
  const river=(c,e,k)=>{const pos=[],idx=[],n=Math.ceil((s1+2-s0)/2);for(let i=0;i<=n;i++){const s=s0-2+i*2;[-6.9,6.9].forEach(d=>{P2W(s,d,o);pos.push(o.x,-.18,o.z)})}for(let i=0;i<n;i++){const q=i*2;idx.push(q,q+2,q+1,q+1,q+2,q+3)}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();const m=new T.Mesh(g,STD(c,{roughness:.08,metalness:.2,emissive:col(e),emissiveIntensity:k||.6}));scene.add(m);return m};
  // particles drifting around the player (bubbles, sparks, leaves...)
  const drift=(n,size,cols,ht,opac)=>{const p=new Float32Array(n*3),c=new Float32Array(n*3);for(let i=0;i<n;i++){p[i*3]=(Math.random()-.5)*60;p[i*3+1]=Math.random()*ht;p[i*3+2]=(Math.random()-.5)*60;const q=col(cols[i%cols.length]);c[i*3]=q.r*1.8;c[i*3+1]=q.g*1.8;c[i*3+2]=q.b*1.8}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('color',new T.BufferAttribute(c,3));const pts=new T.Points(g,new T.PointsMaterial({size,map:glowTex,vertexColors:true,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending}));
    pts.frustumCulled=false;pts.visible=false;pts.userData={ht,opac:opac||.9};scene.add(pts);return pts};
  return{a,s0,s1,sm:S_MID[a],o,dum,spot,many,inst,river,drift}}
function driftTick(pts,dt,px,py,pz,vy,wob){if(!pts||!pts.visible)return;pts.position.set(px,py-2,pz);const p=pts.geometry.attributes.position,t=timeU.value,H=pts.userData.ht;
  for(let i=0;i<p.count;i++){p.setY(i,((p.getY(i)+vy*dt+H)%H));if(wob)p.setX(i,p.getX(i)+Math.sin(t*1.3+i)*dt*wob)}p.needsUpdate=true}
function driftMood(pts,w){if(pts){pts.visible=w>.03;pts.material.opacity=w*pts.userData.opac}}
// ---------- shared helper behaviours ----------
// rim walker: strolls along the rim and tosses popcorn in (spacing ds between helpers)
function rimWalk(o,u,k,a,st,h,id,dt,t,here,ds,bob,rate){const s=SB[a]+10+(k*ds)%Math.max(20,Math.min(SB[a+1],CEND)-SB[a]-20);P2W(s,RIM+1.9,RO);const step=Math.abs(Math.sin(t*2.4+k*1.1));
  o.position.set(RO.x,hAt(RO.x,RO.z)+step*(bob||.15),RO.z);o.rotation.y=Math.atan2(RO.nx,RO.nz);if(u.body)u.body.rotation.z=Math.sin(t*2.4+k*1.1)*.08;
  u.t=(u.t||0)+dt*Math.min(5,(rate||1)*(1+st.own[A_i(a,id)]/Math.max(1,h[id].length)*.3));
  if(u.t>1&&here){u.t=0;tmp.set(RO.x-RO.nx*.8,o.position.y+2,RO.z-RO.nz*.8);spawnPop(tmp,lobTo(tmp,s+(Math.random()-.5)*4,RIM*(.1+Math.random()*.6),a,4.5+Math.random()*2),.85);if(Math.hypot(o.position.x-P.pos.x,o.position.z-P.pos.z)<16)popSnd(.3)}}
// flyer: loops over the canyon, dropping popcorn; u.flap(t) animates wings/tentacles
function flyAbout(o,u,k,a,dt,t,here,alt,spd,flap){u.ph=(u.ph||k*1.7)+dt*(spd||.3);const sm=S_MID[a],half=(Math.min(SB[a+1],CEND)-SB[a])*.4;const s=sm+Math.sin(u.ph*.55+k)*half,d=Math.cos(u.ph*.9+k*2)*13;P2W(s,d,RO);
  o.position.set(RO.x,LEVEL[a]+(alt||14)+k*1.8+Math.sin(u.ph*3)*1.4,RO.z);P2W(s+Math.cos(u.ph*.55+k)*.5,d-Math.sin(u.ph*.9+k*2)*.6,LG1);o.rotation.y=Math.atan2(-(LG1.x-RO.x),-(LG1.z-RO.z));if(flap)flap(t+k);
  if(here&&Math.random()<dt*7)spawnPop(tmp.set(o.position.x,o.position.y-.4,o.position.z),new T.Vector3((Math.random()-.5)*1.5,-2,(Math.random()-.5)*1.5),1.1)}
// big hero helper: a slow lap high above the whole stage, raining popcorn
function bigLap(o,u,k,a,dt,t,here,alt,yawOff){u.ph=(u.ph||k*2.1)+dt*.06;const s0=SB[a]+15,s1=Math.min(SB[a+1],CEND)-15,f=(Math.sin(u.ph)+1)/2,s=s0+(s1-s0)*f,d=Math.sin(u.ph*2.3+k)*8;P2W(s,d,RO);
  o.position.set(RO.x,LEVEL[a]+(alt||26)+k*4+Math.sin(t*.7+k)*.8,RO.z);const dir=Math.cos(u.ph)>=0?1:-1;P2W(s+dir,d,LG1);o.rotation.y=Math.atan2(LG1.x-RO.x,LG1.z-RO.z)+(yawOff||0);
  if(here&&Math.random()<dt*14)spawnPop(tmp.set(o.position.x+(Math.random()-.5)*3,o.position.y-1.5,o.position.z+(Math.random()-.5)*3),new T.Vector3((Math.random()-.5)*3,-3,(Math.random()-.5)*3),1.2)}
// pay out a helper bonus with a floating label
function bonusPay(a,whole,pos,txt){yetiPay(a,whole);const sp=screenOf(YV.copy(pos).add(AV2.set(0,2.5,0)));if(sp)floatAt(sp.x,sp.y,`${txt} +${fmt(whole)} popcorn`)}
function popBurst(a,pos,s,n,spd){for(let j=0;j<n;j++)spawnPop(pos,lobTo(pos,s+(Math.random()-.5)*8,RIM*(Math.random()-.3),a,(spd||5)+Math.random()*4),1.2)}
// a stage's far side spot (like qfp, usable before quests.js loads)
const farSpot=(bs,ds,dd)=>{const o={};P2W(bs+ds,-(RIM+dd),o);o.y=hAt(o.x,o.z);o.ry=Math.atan2(o.nx,o.nz);return o};
