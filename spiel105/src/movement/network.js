(() => {
  const coords = Network.coords,
    edges = Network.edges,
    removed = Network.removed,
    graph = Network.graph;
  for (const n of nodes) {
    if (!coords[n.id]) $("f" + n.id).style.display = "none";
  }
  nodes.splice(0, nodes.length);
  for (const [key, xy] of Object.entries(coords)) {
    const id = +key;
    let n = nodeById[id];
    if (!n) n = nodeById[id] = { id, street: "Weg" };
    [n.x, n.y] = xy;
    n.adj = new Set(graph[id]);
    nodes.push(n);
    let g = $("f" + id);
    if (!g) {
      g = el("g", { class: "field", id: "f" + id }, $("fields"));
      el("circle", { r: 11 }, g);
      el("text", { "text-anchor": "middle", y: 3 }, g).textContent = fmt(id);
      el("title", {}, g).textContent = fmt(id) + " · Weg";
      g.onclick = () => {
        if (!$("gm").hidden) {
          $("gmField").value = id;
          loadEvent();
        } else move(id);
      };
    }
    g.style.display = "";
    g.setAttribute("transform", `translate(${n.x} ${n.y})`);
    if (!g.dataset.kind948c) {
      g.dataset.kind948c = "normal";
      g.style.setProperty("--field948c", "#eee0bd");
    }
  }
  networkSize = undefined;
  networkReady = true;
  for (const o of [...$("gmField").options]) if (!coords[o.value]) o.remove();
  const listed = new Set(Array.from($("gmField").options,o=>+o.value));
  for (const n of nodes)
    if (!listed.has(n.id))
      $("gmField").add(new Option(fmt(n.id), n.id));
  const board = $("board"),
    fields = $("fields");
  const wall = el("g", { id: "wall1027" }, board);
  board.insertBefore(wall, fields);
  for (const [stroke, width, dash] of [
    ["#403e35", 10, ""],
    ["#a8a397", 7, ""],
    ["#514c40", 1.8, "8 5"],
  ])
    el(
      "polyline",
      {
        points: Network.wall,
        fill: "none",
        stroke,
        "stroke-width": width,
        "stroke-dasharray": dash,
        "stroke-linejoin": "round",
      },
      wall,
    );
  const route = el("g", { id: "route1027" }, board);
  board.insertBefore(route, fields);
  const colors = {
    Alex: "#c8a06a",
    Jana: "#c99091",
    Adam: "#83b4a1",
    Vanessa: "#9faad0",
    Krissi: "#bca0ce",
    Jürgen: "#a9b67d",
  };
  function migrate(id) {
    while (removed[id] != null) id = removed[id];
    return id;
  }
  const old = render;
  render = function (...args) {
    for (const p of players) p.pos = migrate(p.pos);
    for (const z of zombies) z.pos = migrate(z.pos);
    const result = old(...args);
    route.replaceChildren();
    if (!players.length) return result;
    const p = players[current],
      active = phase === "move" && !tc1016()?.free,
      d = active ? distances(p.pos) : null;
    for (const n of nodes) {
      const f = $("f" + n.id);
      f.classList.remove("npcGlow1027");
      if (active) {
        f.classList.remove("goal927");
        f.classList.toggle("unreachable1001", !(d[n.id] <= remaining));
        for (const b of n.adj)
          if (
            n.id < b &&
            d[n.id] <= remaining &&
            d[b] <= remaining &&
            Math.min(d[n.id], d[b]) < remaining
          )
            el(
              "path",
              {
                d: edges[n.id + "-" + b],
                fill: "none",
                stroke: "#36a65a",
                "stroke-width": 7,
                "stroke-opacity": 0.72,
                "stroke-linecap": "round",
                "stroke-linejoin": "round",
              },
              route,
            );
      }
    }
    for (const n of window.npcTargets937?.() || []) {
      if (
        (n.met || tc1016()?.npc) &&
        !(campaign.joined1012 || []).includes(n.name) &&
        !(campaign.ending941?.rescued || []).includes(n.name)
      ) {
        const f = $("f" + n.pos);
        if (f) {
          f.style.setProperty("--npc1027", colors[n.name]);
          f.classList.add("npcGlow1027");
        }
      }
    }
    return result;
  };
})();
