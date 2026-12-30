// Formato: notas separadas por espaços. "C4" = 1 tempo (semínima); "C4:2" = 2 tempos;
// "C3+E3+G3:4" = acorde; "R:1" = pausa. rh = mão direita, lh = mão esquerda.
// Para juntar uma música, acrescenta um objeto a SONGS. bpb = tempos por compasso.
export const SONGS = [
 {name:'Brilha, brilha, estrelinha',level:1,bpm:90,bpb:4,
  rh:'C4 C4 G4 G4 A4 A4 G4:2 F4 F4 E4 E4 D4 D4 C4:2',
  lh:'C3+E3+G3:4 C3+F3+A3:2 C3+E3+G3:2 C3+F3+A3:2 C3+E3+G3:2 B2+D3+G3:2 C3+E3+G3:2'},
 {name:'Ode à Alegria (Beethoven)',level:1,bpm:100,bpb:4,
  rh:'E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 E4:1.5 D4:.5 D4:2 E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 D4:1.5 C4:.5 C4:2',
  lh:'C3+E3+G3:4 B2+D3+G3:4 C3+E3+G3:4 B2+D3+G3:4 C3+E3+G3:4 B2+D3+G3:4 C3+E3+G3:4 B2+D3+G3:2 C3+E3+G3:2'},
 {name:'Parabéns a você',level:2,bpm:90,bpb:3,
  rh:'R:2 G4:.75 G4:.25 A4 G4 C5 B4:2 G4:.75 G4:.25 A4 G4 D5 C5:2 G4:.75 G4:.25 G5 E5 C5 B4 A4 F5:.75 F5:.25 E5 C5 D5 C5:3',
  lh:'R:3 C3+E3:3 B2+D3:3 B2+D3:3 C3+E3:3 C3+E3:3 C3+F3:3 C3+E3:2 B2+D3 C3+E3:3'},
 {name:'Minueto em Sol (Petzold, atrib. a Bach)',level:2,bpm:100,bpb:3,
  rh:'D5 G4:.5 A4:.5 B4:.5 C5:.5 D5 G4 G4 E5 C5:.5 D5:.5 E5:.5 F#5:.5 G5 G4 G4 C5 D5:.5 C5:.5 B4:.5 A4:.5 B4 C5:.5 B4:.5 A4:.5 G4:.5 F#4 G4:.5 A4:.5 B4:.5 G4:.5 A4:3',
  lh:'G3+B3+D4:2 A3 B3:3 C4:3 B3:3 A3:3 G3:3 D4 B3 G3 D4 D3:.5 C4:.5 B3:.5 A3:.5'},
 {name:'Greensleeves',level:3,bpm:100,bpb:3,
  rh:'R:2 A4 C5:2 D5 E5:1.5 F5:.5 E5 D5:2 B4 G4:1.5 A4:.5 B4 C5:2 A4 A4:1.5 G#4:.5 A4 B4:2 G#4 E4:3',
  lh:'R:3 A2+E3:3 C3+G3:3 G2+D3:3 G2+D3:3 A2+E3:3 A2+E3:3 E2+B2:3 E2+B2:3'},
 {name:'Para Elisa (simplificada)',level:3,bpm:100,bpb:3,
  rh:'R:2 E5:.5 D#5:.5 E5:.5 D#5:.5 E5:.5 B4:.5 D5:.5 C5:.5 A4 R:.5 C4:.5 E4:.5 A4:.5 B4 R:.5 E4:.5 G#4:.5 B4:.5 C5 R:.5 E4:.5 E5:.5 D#5:.5 E5:.5 D#5:.5 E5:.5 B4:.5 D5:.5 C5:.5 A4 R:.5 C4:.5 E4:.5 A4:.5 B4 R:.5 E4:.5 C5:.5 B4:.5 A4:2',
  lh:'R:3 R:3 A2:.5 E3:.5 A3:.5 R:1.5 E2:.5 E3:.5 G#3:.5 R:1.5 A2:.5 E3:.5 A3:.5 R:1.5 R:3 A2:.5 E3:.5 A3:.5 R:1.5 E2:.5 E3:.5 G#3:.5 R:1.5 A2:.5 E3:.5 A3:.5'}
];

const NAMES=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
export const noteName=m=>NAMES[m%12]+(Math.floor(m/12)-1);

// Hanon simplificado: o mesmo padrão sobe um grau de cada vez em Dó maior
const WHITE=[0,2,4,5,7,9,11], deg=n=>noteName(60+12*Math.floor(n/7)+WHITE[n%7]);
const hanon=Array.from({length:8},(_,s)=>[0,2,3,4,5,4,3,2].map(i=>deg(s+i)+':.5').join(' ')).join(' ')+' C5:2';

export const EXERCISES=[
 {name:'1. Cinco dedos',level:1,bpm:80,bpb:4,rh:'C4 D4 E4 F4 G4 F4 E4 D4 C4:4',lh:'C3+E3+G3:4 B2+D3+G3:4 C3+E3+G3:4'},
 {name:'2. Arpejo de Dó maior',level:2,bpm:80,bpb:4,rh:'C4 E4 G4 C5 G4 E4 C4:2',lh:'C3+G3:4 C3+G3:4'},
 {name:'3. Inversões do acorde de Dó',level:2,bpm:70,bpb:4,rh:'C4+E4+G4:2 E4+G4+C5:2 G4+C5+E5:2 E4+G4+C5:2 C4+E4+G4:4',lh:'C3:4 C3:4 C3:4'},
 {name:'4. Independência das mãos',level:3,bpm:70,bpb:4,rh:'E4 D4 C4 D4 E4 E4 E4:2 D4 D4 D4:2',lh:'C3:2 G3:2 C3:2 G3:2 B2:2 G3:2'},
 {name:'5. Hanon simplificado',level:3,bpm:70,bpb:4,rh:hanon} // sem lh: a esquerda dobra uma oitava abaixo
];

export const SCALES={'Maior':[0,2,4,5,7,9,11],'Menor natural':[0,2,3,5,7,8,10],'Menor harmónica':[0,2,3,5,7,8,11],'Menor melódica (ascendente)':[0,2,3,5,7,9,11],'Pentatónica maior':[0,2,4,7,9],'Pentatónica menor':[0,3,5,7,10],'Blues':[0,3,5,6,7,10],'Dórico':[0,2,3,5,7,9,10],'Mixolídio':[0,2,4,5,7,9,10]};

// Dedilhações clássicas por tónica (C=0 ... B=11): [direita, esquerda]
const S=['12312345','54321321'];
const MAJOR=[S,['23123412','32143213'],S,['31234123','32143213'],S,['12341234','54321321'],['23412312','43213214'],S,['34123123','32143213'],S,['41231234','32143213'],['12312345','43214321']];
const MINOR=[S,['34123123','32143213'],S,['31234123','21432132'],S,['12341234','54321321'],['34123123','43213214'],S,['34123123','32143213'],S,['41231234','21321432'],['12312345','43214321']];
const black=m=>[1,3,6,8,10].includes(m%12);
function suggest(notes){let f=black(notes[0])?2:1;return notes.map((m,i)=>{if(i)f=(!black(m)&&f>=3)?1:Math.min(5,f+1);return f})}
export function fingering(tonic,type,notes,hand){
 const t=type==='Maior'?MAJOR:type.startsWith('Menor')?MINOR:null;
 if(t)return {f:[...t[tonic][hand==='rh'?0:1]].map(Number),standard:true};
 return {f:hand==='rh'?suggest(notes):suggest([...notes].reverse()).reverse(),standard:false};
}
