(() => {
  const ids = ["roll", "more", "mission937", "guide1011", "gear992"],
    [dice, action, book, info, gear] = ids.map($);
  const guideClick = info.onclick,
    gearClick = gear.onclick;
  const svg = (p) =>
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    p +
    "</svg>";
  const dieIcon = svg(
    '<rect x="3" y="3" width="18" height="18" rx="2"/><g fill="currentColor" stroke="none"><circle cx="7" cy="7" r="1.3"/><circle cx="17" cy="7" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="7" cy="17" r="1.3"/><circle cx="17" cy="17" r="1.3"/></g>',
  );
  const arrow = svg('<path d="M4 12h15m-6-6 6 6-6 6"/>'),
    house = svg('<path d="M2 11 12 3l10 8M5 10v11h14V10M10 21v-7h4v7"/>');
  const bookIcon = svg('<path d="M12 5C8 2 4 3 2 4v15c4-2 7-1 10 1 3-2 6-3 10-1V4c-2-1-6-2-10 1v15"/>'),
    infoIcon = svg('<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7v1"/>'),
    gearIcon = svg(
      '<path d="m10 2 4 0 1 3 3 1 3-1 2 4-2 2v3l2 2-2 4-3-1-3 1-1 3h-4l-1-3-3-1-3 1-2-4 2-2v-3L1 9l2-4 3 1 3-1z"/><circle cx="12" cy="12" r="3"/>',
    );
  function flip(front, back) {
    const f = document.createElement("span");
    f.className = "flip1024";
    f.innerHTML = front;
    f.dataset.face = "front";
    f._front = front;
    f._back = back;
    return f;
  }
  const af = flip("<b>!</b>", house),
    df = flip(dieIcon, arrow);
  function face(f, back) {
    const next = back ? "back" : "front";
    if (f.dataset.face === next) return;
    f.dataset.face = next;
    f.innerHTML = back ? f._back : f._front;
    f.classList.remove("turn1026");
    void f.offsetWidth;
    f.classList.add("turn1026");
  }
  function blocked() {
    return (
      busy ||
      !!document.querySelector("dialog[open]") ||
      !$("scenePopup").hidden ||
      !$("lootPopup").hidden
    );
  }
  function valid() {
    const p = players[current];
    return p && !p.down && !p.escaped && !p.z;
  }
  function canEndDown1048a() {
    return (
      phase === "done" &&
      !window.autoEnding1030Active &&
      !!(players[current]?.down || players[current]?.dead949 || players[current]?.escaped)
    );
  }
  function sync() {
    const p = players[current],
      free = !!tc1016()?.free,
      ready = ["roll", "done"].includes(phase),
      atHouse = !!(p && buildings[p.pos]);
    for (const [b, f] of [
      [dice, df],
      [action, af],
    ])
      if (b.firstChild !== f) b.replaceChildren(f);
    for (const [b, markup, label] of [
      [book, bookIcon, "Missionen"],
      [info, infoIcon, "Spielanleitung"],
      [gear, gearIcon, "Optionen"],
    ]) {
      if (b.innerHTML !== markup) b.innerHTML = markup;
      b.title = label;
      b.setAttribute("aria-label", label);
    }
    face(af, atHouse);
    face(df, free || phase === "done" || phase === "move" || phase === "fight" || phase === "event");
    dice.hidden = false;
    dice.disabled = busy || (!valid() && !canEndDown1048a()) || !ready;
    dice.title = phase === "done" || free ? "Zug beenden" : "Würfeln";
    dice.setAttribute("aria-label", dice.title);
    action.title = atHouse ? "Gebäude öffnen" : "Aktionen";
    action.setAttribute("aria-label", action.title);
    action.disabled = false;
    const available =
      valid() &&
      !busy &&
      (phase === "event" ||
        (ready &&
          (atHouse ||
            window.npcAt933?.().length ||
            ground[p.pos]?.length ||
            exitUnlocked1051(p.pos) ||
            [...$("actions").querySelectorAll("button")].some((b) => !b.disabled && !b.hidden))));
    action.disabled = !available;
    action.classList.toggle("glow1024", !!available);
  }
  for (const b of [dice, action, book, info, gear]) b.type = "button";
  dice.onclick = () => {
    if (blocked() || (!valid() && !canEndDown1048a())) return;
    if (phase === "done" || (phase === "roll" && tc1016()?.free)) {
      phase = "done";
      remaining = 0;
      endTurn();
    } else if (phase === "roll") roll();
  };
  action.onclick = () => {
    if (blocked() || !valid()) return;
    const p = players[current];
    if (phase === "event") return showArrival();
    if (["roll", "done"].includes(phase)) {
      if (buildings[p.pos]) return buildingCard83();
      if (window.npcMeet933?.()) return;
      if (exitUnlocked1051(p.pos)) return showArrival();
      if (buildings[p.pos]) return buildingCard83();
    }
    $("mobilePanel96").hidden = !$("mobilePanel96").hidden;
  };
  book.onclick = () => {
    if (!blocked()) open937();
  };
  info.onclick = (e) => {
    if (!blocked()) guideClick?.call(info, e);
  };
  gear.onclick = (e) => {
    if (!blocked()) gearClick?.call(gear, e);
  };
  const arrival = showArrival;
  showArrival = function (...args) {
    if (!$("scenePopup").hidden) return;
    if (valid() && ["roll", "done"].includes(phase) && window.npcMeet933?.()) return;
    return arrival.apply(this, args);
  };
  const old = render;
  render = function (...args) {
    const r = old.apply(this, args);
    sync();
    return r;
  };
  sync();
})();
