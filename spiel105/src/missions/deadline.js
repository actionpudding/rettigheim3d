(() => {
  const art = [
    IMAGE1062[214],
    IMAGE1062[215],
    IMAGE1062[216],
    IMAGE1062[217],
    IMAGE1062[218],
    IMAGE1062[219],
    IMAGE1062[220],
    IMAGE1062[221],
    IMAGE1062[222],
    IMAGE1062[223],
  ];
  const names = ["Krissi", "Alex", "Jana", "Vanessa", "Adam", "Jürgen"];
  function due() {
    return (
      phase === "over" &&
      round >= maxRounds1055() &&
      !tc1016()?.freeze &&
      !campaign.midnight1037 &&
      players.some((p) => !p.escaped && !p.dead949)
    );
  }
  window.midnightDue1037 = due;
  function play(done, cast = names) {
    cast = cast.filter((n) => !npcDeparted1065a(n));
    let seq = Catalog.read("deadline.scenes", names, cast);
    let i = 0,
      ctx,
      notes = [],
      muted = false;
    function tone(f, t, dur, vol, type = "sine") {
      let o = ctx.createOscillator(),
        g = ctx.createGain();
      o.type = type;
      o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + 0.25);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g);
      g.connect(ctx.destination);
      o.start(t);
      o.stop(t + dur);
      notes.push(o);
    }
    function audio() {
      if (muted) return;
      try {
        ctx ??= new (window.AudioContext || window.webkitAudioContext)();
        ctx.resume();
        let t = ctx.currentTime;
        let [a, ms, words] = seq[i];
        if (a > 0 && a < 9) {
          let chords = [
            [130.81, 155.56, 196],
            [103.83, 130.81, 155.56],
            [116.54, 146.83, 174.61],
            [98, 123.47, 146.83],
          ];
          let c = chords[(i - 1) % 4];
          for (let k = 0; k < c.length; k++) {
            tone(c[k], t, Math.max(1, ms / 1000), 0.018, "triangle");
            tone(c[k] * 2, t + k * 0.7, 2.4, 0.035);
          }
        }
        if (a === 9) {
          tone(43, t, 3, 0.12, "triangle");
          tone(32, t + 0.2, 4, 0.09, "sine");
        }
      } catch (e) {}
    }
    const steps = seq.flatMap(([a, ms, words], scene) => {
      const title =
        a === 0
          ? "Letzter Funkspruch"
          : a === 1
            ? "Die letzte Nacht"
            : a === 2
              ? "Rettigheim"
              : a >= 3 && a < 9
                ? names[a - 3]
                : a === -1
                  ? "Epilog"
                  : "Die letzte Nacht";
      const lines =
        a === -1 ? words.match(/[^.!?]+[.!?]+(?:\s*|$)/g)?.map((x) => x.trim()) || [words] : [words];
      return lines.map((w) => ({
        scene,
        sourceIndex: scene,
        title,
        artIndex: a,
        words: w,
        ms: Math.max(3000, ms / lines.length),
      }));
    });
    const effects = {
      start(scene) {
        i = scene;
        audio();
      },
      stop() {
        for (const o of notes)
          try {
            o.stop();
          } catch (e) {}
        notes = [];
      },
      close() {
        ctx?.close()?.catch(() => {});
      },
    };
    return endingPlayer1065({
      track: "end4",
      art,
      steps,
      done,
      effects,
      midnight: true,
      finishText: "<strong>ENDE IV – DIE LETZTE NACHT</strong>",
    });
  }
  window.previewMidnight1037 = (cast) => play(undefined, cast || names);
  setInterval(() => {
    if (
      !due() ||
      window.autoEnding1030Active ||
      document.querySelector("dialog[open]") ||
      !$("scenePopup").hidden
    )
      return;
    let e = (campaign.ending941 ??= { shown: false, routes: {}, rescued: [] });
    if (
      play(() => {
        e.shown = true;
        persist();
      }, remainingNPCs1065a())
    ) {
      campaign.midnight1037 = true;
      e.shown = true;
      persist();
    }
  }, 400);
  if (["nacht", "mitternacht"].includes(new URLSearchParams(location.search).get("ende"))) {
    let b = document.createElement("button");
    b.textContent = "Ende IV testen";
    b.style.cssText = "position:fixed;z-index:99999;bottom:12px;right:12px;padding:12px";
    b.onclick = () => play();
    document.body.append(b);
  }
})();
