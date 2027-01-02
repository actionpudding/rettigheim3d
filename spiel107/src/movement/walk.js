(() => {
  let walking = false,
    routes = new Map(),
    goals = [];
  const target = document.createElement("div");
  target.id = "targets927";
  target.hidden = true;
  $("mobileDock96").append(target);
  function plan(start, budget) {
    const paths = new Map([[start, []]]),
      q = [start];
    for (let i = 0; i < q.length; i++) {
      let id = q[i],
        path = paths.get(id);
      if (path.length >= budget) continue;
      for (let n of nodeById[id].adj)
        if (!paths.has(n)) {
          paths.set(n, [...path, n]);
          q.push(n);
        }
    }
    paths.delete(start);
    return paths;
  }
  const oldRender = render,
    oldMove = move;
  render = function () {
    const active = phase === "move" && players.length && !document.body.classList.contains("editing63");
    const changed = document.body.classList.toggle("moving927", !!active);
    if (changed) lastCamera = "";
    oldRender();
    document
      .querySelectorAll(".route927,.goal927")
      .forEach((e) => e.classList.remove("route927", "goal927"));
    target.replaceChildren();
    target.hidden = !active || walking;
    if (!active) {
      routes = new Map();
      goals = [];
      return;
    }
    $("mobilePanel96").hidden = true;
    $("choices").replaceChildren();
    document.querySelectorAll(".next").forEach((e) => e.classList.remove("next"));
    routes = plan(players[current].pos, remaining);
    goals = [...routes]
      .filter(
        ([id, path]) =>
          path.length === remaining ||
          (!buildings[id] && events[id] && eventOpen1050e(players[current], id)) ||
          ![...nodeById[id].adj].some((n) => routes.get(n)?.length === path.length + 1),
      )
      .map(([id]) => id);
    for (let id of routes.keys()) $("f" + id).classList.add("route927");
    for (let id of goals) {
      $("f" + id).classList.add("goal927");
      btn(target, fmt(id), () => move(id));
    }
    if (!walking) {
      let pts = [nodeById[players[current].pos], ...[...routes.keys()].map((id) => nodeById[id])],
        xs = pts.map((n) => n.x),
        ys = pts.map((n) => n.y),
        x = (Math.min(...xs) + Math.max(...xs)) / 2,
        y = (Math.min(...ys) + Math.max(...ys)) / 2,
        ratio = map.clientWidth / Math.max(1, map.clientHeight),
        w = Math.max(
          150,
          Math.max(...xs) - Math.min(...xs) + 90,
          (Math.max(...ys) - Math.min(...ys) + 90) * ratio,
        );
      if (ratio > 0 && (changed || $("follow").checked))
        setView([x - w / 2, y - w / ratio / 2, w, w / ratio]);
    }
  };
  // Both navigators share the same single-edge function and input lock.
  const street = createStreetWalk({
    step: oldMove,
    route: (id) => routes.get(id)?.slice(),
    locked: () => walking,
    lock: (value) => { walking = value; target.hidden = true; }
  });
  window.StreetWalk = street;
  move = function (id) {
    if(!rtgTesting)return; // Only the validated Ego ride may call oldMove.
    if (walking || busy || phase !== "move" || !routes.has(id)) return;
    const path = routes.get(id).slice();
    window.resumeRoute934 = null;
    walking = true;
    target.hidden = true;
    let i = 0;
    function step() {
      // The player entered street view while a tabletop route was queued.
      // Keep the last completed edge and hand the next choice to them.
      if (i > 0 && phase === "move" && window.RTG3D?.streetActive()) {
        walking = false;
        street.takeOver();
        return;
      }
      if (phase !== "move" || i >= path.length) {
        walking = false;
        if (phase === "move") {
          remaining = 0;
          let p = players[current];
          phase =
            !p.z && events[p.pos] && !buildings[p.pos] && eventOpen1050e(p, p.pos) ? "event" : "done";
          render();
          showArrival();
        }
        return;
      }
      oldMove(path[i++]);
      if (
        phase !== "fight" &&
        (i >= path.length || remaining === 0) &&
        $("scenePopup").hidden &&
        window.npcMeet933?.()
      ) {
        walking = false;
        render();
        return;
      }
      if (phase !== "move") {
        walking = false;
        if (phase === "fight" && i < path.length && remaining > 0) {
          const owner = players[current];
          window.resumeRoute934 = () => {
            window.resumeRoute934 = null;
            if (phase !== "move" || players[current] !== owner) return;
            walking = true;
            target.hidden = true;
            setTimeout(step, 320);
          };
        }
        return;
      }
      setTimeout(step, 320);
    }
    step();
  };
})();
