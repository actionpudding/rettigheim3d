(() => {
  const eventArt939 = [
    IMAGE1062[73],
    IMAGE1062[74],
    IMAGE1062[75],
    IMAGE1062[76],
    IMAGE1062[77],
    IMAGE1062[78],
    IMAGE1062[79],
    IMAGE1062[80],
    IMAGE1062[81],
    IMAGE1062[82],
    IMAGE1062[83],
    IMAGE1062[84],
    IMAGE1062[85],
    IMAGE1062[86],
    IMAGE1062[87],
    IMAGE1062[88],
    IMAGE1062[89],
    IMAGE1062[77],
    IMAGE1062[90],
    IMAGE1062[91],
    IMAGE1062[92],
    IMAGE1062[93],
    IMAGE1062[94],
    IMAGE1062[95],
    IMAGE1062[96],
    IMAGE1062[97],
    IMAGE1062[98],
    IMAGE1062[99],
    IMAGE1062[100],
    IMAGE1062[101],
  ];
  window.eventArt939 = eventArt939;
  const npcArt939 = {
    Alex: IMAGE1062[73],
    Jana: IMAGE1062[75],
    Adam: IMAGE1062[94],
    Vanessa: IMAGE1062[83],
    Krissi: IMAGE1062[90],
  };
  const meetingArt939 = IMAGE1062[102];
  window.npcArt939 = npcArt939;
  window.meetingArt939 = meetingArt939;
  function art939(src) {
    let im = document.createElement("img");
    im.src = src;
    im.alt = "Ereignisillustration";
    im.className = "art939";
    return im;
  }
  const stories = Catalog.read("encounters.stories");
  const storyLinks932 = Catalog.read("encounters.storyLinks932");
  stories[0] = [
    "Alex: Ersatzteile",
    "Alex meldet sich. Er braucht Unterstützung bei der Suche nach Ersatzteilen und Jana.",
    [
      ["Ersatzteile organisieren", "Alex findet passende Teile.", 0, 0],
      ["Nur nach Jana fragen", "Alex sucht weiter nach Jana.", 0, 0],
      ["Seine Bitte ignorieren", "Alex muss improvisieren.", 0, 0],
    ],
  ];
  stories[2] = [
    "Jana: Notration",
    "Jana meldet Hunger. Ein Vorrat ist in der Nähe, aber die Gruppe braucht ihn ebenfalls.",
    [
      ["Lebensmittel für Jana zurücklegen", "Ihr reserviert eine Portion.", 0, 0],
      ["Vorrat selbst nutzen", "Ihr stärkt euch.", 0, 0],
      ["Jana vertrösten", "Jana ist enttäuscht.", 0, 0],
    ],
  ];
  stories[22] = [
    "Adam: Krisenrabatt",
    "Adam bietet einen späteren Lieferdienst an. Er verlangt einen Gegenstand als Anzahlung.",
    [
      ["Einen Gegenstand anzahlen", "Adam verspricht eine Lieferung.", 0, 0],
      ["Ohne Anzahlung verhandeln", "Adam bleibt beim normalen Preis.", 0, 0],
      ["Adam beleidigen", "Adam kündigt einen Aufpreis an.", 0, 0],
    ],
  ];
  stories[10] = [
    "Vanessa: Hilferuf",
    "Vanessa hilft einem Verletzten und bittet euch, die Umgebung zu sichern.",
    [
      ["Vanessa unterstützen", "Ihr helft bei der Rettung.", 0, 0],
      ["Aus der Ferne warnen", "Vanessa bedankt sich für die Warnung.", 0, 0],
      ["Weitergehen", "Vanessa muss allein helfen.", 0, 0],
    ],
  ];
  stories[18] = [
    "Krissi: Die Tür bleibt zu",
    "Krissi hat Angst und will nicht aus ihrem Versteck. Sie fragt nach Jürgen.",
    [
      ["Sie beruhigen", "Krissi fasst Vertrauen.", 0, 0],
      ["Jürgen suchen versprechen", "Krissi wartet auf Jürgen.", 0, 0],
      ["Sie unter Druck setzen", "Krissi zieht sich zurück.", 0, 0],
    ],
  ];
  stories[11] = [
    "Jürgen: Der Umweg",
    "Jürgen kennt einen möglichen Waldweg, ist aber erschöpft und sucht Krissi.",
    [
      ["Ihm eine Pause ermöglichen", "Jürgen erholt sich.", 0, 0],
      ["Nach dem Weg fragen", "Er beschreibt die Richtung.", 0, 0],
      ["Ihn zum Weiterlaufen drängen", "Jürgen stolpert auf dem Weg.", 0, 0],
    ],
  ];
  let last = -1,
    pending = false;
  const original = endTurn;
  function queue932(id, chosen, eligible) {
    let link = storyLinks932[id],
      a = arc932();
    if (!link) {
      if ([6, 14, 16, 17, 27].includes(id) && chosen === 0)
        a.queue.push({
          due: round + 3,
          n: "Vanessa",
          effect: ["loot", 1, "Ein Überlebender, dem ihr geholfen habt, hat Verbände hinterlassen."],
          who: eligible.map((x) => x.i),
        });
      return;
    }
    let [n, es] = link,
      effect = es[chosen];
    if ((id === 2 && chosen === 0) || (id === 22 && chosen === 0)) {
      let item = id === 2 ? "Lebensmittel" : null;
      let donor = eligible.find(({ p }) => p.inv.some((x) => (item ? x === item : x !== "Handy")));
      if (!donor) {
        effect = ["trust", -1, "Die versprochene Gegenleistung fehlte."];
      } else {
        let idx = donor.p.inv.findIndex((x) => (item ? x === item : x !== "Handy"));
        let removed = donor.p.inv.splice(idx, 1)[0];
        if (donor.p.held === removed) donor.p.held = null;
      }
    }
    a.trust[n] = Math.max(
      -4,
      Math.min(4, (a.trust[n] || 0) + (chosen === 0 ? 1 : chosen === 2 ? -1 : 0)),
    );
    let person = campaign.story925?.people?.[n];
    if (person?.side938) person.side938.lastGroupChoice = chosen;
    a.queue.push({ due: round + 3, n, effect, who: eligible.map((x) => x.i) });
  }

  const humor1053 = Catalog.read("encounters.humor1053");
  function vote() {
    const eligible = players.map((p, i) => ({ p, i })).filter(({ p }) => !p.down && !p.escaped);
    if (!eligible.length) {
      pending = false;
      return;
    }
    const used = (campaign.groupEvents923 ??= []);
    let available = humor1053.map((_, i) => i).filter((i) => !used.includes(i));
    if (!available.length) {
      pending = false;
      return;
    }
    const id = available[die(available.length) - 1],
      [title, desc, options] = humor1053[id];
    const votes = [];
    let index = 0;
    const dialog = document.createElement("dialog");
    dialog.id = "group923";
    dialog.style.cssText =
      "max-width:min(620px,90vw);max-height:90dvh;overflow:auto;background:#ead9b5;color:#30271b;border:5px double #a88b53;border-radius:12px;padding:18px;font-family:Georgia,serif";
    document.body.append(dialog);
    dialog.addEventListener("cancel", (e) => e.preventDefault());
    dialog.showModal();
    function line(tag, t) {
      const e = document.createElement(tag);
      e.textContent = t;
      dialog.append(e);
      return e;
    }
    function button(t, f) {
      const b = line("button", t);
      b.style.cssText = "display:block;width:100%;min-height:44px;margin:9px 0;white-space:normal";
      b.onclick = f;
    }
    function show() {
      dialog.replaceChildren();
      line("h2", title);
      line("p", desc);
      line("h3", eligible[index].p.name + " stimmt ab (" + (index + 1) + "/" + eligible.length + ")");
      options.forEach((o, j) =>
        button(o[0], () => {
          votes.push(j);
          index++;
          if (index < eligible.length) show();
          else resolve();
        }),
      );
    }
    function resolve() {
      const counts = options.map((_, j) => votes.filter((v) => v === j).length),
        max = Math.max(...counts),
        ties = counts.map((n, j) => (n === max ? j : -1)).filter((j) => j >= 0),
        active = eligible.findIndex((v) => v.i === current);
      const chosen = ties.includes(votes[active]) ? votes[active] : ties[0],
        o = options[chosen];
      used.push(id);
      log("Gruppenentscheidung: " + o[0] + " – " + o[1]);
      persist();
      dialog.replaceChildren();
      line("h2", "Die Gruppe hat entschieden");
      line("p", options.map((x, j) => x[0] + ": " + counts[j] + " Stimme(n)").join(" · "));
      line("h3", o[0]);
      line("p", o[1]);
      button("Weiter", () => {
        dialog.close();
        dialog.remove();
        pending = false;
        render();
        if (players[current].down && phase === "roll") {
          phase = "done";
          endTurn();
        }
      });
    }
    show();
  }
  endTurn = function () {
    if (!pending) original();
  };
  afterTurn1065a((before) => {
    if (
      round > before &&
      round >= 3 &&
      round < maxRounds1055() &&
      round !== last &&
      round % 4 === 3 &&
      phase === "roll"
    ) {
      last = round;
      pending = true;
      const scheduled = round;
      let retries = 0;
      const tryVote = () => {
        if (round !== scheduled || phase !== "roll" || !players.some((p) => !p.down && !p.escaped)) {
          pending = false;
          return;
        }
        if (busy || document.querySelector("dialog[open]") || !$("scenePopup").hidden) {
          if (++retries < 40) setTimeout(tryVote, 500);
          else pending = false;
          return;
        }
        try {
          vote();
        } catch (e) {
          pending = false;
          console.error(e);
        }
      };
      setTimeout(tryVote, 750);
    }
  });
})();
