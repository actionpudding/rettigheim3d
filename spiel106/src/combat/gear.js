(() => {
  const old = drawCombat;
  drawCombat = function () {
    old();
    if (phase !== "fight" || !players[current] || !zombies[combat]) return;
    const p = players[current],
      box = $("combatView"),
      bar = document.createElement("div");
    bar.id = "combat999";
    const [d, e] = weapons[p.weapon] || weapons.Fäuste;
    btn(bar, "Angreifen · " + e + " Energie", () => fight("hit"), busy || p.en < e);
    btn(
      bar,
      "Gegenstand / Waffe",
      () => {
        if (busy || phase !== "fight") return;
        const usable = p.inv
          .map((item, i) => [item, i])
          .filter(
            ([item]) =>
              !isMission994(item) &&
              (weapons[item] ||
                item === "Taschenlampe" ||
                [
                  "Verband",
                  "Verbandskasten",
                  "Medikamente",
                  "Energy-Drink",
                  "Lebensmittel",
                  "Schokolade",
                  "Schmerztabletten",
                  "Wasserflasche",
                  "Traubenzucker",
                ].includes(item)),
          );
        sceneCard(
          "Kampfausrüstung",
          "Eine Nutzung oder ein Wechsel kostet eine Kampfaktion. Der Zombie kann zurückschlagen.",
          "event",
          [...usable.map(([item, i]) => [item, () => itemMenu933(p, i)]), ["Zurück", () => {}]],
        );
      },
      busy,
    );
    if (true) btn(bar, "Fliehen · " + fleeThreshold934(p) * 5 + "%", () => fight("flee"), busy);
    box.append(bar);
  };
})();
