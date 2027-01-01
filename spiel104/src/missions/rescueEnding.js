(() => {
  const art = [
    IMAGE1062[208],
    IMAGE1062[209],
    IMAGE1062[210],
    IMAGE1062[211],
    IMAGE1062[212],
    IMAGE1062[213],
  ];
  const scenes = Catalog.read("rescueEnding.scenes");
  function play(done, cast = ["Adam", "Vanessa"]) {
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
        if (i < 5) {
          for (let k = 0; k < 65; k++) tone(48, 38, 0.16, 0.025, "triangle", k * 0.19);
        }
        if (i === 3) {
          for (let k = 0; k < 18; k++) tone(70, 35, 0.18, 0.09, "sine", k * 0.5);
        }
        if (i === 4) {
          tone(190, 75, 3, 0.07, "sawtooth");
          tone(45, 20, 1, 0.12, "triangle", 4);
        }
        if (i === 5) tone(45, 25, 3, 0.03, "sawtooth");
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
      track: "end3",
      art: routeArt1065a(art, cast, ["Adam", "Vanessa"], [210, 210, 210, 210, 210, 213]),
      steps: dialogueSteps1065(routeScenes1065a(scenes, cast, ["Adam", "Vanessa"]), cast),
      animations: [0, 1, 2, 4, 5, 0],
      finishText:
        '<strong>ENDE III – DER LETZTE FLUG</strong><br>Sie wollten euch retten.<br><b style="color:#ed7770">Dabei hätten sie vor euch gerettet werden müssen.</b>',
      done,
      effects,
      pitchName: "Vanessa",
    });
  }

  window.previewHeli1034 = play;
  if (["heli", "flug"].includes(new URLSearchParams(location.search).get("ende"))) {
    let b = document.createElement("button");
    b.textContent = "Ende III testen";
    b.style.cssText = "position:fixed;z-index:99999;bottom:12px;right:12px;padding:12px";
    b.onclick = () => play();
    document.body.append(b);
  }
})();
