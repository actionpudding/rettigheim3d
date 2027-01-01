(() => {
  const art = [
    IMAGE1062[202],
    IMAGE1062[203],
    IMAGE1062[204],
    IMAGE1062[205],
    IMAGE1062[206],
    IMAGE1062[207],
  ];
  const scenes = Catalog.read("forestEnding.scenes");
  function play(done, cast = ["Jürgen", "Krissi"]) {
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
        if (i === 0 || i === 1) {
          [180, 220, 270].forEach((f, k) => tone(f, f, 2, 0.018, "sine", k * 0.8));
        }
        if (i === 2) {
          for (let k = 0; k < 14; k++) tone(65, 35, 0.18, 0.1, "sine", k * 0.55);
        }
        if (i === 3) {
          tone(65, 30, 1.8, 0.07, "sawtooth");
          tone(120, 45, 0.4, 0.09, "triangle", 1);
        }
        if (i === 4) tone(55, 28, 2, 0.04, "triangle");
        if (i === 5) tone(42, 27, 3, 0.025, "sawtooth");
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
      track: "end2",
      art: routeArt1065a(art, cast, ["Jürgen", "Krissi"], [207, 207, 207, 207, 207, 207]),
      steps: dialogueSteps1065(routeScenes1065a(scenes, cast, ["Jürgen", "Krissi"]), cast),
      animations: [0, 1, 4, 4, 3, 0],
      finishText:
        '<strong>ENDE II – DER LETZTE WEG</strong><br>Ihr habt Rettigheim verlassen.<br><b style="color:#ed7770">Doch vor euch selbst konntet ihr nicht davonlaufen.</b>',
      done,
      effects,
      pitchName: "Krissi",
    });
  }

  window.previewWald1032 = (done, cast) => play(done, cast);
  const old = storyEnding922;
  storyEnding922 = function (p, route) {
    if (route !== "Wald") return old(p, route);
    let e = (campaign.ending941 ??= { shown: false, routes: {}, rescued: [] });
    e.routes[players.indexOf(p)] = "Wald";
    e.rescued ??= [];
    e.routes ??= {};
    let cast = escapeCast1065a();
    e.forestLost1032 = [...new Set([...(e.forestLost1032 || []), ...cast])];
    markNPCDeparted1065a(cast, "Wald");
    persist();
    if (
      !play(() => {
        window.continueEscape1038();
      }, cast)
    )
      throw Error("Endsequenz konnte nicht geöffnet werden.");
  };
  if (new URLSearchParams(location.search).get("ende") === "wald") {
    let b = document.createElement("button");
    b.textContent = "Ende II testen";
    b.style.cssText = "position:fixed;z-index:99999;bottom:12px;right:12px;padding:12px";
    b.onclick = () => play();
    document.body.append(b);
  }
})();
