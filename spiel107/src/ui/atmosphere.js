(function () {
  const oldAtmosphere = atmosphere7,
    oldView = setView;
  function light921() {
    if (!players.length) return;
    const p = players[current],
      n = nodeById[p.pos],
      b = $("board"),
      m = document.querySelector(".map");
    if (!n || !b || !m) return;
    const matrix = b.getScreenCTM();
    if (!matrix) return;
    const pt = b.createSVGPoint();
    pt.x = n.x;
    pt.y = n.y;
    const pos = pt.matrixTransform(matrix),
      r = m.getBoundingClientRect();
    m.style.setProperty("--lx", pos.x - r.left + "px");
    m.style.setProperty("--ly", pos.y - r.top + "px");
    m.classList.toggle("lamp921", p.held === "Taschenlampe" && !p.down);
    const h = ((360 + clockRound1016() * 30) % 1440) / 60;
    const darkness =
      h >= 22 || h < 6
        ? 0.67
        : h >= 18
          ? 0.12 + (h - 18) * 0.1375
          : h >= 16
            ? 0.06 + (h - 16) * 0.03
            : 0.06;
    m.style.setProperty("--dark921", darkness);
    m.style.setProperty("--edge921", Math.min(0.83, darkness + 0.15));
  }
  atmosphere7 = function () {
    oldAtmosphere();
    light921();
  };
  setView = function (v) {
    oldView(v);
    light921();
  };
  window.addEventListener("resize", light921);
  function voice(f, end, d, vol, type = "sine", delay = 0) {
    if (!sound7 || !audio7 || audio7.state !== "running") return;
    const t = audio7.currentTime + delay,
      o = audio7.createOscillator(),
      g = audio7.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    o.frequency.exponentialRampToValueAtTime(end, t + d);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + d * 0.22);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g);
    g.connect(audio7.destination);
    o.start(t);
    o.stop(t + d);
  }
  function wind() {
    const t = audio7.currentTime,
      d = 2.4,
      b = audio7.createBuffer(1, Math.floor(audio7.sampleRate * d), audio7.sampleRate),
      a = b.getChannelData(0);
    let v = 0;
    for (let i = 0; i < a.length; i++) {
      v = 0.97 * v + 0.03 * (Math.random() * 2 - 1);
      a[i] = v;
    }
    const src = audio7.createBufferSource(),
      g = audio7.createGain(),
      f = audio7.createBiquadFilter();
    src.buffer = b;
    f.type = "lowpass";
    f.frequency.value = 480;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.16, t + 0.7);
    g.gain.linearRampToValueAtTime(0, t + d);
    src.connect(f);
    f.connect(g);
    g.connect(audio7.destination);
    src.start(t);
  }
  function ambience() {
    if (
      !sound7 ||
      !audio7 ||
      audio7.state !== "running" ||
      document.hidden ||
      !document.body.classList.contains("playing") ||
      phase === "over" ||
      phase === "fight"
    )
      return;
    try {
      const h = ((360 + clockRound1016() * 30) % 1440) / 60,
        r = Math.random();
      if (r < 0.35) wind();
      else if (h >= 16 && h < 18 && r < 0.82) {
        for (let i = 0; i < 4; i++) voice(1900 + i * 180, 3100 - i * 120, 0.13, 0.025, "sine", i * 0.19);
      } else if (h >= 16 && h < 22 && r < 0.8) {
        for (let i = 0; i < 3; i++) {
          voice(460, 720, 0.65, 0.025, "sine", i * 1.3);
          voice(720, 460, 0.65, 0.025, "sine", i * 1.3 + 0.65);
        }
      } else if (h >= 22 || h < 6) {
        voice(85, 48, 1.8, 0.035, "triangle");
        voice(112, 67, 1.4, 0.015, "sine", 0.25);
      } else {
        voice(520, 260, 0.8, 0.025, "triangle");
      }
    } catch (e) {}
  }
  function schedule() {
    setTimeout(
      () => {
        ambience();
        schedule();
      },
      6500 + Math.random() * 11000,
    );
  }
  schedule();
})();
