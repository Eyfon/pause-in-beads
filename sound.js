(() => {
  'use strict';
  let ctx, bus, bead, chime, lastTap, lastEnd;
  const voices = new Set();

  // Render once at the device's sample rate, then reuse tiny mono samples.
  function sample(seconds, value) {
    const rate = ctx.sampleRate;
    const buffer = ctx.createBuffer(1, Math.ceil(seconds * rate), rate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = value(i / rate);
    return buffer;
  }

  function prepare() {
    const tau = Math.PI * 2;
    let noise = 0;
    bead = sample(.079, t => {
      noise = noise * .63 + (Math.random() - .5) * .74;
      // Short impact, two hollow resonances, then a much lighter contact.
      const hit = s => s < 0 ? 0 : Math.min(1, s * 5000) * (
        .54 * noise * Math.exp(-450 * s) +
        .32 * Math.sin(tau * 1120 * s) * Math.exp(-98 * s) +
        .22 * Math.sin(tau * 2530 * s) * Math.exp(-165 * s)
      );
      return hit(t) + .23 * hit(t - .017);
    });
    chime = sample(.46, t => Math.min(1, t * 145) * Math.exp(-11.5 * t) *
      (.34 * Math.sin(tau * 523.25 * t) + .056 * Math.sin(tau * 1049 * t)));
  }

  function play(buffer, when, rate) {
    const voice = ctx.createBufferSource();
    voice.buffer = buffer;
    voice.playbackRate.value = rate;
    voice.connect(bus);
    voice.onended = () => { voices.delete(voice); voice.disconnect(); };
    voices.add(voice);
    voice.start(when);
  }

  function disable() {
    if (!bus) return;
    const old = bus;
    bus = null;
    const t = ctx.currentTime;
    old.gain.setTargetAtTime(0, t, .003);
    for (const voice of voices) {
      try { voice.stop(t + .018); } catch (_) { voice.disconnect(); }
    }
    voices.clear();
    setTimeout(() => old.disconnect(), 40);
  }

  function wake() {
    if (ctx.state === 'running') return;
    const channel = bus;
    ctx.resume().catch(() => { if (bus === channel) disable(); });
  }

  function tap(i = 0) {
    if (!bus) return;
    try {
      const t = ctx.currentTime;
      if (t - lastTap < .043) return;
      wake();
      lastTap = t;
      play(bead, t, .91 + (Math.abs(i | 0) % 7) * .026 + Math.random() * .028);
    } catch (_) { disable(); }
  }

  function finish() {
    if (!bus) return;
    try {
      const t = ctx.currentTime;
      if (t - lastEnd < .8) return;
      wake();
      lastEnd = t;
      [1, 1.25, 1.5, 2].forEach((rate, i) => play(chime, t + i * .112, rate));
    } catch (_) { disable(); }
  }

  function enable() {
    if (bus) return true;
    try {
      if (!ctx || ctx.state === 'closed') {
        const Audio = window.AudioContext || window.webkitAudioContext;
        if (!Audio) return false;
        ctx = new Audio();
        prepare();
      }
      bus = ctx.createGain();
      bus.gain.value = .32;
      bus.connect(ctx.destination);
      lastTap = lastEnd = -Infinity;
      tap();
    } catch (_) { disable(); }
    return !!bus;
  }

  window.BeadAudio = { enable, disable, tap, finish, get enabled() { return !!bus; } };
})();
