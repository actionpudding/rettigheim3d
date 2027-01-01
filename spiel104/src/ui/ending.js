/* V1.065: one independent, cancellable timeline for all ending sequences. */
function endingPlayer1065({
  track,
  art,
  steps,
  animations = [],
  finishText,
  done,
  effects,
  midnight = false,
  pitchName,
}) {
  if (window.autoEnding1030Active) return false;
  const d = document.createElement("dialog");
  d.id = midnight ? "mid1037" : "auto1030";
  d.dataset.music1057 = track;
  d.classList.add("ending1065");
  d.innerHTML =
    '<img class="autoArt" alt=""><div class="autoShade"></div><header class="endingHead1065"><span class="endingPosition1065" aria-live="polite"></span><span class="endingMode1065"></span></header><div class="autoSub endingText1065" aria-live="polite"></div><div class="endingButtons1065"><button data-prev>‹ Zurück</button><button data-next>Weiter ›</button><button data-image>Nächstes Bild</button><button data-pause>Pause</button><button data-sound>Ton aus</button><button data-voice>Stimme wiederholen</button><button data-skip>Überspringen</button></div>';
  const img = d.querySelector("img"),
    sub = d.querySelector(".endingText1065"),
    pos = d.querySelector(".endingPosition1065"),
    mode = d.querySelector(".endingMode1065"),
    button = (n) => d.querySelector("[data-" + n + "]");
  const timeline = [
    ...steps,
    {
      scene: steps.at(-1).scene,
      title: "Abschluss",
      artIndex: steps.at(-1).artIndex,
      final: true,
      ms: 6500,
    },
  ];
  let index = 0,
    auto = true,
    muted = false,
    closed = false,
    timer = null,
    generation = 0,
    utterance = null,
    lastScene = -2,
    pausedEffects = false;
  const synth = window.speechSynthesis;
  const controlsBox = d.querySelector(".endingButtons1065");
  let resizeObserver;
  function measureControls() {
    const height = controlsBox?.getBoundingClientRect?.().height;
    if (height) d.style.setProperty("--ending-controls-height", Math.ceil(height) + "px");
  }
  function cancelPending() {
    generation++;
    clearTimeout(timer);
    timer = null;
    if (utterance) {
      utterance.onstart = utterance.onend = utterance.onerror = null;
      utterance = null;
    }
    try {
      synth?.cancel();
    } catch (e) {}
  }
  function stopEffects() {
    try {
      effects?.stop();
    } catch (e) {}
    pausedEffects = true;
  }
  function close() {
    if (closed) return;
    closed = true;
    cancelPending();
    stopEffects();
    try {
      effects?.close();
    } catch (e) {}
    resizeObserver?.disconnect();
    if (d.open) d.close();
    d.remove();
    window.autoEnding1030Active = false;
    if (typeof done === "function") done();
  }
  function controls() {
    const item = timeline[index];
    pos.textContent =
      (item.final
        ? "Abschluss"
        : "Bild " +
          (item.scene + 1) +
          " / " +
          new Set(steps.map((x) => x.scene)).size +
          " · " +
          item.title) +
      " · Abschnitt " +
      (index + 1) +
      " / " +
      timeline.length;
    mode.textContent = auto ? "Automatik" : "Manuell";
    button("prev").disabled = index === 0;
    button("next").textContent = item.final ? "Abschließen" : "Weiter ›";
    button("image").disabled =
      item.final || !timeline.slice(index + 1).some((x) => !x.final && x.scene !== item.scene);
    button("pause").textContent = auto ? "Pause" : "Automatik fortsetzen";
    button("sound").textContent = muted ? "Ton an" : "Ton aus";
    button("voice").disabled = !item.words;
    d.dataset.muted1065 = muted ? "1" : "0";
    d.dataset.manual1065 = auto ? "0" : "1";
    img.style.animationPlayState = auto ? "running" : "paused";
    measureControls();
  }
  function scheduleCurrent() {
    const token = generation,
      item = timeline[index],
      start = performance.now(),
      rate = Math.max(0.5, Number(voiceRate1056()) || 1);
    const words = item.words || "",
      estimate = words ? Math.max(words.length * 75, words.trim().split(/\s+/).length * 440) / rate : 0;
    const min = Math.max(item.ms || 0, words ? Math.max(3000, estimate) : 0);
    // A hard deadline is installed before calling speechSynthesis. Missing events can never stall playback.
    const arm = (ms) => {
      if (closed || !auto || generation !== token) return;
      clearTimeout(timer);
      timer = setTimeout(
        () => {
          if (!closed && auto && generation === token) advance(false);
        },
        Math.max(0, ms),
      );
    };
    arm(min + (words && !muted ? 2000 : 0));
    if (!words || muted || !synth) return;
    try {
      synth.resume();
      const u = (utterance = new SpeechSynthesisUtterance(words));
      u.lang = "de-DE";
      u.rate = rate;
      u.pitch = item.who === pitchName ? 1.2 : 0.85;
      const voices = synth.getVoices().filter((v) => v.lang.startsWith("de"));
      if (voices.length) u.voice = voices[item.who === pitchName ? Math.min(1, voices.length - 1) : 0];
      const valid = () => !closed && token === generation && utterance === u;
      u.onstart = () => {
        if (valid()) arm(Math.max(min - (performance.now() - start), estimate * 1.75 + 7000));
      };
      u.onend = () => {
        if (valid()) arm(Math.max(1250, min - (performance.now() - start)));
      };
      u.onerror = () => {
        if (valid()) arm(Math.max(1250, min - (performance.now() - start)));
      };
      synth.speak(u);
    } catch (e) {
      arm(Math.max(1250, min - (performance.now() - start)));
    }
  }
  function show({ restartEffects = false } = {}) {
    if (closed) return;
    cancelPending();
    const item = timeline[index],
      changed = lastScene !== item.scene;
    if (changed || restartEffects || item.final) {
      stopEffects();
      lastScene = item.scene;
    }
    if (changed || index === 0) {
      img.style.opacity = item.artIndex < 0 ? "0" : "1";
      if (item.artIndex >= 0) img.src = art[item.artIndex];
      img.className = "autoArt";
      void img.offsetWidth;
      img.className = midnight
        ? "autoArt " + (item.artIndex === 9 ? "impact" : "zoom")
        : "autoArt autoAnim" + (animations[item.scene] ?? item.scene);
    }
    if (item.final) {
      sub.innerHTML = finishText;
      sub.hidden = false;
    } else {
      sub.textContent = item.words ? (item.who ? item.who + ": " : "") + item.words : "";
      sub.hidden = !item.words;
    }
    controls();
    if (!item.final && !muted && (changed || restartEffects || pausedEffects)) {
      try {
        effects?.start(item.sourceIndex ?? item.scene);
      } catch (e) {}
      pausedEffects = false;
    }
    scheduleCurrent();
  }
  function advance(manual) {
    if (closed) return;
    if (index === timeline.length - 1) {
      close();
      return;
    }
    if (manual) {
      auto = false;
      stopEffects();
    }
    index++;
    show();
  }
  button("next").onclick = () => advance(true);
  button("prev").onclick = () => {
    if (!index) return;
    auto = false;
    stopEffects();
    index--;
    show();
  };
  button("image").onclick = () => {
    const next = timeline.findIndex(
      (x, n) => n > index && !x.final && x.scene !== timeline[index].scene,
    );
    if (next < 0) return;
    auto = false;
    stopEffects();
    index = next;
    show();
  };
  button("pause").onclick = () => {
    auto = !auto;
    if (auto) show({ restartEffects: true });
    else {
      cancelPending();
      stopEffects();
      controls();
    }
  };
  button("sound").onclick = () => {
    muted = !muted;
    stopEffects();
    show({ restartEffects: !muted });
  };
  button("voice").onclick = () => {
    muted = false;
    show();
  };
  button("skip").onclick = close;
  d.addEventListener("cancel", (e) => e.preventDefault());
  document.body.append(d);
  try {
    d.showModal();
    window.autoEnding1030Active = true;
    if (controlsBox && typeof ResizeObserver === "function") {
      resizeObserver = new ResizeObserver(measureControls);
      resizeObserver.observe(controlsBox);
    }
    show({ restartEffects: true });
    return true;
  } catch (error) {
    closed = true;
    resizeObserver?.disconnect();
    cancelPending();
    stopEffects();
    try {
      effects?.close();
    } catch (e) {}
    d.remove();
    window.autoEnding1030Active = false;
    throw error;
  }
}
function routeArt1065a(art, cast, pair, neutral) {
  return pair.every((n) => cast.includes(n)) ? art : neutral.map((i) => IMAGE1062[i]);
}
function routeScenes1065a(scenes, cast, pair) {
  const absent = pair.filter((n) => !cast.includes(n));
  if (!absent.length) return scenes;
  return scenes.map(([title, dialogue, seconds]) => [
    title,
    dialogue.flatMap(([who, words]) => {
      if (who && who !== "Funk" && !cast.includes(who)) return [];
      if (!absent.some((n) => words.includes(n))) return [[who, words]];
      if (who) return [];
      if (title === "Der Unfall")
        return [["", "Du verlierst die Kontrolle über deinen Körper. Das Auto gerät ins Schleudern."]];
      if (title === "Die Verwandlung") return [["", "Du verlierst die Kontrolle über deinen Körper."]];
      if (title === "Der letzte Versuch") return [["", "Zwischen den Bäumen bricht Chaos aus."]];
      if (title === "Mayday")
        return [["", "An Bord bricht Chaos aus. Der Hubschrauber gerät außer Kontrolle."]];
      return [];
    }),
    seconds,
  ]);
}
function dialogueSteps1065(scenes, cast) {
  return scenes.flatMap(([title, dialogue, seconds], scene) => {
    const lines = dialogue.filter(([who]) => !who || who === "Funk" || cast.includes(who));
    if (!lines.length) return [{ scene, title, artIndex: scene, ms: Math.max(2500, seconds * 1000) }];
    return lines.map(([who, words]) => ({
      scene,
      title,
      artIndex: scene,
      who,
      words,
      ms: Math.max(3000, (seconds * 1000) / lines.length),
    }));
  });
}

(() => {
  const art = [
    IMAGE1062[195],
    IMAGE1062[196],
    IMAGE1062[197],
    IMAGE1062[198],
    IMAGE1062[199],
    IMAGE1062[200],
    IMAGE1062[201],
  ];
  const scenes = Catalog.read("ending.scenes");
  function play(done, cast = ["Alex", "Jana"]) {
    if (typeof done !== "function") cast = cast.filter((n) => !npcDeparted1065a(n));
    let i = 0,
      ctx,
      voices = [],
      muted = false;
    function tone(f, end, dur, vol = 0.035, type = "sine", delay = 0) {
      if (muted || !ctx) return;
      let o = ctx.createOscillator(),
        g = ctx.createGain(),
        t = ctx.currentTime + delay;
      o.type = type;
      o.frequency.setValueAtTime(f, t);
      o.frequency.exponentialRampToValueAtTime(end, t + dur);
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      o.connect(g);
      g.connect(ctx.destination);
      o.start(t);
      o.stop(t + dur);
      voices.push(o);
    }
    function sound() {
      if (muted) return;
      try {
        ctx ??= new (window.AudioContext || window.webkitAudioContext)();
        ctx.resume();
        if (i === 0) tone(45, 95, 2, 0.07, "sawtooth");
        if (i === 2) tone(90, 35, 3, 0.04, "triangle");
        if (i === 3) {
          [220, 277, 330, 440].forEach((f, k) => tone(f, f, 2, 0.025, "sine", k * 0.6));
        }
        if (i === 4) {
          for (let k = 0; k < 12; k++) tone(65, 35, 0.18, 0.12, "sine", k * 0.65);
        }
        if (i === 5) {
          tone(850, 1600, 1.3, 0.06, "sawtooth");
          tone(90, 20, 1.8, 0.15, "triangle", 1.4);
        }
        if (i === 6) tone(45, 28, 3, 0.04, "sawtooth");
      } catch (e) {}
    }
    const effects = {
      start(scene) {
        i = scene;
        sound();
      },
      stop() {
        for (const o of voices)
          try {
            o.stop();
          } catch (e) {}
        voices = [];
      },
      close() {
        ctx?.close()?.catch(() => {});
      },
    };
    return endingPlayer1065({
      track: "end1",
      art: routeArt1065a(art, cast, ["Alex", "Jana"], [197, 197, 197, 197, 197, 197, 197]),
      steps: dialogueSteps1065(routeScenes1065a(scenes, cast, ["Alex", "Jana"]), cast),
      animations: [0, 1, 2, 3, 4, 5, 6],
      finishText:
        '<strong>ENDE I – DIE LETZTE AUSFAHRT</strong><br>Du bist Rettigheim entkommen.<br><b style="color:#ed7770">Aber die Krankheit ist mit dir gekommen.</b>',
      done,
      effects,
      pitchName: "Jana",
    });
  }
  window.previewAuto1030 = (done, cast) => play(done, cast);
  const old = storyEnding922;
  storyEnding922 = function (p, route) {
    if (route !== "Auto") return old(p, route);
    let e = (campaign.ending941 ??= { shown: false, routes: {}, rescued: [] });
    e.routes[players.indexOf(p)] = "Auto";
    e.rescued ??= [];
    e.routes ??= {};
    let cast = escapeCast1065a();
    e.autoLost1030 = [...new Set([...(e.autoLost1030 || []), ...cast])];
    markNPCDeparted1065a(cast, "Auto");
    persist();
    if (
      !play(() => {
        window.continueEscape1038();
      }, cast)
    )
      throw Error("Endsequenz konnte nicht geöffnet werden.");
  };
  if (new URLSearchParams(location.search).get("ende") === "auto") {
    let b = document.createElement("button");
    b.textContent = "Ende I testen";
    b.style.cssText = "position:fixed;z-index:99999;bottom:12px;right:12px;padding:12px";
    b.onclick = () => play();
    document.body.append(b);
  }
})();
