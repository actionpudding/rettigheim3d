(() => {
  const a = $("sceneActions"),
    t = $("sceneText"),
    card = $("sceneCard");
  const nav = document.createElement("div");
  nav.id = "sceneNav991";
  nav.hidden = true;
  card.append(nav);
  const toggle = document.createElement("button");
  nav.append(toggle);
  let options = false;
  function mode(v) {
    options = v;
    card.classList.toggle("options991", v);
    a.hidden = !v;
    nav.hidden = false;
    toggle.textContent = v ? "Zur Geschichte" : "Zu den Entscheidungen";
    if (v) a.querySelector("button")?.focus({ preventScroll: true });
    else t.focus({ preventScroll: true });
  }
  t.tabIndex = 0;
  toggle.onclick = () => mode(!options);
  const original = sceneCard;
  sceneCard = function (title, description, kind, actions) {
    original(title, description, kind, actions);
    document.querySelectorAll(".page947").forEach((x) => x.remove());
    t.textContent = description;
    a.style.display = "";
    a.hidden = false;
    card.classList.remove("options991");
    nav.hidden = true;
    options = false;
    t.scrollTop = 0;
    for (const b of a.querySelectorAll("button"))
      if (b.textContent === "Entscheidungen anzeigen") b.textContent = "Zu den Entscheidungen";
    if (actions.length >= 4) {
      mode(description === "Was möchtest du tun?");
      if (options) {
        nav.hidden = true;
      }
    }
  };
  const settings = $("settings947kDialog");
  if (settings) {
    const l = document.createElement("label"),
      c = document.createElement("input");
    c.type = "checkbox";
    try {
      c.checked = rtgStorage().getItem("rettigheim3d-v107a-rettigheim-large991") === "1";
    } catch (e) {}
    document.documentElement.classList.toggle("large991", c.checked);
    l.append(c, "Große Schrift");
    settings.prepend(l);
    c.onchange = () => {
      document.documentElement.classList.toggle("large991", c.checked);
      try {
        rtgStorage().setItem("rettigheim3d-v107a-rettigheim-large991", c.checked ? "1" : "0");
      } catch (e) {}
    };
  }
  const resume = $("resume92");
  if (resume && !resume.hidden)
    resume.parentNode.insertBefore(resume, resume.parentNode.querySelector("button"));
  const dock = $("mobileButtons96"),
    panel = $("mobilePanel96");
  function icon(id, label, glyph, fn) {
    const b = document.createElement("button");
    b.id = id;
    b.title = label;
    b.setAttribute("aria-label", label);
    b.textContent = glyph;
    b.onclick = fn;
    dock.prepend(b);
    return b;
  }
  icon("phone991", "Handy", "📱", () => {
    panel.hidden = false;
    $("phone").hidden = true;
    showPhone();
    $("phone").scrollIntoView({ block: "start" });
  });
  icon("inv991", "Inventar", "🎒", () => {
    const p = players[current];
    sceneCard("Inventar", p.inv.length + " / " + capacity(p) + " Plätze belegt", "event", [
      ...p.inv.map((x, i) => [x, () => itemMenu933(p, i)]),
      ["Schließen", () => {}],
    ]);
  });
  const more = $("more");
  more.textContent = "⋯";
  more.title = "Weitere Aktionen und Einstellungen";
  more.setAttribute("aria-label", more.title);
  for (const [id, label] of [
    ["roll", "Würfeln"],
    ["event", "Entscheiden"],
    ["end", "Zug beenden"],
  ]) {
    const b = $(id);
    b.textContent = label;
    b.classList.add("primary991");
  }
  const list = document.createElement("button");
  list.id = "targetList991";
  list.textContent = "Zielfelder";
  list.hidden = true;
  map.append(list);
  const dlg = document.createElement("dialog");
  dlg.id = "targetDialog991";
  document.body.append(dlg);
  list.onclick = () => {
    dlg.replaceChildren();
    const h = document.createElement("h2");
    h.textContent = "Zielfeld wählen";
    dlg.append(h);
    for (const b of $("targets927").querySelectorAll("button")) {
      const c = document.createElement("button");
      c.textContent = b.textContent;
      c.onclick = () => {
        dlg.close();
        b.click();
      };
      dlg.append(c);
    }
    const c = document.createElement("button");
    c.textContent = "Schließen";
    c.onclick = () => dlg.close();
    dlg.append(c);
    dlg.showModal();
  };
  const r = render;
  render = function (...args) {
    const result = r(...args);
    if (!players.length) return result;
    for (const [id, ph] of [
      ["roll", "roll"],
      ["event", "event"],
      ["end", "done"],
    ])
      $(id).hidden = phase !== ph;
    list.hidden = phase !== "move";
    if (phase === "move" && $("follow").checked) {
      const gs = [...document.querySelectorAll("#fields .goal927")];
      let min = Infinity;
      for (let i = 0; i < gs.length; i++)
        for (let j = i + 1; j < gs.length; j++) {
          const x = gs[i].getBoundingClientRect(),
            y = gs[j].getBoundingClientRect();
          min = Math.min(
            min,
            Math.hypot(x.x + x.width / 2 - y.x - y.width / 2, x.y + x.height / 2 - y.y - y.height / 2),
          );
        }
      if (min < 44 && min > 0) {
        const [x, y, w, h] = view,
          f = Math.min(1.25, 44 / min);
        setView([x + (w * (1 - 1 / f)) / 2, y + (h * (1 - 1 / f)) / 2, w / f, h / f]);
      }
    }
    return result;
  };
})();
