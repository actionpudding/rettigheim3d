(() => {
  let noise,
    wind,
    windGain,
    lastStep = 0;
  function ctx() {
    return typeof sound7 !== "undefined" && sound7 && audio7 && audio7.state === "running"
      ? audio7
      : null;
  }
  function buffer(c) {
    if (noise && noise.sampleRate === c.sampleRate) return noise;
    noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
    let a = noise.getChannelData(0),
      v = 0;
    for (let i = 0; i < a.length; i++) {
      v = (v + Math.random() * 0.04 - 0.02) / 1.02;
      a[i] = v * 3;
    }
    return noise;
  }
  function rustle(freq, dur, vol) {
    let c = ctx();
    if (!c) return;
    let n = c.createBufferSource(),
      f = c.createBiquadFilter(),
      g = c.createGain(),
      t = c.currentTime;
    n.buffer = buffer(c);
    f.type = "bandpass";
    f.frequency.value = freq;
    f.Q.value = 0.7;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.025);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    n.connect(f);
    f.connect(g);
    g.connect(c.destination);
    n.start(t, Math.random());
    n.stop(t + dur);
  }
  function note(freq, dur, vol, delay = 0) {
    let c = ctx();
    if (!c) return;
    let o = c.createOscillator(),
      g = c.createGain(),
      t = c.currentTime + delay;
    o.type = "sine";
    o.frequency.setValueAtTime(freq, t);
    o.frequency.exponentialRampToValueAtTime(freq * 0.87, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.025);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(c.destination);
    o.start(t);
    o.stop(t + dur);
  }
  window.fx1002 = (kind) => {
    try {
      if (kind === "step") {
        if (performance.now() - lastStep < 110) return;
        lastStep = performance.now();
        rustle(380 + Math.random() * 180, 0.13, 0.2);
      } else if (kind === "sms") {
        note(660, 0.13, 0.045);
        note(880, 0.2, 0.04, 0.12);
      } else if (kind === "scene") {
        rustle(1100, 0.24, 0.13);
      } else if (kind === "hit") {
        rustle(180, 0.18, 0.35);
        note(75, 0.16, 0.07);
      } else if (kind === "miss") {
        rustle(850, 0.15, 0.18);
      }
    } catch (e) {}
  };
  function ambient() {
    try {
      let c = ctx(),
        active = c && document.body.classList.contains("playing") && !document.hidden;
      if (!active) {
        if (wind) {
          wind.stop();
          wind = null;
        }
        return;
      }
      if (!wind) {
        wind = c.createBufferSource();
        wind.buffer = buffer(c);
        wind.loop = true;
        let f = c.createBiquadFilter();
        f.type = "lowpass";
        f.frequency.value = 420;
        windGain = c.createGain();
        windGain.gain.value = 0;
        wind.connect(f);
        f.connect(windGain);
        windGain.connect(c.destination);
        wind.start();
      }
      let night = document.body.dataset.light === "night";
      windGain.gain.setTargetAtTime(night ? 0.075 : 0.035, c.currentTime, 0.5);
    } catch (e) {}
  }
  setInterval(ambient, 500);
  document.addEventListener("visibilitychange", ambient);
  new MutationObserver((records) => {
    for (let r of records) {
      for (let n of r.addedNodes) {
        if (n.nodeType === 1 && n.id === "sms925") window.fx1002("sms");
      }
    }
  }).observe(document.body, { childList: true });
  const oldScene = sceneCard;
  sceneCard = function (...args) {
    let result = oldScene.apply(this, args);
    let el = document.getElementById("sceneCard");
    if (el) {
      el.classList.remove("fx1002");
      void el.offsetWidth;
      el.classList.add("fx1002");
    }
    window.fx1002("scene");
    return result;
  };
})();
