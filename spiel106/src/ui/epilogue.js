(() => {
  const art = IMAGE1062[109];
  const names = ["Alex", "Jana", "Adam", "Vanessa", "Krissi", "Jürgen"],
    mates = ["Jana", "Alex", "Vanessa", "Adam", "Jürgen", "Krissi"];
  const lines = Catalog.read("epilogue.lines");
  const routes = Catalog.read("epilogue.routes");
  function state() {
    return (campaign.ending941 ??= { shown: false, routes: {}, rescued: [] });
  }
  function show() {
    if (
      window.midnightDue1037?.() ||
      window.autoEnding1030Active ||
      phase !== "over" ||
      !players.length ||
      state().shown ||
      document.querySelector("dialog[open]") ||
      !$("scenePopup").hidden
    )
      return;
    let e = state(),
      won = players.filter((p) => p.escaped && !p.dead949),
      saved = e.rescued,
      all = won.length === players.length && saved.length === 6;
    let pages = [
      {
        title: !won.length
          ? "Die letzte Nacht"
          : all && !e.autoLost1030?.length && !e.forestLost1032?.length
            ? "Gemeinsam überlebt"
            : "Ein bitterer Sieg",
        text:
          won.length +
          " von " +
          players.length +
          " Spielern entkommen. " +
          saved.length +
          " von 6 NPCs gerettet. " +
          (!won.length
            ? "Um Mitternacht endet die Chance auf Flucht."
            : all
              ? "Niemand wurde zurückgelassen."
              : "Nicht alle konnten Rettigheim verlassen."),
        image: all && !e.autoLost1030?.length && !e.forestLost1032?.length ? art : null,
      },
    ];
    for (let p of players) {
      let r = routes[e.routes[players.indexOf(p)]];
      pages.push({
        title:
          p.name +
          " – " +
          (p.dead949 ? "Verstorben" : p.escaped ? r?.[0] || "Entkommen" : "Zurückgeblieben"),
        text: p.dead949
          ? "Dieser Charakter ist endgültig gestorben."
          : p.escaped
            ? e.routes[players.indexOf(p)] === "Auto"
              ? "Du hast Rettigheim verlassen. Die Krankheit brach auf der Fahrt aus."
              : r?.[1] || "Du hast Rettigheim verlassen."
            : "Dein weiteres Schicksal bleibt ungewiss.",
      });
    }
    names.forEach((n, i) => {
      let q = people937()[n] || {},
        rescued = saved.includes(n),
        partner = saved.includes(mates[i]);
      pages.push({
        title: n + " – " + (rescued ? "Gerettet" : "Schicksal ungewiss"),
        text:
          (rescued && e.forestLost1032?.includes(n)
            ? "Nach der Flucht in den Wald ist das Schicksal ungewiss."
            : rescued && e.autoLost1030?.includes(n)
              ? "Die Autoflucht endete in einem Unfall."
              : rescued
                ? lines[i] +
                  " " +
                  (partner ? "Auch " + mates[i] + " ist in Sicherheit." : mates[i] + " fehlt noch.")
                : q.met
                  ? "Die Gruppe hat " + n + " nicht aus Rettigheim mitgenommen."
                  : "Ihr habt " + n + " nie getroffen.") +
          " Nebenmission: " +
          (q.side938?.status || "Offen") +
          ".",
        npc: n,
      });
    });
    let d = document.createElement("dialog");
    d.id = "ending941";
    document.body.append(d);
    d.addEventListener("cancel", (ev) => ev.preventDefault());
    let i = 0;
    function draw() {
      d.replaceChildren();
      let page = pages[i],
        grid = document.createElement("div");
      grid.className = "endingGrid";
      let pic = document.createElement("div");
      if (page.image) {
        let img = document.createElement("img");
        img.src = page.image;
        img.alt = "Gemeinsam überlebt";
        pic.append(img);
      } else if (page.npc && window.endingPortrait941?.(page.npc)) {
        let img = document.createElement("img");
        img.src = window.endingPortrait941(page.npc);
        img.alt = page.npc;
        pic.append(img);
      } else {
        pic.innerHTML = sceneImage("event");
      }
      let body = document.createElement("div"),
        h = document.createElement("h2"),
        t = document.createElement("p"),
        count = document.createElement("small");
      h.textContent = page.title;
      t.textContent = page.text;
      count.textContent = i + 1 + " / " + pages.length;
      body.append(count, h, t);
      if (i > 0)
        btn(body, "Zurück", () => {
          i--;
          draw();
        });
      btn(body, i === pages.length - 1 ? "Abschließen" : "Weiter", () => {
        if (i < pages.length - 1) {
          i++;
          draw();
        } else {
          e.shown = true;
          persist();
          d.close();
          d.remove();
        }
      });
      grid.append(pic, body);
      d.append(grid);
    }
    draw();
    d.showModal();
  }
  const old = storyEnding922;
  storyEnding922 = function (p, route) {
    let e = state();
    e.routes[players.indexOf(p)] = route;
    for (let n of campaign.joined1012 || [])
      if (names.includes(n) && !e.rescued.includes(n)) e.rescued.push(n);
    persist();
    old(p, route);
  }; /* NPC-Auswertungsabspann entfernt V1.062 */
})();
