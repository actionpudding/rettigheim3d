const turnHooks1065a = [];
function afterTurn1065a(fn) {
  turnHooks1065a.push(fn);
}
function endTurn() {
  if (phase !== "done" || busy || !players.length) return;
  const before = round;
  advanceTurnCore1038();
  for (const fn of turnHooks1065a)
    try {
      fn(before);
    } catch (error) {
      console.error("Zugfolge V1.065a", error);
    }
  persist();
}
function advanceTurnCore1038() {
  if (phase !== "done" || busy) return;
  $("phone").hidden = true;
  current = (current + 1) % players.length;
  if (current === 0) {
    round++;
    for (let p of players) {
      turnZombie(p);
      if (!p.z && !p.down && !p.escaped) {
        if (p.inf >= 75) p.hp = cap(p.hp - (5 * minutes1055()) / 30);
        if (p.inf >= 50) p.en = cap(p.en - (5 * minutes1055()) / 30);
        turnZombie(p);
        if (p.down) continue;
        p.inf = cap(p.inf - ((p.rest1048 ? 5 : 2) * minutes1055()) / 30);
        p.rest1048 = false;
        turnZombie(p);
      }
    }
    if (tc1016()?.freeze || round < maxRounds1055()) {
      detect1048();
      campaign.walkCredit1055 = (campaign.walkCredit1055 || 0) + (minutes1055() / 90) * activity1055();
      while (campaign.walkCredit1055 >= 1) {
        campaign.walkCredit1055 -= 1;
        for (let z of zombies.filter((z) => z.hp > 0)) walk1048(z);
      }
      refill1058();
      warn1058();
    }
  }
  turnZombie(players[current]);
  phase =
    (!tc1016()?.freeze && round >= maxRounds1055()) || players.every((p) => p.escaped) ? "over" : "roll";
  if (phase === "over") log("Kampagne beendet: " + campaign.escaped.join(", ") + " entkommen.");
  if (phase === "roll" && players[current].down && round >= players[current].wakeRound) {
    let p = players[current];
    p.down = false;
    p.pos = 0;
    Exploration.visit(p,p.pos);
    p.hp = 100;
    p.inf = 0;
    p.en = Balance.respawnEnergy;
    p.inside = true;
    p.wakeNotice = true;
    p.protect1048 = round + 1;
  }
  if (
    phase === "roll" &&
    (players[current].escaped ||
      (players[current].down && round < players[current].wakeRound) ||
      players[current].skip949 > 0)
  ) {
    if (players[current].skip949 > 0) players[current].skip949--;
    phase = "done";
    return advanceTurnCore1038();
  }
  render();
}
