function buildingCard83() {
  let p = players[current],
    b = buildings[p.pos];
  if (!b || p.z || p.down || p.escaped || busy || !["roll", "done"].includes(phase)) return;
  let ready = phase === "roll";
  let actions = [];
  const id = p.pos;
  const spec = missionSearch1064(id);
  if (ready && spec && missionAvailable1064(id))
    actions.push([
      spec.label + " · Versuch " + (attempts1064(id) + 1) + "/2",
      () => missionTry1064(p, id),
    ]);
  const panel = $("campaignPanel");
  for (const b of panel?.querySelectorAll("button") || []) {
    if (!b.disabled && b.textContent !== "Missionsbuch") actions.push([b.textContent, () => b.click()]);
  }
  for (const item of (ready ? buildings1006[id]?.[2] : []) || []) {
    if (
      (spec && spec.items.includes(item)) ||
      !isMission994(item) ||
      hasMission994(item) ||
      (item === "Wanderkarte" && !campaign.story925?.people?.["Jürgen"]?.phone) ||
      (item === "Signalrakete" && !heli1013().bandage)
    )
      continue;
    if (actions.some((a) => a[0].includes(item))) continue;
    actions.push([
      item + " bergen",
      () => {
        log(giveMission994(p, item));
        phase = "done";
        render();
        persist();
      },
    ]);
  }
  if (ready && events[id] && eventOpen1050e(p, id))
    actions.push([
      "Ereignis öffnen",
      () => {
        phase = "event";
        showArrival();
      },
    ]);
  if (ground[id]?.length)
    actions.push([
      "Gegenstände am Boden",
      () => {
        $("mobilePanel96").hidden = false;
      },
    ]);
  if (id === 74 && p.inside && ready && !hasMission994("Werkzeugkasten"))
    actions.push(["Werkzeugregal durchsuchen · Intelligenz · Ziel 15", () => searchTools1061(p)]);
  if (!p.inside) {
    actions.push(
      [
        "Betreten",
        () => {
          if (zombies.some((z) => z.hp > 0 && z.pos === p.pos)) {
            log("Ein Zombie blockiert den Eingang.");
            p.inside = false;
            if (encounter()) render();
            return;
          }
          p.inside = true;
          render();
          buildingCard83();
        },
      ],
      ["Draußen bleiben", () => {}],
    );
  } else {
    if (ready && id !== 0 && !b.searched && custom63[p.pos]?.options?.length)
      actions.push([
        "Individuelles Ereignis",
        () => {
          phase = "event";
          showChoices72(p);
        },
      ]);
    else if (ready && id === 0 && !p.church1057)
      actions.push(["Notfallstation durchsuchen – W20", () => churchSearch1057(p)]);
    else if (ready && id !== 0 && !b.searched)
      actions.push([
        { 74: "Lagerbestände durchsuchen – W20", 92: "Klassenräume durchsuchen – W20" }[id] ||
          "Durchsuchen – W20",
        () =>
          animateDie(20, (w) => {
            b.searched = true;
            let table = buildings1006[p.pos]?.[2] || ["Verband", "Wasserflasche"];
            let guaranteed = table.find(
              (i) =>
                isMission994(i) && !hasMission994(i) && !missionSearch1064(p.pos)?.items.includes(i),
            );
            let ordinary = table.filter(
              (i) =>
                !isMission994(i) &&
                !(attempts1064(p.pos) >= 2 && missionSearch1064(p.pos)?.items.includes(i)),
            );
            let item =
              guaranteed || (w > 4 && ordinary.length ? ordinary[(w - 5) % ordinary.length] : null);
            if (item) {
              let mode = p.inv.length < capacity(p) ? "found" : "ground";
              if (isMission994(item)) log(giveMission994(p, item));
              else if (mode === "found") p.inv.push(item);
              else (ground[p.pos] ??= []).push(item);
              showLoot(p, item, mode);
            } else {
              log("Nichts gefunden.");
              if (missionSearch1064(p.pos)) recordFail1064(p.pos);
            }
            phase = "done";
            render();
            persist();
          }),
      ]);
    if (ready && (b.wall || 0) < 50) {
      const reason = wallReason1063(p, id);
      actions.push([
        (b.wall ? "Barrikade reparieren" : "Barrikade errichten") +
          " · " +
          (reason ? "Voraussetzungen" : wallCost1066(p, b) + " Energie"),
        () => buildWall1063(p, id),
      ]);
    }
    if (ready)
      actions.push([
        "Ausruhen +" + regen49(p) + " Energie",
        () => {
          p.en = cap(p.en + regen49(p));
          p.rest1048 = true;
          phase = "done";
          render();
          buildingCard83();
        },
      ]);
    if (players.some((v) => v !== p && !v.z && !v.down && !v.escaped && v.pos === p.pos && v.inside))
      actions.push([
        "Gegenstände tauschen",
        () => {
          sceneCard(
            "Gegenstände tauschen",
            "Tippe auf einen Gegenstand in deiner Charakterkarte.",
            "npc",
            [["Inventar öffnen", () => {}]],
          );
        },
      ]);
    actions.push(
      [
        "Gebäude verlassen",
        () => {
          p.inside = false;
          render();
        },
      ],
      ["Karte schließen", () => {}],
    );
  }
  sceneCard(b.name, sceneDescriptions[b.name] || "Ein Gebäude am Straßenrand.", b.name, actions);
  let check = $("sceneCheck");
  check.hidden = false;
  let occupants = players.filter((v) => !v.z && !v.down && !v.escaped && v.pos === p.pos && v.inside);
  for (let [label, value] of [
    ["Aufenthalt", p.inside ? "Im Gebäude" : "Vor dem Gebäude"],
    ["Durchsucht", (id === 0 ? p.church1057 : b.searched) ? "Ja" : "Nein"],
    ["Barrikade", (b.wall || 0) + " / 50"],
    ["Spieler im Gebäude", occupants.length ? occupants.map((v) => v.name).join(", ") : "Keine"],
    ["Aktionen", ready ? "Verfügbar" : "Zug beendet – Aktionen nächste Runde"],
  ]) {
    let row = document.createElement("div"),
      strong = document.createElement("strong");
    strong.textContent = label + ": ";
    row.append(strong, document.createTextNode(value));
    check.append(row);
  }
}
function renderExplore() {
  let p = players[current],
    q = $("explore");
  q.replaceChildren();
  if (p.z || p.down || p.escaped || phase === "over") return;
  let b = buildings[p.pos],
    ready = ["roll", "done"].includes(phase);
  if (b) {
    let h = document.createElement("h3");
    h.textContent = "🏠 " + b.name + " · " + fmt(p.pos);
    q.append(h);
    let t = document.createElement("p");
    t.textContent =
      (p.inside ? "Im Gebäude" : "Vor dem Gebäude") +
      " · Barrikade " +
      (b.wall || 0) +
      " / 50 HP · " +
      (b.searched ? "Durchsucht" : "Nicht durchsucht");
    q.append(t);
    btn(q, "Gebäudekarte öffnen", buildingCard83, !ready);
  }
  if (!ready) return;
  let items = ground[p.pos] || [];
  if (items.length) {
    let t = document.createElement("p");
    t.textContent = "Am Boden:";
    q.append(t);
    items.forEach((item, i) =>
      btn(
        q,
        "Aufnehmen: " + item,
        () => {
          if (
            p !== players[current] ||
            p.down ||
            p.escaped ||
            p.inv.length >= capacity(p) ||
            ground[p.pos] !== items ||
            items[i] !== item
          )
            return;
          p.inv.push(item);
          items.splice(i, 1);
          log(p.name + " aufgehoben: " + item);
          showLoot(p, item, "pickup");
          render();
        },
        p.inv.length >= capacity(p),
      ),
    );
  }
}
