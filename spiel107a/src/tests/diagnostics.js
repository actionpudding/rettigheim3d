(() => {
  const oldLoot = showLoot;
  showLoot = function (p, i, m) {
    oldLoot(p, i, m);
    $("lootInfo").textContent = itemInfo994(i);
    $("lootMission948").hidden = true;
  };
  function allDead() {
    return players.length > 0 && players.every((p) => p.dead949);
  }
  function gameOver() {
    if (!allDead() || $("gameOver1051")) return;
    phase = "over";
    remaining = 0;
    combat = null;
    busy = false;
    window.resumeRoute934 = null;
    campaign.ending941 ??= { rescued: [], routes: {} };
    campaign.ending941.shown = true;
    campaign.midnight1037 = true;
    persist();
    try {
      speechSynthesis.cancel();
      audio7?.suspend();
    } catch (e) {}
    const d = document.createElement("dialog");
    d.id = "gameOver1051";
    d.innerHTML =
      "<h1>GAME OVER</h1><h2>Niemand hat überlebt.</h2><p></p><button>Neues Spiel</button><button>Hauptmenü</button>";
    d.querySelector("p").textContent =
      players.length + " von " + players.length + " Spielern endgültig tot · Runde " + (round + 1);
    d.addEventListener("cancel", (e) => e.preventDefault());
    for (const b of d.querySelectorAll("button"))
      b.onclick = () => {
        rtgStorage().removeItem("rettigheim3d-v107a-rettigheim-game-v1029");
        location.reload();
      };
    document.body.append(d);
    d.showModal();
  }
  const old = render;
  render = function (...a) {
    if (players.length) {
      for (const p of players) {
        if (p.escaped) {
          const items = p.inv.filter(
            (i) => isMission994(i) || ["Wanderkarte", "Signalrakete"].includes(i),
          );
          if (items.length) {
            markMissionRecovery1065a(items);
            (ground[p.pos] ??= []).push(...items);
            p.inv = p.inv.filter((i) => !items.includes(i));
          }
        }
      }
      if (allDead()) {
        phase = "over";
        campaign.ending941 ??= { rescued: [], routes: {} };
        campaign.ending941.shown = true;
      } else if (
        phase === "fight" &&
        (!zombies[combat] || zombies[combat].hp <= 0 || players[current]?.down)
      ) {
        phase = "done";
        combat = null;
        remaining = 0;
      }
    }
    const r = old(...a);
    if (phase === "fight" && !safeFlight1051(players[current]).length)
      for (const b of $("actions").querySelectorAll("button"))
        if (b.textContent.startsWith("Fliehen")) {
          b.disabled = true;
          b.textContent = "Fliehen – kein sicherer Weg";
        }
    if (players.length) {
      const seen = (campaign.unlock1051 ??= []);
      for (const id of [5, 106, 174])
        if (exitUnlocked1051(id) && !seen.includes(id)) {
          seen.push(id);
          $("f" + id)?.classList.add("unlock1051");
          log("Fluchtpunkt freigeschaltet: " + fmt(id));
        }
      if (allDead()) setTimeout(gameOver, 250);
    }
    return r;
  };
  const d = document.createElement("button");
  d.textContent = "Logiktests V1.066";
  d.onclick = () => {
    const out = [];
    const check = (n, v) => out.push((v ? "OK: " : "FEHLER: ") + n);
    check(
      "Keine Hindernisfelder",
      !Object.values(specialTypes).includes("obstacle") &&
        [237, 602, 508, 198, 377].every((i) => !events[i] && !specialTypes[i]),
    );
    check(
      "Feldgraph vollständig",
      nodes.every((n) => [...n.adj].every((i) => nodeById[i])),
    );
    check(
      "Fluchtfelder vorhanden",
      [5, 106, 174].every((i) => nodeById[i]),
    );
    check(
      "Waffenwerte gültig",
      Object.values(weapons).every((a) => a[0] > 0 && a[1] > 0),
    );
    check(
      "Spielerpositionen gültig",
      players.every((p) => nodeById[p.pos]),
    );
    check(
      "Keine doppelte Zombie-Belegung durch normale Spawns",
      zombies
        .filter((z) => z.hp > 0 && !z.heli1013)
        .every((z, i, a) => a.findIndex((q) => q.pos === z.pos) === i),
    );
    check(
      "Keine geflüchteten NPCs als Begleiter",
      (campaign.joined1012 || []).every((n) => !npcDeparted1065a(n)),
    );
    check(
      "Keine geflüchteten NPCs im SMS-Eingangspuffer",
      (campaign.story925?.pending || []).every((m) => !npcMessageDeparted1065a(m)),
    );
    check(
      "Barrikadenwerte 0–50",
      Object.values(buildings).every((b) => (b.wall || 0) >= 0 && (b.wall || 0) <= 50),
    );
    check(
      "Keine Überfüllung im Inventar",
      players.every((p) => p.inv.length <= capacity(p)),
    );
    const p = players[current],
      paths = p ? safeFlightPaths1066(p) : new Map();
    check(
      "Fluchtwege benutzen freie Nachbarfelder",
      [...paths.values()].every((path) =>
        path.every(
          (id, i) =>
            nodeById[i ? path[i - 1] : p.pos].adj.has(id) &&
            !zombies.some((z) => z.hp > 0 && z.pos === id),
        ),
      ),
    );
    out.push(
      "Zombie-Zielwert: " + zombieLimit() + " · aktiv: " + zombies.filter((z) => z.hp > 0).length,
    );
    alert(out.join("\n"));
  };
  document.body.append(d);
  d.style.cssText = "position:fixed;right:8px;top:48px;z-index:9998";
  d.hidden = true;
  setInterval(() => {
    d.hidden = !players.length || !tc1016() || phase === "over";
  }, 1000);
})();
