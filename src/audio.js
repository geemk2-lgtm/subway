/* audio: everything is synthesised, no samples. */
const Snd = (() => {
  let ac, master, music, fx, verb, noiseBuf, rumble, hiss, whisper, whisperG, lp, on = true, speech = true;
  let nextStep = 0, step = 0, playing = false;
  const st = { weird: 0, energy: 0, express: false, bpm: 100, train: 1, dread: 0 };
  const midi = n => 440 * Math.pow(2, (n - 69) / 12);

  function init() {
    if (ac) { if (ac.state !== 'running') ac.resume().catch(() => {}); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ac = new AC();
    const comp = ac.createDynamicsCompressor();
    comp.threshold.value = -16; comp.ratio.value = 5; comp.connect(ac.destination);
    master = gain(on ? 0.9 : 0, comp);
    lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 9000; lp.connect(master);
    music = gain(0.5, lp); fx = gain(0.9, master);
    verb = ac.createConvolver();
    const len = ac.sampleRate * 2.4, ir = ac.createBuffer(2, len, ac.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
    verb.buffer = ir; verb.connect(gain(0.34, master));
    noiseBuf = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate);
    const n = noiseBuf.getChannelData(0); let br = 0;
    for (let i = 0; i < n.length; i++) { const w = Math.random() * 2 - 1; br = (br + 0.03 * w) / 1.03; n[i] = w * 0.35 + br * 5; }
    rumble = loop('lowpass', 170, 0.6, 0.0); hiss = loop('bandpass', 900, 0.4, 0.0);
    whisper = loop('bandpass', 1900, 7, 0); whisperG = whisper.g;
    ac.resume().catch(() => {});
    nextStep = ac.currentTime + 0.1;
    setInterval(tick, 40);
  }
  function gain(v, to) { const g = ac.createGain(); g.gain.value = v; g.connect(to); return g; }
  function loop(type, f, q, v) {
    const s = ac.createBufferSource(); s.buffer = noiseBuf; s.loop = true;
    const b = ac.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q;
    const g = gain(v, master); s.connect(b); b.connect(g); s.start(); return { b, g };
  }
  /* one voice */
  function tone(f, t, dur, o = {}) {
    if (!ac) return;
    const v = o.v ?? 0.2, os = ac.createOscillator(), g = ac.createGain();
    os.type = o.type || 'sine'; os.frequency.setValueAtTime(f, t);
    if (o.to) os.frequency.exponentialRampToValueAtTime(Math.max(20, o.to), t + (o.slide || dur));
    if (o.det) os.detune.value = o.det;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + (o.a || 0.004));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    os.connect(g); g.connect(o.bus || fx); if (o.wet) { const w = gain(o.wet, verb); g.connect(w); }
    os.start(t); os.stop(t + dur + 0.05);
  }
  function noise(t, dur, o = {}) {
    if (!ac) return;
    const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noiseBuf; b.type = o.type || 'bandpass'; b.Q.value = o.q || 1;
    b.frequency.setValueAtTime(o.f || 1000, t); if (o.to) b.frequency.exponentialRampToValueAtTime(o.to, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(o.v || 0.2, t + (o.a || 0.005)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(b); b.connect(g); g.connect(o.bus || fx); if (o.wet) g.connect(gain(o.wet, verb));
    s.start(t, Math.random() * 2); s.stop(t + dur + 0.05);
  }
  /* a plucked string, gayageum-ish: bright attack, bent tail */
  function pluck(f, t, v = 0.2, o = {}) {
    tone(f, t, o.d || 0.9, { type: 'triangle', v, wet: 0.5, det: o.det, bus: o.bus });
    tone(f * 2.001, t, 0.35, { v: v * 0.5, bus: o.bus, det: o.det });
    tone(f * 3.01, t, 0.12, { v: v * 0.3, bus: o.bus });
  }

  /* ---------- music: a tired commuter groove that slowly goes out of tune ---------- */
  const CH = [[45, 57, 60, 64, 67, 71], [41, 53, 57, 60, 64, 67], [50, 57, 60, 62, 65, 69], [40, 52, 56, 59, 62, 67]];
  const ARP = [2, 0, 4, 0, 3, 0, 5, 0, 4, 0, 2, 0, 3, 0, 1, 0], BASS = [1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0, 0];
  let lastClack = 0;
  function tick() {
    if (!ac || ac.state !== 'running') return;
    const now = ac.currentTime, w = st.weird;
    if (nextStep < now - 0.3) nextStep = now + 0.05;
    whisperG.gain.setTargetAtTime(playing ? w * 0.05 * (0.4 + 0.6 * Math.abs(Math.sin(now * 5.1) * Math.sin(now * 1.7))) : 0, now, 0.05);
    whisper.b.frequency.setTargetAtTime(1500 + 900 * Math.sin(now * 9) * Math.sin(now * 2.3), now, 0.03);
    rumble.g.gain.setTargetAtTime(0.10 + 0.22 * st.train, now, 0.2);
    hiss.g.gain.setTargetAtTime(0.035 * st.train * st.train, now, 0.2);
    lp.frequency.setTargetAtTime(st.dread ? 700 : playing ? 9500 : 1500, now, 0.15);
    if (st.train > 0.3 && now - lastClack > 1.15 / st.train) { lastClack = now; clack(now + 0.02); clack(now + 0.15); }
    while (nextStep < now + 0.14) {
      const s16 = 60 / st.bpm / 4 / (st.express ? 1.18 : 1), t = nextStep + (step % 2 ? s16 * 0.16 : 0);
      const bar = (step / 16 | 0) % 4, c = CH[bar], i = step % 16, e = st.energy;
      const det = Math.sin(step * 0.21) * w * 38 - w * 22;
      if (playing) {
        if (i === 0) for (const n of c.slice(1, 5)) tone(midi(n), t, s16 * 15, { type: 'triangle', v: 0.05, a: 0.09, bus: music, det: det + rnd(-4, 4), wet: 0.12 });
        if (BASS[i] || (st.express && i % 2 === 0)) tone(midi(c[0] - (i === 10 ? 5 : 0) + (st.express && i % 4 === 2 ? 12 : 0)), t, s16 * 2.4, { type: 'triangle', v: 0.36, bus: music, det });
        if (i % 8 === 0 || (st.express && i % 4 === 0)) { tone(125, t, 0.2, { to: 42, slide: 0.09, v: 0.62, bus: music }); }
        if (i % 8 === 4) { noise(t, 0.14, { f: 1900, v: 0.17, q: 0.7, bus: music }); tone(190, t, 0.09, { v: 0.12, bus: music }); }
        if (e > 0.12 && (i % 2 === 0 || e > 0.6)) noise(t, i % 4 === 2 ? 0.09 : 0.03, { type: 'highpass', f: 8000, v: 0.05 + e * 0.03, bus: music });
        if (ARP[i] || e > 0.7) pluck(midi(c[ARP[i] || (1 + step % 5)] + 12), t, 0.055 + e * 0.05, { bus: music, det: det * 1.4, d: 0.5 });
        if (st.express && i % 4 === 0) tone(midi(c[1 + (step / 4 | 0) % 5] + 24), t, s16 * 3.5, { type: 'square', v: 0.045, bus: music, wet: 0.3 });
      } else if (i === 0 || i === 6 || i === 11) pluck(midi(c[2 + (i % 4)] + 12), t, 0.05, { bus: music, d: 1.8 });
      nextStep += s16; step++;
    }
  }
  const clack = t => { noise(t, 0.09, { type: 'lowpass', f: 420, v: 0.2 }); tone(82, t, 0.08, { to: 48, v: 0.13 }); };

  const PENTA = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28, 31, 33, 36];
  const N = () => ac ? ac.currentTime + 0.004 : 0;
  const api = {
    init, st,
    play(p) { playing = p; if (ac) nextStep = Math.max(nextStep, ac.currentTime + 0.05); step = p ? 0 : step; },
    /* transit-card beep that climbs a pentatonic ladder as the chain grows */
    token(chain) { const t = N(), f = midi(72 + PENTA[Math.min(chain, 15)]); tone(f, t, 0.16, { type: 'square', v: 0.055 }); tone(f, t, 0.34, { v: 0.17, wet: 0.35 }); tone(f * 1.5, t + 0.045, 0.24, { v: 0.09, wet: 0.35 }); },
    lane() { noise(N(), 0.13, { f: 600, to: 1500, v: 0.11, q: 1.4 }); },
    hop() { noise(N(), 0.2, { f: 400, to: 1800, v: 0.13 }); tone(240, N(), 0.16, { to: 480, v: 0.07 }); },
    land() { noise(N(), 0.09, { type: 'lowpass', f: 300, v: 0.3 }); },
    duck() { noise(N(), 0.22, { f: 1500, to: 350, v: 0.14 }); },
    close(n) { const t = N(); noise(t, 0.32, { f: 3200, to: 300, v: 0.36, q: 1.1, wet: 0.4 }); [0, 7, 12].forEach((k, i) => tone(midi(76 + Math.min(n, 8) + k), t + i * 0.045, 0.3, { type: 'triangle', v: 0.13, wet: 0.5 })); },
    mult(m) { const t = N(); [0, 4, 7, 12, 16].forEach((k, i) => pluck(midi(67 + m + k), t + i * 0.055, 0.17)); noise(t, 0.6, { type: 'highpass', f: 5000, v: 0.05, wet: 0.5 }); },
    hit() { const t = N(); tone(150, t, 0.4, { to: 38, v: 0.75 }); noise(t, 0.25, { type: 'lowpass', f: 900, v: 0.5 }); [61, 62, 67.5].forEach(n => tone(midi(n), t, 0.9, { type: 'sawtooth', v: 0.05, to: midi(n - 3), wet: 0.6 })); },
    morph() { const t = N(), b = rnd(66, 78); [0, 1.1, 6.3].forEach((k, i) => tone(midi(b + k), t + i * 0.02, 0.8, { v: 0.045, to: midi(b + k + rnd(-5, 6)), a: 0.12, wet: 1 })); for (let i = 0; i < 5; i++) noise(t + i * rnd(0.04, 0.09), 0.025, { f: rnd(1800, 3200), v: 0.13, q: 5 }); },
    pop(i) { const t = N(), f = midi(60 + PENTA[i % 12]); tone(f, t, 0.18, { to: f * 2, type: 'triangle', v: 0.24, wet: 0.3 }); noise(t, 0.08, { f: 1400, v: 0.24 }); },
    dark() { const t = N(); tone(900, t, 0.06, { type: 'square', v: 0.05 }); tone(120, t, 0.9, { type: 'sawtooth', to: 30, v: 0.15, wet: 0.4 }); noise(t, 0.05, { f: 3000, v: 0.2 }); },
    lightsOn() { const t = N(); for (let i = 0; i < 3; i++) noise(t + i * 0.11, 0.03, { f: 4200, v: 0.14, q: 4 }); tone(119, t, 0.5, { type: 'sawtooth', v: 0.05 }); },
    express() { const t = N(); tone(130, t, 0.9, { type: 'sawtooth', to: 1040, v: 0.12, wet: 0.5 }); noise(t, 1, { f: 300, to: 7000, v: 0.24, a: 0.6 }); [72, 76, 79, 84, 88].forEach((n, i) => pluck(midi(n), t + 0.5 + i * 0.05, 0.22)); tone(55, t + 0.55, 0.8, { to: 30, v: 0.7 }); },
    expressEnd() { tone(700, N(), 0.8, { type: 'sawtooth', to: 90, v: 0.07, wet: 0.4 }); },
    /* arrival: original pentatonic jingle, resolves warm; sours as the night goes on */
    seat(w, big) {
      const t = N(), mel = big ? [67, 69, 72, 74, 76, 79, 81, 84, 88] : [67, 72, 74, 76, 79, 84];
      mel.forEach((n, i) => pluck(midi(n), t + 0.1 + i * 0.115, 0.26, { d: 1.6, det: w * rnd(-55, 35) }));
      [48, 55, 64, 71].forEach(n => tone(midi(n), t + 0.1, 3, { type: 'triangle', v: 0.09, a: 0.2, wet: 0.5, det: w * rnd(-30, 30) }));
      noise(t, 0.35, { type: 'lowpass', f: 500, v: 0.3 });
    },
    taken() { const t = N(); [64, 60, 57].forEach((n, i) => tone(midi(n), t + i * 0.13, 0.4, { type: 'triangle', v: 0.14, wet: 0.4 })); },
    /* the singing inverter of a departing train */
    depart() { const t = N(); [0, 2, 3, 5, 7, 8, 10, 12, 12, 14].forEach((k, i) => tone(midi(53 + k), t + i * 0.16, 0.2, { type: 'sawtooth', v: 0.035, a: 0.02, wet: 0.2 })); noise(t, 0.6, { f: 2500, to: 600, v: 0.12, a: 0.2 }); },
    doors() { const t = N(); noise(t, 0.5, { f: 5200, to: 1500, v: 0.09, a: 0.03 }); },
    heart() { const t = N(); tone(64, t, 0.17, { to: 38, v: 0.75 }); tone(58, t + 0.19, 0.2, { to: 34, v: 0.5 }); },
    caught() { const t = N(); tone(110, t, 2.8, { type: 'sawtooth', to: 27, v: 0.24, wet: 0.7 }); [61, 62, 68, 74.5].forEach((n, i) => tone(midi(n), t + 0.2 + i * 0.28, 2, { v: 0.09, to: midi(n - 7), a: 0.3, wet: 1 })); for (let i = 0; i < 6; i++) noise(t + 0.35 + i * 0.17, 0.05, { f: 3800, v: 0.14, q: 4, wet: 0.5 }); },
    best() { const t = N(); [72, 76, 79, 84, 79, 84, 88, 91].forEach((n, i) => pluck(midi(n), t + i * 0.09, 0.2)); },
    met() { const t = N(); [81, 80, 87].forEach((n, i) => tone(midi(n), t + i * 0.09, 0.6, { v: 0.08, wet: 0.9 })); },
    ui() { tone(880, N(), 0.09, { type: 'triangle', v: 0.13 }); },
    say(ko, w) {
      if (!on || !speech || !window.speechSynthesis || typeof SpeechSynthesisUtterance === 'undefined') return;
      try {
        const vo = speechSynthesis.getVoices().find(v => /^ko/i.test(v.lang)); if (!vo) return;
        const u = new SpeechSynthesisUtterance(ko); u.voice = vo; u.lang = 'ko-KR'; u.volume = 0.75; u.pitch = 1.05 - w * 0.95; u.rate = 1.02 - w * 0.32;
        speechSynthesis.cancel(); speechSynthesis.speak(u);
      } catch (e) {}
    },
    hush() { try { speechSynthesis.cancel(); } catch (e) {} },
    toggle() { on = !on; if (ac) master.gain.setTargetAtTime(on ? 0.9 : 0, ac.currentTime, 0.02); if (!on) api.hush(); return on; },
    mute(m) { on = !m; if (ac) master.gain.value = on ? 0.9 : 0; },
    sleep(z) { if (!ac) return; z ? ac.suspend().catch(() => {}) : ac.resume().catch(() => {}); if (z) api.hush(); },
    get on() { return on; }, get state() { return ac ? ac.state : 'none'; }, get time() { return ac ? ac.currentTime : 0; },
    /* test tap: peak level on the master bus */
    probe() { if (!ac) return null; const an = ac.createAnalyser(); an.fftSize = 2048; master.connect(an); return () => { const d = new Float32Array(2048); an.getFloatTimeDomainData(d); return Math.max(...d.map(Math.abs)); }; },
  };
  return api;
})();
