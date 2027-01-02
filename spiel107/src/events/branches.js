(() => {
  const stories = Catalog.read("branches.stories"),
    branches = Catalog.read("branches.branches");
  const previous = showArrival;
  function card(p, title, text, actions) {
    sceneCard(title, text, "event", actions);
    $("sceneText").textContent = text;
    window.applyBuildingScene1062a?.(p.pos, title, text);
  }
  function finish(p, id, title, text, item, damage, energy) {
    if (
      phase !== "event" ||
      players[current] !== p ||
      (+id === 174 && (escapeUsed1065(174) || exitUnlocked1051(174)))
    )
      return;
    if (missionSearch1064(+id) && text.startsWith("Misserfolg:")) recordFail1064(+id);
    if (!searched.includes(p.pos)) searched.push(p.pos);
    p.hp = cap(p.hp - damage);
    p.en = cap(p.en + energy);
    let got = false;
    if (item) {
      if (p.inv.length < capacity(p)) {
        p.inv.push(item);
        got = true;
        text += " · Erhalten: " + item;
      } else {
        (ground[p.pos] ??= []).push(item);
        text += " · Am Boden: " + item;
      }
    }
    if (damage) text += " · −" + damage + " Gesundheit";
    if (energy) text += " · " + (energy > 0 ? "+" : "") + energy + " Energie";
    phase = "done";
    log(title + ": " + text);
    render();
    card(p, title, text, [
      [
        "Weiter",
        () => {
          if (got) showLoot(p, item);
        },
      ],
    ]);
  }
  showArrival = function () {
    let p = players[current],
      id = String(p?.pos),
      b = branches[id],
      st = stories[id];
    if (!p || p.z || phase !== "event" || !b || custom63[p.pos]) return previous();
    let title = events[p.pos]?.[0] || "Ereignis";
    let type = specialTypes[p.pos],
      person = type === "person",
      obstacle = type === "obstacle";
    let check = eventCheck(p) || { index: 1, target: 12, value: p.a[1] };
    function probe(alt) {
      let index = alt ? (person ? 4 : 2) : check.index,
        target = alt ? 11 : check.target;
      let value = bonus49(p, index);
      card(
        p,
        title + " – Würfelprobe",
        attrs[index] + " + W20 · Ziel " + target + " · benötigter Wurf " + Math.max(1, target - value),
        [
          [
            "W20 werfen",
            () => {
              if (busy || phase !== "event") return;
              animateDie(20, (w) => {
                let ok = probe49(p, index, w, target);
                let item = ok && !obstacle ? loot[die(loot.length) - 1] : null;
                finish(
                  p,
                  id,
                  title + " · W20: " + w,
                  (ok ? "Erfolg: " : "Misserfolg: ") + (ok ? b[1] : b[2]),
                  item,
                  !ok && !alt && !person ? 10 : 0,
                  alt ? -5 : 0,
                );
              });
            },
          ],
          ["Zurück", choices],
        ],
      );
    }
    function choices() {
      card(p, title, st[0], [
        [st[1], () => probe(false)],
        [b[0] + " · INT/CHA", () => probe(true)],
        ["Weitergehen · ohne Wurf", () => finish(p, id, title, b[3], null, 0, 0)],
      ]);
    }
    card(p, title, st[0], [["Entscheidungen ansehen", choices]]);
  };
})();
