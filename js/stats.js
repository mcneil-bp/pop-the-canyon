// ---------- stats & trophies ----------
// Personal stats (ST) and trophies are kept per player in this browser, so a co-op guest earns their own.
const allSt=()=>S.areas.slice(0,S.unlocked+1);
const sumSt=f=>allSt().reduce((n,st,a)=>n+f(st,a),0);
const own=()=>sumSt(st=>st.own.reduce((x,y)=>x+y,0));
const bestEvo=()=>Math.max(0,...S.areas.map(st=>Math.max(...st.own.map(evoStage))));
const doneN=()=>S.areas.filter(st=>st.done).length;
const findsN=()=>S.areas.reduce((n,st)=>n+st.found.length,0);
const fullFinds=()=>S.areas.some((st,a)=>AREAS[a].finds&&st.found.length>=AREAS[a].finds.items.length);
const projN=()=>S.areas.reduce((n,st)=>n+st.pj,0);
const fullProj=()=>S.areas.some((st,a)=>AREAS[a].projects&&st.pj>=AREAS[a].projects.length);
const rideAt=r=>S.areas.some(st=>st.L.boots>=BASE.boots.ride.indexOf(r));
const n=(get,goal)=>({t:()=>get()>=goal,p:()=>[get(),goal]});
const ACH=[
  ['pop1','Movie night','Pop 100 popcorn yourself','🍿',1,n(()=>ST.popped,100)],
  ['pop2','Concession stand','Pop a million popcorn yourself','🍿',1,n(()=>ST.popped,1e6)],
  ['pop3','Popcorn factory','Pop a billion popcorn yourself','🏭',2,n(()=>ST.popped,1e9)],
  ['pop4','Popcorn planet','Pop a trillion popcorn yourself','🪐',3,n(()=>ST.popped,1e12)],
  ['har1','Green thumb','Harvest 10,000 kernels','🌽',1,n(()=>ST.harv,1e4)],
  ['har2','Farmhand','Harvest 100 million kernels','🚜',2,n(()=>ST.harv,1e8)],
  ['har3','Corn baron','Harvest 100 billion kernels','👑',3,n(()=>ST.harv,1e11)],
  ['hy1','Hyped up','Max out the Hype meter','🔥',1,n(()=>ST.maxHype,1)],
  ['hy2','On fire','Keep max Hype for a full minute','🔥',2,n(()=>ST.hypeBest,60)],
  ['hy3','Unstoppable','Keep max Hype for 5 minutes straight','☄️',3,n(()=>ST.hypeBest,300)],
  ['gd1','Golden touch','Grab a golden cob','✨',1,n(()=>ST.gold,1)],
  ['gd2','Midas','Grab 10 golden cobs','✨',2,n(()=>ST.gold,10)],
  ['tn1','Storm chaser','Catch a tornado','🌪️',1,n(()=>ST.torn,1)],
  ['tn2','Twister rider','Catch 10 tornadoes','🌪️',2,n(()=>ST.torn,10)],
  ['fd1','Treasure!','Find a hidden treasure','💎',1,n(findsN,1)],
  ['fd2','Collector','Find every treasure in one area','🗺️',3,{t:fullFinds}],
  ['hp1','Hiring spree','Hire 25 helpers','🐔',1,n(own,25)],
  ['hp2','Big boss','Hire 250 helpers','🏢',2,n(own,250)],
  ['ev1','Shiny!','Evolve a helper','⭐',1,n(bestEvo,1)],
  ['ev2','To the cosmos','Get a Cosmic helper','🌈',3,n(bestEvo,4)],
  ['pj1','Groundbreaking','Build a Canyon Project','🏗️',1,n(projN,1)],
  ['pj2','Master builder','Build every project in one area','🏛️',2,{t:fullProj}],
  ['rd1','Road trip','Get the popcorn go-kart','🏎️',1,{t:()=>rideAt('kart')}],
  ['rd2','Hover hover','Get the hover tractor','🛸',1,{t:()=>rideAt('hover')}],
  ['rd3','Rocket man','Get the rocket scooter','🚀',2,{t:()=>rideAt('rocket')}],
  ['rd4','Joyride','Ride around for 5 minutes','🛞',1,n(()=>ST.ride,300)],
  ['ar1','Gulch filled','Fill Sunset Gulch','🌅',2,n(doneN,1)],
  ['ar2','Bones buried','Fill the Dinosaur Badlands','🦖',2,n(doneN,2)],
  ['ar3','Snowed in','Fill the Frozen Night','❄️',3,n(doneN,3)],
  ['yt1','Goal!','Kick a popcorn snowball','⛄',1,n(()=>ST.kicks,1)],
  ['yt2','Snowball season','Kick 50 popcorn snowballs','☃️',2,n(()=>ST.kicks,50)],
  ['au1','Light show','Fire a supercharged aurora blast','🌌',1,n(()=>ST.aur,1)],
  ['au2','Northern lights crew','Fire 25 supercharged aurora blasts','🌠',2,n(()=>ST.aur,25)],
  ['jp1','Bunny hop','Jump 200 times','🐰',1,n(()=>ST.jumps,200)],
  ['sh1','Big spender','Buy 100 things','🛒',1,n(()=>ST.bought,100)],
  ['sh2','Shopaholic','Buy 1,000 things','🛍️',2,n(()=>ST.bought,1000)],
  ['co1','Better together','Play co-op for 5 minutes','🤝',2,n(()=>ST.coop,300)],
  ['tm1','Hour of corn','Play for an hour','⏱️',1,n(()=>ST.time,3600)],
  ['tm2','Dedicated popper','Play for 5 hours','🏆',3,n(()=>ST.time,18000)],
].map(([id,name,desc,ic,gk,c])=>({id,name,desc,ic,gk,...c}));

const fmtT=s=>{s=Math.floor(s);const h=Math.floor(s/3600),m=Math.floor(s/60)%60;return h?`${h}h ${m}m`:m?`${m}m ${s%60}s`:`${s}s`};
let stDirty=0;
function stSave(){try{localStorage.setItem('canyon-stats-v1',JSON.stringify(ST))}catch(e){}}
const achQ=[];let achBusy=false;
function achShow(){if(achBusy||!achQ.length||!playing||ended||shopOpen||!$('pause').hidden)return;achBusy=true;const a=achQ.shift();
  const d=document.createElement('div');d.className='achpop';
  d.innerHTML=`<div class="aic"></div><div><small>Trophy unlocked!</small><b></b><span></span></div>`;
  d.querySelector('.aic').textContent=a.ic;d.querySelector('b').textContent=a.name;
  d.querySelector('span').textContent=CO.role==='guest'?a.desc:`${a.desc} · +${a.gk} Golden Kernel${a.gk>1?'s':''}`;
  document.body.appendChild(d);requestAnimationFrame(()=>d.classList.add('in'));
  try{fanfare()}catch(e){}
  setTimeout(()=>{d.classList.remove('in');setTimeout(()=>{d.remove();achBusy=false;achShow()},450)},3600)}
function achTick(){if(!loaded)return;
  if(CO.role==='guest'||(CO.role==='host'&&CO.guestLive()))ST.coop+=1;
  // Golden Kernels earned while a guest wait for this player's own save.
  if(CO.role!=='guest'&&ST.gkOwed>0){addGK(ST.gkOwed);ST.gkOwed=0}
  for(const a of ACH){if(ST.ach.includes(a.id))continue;let ok=false;try{ok=a.t()}catch(e){}
    if(ok){ST.ach.push(a.id);if(CO.role==='guest')ST.gkOwed=(ST.gkOwed||0)+a.gk;else addGK(a.gk);if(playing)achQ.push(a)}}
  achShow();if(++stDirty>=5){stDirty=0;stSave()}}
setInterval(achTick,1000);addEventListener('pagehide',stSave);

function statRows(){return[
  ['Time played',fmtT(ST.time)],['Popcorn you popped',fmt(ST.popped)],['Kernels harvested',fmt(ST.harv)],['Money earned',money$(ST.earned)],
  ['Longest max-Hype streak',fmtT(ST.hypeBest)],['Times Hype hit max',fmt(ST.maxHype)],['Golden cobs grabbed',fmt(ST.gold)],['Tornadoes caught',fmt(ST.torn)],
  ['Treasures found',fmt(findsN())],['Helpers hired',fmt(own())],['Projects built',fmt(projN())],['Areas filled',`${doneN()} of ${AREAS.length}`],
  ['Things bought',fmt(ST.bought)],['Snowballs kicked',fmt(ST.kicks)],['Aurora blasts',fmt(ST.aur)],['Time on rides',fmtT(ST.ride)],['Jumps',fmt(ST.jumps)],['Co-op time',fmtT(ST.coop)]]}
function drawStats(tab){const b=$('statsBody');b.textContent='';
  $('stTabS').setAttribute('aria-selected',tab==='s');$('stTabT').setAttribute('aria-selected',tab==='t');
  $('stCount').textContent=`${ST.ach.length} of ${ACH.length} trophies`;
  if(tab==='s'){const g=document.createElement('div');g.className='stgrid';
    for(const[k,v]of statRows()){const c=document.createElement('div');c.className='stc';const s=document.createElement('small');s.textContent=k;const bb=document.createElement('b');bb.textContent=v;c.append(s,bb);g.appendChild(c)}
    b.appendChild(g);return}
  const g=document.createElement('div');g.className='trgrid';
  for(const a of ACH){const got=ST.ach.includes(a.id);const c=document.createElement('div');c.className='tr'+(got?' got':'');
    const ic=document.createElement('div');ic.className='aic';ic.textContent=got?a.ic:'🔒';
    const tx=document.createElement('div');const nm=document.createElement('b');nm.textContent=a.name;const ds=document.createElement('small');ds.textContent=`${a.desc} · ${a.gk} GK`;tx.append(nm,ds);
    if(!got&&a.p){const[cur,goal]=a.p();const bar=document.createElement('i');const f=document.createElement('u');f.style.width=Math.min(100,cur/goal*100)+'%';bar.appendChild(f);tx.appendChild(bar)}
    c.append(ic,tx);g.appendChild(c)}
  b.appendChild(g)}
let stTab='t';
$('statsBtn').addEventListener('click',()=>{$('stats').hidden=false;drawStats(stTab)});
$('stTabS').addEventListener('click',()=>drawStats(stTab='s'));
$('stTabT').addEventListener('click',()=>drawStats(stTab='t'));
$('statsBack').addEventListener('click',()=>{$('stats').hidden=true});
$('resume').addEventListener('click',()=>{$('stats').hidden=true});
