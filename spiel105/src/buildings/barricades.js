function wallCost1066(p, b) {
  const base = b.wall ? 10 : players.length === 1 ? 15 : 20;
  return cost49(p, Math.max(5, base - (p.inv.includes("Hammer") ? 5 : 0)));
}
function wallTool1066(p) {
  return ["Hammer", "Brecheisen", "Axt"].some((i) => p.inv.includes(i));
}
function wallReason1063(p, id) {
  const b = buildings[id];
  if (
    !b ||
    p !== players[current] ||
    p.down ||
    p.escaped ||
    p.dead949 ||
    p.pos !== id ||
    !p.inside ||
    phase !== "roll" ||
    busy
  )
    return "Der Bau ist nur zu Beginn deines Zuges im Gebäude möglich.";
  if (b.wall >= 50) return "Die Barrikade ist bereits vollständig intakt.";
  if (!wallTool1066(p)) return "Du benötigst Hammer, Brecheisen oder Axt im Inventar.";
  if (attr49(p, 0) < 3) return "Du benötigst mindestens Stärke 3.";
  const cost = wallCost1066(p, b);
  if (p.en < cost) return "Du benötigst " + cost + " Energie.";
  if (
    !b.wall &&
    Object.values(buildings).filter((q) => q.wall > 0 && q.owner1048 === current).length >= 2
  )
    return "Du hast bereits zwei aktive Barrikaden.";
  if (zombies.some((z) => z.hp > 0 && z.pos === id)) return "Ein Zombie blockiert den Zugang.";
  return "";
}
function buildWall1063(p, id) {
  const b = buildings[id],
    reason = wallReason1063(p, id);
  if (reason) {
    log("Barrikade: " + reason);
    sceneCard("Barrikade nicht möglich", reason, b?.name || "event", [
      ["Zurück", () => buildingCard83()],
    ]);
    return false;
  }
  const cost = wallCost1066(p, b);
  p.en -= cost;
  const repairing = b.wall > 0;
  b.wall = Math.min(50, (b.wall || 0) + (repairing ? 25 : 50));
  if (!repairing || b.owner1048 == null) b.owner1048 = current;
  phase = "done";
  log("Barrikade: " + b.wall + " / 50 HP · −" + cost + " Energie");
  render();
  persist();
  sceneCard(
    b.name,
    "Barrikade gesichert: " + b.wall + " / 50 HP. Energieverbrauch: " + cost + ".",
    b.name,
    [["Weiter", () => {}]],
  );
  return true;
}
(() => {
  const old = render;
  render = function (...args) {
    const result = old.apply(this, args);
    const tokens = $("tokens");
    if (!tokens) return result;
    tokens.querySelectorAll(".wall1063").forEach((e) => e.remove());
    for (const [id, b] of Object.entries(buildings)) {
      const n = nodeById[id];
      if (!n || !(b.wall > 0)) continue;
      const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
      g.setAttribute("class", "wall1063");
      g.setAttribute("transform", `translate(${n.x + 17} ${n.y - 18})`);
      g.innerHTML =
        '<rect x="-12" y="-8" width="24" height="16" rx="3" fill="#6b4425" stroke="#fff0c8" stroke-width="1.5"/><path d="M-9 -5L9 5M-9 5L9 -5" stroke="#e9c38b" stroke-width="2"/><text y="-11" text-anchor="middle" font-size="10" font-weight="bold" fill="#fff" stroke="#322518" stroke-width="2" paint-order="stroke">' +
        b.wall +
        "</text>";
      tokens.append(g);
    }
    return result;
  };
})();
