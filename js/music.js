// ================= MUSIC: live, reactive, made in the browser =================
// Sunset Gulch theme: whistled melody, plucked guitar (boom-chick), clip-clop hooves,
// a banjo + shaker layer that fades in while you pop, extra drive during a tornado,
// a canyon echo, and quiet stretches between loops so it never wears thin.
(function(){
const MUS=window.MUS={duck(){},ready:false};
const mtof=m=>440*Math.pow(2,(m-69)/12);
let bus=null,lp=null,popG=null,tornG=null,echoIn=null,revIn=null,gtr=null,lead=null,harm=null,padB=null,mar=null,drm=null,echoDl=null,switchAt=0;
let started=false,nextT=0,step=0,cycle=0,popLvl=0,torLvl=0,lastState='';
let E=60/92/2,SWING=.2;   // eighth note, swing delay on off-beats (fraction of an eighth); set per theme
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
// a diatonic third below, in the current theme's key
function third(m){const SC=TH().scale,pc=((m-TH().root)%12+12)%12;let i=SC.indexOf(pc);if(i<0)return m-4;const j=i-2,oct=j<0?-12:0;return m-pc+SC[(j+7)%7]+oct}
// soft accordion-like pad, wide in stereo
function pad(notes,t,dur,vol=.016){notes.forEach(m=>{const f=mtof(m);[-1,1].forEach(side=>{const o=ac.createOscillator(),fl=ac.createBiquadFilter(),g=ac.createGain(),pn=ac.createStereoPanner();o.type='triangle';o.frequency.value=f;o.detune.value=side*6;
  fl.type='lowpass';fl.frequency.value=950;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.45);g.gain.setValueAtTime(vol,t+dur-.2);g.gain.exponentialRampToValueAtTime(.0001,t+dur+.6);pn.pan.value=side*.6;
  o.connect(fl).connect(g).connect(pn).connect(padB);o.start(t);o.stop(t+dur+.7)})})}
const brush=(t,v=.016)=>noise(t,.14,v,'bandpass',1700,.5);
const clop=(t,hi,v=.05)=>{const o=ac.createOscillator(),g=ac.createGain(),f=hi?640:500;o.type='sine';o.frequency.setValueAtTime(f*1.25,t);o.frequency.exponentialRampToValueAtTime(f,t+.03);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+.09);o.connect(g).connect(bus);o.start(t);o.stop(t+.12)};
const shaker=(t,v,out)=>noise(t,.06,v*.35,'bandpass',3200,.6,out);
const kick=(t,v,out)=>{const o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(110,t);o.frequency.exponentialRampToValueAtTime(42,t+.18);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+.3);o.connect(g).connect(out||bus);o.start(t);o.stop(t+.35)};

// ---------- Sunset Gulch: whistle, fingerpicked guitar, hooves ----------
const CH0={G:[43,47,50,55,59,67],C:[48,52,55,60,64],D:[50,57,62,66],Em:[40,47,52,55,59,64]};
const BASS0={G:[43,38],C:[36,43],D:[38,45],Em:[40,47]};
const TOP0={G:[67,71,74,79],C:[67,72,76,79],D:[66,69,74,78],Em:[64,67,71,76]};
// melody notes: [eighth step, midi, length in eighths]
const MA0=[[[0,74,2],[2,71,1],[3,74,1],[4,79,3]],[[0,76,2],[2,74,1],[3,72,1],[4,76,2],[6,79,2]],[[0,74,3],[3,71,1],[4,67,2],[6,69,1],[7,71,1]],[[0,69,4],[4,66,2],[6,69,2]],
  [[0,74,2],[2,71,1],[3,74,1],[4,79,2],[6,81,1],[7,79,1]],[[0,76,2],[2,79,2],[4,76,1],[5,74,1],[6,72,2]],[[0,71,2],[2,69,1],[3,71,1],[4,69,2],[6,66,1],[7,69,1]],[[0,67,6]]];
const MB0=[[[0,67,2],[2,72,2],[4,76,3]],[[0,74,2],[2,71,2],[4,67,3]],[[0,64,1],[1,67,1],[2,71,2],[4,76,3]],[[0,74,3],[3,72,1],[4,71,2],[6,69,2]],
  [[0,67,2],[2,76,2],[4,79,3]],[[0,74,2],[2,71,1],[3,67,1],[4,71,2],[6,74,2]],[[0,69,2],[2,71,1],[3,72,1],[4,74,2],[6,78,2]],[[0,74,4]]];
const PROG0={I:['G','C','G','D'],A:['G','C','G','D','G','C','D','G'],B:['C','G','Em','D','C','G','D','D'],O:['G','C','D','G']};
// form of one cycle: intro, A, B, A, outro, then quiet bars
const FORM0=[['I',0],['I',1],['I',2],['I',3],...[0,1,2,3,4,5,6,7].map(i=>['A',i]),...[0,1,2,3,4,5,6,7].map(i=>['B',i]),...[0,1,2,3,4,5,6,7].map(i=>['A',i,1]),['O',0],['O',1],['O',2],['O',3],['Q',0],['Q',1],['Q',2],['Q',3],['Q',4]];

function barGulch(t,sec,i,nextCh,rep){const quiet=sec==='Q';const ch=quiet?'G':PROG0[sec][i],tones=CH0[ch],bs=BASS0[ch];const soft=sec==='O'?.6:1;
  const at=s=>t+s*E+(s%2?SWING*E:0)+(Math.random()-.5)*.012;
  if(!quiet){
    // boom-chick guitar + bass
    // fingerpicked guitar: thumb on the bass, one treble string at a time
    pluck(bs[0],at(0),.2*soft,'g');pluck(bs[1],at(4),.17*soft,'g');
    const tr=tones.slice(-3);[[1,tr[0],.07],[2,tr[2],.09],[3,tr[1],.07],[5,tr[0],.07],[6,tr[2],.08],[7,tr[1],.06]].forEach(([s,m,v])=>pluck(m,at(s),v*soft,'g'));
    // walking bass: a passing note into the next chord
    if(nextCh&&nextCh!==ch&&sec!=='O'){const to=BASS0[nextCh][0],step=to>bs[1]?-2:to<bs[0]?2:(to>bs[0]?-1:1);pluck(to+step,at(7),.12*soft,'g')}
    // soft brushes on 2 and 4 in the main sections
    if(sec==='A'||sec==='B'){brush(at(2));brush(at(6),.013)}
    // warm pad under the second part and the returning tune
    if(sec==='B'||(sec==='A'&&rep))pad(TOP0[ch].slice(0,3).map(m=>m-12),t,8*E,sec==='B'?.017:.012);
    // clip-clop hooves
    if(sec!=='O'){clop(at(0),false);clop(at(1),true,.03);clop(at(4),false);clop(at(5),true,.03)}
    // whistled melody (second A with a bit more air, B lower and sparser)
    const mel=sec==='A'?MA0[i]:sec==='B'?MB0[i]:null;if(mel)mel.forEach(([s,m,l])=>{const tt=at(s);whistle(m,tt,l*E*.95,sec==='B'?.048:.055);if(sec==='A'&&rep&&l>=2)whistle(third(m),tt+.01,l*E*.95,.024,harm,false)});
    if(sec==='I'&&i===3&&cycle%2===1)[71,74,79].forEach((m,j)=>pluck(m,at(4+j),.12,'b'));}
  // banjo roll + shaker while popping (also in quiet bars, so popping always has a groove)
  if(popLvl>.02){const tp=TOP0[ch];const roll=[0,2,1,3,0,2,1,3];for(let s=0;s<8;s++){pluck(tp[roll[s]],at(s),.11,'b',popG);if(s%2)shaker(at(s),.05,popG)}}
  // tornado drive: kick on every beat, double hooves
  if(torLvl>.02){for(let s=0;s<8;s+=2)kick(at(s),.22,tornG);for(let s=1;s<8;s+=2)clop(at(s),true,.03)}}


// ---------- Dinosaur Badlands: marimba, pan flute, hand drums, dino stomps ----------
function marimba(m,t,vol,out){const f=mtof(m),dur=m<55?1.1:m<70?.8:.55;[[1,1,dur],[3.98,.22,dur*.18],[9.2,.05,dur*.07]].forEach(([r,a,d])=>{const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f*r;
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol*a,t+.003);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(out||mar);g.connect(revIn);o.start(t);o.stop(t+d+.05)})}
function logBass(m,t,vol=.15){const f=mtof(m);[[1,1],[2,.28]].forEach(([r,a])=>{const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f*r;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol*a,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+.55);o.connect(g).connect(bus);o.start(t);o.stop(t+.6)})}
function drum(f0,f1,t,dur,vol,out){const o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+dur*.45);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g).connect(out||drm);o.start(t);o.stop(t+dur+.05)}
const tom=(t,v=.1,out)=>drum(150,88,t,.38,v,out),bongo=(t,hi,v=.045,out)=>drum(hi?340:260,hi?290:220,t,.14,v,out);
function stomp(t,v=.17){drum(72,36,t,.6,v,bus);noise(t,.25,v*.25,'lowpass',180,.7)}
const CH1={Dm:[62,65,69],G:[62,67,71],C:[64,67,72],F:[65,69,72],Bb:[62,65,70],A:[64,69,73],Am:[64,69,72]};
const BASS1={Dm:38,G:43,C:36,F:41,Bb:46,A:45,Am:45};
const MA1=[[[0,74,3],[3,77,1],[4,76,2],[6,74,2]],[[0,71,2],[2,74,2],[4,79,4]],[[0,76,2],[2,72,1],[3,74,1],[4,76,2],[6,79,2]],[[0,77,3],[3,76,1],[4,74,4]],
  [[0,74,2],[2,77,2],[4,81,3],[7,79,1]],[[0,79,2],[2,76,2],[4,72,2],[6,74,2]],[[0,76,2],[2,77,1],[3,76,1],[4,74,2],[6,69,2]],[[0,74,6]]];
const MB1=[[[0,69,2],[2,72,2],[4,77,3]],[[0,76,2],[2,72,2],[4,67,3]],[[0,71,1],[1,74,1],[2,79,2],[4,74,3]],[[0,77,3],[3,76,1],[4,74,2],[6,72,2]],
  [[0,69,2],[2,77,2],[4,81,3]],[[0,79,2],[2,76,1],[3,72,1],[4,76,2],[6,79,2]],[[0,79,2],[2,81,1],[3,79,1],[4,74,2],[6,71,2]],[[0,73,4],[4,76,2],[6,73,2]]];
const PROG1={I:['Dm','G','Dm','G'],A:['Dm','G','C','Dm','Bb','C','Dm','Dm'],B:['F','C','G','Dm','F','C','G','A'],O:['Dm','G','Dm','Dm']};
const FORM1=FORM0;
function barBad(t,sec,i,nextCh,rep){const quiet=sec==='Q';const ch=quiet?'Dm':PROG1[sec][i],tones=CH1[ch],bs=BASS1[ch];const soft=sec==='O'?.6:1;
  const at=s=>t+s*E+(s%2?SWING*E:0)+(Math.random()-.5)*.01;
  if(!quiet){
    // log bass: syncopated and a bit stompy
    logBass(bs,at(0),.15*soft);logBass(bs+7,at(3),.1*soft);logBass(bs+12,at(6),.08*soft);
    if(nextCh&&nextCh!==ch&&sec!=='O'){const to=BASS1[nextCh];logBass(to+(to>bs?-1:1),at(7),.07*soft)}
    // marimba comping: low chord taps and a little rolling figure
    [[1,0,.07],[2,2,.06],[4,1,.07],[5,2,.05],[7,0,.05]].forEach(([s,k,v])=>marimba(tones[k],at(s),v*soft));
    // hand drums: tom on the beat, bongos answering
    if(sec==='A'||sec==='B'||sec==='I'){tom(at(0),.09*soft);bongo(at(2),true);bongo(at(3),false,.03);tom(at(4),.06*soft);bongo(at(6),true);bongo(at(7),false,.03)}
    // big friendly dino stomps every other bar
    if((sec==='A'||sec==='B')&&i%2===0){stomp(at(0));stomp(at(4),.12)}
    if(sec==='B'||(sec==='A'&&rep))pad(tones.map(m=>m-12),t,8*E,sec==='B'?.016:.011);
    // pan flute melody
    const mel=sec==='A'?MA1[i]:sec==='B'?MB1[i]:null;if(mel)mel.forEach(([s,m,l])=>{const tt=at(s);whistle(m,tt,l*E*.95,sec==='B'?.046:.052);if(sec==='A'&&rep&&l>=2)whistle(third(m),tt+.01,l*E*.95,.022,harm,false)});
    if(sec==='I'&&i===3)[74,77,81].forEach((m,j)=>marimba(m,at(4+j),.07));}
  // while popping: bright marimba runs and woodblock
  if(popLvl>.02){const up=tones.map(m=>m+12),run=[0,1,2,1,0,1,2,1];for(let s=0;s<8;s++){marimba(up[run[s]],at(s),.06,popG);if(s%2)clop(at(s),true,.025)}}
  // tornado: toms on every beat, bongo eighths
  if(torLvl>.02){for(let s=0;s<8;s+=2)tom(at(s),.12,tornG);for(let s=1;s<8;s+=2)bongo(at(s),true,.04,tornG)}}


// ---------- Frozen Night: a waltz (3/4) with music box, flute, plucked bass, sleigh bells ----------
function bell(m,t,vol,out){const f=mtof(m),dur=m<70?1.3:.95;[[1,1,dur],[2,.2,dur*.4],[3.98,.06,dur*.16]].forEach(([r,a,d])=>{const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f*r;
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol*a,t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(out||mar);g.connect(revIn);o.start(t);o.stop(t+d+.05)})}
function jingle(t,v=.006,out){for(let i=0;i<4;i++){const o=ac.createOscillator(),g=ac.createGain(),tt=t+i*.018+Math.random()*.01;o.frequency.value=2500+Math.random()*1100;g.gain.setValueAtTime(0,tt);g.gain.linearRampToValueAtTime(v,tt+.002);g.gain.exponentialRampToValueAtTime(.0001,tt+.16);o.connect(g).connect(out||bus);o.start(tt);o.stop(tt+.2)}}
const timp=(t,v=.12,out)=>drum(98,72,t,.7,v,out);
const CH2={F:[65,69,72],C:[64,67,72],Bb:[65,70,74],Gm:[67,70,74],Dm:[65,69,74]};
const BASS2={F:41,C:36,Bb:46,Gm:43,Dm:38};
const MA2=[[[0,72,2],[2,77,2],[4,81,2]],[[0,84,4],[4,81,2]],[[0,82,2],[2,81,2],[4,79,2]],[[0,77,6]],[[0,74,2],[2,79,2],[4,82,2]],[[0,81,3],[3,79,1],[4,76,2]],[[0,79,2],[2,76,2],[4,72,2]],[[0,77,6]]];
const MB2=[[[0,74,2],[2,77,2],[4,81,2]],[[0,82,4],[4,81,2]],[[0,81,2],[2,77,2],[4,72,2]],[[0,76,6]],[[0,74,2],[2,77,2],[4,81,2]],[[0,82,3],[3,81,1],[4,79,2]],[[0,79,2],[2,81,2],[4,82,2]],[[0,84,4],[4,79,2]]];
const FORM2=[['I',0],['I',1],['I',2],['I',3],...[0,1,2,3,4,5,6,7].map(i=>['A',i]),...[0,1,2,3,4,5,6,7].map(i=>['B',i]),...[0,1,2,3,4,5,6,7].map(i=>['A',i,1]),...[0,1,2,3,4,5,6,7].map(i=>['B',i]),...[0,1,2,3,4,5,6,7].map(i=>['A',i,1]),['O',0],['O',1],['O',2],['O',3],['Q',0],['Q',1],['Q',2],['Q',3],['Q',4]];
const PROG2={I:['F','C','F','C'],A:['F','F','Bb','F','Gm','C','C','F'],B:['Dm','Bb','F','C','Dm','Gm','C','C'],O:['F','Bb','C','F']};
function barFrozen(t,sec,i,nextCh,rep){const quiet=sec==='Q';const ch=quiet?'F':PROG2[sec][i],tones=CH2[ch],bs=BASS2[ch];const soft=sec==='O'?.6:1;
  const at=s=>t+s*E+(Math.random()-.5)*.008;
  if(!quiet){
    // oom-pah-pah: plucked bass on 1, soft music-box chords on 2 and 3
    logBass(bs,at(0),.13*soft);if(nextCh&&nextCh!==ch&&sec!=='O'&&i%2)logBass(BASS2[nextCh]+7,at(4),.06*soft);
    [2,4].forEach(s=>tones.forEach((m,j)=>bell(m,at(s)+j*.006,.026*soft)));
    if(sec==='A'||sec==='B')jingle(at(0),.005);
    if(sec==='B'||(sec==='A'&&rep))pad(tones.map(m=>m-12),t,6*E,sec==='B'?.015:.011);
    const mel=sec==='A'?MA2[i]:sec==='B'?MB2[i]:null;
    if(mel)mel.forEach(([s,m,l])=>{const tt=at(s);if(sec==='A'&&!rep)bell(m,tt,.07);else{whistle(m,tt,l*E*.95,.05);if(rep&&l>=2)bell(third(m),tt+.01,.04)}});
    if(sec==='I'&&i===3)[72,77,81,84].forEach((m,j)=>bell(m,at(1+j),.05));}
  // while popping: music-box sparkles running up and down
  if(popLvl>.02){const up=tones.map(m=>m+12),run=[0,1,2,1,2,1];for(let s=0;s<6;s++)bell(up[run[s]],at(s),.035,popG)}
  // tornado: sleigh bells on every eighth, timpani on the downbeat
  if(torLvl>.02){timp(at(0),.12,tornG);for(let s=0;s<6;s++)jingle(at(s),.006,tornG)}}

// ---------- Jungle Falls: calypso with steel pan, marimba, congas and shaker ----------
function steelPan(m,t,vol,out){const f=mtof(m),dur=m<64?1.1:.75;[[1,1,dur],[2.0,.3,dur*.45],[3.01,.07,dur*.2]].forEach(([r,a,d])=>{const o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.setValueAtTime(f*r*1.006,t);o.frequency.exponentialRampToValueAtTime(f*r,t+.06);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol*a,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(out||bus);o.start(t);o.stop(t+d+.05)})}
const CH3={C:[60,64,67],F:[60,65,69],G:[62,67,71],Am:[60,64,69],Dm:[62,65,69],E7:[62,64,68]};
const BASS3={C:36,F:41,G:43,Am:45,Dm:38,E7:40};
const MA3=[[[0,76,1],[1,79,1],[2,76,1],[3,72,1],[4,74,2],[6,76,2]],[[0,77,1],[1,76,1],[2,74,2],[4,72,4]],[[0,74,1],[1,76,1],[2,77,1],[3,79,1],[4,81,2],[6,79,2]],[[0,79,1],[1,77,1],[2,76,2],[4,74,4]],
  [[0,76,1],[1,79,1],[2,84,2],[4,81,1],[5,79,1],[6,76,2]],[[0,77,2],[2,81,1],[3,79,1],[4,77,2],[6,74,2]],[[0,76,1],[1,74,1],[2,72,1],[3,74,1],[4,76,2],[6,74,2]],[[0,72,6]]];
const MB3=[[[0,69,2],[2,72,1],[3,76,1],[4,81,3]],[[0,77,2],[2,76,1],[3,74,1],[4,72,2],[6,74,2]],[[0,79,1],[1,81,1],[2,79,1],[3,76,1],[4,74,4]],[[0,76,2],[2,79,2],[4,72,4]],
  [[0,69,2],[2,72,1],[3,76,1],[4,81,2],[6,84,2]],[[0,83,2],[2,81,1],[3,79,1],[4,77,2],[6,76,2]],[[0,74,1],[1,76,1],[2,77,2],[4,79,2],[6,80,2]],[[0,81,4],[4,79,2],[6,76,2]]];
const PROG3={I:['C','F','G','C'],A:['C','F','G','C','C','F','G','C'],B:['Am','F','C','G','Am','Dm','G','E7'],O:['C','F','G','C']};
const FORM3=FORM0;
function barJungle(t,sec,i,nextCh,rep){const quiet=sec==='Q';const ch=quiet?'C':PROG3[sec][i],tones=CH3[ch],bs=BASS3[ch];const soft=sec==='O'?.6:1;
  const at=s=>t+s*E+(s%2?SWING*E:0)+(Math.random()-.5)*.01;
  if(!quiet){
    // calypso bass: root, then the bouncy push on the "and" of two
    logBass(bs,at(0),.14*soft);logBass(bs+7,at(3),.1*soft);logBass(bs+12,at(4),.08*soft);logBass(bs+7,at(6),.08*soft);
    if(nextCh&&nextCh!==ch&&sec!=='O'){const to=BASS3[nextCh];logBass(to+(to>bs?-2:2),at(7),.06*soft)}
    // marimba strum on the off-beats (the calypso "chuck")
    [1,3,5,7].forEach(s=>tones.forEach((m,k)=>marimba(m+12,at(s)+k*.008,.035*soft)));
    // congas, bongos and shaker
    if(sec!=='I'||i>1){tom(at(0),.07*soft);bongo(at(2),true,.035);bongo(at(3),false,.03);tom(at(4),.05*soft);bongo(at(6),false,.035);
      if(sec==='B'){bongo(at(5),true,.03);bongo(at(7),true,.03);if(i%2)tom(at(7),.04)}else if(i%2)bongo(at(7),true,.022)}
    for(let s=0;s<8;s++)shaker(at(s),sec==='B'?(s%2?.025:.035):(s%2?.016:.024));
    // guiro scrape on the backbeat in the B section
    if(sec==='B'){noise(at(2),.16,.012,'bandpass',2400,3);noise(at(6),.16,.012,'bandpass',2400,3)}
    if(sec==='B'||(sec==='A'&&rep))pad(tones.map(m=>m-12),t,8*E,sec==='B'?.015:.01);
    // marimba counter-line under the B melody: rolling arpeggio low in the chord
    if(sec==='B'){const arp=[0,1,2,1,0,2,1,2];for(let s=0;s<8;s++)marimba(tones[arp[s]],at(s),.035)}
    // steel pan melody, with a soft echo pan a sixth below on repeats
    const mel=sec==='A'?MA3[i]:sec==='B'?MB3[i]:null;if(mel)mel.forEach(([s,m,l])=>{const tt=at(s);steelPan(m,tt,sec==='B'?.05:.058);if(l>=2)steelPan(m,tt+l*E*.5,.022);if(rep&&sec==='A')steelPan(m-9,tt+.012,.02,harm)});
    if(sec==='I'&&i===3)[72,76,79,84].forEach((m,j)=>steelPan(m,at(4+j),.05));}
  // while popping: bright pan arpeggios
  if(popLvl>.02){const up=tones.map(m=>m+12),run=[0,1,2,1,2,0,1,2];for(let s=0;s<8;s++)steelPan(up[run[s]],at(s),.03,popG)}
  if(torLvl>.02){for(let s=0;s<8;s+=2)tom(at(s),.12,tornG);for(let s=1;s<8;s+=2)bongo(at(s),true,.04,tornG)}
  // jungle birds: an occasional two-note call far off in the mix (more often in quiet and intro bars)
  if(Math.random()<(quiet||sec==='I'?.5:.18)){const b=84+[0,2,4,7][Math.floor(Math.random()*4)],tt=at(Math.floor(Math.random()*6));whistle(b,tt,E*.35,.012,harm,true);whistle(b+(Math.random()<.5?5:-3),tt+E*.45,E*.4,.01,harm,true)}}


// ---------- Candy Canyon: bouncy toy-box pop, music box melody, pizzicato bass, finger snaps and bubble pops ----------
function musicBox(m,t,vol,out){const f=mtof(m),dur=m<70?1.2:.8;[[1,1,dur],[2.76,.18,dur*.3],[5.4,.05,dur*.12]].forEach(([r,a,d])=>{const o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.value=f*r;
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol*a,t+.003);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(out||bus);const r2=ac.createGain();r2.gain.value=.35;g.connect(r2).connect(revIn);o.start(t);o.stop(t+d+.05)})}
function pizz(m,t,vol){const f=mtof(m),o=ac.createOscillator(),g=ac.createGain(),fl=ac.createBiquadFilter();o.type='triangle';o.frequency.value=f;fl.type='lowpass';fl.frequency.setValueAtTime(f*6,t);fl.frequency.exponentialRampToValueAtTime(f*1.5,t+.25);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+.45);o.connect(fl).connect(g).connect(bus);o.start(t);o.stop(t+.5)}
function bubble(t,v){const o=ac.createOscillator(),g=ac.createGain();o.type='sine';const f=500+Math.random()*500;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*2.2,t+.06);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.005);g.gain.exponentialRampToValueAtTime(.0001,t+.09);o.connect(g).connect(drm);o.start(t);o.stop(t+.12)}
const snap=(t,v)=>noise(t,.05,v,'bandpass',2600,1.4,drm);
const CH4={F:[65,69,72],Bb:[65,70,74],C:[64,67,72],Dm:[62,65,69],Gm:[62,67,70],C7:[64,67,70]};
const BASS4={F:41,Bb:46,C:36,Dm:38,Gm:43,C7:36};
const MA4=[[[0,72,1],[1,77,1],[2,76,1],[3,74,1],[4,72,2],[6,69,2]],[[0,70,1],[1,74,1],[2,72,1],[3,70,1],[4,69,4]],[[0,72,1],[1,76,1],[2,79,1],[3,76,1],[4,74,2],[6,72,2]],[[0,69,1],[1,72,1],[2,77,2],[4,76,1],[5,74,1],[6,72,2]],
  [[0,72,1],[1,77,1],[2,81,1],[3,79,1],[4,77,2],[6,74,2]],[[0,70,1],[1,74,1],[2,77,1],[3,74,1],[4,72,2],[6,70,2]],[[0,72,1],[1,74,1],[2,76,1],[3,79,1],[4,77,1],[5,76,1],[6,74,2]],[[0,77,6]]];
const MB4=[[[0,74,2],[2,77,1],[3,81,1],[4,79,2],[6,77,2]],[[0,74,1],[1,77,1],[2,79,2],[4,77,2],[6,74,2]],[[0,72,2],[2,77,1],[3,76,1],[4,77,4]],[[0,79,1],[1,77,1],[2,76,1],[3,74,1],[4,72,4]],
  [[0,74,2],[2,77,1],[3,81,1],[4,86,2],[6,84,2]],[[0,82,2],[2,79,1],[3,77,1],[4,74,2],[6,79,2]],[[0,76,1],[1,79,1],[2,84,2],[4,82,1],[5,79,1],[6,76,2]],[[0,76,2],[2,79,2],[4,82,2],[6,84,2]]];
const PROG4={I:['F','Bb','C','F'],A:['F','Bb','C','F','F','Bb','C','F'],B:['Dm','Bb','F','C','Dm','Gm','C','C7'],O:['F','Bb','C','F']};
function barCandy(t,sec,i,nextCh,rep){const quiet=sec==='Q';const ch=quiet?'F':PROG4[sec][i],tones=CH4[ch],bs=BASS4[ch];const soft=sec==='O'?.6:1;
  const at=s=>t+s*E+(s%2?SWING*E:0)+(Math.random()-.5)*.008;
  if(!quiet){
    // pizzicato bass: root and fifth, bouncing
    pizz(bs,at(0),.13*soft);pizz(bs+7,at(2),.09*soft);pizz(bs+12,at(4),.1*soft);pizz(bs+7,at(6),.08*soft);
    // toy piano chords on the off-beats
    [1,3,5,7].forEach(s=>tones.forEach((m,k)=>musicBox(m+12,at(s)+k*.006,.018*soft,mar)));
    // finger snaps on 2 and 4, soft brush eighths, bubble pops sprinkled in
    if(sec!=='I'||i>1){snap(at(2),.05*soft);snap(at(6),.05*soft);for(let s=0;s<8;s++)brush(at(s),s%2?.008:.012);if(Math.random()<.6)bubble(at(Math.floor(Math.random()*8)),.03);if(sec==='B'){tom(at(0),.05);bongo(at(5),true,.03)}}
    if(sec==='B'||(sec==='A'&&rep))pad(tones.map(m=>m-12),t,8*E,sec==='B'?.014:.009);
    // music box melody, with a glockenspiel octave double on repeats
    const mel=sec==='A'?MA4[i]:sec==='B'?MB4[i]:null;if(mel)mel.forEach(([s,m,l])=>{const tt=at(s);musicBox(m,tt,sec==='B'?.05:.056,lead);if(rep)bell(m+12,tt+.01,.016,harm);if(l>=2)musicBox(m,tt+l*E*.5,.018,lead)});
    if(sec==='I'&&i===3)[77,81,84,89].forEach((m,j)=>musicBox(m,at(4+j),.05,lead))}
  // while popping: sparkling music-box arpeggios and extra bubbles
  if(popLvl>.02){const up=tones.map(m=>m+24),run=[0,1,2,1,2,0,1,2];for(let s=0;s<8;s++)musicBox(up[run[s]],at(s),.02,popG);if(Math.random()<.5)bubble(at(3),.025)}
  if(torLvl>.02){for(let s=0;s<8;s+=2)tom(at(s),.1,tornG);for(let s=1;s<8;s+=2)snap(at(s),.06)}}

// ---------- Crystal Caverns: slow, echoing and glassy. Bell melody over long pads, a soft heartbeat bass, dripping chimes ----------
const CH5={Em:[64,67,71],C:[64,67,72],G:[62,67,71],D:[62,66,69],Am:[64,69,72],Bm:[62,66,71],Cmaj7:[64,67,71]};
const BASS5={Em:40,C:36,G:43,D:38,Am:45,Bm:47,Cmaj7:36};
const MA5=[[[0,76,3],[3,79,1],[4,78,4]],[[0,76,2],[2,74,2],[4,71,4]],[[0,74,3],[3,76,1],[4,79,2],[6,78,2]],[[0,76,8]],[[0,83,3],[3,81,1],[4,79,4]],[[0,78,2],[2,79,2],[4,76,4]],[[0,74,2],[2,76,2],[4,78,2],[6,79,2]],[[0,76,8]]];
const MB5=[[[0,72,2],[2,76,2],[4,79,4]],[[0,81,3],[3,79,1],[4,76,4]],[[0,71,2],[2,74,2],[4,79,4]],[[0,78,4],[4,74,4]],[[0,72,2],[2,79,2],[4,84,4]],[[0,83,3],[3,81,1],[4,79,4]],[[0,81,2],[2,79,2],[4,78,4]],[[0,78,4],[4,81,4]]];
const PROG5={I:['Em','Cmaj7','Em','Cmaj7'],A:['Em','C','G','D','Em','C','Am','Bm'],B:['C','G','D','Em','C','G','Am','D'],O:['Em','Cmaj7','Em','Em']};
function drip(t,v){const o=ac.createOscillator(),g=ac.createGain();o.type='sine';const f=1400+Math.random()*900;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*.55,t+.08);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+.16);o.connect(g);g.connect(drm);const r=ac.createGain();r.gain.value=.8;g.connect(r).connect(revIn);o.start(t);o.stop(t+.2)}
function barCrystal(t,sec,i,nextCh,rep){const quiet=sec==='Q';const ch=quiet?'Em':PROG5[sec][i],tones=CH5[ch],bs=BASS5[ch];const soft=sec==='O'?.6:1;
  const at=s=>t+s*E+(Math.random()-.5)*.006;
  // long shimmering pad under everything (quiet too)
  pad(tones.map(m=>m-12),t,8*E,(quiet?.008:.013)*soft);
  if(!quiet){
    // heartbeat bass: a low pluck on 1 and the and-of-1, a fifth on 5
    pizz(bs,at(0),.12*soft);pizz(bs,at(1),.06*soft);pizz(bs+7,at(4),.08*soft);
    // slow glassy arpeggio high up, one note per beat
    const up=tones.map(m=>m+12),run=[0,1,2,1,0,2,1,2];for(let s=0;s<8;s+=sec==='I'?2:1)musicBox(up[run[s]],at(s),.014*soft,mar);
    // drips in the dark, a soft brush on 3 and 7
    if(Math.random()<.7)drip(at(Math.floor(Math.random()*8)),.025);if(sec!=='I'){brush(at(2),.01);brush(at(6),.01);if(sec==='B')tom(at(0),.04)}
    // bell melody, doubled an octave up on repeats
    const mel=sec==='A'?MA5[i]:sec==='B'?MB5[i]:null;if(mel)mel.forEach(([s,mm,l])=>{const tt=at(s);bell(mm,tt,.05,lead);if(rep)bell(mm+12,tt+.012,.014,harm);if(l>=4)bell(mm+7,tt+l*E*.5,.016,harm)})}
  else if(Math.random()<.5)drip(at(Math.floor(Math.random()*8)),.02);
  // while popping: a cascade of glassy notes
  if(popLvl>.02){const up=tones.map(m=>m+24),run=[2,1,0,1,2,1,0,2];for(let s=0;s<8;s++)musicBox(up[run[s]],at(s),.018,popG);if(Math.random()<.5)drip(at(3),.02)}
  if(torLvl>.02){for(let s=0;s<8;s+=2)tom(at(s),.1,tornG)}}

// ---------- Sunken Reef: lazy island-dub on the sea floor. Steel-drum melody, off-beat organ skank, round bass, bubbles ----------
function steel(m,t,vol,out){const f=mtof(m);[[1,1,.9],[2,.35,.5],[3.01,.12,.25],[4.2,.05,.12]].forEach(([r,a,d])=>{const o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.value=f*r;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol*a,t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(out||bus);const r2=ac.createGain();r2.gain.value=.3;g.connect(r2).connect(revIn);o.start(t);o.stop(t+d+.05)})}
const CH6={D:[62,66,69],G:[62,67,71],A:[61,64,69],Bm:[62,66,71],Em:[64,67,71],A7:[61,64,67]};
const BASS6={D:38,G:43,A:45,Bm:47,Em:40,A7:45};
const MA6=[[[0,74,2],[2,76,1],[3,78,1],[4,81,2],[6,78,2]],[[0,79,2],[2,78,1],[3,76,1],[4,74,4]],[[0,73,2],[2,76,2],[4,81,1],[5,79,1],[6,76,2]],[[0,74,6]],[[0,81,2],[2,83,1],[3,81,1],[4,78,2],[6,76,2]],[[0,79,1],[1,78,1],[2,76,2],[4,74,4]],[[0,76,2],[2,78,2],[4,79,1],[5,78,1],[6,76,2]],[[0,74,6]]];
const MB6=[[[0,71,2],[2,74,2],[4,78,2],[6,76,2]],[[0,74,2],[2,79,2],[4,78,4]],[[0,76,2],[2,73,2],[4,76,2],[6,81,2]],[[0,79,4],[4,78,4]],[[0,71,1],[1,74,1],[2,78,2],[4,83,2],[6,81,2]],[[0,79,2],[2,76,2],[4,74,4]],[[0,76,2],[2,79,2],[4,81,2],[6,79,2]],[[0,78,4],[4,76,4]]];
const PROG6={I:['D','G','D','A'],A:['D','G','A','D','D','G','A7','D'],B:['Bm','G','D','A','Bm','Em','A','A7'],O:['D','G','A','D']};
function barReef(t,sec,i,nextCh,rep){const quiet=sec==='Q';const ch=quiet?'D':PROG6[sec][i],tones=CH6[ch],bs=BASS6[ch];const soft=sec==='O'?.6:1;
  const at=s=>t+s*E+(s%2?SWING*E:0)+(Math.random()-.5)*.008;
  if(!quiet){
    // round, dubby bass: root on 1, a pickup into the fifth
    pizz(bs,at(0),.15*soft);pizz(bs,at(3),.07*soft);pizz(bs+7,at(4),.11*soft);pizz(bs+12,at(7),.06*soft);
    // off-beat skank chords (soft organ via pad blips)
    [1,3,5,7].forEach(s=>tones.forEach((m,k)=>musicBox(m,at(s)+k*.005,.012*soft,mar)));
    // rim clicks and bubbles
    if(sec!=='I'||i>1){snap(at(4),.04*soft);for(let s=0;s<8;s+=2)brush(at(s),.01);if(Math.random()<.8)bubble(at(Math.floor(Math.random()*8)),.035);if(sec==='B'){bongo(at(3),true,.035);bongo(at(6),false,.03)}}
    if(sec==='B'||(sec==='A'&&rep))pad(tones.map(m=>m-12),t,8*E,sec==='B'?.013:.008);
    const mel=sec==='A'?MA6[i]:sec==='B'?MB6[i]:null;if(mel)mel.forEach(([s,m,l])=>{const tt=at(s);steel(m,tt,sec==='B'?.05:.058,lead);if(l>=2)steel(m,tt+E,.022,lead);if(rep)steel(m+12,tt+.01,.014,harm)})}
  else if(Math.random()<.5)bubble(at(Math.floor(Math.random()*8)),.025);
  if(popLvl>.02){const up=tones.map(m=>m+12),run=[0,1,2,1,2,0,1,2];for(let s=0;s<8;s++)steel(up[run[s]],at(s),.02,popG);if(Math.random()<.6)bubble(at(5),.03)}
  if(torLvl>.02){for(let s=0;s<8;s+=2)tom(at(s),.1,tornG)}}

// ---------- Sky Islands: breezy and bright. A breathy flute over harp arpeggios, plucked bass, shakers and wind ----------
function flute(m,t,dur,vol,out){const f=mtof(m),o=ac.createOscillator(),g=ac.createGain(),v=ac.createOscillator(),vg=ac.createGain();o.type='sine';o.frequency.value=f;v.frequency.value=5.2;vg.gain.setValueAtTime(0,t);vg.gain.linearRampToValueAtTime(f*.006,t+dur*.6);v.connect(vg).connect(o.frequency);
  const o2=ac.createOscillator(),g2=ac.createGain();o2.type='triangle';o2.frequency.value=f*2;g2.gain.value=.12;o2.connect(g2).connect(g);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.06);g.gain.setValueAtTime(vol*.85,t+dur*.8);g.gain.exponentialRampToValueAtTime(.0001,t+dur+.15);o.connect(g);g.connect(out||bus);const r=ac.createGain();r.gain.value=.4;g.connect(r).connect(revIn);
  [o,o2,v].forEach(x=>{x.start(t);x.stop(t+dur+.2)});noise(t,.08,vol*.25,'bandpass',f*2,2,out||bus)}
const CH7={G:[67,71,74],C:[67,72,76],D:[66,69,74],Em:[67,71,76],Am:[69,72,76],D7:[66,69,72]};
const BASS7={G:43,C:36,D:38,Em:40,Am:45,D7:38};
const MA7=[[[0,79,3],[3,81,1],[4,83,2],[6,81,2]],[[0,79,2],[2,76,2],[4,74,4]],[[0,74,2],[2,78,2],[4,81,3],[7,79,1]],[[0,79,6]],[[0,83,3],[3,84,1],[4,86,2],[6,83,2]],[[0,84,2],[2,81,2],[4,79,4]],[[0,76,2],[2,79,2],[4,78,2],[6,74,2]],[[0,79,6]]];
const MB7=[[[0,76,2],[2,79,2],[4,83,4]],[[0,81,2],[2,79,2],[4,76,4]],[[0,72,2],[2,76,2],[4,79,2],[6,84,2]],[[0,83,4],[4,81,4]],[[0,76,2],[2,79,2],[4,84,3],[7,83,1]],[[0,81,2],[2,79,2],[4,76,4]],[[0,74,2],[2,78,2],[4,81,2],[6,84,2]],[[0,83,4],[4,86,4]]];
const PROG7={I:['G','C','G','D'],A:['G','C','D','G','G','C','D7','G'],B:['Em','C','G','D','Em','Am','D','D7'],O:['G','C','D','G']};
function barSky(t,sec,i,nextCh,rep){const quiet=sec==='Q';const ch=quiet?'G':PROG7[sec][i],tones=CH7[ch],bs=BASS7[ch];const soft=sec==='O'?.6:1;
  const at=s=>t+s*E+(s%2?SWING*E:0)+(Math.random()-.5)*.008;
  if(!quiet){
    pizz(bs,at(0),.12*soft);pizz(bs+7,at(3),.07*soft);pizz(bs+12,at(4),.09*soft);pizz(bs+7,at(6),.06*soft);
    // harp arpeggio rolling up and down
    const up=[tones[0]-12,tones[1]-12,tones[2]-12,tones[0],tones[1],tones[2],tones[1],tones[0]];for(let s=0;s<8;s++)musicBox(up[s],at(s),.016*soft,mar);
    if(sec!=='I'||i>1){for(let s=0;s<8;s++)brush(at(s),s%2?.012:.008);if(sec==='B'){tom(at(0),.05);snap(at(4),.04)}}
    if(sec==='B'||(sec==='A'&&rep))pad(tones.map(m=>m-12),t,8*E,sec==='B'?.012:.008);
    const mel=sec==='A'?MA7[i]:sec==='B'?MB7[i]:null;if(mel)mel.forEach(([s,m,l])=>{const tt=at(s);flute(m,tt,l*E*.95,sec==='B'?.045:.05,lead);if(rep)bell(m+12,tt+.01,.012,harm)})}
  else noise(at(0),2.2,.012,'bandpass',600,.6);
  if(popLvl>.02){const up=tones.map(m=>m+12),run=[0,1,2,1,2,0,1,2];for(let s=0;s<8;s++)musicBox(up[run[s]],at(s),.02,popG)}
  if(torLvl>.02){for(let s=0;s<8;s+=2)tom(at(s),.1,tornG)}}

// ---------- Alien Crater: retro sci-fi. A wobbly theremin melody, bubbling square-wave arpeggios, a pulsing bass and laser zaps ----------
function theremin(m,t,dur,vol,out){const f=mtof(m),o=ac.createOscillator(),g=ac.createGain(),v=ac.createOscillator(),vg=ac.createGain();o.type='sine';o.frequency.setValueAtTime(f*.97,t);o.frequency.exponentialRampToValueAtTime(f,t+.12);v.frequency.value=6.5;vg.gain.value=f*.018;v.connect(vg).connect(o.frequency);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.1);g.gain.setValueAtTime(vol,t+dur*.75);g.gain.exponentialRampToValueAtTime(.0001,t+dur+.2);o.connect(g);g.connect(out||bus);const r=ac.createGain();r.gain.value=.5;g.connect(r).connect(revIn);[o,v].forEach(x=>{x.start(t);x.stop(t+dur+.25)})}
function blipSq(m,t,vol,out){const o=ac.createOscillator(),g=ac.createGain(),fl=ac.createBiquadFilter();o.type='square';o.frequency.value=mtof(m);fl.type='lowpass';fl.frequency.value=2200;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+.16);o.connect(fl).connect(g).connect(out||bus);o.start(t);o.stop(t+.2)}
function zap(t,v){const o=ac.createOscillator(),g=ac.createGain();o.type='sawtooth';o.frequency.setValueAtTime(1800,t);o.frequency.exponentialRampToValueAtTime(120,t+.25);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+.28);o.connect(g).connect(drm);o.start(t);o.stop(t+.3)}
const CH8={Am:[69,72,76],F:[69,72,77],G:[67,71,74],E:[68,71,76],Dm:[69,74,77],E7:[68,71,74]};
const BASS8={Am:33,F:29,G:31,E:28,Dm:38,E7:28};
const MA8=[[[0,81,3],[3,79,1],[4,76,4]],[[0,77,2],[2,76,2],[4,72,4]],[[0,74,3],[3,76,1],[4,79,4]],[[0,76,8]],[[0,84,3],[3,83,1],[4,81,4]],[[0,77,2],[2,79,2],[4,81,4]],[[0,79,2],[2,77,2],[4,76,2],[6,74,2]],[[0,76,8]]];
const MB8=[[[0,74,4],[4,77,4]],[[0,81,4],[4,79,4]],[[0,72,2],[2,76,2],[4,79,4]],[[0,80,4],[4,76,4]],[[0,74,2],[2,77,2],[4,81,4]],[[0,84,4],[4,81,4]],[[0,79,4],[4,77,4]],[[0,80,4],[4,83,4]]];
const PROG8={I:['Am','F','Am','E'],A:['Am','F','G','Am','Am','F','E','E7'],B:['Dm','Am','F','E','Dm','Am','E','E7'],O:['Am','F','E','Am']};
function barAlien(t,sec,i,nextCh,rep){const quiet=sec==='Q';const ch=quiet?'Am':PROG8[sec][i],tones=CH8[ch],bs=BASS8[ch];const soft=sec==='O'?.6:1;
  const at=s=>t+s*E+(Math.random()-.5)*.006;
  pad(tones.map(m=>m-12),t,8*E,(quiet?.008:.011)*soft);
  if(!quiet){
    // pulsing octave bass
    for(let s=0;s<8;s++)pizz(bs+(s%2?12:0),at(s),(s%2?.06:.11)*soft);
    // bubbling square arpeggio
    const run=[0,1,2,1,2,0,2,1];for(let s=0;s<8;s++)blipSq(tones[run[s]]+(s>3?12:0),at(s),.012*soft,mar);
    if(sec!=='I'||i>1){snap(at(2),.04*soft);snap(at(6),.04*soft);tom(at(0),.06*soft);if(Math.random()<.3)zap(at(7),.02)}
    const mel=sec==='A'?MA8[i]:sec==='B'?MB8[i]:null;if(mel)mel.forEach(([s,m,l])=>{const tt=at(s);theremin(m,tt,l*E*.95,sec==='B'?.05:.055,lead);if(rep)bell(m+12,tt+.01,.012,harm)})}
  else if(Math.random()<.4)zap(at(Math.floor(Math.random()*8)),.012);
  if(popLvl>.02){const up=tones.map(m=>m+12),run=[0,1,2,1,2,0,1,2];for(let s=0;s<8;s++)blipSq(up[run[s]],at(s),.016,popG)}
  if(torLvl>.02){for(let s=0;s<8;s+=2)tom(at(s),.1,tornG)}}

// ---------- The Moon: the grand finale. Slow and huge: a bell and flute anthem over choir pads, timpani and a heartbeat bass ----------
const CH9={C:[64,67,72],F:[65,69,72],G:[67,71,74],Am:[64,69,72],D:[66,69,74],Fm:[65,68,72],G7:[65,67,71]};
const BASS9={C:36,F:41,G:43,Am:45,D:38,Fm:41,G7:43};
const MA9=[[[0,72,3],[3,74,1],[4,76,4]],[[0,77,3],[3,76,1],[4,74,4]],[[0,76,2],[2,79,2],[4,84,4]],[[0,83,4],[4,79,4]],[[0,81,3],[3,79,1],[4,77,4]],[[0,76,2],[2,77,2],[4,79,4]],[[0,81,2],[2,79,2],[4,77,2],[6,74,2]],[[0,72,8]]];
const MB9=[[[0,76,4],[4,79,4]],[[0,84,4],[4,83,4]],[[0,81,3],[3,79,1],[4,76,4]],[[0,78,4],[4,74,4]],[[0,77,4],[4,80,4]],[[0,84,4],[4,79,4]],[[0,77,2],[2,79,2],[4,83,4]],[[0,86,4],[4,84,4]]];
const PROG9={I:['C','F','C','G'],A:['C','F','Am','G','F','C','G7','C'],B:['Am','F','C','D','Fm','C','G','G7'],O:['C','F','G','C']};
function barMoon(t,sec,i,nextCh,rep){const quiet=sec==='Q';const ch=quiet?'C':PROG9[sec][i],tones=CH9[ch],bs=BASS9[ch];const soft=sec==='O'?.6:1;
  const at=s=>t+s*E+(Math.random()-.5)*.006;
  pad(tones.map(m=>m-12),t,8*E,(quiet?.01:sec==='B'?.018:.014)*soft);if(!quiet)pad(tones,t,8*E,.006*soft);
  if(!quiet){
    pizz(bs,at(0),.14*soft);pizz(bs,at(.5),.06*soft);pizz(bs+7,at(4),.1*soft);
    if(sec!=='I'){tom(at(0),.09*soft);tom(at(4),.06*soft);if(sec==='B'){tom(at(6),.05);tom(at(7),.06)}for(let s=0;s<8;s+=2)brush(at(s),.009)}
    const up=tones.map(m=>m+12),run=[0,1,2,1];for(let s=0;s<8;s+=2)musicBox(up[run[s/2]],at(s),.013*soft,mar);
    const mel=sec==='A'?MA9[i]:sec==='B'?MB9[i]:null;if(mel)mel.forEach(([s,m,l])=>{const tt=at(s);bell(m,tt,.05,lead);flute(m,tt,l*E*.95,.03,lead);if(rep)bell(m+12,tt+.01,.014,harm)})}
  if(popLvl>.02){const up=tones.map(m=>m+24),run=[0,1,2,1,2,0,1,2];for(let s=0;s<8;s++)musicBox(up[run[s]],at(s),.018,popG)}
  if(torLvl>.02){for(let s=0;s<8;s+=2)tom(at(s),.1,tornG)}}

const THEMES=[{bpm:92,swing:.2,root:55,scale:[0,2,4,5,7,9,11],form:FORM0,prog:PROG0,quiet:'G',bar:barGulch},
  {bpm:84,swing:.08,root:62,scale:[0,2,3,5,7,9,10],form:FORM1,prog:PROG1,quiet:'Dm',bar:barBad},
  {bpm:132,swing:0,root:65,scale:[0,2,4,5,7,9,11],form:FORM2,prog:PROG2,quiet:'F',bar:barFrozen,steps:6},
  {bpm:104,swing:.14,root:60,scale:[0,2,4,5,7,9,11],form:FORM3,prog:PROG3,quiet:'C',bar:barJungle},
  {bpm:112,swing:.12,root:65,scale:[0,2,4,5,7,9,11],form:FORM0,prog:PROG4,quiet:'F',bar:barCandy},
  {bpm:76,swing:0,root:64,scale:[0,2,3,5,7,9,10],form:FORM0,prog:PROG5,quiet:'Em',bar:barCrystal},
  {bpm:96,swing:.16,root:62,scale:[0,2,4,5,7,9,11],form:FORM0,prog:PROG6,quiet:'D',bar:barReef},
  {bpm:120,swing:.1,root:67,scale:[0,2,4,5,7,9,11],form:FORM0,prog:PROG7,quiet:'G',bar:barSky},
  {bpm:100,swing:0,root:57,scale:[0,2,3,5,7,8,10],form:FORM0,prog:PROG8,quiet:'Am',bar:barAlien},
  {bpm:84,swing:0,root:60,scale:[0,2,4,5,7,9,11],form:FORM0,prog:PROG9,quiet:'C',bar:barMoon}];
let themeI=0;const TH=()=>THEMES[themeI];
function useTheme(i){themeI=i;E=60/THEMES[i].bpm/2;SWING=THEMES[i].swing;if(echoDl)echoDl.delayTime.setValueAtTime(E*3+SWING*E,ac.currentTime)}
// ---------- scheduler ----------
function build(){bus=ac.createGain();const warm=ac.createBiquadFilter(),comp=ac.createDynamicsCompressor();warm.type='lowpass';warm.frequency.value=3800;warm.Q.value=.5;
  comp.threshold.value=-26;comp.knee.value=18;comp.ratio.value=3;comp.attack.value=.012;comp.release.value=.3;
  lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=18000;bus.connect(warm).connect(comp).connect(lp).connect(master);MUS._out=lp;bus.gain.value=0;
  const pan=(v,g=1)=>{const n=ac.createGain(),p=ac.createStereoPanner();n.gain.value=g;p.pan.value=v;n.connect(p).connect(bus);return n};
  gtr=pan(-.22);lead=pan(.05);harm=pan(-.35);padB=pan(0);mar=pan(.18);drm=pan(-.12);
  popG=ac.createGain();popG.gain.value=0;const pp=ac.createStereoPanner();pp.pan.value=.3;popG.connect(pp).connect(bus);tornG=ac.createGain();tornG.gain.value=0;tornG.connect(bus);
  // canyon echo on the whistle
  echoIn=ac.createGain();echoIn.gain.value=.18;const dl=ac.createDelay(1.5),fb=ac.createGain(),ef=ac.createBiquadFilter();echoDl=dl;dl.delayTime.value=E*3+SWING*E;fb.gain.value=.22;ef.type='lowpass';ef.frequency.value=1600;
  echoIn.connect(dl);dl.connect(ef).connect(fb).connect(dl);ef.connect(bus);
  // soft open-air reverb
  revIn=ac.createGain();revIn.gain.value=.13;const cv=ac.createConvolver(),L=Math.floor(ac.sampleRate*2.2),ir=ac.createBuffer(2,L,ac.sampleRate);
  for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<L;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/L,3.2)}cv.buffer=ir;revIn.connect(cv).connect(bus);MUS.ready=true}
const levelFor=st=>st==='on'?settings.mus:st==='dim'?settings.mus*.4:0;
function state(){if(!playing||document.hidden)return'off';if(ended)return'end';if(!$('pause').hidden||shopOpen)return'dim';return'on'}
function tick(){if(!ac||ac.state!=='running'||!master)return;if(!bus)build();const now=ac.currentTime,st=state();
  // overall level and pause dulling
  if(st!==lastState){const g=bus.gain,f=lp.frequency;g.cancelScheduledValues(now);f.cancelScheduledValues(now);g.setValueAtTime(g.value,now);f.setValueAtTime(f.value,now);
    const lv=levelFor(st);g.linearRampToValueAtTime(lv,now+(st==='off'?.4:1.2));f.exponentialRampToValueAtTime(st==='dim'?700:18000,now+.8);
    if(st==='on'&&(lastState==='off'||lastState==='')&&!started){started=true;useTheme(Math.min(curA,THEMES.length-1));nextT=now+1.2;step=0}lastState=st}
  if(!started||st==='off'||st==='end')return;
  // reactive layers
  const popping=beam.visible;popLvl+=((popping?1:0)-popLvl)*(popping?.08:.025);torLvl+=((BUFF.tornado>0?1:0)-torLvl)*.05;
  popG.gain.setTargetAtTime(popLvl*.9,now,.15);tornG.gain.setTargetAtTime(torLvl,now,.2);
  // crossing into another area: fade out, switch theme, fade back in
  const want=Math.min(curA,THEMES.length-1);
  if(want!==themeI&&!switchAt){switchAt=now+1.6;const g=bus.gain;g.cancelScheduledValues(now);g.setValueAtTime(g.value,now);g.linearRampToValueAtTime(0,now+1.5)}
  if(switchAt){if(now<switchAt)return;switchAt=0;useTheme(want);step=0;cycle=0;nextT=now+.3;const g=bus.gain;g.cancelScheduledValues(now);g.setValueAtTime(0,now);g.linearRampToValueAtTime(levelFor(st),now+1.8)}
  if(nextT<now-.5)nextT=now+.1;
  const T=TH(),F=T.form;
  while(nextT<now+.25){const [sec,i,rep]=F[step],nx=F[(step+1)%F.length];T.bar(nextT,sec,i,nx[0]==='Q'?T.quiet:T.prog[nx[0]][nx[1]],!!rep);nextT+=(T.steps||8)*E;step++;if(step>=F.length){step=0;cycle++}}}
setInterval(tick,60);
MUS.duck=()=>{if(!bus)return;const now=ac.currentTime,g=bus.gain;g.cancelScheduledValues(now);g.setValueAtTime(g.value,now);g.linearRampToValueAtTime(settings.mus*.3,now+.15);g.linearRampToValueAtTime(settings.mus*(state()==='dim'?.4:1),now+2.2)};
MUS.setVol=v=>{settings.mus=v;if(bus&&lastState==='on'){bus.gain.cancelScheduledValues(ac.currentTime);bus.gain.setTargetAtTime(v,ac.currentTime,.05)}};
})();
