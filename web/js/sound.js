// Short sounds made in the browser, so there are no audio files to load.
const Sound = (() => {
  let audio;
  function ready() {
    const Maker = window.AudioContext || window.webkitAudioContext;
    if (!Maker) return null;
    audio = audio || new Maker();
    if (audio.state === "suspended") audio.resume().catch(() => {});
    return audio.state === "closed" ? null : audio;
  }
  // Browsers only allow sound after the first tap.
  addEventListener("pointerdown", () => { try { ready(); } catch { /* no sound */ } }, { once: true });

  function flick(a, at, loud = 0.35) {
    const buffer = a.createBuffer(1, a.sampleRate * 0.07, a.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 3;
    const source = a.createBufferSource(), filter = a.createBiquadFilter(), gain = a.createGain();
    source.buffer = buffer;
    filter.type = "bandpass"; filter.frequency.value = 2400; filter.Q.value = 0.7;
    gain.gain.value = loud;
    source.connect(filter).connect(gain).connect(a.destination);
    source.start(at);
  }
  function note(a, at, pitch, long = 0.18, loud = 0.09) {
    const source = a.createOscillator(), gain = a.createGain();
    source.type = "triangle";
    source.frequency.value = pitch;
    gain.gain.setValueAtTime(loud, at);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + long);
    source.connect(gain).connect(a.destination);
    source.start(at); source.stop(at + long);
  }
  const SOUNDS = {
    card: (a, t) => flick(a, t),
    deal: (a, t) => { for (let i = 0; i < 7; i++) flick(a, t + i * 0.06, 0.2); },
    pass: (a, t) => note(a, t, 170, 0.12, 0.12),
    tick: (a, t) => note(a, t, 900, 0.05, 0.05),
    turn: (a, t) => note(a, t, 660, 0.14, 0.05),
    no: (a, t) => { note(a, t, 200, 0.12); note(a, t + 0.1, 150, 0.16); },
    first: (a, t) => [523, 659, 784].forEach((p, i) => note(a, t + i * 0.1, p, 0.3)),
    win: (a, t) => [523, 659, 784, 1047, 784, 1047].forEach((p, i) => note(a, t + i * 0.13, p, 0.4)),
  };
  function play(name) { try { const a = ready(); if (a) SOUNDS[name](a, a.currentTime + 0.01); } catch { /* no sound */ } }
  return { play };
})();
