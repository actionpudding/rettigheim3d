(() => {
  const old = render;
  render = function (...args) {
    const r = old(...args),
      q = $("actions");
    q.classList.toggle("combat1050e", phase === "fight");
    if (phase === "fight") {
      const bar = $("combat999"),
        item = bar?.querySelectorAll("button")[1];
      if (item) {
        const pending = campaign.duel1048b?.pending;
        item.disabled = !!pending || busy;
        q.insertBefore(item, q.querySelectorAll("button")[1] || null);
      }
      const msg = $("fightMessage");
      if (msg) msg.textContent = campaign.fightMessage1050e || "Ein Zombie versperrt den Weg.";
    }
    return r;
  };
})();
