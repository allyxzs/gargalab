// Gargalab engine — a position always has the same voice and the same
// default state. Lowercase k reads the printed groove; uppercase K
// reverses that single cell. Everything is deterministic: the same
// 1.024-byte score always renders the exact same audio.
const Groove = (() => {
  const rate = 22050;
  const tracks = 16, voices = 4, steps = 16;
  const minBpm = 60, maxBpm = 180, defaultBpm = 112;
  const chance = [[.95,.08,.18,.08],[.12,.05,.95,.08],[.86,.30,.74,.28],[.36,.14,.4,.22]];

  function mix(x) {
    x = Math.imul(x ^ (x >>> 16), 0x45d9f3b);
    x = Math.imul(x ^ (x >>> 16), 0x45d9f3b);
    return (x ^ (x >>> 16)) >>> 0;
  }

  function checkIndex(name, value, limit) {
    if (!Number.isInteger(value) || value < 0 || value >= limit) {
      throw new RangeError(name + ' fora do intervalo 0-' + (limit - 1) + ': ' + value);
    }
  }

  // A valid score is exactly 1.024 letters k/K (16 tracks x 4 voices x 16 steps).
  function checkScore(score) {
    if (typeof score !== 'string' || score.length !== tracks * voices * steps || /[^kK]/.test(score)) {
      throw new TypeError('Disco inválido: use exatamente 1.024 letras k ou K.');
    }
  }

  // Out-of-range tempos are clamped to the turntable's range instead of
  // crashing (bpm 0/negative) or rendering an empty, silent loop (NaN).
  function clampBpm(bpm) {
    const value = Number(bpm);
    if (!Number.isFinite(value)) return defaultBpm;
    return Math.min(maxBpm, Math.max(minBpm, value));
  }

  function active(score, track, voice, step) {
    checkIndex('Faixa', track, tracks);
    checkIndex('Voz', voice, voices);
    checkIndex('Passo', step, steps);
    const i = track * 64 + voice * 16 + step;
    const prob = chance[voice][voice === 1 ? (step / 2 | 0) % 4 : step % 4];
    const printed = mix(i + 107) / 4294967296 < prob;
    return score != null && score[i] === 'K' ? !printed : printed;
  }

  function render(score, track, bpm) {
    checkScore(score);
    checkIndex('Faixa', track, tracks);
    const tempo = clampBpm(bpm);
    const loop = new Float32Array(Math.round(rate * 240 / tempo));
    const lengths = [.22,.16,.085,.26], scale = [0,3,5,7,10];
    for (let voice = 0; voice < voices; voice++) for (let step = 0; step < steps; step++) {
      if (!active(score, track, voice, step)) continue;
      const start = Math.round(step * loop.length / steps), duration = lengths[voice];
      let noise = mix(track * 64 + voice * 16 + step + 107), last = 0;
      const note = 164.81 * 2 ** (scale[(step + track) % 5] / 12);
      for (let n = 0; n < rate * duration; n++) {
        const t = n / rate, tau = 2 * Math.PI;
        noise = (Math.imul(noise, 1664525) + 1013904223) >>> 0;
        const white = noise / 2147483648 - 1;
        let value;
        if (voice === 0) value = .68 * Math.sin(tau * (46 * t + 2.8 * (1 - Math.exp(-40 * t)))) * Math.exp(-22 * t);
        if (voice === 1) value = (.34 * white + .19 * Math.sin(tau * 170 * t)) * Math.exp(-32 * t);
        if (voice === 2) value = .22 * (white - last) * Math.exp(-61 * t);
        if (voice === 3) value = .30 * Math.sin(tau * note * t + 1.8 * Math.sin(tau * note * 2 * t)) * Math.exp(-14 * t);
        last = white;
        loop[(start + n) % loop.length] += value * Math.min(1, n / 28, (duration * rate - n) / 48);
      }
    }
    return loop.map(x => Math.tanh(x));
  }

  function wav(samples) {
    const buffer = new ArrayBuffer(44 + samples.length * 2), view = new DataView(buffer);
    function tag(offset, s) { for (let i = 0; i < s.length; i++) view.setUint8(offset + i, s.charCodeAt(i)); }
    tag(0, 'RIFF'); view.setUint32(4, buffer.byteLength - 8, true); tag(8, 'WAVE'); tag(12, 'fmt ');
    view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true);
    view.setUint32(24, rate, true); view.setUint32(28, rate * 2, true); view.setUint16(32, 2, true);
    view.setUint16(34, 16, true); tag(36, 'data'); view.setUint32(40, samples.length * 2, true);
    // Clamp instead of wrapping: an out-of-range sample used to flip sign
    // (2.0 became -2 in int16), turning peaks into clicks.
    samples.forEach((v, i) => {
      const clamped = Number.isFinite(v) ? Math.min(1, Math.max(-1, v)) : 0;
      view.setInt16(44 + i * 2, Math.round(clamped * 32767), true);
    });
    return buffer;
  }

  return { rate, tracks, voices, steps, minBpm, maxBpm, defaultBpm, clampBpm, active, render, wav };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = Groove;
