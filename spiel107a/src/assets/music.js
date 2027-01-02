function churchSearch1057(p) {
  if (busy || p.church1057 || p !== players[current] || p.pos !== 0 || phase !== "roll") return;
  animateDie(20, (w) => {
    if (p.church1057) return;
    p.church1057 = true;
    const items =
      w <= 5
        ? []
        : w <= 10
          ? ["Verband"]
          : w <= 15
            ? ["Lebensmittel"]
            : w <= 19
              ? ["Verbandskasten"]
              : ["Medikamente", "Verbandskasten"];
    for (const i of items) {
      if (p.inv.length < capacity(p)) p.inv.push(i);
      else (ground[0] ??= []).push(i);
    }
    log("Notfallstation · W20 " + w + ": " + (items.join(", ") || "Nichts gefunden."));
    phase = "done";
    remaining = 0;
    render();
    persist();
    sceneCard(
      "Kirche – Notfallstation",
      items.length
        ? "Gefunden: " + items.join(" und ") + ". Bei vollem Inventar liegen Vorräte am Boden."
        : "Keine Vorräte gefunden.",
      buildings[0].name,
      [["Weiter", () => {}]],
    );
  });
}
(() => {
  const art = { 25: IMAGE1062[227], 43: IMAGE1062[228], 49: IMAGE1062[229] };
  const old = sceneCard;
  sceneCard = function (t, d, k, a) {
    const r = old(t, d, k, a),
      p = players[current],
      id = Number(p?.pos);
    const card = $("sceneCard");
    card.classList.remove("buildingArt1057b");
    if (
      art[id] &&
      k !== "event" &&
      k !== "npc" &&
      (k === buildings[id]?.name || /volksbank|ursul|sportplatz/i.test(t))
    ) {
      const im = new Image();
      im.src = art[id];
      im.alt = buildings[id]?.name || t;
      im.style.cssText = "width:100%;height:100%;object-fit:contain";
      $("sceneArt").replaceChildren(im);
      card.classList.add("buildingArt1057b");
    }
    return r;
  };
  let cfg = { music: 45, mute:false, legacy:false, fx: 65, voice: 100 };
  try {
    Object.assign(cfg, JSON.parse(rtgStorage().getItem("rettigheim3d-v107a-audio1057") || "{}"));
  } catch (e) {}
  const save = () => {
    try {
      rtgStorage().setItem("rettigheim3d-v107a-audio1057", JSON.stringify(cfg));
    } catch (e) {}
  };
  let currentTrack = "",
    active = null,
    oldTrack = null,
    unlocked = false;
  const sources = Catalog.read("music.sources");
  const tracks = {};
  function get(n) {
    if (!tracks[n]) {
      const a = new Audio(sources[n]);
      a.loop = true;
      a.preload = "none";
      a.volume = 0;
      tracks[n] = a;
    }
    return tracks[n];
  }
  function mode() {
    if ($("auto1030")?.open)
      return $("auto1030").dataset.muted1065 === "1" ? "" : $("auto1030").dataset.music1057 || "end1";
    if (document.querySelector('dialog[id*="1032"][open]')) return "end2";
    if (document.querySelector('dialog[id*="1034"][open]')) return "end3";
    if ($("mid1037")?.open) return $("mid1037").dataset.muted1065 === "1" ? "" : "end4";
    if (!document.body.classList.contains("playing") || phase === "over" || document.hidden) return "";
    if (!cfg.legacy) return "";
    if (phase === "fight") return "fight";
    const p = players[current];
    if (p?.inside && p.pos === 0) return "church";
    if (p?.inside && p.pos === 25) return "sport";
    let h = (360 + clockRound1016() * 30) / 60;
    return h < 12 ? "morning" : h < 18 ? "day" : h < 22 ? "dusk" : h < 23 ? "night" : "alarm";
  }
  function tick() {
    if (!unlocked) return;
    const enabled=sound7 && !cfg.mute && cfg.music>0 && $("music940")?.checked!==false && !document.hidden;
    let n=enabled?mode():"";
    const playing=document.body.classList.contains('playing')&&!$("game").hidden&&phase!=="over";
    const muted=document.querySelector('.ending1065[open][data-muted1065="1"]');
    Pulse107.tick(enabled&&playing&&!cfg.legacy&&!muted?cfg.music/100:0);
    if (n !== currentTrack) {
      if (oldTrack && oldTrack !== active) oldTrack.pause();
      oldTrack = active;
      active = n ? get(n) : null;
      currentTrack = n;
      if (active) {
        active.volume = 0;
        active.play().catch(() => {
          currentTrack = "";
        });
      }
    }
    const target = (cfg.music / 100) * (speechSynthesis.speaking ? 0.22 : 0.72);
    if (active) {
      active.volume = Math.max(0, Math.min(1, active.volume + (target - active.volume) * 0.18));
    }
    if (oldTrack && oldTrack !== active) {
      oldTrack.volume = Math.max(0, oldTrack.volume - 0.055);
      if (oldTrack.volume < 0.01) {
        oldTrack.pause();
        oldTrack = null;
      }
    }
  }
  document.addEventListener(
    "click",
    (event) => {
      if (!event.isTrusted) return;
      unlocked = true;
      Pulse107.unlock();
      tick();
    },
    true,
  );
  // Run once more inside the click that entered play, after the menu handler.
  document.addEventListener('click',tick);
  setInterval(tick, 160);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {Pulse107.tick(0);for (const a of Object.values(tracks)) a.pause();}
    else {
      currentTrack = "";
      tick();
    }
  });
  const speak = speechSynthesis.speak.bind(speechSynthesis);
  try {
    speechSynthesis.speak = function (u) {
      u.volume = cfg.voice / 100;
      return speak(u);
    };
  } catch (e) {}
  const oldTone = tone7;
  tone7 = function (f, d) {
    if (cfg.fx > 0) return oldTone(f, d);
  };
  function ambient() {
    if (
      !sound7 ||
      !unlocked ||
      document.hidden ||
      !document.body.classList.contains("playing") ||
      phase === "over" ||
      window.autoEnding1030Active ||
      !audio7 ||
      audio7.state !== "running"
    )
      return;
    const p = players[current],
      h = (360 + clockRound1016() * 30) / 60;
    let c = audio7,
      t = c.currentTime;
    function note(f, end, d, v, type = "sine", delay = 0) {
      if (!cfg.fx) return;
      let o = c.createOscillator(),
        g = c.createGain(),
        a = t + delay;
      o.type = type;
      o.frequency.setValueAtTime(f, a);
      o.frequency.exponentialRampToValueAtTime(end, a + d);
      g.gain.setValueAtTime(0.0001, a);
      g.gain.linearRampToValueAtTime((v * cfg.fx) / 100, a + 0.04);
      g.gain.exponentialRampToValueAtTime(0.0001, a + d);
      o.connect(g);
      g.connect(c.destination);
      o.start(a);
      o.stop(a + d);
    }
    if (p?.hp < 30 || h >= 23) {
      note(55, 35, 0.18, 0.12);
      note(55, 35, 0.15, 0.08, "sine", 0.25);
    } else if (h >= 18 && Math.random() < 0.35) {
      note(110, 45, 1.4, 0.035, "triangle");
    } else if (Math.random() < 0.25) {
      note(420, 620, 1.2, 0.018);
      note(620, 420, 1.2, 0.018, "sine", 1.2);
    } else {
      let b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate),
        v = b.getChannelData(0);
      for (let i = 0; i < v.length; i++)
        v[i] = (Math.random() * 2 - 1) * Math.sin((Math.PI * i) / v.length);
      let src = c.createBufferSource(),
        f = c.createBiquadFilter(),
        g = c.createGain();
      src.buffer = b;
      f.type = "lowpass";
      f.frequency.value = 350;
      g.gain.value = (0.04 * cfg.fx) / 100;
      src.connect(f);
      f.connect(g);
      g.connect(c.destination);
      src.start();
    }
  }
  setInterval(ambient, 6500);
  const d = document.createElement("dialog");
  d.id = "audio1057";
  d.innerHTML =
    "<h2>Musik & Lautstärke</h2>" +
    '<p id="pulseStatus">Restrained Pulse · Endlosschleife</p>' +
    '<label><input id="pulseMute" type="checkbox"> Musik aus</label>' +
    '<label><input id="pulseLegacy" type="checkbox"> Bisherige Situationsmusik</label>' +
    [
      ["music", "Musik"],
      ["fx", "Soundeffekte"],
      ["voice", "Sprecher"],
    ]
      .map(
        ([k, n]) =>
          `<label>${n}<input type="range" min="0" max="100" data-key="${k}"><output></output></label>`,
      )
      .join("") +
    "<button>Zurück</button>";
  document.body.append(d);
  for(const [id,key] of [["pulseMute","mute"],["pulseLegacy","legacy"]]){
    const el=$(id);
    el.checked=!!cfg[key];
    el.onchange=()=>{cfg[key]=el.checked;save();tick()};
  }
  for (const el of d.querySelectorAll("input[data-key]")) {
    el.value = cfg[el.dataset.key];
    el.nextElementSibling.value = el.value + " %";
    el.oninput = () => {
      cfg[el.dataset.key] = +el.value;
      el.nextElementSibling.value = el.value + " %";
      save();
      tick();
    };
  }
  const settings = $("settings947kDialog");
  if (settings) {
    let b = document.createElement("button");
    b.textContent = "Musik & Lautstärke";
    b.onclick = () => {
      settings.close();
      d.showModal();
    };
    settings.append(b);
    d.querySelector("button").onclick = () => d.close();
    d.onclose = () => settings.showModal();
  }
})();
