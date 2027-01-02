(() => {
  const chains = Catalog.read("side.chains");
  const state = () => (campaign.chains947e ??= Object.create(null));
  function card(c, t, actions) {
    sceneCard(c.name, t, "event", actions);
    $("sceneText").textContent = t;
  }
  function save() {
    persist();
  }
  function finish(c, ok, skip = false) {
    let p = players[current],
      s = state()[c.start];
    if (!s || s.stage !== "ready") return;
    s.stage = "finished";
    s.outcome = skip ? "Abgebrochen" : ok ? "Erfüllt" : "Beendet";
    let t = skip
      ? "Du entscheidest dich, die Nebenhandlung nicht weiterzuverfolgen."
      : ok
        ? c.win
        : c.fail;
    let got = false;
    if (ok && !skip) {
      if (p.inv.length < capacity(p)) {
        p.inv.push(c.loot);
        got = true;
      } else {
        (ground[p.pos] ??= []).push(c.loot);
        t += " · Gegenstand liegt am Boden.";
      }
    }
    log(c.name + ": " + s.outcome);
    save();
    render();
    card(c, t, [
      [
        "Weiter",
        () => {
          if (got) showLoot(p, c.loot);
        },
      ],
    ]);
  }
  function resolve(c) {
    let p = players[current];
    if (!p || p.pos !== c.target || !["roll", "done"].includes(phase)) return;
    card(c, c.scene, [
      [
        c.action,
        () => {
          let value = bonus49(p, c.attr);
          card(c, attrs[c.attr] + " + W20 · Ziel 12 · benötigter Wurf " + Math.max(1, 12 - value), [
            ["W20 würfeln", () => animateDie(20, (w) => finish(c, probe49(p, c.attr, w, 12)))],
            ["Zurück", () => resolve(c)],
          ]);
        },
      ],
      ["Später wiederkommen", () => {}],
      ["Nebenhandlung abbrechen", () => finish(c, false, true)],
    ]);
  }
  const arrival = showArrival;
  showArrival = function () {
    let p = players[current];
    if (!p) return arrival();
    let c = chains.find((x) => x.start === p.pos && !state()[x.start]);
    if (c && phase === "event" && !custom63[p.pos]) {
      card(c, c.intro, [
        [
          c.ask,
          () => {
            state()[c.start] = { stage: "waiting", due: round + 2 };
            log("Nebenhandlung begonnen: " + c.name);
            save();
            arrival();
          },
        ],
        [
          "Nicht darauf eingehen",
          () => {
            state()[c.start] = { stage: "finished", outcome: "Abgelehnt" };
            save();
            arrival();
          },
        ],
      ]);
      return;
    }
    return arrival();
  };
  function tick() {
    if (!players.length) return;
    for (let c of chains) {
      let s = state()[c.start];
      if (s?.stage === "waiting" && round >= s.due) {
        s.stage = "ready";
        log("Neue Handynachricht: " + c.name);
        save();
      }
    }
  }
  afterTurn1065a(() => tick());
  function journal(i = 0) {
    let active = chains.filter((c) => state()[c.start]);
    if (!active.length) {
      card({ name: "Nebenhandlungen" }, "Noch keine Nebenhandlung entdeckt.", [["Schließen", () => {}]]);
      return;
    }
    i = Math.max(0, Math.min(i, active.length - 1));
    let c = active[i],
      s = state()[c.start],
      p = players[current];
    let t =
      s.stage === "waiting"
        ? "Du wartest auf eine Antwort."
        : s.stage === "ready"
          ? c.msg + " · Ziel: Feld " + fmt(c.target)
          : "Status: " + s.outcome;
    let a = [];
    if (s.stage === "ready" && p.pos === c.target && ["roll", "done"].includes(phase))
      a.push(["Ereignis öffnen", () => resolve(c)]);
    if (i > 0) a.push(["Zurück", () => journal(i - 1)]);
    if (i < active.length - 1) a.push(["Nächste", () => journal(i + 1)]);
    a.push(["Schließen", () => {}]);
    card({ name: c.name + " · " + (i + 1) + "/" + active.length }, t, a);
  }
  const phone = showPhone;
  showPhone = function () {
    phone();
    let q = $("phone");
    if (!q.hidden)
      btn(q, "Nebenhandlungen / Nachrichten", () => {
        q.hidden = true;
        journal();
      });
  };
})();
