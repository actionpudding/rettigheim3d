(() => {
  const zone = 106,
    store = 73,
    flare = "Signalrakete";
  const oldUsed = usedMission994;
  usedMission994 = (i) =>
    i === "Wanderkarte"
      ? !!campaign.forest1014?.map
      : i === flare
        ? heli1013().start !== null
        : oldUsed(i);
  function wave(type) {
    if (tc1016()?.z === "aus") return;
    if (tc1016()?.z === "weniger" && zombies.some((z) => z.hp > 0 && z.heli1013)) return;
    const d = distances(zone);
    const candidates = nodes
      .filter(
        (n) =>
          d[n.id] >= 1 &&
          d[n.id] <= 2 &&
          !buildings[n.id]?.wall &&
          !zombies.some((z) => z.hp > 0 && z.pos === n.id),
      )
      .sort((a, b) => d[a.id] - d[b.id]);
    const n = candidates[0];
    if (!n) return;
    zombies.push({ pos: n.id, hp: [50, 35, 100][type], type, art919: 0, heli1013: true });
  }
  function tick() {
    if (!players.length || phase === "over") return;
    const h = heli1013();
    const people = campaign.story925?.people || {};
    if (people.Vanessa?.side938?.status === "Erfüllt") h.medic = true;
    if (people.Adam?.side938?.status === "Erfüllt") h.bandage = true;
    if (h.bandage && !h.flareFound && hasMission994(flare)) {
      h.flareFound = true;
      if (people.Adam?.side938?.status !== "Erfüllt") {
        window.finishAdam1013();
      }
    }
    if (h.start === null || h.departed) return;
    let elapsed = round - h.start;
    while (h.wave < 3 && elapsed >= h.wave) {
      if (h.wave === 0) {
        wave(0);
        wave(0);
      } else wave(h.wave);
      h.wave++;
    }
    if (elapsed >= 3 && !h.landed) {
      h.landed = true;
      heliMessage1013(
        "Rettungsleitstelle",
        "Wir sind gelandet! Sie haben zwei Runden Zeit zum Einsteigen.",
      );
    }
    if (elapsed >= 5) {
      h.departed = true;
      heliMessage1013("Rettungsleitstelle", "Wir müssen abfliegen.");
    }
  }
  afterTurn1065a(() => {
    tick();
    if (players.length) {
      render();
      persist();
    }
  });
  const old = renderCampaign;
  renderCampaign = function () {
    old();
    const p = players[current],
      h = heli1013(),
      q = $("campaignPanel");
    if (!p || !q || p.down || p.escaped || p.z || !["roll", "done"].includes(phase)) return;
    function action(label, fn) {
      btn(q, label, () => {
        if (busy || players[current] !== p || p.down || p.escaped) return;
        fn();
        render();
        persist();
      });
    }
    if (phase === "roll" && p.pos === store && h.bandage && !h.flareFound && !hasMission994(flare))
      action("Versorgungskiste – Signalrakete bergen", () => {
        giveMission994(p, flare);
        h.flareFound = true;
        window.finishAdam1013();
        phase = "done";
      });
    if (
      phase === "roll" &&
      p.pos === 631 &&
      campaign.story925?.people?.["Jürgen"]?.phone &&
      !hasMission994("Wanderkarte")
    )
      action("Wanderkarte suchen", () => {
        giveMission994(p, "Wanderkarte");
        phase = "done";
      });
    if (p.pos !== zone || escapeUsed1065(zone)) return;
    if (phase === "roll" && h.called && h.start === null && p.inv.includes(flare))
      action("Signalrakete zünden", () => {
        p.inv.splice(p.inv.indexOf(flare), 1);
        h.start = round;
        campaign.rescue = round + 3;
        phase = "done";
        tick();
        heliMessage1013("Rettungsleitstelle", "Signal gesehen. Ankunft in drei Runden!");
      });
    if (h.start !== null && !h.departed) {
      let t = document.createElement("p");
      t.textContent = h.landed
        ? "Hubschrauber wartet: " + Math.max(0, h.start + 5 - round) + " Runden"
        : "Hubschrauber in " + Math.max(0, h.start + 3 - round) + " Runden";
      q.append(t);
      if (h.landed) action("Jetzt mit Hubschrauber fliehen", () => window.boardHeli1022());
    }
  };
})();
