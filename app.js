'use strict';
const $=id=>document.getElementById(id);
const titles=['Riso de canto','Velório do silêncio','Café pelo nariz','Piada interna','Tecla presa','Fone vazando','Eco no corredor','Crise no ônibus','A quinta série','Microfone aberto','Soltei um arzinho','Risada de vilão','Grupo da família','Sem contexto','Ataque de soluço','Último k'];
const voices=['Bumbo','Caixa','Chimbal','Soluço'], colors=['#d0f04b','#fa8458','#bdd8f1','#e7a3c8'];
let score='',track=0,ctx,source,started=0,frame=0,pending=false;
function status(msg){$('status').textContent=msg;}
function paintDisc(){
  const c=$('disc').getContext('2d');c.clearRect(0,0,480,480);c.save();c.translate(240,240);
  function circle(r,color){c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fillStyle=color;c.fill();}
  circle(228,'#22251f');
  for(let j=0;j<64;j++){const r=110+1.73*j, v=j>>4,s=j%16;
    c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.strokeStyle='#52554a';c.lineWidth=1;c.stroke();
    if(Groove.active(score,track,v,s)){const a=s*Math.PI/8+track*.14;c.beginPath();c.arc(0,0,r,a,a+.45);c.strokeStyle=colors[v];c.lineWidth=2;c.stroke();}
  }
  circle(101,'#d0f04b');c.fillStyle='#22251f';c.textAlign='center';c.font='bold 22px monospace';
  c.fillText('GARGALAB',0,-39);c.fillText('LADO '+String(track+1).padStart(2,'0'),0,56);circle(11,'#fa7142');c.restore();
}
function draw(){
  $('title').textContent=titles[track];$('tracknum').textContent='FAIXA '+String(track+1).padStart(2,'0')+' / 16';
  const grid=$('grid');grid.replaceChildren(document.createElement('span'));
  for(let s=0;s<16;s++){const el=document.createElement('span');el.className='tick';el.textContent=s+1;grid.append(el);}
  voices.forEach((voice,v)=>{
    const label=document.createElement('span');label.className='lane';label.textContent=voice;grid.append(label);
    for(let s=0;s<16;s++){
      const pad=document.createElement('button');pad.className='pad'+(s%4===0?' beat':'');pad.style.setProperty('--color',colors[v]);
      pad.setAttribute('aria-label',voice+', passo '+(s+1));pad.setAttribute('aria-pressed',Groove.active(score,track,v,s));
      pad.onclick=()=>{const i=track*64+v*16+s;score=score.slice(0,i)+(score[i]==='k'?'K':'k')+score.slice(i+1);
        pad.setAttribute('aria-pressed',Groove.active(score,track,v,s));paintDisc();refreshSound();status('Batida alterada. Salve o disco para guardar o remix.');};
      grid.append(pad);}
  });paintDisc();
}
function stop(){
  if(source){source.stop();source.disconnect();source=null;}
  cancelAnimationFrame(frame);$('play').textContent='▶ Tocar';document.querySelector('.tick.live')?.classList.remove('live');
}
function play(offset=0){
  stop();const samples=Groove.render(score,track,+$('tempo').value);
  const buf=ctx.createBuffer(1,samples.length,Groove.rate);buf.copyToChannel(samples,0);
  source=ctx.createBufferSource();source.buffer=buf;source.loop=true;source.connect(ctx.destination);
  started=ctx.currentTime-offset*buf.duration;source.start(0,offset*buf.duration);
  $('play').textContent='■ Parar';const ticks=document.querySelectorAll('.tick');
  function update(){const step=Math.floor((ctx.currentTime-started)/buf.duration*16)%16;
    ticks.forEach((tick,i)=>tick.classList.toggle('live',i===step));frame=requestAnimationFrame(update);}
  update();
}
function refreshSound(){if(source)play(((ctx.currentTime-started)/source.buffer.duration)%1);}
$('play').onclick=async()=>{if(source){stop();return;}if(pending)return;pending=true;
  try{ctx??=new AudioContext();await ctx.resume();play();}catch{status('Áudio indisponível. Confira a permissão de som do navegador.');}finally{pending=false;}};
function select(delta){const playing=!!source;stop();track=(track+delta+16)%16;draw();if(playing)play();}
$('prev').onclick=()=>select(-1);$('next').onclick=()=>select(1);
$('tempo').oninput=()=>{$('bpm').textContent=$('tempo').value+' BPM';refreshSound();};
function download(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);}
$('wav').onclick=()=>{download(new Blob([Groove.wav(Groove.render(score,track,+$('tempo').value))],{type:'audio/wav'}),'gargalab-'+(track+1)+'-'+$('tempo').value+'bpm.wav');status('Loop WAV exportado.');};
$('save').onclick=()=>{download(new Blob([score],{type:'text/plain'}),'meu-disco.txt');status('Disco exportado com as 16 faixas.');};
$('load').onclick=()=>$('file').click();
function useScore(text){
  if(text.length!==1024 || /[^kK]/.test(text))throw Error('Use um disco de 1.024 letras k ou K, sem espaços nem quebras de linha.');
  stop();score=text;track=0;draw();for(const id of ['play','wav','save','prev','next'])$(id).disabled=false;
  status('Disco carregado · 1.024 bytes');
}
$('file').onchange=async()=>{const f=$('file').files[0];if(!f)return;
  try{if(f.size!==1024)throw Error('O disco precisa ter exatamente 1.024 bytes.');useScore(await f.text());}
  catch(e){status(e.message);}finally{$('file').value='';}};
for(const id of ['play','wav','save','prev','next'])$(id).disabled=true;
(async()=>{try{const r=await fetch('risadas.txt');if(!r.ok)throw Error();useScore(await r.text());}
catch{status('Clique em “Abrir disco .txt” e selecione risadas.txt para começar.');}})();
