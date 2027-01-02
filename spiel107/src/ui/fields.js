(() => {
  const kinds = {
    normal: ["#eee0bd", ""],
    event: ["#e9ac48", "!"],
    building: ["#65b6ad", "⌂"],
    cache: ["#9bc85d", "▣"],
    person: ["#85b9e8", "♟"],
    escape: ["#bd9ae5", "⚑"],
    start: ["#f4d45c", "✚"],
  };
  function refresh948c() {
    for (const n of nodes) {
      const g = $("f" + n.id);
      if (!g) continue;
      const k =
        n.id === 0
          ? "start"
          : [5, 174, 106].includes(n.id)
            ? exitUnlocked1051(n.id)
              ? "escape"
              : buildings[n.id]
                ? "building"
                : n.id === 174 && events[174] && eventOpen1050e(players[current], 174)
                  ? "event"
                  : "normal"
            : buildings[n.id]
              ? "building"
              : specialTypes[n.id] || (events[n.id] && !searched.includes(n.id) ? "event" : "normal");
      const [color, symbol] = kinds[k] || kinds.normal;
      g.dataset.kind948c = k;
      g.style.setProperty("--field948c", color);
      g.classList.toggle("hasSymbol948c", !!symbol);
      let t = g.querySelector(".symbol948c");
      if (symbol) {
        if (!t)
          t = el(
            "text",
            { class: "symbol948c", "text-anchor": "middle", y: -4, "aria-hidden": "true" },
            g,
          );
        t.textContent = symbol;
      } else if (t) t.remove();
    }
  }
  const r = render;
  render = function (...args) {
    const result = r(...args);
    refresh948c();
    const hint = $("moveHint948a");
    if (hint) hint.textContent = remaining + " Schritte übrig · Markiertes Zielfeld antippen";
    return result;
  };
  const a = apply63;
  apply63 = function (...args) {
    const result = a(...args);
    refresh948c();
    return result;
  };
  refresh948c();
})();
