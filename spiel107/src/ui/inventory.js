function showLoot(p, item, mode = "found") {
  tone7(660, 0.25);
  const popup = $("lootPopup");
  $("lootTitle").textContent =
    mode === "ground"
      ? "Gegenstand gefunden"
      : mode === "gift"
        ? "Gegenstand erhalten"
        : mode === "pickup"
          ? "Gegenstand aufgehoben"
          : "Gegenstand gefunden";
  $("lootWho").textContent = p.name + " · Feld " + fmt(p.pos);
  $("lootArt").innerHTML = itemGraphic917(item);
  $("lootName").textContent = item;
  let info = weapons[item]
    ? weapons[item][0] + " Grundschaden · " + weapons[item][1] + " % Energie pro Angriff"
    : {
        Verband: "+10 Gesundheit",
        Verbandskasten: "+30 Gesundheit",
        Medikamente: "−20 Infektion",
        "Energy-Drink": "+25 Energie",
        Rucksack: "12 Inventarplätze",
        "Großer Rucksack": "16 Inventarplätze",
        Werkzeugkasten: "Werkzeug für Reparaturen",
        Benzinkanister: "Treibstoff",
        Handy: "Nachrichten und Missionen",
      }[item] || "Ausrüstung";
  $("lootInfo").textContent =
    info +
    " · " +
    (mode === "ground"
      ? "Inventar voll – liegt am Boden"
      : "Im Inventar: " + p.inv.length + "/" + capacity(p));
  popup.hidden = false;
  $("lootClose").focus();
}
function closeLoot() {
  $("lootPopup").hidden = true;
}
function itemGraphic917(item) {
  return window.RTGItemArt.graphic(item);
}
function renderCharacter(p) {
  document.body.classList.add("playing");
  let c = $("characterCard");
  c.replaceChildren();
  if (p.held === undefined) p.held = p.inv.includes(p.weapon) ? p.weapon : null;
  else if (!p.inv.includes(p.held)) p.held = null;
  if (p.held && !weapons[p.held] && p.held !== "Taschenlampe") p.held = null;
  p.weapon = weapons[p.held] ? p.held : "Fäuste";
  let h = document.createElement("h2");
  h.textContent = p.name;
  const pawnColor1047 = colors[players.indexOf(p)] || colors[current];
  h.style.setProperty("background", pawnColor1047, "important");
  h.style.setProperty(
    "color",
    ["#1976d2", "#8e44ad"].includes(pawnColor1047) ? "#ffffff" : "#151515",
    "important",
  );
  h.style.setProperty("text-shadow", "none", "important");
  c.append(h);
  let portrait = document.createElement("div");
  portrait.className = "portrait62";
  portrait.innerHTML = portrait7(p);
  c.append(portrait);
  for (let [label, val, color] of [
    ["Gesundheit", p.hp, "#a04438"],
    ["Infektion", p.inf, "#748b47"],
    ["Energie", p.en, "#b18b36"],
  ]) {
    let row = document.createElement("div");
    row.className = "stat62";
    row.textContent = { Gesundheit: "♥", Infektion: "☣", Energie: "ϟ" }[label] + " " + val + "%";
    row.title = label;
    row.setAttribute("aria-label", label + " " + val + " Prozent");
    let bar = document.createElement("progress");
    bar.max = 100;
    bar.value = val;
    bar.style.accentColor = color;
    row.append(bar);
    c.append(row);
  }
  let at = document.createElement("div");
  at.className = "attrs62";
  p.a.forEach((v, i) => {
    let e = document.createElement("span");
    e.textContent = ["STR", "GES", "INT", "AUS", "CHA"][i] + " " + v;
    at.append(e);
  });
  c.append(at);
  let held = document.createElement("div");
  held.className = "held62";
  held.textContent = "Hand: " + (p.held || "Fäuste");
  c.append(held);
  if (p.z || p.down || p.escaped || phase === "over") return;
  let inv = document.createElement("div");
  inv.className = "slots62";
  c.append(inv);
  let ready = ["roll", "done", "fight"].includes(phase);
  p.inv.forEach((item, i) => {
    let b = document.createElement("button");
    b.innerHTML = itemGraphic917(item);
    b.title = item;
    b.dataset.kind994 = kind994(item);
    b.setAttribute("aria-label", item + (p.held === item ? " – ausgerüstet" : ""));
    b.classList.toggle("selected62", p.held === item && p.inv.indexOf(item) === i);
    b.onclick = () => itemMenu933(p, i);
    inv.append(b);
  });
  for (let i = p.inv.length; i < capacity(p); i++) {
    let e = document.createElement("span");
    e.className = "empty62";
    inv.append(e);
  }
}
