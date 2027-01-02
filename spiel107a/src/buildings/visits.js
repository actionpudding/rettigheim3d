function voiceRate1056() {
  try {
    return Math.max(
      0.7,
      Math.min(
        1.3,
        Number(JSON.parse(rtgStorage().getItem("rettigheim3d-v107a-voice947f") || "{}").rate) || 1.0,
      ),
    );
  } catch (e) {
    return 1.0;
  }
}
(() => {
  const art = (window.buildingArtLegacy1062 = {
    25: IMAGE1062[224],
    49: IMAGE1062[225],
    43: IMAGE1062[226],
  });
  const meals = ["Pizza", "Schnitzel", "Salat"];
  function sport() {
    buildings[25] ??= { name: "Sportplatz – Vereinsheim", kind: "safe", wall: 0 };
    buildings[25].name = "Sportplatz – Vereinsheim";
    $("f25")?.classList.add("building");
  }
  buildings1006[25] = [
    "Sportplatz – Vereinsheim",
    "Das Vereinsheim ist verlassen. In der Küche findest du noch etwas Essbares.",
    [],
    0,
  ];
  sceneDescriptions["Sportplatz – Vereinsheim"] = buildings1006[25][1];
  sport();

  const oldBuilding = buildingCard83;
  buildingCard83 = function () {
    const p = players[current];
    if (!p || p.pos !== 25) return oldBuilding();
    if (busy || p.down || p.escaped || !["roll", "done"].includes(phase)) return;
    const actions =
      p.meal1056 || phase !== "roll"
        ? []
        : meals.map((m) => [
            m,
            () => {
              if (p.meal1056 || players[current] !== p || p.pos !== 25 || phase !== "roll") return;
              p.meal1056 = true;
              p.hp = 100;
              p.en = 100;
              p.inside = true;
              phase = "done";
              remaining = 0;
              render();
              persist();
              sceneCard(
                "Sportplatz – Vereinsheim",
                m + " – Guten Appetit! Gesundheit und Energie sind vollständig aufgefüllt.",
                "Sportplatz – Vereinsheim",
                [["Weiter", () => {}]],
              );
            },
          ]);
    actions.push([
      "Verlassen",
      () => {
        p.inside = false;
        render();
        persist();
      },
    ]);
    sceneCard(
      "Sportplatz – Vereinsheim",
      p.meal1056
        ? "Du hast hier bereits gegessen."
        : phase !== "roll"
          ? "Du kannst zu Beginn deines nächsten Zuges essen."
          : "Das Vereinsheim ist verlassen. Was möchtest du essen?",
      "Sportplatz – Vereinsheim",
      actions,
    );
  };
  const missionItems = [
    "Autoschlüssel",
    "Werkzeugkasten",
    "Benzinkanister",
    "Abschiedsbrief",
    "Wanderkarte",
    "Signalrakete",
  ];
  function needed(i) {
    return (
      !usedMission994(i) &&
      !(i === "Wanderkarte" && campaign.forest1014?.map) &&
      !(i === "Signalrakete" && (heli1013().start != null || heli1013().departed)) &&
      !(i === "Abschiedsbrief" && campaign.side949?.[8]?.finished)
    );
  }
  function recover() {
    if (!players.length) return;
    const found = (campaign.found1056 ??= []),
      lost = (campaign.recovery1065a ??= []);
    for (const i of missionItems) {
      const held = players.some((p) => !p.escaped && !p.dead949 && p.inv.includes(i));
      const places = Object.keys(ground).filter((k) => ground[k]?.includes(i));
      if (held || places.length) if (!found.includes(i)) found.push(i);
      const clear = () => {
        const j = lost.indexOf(i);
        if (j >= 0) lost.splice(j, 1);
      };
      if (!needed(i) || held) {
        clear();
        continue;
      }
      if (!found.includes(i) || (!lost.includes(i) && places.length)) continue;
      if (places.length === 1 && places[0] === "0") {
        clear();
        continue;
      }
      for (const k of places) ground[k] = ground[k].filter((x) => x !== i);
      (ground[0] ??= []).push(i);
      clear();
      const n = npcNames1065a().find(
        (n) =>
          !(campaign.joined1012 || []).includes(n) &&
          !npcDeparted1065a(n) &&
          campaign.story925?.people?.[n]?.phone,
      );
      const st = window.smsState1001();
      const m = {
        name: "Überlebende – Gruppe",
        sender1065a: n || "System",
        msg: (n || "System") + ": " + i + " liegt in der Kirche (000). Ihr könnt ihn dort abholen.",
        time: round,
      };
      if (queueNPCMessage1065a(st, m)) campaign.npcNew1006 = true;
    }
  }
  const oldTurn = turnZombie;
  turnZombie = function (p) {
    const inv = p?.inv?.slice() || [],
      down = p?.down;
    const r = oldTurn(p);
    if (p?.down && !down) markMissionRecovery1065a(inv);
    return r;
  };
  const oldRender = render;
  render = function (...a) {
    syncDepartures1065a();
    sport();
    recover();
    const r = oldRender(...a);
    recover();
    for (const [id, label] of [
      [5, "Flucht mit dem Auto"],
      [174, "Flucht durch den Wald"],
      [106, "Flucht per Hubschrauber"],
    ]) {
      const f = $("f" + id);
      if (!f) continue;
      const used = escapeUsed1065(id),
        ready = !used && (id === 174 ? !!window.forestReady1014?.() : exitUnlocked1051(id));
      f.classList.toggle("exit1056", ready);
      if (used) f.classList.remove("unlock1051");
      if (id === 174)
        f.classList.toggle(
          "event",
          !used && !exitUnlocked1051(174) && !!events[174] && eventOpen1050e(players[current], 174),
        );
      let t = f.querySelector("title");
      if (!t) {
        t = document.createElementNS("http://www.w3.org/2000/svg", "title");
        f.append(t);
      }
      t.textContent = ready ? label : used ? fmt(id) + " · Fluchtpunkt nicht mehr verfügbar" : fmt(id);
      let l = f.querySelector(".exitLabel1056");
      if (ready && !l) {
        l = document.createElementNS("http://www.w3.org/2000/svg", "text");
        l.setAttribute("class", "exitLabel1056");
        l.setAttribute("y", "-19");
        l.setAttribute("text-anchor", "middle");
        f.append(l);
      }
      if (l) {
        l.textContent = ready ? label : "";
      }
    }
    return r;
  };
  const oldB = buildingCard83;
  buildingCard83 = function () {
    const p = players[current];
    if (
      p?.pos === 0 &&
      ground[0]?.some((i) => missionItems.includes(i)) &&
      !busy &&
      ["roll", "done"].includes(phase)
    ) {
      const actions = ground[0]
        .filter((i) => missionItems.includes(i))
        .map((i) => [
          i + " abholen",
          () => {
            if (p.inv.length >= capacity(p)) {
              log("Inventar voll.");
              return;
            }
            const k = ground[0].indexOf(i);
            if (k < 0) return;
            ground[0].splice(k, 1);
            p.inv.push(i);
            render();
            persist();
          },
        ]);
      actions.push(["Normales Kirchenmenü", () => oldB()]);
      return sceneCard(
        "Kirche – Fundstelle",
        "Hier liegen verlorene Missionsgegenstände.",
        buildings[0].name,
        actions,
      );
    }
    return oldB();
  };
  function previews() {
    const d = document.createElement("dialog");
    d.id = "endingTest1056";
    d.innerHTML =
      '<h2>Alle Spielenden testen</h2><p>Nur Vorschau – kein Missionsfortschritt.</p><div id="cast1056"></div>';
    const cast = d.querySelector("#cast1056");
    for (const n of ["Alex", "Jana", "Adam", "Vanessa", "Krissi", "Jürgen"]) {
      const l = document.createElement("label"),
        c = document.createElement("input");
      c.type = "checkbox";
      c.checked = !npcDeparted1065a(n);
      c.disabled = npcDeparted1065a(n);
      c.value = n;
      l.append(c, document.createTextNode(" " + n + (c.disabled ? " (bereits geflüchtet)" : "") + " "));
      cast.append(l);
    }
    for (const [label, fn] of [
      ["I – Auto", window.previewAuto1030],
      ["II – Wald", window.previewWald1032],
      ["III – Hubschrauber", window.previewHeli1034],
      ["IV – Vernichtung", (_, names) => window.previewMidnight1037(names)],
    ]) {
      const b = document.createElement("button");
      b.textContent = label;
      b.onclick = () => {
        const names = [...cast.querySelectorAll("input:checked")].map((c) => c.value);
        d.close();
        fn(undefined, names);
      };
      d.append(b);
    }
    const b = document.createElement("button");
    b.textContent = "Schließen";
    b.onclick = () => d.close();
    d.append(b);
    d.onclose = () => d.remove();
    document.body.append(d);
    d.showModal();
  }
  for (const id of ["menu92", "settings947kDialog"]) {
    const q = $(id);
    if (!q) continue;
    const b = document.createElement("button");
    b.textContent = "Spielenden I–IV testen";
    b.onclick = () => {
      if (q.open) q.close();
      previews();
    };
    q.append(b);
  }
  const vd = $("voiceDialog947f");
  if (vd) {
    const b = document.createElement("button");
    b.textContent = "Standard 1,0×";
    b.onclick = () => {
      $("vr947").value = 1.0;
      $("vr947").dispatchEvent(new Event("change"));
    };
    vd.append(b);
  }
})();
