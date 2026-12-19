// ================= MUSIC: live, reactive, made in the browser =================
// Sunset Gulch theme: whistled melody, plucked guitar (boom-chick), clip-clop hooves,
// a banjo + shaker layer that fades in while you pop, extra drive during a tornado,
// a canyon echo, and quiet stretches between loops so it never wears thin.
(function(){
const MUS=window.MUS={duck(){},ready:false};
const mtof=m=>440*Math.pow(2,(m-69)/12);
let bus=null,lp=null,popG=null,tornG=null,echoIn=null,revIn=null,gtr=null,lead=null,harm=null,padB=null;
let started=false,nextT=0,step=0,cycle=0,popLvl=0,torLvl=0,lastState='';
const BPM=92,E=60/BPM/2,SWING=.2;   // eighth note, swing delay on off-beats (fraction of an eighth)
if(settings.mus===undefined)settings.mus=.5;

// ---------- plucked strings: pure tones that mellow over the note (no noise burst) ----------
const WAVES={};
function wave(kind){if(WAVES[kind])return WAVES[kind];const amps=kind==='b'?[0,1,.55,.35,.22,.13,.08,.05,.03]:[0,1,.42,.18,.08,.035,.015];
  const re=new Float32Array(amps.length),im=new Float32Array(amps);WAVES[kind]=ac.createPeriodicWave(re,im);return WAVES[kind]}
function pluck(m,t,vol,kind,out){const f=mtof(m),o=ac.createOscillator(),fl=ac.createBiquadFilter(),g=ac.createGain();const banjo=kind==='b';
  o.setPeriodicWave(wave(kind));o.frequency.value=f;o.detune.value=(Math.random()-.5)*6;
  fl.type='lowpass';fl.Q.value=.3;const f0=Math.min(banjo?f*5:f*3,banjo?3200:2000),f1=Math.max(f*1.15,180);fl.frequency.setValueAtTime(f0,t);fl.frequency.exponentialRampToValueAtTime(f1,t+(banjo?.18:.35));
  const v=vol*(.85+Math.random()*.25),dur=banjo?.5:(m<52?1.6:1.15);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+(banjo?.004:.012));g.gain.exponentialRampToValueAtTime(v*.35,t+dur*.25);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  o.connect(fl).connect(g).connect(out||gtr);if(banjo)g.connect(revIn);else{const s=ac.createGain();s.gain.value=.5;g.connect(s).connect(revIn)}o.start(t);o.stop(t+dur+.05)}

// ---------- voices ----------
function tn(type,f,t,dur,vol,out,a=.005){const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g).connect(out||bus);o.start(t);o.stop(t+dur+.05);return o}
function noise(t,dur,vol,type,f,q,out){NB=NB||noiseBuf(1);const n=ac.createBufferSource(),fl=ac.createBiquadFilter(),g=ac.createGain();n.buffer=NB;fl.type=type;fl.frequency.value=f;fl.Q.value=q;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);n.connect(fl).connect(g).connect(out||bus);n.start(t,Math.random()*.5,dur+.05)}
let wPrev=0;
function whistle(m,t,dur,vol=.055,out,glide=true){const f=mtof(m),o=ac.createOscillator(),o3=ac.createOscillator(),lfo=ac.createOscillator(),lg=ac.createGain(),g=ac.createGain(),g3=ac.createGain();
  o.type='sine';o3.type='sine';const from=glide&&wPrev&&Math.abs(wPrev-f)<f*.7?wPrev:f*.982;o.frequency.setValueAtTime(from,t);o.frequency.exponentialRampToValueAtTime(f,t+.07);o3.frequency.setValueAtTime(from*3,t);o3.frequency.exponentialRampToValueAtTime(f*3,t+.07);if(glide)wPrev=f;
  lfo.frequency.value=5.2;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(f*.005,t+Math.min(.5,dur*.7));lfo.connect(lg);lg.connect(o.frequency);
  const end=t+Math.max(.1,dur);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.07);g.gain.setValueAtTime(vol,end-.1);g.gain.exponentialRampToValueAtTime(.0001,end+.14);g3.gain.value=.035;
  o.connect(g);o3.connect(g3).connect(g);g.connect(out||lead);g.connect(echoIn);g.connect(revIn);[o,o3,lfo].forEach(x=>{x.start(t);x.stop(end+.2)})}
// a diatonic third below, in G major
const SCALE=[0,2,4,5,7,9,11];function third(m){const pc=((m-55)%12+12)%12;let i=SCALE.indexOf(pc);if(i<0)return m-4;const j=i-2,oct=j<0?-12:0;return m-pc+SCALE[(j+7)%7]+oct}
// soft accordion-like pad, wide in stereo
function pad(notes,t,dur,vol=.016){notes.forEach(m=>{const f=mtof(m);[-1,1].forEach(side=>{const o=ac.createOscillator(),fl=ac.createBiquadFilter(),g=ac.createGain(),pn=ac.createStereoPanner();o.type='triangle';o.frequency.value=f;o.detune.value=side*6;
  fl.type='lowpass';fl.frequency.value=950;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.45);g.gain.setValueAtTime(vol,t+dur-.2);g.gain.exponentialRampToValueAtTime(.0001,t+dur+.6);pn.pan.value=side*.6;
  o.connect(fl).connect(g).connect(pn).connect(padB);o.start(t);o.stop(t+dur+.7)})})}
const brush=(t,v=.016)=>noise(t,.14,v,'bandpass',1700,.5);
const clop=(t,hi,v=.05)=>{const o=ac.createOscillator(),g=ac.createGain(),f=hi?640:500;o.type='sine';o.frequency.setValueAtTime(f*1.25,t);o.frequency.exponentialRampToValueAtTime(f,t+.03);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+.09);o.connect(g).connect(bus);o.start(t);o.stop(t+.12)};
const shaker=(t,v,out)=>noise(t,.06,v*.35,'bandpass',3200,.6,out);
const kick=(t,v,out)=>{const o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(110,t);o.frequency.exponentialRampToValueAtTime(42,t+.18);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+.3);o.connect(g).connect(out||bus);o.start(t);o.stop(t+.35)};

// ---------- the song ----------
const CH={G:[43,47,50,55,59,67],C:[48,52,55,60,64],D:[50,57,62,66],Em:[40,47,52,55,59,64]};
const BASS={G:[43,38],C:[36,43],D:[38,45],Em:[40,47]};
const TOP={G:[67,71,74,79],C:[67,72,76,79],D:[66,69,74,78],Em:[64,67,71,76]};
// melody notes: [eighth step, midi, length in eighths]
const MA=[[[0,74,2],[2,71,1],[3,74,1],[4,79,3]],[[0,76,2],[2,74,1],[3,72,1],[4,76,2],[6,79,2]],[[0,74,3],[3,71,1],[4,67,2],[6,69,1],[7,71,1]],[[0,69,4],[4,66,2],[6,69,2]],
  [[0,74,2],[2,71,1],[3,74,1],[4,79,2],[6,81,1],[7,79,1]],[[0,76,2],[2,79,2],[4,76,1],[5,74,1],[6,72,2]],[[0,71,2],[2,69,1],[3,71,1],[4,69,2],[6,66,1],[7,69,1]],[[0,67,6]]];
const MB=[[[0,67,2],[2,72,2],[4,76,3]],[[0,74,2],[2,71,2],[4,67,3]],[[0,64,1],[1,67,1],[2,71,2],[4,76,3]],[[0,74,3],[3,72,1],[4,71,2],[6,69,2]],
  [[0,67,2],[2,76,2],[4,79,3]],[[0,74,2],[2,71,1],[3,67,1],[4,71,2],[6,74,2]],[[0,69,2],[2,71,1],[3,72,1],[4,74,2],[6,78,2]],[[0,74,4]]];
const PROG={I:['G','C','G','D'],A:['G','C','G','D','G','C','D','G'],B:['C','G','Em','D','C','G','D','D'],O:['G','C','D','G']};
// form of one cycle: intro, A, B, A, outro, then quiet bars
const FORM=[['I',0],['I',1],['I',2],['I',3],...[0,1,2,3,4,5,6,7].map(i=>['A',i]),...[0,1,2,3,4,5,6,7].map(i=>['B',i]),...[0,1,2,3,4,5,6,7].map(i=>['A',i,1]),['O',0],['O',1],['O',2],['O',3],['Q',0],['Q',1],['Q',2],['Q',3],['Q',4]];

function bar(t,sec,i,nextCh,rep){const quiet=sec==='Q';const ch=quiet?'G':PROG[sec][i],tones=CH[ch],bs=BASS[ch];const soft=sec==='O'?.6:1;
  const at=s=>t+s*E+(s%2?SWING*E:0)+(Math.random()-.5)*.012;
  if(!quiet){
    // boom-chick guitar + bass
    // fingerpicked guitar: thumb on the bass, one treble string at a time
    pluck(bs[0],at(0),.2*soft,'g');pluck(bs[1],at(4),.17*soft,'g');
    const tr=tones.slice(-3);[[1,tr[0],.07],[2,tr[2],.09],[3,tr[1],.07],[5,tr[0],.07],[6,tr[2],.08],[7,tr[1],.06]].forEach(([s,m,v])=>pluck(m,at(s),v*soft,'g'));
    // walking bass: a passing note into the next chord
    if(nextCh&&nextCh!==ch&&sec!=='O'){const to=BASS[nextCh][0],step=to>bs[1]?-2:to<bs[0]?2:(to>bs[0]?-1:1);pluck(to+step,at(7),.12*soft,'g')}
    // soft brushes on 2 and 4 in the main sections
    if(sec==='A'||sec==='B'){brush(at(2));brush(at(6),.013)}
    // warm pad under the second part and the returning tune
    if(sec==='B'||(sec==='A'&&rep))pad(TOP[ch].slice(0,3).map(m=>m-12),t,8*E,sec==='B'?.017:.012);
    // clip-clop hooves
    if(sec!=='O'){clop(at(0),false);clop(at(1),true,.03);clop(at(4),false);clop(at(5),true,.03)}
    // whistled melody (second A with a bit more air, B lower and sparser)
    const mel=sec==='A'?MA[i]:sec==='B'?MB[i]:null;if(mel)mel.forEach(([s,m,l])=>{const tt=at(s);whistle(m,tt,l*E*.95,sec==='B'?.048:.055);if(sec==='A'&&rep&&l>=2)whistle(third(m),tt+.01,l*E*.95,.024,harm,false)});
    if(sec==='I'&&i===3&&cycle%2===1)[71,74,79].forEach((m,j)=>pluck(m,at(4+j),.12,'b'));}
  // banjo roll + shaker while popping (also in quiet bars, so popping always has a groove)
  if(popLvl>.02){const tp=TOP[ch];const roll=[0,2,1,3,0,2,1,3];for(let s=0;s<8;s++){pluck(tp[roll[s]],at(s),.11,'b',popG);if(s%2)shaker(at(s),.05,popG)}}
  // tornado drive: kick on every beat, double hooves
  if(torLvl>.02){for(let s=0;s<8;s+=2)kick(at(s),.22,tornG);for(let s=1;s<8;s+=2)clop(at(s),true,.03)}}

// ---------- scheduler ----------
function build(){bus=ac.createGain();const warm=ac.createBiquadFilter(),comp=ac.createDynamicsCompressor();warm.type='lowpass';warm.frequency.value=3800;warm.Q.value=.5;
  comp.threshold.value=-26;comp.knee.value=18;comp.ratio.value=3;comp.attack.value=.012;comp.release.value=.3;
  lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=18000;bus.connect(warm).connect(comp).connect(lp).connect(master);MUS._out=lp;bus.gain.value=0;
  const pan=(v,g=1)=>{const n=ac.createGain(),p=ac.createStereoPanner();n.gain.value=g;p.pan.value=v;n.connect(p).connect(bus);return n};
  gtr=pan(-.22);lead=pan(.05);harm=pan(-.35);padB=pan(0);
  popG=ac.createGain();popG.gain.value=0;const pp=ac.createStereoPanner();pp.pan.value=.3;popG.connect(pp).connect(bus);tornG=ac.createGain();tornG.gain.value=0;tornG.connect(bus);
  // canyon echo on the whistle
  echoIn=ac.createGain();echoIn.gain.value=.18;const dl=ac.createDelay(1.5),fb=ac.createGain(),ef=ac.createBiquadFilter();dl.delayTime.value=E*3+SWING*E;fb.gain.value=.22;ef.type='lowpass';ef.frequency.value=1600;
  echoIn.connect(dl);dl.connect(ef).connect(fb).connect(dl);ef.connect(bus);
  // soft open-air reverb
  revIn=ac.createGain();revIn.gain.value=.13;const cv=ac.createConvolver(),L=Math.floor(ac.sampleRate*2.2),ir=ac.createBuffer(2,L,ac.sampleRate);
  for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<L;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/L,3.2)}cv.buffer=ir;revIn.connect(cv).connect(bus);MUS.ready=true}
function state(){if(!playing||document.hidden)return'off';if(ended)return'end';if(!$('pause').hidden||shopOpen)return'dim';return'on'}
function tick(){if(!ac||ac.state!=='running'||!master)return;if(!bus)build();const now=ac.currentTime,st=state();
  // overall level and pause dulling
  if(st!==lastState){const g=bus.gain,f=lp.frequency;g.cancelScheduledValues(now);f.cancelScheduledValues(now);g.setValueAtTime(g.value,now);f.setValueAtTime(f.value,now);
    const lv=st==='on'?settings.mus:st==='dim'?settings.mus*.4:0;g.linearRampToValueAtTime(lv,now+(st==='off'?.4:1.2));f.exponentialRampToValueAtTime(st==='dim'?700:18000,now+.8);
    if(st==='on'&&(lastState==='off'||lastState==='')&&!started){started=true;nextT=now+1.2;step=0}lastState=st}
  if(!started||st==='off'||st==='end')return;
  // reactive layers
  const popping=beam.visible;popLvl+=((popping?1:0)-popLvl)*(popping?.08:.025);torLvl+=((BUFF.tornado>0?1:0)-torLvl)*.05;
  popG.gain.setTargetAtTime(popLvl*.9,now,.15);tornG.gain.setTargetAtTime(torLvl,now,.2);
  if(nextT<now-.5)nextT=now+.1;
  while(nextT<now+.25){const [sec,i,rep]=FORM[step],nx=FORM[(step+1)%FORM.length];bar(nextT,sec,i,nx[0]==='Q'?'G':PROG[nx[0]][nx[1]],!!rep);nextT+=8*E;step++;if(step>=FORM.length){step=0;cycle++}}}
setInterval(tick,60);
MUS.duck=()=>{if(!bus)return;const now=ac.currentTime,g=bus.gain;g.cancelScheduledValues(now);g.setValueAtTime(g.value,now);g.linearRampToValueAtTime(settings.mus*.3,now+.15);g.linearRampToValueAtTime(settings.mus*(state()==='dim'?.4:1),now+2.2)};
MUS.setVol=v=>{settings.mus=v;if(bus&&lastState==='on'){bus.gain.cancelScheduledValues(ac.currentTime);bus.gain.setTargetAtTime(v,ac.currentTime,.05)}};
})();
