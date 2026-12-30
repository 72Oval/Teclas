import {audio,noteOn,noteOff,click} from './audio.js';
import {SONGS,EXERCISES,SCALES,noteName,fingering} from './data.js';

const $=s=>document.querySelector(s);
function el(tag,props={},...kids){const e=Object.assign(document.createElement(tag),props);e.append(...kids);return e}
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{status('Não foi possível guardar neste browser.')}};
const status=t=>$('#status').textContent=t;

const LATIN=['Dó','Dó#','Ré','Ré#','Mi','Fá','Fá#','Sol','Sol#','Lá','Lá#','Si'];
let prefs=load('prefs',{latin:true,level:'1',timbre:'piano'});
let mine=load('mine',[]), stats=load('stats',{days:{},history:[]});
const label=m=>prefs.latin?LATIN[m%12]:noteName(m).replace(/-?\d+$/,'');

/* ---------- Leitura do formato de notas ---------- */
const PC={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
function midiOf(n){const m=/^([A-G])(#|b)?([1-7])$/.exec(n);if(!m)throw Error('Nota inválida: '+n);
 return 12*(+m[3]+1)+PC[m[1]]+(m[2]==='#'?1:m[2]==='b'?-1:0)}
function parse(str,hand){let t=0;const out=[];
 for(const tok of str.trim().split(/\s+/)){const [ns,ds]=tok.split(':'),d=ds===undefined?1:+ds;
  if(!(d>0&&d<=16))throw Error('Duração inválida: '+tok);
  if(ns!=='R')ns.split('+').forEach(n=>out.push({midi:midiOf(n),t,d,hand}));t+=d}
 return out}

/* ---------- Peça atual ---------- */
let piece=null, targets=[], scaleMarks=null;
function select(p,custom){
 stop();piece=p;scaleMarks=null;
 $('#bpm').value=p.bpm;$('#bpmv').value=p.bpm;$('#sig').value=p.bpb+'/4';drawBeats();
 build();status(`${p.name}. Carrega em Tocar.`);
}
function build(){
 if(!piece)return;
 const lv=+prefs.level;
 targets=piece.targets?piece.targets.map(n=>({...n})):parse(piece.rh,'rh');
 if(!piece.targets&&lv>1){
  const lh=piece.lh?parse(piece.lh,'lh'):targets.map(n=>({...n,midi:n.midi-12,hand:'lh'}));
  targets.push(...lh);
 }
 if(piece.targets&&lv===1)targets=targets.filter(n=>n.hand==='rh');
 targets.sort((a,b)=>a.t-b.t);
 keyboard();
}

/* ---------- Teclado ---------- */
let lo=48,hi=84,keyW=44;const keyEls=new Map(),pos_={};
const isBlack=m=>[1,3,6,8,10].includes(m%12);
function keyboard(){
 const all=targets.map(n=>n.midi);
 lo=Math.min(48,...all);lo-=lo%12;hi=Math.max(84,...all);hi+=(12-hi%12)%12;
 keyW=+$('#zoom').value;const box=$('#keys');box.textContent='';keyEls.clear();
 let white=0;
 for(let m=lo;m<=hi;m++){
  const b=isBlack(m),x=b?white*keyW-keyW*.31:white*keyW,w=b?keyW*.62:keyW;
  const k=el('button',{className:'key '+(b?'black':'white'),ariaLabel:label(m)});
  k.style.left=x+'px';k.style.width=w+'px';pos_[m]={x,w};
  k.onpointerdown=e=>{e.preventDefault();k.releasePointerCapture(e.pointerId);press(m,'p'+e.pointerId)};
  k.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();if(!e.repeat)press(m,'enter')}};
  k.onkeyup=e=>{if(e.key==='Enter')release('enter')};
  box.append(k);keyEls.set(m,k);if(!b)white++;
 }
 $('#inner').style.width=white*keyW+'px';
 paintLabels();resize();
 $('#stage').scrollLeft=(pos_[targets[0]?.midi??60].x)-$('#stage').clientWidth/3;
}
function paintLabels(){
 const lv=+prefs.level;
 for(const [m,k] of keyEls){
  k.textContent='';k.classList.remove('rh','lh');
  const marks=scaleMarks?.filter(s=>s.midi===m)||[];
  marks.forEach(s=>{k.classList.add(s.hand);k.append(el('b',{className:s.hand,textContent:s.f}))});
  if(lv===1||(lv===2&&!isBlack(m))||marks.length)k.append(el('span',{textContent:label(m)}));
 }
}

/* ---------- Entrada: toque, teclado de PC, MIDI ---------- */
const held=new Map();
function press(m,id,vel=.8){
 if(held.has(id))return;held.set(id,m);
 noteOn(m,prefs.timbre,vel,id);keyEls.get(m)?.classList.add('down');
 activity();if(recording)record(m);else judge(m);
}
function release(id){
 const m=held.get(id);if(m===undefined)return;held.delete(id);noteOff(id);
 if(![...held.values()].includes(m))keyEls.get(m)?.classList.remove('down');
}
['pointerup','pointercancel'].forEach(t=>addEventListener(t,e=>release('p'+e.pointerId)));
addEventListener('blur',()=>[...held.keys()].forEach(release));

const PCKEYS={KeyZ:48,KeyS:49,KeyX:50,KeyD:51,KeyC:52,KeyV:53,KeyG:54,KeyB:55,KeyH:56,KeyN:57,KeyJ:58,KeyM:59,
 KeyQ:60,Digit2:61,KeyW:62,Digit3:63,KeyE:64,KeyR:65,Digit5:66,KeyT:67,Digit6:68,KeyY:69,Digit7:70,KeyU:71,KeyI:72,Digit9:73,KeyO:74,Digit0:75,KeyP:76};
addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey)return;
 if(PCKEYS[e.code]&&!/text|number/.test(e.target.type)){e.preventDefault();if(!e.repeat)press(PCKEYS[e.code],e.code);return}
 if(['Escape','BrowserBack','GoBack'].includes(e.key)){stop();$('#tabs button').focus();return}
 if(e.key.startsWith('Arrow'))dpad(e);
 if(e.key==='Enter'&&e.target.tagName==='SELECT'){e.preventDefault();e.target.showPicker?.()}
});
addEventListener('keyup',e=>release(e.code));

// Navegação espacial para comando de TV
function dpad(e){
 const a=document.activeElement,dir=e.key.slice(5),h=dir==='Left'||dir==='Right';
 if(h&&(a.type==='range'||a.type==='text'||a.type==='number'))return;
 const r=a.getBoundingClientRect(),cx=r.x+r.width/2,cy=r.y+r.height/2;
 let best,score=Infinity;
 for(const n of document.querySelectorAll('button,select,input,textarea')){
  if(n===a||n.disabled||!n.offsetParent)continue;
  const q=n.getBoundingClientRect(),dx=q.x+q.width/2-cx,dy=q.y+q.height/2-cy;
  const main=dir==='Left'?-dx:dir==='Right'?dx:dir==='Up'?-dy:dy,side=Math.abs(h?dy:dx);
  if(main>4&&main+side*3<score){score=main+side*3;best=n}
 }
 e.preventDefault();if(best){best.focus();best.scrollIntoView({block:'nearest',inline:'nearest'})}
}

async function midi(){
 if(!navigator.requestMIDIAccess){$('#midi').textContent='MIDI: browser sem suporte';return}
 try{
  const acc=await navigator.requestMIDIAccess();
  const bind=()=>{const names=[];
   for(const i of acc.inputs.values()){names.push(i.name);i.onmidimessage=onMidi}
   $('#midi').textContent='MIDI: '+(names.join(', ')||'nenhum')};
  acc.onstatechange=bind;bind();
 }catch{$('#midi').textContent='MIDI: acesso recusado'}
}
let pedal=false;const sustained=new Set();
function onMidi({data:[s,n,v]}){
 const cmd=s&0xf0,id='m'+n;
 if(cmd===0x90&&v){sustained.delete(id);release(id);press(n,id,v/127)}
 else if(cmd===0x80||cmd===0x90){pedal?sustained.add(id):release(id)}
 else if(cmd===0xb0&&n===64){pedal=v>63;if(!pedal){sustained.forEach(release);sustained.clear()}}
}

/* ---------- Reprodução e avaliação ---------- */
let playing=false,demo=false,pos=0,last=0,beat=null,wrong=0,points=0;
const speed=()=>+$('#bpm').value*(prefs.level==='1'?.7:1)/60; // Iniciante a 70%
const waiting=()=>$('#wait').checked&&!demo;
function start(isDemo){
 if(!piece)return status('Primeiro escolhe uma música, escala ou exercício.');
 audio();build();stopMetro();demo=isDemo;playing=true;pos=-+$('#sig').value.split('/')[0];
 beat=null;wrong=0;points=0;last=performance.now();
 status(demo?'A demonstrar.':'Toca quando as notas chegarem ao teclado.');
}
function stop(){
 playing=false;stopMetro();
 targets.forEach(n=>{if(n.on){noteOff('d'+n.midi+n.hand);keyEls.get(n.midi)?.classList.remove(n.hand)}n.on=false});
}
function judge(m){
 if(!playing||demo)return;
 const win=Math.max(.35*speed(),.3);
 const n=targets.find(n=>!n.hit&&!n.miss&&n.midi===m&&Math.abs(n.t-pos)<=win);
 if(!n){wrong++;return}
 n.hit=true;
 const err=Math.abs(n.t-pos)/speed();
 points+=waiting()?100:err<.09?100:err<.2?70:40;
}
function finish(){
 const hits=targets.filter(n=>n.hit).length,acc=Math.round(100*hits/Math.max(1,targets.length+wrong));
 const score=Math.round(points/Math.max(1,targets.length));
 stats.history=[{date:today(),name:piece.name,level:prefs.level,acc,score},...stats.history].slice(0,50);
 save('stats',stats);stop();
 status(`Concluído: precisão ${acc}%`+(prefs.level==='3'&&!$('#wait').checked?`, pontuação de ritmo ${score}/100`:''));
}
function tick(now){
 requestAnimationFrame(tick);
 const dt=Math.min(.1,(now-last)/1000);last=now;
 if(playing){
  let next=pos+dt*speed();
  if(waiting()){const n=targets.find(n=>!n.hit);if(n)next=Math.min(next,Math.max(n.t,pos))}
  pos=next;
  const b=Math.floor(pos);
  if(b!==beat){beat=b;const sig=+$('#sig').value.split('/')[0];
   if(pos<0||prefs.level==='2'||$('#metro').ariaPressed==='true')pulse(((b%sig)+sig)%sig)}
  const win=Math.max(.35*speed(),.3);
  for(const n of targets){
   if(demo){
    if(!n.on&&!n.hit&&pos>=n.t){n.on=n.hit=true;noteOn(n.midi,prefs.timbre,.7,'d'+n.midi+n.hand);keyEls.get(n.midi)?.classList.add(n.hand)}
    if(n.on&&pos>=n.t+n.d*.92){n.on=false;noteOff('d'+n.midi+n.hand);keyEls.get(n.midi)?.classList.remove(n.hand)}
   }else if(!waiting()&&!n.hit&&pos>n.t+win)n.miss=true;
  }
  const end=Math.max(...targets.map(n=>n.t+n.d));
  if(pos>end||(waiting()&&targets.every(n=>n.hit)&&pos>=targets.at(-1).t))demo?(stop(),status('Fim da demonstração.')):finish();
 }
 draw();
}

/* ---------- Notas a cair ---------- */
const cv=$('#roll'),g=cv.getContext('2d');
function resize(){const r=devicePixelRatio||1;cv.width=Math.min(16000,cv.clientWidth*r);cv.height=cv.clientHeight*r;g.setTransform(cv.width/(cv.clientWidth||1),0,0,r,0,0)}
function draw(){
 const W=cv.clientWidth,H=cv.clientHeight,pb=H/4,at=playing?pos:-.5,bpb=+$('#sig').value.split('/')[0];
 g.clearRect(0,0,W,H);
 g.fillStyle='#ffffff14';
 for(let m=lo;m<=hi;m++)if(m%12===0)g.fillRect(pos_[m]?.x,0,1,H);
 for(let b=Math.max(0,Math.ceil(at/bpb)*bpb);b<at+4;b+=bpb)g.fillRect(0,H-(b-at)*pb,W,2);
 for(const n of targets){
  const y=H-(n.t-at)*pb,h=n.d*pb-3,p=pos_[n.midi];
  if(!p||y<0||y-h>H)continue;
  g.fillStyle=n.miss?'#c0392b':n.hit&&!demo?'#6f9ee8':n.hand==='rh'?'#f0a93a':'#47b8a8';
  g.fillRect(p.x+2,y-h,p.w-4,h);
  g.fillStyle='#14222a';g.font='bold 11px system-ui';g.textAlign='center';
  if(prefs.level!=='3')g.fillText(label(n.midi),p.x+p.w/2,y-5);
  if(n.f)g.fillText(n.f,p.x+p.w/2,y-18);
 }
}

/* ---------- Metrónomo ---------- */
let metroId=null,nextClick=0,count=0;
function drawBeats(){$('#beats').replaceChildren(...Array.from({length:+$('#sig').value.split('/')[0]},()=>el('i')))}
function pulse(i,when){
 const six=$('#sig').value==='6/8';click(i===0?2:six&&i===3?1:0,when);
 setTimeout(()=>[...$('#beats').children].forEach((d,j)=>d.classList.toggle('on',i===j)),when?Math.max(0,(when-audio().currentTime)*1000):0);
}
function startMetro(){
 const c=audio();nextClick=c.currentTime+.05;count=0;
 metroId=setInterval(()=>{while(nextClick<c.currentTime+.12){
  const [num,den]=$('#sig').value.split('/').map(Number);
  pulse(count++%num,nextClick);nextClick+=60/+$('#bpm').value*4/den}},25);
}
function stopMetro(){clearInterval(metroId);metroId=null}

/* ---------- Estatísticas ---------- */
const today=(d=new Date())=>d.toLocaleDateString('sv');
let lastAct=0;
function activity(){lastAct=Date.now();stats.days[today()]??=0}
setInterval(()=>{if(!document.hidden&&Date.now()-lastAct<30000){stats.days[today()]=(stats.days[today()]||0)+10;save('stats',stats)}},10000);
function streak(){let n=0;const d=new Date();if(!(today(d) in stats.days))d.setDate(d.getDate()-1);
 while(today(d) in stats.days){n++;d.setDate(d.getDate()-1)}return n}

/* ---------- Separadores ---------- */
let recording=false,rec=[],recLast=0;
function record(m){
 const now=performance.now(),d=+$('#dur').value;
 if(rec.length&&now-recLast<70)rec.at(-1).notes.push(m);else rec.push({notes:[m],d});
 recLast=now;showRec();
}
const recText=()=>rec.map(r=>r.notes.map(noteName).join('+')+':'+r.d).join(' ');
const showRec=()=>$('#seq').textContent=recText()||'Carrega em Gravar e toca as notas.';
const btn=(text,onclick)=>el('button',{textContent:text,onclick});
const list=items=>items.map(p=>btn(p.name,()=>select(p)));
function valid(x){ if(!x||typeof x.name!=='string'||typeof x.rh!=='string')return false;
 try{return parse(x.rh,'rh').length>0&&(!x.lh||!!parse(x.lh,'lh'))&&x.bpm>=40&&x.bpm<=220&&[2,3,4,6].includes(x.bpb)}catch{return false}}

const TABS={
 'Músicas':()=>list(SONGS),
 'Escalas':()=>{
  const tonic=el('select',{id:'tonic',ariaLabel:'Tónica'},...LATIN.map((_,i)=>el('option',{value:i,textContent:label(60+i)})));
  const type=el('select',{ariaLabel:'Tipo de escala'},...Object.keys(SCALES).map(s=>el('option',{textContent:s})));
  const show=play=>{
   const t=+tonic.value,name=type.value,up=[...SCALES[name],12];
   const marks=[],seq=[];let std=true;
   for(const hand of ['rh','lh']){
    const notes=up.map(i=>(hand==='rh'?60:48)+t+i),r=fingering(t,name,notes,hand);std=r.standard;
    notes.forEach((midi,i)=>marks.push({midi,hand,f:r.f[i]}));
    [...notes.keys(),...[...notes.keys()].reverse().slice(1)].forEach((i,step)=>seq.push({midi:notes[i],hand,f:r.f[i],t:step,d:1}));
   }
   select({name:`${label(60+t)} ${name}`,bpm:80,bpb:4,targets:seq});
   scaleMarks=prefs.level==='1'?marks.filter(m=>m.hand==='rh'):marks;paintLabels();
   status(std?'Dedilhação clássica.':'Dedilhação sugerida (não há uma única convenção).');
   if(play){$('#wait').checked=true;start(false)}
  };
  return [tonic,type,btn('Ver no teclado',()=>show(false)),btn('Treino guiado',()=>show(true))];
 },
 'Exercícios':()=>[...list(EXERCISES),...list(mine)],
 'Criar':()=>{
  const name=el('input',{type:'text',placeholder:'Nome do exercício',ariaLabel:'Nome'});
  const dur=el('select',{id:'dur',ariaLabel:'Duração'},...[['Colcheia',.5],['Semínima',1],['Mínima',2],['Semibreve',4]].map(([t,v])=>el('option',{textContent:t,value:v,selected:v===1})));
  const toggle=btn('Gravar',()=>{recording=!recording;stop();toggle.textContent=recording?'Parar gravação':'Gravar'});
  const file=el('input',{type:'file',accept:'.json',ariaLabel:'Importar JSON'});
  file.onchange=async()=>{try{const d=JSON.parse(await file.files[0].text()),ok=[].concat(d).filter(valid);
   mine.push(...ok);save('mine',mine);status(`${ok.length} exercício(s) importado(s).`)}catch{status('O ficheiro não é um JSON válido.')}};
  const items=mine.map((m,i)=>btn('Apagar '+m.name,e=>{if(e.target.dataset.sure){mine.splice(i,1);save('mine',mine);open('Criar')}else{e.target.dataset.sure=1;e.target.textContent='Confirmar: apagar '+m.name}}));
  return [name,dur,toggle,btn('Anular última',()=>{rec.pop();showRec()}),btn('Guardar',()=>{
    if(!rec.length)return status('Grava pelo menos uma nota.');
    mine.push({name:name.value.trim()||'O meu exercício',bpm:+$('#bpm').value,bpb:+$('#sig').value.split('/')[0],rh:recText()});
    save('mine',mine);rec=[];open('Criar');status('Exercício guardado.')}),
   btn('Exportar JSON',()=>{const a=el('a',{href:URL.createObjectURL(new Blob([JSON.stringify(mine,null,2)],{type:'application/json'})),download:'exercicios.json'});a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}),
   el('label',{},'Importar ',file),...items,el('p',{id:'seq'})];
 },
 'Progresso':()=>{
  const secs=Object.values(stats.days).reduce((a,b)=>a+b,0),h=stats.history;
  return [el('p',{textContent:`Minutos praticados: ${Math.round(secs/60)}. Dias seguidos: ${streak()}. Precisão média: ${h.length?Math.round(h.reduce((a,x)=>a+x.acc,0)/h.length)+'%':'sem dados'}.`}),
   el('ul',{},...h.map(x=>el('li',{textContent:`${x.date}: ${x.name}, nível ${x.level}, ${x.acc}%`})))];
 }
};
let tab='Músicas';
function open(t){
 tab=t;recording=false;$('#panel').replaceChildren(...TABS[t]());
 [...$('#tabs').children].forEach(b=>b.ariaPressed=b.textContent===t);
 if(t==='Criar')showRec();
}

/* ---------- Ligações ---------- */
$('#tabs').append(...Object.keys(TABS).map(t=>btn(t,()=>open(t))));
$('#level').value=prefs.level;$('#timbre').value=prefs.timbre;
const notationText=()=>$('#notation').textContent=prefs.latin?'Dó Ré Mi':'C D E';
$('#level').onchange=e=>{prefs.level=e.target.value;save('prefs',prefs);stop();$('#wait').checked=prefs.level==='1';scaleMarks=null;build()};
$('#timbre').onchange=e=>{prefs.timbre=e.target.value;save('prefs',prefs)};
$('#notation').onclick=()=>{prefs.latin=!prefs.latin;save('prefs',prefs);notationText();paintLabels();if(!playing)open(tab)};
$('#wait').checked=prefs.level==='1';
$('#play').onclick=()=>start(false);$('#listen').onclick=()=>start(true);$('#stop').onclick=()=>{stop();status('Parado.')};
$('#metro').onclick=e=>{const on=e.target.ariaPressed!=='true';e.target.ariaPressed=on;stopMetro();if(on&&!playing)startMetro()};
$('#bpm').oninput=e=>$('#bpmv').value=e.target.value;
$('#sig').onchange=drawBeats;
$('#zoom').oninput=()=>{stop();const m=scaleMarks;keyboard();scaleMarks=m;paintLabels()};
$('#left').onclick=()=>$('#stage').scrollBy({left:-keyW*4});
$('#right').onclick=()=>$('#stage').scrollBy({left:keyW*4});
new ResizeObserver(resize).observe(cv);
notationText();drawBeats();open(tab);keyboard();midi();requestAnimationFrame(tick);
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');
