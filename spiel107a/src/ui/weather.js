(() => {
  const map = document.querySelector(".map");
  if (!map) return;
  const layer = document.createElement("div");
  layer.id = "atmo1050";
  layer.setAttribute("aria-hidden", "true");
  layer.innerHTML =
    '<div class="tint"></div><div class="lights"></div><div class="fog"></div><div class="rain"></div><div class="edge"></div>';
  map.append(layer);
  let cfg = { quality: "standard", weather: "auto", music: 25, ambient: 35, fx: 65 };
  try {
    Object.assign(
      cfg,
      JSON.parse(rtgStorage().getItem("rettigheim3d-v107a-rettigheim-atmo1050") || "{}"),
    );
  } catch (e) {}
  let preview = null,
    health = null,
    infection = null,
    ctx = null,
    noise = null,
    fps = 0,
    raf = 0,
    frames = 0,
    last = 0,
    slow = 0;
  const save = () => {
    try {
      rtgStorage().setItem("rettigheim3d-v107a-rettigheim-atmo1050", JSON.stringify(cfg));
    } catch (e) {}
  };
  function hour() {
    return preview ?? ((360 + clockRound1016() * 30) % 1440) / 60;
  }
  function sync() {
    let h = hour(),
      p = players[current],
      hp = health ?? p?.hp ?? 100,
      inf = infection ?? p?.inf ?? 0;
    document.body.dataset.atmo = cfg.quality;
    let tint =
      h < 8
        ? "#aab9ba20"
        : h < 16
          ? "#d7c08a08"
          : h < 18
            ? "#a98a5220"
            : h < 22
              ? "#a75b2929"
              : "#142b5533";
    layer.style.setProperty("--atmo-tint", tint);
    let w =
      cfg.weather === "auto" ? (h < 8 ? "fog" : h >= 20 && h < 22 ? "rain" : "clear") : cfg.weather;
    layer.dataset.weather = w;
    layer.style.setProperty("--fog", w === "fog" ? ".8" : h >= 22 ? ".24" : ".08");
    layer.style.setProperty("--lamps", h >= 20 ? "1" : "0");
    layer.style.setProperty("--hurt", Math.max(0, (50 - hp) / 50) * 0.65);
    layer.style.setProperty("--infect", Math.max(0, (inf - 25) / 75) * 0.16);
    if (preview !== null) {
      map.style.setProperty("--dark921", h >= 22 ? 0.55 : h >= 18 ? 0.2 : 0);
      map.style.setProperty("--edge921", h >= 22 ? 0.65 : 0.12);
    }
  }
  const old = atmosphere7;
  atmosphere7 = function (...a) {
    const r = old.apply(this, a);
    sync();
    return r;
  };
  function audio() {
    if (!sound7) return null;
    try {
      ctx = audio7 || ctx || new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === "suspended") ctx.resume().catch(() => {});
      return ctx;
    } catch (e) {
      return null;
    }
  }
  function tone(f, d, v, type = "sine", delay = 0) {
    const c = audio();
    if (!c || !v) return;
    const t = c.currentTime + delay,
      o = c.createOscillator(),
      g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    o.frequency.exponentialRampToValueAtTime(f * 0.76, t + d);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(v, t + Math.min(0.08, d / 3));
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g);
    g.connect(c.destination);
    o.start(t);
    o.stop(t + d);
  }
  function fx(k) {
    let v = (cfg.fx / 100) * 0.07;
    if (k === "hit") {
      tone(95, 0.23, v, "triangle");
      tone(45, 0.2, v);
    } else if (k === "sms") {
      tone(650, 0.13, v);
      tone(850, 0.16, v, "sine", 0.14);
    } else if (k === "dice") {
      for (let i = 0; i < 4; i++) tone(180 + i * 43, 0.08, v, "triangle", i * 0.09);
    } else if (k === "step") tone(95, 0.1, v * 0.5, "triangle");
    else tone(240, 0.12, v * 0.4, "triangle");
  }
  function ambience() {
    if (
      document.hidden ||
      !document.body.classList.contains("playing") ||
      phase === "over" ||
      window.autoEnding1030Active
    )
      return;
    let h = hour(),
      v = (cfg.ambient / 100) * 0.035,
      m = (cfg.music / 100) * 0.025;
    if (h < 10) {
      tone(1900, 0.17, v);
      tone(2400, 0.14, v, "sine", 0.22);
    } else if (h >= 15) {
      tone(h >= 22 ? 58 : 115, 1.8, v, "triangle");
      if (h >= 18) {
        tone(55, 3, m);
        tone(82.4, 3, m * 0.6);
      }
    }
    if (h >= 23 || players[current]?.hp < 25) {
      tone(48, 0.17, v);
      tone(48, 0.13, v, "sine", 0.27);
    }
  } /* replaced by 1057 audio */
  const combatOld = drawCombat;
  drawCombat = function (...a) {
    let r = combatOld.apply(this, a);
    const d = campaign.duel1048b,
      h = players[d?.helper],
      box = $("combatView");
    if (phase === "fight" && h && d.owner === current && d.z === combat && box && !box.hidden) {
      let e = document.createElement("div");
      e.className = "helper1050";
      e.textContent = "Unterstützung: " + h.name + " · " + h.hp + " HP · " + h.en + " Energie";
      box.append(e);
    }
    return r;
  };
  const d = document.createElement("dialog");
  d.id = "atmoDialog1050";
  d.innerHTML = `<h2>Atmosphäre & Grafik</h2><label>Grafikqualität <select data-k="quality"><option value="low">Sparsam</option><option value="standard">Standard</option><option value="high">Ultra</option></select></label><label>Wetter <select data-k="weather"><option value="auto">Automatisch</option><option value="clear">Klar</option><option value="fog">Nebel</option><option value="rain">Regen</option><option value="storm">Gewitter</option></select></label><label>Zusatzmusik <input data-k="music" type="range" min="0" max="100"></label><label>Zusatzumgebung <input data-k="ambient" type="range" min="0" max="100"></label><label>Zusatz-SFX <input data-k="fx" type="range" min="0" max="100"></label><div class="test1050"><b>Atmosphäre testen (nur Vorschau)</b><label>Uhrzeit <select id="atmoTime1050"><option value="">Spielzeit</option><option>6</option><option>12</option><option>18</option><option>22</option><option>23</option></select></label><label>Gesundheit <input id="atmoHP1050" type="range" min="0" max="100" value="100"></label><label>Infektion <input id="atmoInf1050" type="range" min="0" max="100" value="0"></label><button data-s="dice">Würfel</button> <button data-s="hit">Treffer</button> <button data-s="sms">SMS</button> <button data-s="step">Schritte</button> <button id="atmoReset1050">Vorschau zurücksetzen</button><p id="atmoFPS1050">FPS: –</p></div><button id="atmoClose1050">Schließen</button>`;
  document.body.append(d);
  for (const el of d.querySelectorAll("[data-k]")) {
    el.value = cfg[el.dataset.k];
    el.oninput = () => {
      cfg[el.dataset.k] = el.type === "range" ? +el.value : el.value;
      save();
      sync();
    };
  }
  $("atmoTime1050").onchange = (e) => {
    preview = e.target.value === "" ? null : +e.target.value;
    sync();
  };
  $("atmoHP1050").oninput = (e) => {
    health = +e.target.value;
    sync();
  };
  $("atmoInf1050").oninput = (e) => {
    infection = +e.target.value;
    sync();
  };
  for (const b of d.querySelectorAll("[data-s]")) b.onclick = () => fx(b.dataset.s);
  $("atmoReset1050").onclick = () => {
    preview = health = infection = null;
    $("atmoTime1050").value = "";
    $("atmoHP1050").value = 100;
    $("atmoInf1050").value = 0;
    atmosphere7();
  };
  $("atmoClose1050").textContent = "Zurück";
  $("atmoClose1050").onclick = () => d.close();
  function tick(t) {
    if (!last) last = t;
    frames++;
    if (t - last >= 1000) {
      fps = Math.round((frames * 1000) / (t - last));
      frames = 0;
      last = t;
      $("atmoFPS1050").textContent = "FPS (Browser): " + fps;
      if (!d.open && cfg.quality === "standard" && fps < 24) {
        if (++slow >= 5) {
          cfg.quality = "low";
          save();
          sync();
        }
      } else slow = 0;
    }
    if (!document.hidden && (d.open || document.body.classList.contains("playing")))
      raf = requestAnimationFrame(tick);
    else raf = 0;
  }
  function monitor() {
    if (!raf) {
      last = 0;
      frames = 0;
      raf = requestAnimationFrame(tick);
    }
  }
  function open() {
    for (const el of d.querySelectorAll("[data-k]")) el.value = cfg[el.dataset.k];
    d.querySelector(".test1050").hidden = !tc1016();
    d.showModal();
    monitor();
  }
  const settings = $("settings947kDialog");
  if (settings) {
    settings.querySelector("h3").textContent = "Optionen";
    const b = document.createElement("button");
    b.type = "button";
    b.id = "atmoOptions1050";
    b.textContent = "Atmosphäre & Grafik";
    b.onclick = () => {
      settings.close();
      open();
    };
    settings.insertBefore(b, settings.querySelector("[data-a=close]"));
    const restart = document.createElement("button");
    restart.type = "button";
    restart.id = "restartOptions1050b";
    restart.textContent = "↻ Neustart";
    restart.style.color = "#ffb3a5";
    restart.onclick = () => {
      if (
        !confirm(
          "Spiel wirklich neu starten? Der aktuelle Spielstand wird gelöscht. Deine Einstellungen bleiben erhalten.",
        )
      )
        return;
      try {
        rtgStorage().removeItem("rettigheim3d-v107a-rettigheim-game-v1029");
      } catch (e) {
        alert("Spielstand konnte nicht gelöscht werden.");
        return;
      }
      location.reload();
    };
    settings.insertBefore(restart, settings.querySelector("[data-a=close]"));
    d.addEventListener("close", () => {
      if (!settings.open) settings.showModal();
    });
    for (const el of [$("settings947k"), ...$("menu92").querySelectorAll("button")]) {
      if (el && el.textContent.trim() === "⚙ Audio") el.textContent = "⚙ Optionen";
    }
  } else {
    for (const id of ["mobilePanel96", "menu92"]) {
      const el = $(id);
      if (el) {
        const b = document.createElement("button");
        b.type = "button";
        b.textContent = "Atmosphäre & Grafik";
        b.onclick = open;
        el.append(b);
      }
    }
  }
  const ot = openTest1016;
  openTest1016 = function (...a) {
    let r = ot.apply(this, a),
      t = $("testConfig1016");
    if (t && !$("atmoTestLaunch1050")) {
      let b = document.createElement("button");
      b.id = "atmoTestLaunch1050";
      b.textContent = "Atmosphäre nach Spielstart über Optionen testen";
      b.disabled = true;
      t.append(b);
    }
    return r;
  };
  const rr = render;
  render = function (...a) {
    let r = rr.apply(this, a);
    sync();
    monitor();
    return r;
  };
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) monitor();
  });
  sync();
})();
