for (let id of Object.keys(buildings)) {
  let g = $("f" + id);
  if (g) {
    g.classList.add("building");
    g.querySelector("title").textContent = fmt(+id) + " · " + buildings[id].name;
  }
}
for (let [id, type] of Object.entries(specialTypes)) {
  let g = $("f" + id);
  g.classList.add(type);
  g.querySelector("title").textContent = fmt(+id) + " · " + events[id][0];
}

function validOptions72(a) {
  return (
    a === undefined ||
    (Array.isArray(a) &&
      a.length <= 6 &&
      a.every(
        (o) =>
          o &&
          typeof o.label === "string" &&
          o.label.trim() &&
          typeof o.success === "string" &&
          typeof o.failure === "string" &&
          Number.isInteger(o.attr) &&
          o.attr >= -2 &&
          o.attr <= 4 &&
          Number.isInteger(o.target) &&
          o.target >= 1 &&
          o.target <= 30 &&
          [o.damage, o.energy, o.infection].every((v) => Number.isInteger(v) && v >= 0 && v <= 100) &&
          (o.loot === "" || allowed63.includes(o.loot)),
      ))
  );
}
function addOption72(o = {}) {
  let root = $("gmOptions72");
  if (root.children.length >= 6) return;
  let f = document.createElement("fieldset");
  let fields = [
    ["label", "Handlung", "text"],
    ["attr", "Attribut", "select"],
    ["target", "Zielwert", "number"],
    ["success", "Erfolgstext", "textarea"],
    ["failure", "Misserfolgstext", "textarea"],
    ["loot", "Belohnung bei Erfolg", "loot"],
    ["damage", "Gesundheitsverlust bei Misserfolg", "number"],
    ["energy", "Energieverlust bei Misserfolg", "number"],
    ["infection", "Infektion bei Misserfolg", "number"],
  ];
  for (let [k, label, type] of fields) {
    let l = document.createElement("label");
    l.textContent = label + " ";
    let e = document.createElement(
      type === "textarea" ? "textarea" : type === "select" || type === "loot" ? "select" : "input",
    );
    e.dataset.key = k;
    if (type === "select" || type === "loot") {
      let opts =
        type === "select"
          ? [[-2, "Keine Probe"], [-1, "Nur W20"], ...attrs.map((a, i) => [i, a])]
          : [["", "Keine"], ...allowed63.map((x) => [x, x])];
      for (let [v, t] of opts) e.add(new Option(t, v));
    } else if (type !== "textarea") {
      e.type = type;
      if (type === "number") {
        e.min = k === "target" ? 1 : 0;
        e.max = k === "target" ? 30 : 100;
        e.step = 1;
      }
    }
    e.value = o[k] ?? (k === "attr" ? -2 : k === "target" ? 12 : type === "number" ? 0 : "");
    l.append(e);
    f.append(l);
  }
  btn(f, "Entscheidung entfernen", () => f.remove());
  root.append(f);
}
function loadOptions72(a) {
  $("gmOptions72").replaceChildren();
  a.forEach(addOption72);
}
function readOptions72() {
  return Array.from($("gmOptions72").children, (f) =>
    Object.fromEntries(
      Array.from(f.querySelectorAll("[data-key]"), (e) => [
        e.dataset.key,
        ["attr", "target", "damage", "energy", "infection"].includes(e.dataset.key)
          ? Number(e.value)
          : e.value,
      ]),
    ),
  );
}
function showChoices72(p) {
  let c = custom63[p.pos];
  sceneCard(
    c.name,
    c.desc || "Wie möchtest du handeln?",
    "event",
    c.options.map((o) => [
      o.label +
        " · " +
        (o.attr === -2
          ? "Ohne Probe"
          : (attrs[o.attr] || "W20") +
            " · Ziel " +
            o.target +
            " · Wurf " +
            (o.target - bonus49(p, o.attr) > 20
              ? "unmöglich"
              : Math.max(1, o.target - bonus49(p, o.attr)) + "+")),
      () => choose72(o),
    ]),
  );
}
function choose72(o) {
  if (phase !== "event" || busy) return;
  let p = players[current],
    id = p.pos;
  let finish = (w) => {
    if (phase !== "event" || players[current] !== p || p.pos !== id) return;
    let ok = o.attr === -2 || probe49(p, o.attr, w, o.target),
      item = null;
    let result = (ok ? o.success : o.failure) || (ok ? "Erfolg." : "Misserfolg.");
    if (!ok && missionSearch1064(id)) recordFail1064(id);
    if (
      ok &&
      o.loot &&
      !(
        missionSearch1064(id)?.items.includes(o.loot) &&
        (attempts1064(id) >= 2 || missionHeld1064(missionSearch1064(id)))
      )
    ) {
      if (p.inv.length < capacity(p)) {
        p.inv.push(o.loot);
        item = o.loot;
        result += " · Erhalten: " + item;
      } else {
        (ground[id] ??= []).push(o.loot);
        result += " · Am Boden: " + o.loot;
      }
    }
    if (!ok) {
      p.hp = cap(p.hp - o.damage);
      p.en = cap(p.en - ([0, 1, 3].includes(o.attr) ? cost49(p, o.energy) : o.energy));
      p.inf = cap(p.inf + o.infection);
      result +=
        " · Gesundheit −" + o.damage + " · Energie −" + o.energy + " · Infektion +" + o.infection;
    }
    if (buildings[id]) {
      if (o.attr !== -2) {
        searched.push(id);
        buildings[id].searched = true;
      }
    } else eventFinish1050e(p, id, (ok && o.attr !== -2) || (!ok && o.infection > 0));
    phase = "done";
    log(result);
    render();
    sceneCard(custom63[id].name + (w === null ? "" : " · W20: " + w), result, "event", [
      [
        "Weiter",
        () => {
          if (item) showLoot(p, item);
        },
      ],
    ]);
  };
  if (o.attr === -2) finish(null);
  else animateDie(20, finish);
}
