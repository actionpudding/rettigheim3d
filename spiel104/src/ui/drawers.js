(() => {
  const main = document.querySelector("main"),
    game = $("game"),
    mapEl = document.querySelector(".map");
  const sections = [...main.children].filter((e) => e.tagName === "SECTION" && !e.id);
  const dock = document.createElement("div");
  dock.id = "mobileDock96";
  dock.innerHTML = '<div id="mobileHeader96"></div><div id="mobileButtons96"></div>';
  main.append(dock);
  const header = $("mobileHeader96"),
    buttons = $("mobileButtons96");
  header.append($("turn"), $("status"));
  buttons.append($("roll"), $("event"), $("end"));
  $("roll").textContent = "W6";
  $("event").textContent = "W20";
  $("end").textContent = "Zug Ende";
  const panel = document.createElement("div");
  panel.id = "mobilePanel96";
  panel.hidden = true;
  panel.innerHTML = '<button id="mobileClose96" type="button">Schließen ×</button>';
  main.append(panel);
  $("mobileClose96").onclick = () => (panel.hidden = true);
  const more = document.createElement("button");
  more.textContent = "Aktionen";
  more.onclick = () => (panel.hidden = !panel.hidden);
  buttons.append(more);
  dock.append($("players"));
  for (const id of ["atmosphere7", "choices", "combatView", "actions", "inventory", "explore", "phone"])
    panel.append($(id));
  for (const e of [...game.querySelectorAll("button")]) panel.append(e);
  sections.forEach((e) => panel.append(e));
  const rotate = document.createElement("div");
  rotate.id = "rotate96";
  rotate.innerHTML = "<h2>Bitte iPhone drehen</h2><p>Rettigheim wird im Querformat gespielt.</p>";
  document.body.append(rotate);
  const originalRender = render;
  render = function () {
    originalRender();
    const c = $("campaignPanel");
    if (c && c.parentNode !== panel) panel.append(c);
    if (phase === "fight") panel.hidden = false;
  };
  const oldToggle = toggleGM;
  toggleGM = function () {
    panel.hidden = true;
    oldToggle();
  };
  let pts = new Map(),
    gesture = null,
    dragged = false;
  const board = $("board");
  board.addEventListener("pointerdown", (e) => {
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pts.size === 1) {
      gesture = { v: [...view], x: e.clientX, y: e.clientY };
      dragged = false;
    } else if (pts.size === 2) {
      let [a, b] = pts.values();
      gesture = {
        v: [...view],
        distance: Math.hypot(a.x - b.x, a.y - b.y),
        x: (a.x + b.x) / 2,
        y: (a.y + b.y) / 2,
      };
      dragged = true;
    }
  });
  board.addEventListener("pointermove", (e) => {
    if (!pts.has(e.pointerId) || !gesture) return;
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    let v = gesture.v,
      r = board.getBoundingClientRect();
    if (pts.size === 2 && gesture.distance) {
      let [a, b] = pts.values(),
        d = Math.hypot(a.x - b.x, a.y - b.y),
        f = Math.max(0.2, Math.min(5, gesture.distance / Math.max(1, d))),
        w = Math.max(100, Math.min(3600, v[2] * f)),
        h = (v[3] * w) / v[2];
      $("follow").checked = false;
      setView([v[0] + (v[2] - w) / 2, v[1] + (v[3] - h) / 2, w, h]);
    } else if (pts.size === 1 && !gesture.distance) {
      let dx = e.clientX - gesture.x,
        dy = e.clientY - gesture.y;
      if (Math.hypot(dx, dy) > 7) dragged = true;
      if (dragged) {
        $("follow").checked = false;
        setView([v[0] - (dx * v[2]) / r.width, v[1] - (dy * v[3]) / r.height, v[2], v[3]]);
      }
    }
  });
  for (const type of ["pointerup", "pointercancel", "pointerleave"])
    board.addEventListener(type, (e) => {
      pts.delete(e.pointerId);
      if (!pts.size) gesture = null;
    });
  board.addEventListener(
    "click",
    (e) => {
      if (dragged) {
        e.stopImmediatePropagation();
        dragged = false;
      }
    },
    true,
  );
  const full = document.createElement("p");
  full.textContent =
    "iPhone: In Safari über Teilen → Zum Home-Bildschirm hinzufügen. Anschließend über das App-Symbol starten.";
  $("menu92").append(full);
})();

const render910 = render;
render = function () {
  if (!players.length) return;
  let p = players[current];
  turnZombie(p);
  if (p.down && phase !== "over") phase = "done";
  render910();
  $("event").hidden = phase !== "event";
  if (p.down) {
    $("status").textContent = "Bewusstlos – Zug aussetzen";
    $("actions").replaceChildren();
    $("explore").replaceChildren();
    $("inventory").replaceChildren();
    $("choices").replaceChildren();
  }
  if (p.wakeNotice && phase === "roll") {
    p.wakeNotice = false;
    sceneCard(
      "Eine zweite Chance",
      "Du öffnest die Augen in der Kirche. Unbekannte Überlebende haben dich bewusstlos gefunden und hierhergebracht. Deine gesamte Ausrüstung ist verschwunden. Du hast überlebt.",
      "recovery",
      [["Weiter", () => {}]],
    );
    persist();
  }
};

// V0.9.11: turn handoff, two faces of a vertical card flip.
