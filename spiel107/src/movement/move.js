function roll() {
  if (phase !== "roll" || busy) return;
  animateDie(6, (w) => {
    remaining = w;
    phase = "move";
    log("W6: " + remaining);
    render();
  });
}
function move(id) {
  if (busy || phase !== "move" || !nodeById[players[current].pos].adj.has(id)) return;
  let p = players[current];
  p.inside = false;
  p.pos = id;
  Exploration.visit(p,id);
  remaining--;
  window.fx1002?.("step");
  detect1048();
  if (!encounter() && remaining === 0)
    phase = !p.z && events[id] && eventOpen1050e(p, id) ? "event" : "done";
  render();
  if (remaining === 0 && phase !== "fight") showArrival();
}
