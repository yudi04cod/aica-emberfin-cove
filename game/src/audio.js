// Synthesised WebAudio: plops, reel clicks, a soft evening pad. No files.
let ctx = null;
let muted = false;
let padNodes = null;

export function setMuted(value) {
  muted = value;
  if (muted && padNodes) { padNodes.gain.gain.value = 0; }
  if (!muted && padNodes && ctx) { padNodes.gain.gain.value = 0.05; }
}
export function isMuted() { return muted; }

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', vol = 0.16, slideTo = null, delay = 0) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const t = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t + dur);
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(vol, t + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

function noiseBurst(dur, vol, freq) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const len = Math.floor(ac.sampleRate * dur);
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  const gain = ac.createGain();
  gain.gain.value = vol;
  src.connect(filter).connect(gain).connect(ac.destination);
  src.start();
}

export const sfx = {
  cast() { noiseBurst(0.35, 0.10, 1400); tone(700, 0.3, 'sine', 0.05, 240); },
  plop() { tone(320, 0.18, 'sine', 0.18, 90); noiseBurst(0.12, 0.08, 700); },
  nibble() { tone(880, 0.07, 'triangle', 0.08); },
  bite() { tone(1320, 0.12, 'square', 0.07); tone(1760, 0.16, 'square', 0.07, null, 0.09); },
  hook() { noiseBurst(0.15, 0.14, 900); tone(220, 0.2, 'triangle', 0.14, 440); },
  reelClick() { tone(1900 + Math.random() * 500, 0.03, 'square', 0.025); },
  surge() { tone(180, 0.4, 'sawtooth', 0.05, 90); },
  snap() { noiseBurst(0.2, 0.2, 2600); tone(900, 0.25, 'sawtooth', 0.08, 140); },
  splash() { noiseBurst(0.45, 0.16, 600); },
  caught(rare) {
    const notes = rare ? [523, 659, 784, 1047, 1319] : [523, 659, 784];
    notes.forEach((n, i) => tone(n, 0.34, 'triangle', 0.15, null, i * 0.11));
  },
  coin() { tone(1568, 0.1, 'square', 0.06); tone(2093, 0.22, 'square', 0.06, null, 0.07); },
  deny() { tone(196, 0.22, 'triangle', 0.12, 147); },
  dayEnd() { [392, 330, 262].forEach((n, i) => tone(n, 0.5, 'triangle', 0.13, null, i * 0.22)); },
};

export function startPad() {
  if (padNodes || muted) return;
  const ac = ensure();
  if (!ac) return;
  const gain = ac.createGain();
  gain.gain.value = 0.05;
  gain.connect(ac.destination);
  const oscs = [130.81, 196.0, 261.63].map((f, i) => {
    const osc = ac.createOscillator();
    osc.type = i === 0 ? 'sine' : 'triangle';
    osc.frequency.value = f;
    const lfo = ac.createOscillator();
    lfo.frequency.value = 0.05 + i * 0.03;
    const lfoGain = ac.createGain();
    lfoGain.gain.value = f * 0.004;
    lfo.connect(lfoGain).connect(osc.frequency);
    osc.connect(gain);
    osc.start();
    lfo.start();
    return osc;
  });
  padNodes = { gain, oscs };
}
