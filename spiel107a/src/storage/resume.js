let saved92 = false;
try {
  saved92 = !!JSON.parse(rtgStorage().getItem("rettigheim3d-v107a-rettigheim-game-v1029") || "null")
    ?.players?.length;
} catch (e) {}
$("resume92").hidden = !saved92;
function resume92() {
  try {
    let s = JSON.parse(rtgStorage().getItem("rettigheim3d-v107a-rettigheim-game-v1029") || "null");
    if (s?.players?.length) {
      ({ players, current, remaining, phase, round, zombies, searched, historyLog, combat } = s);
      Object.keys(events).forEach((k) => delete events[k]);
      Object.assign(events, s.events);
      if (s.buildings) buildings = s.buildings;
      if (s.ground) ground = s.ground;
      if (s.campaign) campaign = s.campaign;
      Object.entries(custom63).forEach(([id, c]) => apply63(id, c));
      for (let n of nodes) $("f" + n.id).classList.toggle("event", !!events[n.id]);
      $("menu92").hidden = true;
      $("setup").hidden = true;
      $("game").hidden = false;
      let h = historyLog.slice();
      historyLog = [];
      h.reverse().forEach(log);
      render();
      Exploration.restore();
      persist();
      if (players[current]?.escaped && phase !== "over") window.continueEscape1038?.();
    }
  } catch (e) {
    console.warn(e);
  }
}
