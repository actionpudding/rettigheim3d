// Route intentions stay in the host. A renderer can delay a step but never
// supply a position, charge movement points or settle an encounter.
function createStreetWalk({step, route, locked, lock}) {
  const available = () => !busy && phase === "move" && remaining > 0 &&
    !document.querySelector("dialog[open]") && $("scenePopup").hidden && $("lootPopup").hidden;
  const hasEvent = p => !p.z && !buildings[p.pos] && events[p.pos] && eventOpen1050e(p,p.pos);

  function stop() {
    if (locked() || !available()) return;
    const p = players[current];
    remaining = 0;
    phase = hasEvent(p) ? "event" : "done";
    render();
    showArrival();
    persist();
  }

  function arrival(p) {
    if (hasEvent(p)) {
      phase = "event";
      render();
      showArrival();
      persist();
      return true;
    }
    if (window.npcAt933?.().length && window.npcMeet933?.()) {
      render();
      persist();
      return true;
    }
    return false;
  }

  // A combat can outlive a page reload or finish on the last point. Retain
  // only the pending landing, never an automatic continuation of the route.
  function afterFight() {
    const pending = campaign.streetArrival105;
    if (!pending || phase === "fight") return;
    delete campaign.streetArrival105;
    const p = players[current];
    if (pending.player === current && pending.pos === p.pos &&
        !p.down && !p.dead949 && !p.escaped && ["move","done"].includes(phase)) {
      arrival(p);
    }
    persist();
  }

  async function to(id, view) {
    if (locked() || !available()) return;
    const p = players[current], path = route(id);
    if (!path?.length || path.length > remaining) return;
    window.resumeRoute934 = null;
    lock(true);
    try {
      for (const next of path) {
        const from = p.pos;
        if (!view.streetActive || !available() || players[current] !== p ||
            !nodeById[from].adj.has(next)) break;
        // A cancelled or covered animation never commits a pending step.
        if (!await view.ride(from,next)) break;
        if (!available() || players[current] !== p || p.pos !== from ||
            !nodeById[from].adj.has(next)) break;
        step(next);
        if (phase === "fight") {
          campaign.streetArrival105 = {player:current, pos:next};
          persist();
          break;
        }
        persist();
        if (phase !== "move" || !available() || arrival(p)) break;
        if (nodeById[next].adj.size !== 2 || buildings[next] ||
            ground[next]?.length || exitUnlocked1051(next)) break;
      }
    } finally {
      lock(false);
      if (players[current] === p && phase === "move") render();
    }
  }
  function takeOver() {
    if (!arrival(players[current])) {
      render();
      persist();
    }
  }
  return Object.freeze({to, stop, locked, afterFight, takeOver});
}
