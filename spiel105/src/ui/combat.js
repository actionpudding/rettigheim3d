function drawCombat() {
  let box = $("combatView"),
    p = players[current],
    z = zombies[combat];
  box.hidden = phase !== "fight" || !z;
  if (box.hidden) return;
  box.innerHTML =
    '<div class="fighters"><div><div class="portrait">' +
    playerPortrait919(p) +
    '</div><b>Überlebender</b><div class="bar"><i style="width:' +
    p.hp +
    '%"></i></div>Gesundheit ' +
    p.hp +
    "%<br>⚡ " +
    p.en +
    "% · Infektion " +
    p.inf +
    '%</div><div class="enemy"><div class="portrait">' +
    zombiePortrait919(z) +
    "</div><b>" +
    ["Normaler Zombie", "Schneller Zombie", "Starker Zombie"][z.type] +
    '</b><div class="bar"><i style="width:' +
    Math.min(100, (z.hp / [50, 35, 100][z.type]) * 100) +
    '%"></i></div>' +
    z.hp +
    ' LP</div></div><p id="fightMessage"></p>';
  $("fightMessage").textContent = campaign.fightMessage1050e || "Ein Zombie versperrt den Weg.";
  box.querySelector(".fighters > div").append(gear920(p.held || p.weapon || "Fäuste"));
}
