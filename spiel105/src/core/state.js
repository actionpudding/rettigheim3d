const attrs = Catalog.read("main.attrs"),
  colors = ["#e53935", "#1976d2", "#38a64a", "#8e44ad", "#ff9800"];
const $ = (id) => document.getElementById(id);
let players = [],
  current = 0,
  remaining = 0,
  phase = "setup",
  previous = null,
  pending = null;
const nodes = Catalog.read("legacyMap.nodes").map((n) => ({ ...n, adj: new Set(n.adj) })),
  streets = [];
const nodeById = Object.fromEntries(nodes.map((n) => [n.id, n]));
const oldEvents = Catalog.read("main.oldEvents");
const events = Catalog.read("main.events");
const specialTypes = Catalog.read("main.specialTypes");
const fmt = (n) => String(n).padStart(3, "0");
const ns = "http://www.w3.org/2000/svg";
function el(tag, props, parent) {
  let e = document.createElementNS(ns, tag);
  for (let k in props) e.setAttribute(k, props[k]);
  parent.append(e);
  return e;
}
for (let n of nodes) {
  for (let q of n.adj)
    if (q > n.id)
      el(
        "line",
        {
          x1: n.x,
          y1: n.y,
          x2: nodeById[q].x,
          y2: nodeById[q].y,
          stroke: "#f9e3ad",
          "stroke-width": 5,
          opacity: 0,
        },
        $("paths"),
      );
  let g = el(
    "g",
    {
      class: "field " + (n.id === 0 ? "start" : events[n.id] ? "event" : ""),
      id: "f" + n.id,
      transform: `translate(${n.x} ${n.y})`,
    },
    $("fields"),
  );
  el("circle", { r: n.id === 0 ? 17 : 11 }, g);
  el("text", { "text-anchor": "middle", y: 3 }, g).textContent = fmt(n.id);
  el("title", {}, g).textContent = fmt(n.id) + " · " + n.street;
  g.onclick = () => {
    if (!$("gm").hidden) {
      $("gmField").value = n.id;
      loadEvent();
    } else move(n.id);
  };
}

let buildings = Catalog.read("main.buildings"),
  ground = {};
Object.assign(buildings, Catalog.read("buildings.osm"));
Object.assign(buildings, {
  43: { name: "Volksbank SB-Filiale Rettigheim", kind: "home", osm: true, address: "" },
  49: { name: "Ursula", kind: "home", osm: true, address: "Rotenberger Straße 4" },
  20: { name: "Bäckerei Notheis", kind: "home", osm: true, address: "Malscher Straße 3" },
  53: { name: "Deutsche Post Filiale 404", kind: "home", osm: true, address: "" },
  14: { name: "Art of hair", kind: "home", osm: true, address: "" },
  73: { name: "Gemeindezentrum St. Nikolaus", kind: "home", osm: true, address: "" },
  74: { name: "Klines Lagerhaus", kind: "home", osm: true, address: "Malscher Straße 14" },
  106: { name: "Festplatz", kind: "home", osm: true, address: "" },
  37: { name: "Trödelkeller", kind: "home", osm: true, address: "Rotenberger Straße 22" },
  92: { name: "Grundschule", kind: "home", osm: true, address: "" },
});
let campaign = {
  stage: 0,
  car: false,
  fuel: false,
  key: false,
  forest: false,
  rescue: null,
  escaped: [],
};
let round = 0,
  zombies = [],
  searched = [],
  historyLog = [],
  combat = null;
const weapons = Catalog.read("main.weapons");
const loot = Catalog.read("main.loot");
const die = (n) => 1 + Math.floor(Math.random() * n);
const cap = (x) => Math.max(0, Math.min(100, x));
