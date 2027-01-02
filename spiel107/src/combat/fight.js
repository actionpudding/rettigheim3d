function fleeThreshold934(p) {
  let z = zombies[combat];
  return Math.min(
    15,
    Math.floor(([35, 10, 50][z?.type || 0] + 3 * attr49(p, 3) + (players.length === 1 ? 5 : 0)) / 5),
  );
}
function fight(action) {
  if (busy || phase !== "fight" || !["hit", "flee", "item", "recover"].includes(action)) return;
  const p = players[current],
    z = zombies[combat];
  if (!p || !z || z.hp <= 0) return;
  if (campaign.duel1048b?.pending) return;
  if (action === "hit" && p.en < weapon49(p)[1]) return;
  if (action === "flee" && (p.en < 5 || !safeFlight1051(p).length)) return;
  if (action === "recover" && p.en >= 100) return;
  if (action === "item" || action === "recover") {
    fightResolved(action, 0);
    return;
  }
  animateDie(20, (w) => fightResolved(action, w));
}
function fightResolvedOriginal71(action, w) {
  let p = players[current],
    z = zombies[combat];
  if (!p || !z || z.hp <= 0) return;
  if (action === "hit") {
    strike49(p, z, w);
  }
  if (action === "flee") {
    let opts = safeFlight1051(p);
    if (opts.length && w >= 21 - fleeThreshold934(p)) {
      p.en = cap(p.en - 5);
      p.pos = opts[0];
      Exploration.visit(p,p.pos);
      remaining = 0;
      phase = "done";
      combat = null;
      window.resumeRoute934 = null;
      log("Flucht gelungen!");
      render();
      persist();
      return;
    }
    p.en = cap(p.en - 10);
    log("Flucht gescheitert.");
  }
  if (z.hp > 0) {
    if (!window.helper1048b?.(p, z, action)) attack1048(p, z);
  } else z.dead1048 = round;
  if (z.hp === 0 || p.hp <= 0 || p.inf >= 100) {
    phase = "done";
    combat = null;
    if (p.down) {
      remaining = 0;
      window.resumeRoute934 = null;
    }
  }
  render();
  persist();
}
