function searchTools1061(p) {
  if (
    busy ||
    p !== players[current] ||
    p.pos !== 74 ||
    !p.inside ||
    phase !== "roll" ||
    hasMission994("Werkzeugkasten")
  )
    return;
  animateDie(20, (w) => {
    if (hasMission994("Werkzeugkasten")) return;
    remaining = 0;
    phase = "done";
    if (probe49(p, 2, w, 15)) {
      log(giveMission994(p, "Werkzeugkasten"));
      showLoot(p, "Werkzeugkasten", p.inv.includes("Werkzeugkasten") ? "found" : "ground");
    } else {
      log(
        "Das Werkzeugregal scheppert." +
          (tc1016()?.z === "aus" ? " Kampf im Testmodus deaktiviert." : " Ein Zombie wird angelockt."),
      );
      if (tc1016()?.z === "aus") {
        render();
        persist();
        return;
      }
      p.inside = false;
      let z = zombies.findIndex((z) => z.hp > 0 && z.pos === 74);
      if (z < 0) {
        zombies.push({ pos: 74, hp: 50, type: 0, art919: 0 });
        z = zombies.length - 1;
      }
      combat = z;
      phase = "fight";
    }
    render();
    persist();
  });
}
(() => {
  const old = resume92;
  resume92 = function () {
    old();
    if (buildings[56]) {
      if (!buildings[92]) buildings[92] = { ...buildings[56], name: "Grundschule" };
      delete buildings[56];
      for (const p of players) if (p.pos === 56) p.inside = false;
    }
    if (buildings[74]) buildings[74].name = "Klines Lagerhaus";
    if (players.length) {
      render();
      persist();
    }
  };
})();
