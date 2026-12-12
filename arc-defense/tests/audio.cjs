// Test the actual embedded soundtrack with an instrumented Web Audio clock.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const source=html.match(/<script id="arc-audio-v912-engine">([\s\S]*?)<\/script>/)[1];
function fixture(dataset={gameMode:'anomaly',anomalyStage:'01'}){
 const notes=[],noises=[],controls=new Map(),listeners=new Map();let ac,timer;
 function param(v=0){return {value:v,setValueAtTime(n,t){assert(Number.isFinite(n)&&Number.isFinite(t));this.value=n},exponentialRampToValueAtTime(n,t){assert(n>0&&Number.isFinite(t));this.value=n},setTargetAtTime(n,t,k){assert(Number.isFinite(n)&&Number.isFinite(t)&&k>0);this.value=n},cancelScheduledValues(){}}}
 function node(){return {connect(){},gain:param(),frequency:param(),threshold:param(),knee:param(),ratio:param(),attack:param(),release:param()}}
 class AudioContext {
  constructor(){ac=this;this.currentTime=0;this.sampleRate=22050;this.destination=node();this.state='running'}
  createGain(){return node()} createBiquadFilter(){return node()} createDynamicsCompressor(){return node()}
  createOscillator(){const n=node(),entry={};n.frequency.setValueAtTime=(hz,t)=>{assert(hz>=35&&Number.isFinite(t));entry.hz=hz;entry.at=t};n.start=t=>{entry.type=n.type;entry.at=t;notes.push(entry)};n.stop=t=>{assert(t>entry.at);entry.end=t};return n}
  createBuffer(ch,size){return {getChannelData:()=>new Float32Array(size)}}
  createBufferSource(){const n=node();n.start=t=>noises.push(t);n.stop=()=>{};return n}
  resume(){this.state='running';return Promise.resolve()} suspend(){this.state='suspended';return Promise.resolve()}
 }
 function get(id){if(!controls.has(id))controls.set(id,{hidden:true,checked:true,value:'',textContent:'',addEventListener(k,fn){listeners.set(id+':'+k,fn)}});return controls.get(id)}
 const document={getElementById:get,body:{dataset},readyState:'complete',addEventListener(){}};
 const window={AudioContext};
 const ctx=vm.createContext({document,window,localStorage:{getItem:()=>null,setItem(){}},setInterval(fn){timer=fn;return 1},console});
 const instrument=source.replace('window.arcAudio={effect:cue,mode,pause,unlock:ensure};','window.arcAudio={effect:cue,mode,pause,unlock:ensure};window.probe={schedule,stepDuration,identifyTrack,setTrack:n=>trackKey=n,state:()=>({seq,nextTime,mode:state.mode,trackKey,paused:state.paused})};');
 vm.runInContext(instrument,ctx);assert(window.arcAudio.unlock());
 return {audio:window.arcAudio,probe:window.probe,notes,noises,click:()=>listeners.get('arcAudioTest:click')(),get,step(dt){ac.currentTime+=dt;timer()},clear(){notes.length=noises.length=0}};
}
function barSignature(f,bar){f.clear();for(let p=0;p<16;p++)f.probe.schedule(bar*16+p,1+p*.11);assert(f.notes.length>0);assert(f.notes.every(n=>Number.isFinite(n.hz)&&n.end>n.at));return JSON.stringify({notes:f.notes.map(n=>[n.hz,n.type,n.at]),noise:f.noises})}
const f=fixture();
f.audio.mode('stage');
for(let key=0;key<3;key++){
 f.probe.setTrack(key);assert(f.probe.stepDuration()>=60/144/4&&f.probe.stepDuration()<=60/136/4);
 const bars=Array.from({length:64},(_,i)=>barSignature(f,i));
 assert(new Set(bars).size>24,'arrangement must vary across the 64 bars');
 const full=bars[9],breakdown=bars[25];assert.notEqual(full,breakdown);
 assert.notEqual(bars[0],barSignature(f,64),'second cycle changes arrangement');
}
f.probe.setTrack(0);const first=barSignature(f,9);f.probe.setTrack(1);assert.notEqual(first,barSignature(f,9),'distinct palettes');
f.clear();for(let i=0;i<100;i++)f.step(.125);
const seq=f.probe.state().seq;assert(seq>64);
f.audio.mode('alert');assert.equal(f.probe.state().mode,'stage');assert.equal(f.probe.state().seq,seq);
f.step(.125);assert(f.probe.state().seq>seq);
f.audio.pause(true);const paused=f.probe.state().seq;for(let i=0;i<60;i++)f.step(.125);assert.equal(f.probe.state().seq,paused);
f.audio.pause(false);f.step(.125);assert(f.probe.state().seq>paused);
f.audio.mode('boss');assert.equal(f.probe.state().mode,'boss');const boss=barSignature(f,4);
for(let i=0;i<10;i++)f.step(.125);const bossSeq=f.probe.state().seq;
f.audio.mode('bossPhase2');assert.equal(f.probe.state().seq,bossSeq);assert.notEqual(boss,barSignature(f,4));assert(f.probe.stepDuration()<60/144/4);
f.audio.mode('victory');const done=f.probe.state().seq;f.step(1);assert.equal(f.probe.state().seq,done);
f.audio.mode('ambient');f.click();assert.equal(f.probe.state().mode,'stage');assert.match(f.get('arcAudioTest').textContent,/Stop preview/);f.click();assert.equal(f.probe.state().mode,'ambient');
console.log('PASS soundtrack: all palettes, 64 bars, alternate cycle, wave continuity, pause, boss acceleration, menu preview and victory');
