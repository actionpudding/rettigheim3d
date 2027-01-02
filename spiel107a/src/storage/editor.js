const defaults63 = JSON.parse(JSON.stringify({ events, buildings, specialTypes }));
const illustrated99 = Catalog.read("main.illustrated99");
let custom63 = {},
  editorImage = "",
  imageBusy63 = false;
const allowed63 = [
  ...new Set([
    ...loot,
    ...Object.keys(weapons).filter((x) => x !== "Fäuste"),
    "Großer Rucksack",
    "Werkzeugkasten",
    "Benzinkanister",
    "Handy",
  ]),
];
for (let item of allowed63) {
  let o = document.createElement("option");
  o.value = o.textContent = item;
  $("gmLoot").append(o);
}
function preview63() {
  let e = $("gmPreview");
  e.hidden = !editorImage;
  if (editorImage) e.src = editorImage;
  else e.removeAttribute("src");
}
function loadEvent() {
  let id = +$("gmField").value,
    c = custom63[id],
    t = specialTypes[id];
  $("gmType").value = c?.type || (buildings[id] ? "building" : t || (events[id] ? "event" : "normal"));
  $("gmText").value = c?.name || buildings[id]?.name || events[id]?.[0] || "";
  $("gmDesc").value = c?.desc || "";
  $("gmAttr").value = c?.attr ?? (t === "cache" ? 1 : t === "person" ? 4 : t === "obstacle" ? 0 : -1);
  $("gmTarget").value = c?.target ?? (t === "cache" ? 8 : 12);
  $("gmLoot").value = c?.loot || "";
  $("gmDamage").value = c?.damage ?? (t === "obstacle" ? 10 : 0);
  loadOptions72(c?.options || []);
  editorImage = c?.image || "";
  $("gmImage").value = "";
  preview63();
}
$("gmImage").onchange = async () => {
  let f = $("gmImage").files[0];
  if (!f) return;
  let id = $("gmField").value;
  imageBusy63 = true;
  let url = URL.createObjectURL(f);
  try {
    let im = new Image();
    im.src = url;
    await im.decode();
    let c = document.createElement("canvas"),
      scale = Math.min(1, 800 / Math.max(im.width, im.height));
    c.width = Math.max(1, Math.round(im.width * scale));
    c.height = Math.max(1, Math.round(im.height * scale));
    c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
    if (id === $("gmField").value) {
      editorImage = c.toDataURL("image/jpeg", 0.72);
      preview63();
    }
  } catch (e) {
    $("gmMsg").textContent = "Bild konnte nicht geöffnet werden.";
  } finally {
    URL.revokeObjectURL(url);
    imageBusy63 = false;
  }
};
function apply63(id, c) {
  if (c.type === "obstacle") {
    c.type = "normal";
    c.name = nodeById[id].street;
    c.options = [];
  }
  let old = buildings[id];
  delete events[id];
  delete specialTypes[id];
  delete buildings[id];
  if (c.type === "building")
    buildings[id] = {
      name: c.name,
      kind: defaults63.buildings[id]?.kind || "home",
      wall: old?.wall || 0,
      searched: old?.searched || false,
    };
  else if (c.type !== "normal") {
    events[id] = [c.name, c.attr];
    if (c.type !== "event") specialTypes[id] = c.type;
  }
  let g = $("f" + id);
  for (let t of ["event", "building", "cache", "person", "obstacle"])
    g.classList.toggle(t, t === c.type);
  g.querySelector("title").textContent = fmt(+id) + " · " + (c.name || nodeById[id].street);
}
function store63(next) {
  try {
    rtgStorage().setItem("rettigheim3d-v107a-rettigheim-editor-v1029", JSON.stringify(next));
    return true;
  } catch (e) {
    $("gmMsg").textContent = "Speicher voll oder nicht verfügbar. Bitte Bilder verkleinern.";
    return false;
  }
}
function saveEvent() {
  if (imageBusy63) return;
  let id = +$("gmField").value,
    type = $("gmType").value;
  if ([0, 5, 67, 107, 174].includes(id) && type !== (defaults63.buildings[id] ? "building" : "event")) {
    $("gmMsg").textContent = "Missionsfeld: Feldtyp bleibt geschützt.";
    return;
  }
  let c = {
    type,
    name: $("gmText").value.trim() || nodeById[id].street,
    desc: $("gmDesc").value,
    attr: +$("gmAttr").value,
    target: Math.max(1, Math.min(30, +$("gmTarget").value || 12)),
    loot: $("gmLoot").value,
    damage: Math.max(0, Math.min(100, +$("gmDamage").value || 0)),
    image: editorImage,
    options: readOptions72(),
  };
  if (!validOptions72(c.options)) {
    $("gmMsg").textContent = "Bitte alle Entscheidungen benennen.";
    return;
  }
  let next = { ...custom63, [id]: c };
  if (!store63(next)) return;
  custom63 = next;
  apply63(id, c);
  if (players.length) render();
  $("gmMsg").textContent = "Feld " + fmt(id) + " gespeichert.";
}
function reset63(id) {
  let b = defaults63.buildings[id],
    e = defaults63.events[id];
  apply63(id, {
    type: b ? "building" : defaults63.specialTypes[id] || (e ? "event" : "normal"),
    name: b?.name || e?.[0] || nodeById[id].street,
    attr: e?.[1] ?? -1,
  });
  if (e) events[id] = e.slice();
}
function deleteEvent() {
  let id = +$("gmField").value,
    next = { ...custom63 };
  delete next[id];
  if (!store63(next)) return;
  custom63 = next;
  reset63(id);
  loadEvent();
  if (players.length) render();
  $("gmMsg").textContent = "Standardfeld wiederhergestellt.";
}
function export63() {
  let u = URL.createObjectURL(
    new Blob([JSON.stringify({ version: 1, fields: custom63 })], { type: "application/json" }),
  );
  let a = document.createElement("a");
  a.href = u;
  a.download = "Rettigheim-Kampagne.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(u), 3000);
}
$("gmImport").onchange = async () => {
  try {
    let f = $("gmImport").files[0];
    if (!f) return;
    let d = JSON.parse(await f.text());
    if (d.version !== 1 || !d.fields || typeof d.fields !== "object" || Array.isArray(d.fields))
      throw Error();
    for (let [id, c] of Object.entries(d.fields)) {
      if (
        !/^\d+$/.test(id) ||
        !nodeById[id] ||
        !c ||
        !["normal", "building", "event", "cache", "person", "obstacle"].includes(c.type) ||
        typeof c.name !== "string" ||
        typeof c.desc !== "string" ||
        !Number.isInteger(c.attr) ||
        c.attr < -1 ||
        c.attr > 4 ||
        !Number.isInteger(c.target) ||
        c.target < 1 ||
        c.target > 30 ||
        !Number.isInteger(c.damage) ||
        c.damage < 0 ||
        c.damage > 100 ||
        !(c.loot === "" || allowed63.includes(c.loot)) ||
        !validOptions72(c.options) ||
        typeof c.image !== "string" ||
        (c.image && !/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(c.image)) ||
        ([0, 5, 67, 107, 174].includes(+id) &&
          c.type !== (defaults63.buildings[id] ? "building" : "event"))
      )
        throw Error();
    }
    if (!confirm("Eigene Felder durch importierte Kampagne ersetzen?")) return;
    if (!store63(d.fields)) return;
    Object.keys(custom63).forEach(reset63);
    custom63 = d.fields;
    Object.entries(custom63).forEach(([id, c]) => apply63(id, c));
    loadEvent();
    if (players.length) render();
    $("gmMsg").textContent = "Kampagne importiert.";
  } catch (e) {
    $("gmMsg").textContent = "Ungültige Kampagnendatei.";
  } finally {
    $("gmImport").value = "";
  }
};
try {
  custom63 = {
    ...illustrated99,
    ...JSON.parse(rtgStorage().getItem("rettigheim3d-v107a-rettigheim-editor-v1029") || "{}"),
  };
  Object.entries(custom63).forEach(([id, c]) => apply63(id, c));
} catch (e) {
  custom63 = { ...illustrated99 };
  Object.entries(custom63).forEach(([id, c]) => apply63(id, c));
}
