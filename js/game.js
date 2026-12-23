// ================= GAME: state, saving, controls, economy, UI, loop =================
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

// ---------- state ----------
const LS='canyon-save-v3',OLDLS='canyon-save-v1';
const freshArea=()=>({money:0,kern:0,fill:0,L:{pop:0,kpc:0,rad:0,bag:0,boots:0,price:0},own:[0,0,0,0,0],hu:[0,0,0,0,0],miles:0,done:false,found:[],entered:false,pj:0,chest:false,q:0});
const fresh=()=>({v:3,gk:0,perks:{},unlocked:0,areas:AREAS.map(freshArea),time:0,pos:null,vet:0,ended:false,t:Date.now()});
let S=fresh();
const ST=(()=>{const d={chest:0,bridgeTip:0,bunch:0,bunchTip:0,wheel:0,wheelTip:0,fed:0,trexTip:0,aur:0,aurTip:0,kicks:0,yetiTip:0,popped:0,harv:0,earned:0,time:0,hypeBest:0,maxHype:0,gold:0,torn:0,jumps:0,ride:0,coop:0,bought:0};try{const o=JSON.parse(localStorage.getItem('canyon-stats-v1')||'{}');for(const k in o)if(k!=='ach'&&typeof o[k]==='number'&&isFinite(o[k]))d[k]=o[k];d.ach=Array.isArray(o.ach)?o.ach.filter(x=>typeof x==='string'):[]}catch(e){d.ach=[]}return d})();
const CO={role:null,C:{p:AREAS.map(()=>0),m:AREAS.map(()=>0)},req(){},guestLive(){return false},areas(a){return[a]},tick(){},pub(){}};
function norm(x){const s=fresh();if(!x||typeof x!=='object'||x.v!==3)return s;
  s.gk=Math.max(0,+x.gk||0);s.unlocked=Math.max(0,Math.min(AREAS.length-1,Math.floor(+x.unlocked||0)));s.time=Math.max(0,+x.time||0);s.vet=+x.vet||0;s.ended=!!x.ended;s.t=+x.t||Date.now();
  if(x.perks&&typeof x.perks==='object')PERKS.forEach(p=>{s.perks[p.id]=Math.max(0,Math.min(p.max,Math.floor(+x.perks[p.id]||0)))});
  if(x.pos&&isFinite(+x.pos.x)&&isFinite(+x.pos.z))s.pos={x:+x.pos.x,z:+x.pos.z,yaw:+x.pos.yaw||0};
  if(Array.isArray(x.areas))s.areas=s.areas.map((d,a)=>{const o=x.areas[a];if(!o||typeof o!=='object')return d;for(const k of['money','kern','fill','miles'])d[k]=Math.max(0,+o[k]||0);d.done=!!o.done;d.entered=!!o.entered;d.chest=!!o.chest;d.q=Math.max(0,Math.min(3,Math.floor(+o.q||0)));
    for(const k of UPKEYS)d.L[k]=Math.max(0,Math.min(BASE[k].val.length-1,Math.floor(+(o.L&&o.L[k])||0)));
    d.own=d.own.map((_,i)=>Math.max(0,Math.floor(+(o.own&&o.own[i])||0)));d.hu=d.hu.map((_,i)=>Math.max(0,Math.min(3,Math.floor(+(o.hu&&o.hu[i])||0))));
    d.pj=Math.max(0,Math.min(AREAS[a].projects.length,Math.floor(+o.pj||0)));d.found=Array.isArray(o.found)?o.found.filter(n=>Number.isInteger(n)&&n>=0&&n<AREAS[a].finds.items.length):[];return d});
  // a save that 'finished' before newer areas existed: open the next area and keep playing
  const done=s.areas.map(d=>d.done);for(let a=0;a+1<AREAS.length;a++)if(done[a])s.unlocked=Math.max(s.unlocked,a+1);if(s.ended&&!done[AREAS.length-1])s.ended=false;
  return s}
const perk=id=>S.perks[id]||0;
let curA=0;const curArea=()=>curA,A_=()=>S.areas[curA];
const BUFF={butter:0,tornado:0};const PM=()=>BUFF.butter>0?2:1;const RM=()=>BUFF.tornado>0?3:1;
const val=(k,a=curA)=>{const v=BASE[k].val[S.areas[a].L[k]];return(k==='pop'||k==='kpc'||k==='bag')?v*AREAS[a].vm:v};
const popRate=()=>val('pop')*(1+.2*perk('hot'))*RM();
const kpc=()=>val('kpc')*(1+.2*perk('arms'));
const bagCap=()=>Math.floor(val('bag')*(1+.3*perk('pockets')));
const speed=()=>val('boots')*(1+.08*perk('sneak'));
// Canyon Projects: big one-time upgrades, bought in order
const pjMul=(a,k)=>{let m=1;const P=AREAS[a].projects;for(let i=0;i<S.areas[a].pj;i++)if(P[i][3][k])m*=P[i][3][k];return m};
const hypeMax=a=>{let h=2;const P=AREAS[a].projects;for(let i=0;i<S.areas[a].pj;i++)if(P[i][3].hype)h=P[i][3].hype;return h};
// Hype: popping, harvesting or digging fills it; it makes every helper work faster
const HY={v:0,last:-99,team:0};
const hypeLvl=()=>Math.max(HY.v,HY.team);
const hypeMul=a=>1+(hypeMax(a)-1)*hypeLvl();
const busy=()=>{HY.last=performance.now()/1000};
function hypeTick(dt){const idle=performance.now()/1000-HY.last;if(idle<.5)HY.v=Math.min(1,HY.v+dt/6);else if(idle>1.5)HY.v=Math.max(0,HY.v-dt/4);if(HY.v>=1){HY.streak=(HY.streak||0)+dt;if(HY.streak>ST.hypeBest)ST.hypeBest=HY.streak;if(!HY.wasMax)ST.maxHype++;HY.wasMax=1}else{HY.streak=0;HY.wasMax=0}}
const price=(a=curA)=>val('price',a)*PM()*pjMul(a,'price');
const evoStage=n=>BASE.evoAt.filter(x=>n>=x).length;
const evoX=sg=>{const v=Math.pow(BASE.evoMul,sg);return v<10?+v.toFixed(2)+'':v.toFixed(1)};
const helperRate=(a,i)=>BASE.help[i].r*AREAS[a].vm*Math.pow(2,S.areas[a].hu[i])*Math.pow(BASE.evoMul,evoStage(S.areas[a].own[i]))*(1+.15*perk('union'))*pjMul(a,'help');
const autoRate=(a=curA)=>S.areas[a].own.reduce((s,n,i)=>s+n*helperRate(a,i),0)*hypeMul(a);
const upCost=(k,a=curA)=>BASE[k].cost[S.areas[a].L[k]+1]*AREAS[a].cm*(k==='pop'&&AREAS[a].toolK?AREAS[a].toolK:1);
const helpCost=(i,a=curA)=>BASE.help[i].c*AREAS[a].cm*Math.pow(1.3,S.areas[a].own[i]);
const hupCost=(i,a=curA)=>BASE.help[i].c*AREAS[a].cm*BASE.hupCost[S.areas[a].hu[i]];
const perkCost=p=>p.base*(perk(p.id)+1);
const headStart=a=>perk('head')?500*AREAS[a].cm*Math.pow(3,perk('head')-1):0;

// ---------- saving ----------
let db=null,uid=null,dbOK=false,loaded=false,dirty=false,saving=false,playing=false;
function saveFlash(){const el=$('saved');el.classList.remove('on');void el.offsetWidth;el.classList.add('on')}
async function save(){if(!loaded||CO.role==='guest')return;S.t=Date.now();S.pos={x:P.pos.x,z:P.pos.z,yaw:P.yaw};const data=JSON.parse(JSON.stringify(S));dirty=false;
  try{localStorage.setItem(LS,JSON.stringify(data))}catch(e){}
  if(dbOK&&!saving){saving=true;try{await db.doc('data/users/'+uid+'/canyon3').set(data)}catch(e){dirty=true}saving=false}
  if(playing)saveFlash()}
setInterval(()=>{if(dirty)save()},5000);
addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'){save();if(playing&&!ended&&!shopOpen)showPause('Paused while you were in another tab.')}});
addEventListener('beforeunload',()=>{if(CO.role==='guest'||window.__noSave)return;try{S.pos={x:P.pos.x,z:P.pos.z,yaw:P.yaw};localStorage.setItem(LS,JSON.stringify(S))}catch(e){}});

// ---------- audio ----------
let ac=null,master=null,lastPop=0,NB=null;
function audio(){if(ac)return;try{ac=new(window.AudioContext||window.webkitAudioContext)();master=ac.createGain();master.gain.value=settings.vol;master.connect(ac.destination);ambient()}catch(e){ac=null}}
function noiseBuf(len){const b=ac.createBuffer(1,ac.sampleRate*len,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return b}
function nz(type,f,q,vol,dur,off=0){if(!ac)return;NB=NB||noiseBuf(1);const now=ac.currentTime+off,n=ac.createBufferSource(),fl=ac.createBiquadFilter(),g=ac.createGain();n.buffer=NB;fl.type=type;fl.frequency.value=f;fl.Q.value=q;g.gain.setValueAtTime(vol,now);g.gain.exponentialRampToValueAtTime(.001,now+dur);n.connect(fl).connect(g).connect(master);n.start(now,Math.random()*.5,dur+.05)}
function tone(type,f0,f1,vol,dur,off=0){if(!ac)return;const now=ac.currentTime+off,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f0,now);o.frequency.exponentialRampToValueAtTime(f1,now+dur);g.gain.setValueAtTime(.0001,now);g.gain.exponentialRampToValueAtTime(vol,now+.008);g.gain.exponentialRampToValueAtTime(.001,now+dur);o.connect(g).connect(master);o.start(now);o.stop(now+dur+.05)}
function popSnd(v=1){if(!ac||ac.state!=='running')return;const now=ac.currentTime;if(now-lastPop<.035)return;lastPop=now;const f=500+Math.random()*700;tone('triangle',f,90,.2*v,.08);tone('sine',f*2.1,f*.6,.06*v,.04);nz('bandpass',1800+Math.random()*1500,1.2,.32*v,.04)}
const crunch=()=>{nz('lowpass',1400,.7,.5,.16);nz('bandpass',3200,2,.15,.06,.03)};
const ding=hi=>{[0,.08].forEach((d,i)=>tone('sine',(hi?880:660)*(i?1.5:1),(hi?880:660)*(i?1.5:1),.22,.35,d))};
const fanfare=()=>{if(window.MUS)MUS.duck();return[523,659,784,1047].forEach((f,i)=>tone('triangle',f,f,.22,.6,i*.12))};
const boom=()=>{nz('lowpass',220,.7,.9,1.2);tone('sine',90,30,.5,1)};
const step=()=>nz('lowpass',600+Math.random()*300,.8,.07,.07);
const scrape=()=>nz('bandpass',900+Math.random()*600,3,.12,.12);
function ambient(){const b=noiseBuf(4),n=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();n.buffer=b;n.loop=true;f.type='lowpass';f.frequency.value=380;g.gain.value=.06;n.connect(f).connect(g).connect(master);n.start()}

// ---------- UI helpers ----------
function toast(m){const d=document.createElement('div');d.className='toast';d.textContent=m;$('toasts').appendChild(d);setTimeout(()=>d.remove(),3400);while($('toasts').children.length>3)$('toasts').firstChild.remove()}
function banner(t,s,gold){const old=$('banner');if(old)old.remove();const d=document.createElement('div');d.id='banner';const h=document.createElement('h2');h.textContent=t;const p=document.createElement('p');p.textContent=s;d.append(h,p);if(gold){const g=document.createElement('span');g.className='gkgain';g.textContent='+'+gold+' Golden Kernels';d.append(g)}$('hud').appendChild(d);setTimeout(()=>d.remove(),3600)}
function floatAt(x,y,text,cls){const f=document.createElement('div');f.className='fl'+(cls?' '+cls:'');f.textContent=text;f.style.left=x+'px';f.style.top=y+'px';$('fx').appendChild(f);setTimeout(()=>f.remove(),1000)}
function addGK(n,why){S.gk+=n;dirty=true}

// ---------- player & controls ----------
const P={pos:new T.Vector3(APX[0]+2.5,0,AZ[0]),vel:new T.Vector3(),yaw:Math.PI/2,pitch:-.18,onGround:true,tp:false,walk:0,lastStep:0};P.pos.y=hAt(P.pos.x,P.pos.z);
const keys={};let locked=false,freeLook=false,mouseDown=false,shopOpen=false,ended=false,lastInput=performance.now();
const hovering=()=>{const r=rideType();return r==='hover'||r==='rocket'};
function legal(x,z){const p=W2P(x,z),s=p.s,d=p.d;if(s<0)return false;if(MOONI>=0&&z>=MZL&&s>=SPEND-4)return false;const a=areaAtS(s);if(a>=AREAS.length||a>S.unlocked)return false;
  // Jungle Falls: the rope bridge, and the temple side of the canyon it leads to
  // every area: its bridge, and the far side of the canyon it leads to
  if(bridgeY(x,z)!==null)return true;{const Z=QZONE[a];if(Z&&d<=-(RIM-.1)&&d>=-(RIM+30)&&s>Z[0]&&s<Z[1]&&!(typeof questBlock==='function'&&questBlock(x,z)))return true}
  if(d<(hovering()?-RIM-14:RIM-.1)||d>BR+4)return false;if(s>SB[S.unlocked+1]-5)return false;
  for(const s of STANDS)if(Math.hypot(x-s.pos.x,z-s.pos.z)<2.6)return false;
  // the fences between areas: only the gate by the rim lets you through
  if(PW.eW>RIM&&PW.eE>RIM&&Math.abs(PW.eW-PW.eE)<3.2)return false;// the fence between the two halves of the mesa (down the middle, and round the spiral)
  for(let i=1;i<=Math.min(S.unlocked,AREAS.length-1);i++)if(d>RIM+GATE_W-.3&&Math.abs(s-SB[i])<3){P2W(SB[i],d,LG1);P2W(SB[i]+1,d,LG2);const k=Math.hypot(LG2.x-LG1.x,LG2.z-LG1.z)||1;if(Math.abs(s-SB[i])*k<1.6)return false}return true}
const LG1={},LG2={};
const nearStand=()=>{const s=STANDS[curA].pos;return Math.hypot(P.pos.x-s.x,P.pos.z-s.z)<5.2};
addEventListener('keydown',e=>{lastInput=performance.now();if(!playing)return;const k=e.key.toLowerCase();keys[k]=true;if(e.code==='Space')keys[' ']=true;
  if(k==='e'){e.preventDefault();if(shopOpen)closeShop();else if(nearStand())openShop();else if(typeof questUse==='function')questUse()}
  if(k==='v'&&!shopOpen)P.tp=!P.tp;
  if(k==='f'){fpsOn=!fpsOn;fpsEl.hidden=!fpsOn}
  if(k==='q'&&playing&&!shopOpen&&!ended&&$('pause').hidden){togglePop();return}
  if(k==='m'){settings.vol=settings.vol>0?0:.7;if(master)master.gain.value=settings.vol;$('vol').value=settings.vol;saveSettings()}
  if(e.key==='Escape'){if(shopOpen)closeShop();else if(freeLook&&$('pause').hidden)showPause()}
  if([' ','arrowup','arrowdown'].includes(k)||e.code==='Space')e.preventDefault()});
addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false;if(e.code==='Space')keys[' ']=false});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;mouseDown=false;if(playing&&!ended&&!shopOpen)showPause('Paused while you were away from the game.')});
let cursorTold=false;const CUR={x:innerWidth/2,y:innerHeight/2,in:true};
function goCursor(){freeLook=true;document.body.classList.add('cursormode');if(!cursorTold&&playing){cursorTold=true;toast('Mouse capture is blocked in this view, so you aim with the cursor. Push it to the screen edge to turn, or hold right-click and drag.')}}
function lockPointer(){const c=renderer.domElement;try{const r=c.requestPointerLock&&c.requestPointerLock();if(r&&r.catch)r.catch(goCursor)}catch(e){goCursor()}setTimeout(()=>{if(document.pointerLockElement!==c&&playing)goCursor()},500)}
document.addEventListener('pointerlockchange',()=>{locked=document.pointerLockElement===renderer.domElement;if(locked){freeLook=false;document.body.classList.remove('cursormode')}else if(playing&&!shopOpen&&!ended&&!freeLook)showPause()});
document.addEventListener('pointerlockerror',goCursor);
document.addEventListener('mouseleave',()=>{CUR.in=false});document.addEventListener('mouseenter',()=>{CUR.in=true});
addEventListener('mousemove',e=>{lastInput=performance.now();CUR.x=e.clientX;CUR.y=e.clientY;CUR.in=true;if(!playing||shopOpen||ended||(!locked&&!freeLook))return;if(!$('pause').hidden)return;if(freeLook&&!locked&&!(e.buttons&2))return;
  const s=.0022*settings.sens;P.yaw-=e.movementX*s;P.pitch-=(settings.inv?-1:1)*e.movementY*s;P.pitch=Math.max(-1.45,Math.min(1.45,P.pitch))});
// popping can be held, or switched on and off with a click (settings, or the Q key)
let popLatch=false;
function togglePop(){if(mouseDown&&popLatch){mouseDown=false;popLatch=false}else{mouseDown=true;popLatch=true;clickAct()}}
renderer.domElement.addEventListener('mousedown',e=>{lastInput=performance.now();if(!playing||shopOpen||ended)return;if(!locked&&!freeLook){lockPointer();return}if(e.button===0){if(settings.tog&&(popLatch||(target&&target.type==='canyon'))){togglePop();return}mouseDown=true;popLatch=false;clickAct()}});
addEventListener('mouseup',e=>{if(e.button===0&&!popLatch)mouseDown=false});
renderer.domElement.addEventListener('contextmenu',e=>e.preventDefault());

// ---------- targeting & actions ----------
const eye=new T.Vector3(),dir=new T.Vector3(),tmp=new T.Vector3(),tmp2=new T.Vector3(),UPV=new T.Vector3(0,1,0);
let target=null,popAcc=0,popVis=0,digT=0,digF=null,earnAcc=0;
const lookDir=out=>out.set(-Math.sin(P.yaw)*Math.cos(P.pitch),Math.sin(P.pitch),-Math.cos(P.yaw)*Math.cos(P.pitch));
const aimRay=new T.Raycaster(),aimNdc=new T.Vector2();
function findTarget(){eye.copy(P.pos);eye.y+=1.75;lookDir(dir);if(freeLook&&!locked){camera.updateMatrixWorld();aimNdc.set(CUR.x/innerWidth*2-1,-(CUR.y/innerHeight)*2+1);aimRay.setFromCamera(aimNdc,camera);dir.copy(aimRay.ray.direction)}
  const a=curA;
  for(const f of FINDS){if(f.a!==a||!f.g.visible)continue;const dx=f.x-eye.x,dz=f.z-eye.z;if(dx*dx+dz*dz>16)continue;tmp.set(dx,f.y-eye.y,dz);const L=tmp.length();if(tmp.dot(dir)/L>.92)return{type:'find',f}}
  let best=-1,bc=.965;const reach=3.6;
  for(let i=0;i<CORN.length;i++){const c=CORN[i];if(c.a!==a||c.ready<1)continue;const dx=c.cx-eye.x,dz=c.cz-eye.z;if(dx*dx+dz*dz>reach*reach)continue;tmp.set(dx,c.cy-eye.y,dz);const L=tmp.length();if(L>reach)continue;const k=tmp.dot(dir)/L+(i===EV.gold?.025:0);if(k>bc){bc=k;best=i}}
  if(best>=0)return{type:'corn',i:best};
  const range=BASE.pop.range[A_().L.pop];
  const cast=d0=>{for(let s=1.5;s<=range;s+=.5){tmp.copy(eye).addScaledVector(d0,s);if(areaAt(tmp.x,tmp.z)!==a)break;const d=cDist(tmp.x,tmp.z);if(tmp.y<hAt(tmp.x,tmp.z)-.2&&d>=RIM-.5)break;if(d<RIM-1.2&&tmp.y>LEVEL[a]+.5)return{type:'canyon',p:tmp.clone().addScaledVector(d0,1.2)}}return null};
  let hit=dir.y<=.25?cast(dir):null;
  // looking up a bit (not straight up): aim at the canyon in the direction you're facing
  if(!hit&&dir.y<.8){const fl=aimTmp.set(dir.x,0,dir.z);if(fl.lengthSq()>1e-4){fl.normalize();for(const dy of [0,-.12,-.3]){const d2=aimTmp2.set(fl.x,dy,fl.z).normalize();hit=cast(d2);if(hit)break}}}
  return hit}
const aimTmp=new T.Vector3(),aimTmp2=new T.Vector3();
function screenOf(p){const v=tmp2.copy(p).project(camera);if(v.z>1)return null;return{x:(v.x+1)/2*innerWidth,y:(1-v.y)/2*innerHeight}}
function clickAct(){if(!target)return;if(target.type==='corn')harvest(target.i);if(target.type==='find'&&!AREAS[curA].finds.hold)collect(target.f)}
function harvest(i){busy();if(i===EV.gold){const c=CORN[i];c.ready=0;c.grow=0;c.regrow=14;setCob(c);if(CO.role==='guest'){CO.req({k:'gold'});ST.gold++;CO.goldTaken=i;const st=A_();st.kern=Math.max(st.kern,bagCap());EV.gold=-1;goldCob.visible=false;banner('GOLDEN COB!','A full bag of kernels, and a pile of money for the team',1);fanfare();for(let j=0;j<20;j++)spawnPop(tmp.set(c.cx,c.cy,c.cz),new T.Vector3((Math.random()-.5)*5,3+Math.random()*4,(Math.random()-.5)*5),.6);return}goldHarvest();return}
  const st=A_(),cap=bagCap();if(st.kern>=cap){toast('Your bag is full! Go pop it over the canyon.');return}
  const R=BASE.rad.val[st.L.rad],c0=CORN[i];const list=[i];if(R>0)CORN.forEach((c,j)=>{if(j!==i&&j!==EV.gold&&c.a===c0.a&&c.ready>=1&&Math.hypot(c.x-c0.x,c.z-c0.z)<=R)list.push(j)});
  let got=0;const per=kpc(),regrow=(12+Math.random()*4)*(1-.12*perk('thumb'));
  for(const j of list){if(st.kern+got>=cap)break;const c=CORN[j];c.ready=0;c.grow=0;c.regrow=regrow;setCob(c);got+=per;
    if(list.length<40||Math.random()<.2)spawnPop(tmp.set(c.cx,c.cy,c.cz),new T.Vector3((Math.random()-.5)*2,2+Math.random()*2,(Math.random()-.5)*2),.25)}
  got=Math.min(got,cap-st.kern);st.kern+=got;ST.harv+=got;dirty=true;crunch();
  const s=screenOf(tmp.set(c0.cx,c0.cy+.4,c0.cz));if(s)floatAt(s.x,s.y,'+'+fmt(got)+' kernels','k');
  if(st.kern>=cap)toast('Bag full! Head to the canyon edge and hold click to pop.')}
function collect(f,who){const A=AREAS[f.a],st=S.areas[f.a];if(st.found.includes(f.i))return;
  if(CO.role==='guest'){CO.req({k:'find',a:f.a,i:f.i});f.g.visible=false;fanfare();banner(`${A.finds.kind} found: ${f.name}`,`${st.found.length+1} of ${A.finds.items.length} found in the ${A.name}`,A.finds.gk);for(let i=0;i<14;i++)spawnPop(tmp.set(f.x,f.y,f.z),new T.Vector3((Math.random()-.5)*4,3+Math.random()*3,(Math.random()-.5)*4),.5);return}
  st.found.push(f.i);f.g.visible=false;addGK(A.finds.gk);fanfare();
  banner(who?`${who} found: ${f.name}`:`${A.finds.kind} found: ${f.name}`,`${st.found.length} of ${A.finds.items.length} found in the ${A.name}`,A.finds.gk);
  for(let i=0;i<14;i++)spawnPop(tmp.set(f.x,f.y,f.z),new T.Vector3((Math.random()-.5)*4,3+Math.random()*3,(Math.random()-.5)*4),.5);save()}
function digTick(dt){const f=target&&target.type==='find'?target.f:null;if(f&&mouseDown)busy();const hold=AREAS[curA].finds.hold;
  if(f&&hold&&mouseDown){if(digF!==f){digF=f;digT=0}digT+=dt;if(Math.random()<dt*8)scrape();if(Math.random()<dt*10)spawnPop(tmp.set(f.x,f.y,f.z),new T.Vector3((Math.random()-.5)*2,2,(Math.random()-.5)*2),.2);if(digT>=hold){digT=0;digF=null;collect(f)}}
  else{digT=0;digF=null}}
function popTick(dt){const st=A_();
  const active=mouseDown&&target&&target.type==='canyon'&&st.kern>0&&!shopOpen&&!ended;beam.visible=active;if(!active)return;busy();
  const n=Math.min(st.kern,popRate()*dt+popAcc);const whole=Math.floor(n);popAcc=n-whole;if(whole<=0)return;
  st.kern-=whole;st.fill+=whole;const earn=whole*price();st.money+=earn;ST.popped+=whole;ST.earned+=earn;dirty=true;if(CO.role==='guest'){CO.C.p[curA]+=whole;CO.C.m[curA]+=earn}
  popVis+=Math.min(whole/AREAS[curA].vm*.6,70*dt);
  while(popVis>=1){popVis--;const p=target.p;spawnPop(tmp.set(p.x+(Math.random()-.5)*1.2,p.y+(Math.random()-.5)*1.2,p.z+(Math.random()-.5)*1.2),new T.Vector3((Math.random()-.5)*4+dir.x*3,1+Math.random()*4,(Math.random()-.5)*4+dir.z*3),1,true);popSnd(.8)}
  if(Math.random()<.15)flash(target.p,1);earnAcc+=earn}
setInterval(()=>{if(earnAcc>0&&target&&target.type==='canyon'){const s=screenOf(target.p);if(s)floatAt(s.x+(Math.random()*60-30),s.y-20,'+'+money$(earnAcc))}earnAcc=0},450);

// ---------- shop ----------
let shopTab='tools';
function openShop(){shopOpen=true;mouseDown=false;if(document.exitPointerLock)document.exitPointerLock();$('shop').hidden=false;$('shopTitle').textContent=curA?'DINO POPS':'POP SHOP';drawShop()}
function closeShop(){shopOpen=false;$('shop').hidden=true;if(playing&&!freeLook)lockPointer()}
$('shopClose').addEventListener('click',closeShop);
document.querySelectorAll('[data-tab]').forEach(b=>b.addEventListener('click',()=>{shopTab=b.dataset.tab;drawShop()}));
function upItem(k){const a=curA,st=A_(),A=AREAS[a],l=st.L[k],n=BASE[k].val.length;const names=k==='pop'?A.tools:BASE[k].names;
  const desc=lv=>{const v=BASE[k].val[lv];if(k==='pop')return`Pops ${fmt(v*A.vm)} kernels a second`;if(k==='kpc')return`${fmt(v*A.vm)} kernels from every cob`;if(k==='rad')return v>20?'Grabs the whole field at once':v?`Grabs every cob within ${v} m`:'One cob per click';if(k==='bag')return`Carry ${fmt(v*A.vm)} kernels`;if(k==='boots')return`Run speed ${v}`;return`$${v} per piece popped`};
  const tiers=`<span class="tiers">${Array.from({length:n},(_,i)=>`<i class="${i<=l?'on':''}"></i>`).join('')}</span>`;
  if(l>=n-1)return`<div class="it max"><b>${esc(names[l])}</b><small>${desc(l)}</small>${tiers}<span class="pr">Maxed out</span></div>`;
  const c=upCost(k);return`<button class="it" data-up="${k}" data-c="${c}"><b>${esc(names[l+1])}</b><small>${desc(l+1)} · now: ${esc(names[l])}</small>${tiers}<span class="pr">${money$(c)}</span></button>`}
function drawShop(){document.querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-selected',b.dataset.tab===shopTab));const a=curA,st=A_(),A=AREAS[a];let h='';
  if(shopTab==='tools')h=`<div class="items">${upItem('pop')}</div><p class="muted">Each tool pops faster and reaches farther over the canyon.</p>`;
  if(shopTab==='harvest')h=`<div class="items">${['kpc','rad','bag','boots'].map(upItem).join('')}</div>`;
  if(shopTab==='flavors')h=`<div class="items">${upItem('price')}</div><p class="muted">Fancier flavors pay more for every piece you or your helpers pop.</p>`;
  if(shopTab==='helpers'){h='<div class="items">';A.helpers.forEach(([n,d],i)=>{const c=helpCost(i);const sg=evoStage(st.own[i]),nx=BASE.evoAt[sg];h+=`<button class="it" data-help="${i}" data-c="${c}"><b>${sg?BASE.evoNames[sg-1]+' ':''}${esc(n)}<span class="own">${st.own[i]}</span></b><small>${esc(d)} · ${fmt(helperRate(a,i))} popcorn a second each</small><small class="evo">${sg?`${BASE.evoNames[sg-1]} ×${evoX(sg)}`:'Base ×1'}${nx?` · next: <em>${BASE.evoNames[sg]} ×${evoX(sg+1)}</em> at ${nx} owned (${nx-st.own[i]} to go)`:' · fully evolved!'}</small><span class="pr">${money$(c)}</span></button>`;
      const u=st.hu[i];if(u<3){const need=BASE.hupAt[u];if(st.own[i]>=need){const hc=hupCost(i);h+=`<button class="it up" data-hup="${i}" data-c="${hc}"><b>${esc(n)}: ${BASE.hupNames[u]}</b><small>Doubles what every ${esc(n.toLowerCase())} makes</small><span class="pr">${money$(hc)}</span></button>`}
        else h+=`<div class="it max"><b>${esc(n)}: ${BASE.hupNames[u]}</b><small>Unlocks when you own ${need}</small></div>`}});h+='</div><p class="muted">Helpers only work while you are playing.</p>'}
  if(shopTab==='projects'){const P=A.projects;h='<div class="items">';P.forEach(([n,d,c],i)=>{const cc=c*1;if(i<st.pj)h+=`<div class="it max"><b>${esc(n)}</b><small>${esc(d)}</small><span class="pr">Built ✓</span></div>`;
      else if(i===st.pj)h+=`<button class="it up" data-proj="${i}" data-c="${cc}"><b>${esc(n)}</b><small>${esc(d)}</small><span class="pr">${money$(cc)}</span></button>`;
      else h+=`<div class="it max"><b>${esc(n)}</b><small>${esc(d)}</small><span class="pr">After ${esc(P[i-1][0])}</span></div>`});
    h+=`</div><p class="muted">Big one-time upgrades for the ${esc(A.name)}. Hype right now: ×${hypeMul(a).toFixed(1)} helper speed (max ×${hypeMax(a)}).</p>`}
  if(shopTab==='perks'){h=`<p class="gkline">You have <b>${fmt(S.gk)}</b> Golden Kernels. Perks last forever, in every area.</p><div class="items">`;PERKS.forEach(p=>{const l=perk(p.id),max=l>=p.max,c=perkCost(p);
      h+=max?`<div class="it max"><b>${esc(p.n)} · level ${l}</b><small>${esc(p.d)}</small><span class="pr">Maxed out</span></div>`:`<button class="it gk" data-perk="${p.id}" data-g="${c}"><b>${esc(p.n)} · level ${l}</b><small>${esc(p.d)}</small><span class="pr">${c} Golden Kernels</span></button>`});
    h+='</div><p class="muted">Earn Golden Kernels from milestones, finds, golden cobs and finishing areas.</p>'}
  if(shopTab==='collection'){h='';AREAS.forEach((A2,a2)=>{if(a2>S.unlocked)return;const f=S.areas[a2].found;h+=`<div class="cat">${esc(A2.name)}: ${A2.finds.kind}s ${f.length}/${A2.finds.items.length}</div><div class="coll">${A2.finds.items.map((n,i)=>`<span class="${f.includes(i)?'got':''}">${f.includes(i)?esc(n):'???'}</span>`).join('')}</div>`})}
  $('shopBody').innerHTML=h;paintShop()}
function paintShop(){$('shopMoney').textContent=money$(A_().money);$('shopGK').textContent=fmt(S.gk);document.querySelectorAll('#shopBody [data-c]').forEach(b=>b.classList.toggle('poor',+b.dataset.c>A_().money));document.querySelectorAll('#shopBody [data-g]').forEach(b=>b.classList.toggle('poor',+b.dataset.g>S.gk))}
function doBuy(r){const a=r.a;
  if(r.k==='perk'){const p=PERKS.find(x=>x.id===r.id);if(!p||perk(p.id)>=p.max)return null;const c=perkCost(p);if(c>S.gk)return null;S.gk-=c;S.perks[p.id]=perk(p.id)+1;return `${p.n} is now level ${perk(p.id)}!`}
  const st=S.areas[a];if(!st||a>S.unlocked)return null;
  if(r.k==='proj'){const P=AREAS[a].projects,i=r.i;if(i!==st.pj||i>=P.length)return null;const c=P[i][2];if(c>st.money)return null;st.money-=c;st.pj++;return `${P[i][0]} built! ${P[i][1]}.`}
  if(r.k==='up'){const k=r.key;if(!['pop','kpc','rad','bag','boots','price'].includes(k)||st.L[k]>=BASE[k].val.length-1)return null;const c=upCost(k,a);if(c>st.money)return null;st.money-=c;st.L[k]++;if(k==='pop'){toolKey='';equip()}return 'Upgraded!'}
  const i=r.i;if(!(Number.isInteger(i)&&i>=0&&i<AREAS[a].helpers.length))return null;
  if(r.k==='help'){const c=helpCost(i,a);if(c>st.money)return null;const was=evoStage(st.own[i]);st.money-=c;st.own[i]++;syncHelpers();if(evoStage(st.own[i])>was)evoParty(a,i);return ''}
  if(r.k==='hup'){const u=st.hu[i];if(u>=3||st.own[i]<BASE.hupAt[u])return null;const c=hupCost(i,a);if(c>st.money)return null;st.money-=c;st.hu[i]++;return `${AREAS[a].helpers[i][0]}s now make twice as much!`}
  return null}
$('shopBody').addEventListener('click',e=>{const b=e.target.closest('[data-c],[data-g]');if(!b)return;let r;
  if(b.dataset.perk)r={k:'perk',id:b.dataset.perk};else if(b.dataset.up)r={k:'up',key:b.dataset.up};else if(b.dataset.help)r={k:'help',i:+b.dataset.help};else if(b.dataset.hup)r={k:'hup',i:+b.dataset.hup};else if(b.dataset.proj)r={k:'proj',i:+b.dataset.proj};else return;r.a=curA;
  const poor=b.dataset.g?+b.dataset.g>S.gk:+b.dataset.c>A_().money;if(poor){toast(b.dataset.perk?'Not enough Golden Kernels yet':'Not enough money yet');return}
  ST.bought++;
  if(CO.role==='guest'){CO.req(r);ding(true);b.classList.add('poor');return}
  const m=doBuy(r);if(m===null){toast('Not enough money yet');return}if(m)toast(m);ding(true);dirty=true;save();drawShop()});

// ---------- pause & settings ----------
function showPause(why){if(!playing)return;popLatch=false;if(CO.role==='host')why=(why?why+' ':'')+'While a friend is still playing, your helpers keep working.';mouseDown=false;$('pauseWhy').textContent=why||'';$('pause').hidden=false;save()}
function syncSettingsUI(){$('sens').value=settings.sens;$('vol').value=settings.vol;$('mus').value=settings.mus;$('popHold').setAttribute('aria-pressed',!settings.tog);$('popTog').setAttribute('aria-pressed',!!settings.tog);$('invOff').setAttribute('aria-pressed',!settings.inv);$('invOn').setAttribute('aria-pressed',settings.inv);$('qHigh').setAttribute('aria-pressed',settings.q==='high');$('qLow').setAttribute('aria-pressed',settings.q!=='high')}
$('sens').addEventListener('input',e=>{settings.sens=+e.target.value;saveSettings()});
$('mus').addEventListener('input',e=>{if(window.MUS)MUS.setVol(+e.target.value);else settings.mus=+e.target.value;saveSettings()});
$('vol').addEventListener('input',e=>{settings.vol=+e.target.value;if(master)master.gain.value=settings.vol;saveSettings()});
$('popHold').addEventListener('click',()=>{settings.tog=false;popLatch=false;syncSettingsUI();saveSettings()});
$('popTog').addEventListener('click',()=>{settings.tog=true;syncSettingsUI();saveSettings()});
$('invOff').addEventListener('click',()=>{settings.inv=false;syncSettingsUI();saveSettings()});
$('invOn').addEventListener('click',()=>{settings.inv=true;syncSettingsUI();saveSettings()});
const applyQ=()=>{const hi=settings.q==='high';rest1.count=hi?RN1:900;rest2.count=hi?RN2:800;sunL.shadow.mapSize.set(hi?1024:512,hi?1024:512);if(sunL.shadow.map){sunL.shadow.map.dispose();sunL.shadow.map=null}};
$('qHigh').addEventListener('click',()=>{settings.q='high';settings.autoDone=true;syncSettingsUI();saveSettings();setupRender();buildGrass();applyQ()});
$('qLow').addEventListener('click',()=>{settings.q='low';settings.autoDone=true;syncSettingsUI();saveSettings();setupRender();buildGrass();applyQ()});
$('resume').addEventListener('click',()=>{$('pause').hidden=true;lastInput=performance.now();audio();if(ac&&ac.state==='suspended')ac.resume();lockPointer()});
let resetArm=0;$('reset').addEventListener('click',()=>{if(!resetArm){resetArm=1;$('reset').textContent='Tap again to erase everything';setTimeout(()=>{resetArm=0;$('reset').textContent='Start over'},4000);return}newGame()});

// ---------- events ----------
const EV={next:80,gold:-1,goldT:0,torn:null,tornT:0};
function startEvent(){const pick=['gold','tornado','butter'][Math.floor(Math.random()*3)];
  if(pick==='gold'){const ready=CORN.map((c,i)=>i).filter(i=>CORN[i].a===curA&&CORN[i].ready>=1);if(!ready.length)return startButter();const i=ready[Math.floor(Math.random()*ready.length)];EV.gold=i;EV.goldT=40;const c=CORN[i];goldCob.position.set(c.cx,c.cy,c.cz);goldCob.rotation.y=c.ry;goldCob.visible=true;c.grow=.001;setCob(c);banner('A golden cob!','It is glowing somewhere in the cornfield. Harvest it.');ding(true)}
  else if(pick==='tornado'){let x,z,tries=0;do{const an=Math.random()*6.28,d=9+Math.random()*8;x=P.pos.x+Math.cos(an)*d;z=P.pos.z+Math.sin(an)*d;tries++}while((!legal(x,z)||areaAt(x,z)!==curA)&&tries<40);if(!legal(x,z))return startButter();
    torn.position.set(x,hAt(x,z),z);torn.visible=true;EV.torn={vx:(Math.random()-.5)*2,vz:(Math.random()-.5)*2};EV.tornT=25;banner('Popcorn tornado!','Run into it to pop three times faster.');ding(true)}
  else startButter()}
function startButter(){BUFF.butter=20;rain.visible=true;banner('Butter rain!','Everything pays double for 20 seconds.');fanfare()}
function events(dt,t){
  for(const k in BUFF)if(BUFF[k]>0)BUFF[k]=Math.max(0,BUFF[k]-dt);
  if(BUFF.butter<=0)rain.visible=false;
  if(rain.visible){for(let i=0;i<RAINN;i++){let y=rainP[i*3+1]-dt*9;if(y<0)y=20;rainP[i*3+1]=y}rain.position.set(P.pos.x,P.pos.y,P.pos.z);rainG.attributes.position.needsUpdate=true}
  if(CO.role==='guest'){if(EV.gold>=0)goldCob.userData.sp.scale.setScalar(1.6+Math.sin(t*6)*.4);if(torn.visible){tornSpin(t);if(Math.hypot(torn.position.x-P.pos.x,torn.position.z-P.pos.z)<2.4){CO.tornTaken=1;CO.req({k:'torn'});torn.visible=false;BUFF.tornado=15;ST.torn++;banner('Tornado power!','You pop three times faster for 15 seconds.');fanfare()}}}
  else{
  if(EV.gold>=0){EV.goldT-=dt;goldCob.userData.sp.scale.setScalar(1.6+Math.sin(t*6)*.4);if(EV.goldT<=0||CORN[EV.gold].a!==curA)endGold()}
  if(torn.visible){EV.tornT-=dt;const u=EV.torn;let nx=torn.position.x+u.vx*dt,nz=torn.position.z+u.vz*dt;if(!legal(nx,nz)){u.vx*=-1;u.vz*=-1}else{torn.position.set(nx,hAt(nx,nz),nz)}
    tornSpin(t);
    if(Math.hypot(torn.position.x-P.pos.x,torn.position.z-P.pos.z)<2.4){torn.visible=false;BUFF.tornado=15;ST.torn++;banner('Tornado power!','You pop three times faster for 15 seconds.');fanfare()}else if(EV.tornT<=0)torn.visible=false}
  if(EV.gold<0&&!torn.visible&&BUFF.butter<=0){EV.next-=dt;if(EV.next<=0&&A_().fill>=50){EV.next=(90+Math.random()*60)*(1-.1*perk('lucky'));startEvent()}}}
  const b=$('buff');const txt=BUFF.tornado>0?`Tornado power: 3x popping · ${Math.ceil(BUFF.tornado)}s`:BUFF.butter>0?`Butter rain: double money · ${Math.ceil(BUFF.butter)}s`:'';if(b.dataset.t!==txt){b.dataset.t=txt;$('bufftxt').textContent=txt;b.hidden=!txt}}
function tornSpin(t){const im=torn.userData.im;for(let i=0;i<70;i++){const h=(i/70)*7,an=t*(4+i%5)+i*1.7,r=.5+h*.3;dmy.position.set(Math.cos(an)*r,h+Math.sin(t*3+i)*.2,Math.sin(an)*r);dmy.rotation.set(an,an*.7,0);dmy.scale.setScalar(.9);dmy.updateMatrix();im.setMatrixAt(i,dmy.matrix)}im.instanceMatrix.needsUpdate=true}
function endGold(){if(EV.gold<0)return;const c=CORN[EV.gold];c.grow=1;setCob(c);EV.gold=-1;goldCob.visible=false}
function evoParty(a,i){const sg=evoStage(S.areas[a].own[i]),A=AREAS[a],n=A.helpers[i][0],id=A.helperModel[i];
  banner(`${BASE.evoNames[sg-1].toUpperCase()} ${n.toUpperCase()}S!`,`Your ${n.toLowerCase()}s evolved and make 1.5× as much.${BASE.evoAt[sg]?` Next evolution at ${BASE.evoAt[sg]}.`:' Fully evolved!'}`);fanfare();
  (HV[a][id]||[]).forEach(o=>{flash(o.position,1.6);for(let j=0;j<10;j++)spawnPop(tmp.copy(o.position).add(new T.Vector3(0,2,0)),new T.Vector3((Math.random()-.5)*7,4+Math.random()*5,(Math.random()-.5)*7),.9)})}
function goldFor(who){if(EV.gold<0)return;const a=CORN[EV.gold].a,st=S.areas[a];const inc=(autoRate(a)+popRate())*val('price',a);const v=Math.max(2000*AREAS[a].cm,inc*20)*PM();st.money+=v;endGold();addGK(1);banner(`${who} got the GOLDEN COB!`,`+${money$(v)} for the team`,1);fanfare()}
function goldHarvest(){ST.gold++;const st=A_();const inc=(autoRate()+popRate())*val('price');const v=Math.max(2000*AREAS[curA].cm,inc*20)*PM();st.money+=v;st.kern=Math.max(st.kern,bagCap());EV.gold=-1;goldCob.visible=false;addGK(1);
  banner('GOLDEN COB!',`+${money$(v)} and a full bag of kernels`,1);fanfare();for(let i=0;i<20;i++)spawnPop(goldCob.position,new T.Vector3((Math.random()-.5)*5,3+Math.random()*4,(Math.random()-.5)*5),.6)}

// ---------- areas, milestones, endings ----------
function onArea(a){curA=a;toolKey='';equip();relayout(a);endGold();torn.visible=false;const st=A_();
  if(!st.entered){st.entered=true;const hs=CO.role==='guest'?0:headStart(a)+(AREAS[a].welcome||0);if(hs){st.money+=hs}if(CO.role==='guest')CO.req({k:'enter',a});if(a>0){banner(`Welcome to the ${AREAS[a].name}`,hs?`Welcome kit: ${money$(hs)} to spend. Fresh tools, new corn, new helpers.`:'Fresh tools, new corn, new helpers. Your perks came with you.');fanfare()}dirty=true}
  if(shopOpen)drawShop()}
function checkMiles(a=curA){const st=S.areas[a],A=AREAS[a],p=pv(a);
  while(st.miles<A.miles.length&&p>=A.miles[st.miles].p){const m=A.miles[st.miles];st.miles++;banner(m.t,m.s,2);addGK(2);fanfare();dirty=true;if(m.fx==='balloon')balloonLift()}
  if(!st.done&&st.fill>=A.goal){st.done=true;addGK(A.gk);dirty=true;
    if(a+1<AREAS.length&&AREAS[a+1].moon){S.unlocked=Math.max(S.unlocked,a+1);boom();banner(`${A.name}: FULL!`,'Wait... who are those people in suits?',A.gk);if(typeof fbiScene==='function')setTimeout(fbiScene,2600)}
    else if(a+1<AREAS.length){S.unlocked=Math.max(S.unlocked,a+1);banner(`${A.name}: FULL!`,AREAS[a+1].enterMsg,A.gk);boom();openGate(a+1)}
    else startEnding();save()}}
function balloonLift(){if(balloon.visible&&balloon.userData.lift<0){balloon.userData.lift=0;balloon.userData.tether.visible=false}}
let endT=-1;
function startEnding(){ended=true;endT=0;S.ended=true;mouseDown=false;$('pause').hidden=true;$('shop').hidden=true;shopOpen=false;if(document.exitPointerLock)document.exitPointerLock();giant.visible=true;fanfare();
  $('endStats').textContent=`Total time: ${Math.floor(S.time/3600)}h ${Math.floor(S.time/60)%60}m · Golden Kernels earned: ${fmt(S.gk)} · Finds: ${S.areas.reduce((s,d)=>s+d.found.length,0)}`}
$('keepGoing').addEventListener('click',()=>{$('ending').hidden=true;ended=false;endT=-1;giant.visible=false;lockPointer()});
$('newGame').addEventListener('click',()=>newGame());
function setGoal(){const st=A_(),A=AREAS[curA];let g;
  if(curA===0&&st.fill<1&&st.kern<1)g='Walk to the cornfield behind you and click a cob';
  else if(curA===0&&st.fill<1)g='Go to the canyon edge, aim over it and hold click to pop';
  else if(curA===0&&st.L.pop===0&&st.money<150&&st.own[0]===0)g='Keep popping, then visit the POP SHOP (press E there)';
  else if(st.done&&S.unlocked>curA&&AREAS[curA+1]&&AREAS[curA+1].moon)g='This canyon is full. Take the rocket pad by the stand to the Moon';
  else if(st.done&&S.unlocked>curA)g=`This canyon is full. Follow the rim to ${AREAS[curA+1].name.startsWith('The ')?'':'the '}${AREAS[curA+1].name}`;
  else if(st.done)g='Full! Pop for fun, or start over from the Esc menu';
  else g=`Fill the ${A.name}: ${fmt(A.goal-st.fill)} to go`;
  $('goal').textContent=g;$('finds').textContent=`${A.finds.kind}s found: ${st.found.length} of ${A.finds.items.length}`}
function newGame(){const vet=S.vet;S=fresh();S.vet=vet;loaded=true;
  CORN.forEach(c=>{c.ready=1;c.grow=1;setCob(c)});clearHelpers();FINDS.forEach(f=>f.g.visible=true);
  ended=false;endT=-1;giant.visible=false;$('ending').hidden=true;$('pause').hidden=true;resetArm=0;$('reset').textContent='Start over';
  resetBalloon();resetSlide();
  for(const k in BUFF)BUFF[k]=0;torn.visible=false;endGold();EV.next=80;
  P.pos.set(APX[0]+2.5,hAt(APX[0]+2.5,AZ[0]),AZ[0]);P.yaw=Math.PI/2;P.pitch=-.18;applyWorld();onArea(0);dirty=true;save();if(playing)lockPointer()}
// the ending's frame of reference: the middle of the area's canyon, pointing toward the mesa (n) and along the canyon (t)
const MOOD={k:0};const EF={};function endFrame(){P2W(S_MID[curA],0,EF);EF.tx=-EF.nz;EF.tz=EF.nx;return EF}
function resetBalloon(){balloon.visible=true;balloon.userData.lift=-1;balloon.userData.tether.visible=true;balloon.position.set(cx(30)-3,10.5,30)}
function applyWorld(){GATES.forEach((G,i)=>{if(!G)return;if(S.unlocked<i){if(!G.on||G.t>=0)resetGate(G)}else hideGate(G)});if(balloon.userData.lift>=0)resetBalloon();AREAS.forEach((A,a)=>{LEVEL[a]=S.areas[a].done?Math.max(levelOf(pv(a)),30.2):levelOf(pv(a))});
  FINDS.forEach(f=>{f.g.visible=!S.areas[f.a].found.includes(f.i)});
  balloon.visible=!AREAS[0].miles.slice(0,S.areas[0].miles).some(m=>m.fx==='balloon');
  syncHelpers();toolKey='';equip();relayout(curA)}

// ---------- start screen ----------
function startScreen(){const has=S.areas[0].fill>0||S.areas[0].kern>0||S.unlocked>0;const A=AREAS[curA];
  if(has){$('play').textContent='Continue';$('contLine').hidden=false;$('contLine').textContent=`${A.name} · Canyon ${fmtPct(pv(curA))}% full · ${fmt(S.gk)} Golden Kernels · played ${Math.floor(S.time/3600)}h ${Math.floor(S.time/60)%60}m`;$('newFromStart').hidden=false}
  else{$('play').textContent='Click to play';$('contLine').hidden=true;$('newFromStart').hidden=true}}
$('play').addEventListener('click',()=>{playing=true;$('start').hidden=true;lastInput=performance.now();audio();if(ac&&ac.state==='suspended')ac.resume();lockPointer();
  if(S.vetNew){S.vetNew=0;setTimeout(()=>banner('Welcome to the big update!',`Thanks for playing the first version. You start with ${S.vet} Golden Kernels: spend them on perks at the shop.`),800)}});
let newArm=0;$('newFromStart').addEventListener('click',()=>{if(!newArm){newArm=1;$('newFromStart').textContent='Tap again to erase your save';setTimeout(()=>{newArm=0;$('newFromStart').textContent='New game'},4000);return}newGame();startScreen()});
syncSettingsUI();

// ---------- loop ----------
const clock=new T.Clock();let t=0,uiT=0,frameN=0;
let pfT=0,pfN=0,pfWatch=0,fpsOn=false,fpsAcc=0,fpsN=0;const fpsEl=document.createElement('div');fpsEl.className='fps';fpsEl.hidden=true;document.body.appendChild(fpsEl);
function perf(dt){fpsAcc+=dt;fpsN++;if(fpsAcc>=.5){if(fpsOn)fpsEl.textContent=Math.round(fpsN/fpsAcc)+' fps';fpsAcc=0;fpsN=0}
  if(!playing||settings.q!=='high'||settings.autoDone||!document.hasFocus())return;pfWatch+=dt;if(pfWatch<2)return;pfT+=dt;pfN++;
  if(pfT>=4){const fps=pfN/pfT;pfT=0;pfN=0;if(fps<45){settings.q='low';settings.autoDone=true;saveSettings();syncSettingsUI();setupRender();buildGrass();applyQ();toast('Switched to Fast graphics for smoother play. Change it in the Esc menu.')}else settings.autoDone=true}}
const fwd=new T.Vector3(),right=new T.Vector3();
function frame(){
  requestAnimationFrame(frame);const dt=Math.min(.1,clock.getDelta());t+=dt;timeU.value=t;frameN++;if(frameN%2===0)renderer.shadowMap.needsUpdate=true;perf(dt);
  const paused=playing&&!$('pause').hidden;const live=playing&&!paused&&!ended;
  if(live&&performance.now()-lastInput>150000&&!shopOpen)showPause('Paused because you seemed to be away. Everything waits for you.');
  if(live&&!S.ended)S.time+=dt;if(live){ST.time+=dt;if(rideType()&&Math.hypot(P.vel.x,P.vel.z)>1)ST.ride+=dt}
  // movement
  const canMove=live&&!shopOpen;
  fwd.set(-Math.sin(P.yaw),0,-Math.cos(P.yaw));right.set(Math.cos(P.yaw),0,-Math.sin(P.yaw));
  let mx=0,mz=0;if(canMove){if(keys.w||keys.arrowup)mz+=1;if(keys.s||keys.arrowdown)mz-=1;if(keys.d||keys.arrowright)mx+=1;if(keys.a||keys.arrowleft)mx-=1}
  const spd=speed()*(keys.shift?1.6:1);const wish=tmp.set(0,0,0).addScaledVector(fwd,mz).addScaledVector(right,mx);if(wish.lengthSq()>0)wish.normalize().multiplyScalar(spd);
  P.vel.x+=(wish.x-P.vel.x)*Math.min(1,dt*12);P.vel.z+=(wish.z-P.vel.z)*Math.min(1,dt*12);
  const nx=P.pos.x+P.vel.x*dt,nz=P.pos.z+P.vel.z*dt;if(legal(nx,P.pos.z))P.pos.x=nx;else P.vel.x=0;if(legal(P.pos.x,nz))P.pos.z=nz;else P.vel.z=0;
  // lost the ability to hover while over the canyon (new area, new ride): drift back to the rim
  if(!legal(P.pos.x,P.pos.z)&&W2P(P.pos.x,P.pos.z).s>=0&&areaAtS(PW.s)<=S.unlocked&&PW.d<RIM){P2W(PW.s,RIM+.6,RO);P.pos.x=RO.x;P.pos.z=RO.z;P.pos.y=hAt(P.pos.x,P.pos.z);P.vel.set(0,0,0);toast('Back to the rim: this ride can\u2019t hover here.')}
  let gy=hAt(P.pos.x,P.pos.z);{const by=bridgeY(P.pos.x,P.pos.z);if(by!==null){gy=by;   // rides (hovering ones too) go over the deck, not under it
    if(!ST.bridgeTip){ST.bridgeTip=1;toast('Crossing the rope bridge! There is something golden by the temple...')}}}
  templeTick(dt);if(typeof questTick==='function')questTick(dt,t);
  if(hovering()){const d=cDist(P.pos.x,P.pos.z);if(d<RIM)gy=Math.max(gy,LEVEL[Math.min(AREAS.length-1,areaAt(P.pos.x,P.pos.z))]+3.3);const ty=gy+.9+Math.sin(t*2.2)*.08;P.pos.y+=(ty-P.pos.y)*Math.min(1,dt*6);P.vel.y=0;P.onGround=true}
  else{if(canMove&&keys[' ']&&P.onGround){P.vel.y=6.5;P.onGround=false;ST.jumps++}
  P.vel.y-=18*dt;P.pos.y+=P.vel.y*dt;if(P.pos.y<=gy){P.pos.y=gy;P.vel.y=0;P.onGround=true}}
  const moving=Math.hypot(P.vel.x,P.vel.z);P.walk+=moving*dt*1.6;if(P.onGround&&moving>1&&P.walk-P.lastStep>1.6&&!rideType()){P.lastStep=P.walk;step()}
  const pa=Math.min(AREAS.length-1,areaAt(P.pos.x,P.pos.z));if(pa!==curA)onArea(pa);
  // camera
  const bob=P.onGround?Math.sin(P.walk*2)*.04*Math.min(1,moving/4):0;
  if(ended){const k=Math.min(1,Math.max(0,endT)/8),E=endFrame();camera.position.set(E.x+E.nx*(57-k*6)+E.tx*(26-k*4),46+k*6,E.z+E.nz*(57-k*6)+E.tz*(26-k*4));camera.lookAt(E.x-E.nx*38-E.tx*16,22+k*6,E.z-E.nz*38-E.tz*16);character.visible=true;fpRig.visible=false}
  equipRide();const riding=!!rideMesh,seat=riding?rideMesh.userData.seat:0;if(ended)fpRide.visible=false;
  if(ended){}else if(P.tp){lookDir(dir);camera.position.copy(P.pos).add(tmp.set(0,2.3+seat,0)).addScaledVector(dir,riding?-6:-4.6);camera.position.y=Math.max(camera.position.y,hAt(camera.position.x,camera.position.z)+.4,cDist(camera.position.x,camera.position.z)<RIM?LEVEL[Math.min(AREAS.length-1,areaAt(camera.position.x,camera.position.z))]+6:-99);camera.rotation.set(P.pitch-.12,P.yaw,0);character.visible=true;fpRig.visible=false;fpRide.visible=false}
  else{camera.position.set(P.pos.x,P.pos.y+1.75+seat*.8+(riding?0:bob),P.pos.z);camera.rotation.set(P.pitch,P.yaw,0);character.visible=false;fpRig.visible=!riding;fpRide.visible=riding;if(SHAKE>0){camera.position.x+=(Math.random()-.5)*SHAKE*.5;camera.position.y+=(Math.random()-.5)*SHAKE*.5;camera.position.z+=(Math.random()-.5)*SHAKE*.5;SHAKE=Math.max(0,SHAKE-dt*1.6)}
    const kick=beam.visible?Math.sin(t*40)*.006:0;fpRig.position.set(.4+Math.sin(P.walk)*.012,-.4+bob*.5+kick,-.8+kick)}
  // glow fades out when the camera is close above bright popcorn, so it doesn't wash out
  if(typeof bloom!=='undefined'&&bloom){const cz=camera.position.z,over=cDist(camera.position.x,cz)<RIM+4,near=over?Math.max(0,Math.min(1,(LEVEL[Math.min(AREAS.length-1,areaAt(camera.position.x,cz))]+14-camera.position.y)/10)):0;bloom.strength=.36*(1-.8*near)}
  character.position.copy(P.pos);character.position.y+=seat;character.rotation.y=P.yaw;const sw=riding?0:Math.sin(P.walk*2)*Math.min(1,moving/3);
  character.userData.legs.forEach((l,i)=>{l.rotation.x=riding?-1.3:(i?-1:1)*sw*.6});if(tpTool)tpTool.visible=!riding;
  rideG.visible=riding&&(P.tp||ended);if(riding){rideG.position.copy(P.pos);rideG.rotation.y=P.yaw;const U=rideMesh.userData;
    if(U.wheels)U.wheels.forEach(w=>w.rotation.x-=moving*dt*2.6);if(U.pads)U.pads.forEach((p,i)=>{p.material.opacity=.55+.35*Math.sin(t*9+i)});
    if(U.flames)U.flames.forEach(f=>{const s=.5+Math.min(1,moving/10)*.9+Math.random()*.15;f.scale.set(1,s,1)});if(mountTool)mountTool.rotation.x=Math.max(-.6,Math.min(.5,P.pitch))}character.userData.armL.rotation.x=-sw*.5;charArm.rotation.x=Math.PI/2+P.pitch;
  // cursor mode
  const cm=freeLook&&!locked;
  if(cm&&canMove&&CUR.in){const ex=Math.min(1,Math.max(0,CUR.x/innerWidth)),ey=Math.min(1,Math.max(0,CUR.y/innerHeight)),sp=2.6*settings.sens*dt,Z=.1;
    if(ex<Z)P.yaw+=sp*(1-ex/Z);else if(ex>1-Z)P.yaw-=sp*((ex-(1-Z))/Z);const inv=settings.inv?-1:1;if(ey<Z)P.pitch+=inv*sp*.7*(1-ey/Z);else if(ey>1-Z)P.pitch-=inv*sp*.7*((ey-(1-Z))/Z);P.pitch=Math.max(-1.45,Math.min(1.45,P.pitch))}
  const cr=$('cross');if(cm){cr.style.left=CUR.x+'px';cr.style.top=CUR.y+'px';$('prompt').style.left=CUR.x+'px';$('prompt').style.top=(CUR.y+34)+'px'}else if(cr.style.left){cr.style.left='';cr.style.top='';$('prompt').style.left='';$('prompt').style.top=''}
  // targeting
  target=canMove?findTarget():null;const st=A_();
  const pr=$('prompt');let ptxt='';
  if(canMove&&nearStand())ptxt='<kbd>E</kbd>Shop at the '+(curA?AREAS[curA].stand.text+' stand':'POP SHOP');
  else if(canMove&&typeof questPrompt==='function'&&(QP=questPrompt()))ptxt=QP;
  else if(target&&target.type==='find'){const F=AREAS[curA].finds;ptxt=F.hold?(digF===target.f?`Digging… ${Math.floor(digT/F.hold*100)}%`:`<kbd>Hold click</kbd>${F.verb}: ${F.kind.toLowerCase()}`):`<kbd>Click</kbd>${F.verb}: ${esc(target.f.name)}`}
  else if(target&&target.type==='corn')ptxt=target.i===EV.gold?'<kbd>Click</kbd>Harvest the GOLDEN COB':st.kern>=bagCap()?'Bag full: go pop it':'<kbd>Click</kbd>Harvest corn';
  else if(target&&target.type==='canyon')ptxt=st.kern>0?(popLatch&&mouseDown?'<kbd>Click</kbd>Stop popping':settings.tog?'<kbd>Click</kbd>Start popping':'<kbd>Hold click</kbd>Pop kernels'):'No kernels: harvest corn first';
  if(pr.dataset.t!==ptxt){pr.dataset.t=ptxt;pr.innerHTML=ptxt;pr.hidden=!ptxt}
  cr.classList.toggle('on',!!target);
  popTick(dt);digTick(dt);
  if(beam.visible){(P.tp?(rideMesh?mountTool:tpTool):(rideMesh?fpMount:fpTool)).userData.tip.getWorldPosition(tmp);const fx=TOOLFX[AREAS[curA].toolModel[st.L.pop]];const to=target.p;if(fx.sky)tmp.set(to.x+8,to.y+160,to.z-10);beam.position.copy(tmp).lerp(to,.5);const w=fx.sky?fx.w:fx.w*(P.tp?1:.22);beam.scale.set(w,tmp.distanceTo(to),w);beam.quaternion.setFromUnitVectors(UPV,tmp2.copy(to).sub(tmp).normalize());beam.material.color.setRGB(...fx.c);beam.material.opacity=fx.o+Math.sin(t*30)*.05}
  // corn regrow
  for(const c of CORN){if(c.ready<1&&c.a===curA){if(c.regrow>0)c.regrow-=dt;else{c.grow=Math.min(1,c.grow+dt*1.5);setCob(c);if(c.grow>=1)c.ready=1}}}
  // economy (only while actively playing)
  const econ=CO.role!=='guest'&&!ended&&(live||(CO.role==='host'&&CO.guestLive()));
  if(econ){for(const a of CO.areas(curA)){const ar=autoRate(a);if(ar>0){const g=ar*dt;S.areas[a].fill+=g;S.areas[a].money+=g*price(a);dirty=true}}if(!live&&!S.ended)S.time+=dt}
  if(econ||(live&&CO.role==='guest'))events(dt,t);
  CO.tick(dt,live);
  if(live)hypeTick(dt);else if(!econ)HY.v=Math.max(0,HY.v-dt/4);
  animHelpers(dt*(1+(hypeMul(curA)-1)*.5),live||econ);
  helperAvoid(dt);
  if(balloon.visible){const u=balloon.userData;if(u.lift>=0){u.lift+=dt;balloon.position.y+=dt*(2+u.lift*.6);balloon.position.x+=dt*1.5;if(u.lift>45)balloon.visible=false}else balloon.position.y=10.5+Math.sin(t*.8)*.3}
  // rockslide clearing
  gateTick(dt);
  if(RINK&&MOOD.k>0)RINK.children.forEach(c=>{if(c.userData.skate!==undefined){const an=c.userData.skate+t*.5;c.position.set(Math.cos(an)*3,Math.abs(Math.sin(t*4+an))*.05,Math.sin(an)*3);c.rotation.y=-an}});
  {const AA=AREAS[Math.min(AREAS.length-1,areaAt(P.pos.x,P.pos.z))],want=AA.night?1:0,f=Math.min(1,dt*.7);MOOD.k+=(want-MOOD.k)*f;if(Math.abs(want-MOOD.k)<.003)MOOD.k=want;
   if(!MOOD.W)MOOD.W=[];for(let m=2;m<MOODS.length;m++){const wm=AA.mood===m?1:0,v=MOOD.W[m]||0;MOOD.W[m]=Math.abs(wm-v)<.003?wm:v+(wm-v)*f}
   setMood(MOOD.k,MOOD.W);if(typeof candyTick==='function')candyTick(dt,P.pos.x,P.pos.y,P.pos.z);if(typeof crystalTick==='function')crystalTick(dt,P.pos.x,P.pos.y,P.pos.z);STAGETICK.forEach(fn=>fn(dt,P.pos.x,P.pos.y,P.pos.z));snowTick(dt,P.pos.x,P.pos.y,P.pos.z);jungleTick(dt,P.pos.x,P.pos.y,P.pos.z)}
  // canyon levels
  AREAS.forEach((A,a)=>{const tgt=ended&&a===curA&&endT>=0?Math.min(31.4,LEVEL[a]+dt*.5):(S.areas[a].done?Math.max(levelOf(pv(a)),30.2):levelOf(pv(a)));LEVEL[a]+=(tgt-LEVEL[a])*Math.min(1,dt*3);FILLS[a].position.y=LEVEL[a];FILLS[a].visible=LEVEL[a]>-.9});
  if(restArea!==curA||Math.abs(LEVEL[curA]-restLevel)>.12)relayout(curA);farTick(curA);
  // flyers
  for(let i=0;i<FN;i++){const f=flyP[i];if(f.on){f.v.y-=12*dt;f.p.addScaledVector(f.v,dt);f.r.x+=dt*5;f.r.y+=dt*4;f.t+=dt;const d=cDist(f.p.x,f.p.z);const fl=d>RIM?hAt(f.p.x,f.p.z):Math.max(hAt(f.p.x,f.p.z),levelAt(f.p.x,f.p.z)+.9);if(f.p.y<fl||f.t>7)f.on=false}
    dmy.position.copy(f.p);dmy.rotation.set(f.r.x,f.r.y,0);dmy.scale.setScalar(f.on?Math.min(1.4,.3+f.t*5)*f.s:.0001);dmy.updateMatrix();fly.setMatrixAt(i,dmy.matrix)}fly.instanceMatrix.needsUpdate=true;
  for(const F of flashes){if(F.t<1){F.t+=dt*4;F.s.scale.setScalar((.3+F.t*1.4)*(F.k||1));F.s.material.opacity=1-F.t}else F.s.visible=false}
  FINDS.forEach(f=>{if(f.g.visible){f.sp.scale.setScalar(1+Math.sin(t*4+f.i)*.3);f.sp.material.opacity=.6+Math.sin(t*4+f.i)*.4}});
  const ma=mGeo.attributes.position;for(let i=0;i<MN;i++){let y=ma.getY(i)+dt*.25;if(y>22)y=0;ma.setY(i,y)}ma.needsUpdate=true;motes.position.set(P.pos.x-12,P.pos.y-12,P.pos.z);
  riverMat.emissiveIntensity=.35+Math.sin(t*1.3)*.08;
  // ending
  if(endT>=0){if(!paused)endT+=dt;const E=endFrame();giant.position.set(E.x-E.nx*(RIM+62)-E.tx*18,-50+Math.min(1,endT/5)*82,E.z-E.nz*(RIM+62)-E.tz*18);giant.lookAt(E.x+E.nx*57+E.tx*26,46,E.z+E.nz*57+E.tz*26);if(endT>7&&$('ending').hidden&&ended)$('ending').hidden=false;
    if(Math.random()<.5){const E=endFrame(),u=(Math.random()-.5)*40,v=(Math.random()-.5)*60;spawnPop(tmp.set(E.x+E.nx*u+E.tx*v,LEVEL[curA]+2,E.z+E.nz*u+E.tz*v),new T.Vector3((Math.random()-.5)*6,5+Math.random()*6,(Math.random()-.5)*6),1.2)}}
  sunL.target.position.set(P.pos.x-6,P.pos.y-4,P.pos.z);sunL.position.copy(sunL.target.position).addScaledVector(SUN_DIR,120);
  uiT+=dt;if(uiT>.1){uiT=0;hud()}
  if(usePost)composer.render();else renderer.render(scene,camera);
}
const fmtPct=p=>p<.1?(p*100).toFixed(1):Math.floor(p*100).toString();
function hud(){const st=A_(),A=AREAS[curA];{const hasH=st.own.some(n=>n>0),hm=hypeMul(curA);$('hype').hidden=!hasH||!playing;if(hasH){$('hypeFill').style.width=(hypeLvl()*100).toFixed(1)+'%';$('hypeX').textContent='×'+hm.toFixed(1);$('hype').classList.toggle('max',hypeLvl()>.97)}}$('money').textContent=money$(st.money);const ar=autoRate();$('rate').textContent=ar>0?'+'+money$(ar*price())+'/s':'';$('gk').textContent=fmt(S.gk);
  $('kern').textContent=fmt(st.kern);$('kcap').textContent=' / '+fmt(bagCap())+' kernels';$('bagfill').style.width=Math.min(100,st.kern/bagCap()*100)+'%';$('bagbar').classList.toggle('full',st.kern>=bagCap());
  const p=pv(curA);$('area').textContent=A.name;$('fillpct').textContent=`Canyon ${fmtPct(p)}% full`;$('fillnum').textContent=`${fmt(Math.min(st.fill,A.goal))} of ${A.goalTxt} popcorn`;$('fillbar').style.width=p*100+'%';
  $('fillbar').parentElement.querySelectorAll('em').forEach((e,i)=>{const m=A.miles[i];if(m){e.style.left=m.p*100+'%';e.className=st.miles>i?'done':''}e.hidden=!m});
  setGoal();if(playing&&!ended&&CO.role!=='guest')for(let a=0;a<=Math.min(S.unlocked,AREAS.length-1);a++){if(!ended)checkMiles(a)}if(shopOpen)paintShop()}

// ---------- helper animation ----------
// Ground helpers step around the player and the popcorn stand instead of walking through them.
// Their animation sets their position fresh every frame, so a smoothed side-step offset is added on top here.
const AVOID={gummy:.8,elephant:2.4,cart:1.1,robot:1,raptor:1.3,trike:1.6,trex:2.6,penguin:.7,plow:2.3,yeti:1.7,combine:2.8},AVV=new T.Vector3();
function helperAvoid(dt){const k=1-Math.exp(-dt*6);
  HV.forEach((h,a)=>{const sp=STANDS[a].pos,near=Math.hypot(P.pos.x-sp.x,P.pos.z-sp.z)<120||a===curA;if(!near)return;
    for(const id in AVOID){const arr=h[id];if(!arr)continue;const r=AVOID[id];
      for(const o of arr){const u=o.userData;if(!u.av)u.av=new T.Vector3();AVV.set(0,0,0);
        const push=(x,z,R)=>{const dx=o.position.x-x,dz=o.position.z-z,dd=Math.hypot(dx,dz);if(dd<R){const f=(R-dd)/Math.max(dd,.3);AVV.x+=dx*f;AVV.z+=dz*f}};
        push(P.pos.x,P.pos.z,r+1.4);push(sp.x,sp.z,r+3.4);
        // never push a helper over the rim into the canyon
        const w=W2P(o.position.x+AVV.x,o.position.z+AVV.z);if(w.d<RIM+.6&&!u.ball)AVV.multiplyScalar(.2);
        u.av.lerp(AVV,k);if(u.av.lengthSq()>1e-4){o.position.x+=u.av.x;o.position.z+=u.av.z;o.position.y=hAt(o.position.x,o.position.z)+(o.position.y-hAt(o.position.x-u.av.x,o.position.z-u.av.z))}}}})}
function animHelpers(dt,live){
  HV.forEach((h,a)=>{const here=a===curA&&live,Z=AZ[a],px=APX[a],st=S.areas[a];
  for(const id in h)h[id].forEach((o,k)=>{const u=o.userData,base=(id==='duster'?1.5:1)*(u.es||1);if(u.s<1){u.s=Math.min(1,u.s+dt*2);const e=u.s;o.scale.setScalar(Math.max(.001,(1+2.7*Math.pow(e-1,3)+1.7*Math.pow(e-1,2))*base))}else if(Math.abs(o.scale.x-base)>.002)o.scale.setScalar(o.scale.x+(base-o.scale.x)*Math.min(1,dt*3));evoAnim(o,dt,t);
    const near=Math.hypot(o.position.x-P.pos.x,o.position.z-P.pos.z)<16;
    if(id==='trex'){trexTick(o,u,k,a,st,h,dt,t,here);return}
    if(AREAS[a].jungle){jungleHelperTick(o,u,id,k,a,st,h,dt,t,here);return}
    if(AREAS[a].candy){candyHelperTick(o,u,id,k,a,st,h,dt,t,here);return}
    if(AREAS[a].crystal){crystalHelperTick(o,u,id,k,a,st,h,dt,t,here);return}
    if(AREAS[a].hTick){window[AREAS[a].hTick](o,u,id,k,a,st,h,dt,t,here);return}
    if(id==='cart'||id==='trike'){u.t+=dt*Math.min(5,1+st.own[A_i(a,id)]/Math.max(1,h[id].length)*.3);if(id==='trike'&&u.head)u.head.rotation.x=Math.sin(t*6+k)*.2;if(id==='trike')o.position.y=hAt(o.position.x,o.position.z)+Math.max(0,Math.sin(t*6+k))*.12;
      if(u.t>1&&here){u.t=0;spawnPop(tmp.copy(o.position).add(new T.Vector3(-.9,2,0)),new T.Vector3(-3-Math.random()*3,3+Math.random()*2,(Math.random()-.5)*2),.8);if(near)popSnd(.35)}}
    if(id==='robot'||id==='raptor'){u.ph+=dt*(id==='raptor'?.45:.25);const s=(Math.sin(u.ph)+1)/2,z=Z-10+k*3.2,x0=px+16,x1=cx(z)+RIM+.8,x=x0+(x1-x0)*s;o.position.set(x,hAt(x,z)+Math.abs(Math.sin(u.ph*(id==='raptor'?20:14)))*(id==='raptor'?.25:.08),z);
      const avoid=(ax,az,R)=>{const dx=o.position.x-ax,dz=o.position.z-az,dd=Math.hypot(dx,dz);if(dd<R){const f=R/(dd||.01);o.position.x=ax+dx*f;o.position.z=az+dz*f;o.position.y=hAt(o.position.x,o.position.z)}};avoid(P.pos.x,P.pos.z,2.6);if(P.tp)avoid(camera.position.x,camera.position.z,2.4);
      {const ty=Math.cos(u.ph)>0?Math.PI/2:-Math.PI/2;let d=ty-o.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));o.rotation.y+=d*Math.min(1,dt*7)}
      if(id==='raptor'){const U=o.userData,r=u.ph*20;U.legs[0].rotation.x=Math.sin(r)*.75;U.legs[1].rotation.x=-Math.sin(r)*.75;U.tail.rotation.y=Math.sin(r*.5)*.28;U.tailTip.rotation.y=Math.sin(r*.5-.8)*.35;U.head.rotation.x=Math.sin(r)*.07}
      if(here&&s>.97&&Math.random()<dt*8)for(let j=0;j<3;j++)spawnPop(tmp.set(x-1,o.position.y+1.8,z),new T.Vector3(-3-Math.random()*4,3+Math.random()*3,(Math.random()-.5)*3),.9)}
    if(id==='duster'||id==='ptero'){u.ph+=dt*.18;const r=22+k*6,cz=Z+5,an=u.ph+k*1.6;o.position.set(cx(cz)+Math.cos(an)*r*.6,37+k*3+Math.sin(an*2)*1.5,cz+Math.sin(an)*r);
      tmp.set(cx(cz)+Math.cos(an+.05)*r*.6,o.position.y,cz+Math.sin(an+.05)*r);o.lookAt(tmp);o.rotateY(Math.PI);if(id==='duster')u.prop.rotation.z+=dt*40;o.rotation.z+=.25;
      if(u.wings)u.wings.forEach((w,i)=>w.rotation.z=(i?-1:1)*Math.sin(t*5+k)*.5);if(here&&Math.random()<dt*14)spawnPop(tmp.copy(o.position).add(new T.Vector3(0,-1,0)),new T.Vector3((Math.random()-.5)*2,-2,(Math.random()-.5)*2),1.1)}
    if(id==='volcano'||id==='brachio'){const top=tmp2.copy(u.mouth).applyMatrix4(o.matrixWorld);if(u.neck)u.neck.rotation.x=Math.sin(t*.7+k)*.12;
      if(here&&Math.random()<dt*5)spawnPop(top,new T.Vector3((Math.random()-.5)*4+5,8+Math.random()*5,(Math.random()-.5)*4),1.2);
      u.cool-=dt;if(u.cool<=0){u.cool=1.6+Math.random()*2.2;if(here){flash(top,4);for(let j=0;j<16;j++)spawnPop(top,new T.Vector3((Math.random()-.5)*8+7,(id==='brachio'?4:12)+Math.random()*10,(Math.random()-.5)*8),1.5)}}
      if(u.smoke)u.smoke.forEach(s=>{s.userData.t=(s.userData.t+dt*.12)%1;const q=s.userData.t;s.position.set(Math.sin(q*6+u.ph)*.8+q*2,7.4+q*9,Math.cos(q*5)*.6);s.scale.setScalar(2+q*6);s.material.opacity=.55*(1-q)})}
    if(id==='blimp'){u.ph+=dt*.04;const z=Z+(k?-20:25)+Math.sin(u.ph)*18;o.position.set(cx(z)-8+Math.cos(u.ph*1.3)*6,46+k*6+Math.sin(u.ph*3)*1.2,z);o.rotation.y=Math.PI/2+Math.cos(u.ph)*.35;
      if(here&&Math.random()<dt*22)spawnPop(tmp.copy(o.position).add(new T.Vector3((Math.random()-.5)*6,-5.5,(Math.random()-.5)*2)),new T.Vector3((Math.random()-.5)*2,-1,(Math.random()-.5)*2),1.3)}
    // ---- Frozen Night (bend): positions come from the canyon path ----
    if(AREAS[a].night){const sm=S_MID[a],s0=SB[a],s1=SB[a+1];
      if(id==='penguin'){P2W(sm-30*FSC+k*7,RIM+1.7,RO);o.position.set(RO.x,hAt(RO.x,RO.z)+Math.abs(Math.sin(t*5+k))*.12,RO.z);o.rotation.y=Math.atan2(RO.nx,RO.nz);o.rotation.z=Math.sin(t*5+k)*.12;
        u.flip.forEach((f,i)=>f.rotation.z=(i?-1:1)*(.3+Math.max(0,Math.sin(t*6+k*1.7))*.9));
        u.t+=dt*Math.min(5,1+st.own[A_i(a,id)]/Math.max(1,h[id].length)*.3);if(u.t>1&&here){u.t=0;{const s=sm-30*FSC+k*7;spawnPop(tmp.set(RO.x-RO.nx*.6,o.position.y+1.4,RO.z-RO.nz*.6),lobTo(tmp,s+(Math.random()-.5)*4,RIM*(.15+Math.random()*.6),a,4+Math.random()*2),.8)}if(near)popSnd(.35)}}
      if(id==='plow'){u.ph+=dt*.09;const s=sm+Math.sin(u.ph+k*1.7)*62*FSC,dir=Math.cos(u.ph+k*1.7);P2W(s,RIM+25+k*5,RO);o.position.set(RO.x,hAt(RO.x,RO.z),RO.z);
        const ty=Math.atan2(-RO.nz,RO.nx)+(dir>0?Math.PI:0);let d=ty-o.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));o.rotation.y+=d*Math.min(1,dt*3);u.wheels.forEach(w=>w.rotation.x-=dt*3*Math.sign(dir));
        if(here&&Math.random()<dt*9)spawnPop(tmp.set(RO.x-RO.nx*2.5,o.position.y+2.4,RO.z-RO.nz*2.5),lobTo(tmp,s+(Math.random()-.5)*6,RIM*(-.2+Math.random()*.8),a,5+Math.random()*3),1)}
      if(id==='sled'){u.ph=(u.ph+dt*.035)%2;const lap=u.ph<1,q=lap?u.ph:2-u.ph,s=s0+8+(s1-s0-16)*q,dd=(lap?-9:9)+(k%3-1)*3;P2W(s,dd,RO);o.position.set(RO.x,LEVEL[a]+3.4+Math.sin(t*8+k)*.08,RO.z);
        o.rotation.y=Math.atan2(-RO.nz,RO.nx)+(lap?Math.PI:0);o.rotation.z=Math.sin(t*3+k)*.06;if(here&&Math.random()<dt*10)spawnPop(tmp.copy(o.position).add(new T.Vector3(0,.4,0)),new T.Vector3((Math.random()-.5)*2,2+Math.random()*2,(Math.random()-.5)*2),.9)}
      if(id==='yeti')yetiTick(o,u,k,a,st,h,dt,t,here,sm);
      if(id==='combine'){u.ph+=dt*.06;const cs=sm+Math.sin(u.ph+k*2.4)*44*FSC,fwd=Math.cos(u.ph+k*2.4)>0;P2W(cs,RIM+45+k*9,RO);const x=RO.x,z=RO.z;o.position.set(x,hAt(x,z),z);{const ty=Math.atan2(-RO.nz,RO.nx)+(fwd?Math.PI:0);let d=ty-o.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));o.rotation.y+=d*Math.min(1,dt*2)}
        u.reel.rotation.x+=dt*4;u.wheels.forEach(w=>w.rotation.x-=dt*2*(fwd?1:-1));o.updateMatrixWorld();const mo=tmp2.copy(u.mouth).applyMatrix4(o.matrixWorld);const cv=P2W(sm,0,{});
        if(here&&Math.random()<dt*10)spawnPop(mo,lobTo(mo,sm+(Math.random()-.5)*50,RIM*(Math.random()-.5)*1.2,a,13+Math.random()*4),1.2)}
      if(id==='aurora')auroraTick(o,u,k,a,st,h,dt,t,here,sm);
      return}
    if(id==='meteor'){u.t+=dt*.28;if(u.t>=1){u.t=0;u.tz=Z-40+Math.random()*80}const q=u.t,tz=u.tz||Z,tx=cx(tz)+(Math.random()-.5)*.5;o.position.set(tx-60*(1-q),LEVEL[a]+1+120*(1-q),tz-30*(1-q));/* fall in from the far (west) side, away from the mesa and Jungle Falls */u.rock.rotation.x+=dt*3;
      if(q>.97&&!u.hit){u.hit=1;if(here){flash(o.position,6);boom();for(let j=0;j<24;j++)spawnPop(o.position,new T.Vector3((Math.random()-.5)*10,6+Math.random()*10,(Math.random()-.5)*10),1.4)}}if(q<.5)u.hit=0}
  })})}
const A_i=(a,id)=>AREAS[a].helperModel.indexOf(id);
// ---------- Yeti snowball crew ----------
// Each yeti pushes a popcorn snowball from the mesa to the rim; it grows as it rolls. Run into it before it goes over to kick it in for a bonus.
// Throw popcorn so it lands in the canyon: aim at canyon point (s,d) for area a, with upward speed vy (popcorn gravity is 12).
const LOBV=new T.Vector3(),LOBP={};
function lobTo(from,s,d,a,vy){P2W(s,d,LOBP);const ty=LEVEL[a]+1,t=(vy+Math.sqrt(vy*vy+24*Math.max(0,from.y-ty)))/12;return new T.Vector3((LOBP.x-from.x)/t,vy,(LOBP.z-from.z)/t)}
const YPER=22,YPUSH=.72,YV=new T.Vector3(),YV2=new T.Vector3();
// ---------- Jungle Falls helpers ----------
// Monkeys sit along the far rim throwing popcorn in, and now and then toss a golden banana bunch over to you: catch it for a bonus.
// Waterfall wheels sit on your rim: step on a wheel's glowing plate to open its floodgate, and for 15 s it spins fast and pays extra.
const BUNCH={o:null,t:0,from:null,to:null,land:0,val:0,cool:12};const WW_BOOST=15,WW_COOL=25;
function helperShare(a,id,h){const i=A_i(a,id);return helperRate(a,i)*S.areas[a].own[i]*hypeMul(a)/Math.max(1,h[id].length)}
function jungleHelperTick(o,u,id,k,a,st,h,dt,t,here){const sm=S_MID[a],s0=SB[a],s1=SB[a+1];
  if(id==='monkey'){let s=s0+8+k*(s1-s0-16)/9;if(Math.abs(s-BRIDGE.s)<5)s=BRIDGE.s+(s<BRIDGE.s?-5:5);   // leave the bridge landing clear
    P2W(s,-(RIM+1.2),RO);o.position.set(RO.x,hAt(RO.x,RO.z),RO.z);o.rotation.y=Math.atan2(-RO.nx,-RO.nz);// face across the canyon toward your side
    const th=(t*1.3+k*.7)%2.2;u.arms[0].rotation.x=th<.4?-2.6*Math.sin(th/.4*Math.PI):Math.sin(t*3+k)*.2;u.arms[1].rotation.x=Math.sin(t*3+k+1)*.25;u.head.rotation.z=Math.sin(t*2+k)*.15;u.tail.rotation.z=Math.sin(t*2.6+k)*.4;u.body.position.y=1.25+Math.abs(Math.sin(t*4+k))*.06;
    if(here&&th<.05&&!u.thrown){u.thrown=1;tmp.set(RO.x,o.position.y+2.4,RO.z);spawnPop(tmp,lobTo(tmp,s+(Math.random()-.5)*6,RIM*(Math.random()-.5)*1.2,a,5+Math.random()*3),1.1)}if(th>.2)u.thrown=0;
    // the banana-bunch toss (one monkey at a time, only when you are on your rim nearby)
    if(k===0&&here)bunchTick(a,h,dt);return}
  if(id==='toucan'){u.ph=(u.ph||k*1.7)+dt*.25;const s=sm+Math.sin(u.ph*.6+k)*50,d=Math.cos(u.ph*.9+k*2)*14;P2W(s,d,RO);o.position.set(RO.x,LEVEL[a]+20+k*2.5+Math.sin(u.ph*2)*1.5,RO.z);
    const dx=Math.cos(u.ph*.6+k)*.6*30,dd=-Math.sin(u.ph*.9+k*2)*.9*14;P2W(s+dx*.05,d+dd*.05,LG1);o.rotation.y=Math.atan2(-(LG1.x-RO.x),-(LG1.z-RO.z));
    u.wings.forEach((w,i)=>w.rotation.z=(i?-1:1)*Math.sin(t*9+k)*.7);if(here&&Math.random()<dt*7)spawnPop(tmp.set(o.position.x,o.position.y-.6,o.position.z),new T.Vector3((Math.random()-.5)*1.5,-2,(Math.random()-.5)*1.5),1.1);return}
  if(id==='wwheel'){const s=JSPOT.wheel[k%4];P2W(s,RIM+.3,RO);o.position.set(RO.x,hAt(RO.x,RO.z)-.5,RO.z);o.rotation.y=Math.atan2(RO.nx,RO.nz);
    if(u.boost===undefined){u.boost=0;u.cool=0}u.boost=Math.max(0,u.boost-dt);u.cool=Math.max(0,u.cool-dt);const on=u.boost>0;
    u.wheel.rotation.x-=dt*(on?5:1.1);u.fall.scale.x=on?1.8:1;u.fall.material.opacity=on?.85:.6;u.water.material.emissive.setRGB(.05,on?.4:.15,on?.6:.25);
    const ready=u.cool<=0&&!on;u.plate.material.emissiveIntensity=ready?.8+Math.sin(t*4)*.4:.1;u.lever.rotation.z=on?-1:0;
    if(here){const pw=new T.Vector3();u.plate.getWorldPosition(pw);if(ready&&Math.hypot(P.pos.x-pw.x,P.pos.z-pw.z)<1.4){u.boost=WW_BOOST;u.cool=WW_BOOST+WW_COOL;popSnd(.8);flash(pw,3);ST.wheel=(ST.wheel||0)+1;toast('Floodgate open! The water wheel is spinning like crazy for 15 seconds.')}
      if(!ST.wheelTip&&Math.hypot(P.pos.x-o.position.x,P.pos.z-o.position.z)<14){ST.wheelTip=1;toast('Step on the glowing blue plate next to a water wheel to open its floodgate!')}
      if(on){const whole=helperShare(a,'wwheel',h)*3*dt*PM();yetiPay(a,whole);u.acc=(u.acc||0)+whole;if((u.accT=(u.accT||0)+dt)>1.2){const sp=screenOf(YV.copy(o.position).add(AV2.set(0,7,0)));if(sp)floatAt(sp.x,sp.y,'+'+fmt(u.acc));u.acc=0;u.accT=0}}
      if(Math.random()<dt*(on?28:5)){tmp.set(o.position.x-RO.nx*1.5,o.position.y+3,o.position.z-RO.nz*1.5);spawnPop(tmp,lobTo(tmp,s+(Math.random()-.5)*8,RIM*(Math.random()*.9-.2),a,on?9+Math.random()*4:4+Math.random()*2),1.1)}}
    return}
  if(id==='elephant'){const s=JSPOT.ele[k%3][0];P2W(s,JSPOT.ele[k%3][1],RO);o.position.set(RO.x,hAt(RO.x,RO.z),RO.z);o.rotation.y=Math.atan2(RO.nx,RO.nz);
    u.ph=(u.ph||k)+dt;const c=u.ph%6,spray=c>4.2;u.trunk.forEach((sg,i)=>{sg.rotation.x=spray?-.35-i*.02:(.25+Math.sin(t*1.5+k)*.1)*(i?1:.5);sg.rotation.z=Math.sin(t*1.2+i+k)*.06});u.head.rotation.x=spray?-.25:Math.sin(t+k)*.05;
    if(spray&&here&&Math.random()<dt*30){u.nose.getWorldPosition(tmp);spawnPop(tmp,lobTo(tmp,s+(Math.random()-.5)*5,RIM*(.2+Math.random()*.5),a,7+Math.random()*3),1.2)}return}
  if(id==='idol'){const s=JSPOT.idol[k%2][0];P2W(s,JSPOT.idol[k%2][1],RO);o.position.set(RO.x,hAt(RO.x,RO.z)-.2,RO.z);o.rotation.y=Math.atan2(RO.nx,RO.nz);
    u.ph=(u.ph||k*2)+dt;const c=u.ph%5,fire=c>3.4;o.traverse(e=>{if(e.userData.eye)e.material.emissive.setRGB(fire?2.4:.3,fire?1.6:2,fire?.3:1.2)});
    if(fire&&here){u.mouth.getWorldPosition(tmp);if(Math.random()<dt*40)spawnPop(tmp,lobTo(tmp,s+(Math.random()-.5)*10,RIM*(Math.random()-.5),a,6+Math.random()*4),1.3);if(c<3.45)flash(tmp,4)}return}}
function bunchTick(a,h,dt){const B=BUNCH;if(!B.o)B.o=bananaBunch();const o=B.o;
  if(B.t===0){B.cool-=dt;const w=W2P(P.pos.x,P.pos.z);if(B.cool<=0&&w.d>RIM&&w.d<RIM+30&&h.monkey&&h.monkey.length){const m=h.monkey[Math.floor(Math.random()*h.monkey.length)];
      B.from=new T.Vector3(m.position.x,m.position.y+2.6,m.position.z);const ang=Math.random()*6.28,r=2.5+Math.random()*2;B.to=new T.Vector3(P.pos.x+Math.cos(ang)*r,0,P.pos.z+Math.sin(ang)*r);
      if(!legal(B.to.x,B.to.z))B.to.set(P.pos.x,0,P.pos.z);B.to.y=hAt(B.to.x,B.to.z)+.5;B.t=.001;B.val=helperShare(a,'monkey',h)*h.monkey.length*25*PM();o.visible=true;popSnd(.5);
      if(!ST.bunchTip){ST.bunchTip=1;toast('A monkey tossed you a golden banana bunch! Grab it before it disappears.')}}
    return}
  B.t+=dt;if(B.t<2.2){const q=B.t/2.2;o.position.lerpVectors(B.from,B.to,q);o.position.y+=Math.sin(q*Math.PI)*22;o.rotation.y+=dt*6;return}
  const life=B.t-2.2;o.position.copy(B.to);o.position.y=B.to.y+Math.sin(life*4)*.15;o.rotation.y+=dt*2;if(o.userData.ring){const s=1+Math.sin(life*5)*.12;o.userData.ring.scale.set(s,s,s)}
  if(Math.hypot(P.pos.x-B.to.x,P.pos.z-B.to.z)<1.6){yetiPay(a,B.val);ST.bunch=(ST.bunch||0)+1;flash(o.position,3);crunch();const sp=screenOf(YV.copy(o.position).add(AV2.set(0,1.5,0)));if(sp)floatAt(sp.x,sp.y,`CAUGHT! +${fmt(B.val)} popcorn`);B.t=0;B.cool=18+Math.random()*12;o.visible=false;return}
  if(life>9){B.t=0;B.cool=14+Math.random()*10;o.visible=false}}
let QP='';
function templeTick(dt){const C=TEMPLE.chest;if(!C||JA_<0)return;if(S.areas[JA_].chest){TEMPLE.lid.rotation.x=Math.min(1.9,TEMPLE.lid.rotation.x+dt*3);TEMPLE.glow.visible=false;return}
  // the chest stays sealed until the four temple torches are lit
  if(typeof torchesLit==='function'&&!torchesLit()){TEMPLE.glow.visible=false;return}TEMPLE.glow.visible=true;
  TEMPLE.glow.material.opacity=.6+Math.sin(timeU.value*3)*.3;if(curA!==JA_||Math.hypot(P.pos.x-C.position.x,P.pos.z-C.position.z)>2.2)return;
  if(CO.role==='guest'){if(!templeTick.w){templeTick.w=1;toast('Ask your host to open the temple chest!')}return}
  S.areas[JA_].chest=true;dirty=true;ST.chest=(ST.chest||0)+1;ST.quests=(ST.quests||0)+1;const a=curA,bonus=autoRate(a)*600*PM();addGK(3);yetiPay(a,bonus);fanfare();flash(C.position,6);toast(`Temple treasure! +3 Golden Kernels and ${money$(bonus*price(a))}`)}
const JA_=AREAS.findIndex(A=>A.jungle);
// ---------- T-rex stomper ----------
// Walks the Badlands rim. Every so often it gets hungry ("FEED ME!"): walk up with kernels in your bag and it eats 40% of them,
// then does a giant stomp that pays those kernels as popcorn at triple value. Left hungry too long, it does a small stomp by itself.
let SHAKE=0;const TRX_HUNGRY=15;
function trexTick(o,u,k,a,st,h,dt,t,here){
  const sm=S_MID[a];if(!u.mode){u.mode='walk';u.hun=k*.3;u.ph=k*2.1}
  const L=u.legs,body=u.body;
  if(u.mode==='walk'){u.ph+=dt*.045;const s=sm-5+Math.sin(u.ph+k*2)*44,dir=Math.cos(u.ph+k*2);P2W(s,RIM+5.5+k*2.4,RO);o.position.set(RO.x,hAt(RO.x,RO.z),RO.z);
    P2W(s+(dir>0?1:-1),RIM+5.5+k*2.4,LG1);const ty=Math.atan2(-(LG1.x-RO.x),-(LG1.z-RO.z));let dd=ty-o.rotation.y;dd=Math.atan2(Math.sin(dd),Math.cos(dd));o.rotation.y+=dd*Math.min(1,dt*3);
    L.forEach((l,i)=>l.rotation.x=Math.sin(t*4.5+k+i*Math.PI)*.45);body.position.y=2.2+Math.abs(Math.sin(t*4.5+k))*.08;u.tail.rotation.y=Math.sin(t*2.2+k)*.25;u.head.rotation.x=Math.sin(t*4.5+k)*.06;u.jaw.rotation.x=0;
    u.hun+=dt/18;if(u.hun>=1){u.mode='hungry';u.ht=TRX_HUNGRY;if(here)popSnd(.4)}}
  else if(u.mode==='hungry'){u.ht-=dt;L.forEach(l=>l.rotation.x*=.9);u.tail.rotation.y=Math.sin(t*4+k)*.4;u.jaw.rotation.x=.35+Math.sin(t*6)*.25;u.head.rotation.x=-.15+Math.sin(t*3)*.05;
    const near=here&&Math.hypot(P.pos.x-o.position.x,P.pos.z-o.position.z);
    if(here&&near<16){const ty=Math.atan2(-(P.pos.x-o.position.x),-(P.pos.z-o.position.z));let dd=ty-o.rotation.y;dd=Math.atan2(Math.sin(dd),Math.cos(dd));o.rotation.y+=dd*Math.min(1,dt*2)}
    u.bubble.visible=true;u.bubble.position.y=5.4+Math.sin(t*4)*.15;
    if(here&&!ST.trexTip){ST.trexTip=1;toast('The T-rex is hungry! Walk up to it with kernels in your bag to feed it.')}
    if(here&&near<4.8){if(st.kern>=1){const fed=Math.max(1,Math.floor(st.kern*.4));st.kern-=fed;const whole=fed*3*PM();yetiPay(a,whole);ST.fed=(ST.fed||0)+1;
        const sp=screenOf(YV.copy(o.position).add(AV2.set(0,5,0)));if(sp)floatAt(sp.x,sp.y,`CHOMP! +${fmt(whole)} popcorn`);crunch();u.mode='stomp';u.st=0;u.big=true;u.bubble.visible=false}
      else if(!u.warned){u.warned=1;toast('Harvest some corn first, then feed the T-rex!')}}
    if(u.ht<=0){u.mode='stomp';u.st=0;u.big=false;u.bubble.visible=false}}
  else if(u.mode==='stomp'){u.st+=dt;const q=u.st;
    // rear up, then slam down at 0.55s
    const up=q<.55?Math.sin(q/.55*Math.PI/2):Math.max(0,1-(q-.55)*4);body.rotation.x=-.35*up;body.position.y=2.2+up*.5;L[0].rotation.x=-.6*up;u.jaw.rotation.x=.5*up;u.head.rotation.x=-.3*up;
    if(q>=.55&&!u.slam){u.slam=1;if(here){const d=Math.hypot(P.pos.x-o.position.x,P.pos.z-o.position.z);SHAKE=Math.max(SHAKE,(u.big?.9:.35)*Math.max(0,1-d/40));flash(o.position,u.big?7:3.5);popSnd(u.big?1:.6);
        const W=W2P(o.position.x,o.position.z);for(let j=0;j<(u.big?60:18);j++)spawnPop(YV.set(o.position.x,o.position.y+.6,o.position.z),lobTo(YV,W.s+(Math.random()-.5)*(u.big?40:16),RIM*(Math.random()-.4)*1.1,a,8+Math.random()*7),1.2+Math.random()*.7)}}
    if(q>1.6){u.mode='walk';u.hun=0;u.slam=0;u.warned=0;body.rotation.x=0}}}
// ---------- Aurora cannon ----------
// Charges up (coils light one by one), then fires a beam of northern lights into the sky that comes down on the canyon as a column of light raining popcorn.
// Standing next to a cannon supercharges it: it charges 2.5x faster and each blast pays a bonus.
const AUR_CH=10,AUP=new T.Vector3(0,1,0),AV=new T.Vector3(),AV2=new T.Vector3();
function aurFx(r0,r1){const m=new T.Mesh(new T.CylinderGeometry(r0,r1,1,16,1,true),new T.MeshBasicMaterial({color:new T.Color(.4,2,1.3),transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false}));m.geometry.translate(0,.5,0);m.visible=false;scene.add(m);return m}
function auroraTick(o,u,k,a,st,h,dt,t,here,sm){
  const s=sm+(k-1)*46*FSC;P2W(s,RIM+12,RO);o.position.set(RO.x,hAt(RO.x,RO.z)-.3,RO.z);o.rotation.y=Math.atan2(RO.nx,RO.nz);u.tur.rotation.y=Math.sin(t*.25+k)*.22;
  if(!u.beam){u.beam=aurFx(.35,.7);u.col=aurFx(3.2,2.2);u.c=k*.33}
  const near=here&&Math.hypot(P.pos.x-o.position.x,P.pos.z-o.position.z)<9;
  if(near&&!ST.aurTip){ST.aurTip=1;toast('You are supercharging the aurora cannon! Stay close for bigger blasts.')}
  u.c+=dt/AUR_CH*(near?2.5:1);const c=Math.min(1,u.c),hue=(t*.08+k*.2)%1;
  u.coils.forEach((r,i)=>{const on=Math.max(0,Math.min(1,c*3-i));r.material.emissive.setHSL((.38+i*.12)%1,1,.5*on)});
  u.core.rotation.y+=dt*(.6+c*5);u.core.rotation.x+=dt*.3;u.core.material.emissive.setHSL((.4+c*.35)%1,1,.25+c*.35);u.core.scale.setScalar(1+Math.sin(t*(4+c*10))*.04*c);
  u.tip.material.emissive.setHSL(.75,1,.3+c*.4*(.6+.4*Math.sin(t*12)));if(near)u.tip.scale.set(1.15,1.15,1.8);else u.tip.scale.set(1,1,1.6);
  if(u.c>=1){u.c=0;u.fx=1.6;
    if(here){o.updateMatrixWorld();u.mouthObj.getWorldPosition(AV);flash(AV,6);popSnd(1);
      P2W(s,0,RO);u.tgt=new T.Vector3(RO.x,LEVEL[a],RO.z);u.rain=1.4;
      if(near){const i=A_i(a,'aurora'),R=helperRate(a,i)*st.own[i]*hypeMul(a)/Math.max(1,h.aurora.length),whole=Math.max(1,R*AUR_CH)*PM();yetiPay(a,whole);ST.aur=(ST.aur||0)+1;
        const sp=screenOf(YV.copy(AV).add(AV2.set(0,2,0)));if(sp)floatAt(sp.x,sp.y,`AURORA BLAST! +${fmt(whole)} popcorn`)}}}
  if(u.fx>0&&here&&u.tgt){u.fx-=dt;const f=Math.max(0,u.fx/1.6),op=Math.min(1,f*2.2)*.85;o.updateMatrixWorld();u.mouthObj.getWorldPosition(AV);u.barrel.getWorldDirection(AV2).negate();
    const B=u.beam;B.visible=true;B.position.copy(AV);B.quaternion.setFromUnitVectors(AUP,AV2);B.scale.set(1+(1-f)*1.5,60,1+(1-f)*1.5);B.material.opacity=op;B.material.color.setHSL((hue+.1)%1,1,.6).multiplyScalar(2);
    const C=u.col;C.visible=true;C.position.copy(u.tgt);C.scale.set(1+(1-f)*.6,55,1+(1-f)*.6);C.material.opacity=op*.8;C.material.color.setHSL((hue+.25)%1,1,.6).multiplyScalar(1.8)}
  else if(u.beam){u.beam.visible=false;u.col.visible=false}
  if(u.rain>0&&here&&u.tgt){u.rain-=dt;const n=Math.ceil(dt*60);for(let j=0;j<n;j++)spawnPop(YV.set(u.tgt.x+(Math.random()-.5)*6,u.tgt.y+16+Math.random()*10,u.tgt.z+(Math.random()-.5)*6),YV2.set((Math.random()-.5)*2,-4-Math.random()*4,(Math.random()-.5)*2),1.1+Math.random()*.5)}}
function yetiPay(a,whole){const st=S.areas[a];st.fill+=whole;const earn=whole*price(a);st.money+=earn;dirty=true;if(CO.role==='guest'){CO.C.p[a]+=whole;CO.C.m[a]+=earn}}
function yetiBurst(p,big){flash(p,big?7:4);popSnd(big?1:.5);for(let j=0;j<(big?44:24);j++)spawnPop(p,new T.Vector3((Math.random()-.5)*9,5+Math.random()*(big?11:7),(Math.random()-.5)*9),1.2+Math.random()*.6)}
function yetiTick(o,u,k,a,st,h,dt,t,here,sm){
  if(!u.ball)u.ball=yetiBall();const B=u.ball;if(u.cyc===undefined)u.cyc=(k*7.3)%YPER;
  if(here&&!ST.yetiTip){ST.yetiTip=1;toast('Yetis roll popcorn snowballs. Run into one to kick it in. Wait until it is huge for a bigger bonus!')}
  const lanes=[-76,60,-60,76],s=sm+lanes[k%4]*FSC,D0=RIM+21,D1=RIM+1.3;u.cyc+=dt*(1+Math.min(1,st.own[A_i(a,'yeti')]/60));if(u.cyc>=YPER){u.cyc-=YPER;u.done=false;u.kick=null}
  const q=u.cyc/YPER,arms=u.arms;
  if(q<YPUSH&&!u.kick){const f=q/YPUSH,d=D0-(D0-D1)*f,r=.55+2.05*f;P2W(s,d,RO);const gy=hAt(RO.x,RO.z);
    o.position.set(RO.x,gy+Math.abs(Math.sin(t*4+k))*.08,RO.z);o.rotation.y=Math.atan2(RO.nx,RO.nz);arms.forEach((m,i)=>m.rotation.x=-1.25+Math.sin(t*4+k+i*3)*.12);
    const sc=o.scale.x,bd=d-(1.15*sc+r);P2W(s,bd,RO);const by=hAt(RO.x,RO.z)+r*.92;B.visible=true;B.scale.setScalar(r);B.position.set(RO.x,by,RO.z);B.rotation.x-=dt*1.4/r*Math.sign(RO.nz||1);B.rotation.z+=dt*1.4/r*(RO.nx||0);
    // kick: walk (or ride) into it
    if(here&&Math.hypot(P.pos.x-RO.x,P.pos.z-RO.z)<r+1.25&&P.pos.y<by+r+2.2){
      const i=A_i(a,'yeti'),R=helperRate(a,i)*st.own[i]*hypeMul(a)/Math.max(1,h.yeti.length),whole=Math.max(1,R*u.cyc*1.5)*PM();
      yetiPay(a,whole);ST.kicks=(ST.kicks||0)+1;u.kick={t:0,x:RO.x,y:by,z:RO.z,r,nx:RO.nx,nz:RO.nz,d};flash(B.position,3);popSnd(1);
      const sp=screenOf(YV.set(RO.x,by+r+1,RO.z));if(sp)floatAt(sp.x,sp.y,`KICK! +${fmt(whole)} popcorn`);if(r>2.2)toast('Huge snowball! Max bonus!')}}
  else{const f=Math.min(1,Math.max(0,(q-YPUSH)/(1-YPUSH))),dk=u.kick?u.kick.d:D1,d=dk+(D0-dk)*f;P2W(s,d,RO);
    o.position.set(RO.x,hAt(RO.x,RO.z)+Math.abs(Math.sin(t*5+k))*.1,RO.z);
    const cheer=u.kick&&u.kick.t<2.2;o.rotation.y=Math.atan2(RO.nx,RO.nz)+(cheer?0:Math.PI);arms.forEach((m,i)=>m.rotation.x=cheer?-2.8+Math.sin(t*10+i*3)*.3:Math.sin(t*5+k+i*Math.PI)*.5);
    if(u.kick){const K=u.kick;K.t+=dt;const e=Math.min(1,K.t/1.1);
      const tx=K.x-K.nx*(RIM+2),tz=K.z-K.nz*(RIM+2),ly=LEVEL[a]+K.r*.5;B.position.set(K.x+(tx-K.x)*e,K.y+(ly-K.y)*e+Math.sin(e*Math.PI)*9,K.z+(tz-K.z)*e);B.rotation.x-=dt*9;
      if(e>=1&&!u.done){u.done=true;B.visible=false;if(here)yetiBurst(B.position,true)}
      if(q<YPUSH)u.cyc=YPER*YPUSH}
    else if(!u.done){const g=Math.min(1,(q-YPUSH)/.13),r=2.6;P2W(s,D1-(1.15*o.scale.x+r)-g*(RIM-4),RO);const y0=hAt(RO.x,RO.z);B.position.set(RO.x,Math.max(LEVEL[a]+r*.5,(g<.25?y0+r*.92:y0+r*.92-(g-.25)*(g-.25)*60)),RO.z);B.rotation.x-=dt*3;
      if(g>=1){u.done=true;B.visible=false;if(here)yetiBurst(B.position,false)}}}}

// ---------- boot ----------
function bootState(x){S=norm(x);curA=Math.min(AREAS.length-1,S.pos?areaAt(S.pos.x,S.pos.z):0);if(curA>S.unlocked)curA=0;
  if(S.pos&&legal(S.pos.x,S.pos.z)){P.pos.set(S.pos.x,hAt(S.pos.x,S.pos.z),S.pos.z);P.yaw=S.pos.yaw}else{const x=FX(curA,2.5,0),z=FZ(curA,2.5,0);P.pos.set(x,hAt(x,z),z);P.yaw=frameYaw(curA)}
  curA=Math.min(AREAS.length-1,areaAt(P.pos.x,P.pos.z));applyWorld();onArea(curA);hud();startScreen()}
function veteran(old){if(!old||typeof old!=='object')return 0;const fill=+old.fill||0;return old.done?30:Math.min(25,5+Math.floor(Math.log10(fill+1)*2))}
setupRender();buildGrass();applyQ();
{let local=null;try{local=JSON.parse(localStorage.getItem(LS))}catch(e){}
 if(local)bootState(local);else{bootState(null);let old=null;try{old=JSON.parse(localStorage.getItem(OLDLS))}catch(e){}const v=veteran(old);if(v){S.gk=v;S.vet=v;S.vetNew=1;startScreen()}}}
frame();
(async()=>{const C=window.claude;
  if(C&&C.use){try{const wt=(p,ms)=>Promise.race([p,new Promise((_,j)=>setTimeout(()=>j(0),ms))]);const [d,u]=await wt(Promise.all([C.use('db').catch(()=>null),C.use('user').catch(()=>null)]),15000);db=d;if(u&&u.id)uid=await u.id().catch(()=>null);
    if(db&&uid){const snap=await wt(db.doc('data/users/'+uid+'/canyon3').get(),10000);
      if(snap.exists){const r=norm(snap.data());if(r.t>S.t&&!playing)bootState(snap.data())}
      else if(!S.vet&&S.areas[0].fill<1){try{const o=await wt(db.doc('data/users/'+uid+'/canyon').get(),8000);if(o.exists){const v=veteran(o.data());if(v){S.gk=v;S.vet=v;S.vetNew=1;startScreen()}}}catch(e){}}
      if(snap.exists||!(snap.metadata&&snap.metadata.fromCache))dbOK=true}}catch(e){}}
  loaded=true;$('saveNote').textContent=dbOK?'Your progress saves to your Claude account automatically.':'Your progress saves in this browser automatically.'})();
