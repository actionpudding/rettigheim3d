(() => {
  const old = render;
  render = function (...a) {
    normalize994();
    return old(...a);
  };
  const lootOld = showLoot;
  showLoot = function (p, i, m) {
    lootOld(p, i, m);
    $("lootInfo").textContent =
      itemInfo994(i) +
      " · " +
      (m === "ground" ? "Liegt am Boden" : "Inventar: " + p.inv.length + "/" + capacity(p));
  };
})();
