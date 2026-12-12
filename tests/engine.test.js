'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const Groove = require('../engine.js');

const score = fs.readFileSync(path.join(__dirname, '..', 'risadas.txt'), 'utf8');

test('disco original tem 1.024 letras k', () => {
  assert.strictEqual(score.length, 1024);
  assert.ok(!/[^k]/.test(score));
});

test('todas as 64 linhas têm células ligadas e nenhuma está cheia', () => {
  let total = 0;
  for (let t = 0; t < 16; t++) for (let v = 0; v < 4; v++) {
    let n = 0;
    for (let s = 0; s < 16; s++) if (Groove.active(score, t, v, s)) n++;
    assert.ok(n > 0 && n < 16, `faixa ${t + 1} voz ${v}: ${n}`);
    total += n;
  }
  assert.strictEqual(total, 395);
});

test('K inverte exatamente a própria célula', () => {
  const flipped = 'K' + score.slice(1);
  assert.notStrictEqual(Groove.active(score, 0, 0, 0), Groove.active(flipped, 0, 0, 0));
  for (let s = 1; s < 16; s++) {
    assert.strictEqual(Groove.active(score, 0, 0, s), Groove.active(flipped, 0, 0, s));
  }
});

test('active rejeita índices fora do intervalo', () => {
  assert.throws(() => Groove.active(score, 16, 0, 0), RangeError);
  assert.throws(() => Groove.active(score, 0, 4, 0), RangeError);
  assert.throws(() => Groove.active(score, 0, 0, -1), RangeError);
  assert.throws(() => Groove.active(score, 0.5, 0, 0), RangeError);
});

test('render é determinístico e tem a duração do compasso', () => {
  const a = Groove.render(score, 0, 112);
  const b = Groove.render(score, 0, 112);
  assert.strictEqual(a.length, 47250); // 22050 * 240 / 112
  assert.deepStrictEqual([...a.slice(0, 100)], [...b.slice(0, 100)]);
  assert.strictEqual(Groove.render(score, 0, 60).length, 88200);
  assert.strictEqual(Groove.render(score, 0, 180).length, 29400);
});

test('render mantém pico abaixo de 1 e audível em todas as faixas', () => {
  for (let t = 0; t < 16; t++) {
    const a = Groove.render(score, t, 112);
    let peak = 0, rms = 0;
    for (const x of a) { peak = Math.max(peak, Math.abs(x)); rms += x * x; }
    assert.ok(peak < 1 && peak > 0.5, `faixa ${t + 1} pico ${peak}`);
    assert.ok(Math.sqrt(rms / a.length) > 0.05, `faixa ${t + 1} rms baixo`);
  }
});

test('BPM fora do intervalo é limitado, não crasha nem silencia', () => {
  assert.strictEqual(Groove.clampBpm(0), 60);
  assert.strictEqual(Groove.clampBpm(-10), 60);
  assert.strictEqual(Groove.clampBpm(100000), 180);
  assert.strictEqual(Groove.clampBpm(NaN), 112);
  assert.strictEqual(Groove.clampBpm('abc'), 112);
  assert.strictEqual(Groove.clampBpm(undefined), 112);
  assert.ok(Groove.render(score, 0, 0).length > 0);
  assert.ok(Groove.render(score, 0, NaN).length > 0);
});

test('render rejeita disco inválido com erro claro', () => {
  assert.throws(() => Groove.render(null, 0, 112), TypeError);
  assert.throws(() => Groove.render('kkk', 0, 112), TypeError);
  assert.throws(() => Groove.render('x'.repeat(1024), 0, 112), TypeError);
  assert.throws(() => Groove.render(score, 99, 112), RangeError);
});

test('WAV tem cabeçalho PCM mono 16 bits 22.050 Hz', () => {
  const view = new DataView(Groove.wav(Groove.render(score, 0, 112)));
  const tag = o => String.fromCharCode(view.getUint8(o), view.getUint8(o + 1), view.getUint8(o + 2), view.getUint8(o + 3));
  assert.strictEqual(tag(0), 'RIFF');
  assert.strictEqual(tag(8), 'WAVE');
  assert.strictEqual(view.getUint16(20, true), 1);      // PCM
  assert.strictEqual(view.getUint16(22, true), 1);      // mono
  assert.strictEqual(view.getUint32(24, true), 22050);  // taxa
  assert.strictEqual(view.getUint16(34, true), 16);     // bits
  assert.strictEqual(view.byteLength, 44 + 47250 * 2);
});

test('WAV limita amostras fora do intervalo em vez de inverter o sinal', () => {
  const view = new DataView(Groove.wav(new Float32Array([0, 0.5, -0.5, 1, -1, 2, -2, NaN, Infinity])));
  const vals = [];
  for (let i = 0; i < 9; i++) vals.push(view.getInt16(44 + i * 2, true));
  assert.deepStrictEqual(vals, [0, 16384, -16383, 32767, -32767, 32767, -32767, 0, 0]);
});

test('remix muda o áudio renderizado', () => {
  const allK = 'K'.repeat(1024);
  const a = Groove.render(score, 0, 112);
  const b = Groove.render(allK, 0, 112);
  assert.notDeepStrictEqual([...a.slice(0, 500)], [...b.slice(0, 500)]);
});
