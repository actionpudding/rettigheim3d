(() => {
  const graph = Catalog.read("legacyNetwork.graph");
  const keep = new Set(Object.keys(graph).map(Number));
  for (const n of nodes) {
    if (!keep.has(n.id)) {
      $("f" + n.id).style.display = "none";
      continue;
    }
    n.adj = new Set(graph[n.id]);
  }
  for (let i = nodes.length - 1; i >= 0; i--) if (!keep.has(nodes[i].id)) nodes.splice(i, 1);
  for (const id of [9, 18, 30, 48, 57, 72, 88, 96, 128, 139, 155, 168]) {
    delete buildings[id];
    if (!events[id]) $("f" + id)?.classList.remove("building");
  }
  for (const o of [...$("gmField").options]) if (!keep.has(+o.value)) o.remove();
  const old = render;
  render = function (...args) {
    const result = old(...args);
    if (!players.length) return result;
    const active = phase === "move" && !document.body.classList.contains("editing63"),
      p = players[current],
      d = active ? distances(p.pos) : null;
    for (const n of nodes) {
      const g = $("f" + n.id);
      g.classList.toggle("unreachable1001", !!active && d[n.id] > remaining);
      g.classList.toggle("current1001", n.id === p.pos);
    }
    const h = $("moveHint948a");
    if (h && active) h.textContent = remaining + " Schritte übrig";
    return result;
  };
})();
