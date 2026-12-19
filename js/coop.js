// ================= CO-OP: one shared canyon, everyone live =================
// The host's game is the real one: it keeps the save, runs the helpers and events,
// and checks every purchase. Guests mirror the host's canyon, pop with their own
// kernel bags, and send what they did through presence (absolute counters plus a
// numbered request list), so nothing is lost when a message drops.
(function(){
const KEYS=['pop','kpc','rad','bag','boots','price'];
const MAXG=3;
const num=x=>typeof x==='number'&&isFinite(x)?x:0;
const int=(x,lo,hi)=>Math.max(lo,Math.min(hi,Math.floor(num(x))));
const r2=x=>Math.round(x*100)/100;
const zeros=()=>AREAS.map(()=>0);
const PALETTE=['#2a7ad8','#2aa84a','#d87a1a','#8a3ad8','#d83a8a','#1aa8a8'];

let room=null,user=null,myPeer=null,myId=null,myColor='#e2362a',myName='';
let WEB=false,net=null,connecting=false,hostOpening=false,pendingJoin=null,joinFailed=false,rejoining=false,rejoinT=0;
const ls=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}};
let myNick=(ls('canyon-nick')||'').slice(0,16);
const cleanName=s=>typeof s==='string'?s.replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff]/g,'').trim().slice(0,16):'';
let hostPeer=null,lastHostSeen=0,joinT=0,lastHostPres=null;
let seq=0,queue=[];
let solo=null,soloPos=null;
let pubT=0,lastPubS='',lastPubAt=0;
const acks={};const known=new Set();
const prof={};let profBusy=false;
const AV=new Map();

// ---------- people ----------
const pidOf=p=>p.by||(p.presence&&typeof p.presence.id==='string'?p.presence.id:null);
function nameOf(p){if(!p)return'Your friend';if(p.sameTab)return myName||myNick||'You';const id=pidOf(p);return(id&&prof[id]&&prof[id].name)||cleanName(p.presence&&p.presence.nm)||'Your friend'}
function colorOf(p){const id=pidOf(p);if(p.sameTab)return myColor;if(id&&prof[id]&&prof[id].color)return prof[id].color;const pc=p.presence&&p.presence.co;if(typeof pc==='string'&&/^#[0-9a-f]{6}$/i.test(pc))return pc;let h=0;for(const c of p.peer)h=(h*31+c.charCodeAt(0))>>>0;return PALETTE[h%PALETTE.length]}
async function resolveNames(){if(!user||profBusy)return;const ids=[...new Set(room.peers().map(pidOf).filter(Boolean))].filter(id=>!prof[id]);if(!ids.length)return;profBusy=true;
  try{const ps=await user.profiles(ids);for(const id of ids)prof[id]=ps[id]||{name:'',color:''}}catch(e){}profBusy=false;AV.forEach(v=>v.nm=null);refreshUI()}

// ---------- shared helpers for the game ----------
function inMyGame(p){if(p.sameTab||p.kind!=='viewer'||!p.presence)return false;const r=p.presence;
  if(CO.role==='host')return r.r==='g'&&r.h===myPeer;
  if(CO.role==='guest')return p.peer===hostPeer||(r.r==='g'&&r.h===hostPeer);return false}
function guests(){if(!room||CO.role!=='host')return[];return room.peers().filter(p=>inMyGame(p)).slice(0,MAXG)}
CO.guestLive=()=>guests().some(p=>p.presence.lv===1&&Date.now()-p.updatedAt<12000);
CO.areas=a=>{const s=new Set([a]);for(const p of guests())if(p.presence.lv===1)s.add(int(p.presence.ca,0,S.unlocked));return[...s]};
CO.req=r=>{if(CO.role!=='guest')return;r.s=++seq;queue.push(r);if(queue.length>16)queue.shift();pub(true)};

// ---------- presence ----------
function liveNow(){return playing&&$('pause').hidden&&!ended&&!document.hidden?1:0}
function base(){const b=beam.visible&&target&&target.p;return{x:r2(P.pos.x),y:r2(P.pos.y),z:r2(P.pos.z),yw:r2(P.yaw),pt:r2(P.pitch),mv:r2(Math.hypot(P.vel.x,P.vel.z)),
  tm:AREAS[curA].toolModel[A_().L.pop],ai:b?[r2(b.x),r2(b.y),r2(b.z)]:0,ca:curA,rd:rideType()||0,lv:liveNow(),hy:Math.round(HY.v*100)/100,hb:Math.floor(Date.now()/3000),id:myId,nm:WEB?myNick||null:null,co:WEB?myColor:null}}
function hostState(){const ack={};for(const g of guests()){const a=acks[g.peer];if(a)ack[g.peer]=[a.p,a.m,a.s]}
  return{gk:S.gk,pk:S.perks,un:S.unlocked,en:S.ended?1:0,b:Math.round(BUFF.butter*10)/10,t:Math.floor(S.time),g:EV.gold,tn:torn.visible?[r2(torn.position.x),r2(torn.position.z)]:0,
    a:S.areas.map(s=>[Math.floor(s.fill),Math.floor(s.money*100)/100,KEYS.map(k=>s.L[k]),s.own,s.hu,s.miles,s.done?1:0,s.found,s.entered?1:0,s.pj]),ack,hy:Math.round(hypeLvl()*100)/100}}
function pub(force){if(!room)return;const now=performance.now();if(!force&&now-pubT<66)return;pubT=now;let o;
  if(CO.role==='host')o=Object.assign(base(),{r:'h',st:hostState(),h:null,C:null,q:null});
  else if(CO.role==='guest')o=Object.assign(base(),{r:'g',h:hostPeer,C:[CO.C.p,CO.C.m],q:queue,st:null});
  else o={r:0,st:null,h:null,C:null,q:null,ai:0,lv:0,id:myId,nm:WEB?myNick||null:null,co:WEB?myColor:null};
  const s=JSON.stringify(o);if(s===lastPubS&&now-lastPubAt<4000)return;lastPubS=s;lastPubAt=now;room.presence(o).catch(()=>{})}
CO.pub=pub;
addEventListener('blur',()=>setTimeout(()=>pub(true),0));
addEventListener('visibilitychange',()=>setTimeout(()=>pub(true),0));

// ---------- website co-op: direct player-to-player connections (PeerJS) ----------
// The host relays everyone's presence to everyone, so it looks just like a room.
function loadPeerJS(){return new Promise((res,rej)=>{if(window.Peer)return res();const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/peerjs@1.5.5/dist/peerjs.min.js';s.onload=res;s.onerror=()=>rej(new Error('load'));document.head.appendChild(s)})}
const rid=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),b=>'abcdefghijkmnpqrstuvwxyz23456789'[b%32]).join('');
const strip=o=>{const c={};for(const k in o)if(o[k]!==null&&o[k]!==undefined)c[k]=o[k];return c};
async function makeNet(mode,hostId){await loadPeerJS();
  const A={id:null,mine:{},map:new Map(),subs:[],conns:new Map(),snap:Object.freeze([]),bT:0,bQ:null,dead:false};
  const rebuild=()=>{A.snap=Object.freeze([...A.map.entries()].map(([id,e])=>e.obj||(e.obj=Object.freeze({peer:id,by:null,isMe:id===A.id,sameTab:id===A.id,kind:'viewer',guest:false,presence:e.presence,updatedAt:e.updatedAt}))));A.subs.forEach(f=>{try{f({peers:A.snap,joined:[],left:[],updated:[]})}catch(e){}})};
  const setP=(id,pr,at)=>{A.map.set(id,{presence:pr,updatedAt:at||Date.now()})};
  const sendAll=()=>{const ps=[...A.map.entries()].map(([id,e])=>[id,e.presence,e.updatedAt]);for(const c of A.conns.values())if(c.open)try{c.send({t:'all',ps})}catch(e){}};
  const bcast=()=>{if(A.bQ)return;const wait=Math.max(0,50-(performance.now()-A.bT));A.bQ=setTimeout(()=>{A.bQ=null;A.bT=performance.now();sendAll()},wait)};
  A.presence=o=>{A.mine=strip(o);if(A.id){setP(A.id,A.mine);rebuild();if(mode==='host')bcast();else{const c=A.conns.get(hostId);if(c&&c.open)try{c.send({t:'p',p:A.mine})}catch(e){}}}return Promise.resolve()};
  A.peers=()=>A.snap;A.onPeers=(f)=>{A.subs.push(f);setTimeout(()=>f({peers:A.snap,joined:A.snap,left:[],updated:[]}),0);return()=>{A.subs=A.subs.filter(x=>x!==f)}};
  A.connected=()=>!A.dead;A.status=()=>'live';A.close=()=>{A.dead=true;clearInterval(A.watch);clearInterval(A.keep);try{A.peer.destroy()}catch(e){}A.map.clear();rebuild()};
  const open=id=>new Promise((res,rej)=>{const pr=new Peer(id,Object.assign({debug:0},window.PEER_OPTS||{}));A.peer=pr;let done=false;const to=setTimeout(()=>{if(!done){done=true;try{pr.destroy()}catch(e){}rej(new Error('timeout'))}},15000);
    pr.on('open',pid=>{if(done)return;done=true;clearTimeout(to);A.id=pid;setP(pid,A.mine);rebuild();res(pr)});
    pr.on('error',e=>{if(!done){done=true;clearTimeout(to);try{pr.destroy()}catch(x){}rej(e)}});
    pr.on('disconnected',()=>{if(!A.dead)setTimeout(()=>{try{if(!A.dead&&pr.disconnected&&!pr.destroyed)pr.reconnect()}catch(e){}},1500)})});
  if(mode==='host'){let pid=ls('canyon-host-id');if(!/^ptcf-[a-z0-9]{10}$/.test(pid||'')){pid='ptcf-'+rid(10);ls('canyon-host-id',pid)}
    let pr;try{pr=await open(pid)}catch(e){if(e&&e.type==='unavailable-id'){pid='ptcf-'+rid(10);ls('canyon-host-id',pid);pr=await open(pid)}else throw e}
    // stay findable: if the matchmaking connection drops, keep trying to get it back
    A.pid=pid;A.watch=setInterval(()=>{if(A.dead)return;const pe=A.peer;try{if(pe.destroyed){open(A.pid).then(np=>wire(np)).catch(()=>{})}else if(pe.disconnected)pe.reconnect()}catch(e){}
      // friends who vanished without saying goodbye (closed laptop, crashed browser)
      const now=Date.now();for(const [id,c] of A.conns)if(now-(c._seen||now)>30000){try{c.close()}catch(e){}A.conns.delete(id);A.map.delete(id);rebuild();bcast()}},5000);
    A.status=()=>A.peer&&!A.peer.disconnected&&!A.peer.destroyed?'live':'reconnecting';
    const wire=pr=>{pr.on('connection',c=>{c._seen=Date.now();c.on('open',()=>{const now=Date.now();if(A.conns.size>=MAXG)for(const [id,o] of A.conns)if(now-(o._seen||now)>15000){try{o.close()}catch(e){}A.conns.delete(id);A.map.delete(id)}
      if(A.conns.size>=MAXG){try{c.send({t:'full'})}catch(e){}setTimeout(()=>c.close(),500);return}A.conns.set(c.peer,c);sendAll()});
      c.on('data',d=>{c._seen=Date.now();if(!d||typeof d!=='object'||d.t!=='p'||!d.p||typeof d.p!=='object'||!A.conns.has(c.peer))return;if(JSON.stringify(d.p).length>6000)return;setP(c.peer,d.p);rebuild();bcast()});
      c.on('close',()=>{if(A.conns.get(c.peer)===c){A.conns.delete(c.peer);A.map.delete(c.peer);rebuild();bcast()}});c.on('error',()=>{})})};wire(pr)}
  else{await open(undefined);await new Promise((res,rej)=>{const c=A.peer.connect(hostId,{reliable:true,serialization:'json'});let done=false;
      const to=setTimeout(()=>{if(!done){done=true;rej(new Error('timeout'))}},15000);A.peer.on('error',e=>{if(!done&&e&&e.type==='peer-unavailable'){done=true;clearTimeout(to);rej(e)}});
      c.on('open',()=>{if(done)return;done=true;clearTimeout(to);A.conns.set(hostId,c);try{c.send({t:'p',p:A.mine})}catch(e){}A.keep=setInterval(()=>{if(c.open)try{c.send({t:'p',p:A.mine})}catch(e){}},8000);res()});
      c.on('data',d=>{if(!d||typeof d!=='object')return;if(d.t==='full'){toast('That canyon is full (4 players).');return}if(d.t!=='all'||!Array.isArray(d.ps))return;
        const keep=A.map.get(A.id);A.map.clear();for(const x of d.ps){if(!Array.isArray(x)||typeof x[0]!=='string'||!x[1]||typeof x[1]!=='object'||x[0]===A.id)continue;A.map.set(x[0],{presence:x[1],updatedAt:Date.now()})}A.map.set(A.id,keep||{presence:A.mine,updatedAt:Date.now()});rebuild()});
      c.on('close',()=>{for(const k of [...A.map.keys()])if(k!==A.id)A.map.delete(k);rebuild()});c.on('error',()=>{})})}
  return A}
function attach(n){net=n;room=n;myPeer=n.id;room.onPeers(peersChanged,()=>{});pub(true)}
function webErr(e){const t=e&&e.type;return t==='peer-unavailable'?'That game isn\u2019t open right now. Ask your friend to host again and send the link.':t==='browser-incompatible'?'This browser can\u2019t do co-op. Try Chrome, Edge or Firefox.':'Couldn\u2019t connect. Check your internet and try again.'}
const inviteUrl=()=>net&&net.id?location.origin+location.pathname+'?join='+net.id:'';

// ---------- host: take in what guests did ----------
function describe(r,m){if(r.k==='perk')return'bought a perk: '+m;const A=AREAS[r.a],st=S.areas[r.a];
  if(r.k==='up'){const names=r.key==='pop'?A.tools:BASE[r.key].names;return'upgraded to '+names[st.L[r.key]]}
  if(r.k==='proj')return'built '+A.projects[r.i][0]+'!';if(r.k==='help')return'hired a '+A.helpers[r.i][0].toLowerCase();if(r.k==='hup')return'bought '+A.helpers[r.i][0]+': '+BASE.hupNames[st.hu[r.i]-1];return'bought something'}
function hostApply(r,p){const who=nameOf(p);
  if(r.k==='gold'){if(EV.gold>=0)goldFor(who)}
  else if(r.k==='torn'){torn.visible=false}
  else if(r.k==='find'){const f=FINDS.find(x=>x.a===r.a&&x.i===r.i);if(f&&r.a<=S.unlocked)collect(f,who)}
  else if(r.k==='enter'){const a=r.a;if(Number.isInteger(a)&&a>=0&&a<=S.unlocked){const st=S.areas[a];if(!st.entered){st.entered=true;st.money+=headStart(a);dirty=true}}}
  else if(['perk','up','help','hup','proj'].includes(r.k)){const q={k:r.k,a:Number.isInteger(r.a)?r.a:-1,id:String(r.id||''),key:String(r.key||''),i:r.i};const m=doBuy(q);
    if(m!==null){toast(`${who} ${describe(q,m)}`);dirty=true;if(shopOpen)drawShop()}}}
function hostProcess(){for(const p of guests()){const g=p.presence;const ak=acks[p.peer]||(acks[p.peer]={p:zeros(),m:zeros(),s:0});
    const C=Array.isArray(g.C)?g.C:[];
    AREAS.forEach((A,a)=>{if(a>S.unlocked)return;const cp=num((C[0]||[])[a]),cm=num((C[1]||[])[a]);
      if(cp>ak.p[a]){S.areas[a].fill+=cp-ak.p[a];ak.p[a]=cp;dirty=true}if(cm>ak.m[a]){S.areas[a].money+=cm-ak.m[a];ak.m[a]=cm;dirty=true}});
    const q=Array.isArray(g.q)?g.q.filter(x=>x&&typeof x==='object').sort((x,y)=>num(x.s)-num(y.s)):[];
    for(const r of q){const s=num(r.s);if(s<=ak.s)continue;ak.s=s;hostApply(r,p)}}}

// ---------- guest: mirror the host's canyon ----------
function mirror(h){if(!h||typeof h!=='object'||!Array.isArray(h.a))return;
  const prev={un:S.unlocked,en:S.ended,miles:S.areas.map(s=>s.miles),done:S.areas.map(s=>s.done),found:S.areas.map(s=>s.found.length),
    own:S.areas.map(s=>s.own.join()+'|'+s.hu.join()),pop:S.areas.map(s=>s.L.pop),shop:JSON.stringify([S.gk,S.perks,S.areas.map(s=>[s.L,s.own,s.hu])])};
  S.gk=num(h.gk);const pk={};if(h.pk&&typeof h.pk==='object')PERKS.forEach(p=>{const v=int(h.pk[p.id],0,p.max);if(v)pk[p.id]=v});S.perks=pk;
  S.unlocked=int(h.un,0,AREAS.length-1);S.ended=!!h.en;S.time=num(h.t);BUFF.butter=Math.max(0,num(h.b));
  const ak=(h.ack&&Array.isArray(h.ack[myPeer]))?h.ack[myPeer]:[[],[],0];
  AREAS.forEach((A,a)=>{const x=h.a[a];if(!Array.isArray(x))return;const s=S.areas[a];
    s.fill=num(x[0])+Math.max(0,CO.C.p[a]-num((ak[0]||[])[a]));s.money=num(x[1])+Math.max(0,CO.C.m[a]-num((ak[1]||[])[a]));
    KEYS.forEach((k,i)=>s.L[k]=int((x[2]||[])[i],0,BASE[k].val.length-1));
    s.own=s.own.map((_,i)=>int((x[3]||[])[i],0,1e6));s.hu=s.hu.map((_,i)=>int((x[4]||[])[i],0,3));
    s.miles=int(x[5],0,A.miles.length);s.done=!!x[6];s.found=Array.isArray(x[7])?x[7].filter(i=>Number.isInteger(i)&&i>=0&&i<A.finds.items.length):[];s.entered=!!x[8];s.pj=int(x[9],0,A.projects.length)});HY.team=Math.max(0,Math.min(1,num(h.hy)));
  // queue: drop what the host has handled
  const done=num(ak[2]);queue=queue.filter(r=>r.s>done);
  if(!CO.synced){CO.synced=true;firstSync();events2(h);return}
  const prevOwn=prev.own.map(x=>x.split('|')[0].split(',').map(Number));if(S.areas.some((s,a)=>s.own.join()+'|'+s.hu.join()!==prev.own[a])){syncHelpers();S.areas.forEach((s,a)=>s.own.forEach((n,i)=>{if(evoStage(n)>evoStage(prevOwn[a][i]||0))evoParty(a,i)}))}
  if(S.areas[curA].L.pop!==prev.pop[curA]){toolKey='';equip()}
  AREAS.forEach((A,a)=>{const s=S.areas[a];
    for(let i=prev.miles[a];i<s.miles;i++){const m=A.miles[i];banner(m.t,m.s,2);fanfare();if(m.fx==='balloon')balloonLift()}
    if(s.done&&!prev.done[a]&&a+1<AREAS.length){banner(`${A.name}: FULL!`,`The rockslide is clearing. The ${AREAS[a+1].name} are open. Follow the rim south.`,A.gk);boom()}
    if(s.found.length!==prev.found[a])FINDS.forEach(f=>{if(f.a===a&&s.found.includes(f.i))f.g.visible=false})});
  if(S.unlocked>prev.un&&slide.on){slide.t=0;slide.rocks.forEach(r=>r.userData.v.set((Math.random()-.5)*14-10,8+Math.random()*10,(Math.random()-.5)*10))}
  if(S.ended&&!prev.en&&!ended)startEnding();
  if(shopOpen&&JSON.stringify([S.gk,S.perks,S.areas.map(s=>[s.L,s.own,s.hu])])!==prev.shop)drawShop();
  events2(h)}
function events2(h){
  const g=Number.isInteger(h.g)&&h.g>=0&&h.g<CORN.length?h.g:-1;
  if(g<0){if(EV.gold>=0)endGold();CO.goldTaken=-1}
  else if(EV.gold>=0&&(EV.gold!==g||CORN[EV.gold].a!==curA))endGold();
  if(g>=0&&g!==CO.goldTaken&&EV.gold!==g&&CORN[g].a===curA){EV.gold=g;const c=CORN[g];c.ready=1;goldCob.position.set(c.cx,c.cy,c.cz);goldCob.rotation.y=c.ry;goldCob.visible=true;c.grow=.001;setCob(c)}
  if(Array.isArray(h.tn)){if(!CO.tornTaken){const x=num(h.tn[0]),z=num(h.tn[1]);if(!torn.visible)ding(true);torn.visible=true;torn.position.set(x,hAt(x,z),z)}}
  else{torn.visible=false;CO.tornTaken=0}}
function firstSync(){const hp=room.peers().find(p=>p.peer===hostPeer);const h=hp&&hp.presence;
  let x=num(h&&h.x),z=num(h&&h.z);for(let i=0;i<12;i++){const an=i*.9,tx=x+Math.cos(an)*2.5,tz=z+Math.sin(an)*2.5;if(legal(tx,tz)){x=tx;z=tz;break}}
  if(!legal(x,z)){x=APX[0]+2.5;z=AZ[0]}
  P.pos.set(x,hAt(x,z),z);P.yaw=num(h&&h.yw);P.vel.set(0,0,0);curA=areaAt(z);
  applyWorld();onArea(curA);hud();
  banner(`You joined ${nameOf(hp)}\u2019s canyon!`,'Everything you pop, earn and buy goes into the shared canyon.');fanfare()}

// ---------- join, leave, host ----------
function resetLocal(){for(const k in BUFF)BUFF[k]=0;endGold();torn.visible=false;ended=false;endT=-1;giant.visible=false;$('ending').hidden=true}
function joinHost(peer){if(!room||CO.role)return;save();
  solo=JSON.parse(JSON.stringify(S));soloPos={x:P.pos.x,z:P.pos.z,yaw:P.yaw};
  CO.role='guest';hostPeer=peer;CO.synced=false;CO.C={p:zeros(),m:zeros()};queue=[];seq=0;CO.goldTaken=-1;CO.tornTaken=0;joinT=performance.now();lastHostSeen=performance.now();lastHostPres=null;
  S=fresh();resetLocal();pub(true);refreshUI();
  if(!playing)$('play').click();else{$('pause').hidden=true;lockPointer()}}
function leaveGame(msg){if(CO.role!=='guest')return;CO.role=null;hostPeer=null;CO.synced=false;queue=[];
  if(WEB){if(net)net.close();net=null;room=null;try{history.replaceState(null,'',location.pathname)}catch(e){}}
  S=solo?norm(solo):fresh();solo=null;resetLocal();
  if(soloPos&&legal(soloPos.x,soloPos.z)){P.pos.set(soloPos.x,hAt(soloPos.x,soloPos.z),soloPos.z);P.yaw=soloPos.yaw}else P.pos.set(APX[0]+2.5,hAt(APX[0]+2.5,AZ[0]),AZ[0]);
  P.vel.set(0,0,0);curA=areaAt(P.pos.z);applyWorld();onArea(curA);hud();clearAvatars();pub(true);refreshUI();
  banner('Back in your own canyon',msg||'Your save was waiting for you, right where you left it.')}
async function setHostWeb(on){if(on){if(CO.role||hostOpening)return;if(net){net.close();net=null;room=null}hostOpening=true;refreshUI();if(!playing)$('play').click();
    try{const n=await makeNet('host');attach(n);CO.role='host';pub(true);toast('Your canyon is open! Press Esc for the invite link to send your friends.');ding(true)}catch(e){toast(webErr(e))}hostOpening=false;refreshUI();return}
  if(CO.role!=='host')return;CO.role=null;for(const k in acks)delete acks[k];known.clear();clearAvatars();if(net)net.close();net=null;room=null;refreshUI()}
function setHost(on){if(WEB)return setHostWeb(on);if(!room)return;if(on&&CO.role)return;if(!on&&CO.role!=='host')return;CO.role=on?'host':null;if(!on){for(const k in acks)delete acks[k];known.clear();clearAvatars()}pub(true);refreshUI();
  if(on)toast('Your canyon is open. Friends you\u2019ve shared the game with can join from their start screen.')}
CO.join=joinHost;CO.leave=leaveGame;CO.host=setHost;

// ---------- avatars ----------
function tagTex(name,color){const c=document.createElement('canvas');c.width=512;c.height=112;const x=c.getContext('2d');x.font='900 52px Nunito,sans-serif';const w=Math.min(500,x.measureText(name).width+96);
  x.fillStyle='rgba(42,20,8,.85)';x.beginPath();const l=(512-w)/2;x.roundRect?x.roundRect(l,14,w,84,40):x.rect(l,14,w,84);x.fill();x.fillStyle=color;x.beginPath();x.arc(l+44,56,16,0,7);x.fill();
  x.fillStyle='#fff';x.textBaseline='middle';x.fillText(name,l+72,58,w-90);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;return t}
function avatar(p){let v=AV.get(p.peer);if(v)return v;let hex=0x2a7ad8;try{hex=new T.Color(colorOf(p)).getHex()}catch(e){}
  const g=makeChar(STD(hex,{roughness:.5}));scene.add(g);const tag=new T.Sprite(new T.SpriteMaterial({transparent:true,depthWrite:false,fog:false}));tag.position.y=4.6;tag.scale.set(4.4,.96,1);g.add(tag);
  const bm=new T.Mesh(beam.geometry,beam.material.clone());bm.visible=false;bm.frustumCulled=false;scene.add(bm);
  const pr=p.presence;v={g,tag,bm,tk:-1,tool:null,nm:null,pos:new T.Vector3(num(pr.x),num(pr.y),num(pr.z)),yaw:num(pr.yw),walk:0,pv:0};g.position.copy(v.pos);AV.set(p.peer,v);return v}
function dropAvatar(k){const v=AV.get(k);if(!v)return;scene.remove(v.g);if(v.rg)scene.remove(v.rg);scene.remove(v.bm);if(v.tag.material.map)v.tag.material.map.dispose();AV.delete(k)}
function clearAvatars(){[...AV.keys()].forEach(dropAvatar)}
const tv=new T.Vector3(),tq=new T.Vector3(),UP=new T.Vector3(0,1,0);
function avatars(dt){if(!room||!CO.role){if(AV.size)clearAvatars();return}const seen=new Set();
  for(const p of room.peers()){if(!inMyGame(p))continue;const pr=p.presence;if(typeof pr.x!=='number')continue;seen.add(p.peer);const v=avatar(p);
    tv.set(num(pr.x),num(pr.y),num(pr.z));if(v.pos.distanceTo(tv)>20)v.pos.copy(tv);else v.pos.lerp(tv,Math.min(1,dt*12));v.g.position.copy(v.pos);
    const rd=typeof pr.rd==='string'&&Object.prototype.hasOwnProperty.call(RIDES,pr.rd)?pr.rd:0;if(v.rd!==rd){if(v.rg)scene.remove(v.rg);v.rg=rd?RIDES[rd]():null;if(v.rg)scene.add(v.rg);v.rd=rd}
    if(v.rg){v.rg.position.copy(v.pos);v.rg.rotation.y=v.yaw;v.g.position.y+=v.rg.userData.seat;const U=v.rg.userData;if(U.wheels)U.wheels.forEach(w=>w.rotation.x-=num(pr.mv)*dt*2.6);if(U.flames)U.flames.forEach(f=>f.scale.set(1,.5+Math.min(1,num(pr.mv)/10)*.9,1))}
    let dy=num(pr.yw)-v.yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));v.yaw+=dy*Math.min(1,dt*12);v.g.rotation.y=v.yaw;
    const mv=num(pr.mv);v.walk+=mv*dt*1.6;const sw=v.rg?0:Math.sin(v.walk*2)*Math.min(1,mv/3);v.g.userData.legs.forEach((l,i)=>l.rotation.x=v.rg?-1.3:(i?-1:1)*sw*.6);v.g.userData.armL.rotation.x=-sw*.5;
    v.g.userData.arm.rotation.x=Math.PI/2+num(pr.pt);
    const k=Number.isInteger(pr.tm)&&TOOLFX[pr.tm]?pr.tm:0;if(v.tk!==k){if(v.tool)v.g.userData.hand.remove(v.tool);v.tool=makeTool(k);v.tool.scale.setScalar(.9);v.tool.rotation.set(-Math.PI/2,0,0);v.g.userData.hand.add(v.tool);v.tk=k}
    const nm=nameOf(p)+(p.peer===hostPeer?' \u00b7 host':'')+(pr.lv===1?'':' \u00b7 away');if(v.nm!==nm){v.nm=nm;if(v.tag.material.map)v.tag.material.map.dispose();v.tag.material.map=tagTex(nm,colorOf(p));v.tag.material.needsUpdate=true}
    const ai=Array.isArray(pr.ai)?pr.ai:null;v.bm.visible=!!ai;
    if(ai){tq.set(num(ai[0]),num(ai[1]),num(ai[2]));v.g.updateMatrixWorld(true);v.tool.userData.tip.getWorldPosition(tv);const fx=TOOLFX[k];if(fx.sky)tv.set(tq.x+8,tq.y+160,tq.z-10);
      v.bm.position.copy(tv).lerp(tq,.5);const w=fx.sky?fx.w:fx.w;v.bm.scale.set(w,tv.distanceTo(tq),w);v.bm.quaternion.setFromUnitVectors(UP,tmp2.copy(tq).sub(tv).normalize());v.bm.material.color.setRGB(...fx.c);v.bm.material.opacity=fx.o+Math.sin(t*30)*.05;
      v.pv+=dt*14;while(v.pv>=1){v.pv--;spawnPop(tmp.set(tq.x+(Math.random()-.5)*1.2,tq.y+(Math.random()-.5)*1.2,tq.z+(Math.random()-.5)*1.2),new T.Vector3((Math.random()-.5)*4,1+Math.random()*4,(Math.random()-.5)*4),1,true)}
      if(Math.random()<dt*8&&P.pos.distanceTo(tq)<30)popSnd(.35)}}
  for(const k of [...AV.keys()])if(!seen.has(k))dropAvatar(k)}

// ---------- the per-frame hook ----------
CO.tick=(dt)=>{if(!room){HY.team=0;return}
  if(CO.role==='host'){hostProcess();HY.team=guests().reduce((m,p)=>p.presence.lv===1?Math.max(m,Math.min(1,Math.max(0,num(p.presence.hy)))):m,0)}
  if(!CO.role)HY.team=0;
  if(CO.role==='guest'){const hp=room.peers().find(p=>p.peer===hostPeer);const ok=hp&&hp.presence&&hp.presence.r==='h';const now=performance.now();
    if(ok){lastHostSeen=now;if(hp.presence!==lastHostPres){lastHostPres=hp.presence;mirror(hp.presence.st)}}
    else if(WEB&&CO.synced&&now-lastHostSeen>3500&&now-lastHostSeen<30000){if(!rejoining&&now-rejoinT>5000){rejoining=true;rejoinT=now;toast('Lost the connection to your friend. Reconnecting\u2026');
        makeNet('guest',hostPeer).then(n=>{if(CO.role!=='guest'){n.close();return}const old=net;attach(n);if(old)old.close();CO.C={p:zeros(),m:zeros()};queue=[];seq=0;lastHostSeen=performance.now();lastHostPres=null;toast('Back in!');rejoining=false},()=>{rejoining=false})}}
    else if(now-lastHostSeen>(WEB&&CO.synced?30000:CO.synced?7000:9000)){leaveGame(CO.synced?'Your friend stopped hosting, so you\u2019re back in your own canyon.':'Couldn\u2019t reach that game, so you\u2019re back in your own canyon.');return}}
  avatars(dt);pub(false)};
// keep a host's canyon running while their tab is hidden but friends are still playing
setInterval(()=>{if(!document.hidden||!room||CO.role!=='host')return;hostProcess();
  if(CO.guestLive()&&!ended&&!S.ended){for(const a of CO.areas(curA)){const ar=autoRate(a);if(ar>0){S.areas[a].fill+=ar;S.areas[a].money+=ar*price(a);dirty=true}}S.time+=1;for(const k in BUFF)if(BUFF[k]>0)BUFF[k]=Math.max(0,BUFF[k]-1)}
  hud();pub(true)},1000);

// ---------- screens ----------
function pctOf(st){try{const a=int(st.un,0,AREAS.length-1),f=num(st.a[a][0]);return{a,p:pvOf(f,a)}}catch(e){return{a:0,p:0}}}
function hostRows(el){el.textContent='';if(WEB&&connecting){const m=document.createElement('p');m.className='muted';m.textContent='Connecting to your friend\u2019s game\u2026';el.appendChild(m);return}
  if(!room){if(WEB){const m=document.createElement('p');m.className='muted';m.textContent=joinFailed?'Couldn\u2019t reach your friend\u2019s game. Make sure they\u2019re hosting right now, then try again.':'Got an invite link from a friend? Open it and their canyon shows up here.';el.appendChild(m);
      if(joinFailed&&pendingJoin){const b=document.createElement('button');b.className='ghost';b.textContent='Try again';b.addEventListener('click',()=>tryJoin(pendingJoin));el.appendChild(b)}}return}const hosts=room.peers().filter(p=>!p.isMe&&p.kind==='viewer'&&p.presence&&p.presence.r==='h'&&p.presence.st);
  if(!hosts.length){const m=document.createElement('p');m.className='muted';m.textContent=WEB?'Got an invite link from a friend? Open it and their canyon shows up here.':'Nobody is hosting right now. When a friend hosts, their canyon shows up here.';el.appendChild(m);return}
  for(const p of hosts){const row=document.createElement('div');row.className='hostrow';const img=document.createElement('img');img.alt='';const id=pidOf(p);img.src=(id&&prof[id]&&prof[id].avatarUrl)||'data:,';if(!(id&&prof[id]&&prof[id].avatarUrl))img.style.background=colorOf(p);
    const sp=document.createElement('span');const {a,p:pc}=pctOf(p.presence.st);const n=room.peers().filter(q=>q.presence&&q.presence.r==='g'&&q.presence.h===p.peer).length;
    sp.textContent=`${nameOf(p)}\u2019s canyon`;const sm=document.createElement('small');sm.textContent=`${AREAS[a].name} \u00b7 ${fmtPct(pc)}% full \u00b7 ${n+1} playing`;sp.appendChild(sm);
    const b=document.createElement('button');b.className='cta';const full=n>=MAXG;b.textContent=full?'Full':CO.role==='guest'&&hostPeer===p.peer?'Joined':'Join';b.disabled=full||!!CO.role;b.addEventListener('click',()=>joinHost(p.peer));
    row.append(img,sp,b);el.appendChild(row)}}
function refreshUI(){if(!room&&!WEB)return;$('coopStart').hidden=false;$('coopPause').hidden=false;
  $('nickRow').hidden=!WEB;const inv=WEB&&CO.role==='host'&&inviteUrl();$('invite').hidden=!inv;if(inv&&$('inviteUrl').value!==inv)$('inviteUrl').value=inv;
  hostRows($('hostList'));
  const hb=$('hostBtn');hb.setAttribute('aria-pressed',CO.role==='host');hb.textContent=hostOpening?'Opening your canyon\u2026':CO.role==='host'?'Hosting: your canyon is open':'Host co-op in my canyon';hb.disabled=CO.role==='guest';
  const guest=CO.role==='guest',host=CO.role==='host';
  $('reset').hidden=guest||host;$('newFromStart').hidden=$('newFromStart').hidden||guest;$('newGame').hidden=guest;
  $('pauseSave').textContent=guest?'You\u2019re playing in a friend\u2019s canyon. Your own save is safe and waiting for you.':'Your game is saved. Close the tab any time and pick up right here.';
  const hp=guest?room.peers().find(p=>p.peer===hostPeer):null;
  $('coopPauseTxt').textContent=guest?`You\u2019re in ${nameOf(hp)}\u2019s canyon.`:host?`You\u2019re hosting. ${guests().length?guests().map(nameOf).join(', ')+' joined.':WEB?'Send your friends the invite link below.':'Nobody has joined yet.'}${WEB&&net&&net.status&&net.status()!=='live'?' Reconnecting so new friends can find you\u2026':''}`:'Open your canyon so a friend can join, or join a friend who is hosting.';
  $('coopPauseBtn').textContent=guest?'Leave and go back to my canyon':host?'Stop hosting':'Host co-op in my canyon';
  let pl=$('hostListP');if(!pl){pl=document.createElement('div');pl.className='hosts';pl.id='hostListP';$('coopPause').insertBefore(pl,$('coopPause').lastElementChild)}if(!CO.role)hostRows(pl);else pl.textContent='';
  // HUD panel
  const hud=$('coopHud');if(!CO.role){hud.hidden=true;return}hud.hidden=false;hud.textContent='';const tl=document.createElement('b');tl.textContent=host?'Co-op \u00b7 hosting':'Co-op';hud.appendChild(tl);
  const me={sameTab:true,peer:myPeer||'me'};const list=[me,...room.peers().filter(inMyGame)];
  for(const p of list){const d=document.createElement('div');const i=document.createElement('i');i.style.background=colorOf(p);const s=document.createElement('span');
    const isHost=(host&&p.sameTab)||(guest&&p.peer===hostPeer);s.textContent=(p.sameTab?((myName||myNick)?(myName||myNick)+' (you)':'You'):nameOf(p))+(isHost?' \u00b7 host':'');d.append(i,s);
    if(!p.sameTab&&p.presence){const e=document.createElement('em');const ca=int(p.presence.ca,0,AREAS.length-1);e.textContent=p.presence.lv!==1?'away':ca!==curA?AREAS[ca].name:'';if(e.textContent)d.appendChild(e)}hud.appendChild(d)}}
$('hostBtn').addEventListener('click',()=>{if(CO.role==='host')setHost(false);else{setHost(true);if(!playing)$('play').click()}});
$('coopPauseBtn').addEventListener('click',()=>{if(CO.role==='guest')leaveGame();else if(CO.role==='host')setHost(false);else setHost(true)});

function peersChanged(ch){const me=ch.peers.find(p=>p.sameTab);if(me)myPeer=me.peer;
  if(CO.role==='host'){const now=new Set(guests().map(p=>p.peer));for(const k of now)if(!known.has(k)){known.add(k);const p=ch.peers.find(q=>q.peer===k);toast(`${nameOf(p)} joined your canyon!`);ding(true)}
    for(const k of [...known])if(!now.has(k)){known.delete(k);delete acks[k];toast('A friend left your canyon.')}}
  resolveNames();refreshUI()}
let uiT2=0;setInterval(()=>{if((room||WEB)&&(!$('start').hidden||!$('pause').hidden||CO.role)){uiT2++;refreshUI()}},1500);

// ---------- connect ----------
function startWeb(){WEB=true;let c=ls('canyon-color');if(!/^#[0-9a-f]{6}$/i.test(c||'')){c=PALETTE[Math.floor(Math.random()*PALETTE.length)];ls('canyon-color',c)}myColor=c;
  $('nick').value=myNick;$('nick').addEventListener('input',()=>{myNick=cleanName($('nick').value);ls('canyon-nick',myNick);AV.forEach(v=>v.nm=null);pub(true)});
  $('copyInvite').addEventListener('click',()=>{const u=inviteUrl();if(!u)return;const ok=()=>{$('copyInvite').textContent='Copied!';setTimeout(()=>$('copyInvite').textContent='Copy link',1800)};
    if(navigator.clipboard)navigator.clipboard.writeText(u).then(ok,()=>{$('inviteUrl').select();document.execCommand('copy');ok()});else{$('inviteUrl').select();document.execCommand('copy');ok()}});
  $('saveNote').textContent='Your progress saves in this browser automatically.';refreshUI();
  const j=new URLSearchParams(location.search).get('join');
  if(j&&/^ptcf-[a-z0-9]{6,20}$/.test(j)){pendingJoin=j;tryJoin(j)}}
function tryJoin(j){if(connecting)return;connecting=true;joinFailed=false;refreshUI();makeNet('guest',j).then(n=>{connecting=false;attach(n);refreshUI()},e=>{connecting=false;joinFailed=true;refreshUI();toast(webErr(e))})}
(async()=>{const C=window.claude;if(!C||!C.use){startWeb();return}let r=null;try{r=await C.use('room')}catch(e){}if(!r)return;room=r;
  try{user=await C.use('user')}catch(e){}
  if(user){try{const me=await user.me();myId=me.id;myColor=me.color||myColor;myName=me.name||''}catch(e){}}
  room.onPeers(peersChanged,()=>{room=null;if(CO.role==='guest')leaveGame('The co-op connection ended.');CO.role=null;$('coopStart').hidden=true;$('coopPause').hidden=true;$('coopHud').hidden=true;clearAvatars()});
  pub(true);refreshUI()})();
})();
