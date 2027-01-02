function itemMenu933(p, i) {
  if (
    busy ||
    p !== players[current] ||
    p.down ||
    p.escaped ||
    p.dead949 ||
    (phase === "fight" && campaign.duel1048b?.pending) ||
    !["roll", "done", "fight"].includes(phase)
  )
    return;
  let item = p.inv[i];
  if (!item) return;
  let actions = [],
    combatNow = phase === "fight";
  function finish() {
    if (combatNow) fight("item");
    else render();
    persist();
  }
  function remove() {
    p.inv.splice(i, 1);
    if (p.held === item) p.held = null;
    p.weapon = weapons[p.held] ? p.held : "Fäuste";
  }
  function canRemove() {
    if (p.inv[i] !== item || p !== players[current] || p.down || p.escaped) return false;
    let rest = p.inv.filter((_, j) => j !== i);
    return (
      rest.length <=
      (p.test1015 ? 40 : rest.includes("Großer Rucksack") ? 16 : rest.includes("Rucksack") ? 12 : 8)
    );
  }
  if (weapons[item] || item === "Taschenlampe")
    actions.push([
      p.held === item ? "Hand leeren" : "Ausrüsten",
      () => {
        if (busy || p !== players[current] || p.inv[i] !== item || (combatNow && phase !== "fight"))
          return;
        p.held = p.held === item ? null : item;
        p.weapon = weapons[p.held] ? p.held : "Fäuste";
        log(p.name + " wechselt Ausrüstung");
        finish();
      },
    ]);
  let effects = Catalog.read("inventory.effects");
  if (effects[item])
    actions.push([
      combatNow ? "Benutzen · Kampfaktion" : "Benutzen",
      () => {
        if (busy || p !== players[current] || p.inv[i] !== item || (combatNow && phase !== "fight"))
          return;
        effects[item]();
        remove();
        log(p.name + " benutzt " + item);
        finish();
      },
    ]);
  if (item === "Handy" && !combatNow)
    actions.push([
      "Handy öffnen",
      () => {
        $("mobilePanel96").hidden = false;
        $("phone").hidden = true;
        showPhone();
      },
    ]);
  if (!combatNow && canRemove() && item !== "Handy") {
    actions.push([
      "Ablegen",
      () => {
        if (!canRemove()) return;
        remove();
        (ground[p.pos] ??= []).push(item);
        finish();
      },
    ]);
    let mates = players.filter(
      (v) =>
        v !== p &&
        !v.z &&
        !v.down &&
        !v.escaped &&
        v.pos === p.pos &&
        !!v.inside === !!p.inside &&
        v.inv.length < capacity(v),
    );
    if (mates.length)
      actions.push([
        "Weitergeben",
        () =>
          sceneCard("Weitergeben: " + item, "Wähle einen Mitspieler.", item, [
            ...mates.map((v) => [
              v.name,
              () => {
                if (
                  !canRemove() ||
                  v.down ||
                  v.escaped ||
                  v.pos !== p.pos ||
                  !!v.inside !== !!p.inside ||
                  v.inv.length >= capacity(v)
                )
                  return;
                remove();
                v.inv.push(item);
                finish();
              },
            ]),
            ["Zurück", () => itemMenu933(p, i)],
          ]),
      ]);
  }
  actions.push(["Schließen", () => {}]);
  sceneCard(
    item,
    window.itemDescription1060(item) + (p.held === item ? " · Ausgerüstet" : ""),
    item,
    actions,
  );
  $("sceneArt").innerHTML = itemGraphic917(item);
}
(() => {
  const b =
    [...$("mobileButtons96").querySelectorAll("button")].find(
      (x) =>
        x.textContent === "Aktionen" ||
        x.title === "Aktionen" ||
        x.getAttribute("aria-label") === "Aktionen",
    ) || $("mobileButtons96").lastElementChild;
  const old = render;
  function available() {
    let p = players[current];
    return (
      p &&
      !p.down &&
      !p.escaped &&
      !p.z &&
      ((["roll", "done"].includes(phase) &&
        (buildings[p.pos] || window.npcAt933?.().length || ground[p.pos]?.length)) ||
        phase === "event")
    );
  }
  render = function () {
    old();
    b.classList.toggle("action933", !!available());
  };
  const click = b.onclick;
  b.onclick = () => {
    if (busy) return;
    let p = players[current];
    if (!p) return;
    if (phase === "event") {
      showArrival();
      return;
    }
    if (["roll", "done"].includes(phase) && buildings[p.pos]) {
      buildingCard83();
      return;
    }
    if (click) click.call(b);
  };
  const end = endTurn;
  endTurn = function () {
    let before = round + ":" + current;
    end();
    let p = players[current];
  };
})();
