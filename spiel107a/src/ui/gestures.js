(() => {
  const map = document.querySelector(".map"),
    board = $("board");
  if (!map || !board) return;
  const layer = document.createElement("div");
  layer.id = "weather940";
  layer.setAttribute("aria-hidden", "true");
  layer.innerHTML = '<i class="rain940"></i><i class="fog940"></i><i class="flash940"></i>';
  map.append(layer);
  const label = document.createElement("span");
  label.id = "weatherLabel940";
  $("mobileHeader96").append(label);
  const dialog = document.createElement("dialog");
  dialog.id = "worldSettings940";
  dialog.innerHTML =
    '<h3>Atmosphäre</h3><p id="worldInfo940"></p><label><input id="effects940" type="checkbox" checked> Wettereffekte</label><label><input id="music940" type="checkbox" checked> Hintergrundklänge (bei Ton an)</label><button id="sound940">Ton umschalten</button> <button id="close940">Schließen</button>';
  document.body.append(dialog);
  const button = document.createElement("button");
  button.textContent = "☁";
  button.title = "Atmosphäre";
  button.setAttribute("aria-label", "Atmosphäre");
  button.onclick = () => {
    update();
    dialog.showModal();
  };
  $("mobilePanel96").append(button);
  $("close940").onclick = () => dialog.close();
  $("sound940").onclick = () => {
    toggleSound7();
    update();
  };
  $("effects940").onchange = update;
  const ns = "http://www.w3.org/2000/svg",
    g = document.createElementNS(ns, "g");
  g.setAttribute("pointer-events", "none");
  board.insertBefore(g, $("fields"));
  const sites = [0, 14, 20, 73, 122, 193, 370].map((i) => nodeById[i]).filter(Boolean);
  for (const n of sites) {
    let c = document.createElementNS(ns, "circle");
    c.setAttribute("cx", n.x + 7);
    c.setAttribute("cy", n.y - 7);
    c.setAttribute("r", 7);
    c.setAttribute("fill", "#ffd17a");
    c.setAttribute("class", "lamp940");
    g.append(c);
  }
  function weather() {
    const r = Math.max(0, round);
    return r < 6
      ? "clear"
      : r < 12
        ? "fog"
        : r < 19
          ? "rain"
          : r < 25
            ? "clear"
            : r < 32
              ? "storm"
              : r < 39
                ? "rain"
                : r < 48
                  ? "fog"
                  : "clear";
  }
  function update() {
    const w = weather(),
      names = { clear: "Trocken", fog: "Nebel", rain: "Regen", storm: "Gewitter" },
      icons = { clear: "☀", fog: "≋", rain: "☂", storm: "ϟ" };
    layer.dataset.weather = w;
    layer.hidden = !$("effects940").checked;
    layer.classList.toggle("paused940", document.hidden || phase === "over");
    label.textContent = icons[w] + " " + names[w];
    $("worldInfo940").textContent = names[w] + " · " + (sound7 ? "Ton an" : "Ton aus");
    g.style.display = $("effects940").checked && worldRound1055() >= 8 && round < 40 ? "" : "none";
    g.style.opacity = worldRound1055() >= 24 ? ".45" : ".75";
  }
  const old = atmosphere7;
  atmosphere7 = function () {
    old();
    update();
  };
  document.addEventListener("visibilitychange", update);
  function sound() {
    return;
    if (
      !sound7 ||
      !audio7 ||
      audio7.state !== "running" ||
      document.hidden ||
      !document.body.classList.contains("playing") ||
      phase === "over" ||
      !$("music940").checked
    )
      return;
    try {
      const w = weather(),
        fight = phase === "fight",
        t = audio7.currentTime,
        d = fight ? 1.8 : 3.5;
      for (const [i, f] of (fight ? [55, 82, 110] : w === "storm" ? [42, 57] : [65.4, 98]).entries()) {
        const o = audio7.createOscillator(),
          a = audio7.createGain();
        o.type = "sine";
        o.frequency.value = f;
        a.gain.setValueAtTime(0.0001, t);
        a.gain.linearRampToValueAtTime(0.018 / (i + 1), t + 0.45);
        a.gain.exponentialRampToValueAtTime(0.0001, t + d);
        o.connect(a);
        a.connect(audio7.destination);
        o.start(t);
        o.stop(t + d);
      }
      if (w === "rain" || w === "storm") {
        const b = audio7.createBuffer(1, Math.floor(audio7.sampleRate * 2), audio7.sampleRate),
          v = b.getChannelData(0);
        for (let i = 0; i < v.length; i++) v[i] = (Math.random() * 2 - 1) * 0.08;
        const src = audio7.createBufferSource(),
          f = audio7.createBiquadFilter(),
          a = audio7.createGain();
        src.buffer = b;
        f.type = "lowpass";
        f.frequency.value = w === "storm" ? 250 : 1800;
        a.gain.setValueAtTime(0, t);
        a.gain.linearRampToValueAtTime(0.18, t + 0.3);
        a.gain.linearRampToValueAtTime(0, t + 2);
        src.connect(f);
        f.connect(a);
        a.connect(audio7.destination);
        src.start(t);
      }
    } catch (e) {}
  }
  setInterval(sound, 6500);
})();
