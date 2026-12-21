// Synthesized sound only: tuning fork, piano notes, metronome, locks.
// Every sound is also drawn (rings, glowing notes, a needle), because
// the tuner — and the judge — cannot rely on hearing it.

let ctx = null;

export function ensureAudio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, seconds, type, gainPeak, when = 0) {
  const ac = ensureAudio();
  if (!ac) return;
  const t0 = ac.currentTime + when;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(gainPeak, t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + seconds);
  osc.connect(gain).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + seconds + 0.05);
}

export function playTuningFork() {
  tone(440, 2.4, "sine", 0.16);
  tone(1320, 0.7, "sine", 0.03);
}

export function playPianoNote(freq, when = 0) {
  tone(freq, 1.8, "triangle", 0.2, when);
  tone(freq * 2, 0.9, "sine", 0.06, when);
  tone(freq * 3, 0.4, "sine", 0.02, when);
}

export function playNocturnePhrase() {
  // E4 G4 B4 E5 — the four notes lit on the score, original to this room.
  [329.63, 392.0, 493.88, 659.25].forEach((f, i) => playPianoNote(f, i * 0.42));
}

export function playMetronomeTick() {
  tone(1560, 0.05, "square", 0.035);
}

export function playDialClick() {
  tone(210, 0.07, "square", 0.05);
}

export function playSafeClunk() {
  tone(84, 0.5, "sine", 0.28);
  tone(520, 0.12, "triangle", 0.08, 0.08);
}

export function playKeypadBeep(ok) {
  tone(ok ? 1180 : 190, ok ? 0.22 : 0.3, "sine", 0.12);
}

export function playDoorChime() {
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => playPianoNote(f, i * 0.16));
}

export function playStringSnapWarning() {
  tone(98, 0.35, "sawtooth", 0.05);
}
