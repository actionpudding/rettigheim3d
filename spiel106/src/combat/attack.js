function attack1048(p, z) {
  let w = die(20);
  if (w <= Odds.missThrough) {
    log("Zombie verfehlt.");
    return;
  }
  if (Math.random() < attr49(p, 1) * Odds.dodgePerPoint) {
    log(p.name + ": ausgewichen.");
    return;
  }
  let d = Balance.biteDamage[z.type] * (players.length === 1 ? Balance.soloDamage : 1) * (w === 20 ? Balance.criticalFactor : 1);
  p.hp = cap(p.hp - d);
  p.inf = cap(p.inf + Balance.infection[z.type]);
  log(p.name + ": " + (w === 20 ? "Kritischer Treffer" : "Zombie-Biss") + " −" + d + " HP");
  turnZombie(p);
}
