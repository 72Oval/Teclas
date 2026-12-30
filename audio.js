let ctx,out;
const voices=new Map();
export function audio(){
 if(!ctx){
  ctx=new (window.AudioContext||window.webkitAudioContext)();
  const comp=ctx.createDynamicsCompressor();out=ctx.createGain();out.gain.value=.5;
  out.connect(comp).connect(ctx.destination);
 }
 if(ctx.state==='suspended')ctx.resume();
 return ctx;
}
// partials: [múltiplo da frequência, volume]
const TIMBRES={
 piano:{type:'sine',partials:[[1,1],[2,.45],[3,.2],[4,.1],[5,.05]],attack:.005,decay:1.4,sustain:0,release:.25},
 church:{type:'sine',partials:[[.5,.5],[1,1],[2,.6],[4,.35],[8,.15]],attack:.07,decay:.1,sustain:.6,release:.5},
 hammond:{type:'sine',partials:[[.5,.8],[1.5,.5],[1,1],[2,.6],[3,.4],[4,.3]],attack:.008,decay:.1,sustain:.6,release:.06,vibrato:6.5},
 synth:{type:'sawtooth',partials:[[1,.5],[1.007,.5]],attack:.02,decay:.3,sustain:.4,release:.3,filter:true}
};
export function noteOn(midi,timbre='piano',vel=.8,id=midi){
 const c=audio(),p=TIMBRES[timbre],t=c.currentTime,f=440*2**((midi-69)/12);
 noteOff(id);
 const g=c.createGain(),peak=vel*.35;
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(peak,t+p.attack);
 g.gain.setTargetAtTime(peak*p.sustain,t+p.attack,p.decay/3);
 let dest=g;
 if(p.filter){const lp=c.createBiquadFilter();lp.frequency.setValueAtTime(f*10,t);lp.frequency.setTargetAtTime(f*3,t,.2);lp.connect(g);dest=lp}
 const nodes=p.partials.filter(([m])=>f*m<12000).map(([m,a])=>{
  const o=c.createOscillator(),pg=c.createGain();o.type=p.type;o.frequency.value=f*m;pg.gain.value=a*.5;
  o.connect(pg).connect(dest);o.start(t);return o;
 });
 if(p.vibrato){const l=c.createOscillator(),d=c.createGain();l.frequency.value=p.vibrato;d.gain.value=8;l.connect(d);nodes.forEach(o=>d.connect(o.detune));l.start(t);nodes.push(l)}
 g.connect(out);voices.set(id,{g,nodes,release:p.release});
}
export function noteOff(id){
 const v=voices.get(id);if(!v)return;voices.delete(id);
 const t=ctx.currentTime;
 v.g.gain.cancelScheduledValues(t);v.g.gain.setTargetAtTime(0,t,v.release/4);
 v.nodes.forEach(n=>n.stop(t+v.release*2));
}
export function click(accent=0,when){
 const c=audio(),t=when??c.currentTime,o=c.createOscillator(),g=c.createGain();
 o.frequency.value=accent===2?1600:accent===1?1200:900;
 g.gain.setValueAtTime(accent===2?.5:.25,t);g.gain.exponentialRampToValueAtTime(.001,t+.05);
 o.connect(g).connect(out);o.start(t);o.stop(t+.06);
}
