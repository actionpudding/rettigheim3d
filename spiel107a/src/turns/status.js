function settlePlayerStatus1066() {
  if (["setup", "over"].includes(phase)) return;
  for (const p of players) {
    if (p.down || p.escaped || p.dead949) continue;
    if (p.hp <= 0 || p.inf >= 100 || p.z) {
      turnZombie(p);
      if (p === players[current] && p.down) {
        phase = "done";
        remaining = 0;
        combat = null;
        window.resumeRoute934 = null;
        delete campaign.duel1048b;
      }
    }
  }
}
(() => {
  const old = render;
  render = function (...args) {
    settlePlayerStatus1066();
    const result = old.apply(this, args);
    if (players.length && phase !== "over") {
      warningStatus1066();
      warn1058();
      lateWarning1066();
    }
    return result;
  };
})();
