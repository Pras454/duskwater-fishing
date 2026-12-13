// Tiny synthesized sound: plucks, splashes and chimes. No audio files.
let ctx = null, master = null, muted = false;

export function unlockAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = .5; master.connect(ctx.destination);
  } catch { ctx = null; }
}

export function toggleMute() { muted = !muted; return muted; }
export function isMuted() { return muted; }

function tone(freq, dur, type = 'sine', vol = .2, slideTo = null, delay = 0) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator(), gain = ctx.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
  osc.connect(gain); gain.connect(master);
  osc.start(t0); osc.stop(t0 + dur + .02);
}

function noise(dur, vol, filterFreq, delay = 0) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buffer;
  const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = filterFreq;
  const gain = ctx.createGain(); gain.gain.value = vol;
  src.connect(filter); filter.connect(gain); gain.connect(master);
  src.start(t0);
}

export const sfx = {
  cast: () => { noise(.35, .12, 1800); tone(320, .3, 'sine', .05, 90); },
  plip: () => { tone(620, .16, 'sine', .14, 240); noise(.12, .08, 2400); },
  bite: () => { tone(880, .12, 'triangle', .2); tone(1174, .18, 'triangle', .2, null, .09); noise(.2, .14, 2600); },
  hook: () => { tone(196, .25, 'triangle', .22, 392); noise(.3, .16, 2000); },
  reelTick: () => tone(1400 + Math.random() * 500, .03, 'square', .025),
  snap: () => { tone(1600, .18, 'sawtooth', .12, 300); noise(.25, .18, 3000); },
  catch: (rarity = 0) => {
    const base = [523, 587, 659, 784][rarity] || 523;
    [0, 4, 7, 12].forEach((step, i) => tone(base * Math.pow(2, step / 12), .5, 'triangle', .18, null, i * .11));
    noise(.45, .15, 2200);
  },
  coin: () => { tone(1318, .12, 'square', .06); tone(1760, .2, 'square', .06, null, .07); },
  ui: () => tone(740, .07, 'triangle', .08),
};
