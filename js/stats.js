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
  ['ar4','Jungle king','Fill Jungle Falls','🌴',3,n(doneN,4)],
  ['ar5','Candy king','Fill Candy Canyon','🍭',3,n(doneN,5)],
  ['ar6','Crystal clear','Fill the Crystal Caverns','💎',3,n(doneN,6)],
  ['ar7','Reef ruler','Fill the Sunken Reef','🐚',3,n(doneN,7)],
  ['ar8','Head in the clouds','Fill the Sky Islands','☁️',3,n(doneN,8)],
  ['ar9','Close encounter','Fill the Alien Crater','👽',3,n(doneN,9)],
  ['fb1','Recruited','Get recruited by the FBI','🕶️',2,n(()=>ST.fbi||0,1)],
  ['ar10','Saved the world','Fill the canyon on the Moon','🌕',4,n(doneN,10)],
  ['xq1','Over the edge','Finish an activity across the canyon','🌉',1,n(()=>ST.quests||0,1)],
  ['xq2','Puzzle master','Solve all four canyon puzzles','🧩',2,n(()=>ST.puzzles||0,4)],
  ['xq3','Canyon explorer','Finish all eight activities across the canyon','🧭',3,n(()=>ST.quests||0,8)],
  ['yt1','Goal!','Kick a popcorn snowball','⛄',1,n(()=>ST.kicks,1)],
  ['yt2','Snowball season','Kick 50 popcorn snowballs','☃️',2,n(()=>ST.kicks,50)],
  ['au1','Light show','Fire a supercharged aurora blast','🌌',1,n(()=>ST.aur,1)],
  ['au2','Northern lights crew','Fire 25 supercharged aurora blasts','🌠',2,n(()=>ST.aur,25)],
  ['tr1','Dino chef','Feed the hungry T-rex','🦖',1,n(()=>ST.fed,1)],
  ['tr2','Snack time','Feed the T-rex 25 times','🍖',2,n(()=>ST.fed,25)],
  ['mk1','Good catch','Catch a golden banana bunch','🍌',1,n(()=>ST.bunch,1)],
  ['mk2','Banana hoarder','Catch 25 banana bunches','🐒',2,n(()=>ST.bunch,25)],
  ['ww1','Hydro power','Open a water wheel floodgate','💧',1,n(()=>ST.wheel,1)],
  ['ww2','Rain dance','Open 25 floodgates','🌊',2,n(()=>ST.wheel,25)],
  ['gb1','Sugar rush','Start a gumball avalanche','🍬',1,n(()=>ST.gumball||0,1)],
  ['gb2','Gumball wizard','Start 25 gumball avalanches','🍭',2,n(()=>ST.gumball||0,25)],
  ['tk1','Golden ticket','Catch a golden ticket','🎫',1,n(()=>ST.ticket||0,1)],
  ['tk2','Ticket collector','Catch 15 golden tickets','🚂',2,n(()=>ST.ticket||0,15)],
  ['ge1','Geode cracker','Jump on a rolling geode to crack it','🪨',1,n(()=>ST.geode||0,1)],
  ['ge2','Rock hound','Crack 40 geodes','💎',2,n(()=>ST.geode||0,40)],
  ['pr1','Overcharged','Overcharge a prism tower','🔮',1,n(()=>ST.prism||0,1)],
  ['cm1','Pearl diver','Grab a pearl from a giant clam','🦪',1,n(()=>ST.pearl||0,1)],
  ['cm2','Pearl necklace','Grab 30 pearls','📿',2,n(()=>ST.pearl||0,30)],
  ['pf1','Puffed up','Bump a pufferfish','🐡',1,n(()=>ST.puff||0,1)],
  ['pf2','Puffer wrangler','Bump 40 pufferfish','🐠',2,n(()=>ST.puff||0,40)],
  ['th1','Thunderstruck','Set off a thunderclap under a storm cloud','⛈️',1,n(()=>ST.thunder||0,1)],
  ['th2','Storm chaser','Set off 30 thunderclaps','🌩️',2,n(()=>ST.thunder||0,30)],
  ['eg1','Golden egg','Find a golden egg','🥚',1,n(()=>ST.egg||0,1)],
  ['eg2','Egg hunter','Find 25 golden eggs','🪺',2,n(()=>ST.egg||0,25)],
  ['sl1','Squishy','Squish a space slime','🟢',1,n(()=>ST.squish||0,1)],
  ['sl2','Slime time','Squish 40 space slimes','🫧',2,n(()=>ST.squish||0,40)],
  ['uf1','Beam me up','Ride a tractor beam','🛸',1,n(()=>ST.beam||0,1)],
  ['uf2','Frequent flyer','Ride 25 tractor beams','🌌',2,n(()=>ST.beam||0,25)],
  ['cw1','Over the moon','Make the moon cow jump','🐄',1,n(()=>ST.cow||0,1)],
  ['cw2','Cow launcher','Make the moon cow jump 30 times','🚀',2,n(()=>ST.cow||0,30)],
  ['ld1','Special delivery','Unload a lunar lander','📦',1,n(()=>ST.cargo||0,1)],
  ['ld2','Mission control','Unload 25 lunar landers','🛰️',2,n(()=>ST.cargo||0,25)],
  ['pr2','Light bender','Overcharge prism towers 25 times','🌈',2,n(()=>ST.prism||0,25)],
  ['jp1','Bunny hop','Jump 200 times','🐰',1,n(()=>ST.jumps,200)],
  ['sh1','Big spender','Buy 100 things','🛒',1,n(()=>ST.bought,100)],
  ['sh2','Shopaholic','Buy 1,000 things','🛍️',2,n(()=>ST.bought,1000)],
  ['co1','Better together','Play co-op for 5 minutes','🤝',2,n(()=>ST.coop,300)],
  ['tm1','Hour of corn','Play for an hour','⏱️',1,n(()=>ST.time,3600)],
  ['tm2','Dedicated popper','Play for 5 hours','🏆',3,n(()=>ST.time,18000)],
].map(([id,name,desc,ic,gk,c])=>({id,name,desc,ic,gk,...c}));

const fmtT=s=>{s=Math.floor(s);const h=Math.floor(s/3600),m=Math.floor(s/60)%60;return h?`${h}h ${m}m`:m?`${m}m ${s%60}s`:`${s}s`};
let stDirty=0;
function stSave(){if(window.__noSave)return;try{localStorage.setItem('canyon-stats-v1',JSON.stringify(ST))}catch(e){}}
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
  ['Things bought',fmt(ST.bought)],['T-rex feedings',fmt(ST.fed)],['Banana bunches caught',fmt(ST.bunch)],['Floodgates opened',fmt(ST.wheel)],['Gumball avalanches',fmt(ST.gumball||0)],['Golden tickets',fmt(ST.ticket||0)],['Geodes cracked',fmt(ST.geode||0)],['Prisms overcharged',fmt(ST.prism||0)],['Pearls grabbed',fmt(ST.pearl||0)],['Pufferfish bumped',fmt(ST.puff||0)],['Thunderclaps',fmt(ST.thunder||0)],['Golden eggs',fmt(ST.egg||0)],['Slimes squished',fmt(ST.squish||0)],['Tractor beam rides',fmt(ST.beam||0)],['Moon cow jumps',fmt(ST.cow||0)],['Landers unloaded',fmt(ST.cargo||0)],['Snowballs kicked',fmt(ST.kicks)],['Aurora blasts',fmt(ST.aur)],['Time on rides',fmtT(ST.ride)],['Jumps',fmt(ST.jumps)],['Co-op time',fmtT(ST.coop)]]}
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
// ---------- save codes: copy your progress out, paste it back in ----------
// Code = "PTC1." + base64 of the deflated JSON {s: game save, st: personal stats}; falls back to "PTC0." (not compressed) where the browser has no CompressionStream.
async function packCode(){const json=JSON.stringify({s:S,st:ST});const enc=new TextEncoder().encode(json);
  if(window.CompressionStream){const buf=await new Response(new Blob([enc]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer();return 'PTC1.'+b64(new Uint8Array(buf))}
  return 'PTC0.'+b64(enc)}
async function unpackCode(code){code=code.replace(/\s+/g,'');const m=/^PTC([01])\.([A-Za-z0-9+/=_-]+)$/.exec(code);if(!m)throw new Error('That does not look like a save code.');
  let bytes=unb64(m[2]);if(m[1]==='1'){if(!window.DecompressionStream)throw new Error('This browser cannot open compressed codes.');bytes=new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer())}
  const o=JSON.parse(new TextDecoder().decode(bytes));if(!o||typeof o!=='object'||!o.s||o.s.v!==3)throw new Error('That code is from a different game or version.');return o}
function b64(u){let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(s)}
function unb64(t){t=t.replace(/-/g,'+').replace(/_/g,'/');const s=atob(t),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u}
$('codeBtn').addEventListener('click',async()=>{$('codes').hidden=false;$('codeErr').textContent='';$('codeMsg').textContent='';$('codeIn').value='';$('codeOut').value='Making your code...';
  S.pos={x:P.pos.x,z:P.pos.z,yaw:P.yaw};try{$('codeOut').value=await packCode()}catch(e){$('codeOut').value='';$('codeErr').textContent='Could not make a code here.'}
  const guest=CO.role==='guest';$('codeLoad').disabled=guest;if(guest)$('codeErr').textContent='You are playing in a friend\u2019s canyon, so this code is their save. Leave co-op to load a save.'});
$('codeCopy').addEventListener('click',async()=>{const t=$('codeOut');try{await navigator.clipboard.writeText(t.value);$('codeMsg').textContent='Copied!'}catch(e){t.select();try{document.execCommand('copy');$('codeMsg').textContent='Copied!'}catch(e2){$('codeMsg').textContent='Select the code and copy it.'}}});
let codeArm=0;
$('codeLoad').addEventListener('click',async()=>{$('codeErr').textContent='';let o;try{o=await unpackCode($('codeIn').value)}catch(e){$('codeErr').textContent=e.message||'That code did not work.';return}
  if(!codeArm){codeArm=1;$('codeLoad').textContent='Tap again: this replaces your current progress';setTimeout(()=>{codeArm=0;$('codeLoad').textContent='Load this save'},5000);return}
  try{const ns=norm(o.s);localStorage.setItem(LS,JSON.stringify(ns));if(o.st&&typeof o.st==='object'){const keep={};for(const k in ST)if(k==='ach')keep.ach=Array.isArray(o.st.ach)?o.st.ach.filter(x=>typeof x==='string'):ST.ach;else keep[k]=typeof o.st[k]==='number'&&isFinite(o.st[k])?o.st[k]:ST[k];localStorage.setItem('canyon-stats-v1',JSON.stringify(keep))}
    if(typeof dbOK!=='undefined'&&dbOK){try{await db.doc('data/users/'+uid+'/canyon3').set(ns)}catch(e){}}
    loaded=false;window.__noSave=true;location.reload()}catch(e){$('codeErr').textContent='That code did not work.'}});
$('codeBack').addEventListener('click',()=>{$('codes').hidden=true});
$('resume').addEventListener('click',()=>{$('codes').hidden=true});
