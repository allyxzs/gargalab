// A position always has the same voice and the same default state.
// Lowercase reads the printed groove. Uppercase reverses that single cell.
const Groove = (() => {
  const rate = 22050;
  const chance = [[.95,.08,.18,.08],[.12,.05,.95,.08],[.86,.30,.74,.28],[.36,.14,.4,.22]];
  function mix(x) {
    x = Math.imul(x ^ (x >>> 16), 0x45d9f3b);
    x = Math.imul(x ^ (x >>> 16), 0x45d9f3b);
    return (x ^ (x >>> 16)) >>> 0;
  }
  function active(score, track, voice, step) {
    const i = track * 64 + voice * 16 + step;
    const prob = chance[voice][voice === 1 ? (step / 2 | 0) % 4 : step % 4];
    const printed = mix(i + 107) / 4294967296 < prob;
    return score[i] === 'K' ? !printed : printed;
  }
  function render(score, track, bpm) {
    const loop = new Float32Array(Math.round(rate * 240 / bpm));
    const lengths = [.22,.16,.085,.26], scale = [0,3,5,7,10];
    for (let voice=0;voice<4;voice++) for(let step=0;step<16;step++) {
      if (!active(score, track, voice, step)) continue;
      const start=Math.round(step*loop.length/16), duration=lengths[voice];
      let noise=mix(track*64+voice*16+step+107), last=0;
      const note=164.81 * 2 ** (scale[(step+track)%5]/12);
      for(let n=0;n<rate*duration;n++) {
        const t=n/rate, tau=2*Math.PI;
        noise=(Math.imul(noise,1664525)+1013904223)>>>0;
        const white=noise/2147483648-1;
        let value;
        if(voice===0) value=.68*Math.sin(tau*(46*t+2.8*(1-Math.exp(-40*t))))*Math.exp(-22*t);
        if(voice===1) value=(.34*white+.19*Math.sin(tau*170*t))*Math.exp(-32*t);
        if(voice===2) value=.22*(white-last)*Math.exp(-61*t);
        if(voice===3) value=.30*Math.sin(tau*note*t+1.8*Math.sin(tau*note*2*t))*Math.exp(-14*t);
        last=white;
        loop[(start+n)%loop.length]+=value*Math.min(1,n/28,(duration*rate-n)/48);
      }
    }
    return loop.map(x=>Math.tanh(x));
  }
  function wav(samples) {
    const buffer=new ArrayBuffer(44+samples.length*2), view=new DataView(buffer);
    function tag(offset,s){for(let i=0;i<s.length;i++) view.setUint8(offset+i,s.charCodeAt(i));}
    tag(0,'RIFF');view.setUint32(4,buffer.byteLength-8,true);tag(8,'WAVE');tag(12,'fmt ');
    view.setUint32(16,16,true);view.setUint16(20,1,true);view.setUint16(22,1,true);
    view.setUint32(24,rate,true);view.setUint32(28,rate*2,true);view.setUint16(32,2,true);
    view.setUint16(34,16,true);tag(36,'data');view.setUint32(40,samples.length*2,true);
    samples.forEach((v,i)=>view.setInt16(44+i*2,Math.round(v*32767),true));return buffer;
  }
  return {rate,active,render,wav};
})();
