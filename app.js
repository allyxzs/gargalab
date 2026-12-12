'use strict';
const $ = id => document.getElementById(id);
const titles = ['Riso de canto','Velório do silêncio','Café pelo nariz','Piada interna','Tecla presa','Fone vazando','Eco no corredor','Crise no ônibus','A quinta série','Microfone aberto','Soltei um arzinho','Risada de vilão','Grupo da família','Sem contexto','Ataque de soluço','Último k'];
const voices = ['Bumbo','Caixa','Chimbal','Soluço'], colors = ['#d0f04b','#fa8458','#bdd8f1','#e7a3c8'];
let score = '', track = 0, ctx, source, started = 0, frame = 0, pending = false, tempoTimer = 0;

function status(msg) { $('status').textContent = msg; }
function loaded() { return score.length === 1024; }

function paintDisc() {
  const c = $('disc').getContext('2d');
  c.clearRect(0, 0, 480, 480); c.save(); c.translate(240, 240);
  function circle(r, color) { c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fillStyle = color; c.fill(); }
  circle(228, '#22251f');
  for (let j = 0; j < 64; j++) {
    const r = 110 + 1.73 * j, v = j >> 4, s = j % 16;
    c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.strokeStyle = '#52554a'; c.lineWidth = 1; c.stroke();
    if (loaded() && Groove.active(score, track, v, s)) {
      const a = s * Math.PI / 8 + track * .14;
      c.beginPath(); c.arc(0, 0, r, a, a + .45); c.strokeStyle = colors[v]; c.lineWidth = 2; c.stroke();
    }
  }
  circle(101, '#d0f04b'); c.fillStyle = '#22251f'; c.textAlign = 'center'; c.font = 'bold 22px monospace';
  c.fillText('GARGALAB', 0, -39); c.fillText('LADO ' + String(track + 1).padStart(2, '0'), 0, 56);
  circle(11, '#fa7142'); c.restore();
}

function draw() {
  $('title').textContent = titles[track];
  $('tracknum').textContent = 'FAIXA ' + String(track + 1).padStart(2, '0') + ' / 16';
  const grid = $('grid');
  grid.replaceChildren(document.createElement('span'));
  for (let s = 0; s < 16; s++) {
    const el = document.createElement('span');
    el.className = 'tick'; el.textContent = s + 1; grid.append(el);
  }
  voices.forEach((voice, v) => {
    const label = document.createElement('span');
    label.className = 'lane'; label.textContent = voice; grid.append(label);
    for (let s = 0; s < 16; s++) {
      const pad = document.createElement('button');
      pad.className = 'pad' + (s % 4 === 0 ? ' beat' : '');
      pad.style.setProperty('--color', colors[v]);
      pad.setAttribute('aria-label', voice + ', passo ' + (s + 1));
      pad.setAttribute('aria-pressed', Groove.active(score, track, v, s));
      pad.onclick = () => {
        const i = track * 64 + v * 16 + s;
        score = score.slice(0, i) + (score[i] === 'k' ? 'K' : 'k') + score.slice(i + 1);
        pad.setAttribute('aria-pressed', Groove.active(score, track, v, s));
        paintDisc(); refreshSound();
        status('Batida alterada. Salve o disco para guardar o remix.');
      };
      grid.append(pad);
    }
  });
  paintDisc();
}

function stop() {
  if (source) { source.stop(); source.disconnect(); source = null; }
  cancelAnimationFrame(frame);
  $('play').textContent = '▶ Tocar';
  $('disc').classList.remove('spinning');
  document.querySelector('.tick.live')?.classList.remove('live');
}

function play(offset = 0) {
  stop();
  const samples = Groove.render(score, track, +$('tempo').value);
  const buf = ctx.createBuffer(1, samples.length, Groove.rate);
  buf.copyToChannel(samples, 0);
  source = ctx.createBufferSource();
  source.buffer = buf; source.loop = true; source.connect(ctx.destination);
  started = ctx.currentTime - offset * buf.duration;
  source.start(0, offset * buf.duration);
  $('play').textContent = '■ Parar';
  $('disc').classList.add('spinning');
  const ticks = document.querySelectorAll('.tick');
  function update() {
    const step = Math.floor((ctx.currentTime - started) / buf.duration * 16) % 16;
    ticks.forEach((tick, i) => tick.classList.toggle('live', i === step));
    frame = requestAnimationFrame(update);
  }
  update();
}

function refreshSound() {
  if (source) play(((ctx.currentTime - started) / source.buffer.duration) % 1);
}

async function togglePlay() {
  if (!loaded()) return;
  if (source) { stop(); return; }
  if (pending) return;
  pending = true;
  try {
    ctx ??= new AudioContext();
    await ctx.resume();
    play();
  } catch {
    status('Áudio indisponível. Confira a permissão de som do navegador.');
  } finally { pending = false; }
}
$('play').onclick = togglePlay;

function select(delta) {
  const playing = !!source;
  stop();
  track = (track + delta + 16) % 16;
  draw();
  if (playing) play();
}
$('prev').onclick = () => select(-1);
$('next').onclick = () => select(1);

// Rendering a loop takes tens of milliseconds; debounce while dragging so
// the slider does not restart the audio on every input event.
$('tempo').oninput = () => {
  $('bpm').textContent = $('tempo').value + ' BPM';
  try { localStorage.setItem('gargalab-tempo', $('tempo').value); } catch { /* private mode */ }
  clearTimeout(tempoTimer);
  tempoTimer = setTimeout(refreshSound, 120);
};

document.addEventListener('keydown', e => {
  if (e.target.matches('input, textarea, select')) return;
  if (e.code === 'Space' && !e.target.matches('button')) { e.preventDefault(); togglePlay(); }
  if (e.key === 'ArrowLeft') select(-1);
  if (e.key === 'ArrowRight') select(1);
});

function download(blob, name) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
$('wav').onclick = () => {
  download(
    new Blob([Groove.wav(Groove.render(score, track, +$('tempo').value))], { type: 'audio/wav' }),
    'gargalab-' + String(track + 1).padStart(2, '0') + '-' + $('tempo').value + 'bpm.wav'
  );
  status('Loop WAV exportado.');
};
$('save').onclick = () => {
  download(new Blob([score], { type: 'text/plain' }), 'meu-disco.txt');
  status('Disco exportado com as 16 faixas.');
};
$('load').onclick = () => $('file').click();

function useScore(text) {
  // Editors love adding a BOM or a trailing newline; accept both instead
  // of rejecting a perfectly good disc for being 1.025 bytes.
  const clean = String(text).replace(/^\uFEFF/, '').replace(/\s+$/, '');
  if (clean.length !== 1024 || /[^kK]/.test(clean)) {
    throw Error('Use um disco de 1.024 letras k ou K, sem espaços no meio.');
  }
  stop(); score = clean; track = 0; draw();
  for (const id of ['play','wav','save','prev','next']) $(id).disabled = false;
  let cells = 0;
  for (let t = 0; t < 16; t++) for (let v = 0; v < 4; v++) for (let s = 0; s < 16; s++) {
    if (Groove.active(score, t, v, s)) cells++;
  }
  status('Disco carregado · 1.024 bytes · ' + cells + ' células ligadas');
}

$('file').onchange = async () => {
  const f = $('file').files[0];
  if (!f) return;
  try {
    if (f.size > 65536) throw Error('Arquivo grande demais para ser um disco de 1.024 bytes.');
    useScore(await f.text());
  } catch (e) { status(e.message); }
  finally { $('file').value = ''; }
};

for (const id of ['play','wav','save','prev','next']) $(id).disabled = true;
try {
  const savedTempo = Groove.clampBpm(localStorage.getItem('gargalab-tempo'));
  if (localStorage.getItem('gargalab-tempo') !== null) {
    $('tempo').value = savedTempo;
    $('bpm').textContent = savedTempo + ' BPM';
  }
} catch { /* private mode */ }
paintDisc();
(async () => {
  try {
    const r = await fetch('risadas.txt');
    if (!r.ok) throw Error();
    useScore(await r.text());
  } catch {
    status('Clique em “Abrir disco .txt” e selecione risadas.txt para começar.');
  }
})();
