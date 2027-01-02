(() => {
  const files = Catalog.read("audio.files");
  let cfg = { on: true, fx: 0.65, amb: 0.35 };
  try {
    Object.assign(cfg, JSON.parse(rtgStorage().getItem("rettigheim3d-v107a-audio947j") || "{}"));
  } catch (e) {}
  const a = {};
  for (const k of Object.keys(files))
    if (k !== "voice") {
      a[k] = new Audio();
      a[k].preload = "none";
      if(files[k]) a[k].src = files[k];
    }
  const narrator = new Audio();
  Pulse107.watch(narrator);
  let last = -1,
    ambient = "",
    unlocked = false;
  const b = document.createElement("button");
  b.id = "audio947g";
  b.textContent = "♫ Sound";
  document.body.append(b);
  const d = document.createElement("dialog");
  d.innerHTML =
    '<h3>Sound und Erzähler</h3><p id="status947j">Audio bereit</p><label><input id="on947j" type="checkbox"> Ton aktiv</label><br><label>Effekte <input id="fx947j" type="range" min="0" max="1" step=".05"></label><br><label>Atmosphäre <input id="amb947j" type="range" min="0" max="1" step=".05"></label><br><button id="dice947j">Würfel testen</button> <button id="voiceTest947j">Erzähler testen</button> <button id="close947j">Schließen</button>';
  document.body.append(d);
  function play(x) {
    if (!cfg.on) return;
    try {
      const p = x.play();
      if (p) p.catch((e) => ($("status947j").textContent = "Audio: " + e.message));
    } catch (e) {}
  }
  function fx(k) {
    if (!cfg.on) return;
    let x = a[k];
    x.volume = cfg.fx;
    x.currentTime = 0;
    play(x);
  }
  function stopVoice() {
    narrator.pause();
  }
  function voice(i) {
    if (!cfg.on) return;
    narrator.src = files.voice[i];
    narrator.volume = 1;
    play(narrator);
  }
  function update() {
    let k =
      round >= 25 && round < 32
        ? "storm"
        : (round >= 12 && round < 19) || (worldRound1055() >= 32 && round < 39)
          ? "rain"
          : worldRound1055() >= 32
            ? "night"
            : worldRound1055() >= 24
              ? "evening"
              : "day";
    let active =
      cfg.on &&
      unlocked &&
      !document.hidden &&
      document.body.classList.contains("playing") &&
      phase !== "over";
    if (!active || ambient !== k) {
      if (ambient) a[ambient].pause();
      ambient = active ? k : "";
      if (ambient) {
        a[k].loop = true;
        a[k].volume = cfg.amb;
        play(a[k]);
      }
    }
    if (ambient) a[ambient].volume = cfg.amb * (narrator.paused ? 1 : 0.2);
  }
  const draw = storyDraw922;
  storyDraw922 = function () {
    draw();
    last = storyIndex922;
    if (
      $("va947").checked ||
      !rtgStorage().getItem("rettigheim3d-v107a-voice947f") ||
      JSON.parse(rtgStorage().getItem("rettigheim3d-v107a-voice947f")).auto
    )
      voice(last);
  };
  const begin = begin92;
  begin92 = function () {
    stopVoice();
    return begin();
  };
  window.rtgDiceSfx = () => fx("dice");
  const old = animateDie;
  animateDie = function (n, done) {
    if (!busy) fx("dice");
    return old(n, done);
  };
  tone7 = function (f) {
    if (f === 145) fx("step");
    else if (f === 660) fx("loot");
    else if (f === 780) fx("sms");
    else if (f < 400) fx("hit");
    else fx("miss");
  };
  toggleSound7 = function () {
    cfg.on = !cfg.on;
    sound7 = cfg.on;
    save();
    update();
  };
  function save() {
    rtgStorage().setItem("rettigheim3d-v107a-audio947j", JSON.stringify(cfg));
    if (!cfg.on) {
      stopVoice();
      Object.values(a).forEach((x) => x.pause());
    }
  }
  sound7 = cfg.on;
  b.onclick = () => {
    $("on947j").checked = cfg.on;
    $("fx947j").value = cfg.fx;
    $("amb947j").value = cfg.amb;
    d.showModal();
  };
  $("on947j").onchange = () => {
    cfg.on = $("on947j").checked;
    sound7 = cfg.on;
    save();
    update();
  };
  for (const k of ["fx", "amb"])
    $(k + "947j").oninput = () => {
      cfg[k] = +$(k + "947j").value;
      save();
      update();
    };
  $("dice947j").onclick = () => fx("dice");
  $("voiceTest947j").onclick = () => voice(0);
  $("close947j").onclick = () => d.close();
  $("vp947").onclick = () => {
    if (!$("prologue92").hidden) voice(storyIndex922);
    else $("vp947").textContent = "Nur Prolog vertont";
  };
  $("vx947").onclick = stopVoice;
  document.addEventListener(
    "click",
    () => {
      unlocked = true;
      update();
    },
    true,
  );
  setInterval(update, 500);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopVoice();
    update();
  });
})();
