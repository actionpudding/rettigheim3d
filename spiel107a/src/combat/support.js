(() => {
  const active = (p) => p && !p.down && !p.dead949 && !p.escaped && !p.z && !p.inside && p.hp > 0;
  function state() {
    return campaign.duel1048b;
  }
  function eligible(p, z) {
    return players
      .map((v, i) => ({ v, i }))
      .filter(
        ({ v }) =>
          v !== p &&
          active(v) &&
          distances(z.pos)[v.pos] <= 3 &&
          !zombies.some((q) => q !== z && q.hp > 0 && q.pos === v.pos),
      );
  }
  function valid(p, z) {
    let a = state();
    return a && a.owner === current && a.z === combat && eligible(p, z).some((x) => x.i === a.helper);
  }
  window.helper1048b = (p, z, action) => {
    if (action === "hit" && valid(p, z)) {
      state().pending = true;
      return true;
    }
    return false;
  };
  const oldEncounter = encounter;
  encounter = function () {
    let was = phase === "fight",
      r = oldEncounter();
    if (r && !was) {
      delete campaign.duel1048b;
      delete campaign.fightMessage1050e;
    }
    return r;
  };
  const oldRender = render;
  render = function () {
    oldRender();
    if (phase !== "fight") {
      delete campaign.duel1048b;
      return;
    }
    const p = players[current],
      z = zombies[combat];
    if (!p || !z || z.hp <= 0) return;
    const q = $("actions"),
      a = state();
    if (a?.pending && !valid(p, z)) {
      delete campaign.duel1048b;
      attack1048(p, z);
      if (p.down) {
        phase = "done";
        combat = null;
        remaining = 0;
        window.resumeRoute934 = null;
      }
      return render();
    }
    if (valid(p, z)) {
      const h = players[a.helper];
      const info = document.createElement("p");
      info.textContent =
        "Doppelkampf: " +
        p.name +
        " + " +
        h.name +
        " gegen 1 Zombie · Helfer: " +
        h.hp +
        " HP / " +
        h.en +
        " Energie";
      q.prepend(info);
      if (a.pending) {
        for (const b of q.querySelectorAll("button")) b.disabled = true;
        const [d, e] = weapon49(h);
        const finish = async (w, hit) => {
          if (busy) return;
          busy = true;
          try {
            await battleSequence1063b(h, z, async (step) => {
              if (hit) await step(h, false, () => strike49(h, z, w), w === 20);
              a.pending = false;
              if (z.hp > 0) await step(p, true, () => attack1048(p, z));
              else {
                z.dead1048 = round;
                log("Zombie gemeinsam besiegt.");
              }
            });
            if (z.hp <= 0 || p.down) {
              phase = z.hp <= 0 && !p.down && remaining > 0 ? "move" : "done";
              combat = null;
              if (phase !== "move") {
                remaining = 0;
                window.resumeRoute934 = null;
              }
              delete campaign.duel1048b;
            }
          } finally {
            busy = false;
            render();
            persist();
            window.StreetWalk?.afterFight();
            if (phase === "move") window.resumeRoute934?.();
          }
        };
        btn(
          q,
          h.name + " angreifen · " + e + " Energie",
          () => animateDie(20, (w) => finish(w, true)),
          h.en < e,
        );
        btn(q, "Helfer setzt aus", () => finish(0, false));
      } else
        btn(q, "Unterstützung beenden", () => {
          delete campaign.duel1048b;
          render();
          persist();
        });
    } else
      for (const { v, i } of eligible(p, z))
        btn(q, v.name + " um Hilfe bitten (" + distances(z.pos)[v.pos] + " Felder)", () => {
          if (!confirm(v.name + ": Möchtest du freiwillig unterstützen?")) return;
          campaign.duel1048b = { owner: current, z: combat, helper: i, pending: false };
          render();
          persist();
        });
  };
  const oldBegin = begin92;
  begin92 = function () {
    const mode = testConfig1016?.fight;
    oldBegin();
    if (!tc1016() || !["single", "double"].includes(mode) || !players.length) return;
    round = tc1016()?.startRound1065a ?? round;
    current = 0;
    remaining = 0;
    delete campaign.duel1048b;
    const field = nodes.find(
      (n) =>
        n.id !== 0 &&
        !buildings[n.id] &&
        distances(0)[n.id] >= 6 &&
        nodes.some((m) => !buildings[m.id] && distances(n.id)[m.id] === 3),
    );
    if (!field) return;
    const ds = distances(field.id),
      near = nodes.find((n) => ds[n.id] === 3 && !buildings[n.id]);
    players.forEach((p, i) => {
      p.inside = false;
      p.pos = i === 0 ? field.id : mode === "double" && i === 1 ? near.id : 0;
      // A combat fixture replaces the initial spawn before play begins.
      p.visited107 = [];
      Exploration.visit(p,p.pos);
    });
    zombies = [{ pos: field.id, type: 0, hp: 50 }];
    combat = 0;
    phase = "fight";
    log("Kampftest: " + (mode === "double" ? "Helfer exakt 3 Felder entfernt." : "Einzelkampf."));
    render();
    persist();
  };
})();
