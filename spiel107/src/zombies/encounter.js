function encounter() {
  const p = players[current];
  if (!p || p.escaped || p.down || p.z || p.protect1048 > round || (p.pos === 0 && p.inside))
    return false;
  const z = zombies.findIndex((z) => z.hp > 0 && z.pos === p.pos);
  if (z < 0 || (p.inside && buildings[p.pos]?.wall > 0)) return false;
  if (p.inside) {
    p.inside = false;
    log("Ein Zombie ist in das ungeschützte Gebäude eingedrungen!");
  }
  combat = z;
  phase = "fight";
  return true;
}
function turnZombie(p) {
  if (tc1016()?.god && !p.dead949) {
    p.hp = Math.max(1, p.hp);
    p.inf = Math.min(99, p.inf);
    return;
  }
  if (!p.dead949 && !p.escaped && !p.down && (p.hp <= 0 || p.inf >= 100 || p.z)) {
    p.z = false;
    p.down = true;
    p.wakeRound = round + 3;
    p.inside = false;
    p.hp = 0;
    (ground[p.pos] ??= []).push(
      ...p.inv.filter((i) => isMission994(i) || ["Wanderkarte", "Signalrakete"].includes(i)),
    );
    p.inv = [];
    p.weapon = "Fäuste";
    p.held = null;
    log(
      p.name +
        " ist " +
        (p.inf >= 100 ? "wegen vollständiger Infektion" : "aufgrund der Verletzungen") +
        " bewusstlos und setzt zwei Runden aus.",
    );
  }
}
