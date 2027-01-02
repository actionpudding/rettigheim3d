(() => {
  const card = $("lootCard"),
    details = document.createElement("div");
  details.id = "lootDetails948";
  details.append($("lootName"), $("lootInfo"));
  const mission = document.createElement("div");
  mission.id = "lootMission948";
  details.append(mission);
  card.insertBefore(details, $("lootClose"));
  const info = Catalog.read("loot.info");
  const old = showLoot;
  showLoot = function (p, item, mode) {
    old(p, item, mode);
    let d =
      info[item] ||
      (weapons[item]
        ? [
            weapons[item][0] + " Grundschaden; " + weapons[item][1] + " Energie pro Angriff.",
            "Im Inventar ausrüsten und im Kampf angreifen.",
          ]
        : ["Ausrüstungsgegenstand.", "Im Inventar antippen, um verfügbare Aktionen zu sehen."]);
    $("lootInfo").textContent =
      "Wirkung: " +
      d[0] +
      "\nVerwendung: " +
      d[1] +
      "\n" +
      (mode === "ground"
        ? "Inventar voll – Gegenstand liegt am Boden."
        : "Inventar: " + p.inv.length + "/" + capacity(p));
    mission.textContent = "Missionsrelevanz: " + (d[2] || "Keine feste Missionszuordnung.");
  };
})();
