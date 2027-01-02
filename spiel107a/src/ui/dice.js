function doubleDie1059(done) {
  if (busy) return;
  window.rtgDiceSfx?.();
  busy = true;
  const values = [die(20), die(20)];
  if (tc1016()?.auto) values.fill(20);
  const overlay = $("diceOverlay"),
    face = $("diceFace"),
    label = $("diceLabel");
  overlay.hidden = false;
  face.className = "solidDie double1059";
  face.innerHTML = "";
  label.textContent = "2 × W20 würfeln …";
  const draws = values.map((result) => {
    const c = document.createElement("canvas");
    c.width = 660;
    c.height = 540;
    face.append(c);
    const ctx = c.getContext("2d"),
      m = diceMeshes[20],
      n = 20;
    const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0),
      cross = (a, b) => [
        a[1] * b[2] - a[2] * b[1],
        a[2] * b[0] - a[0] * b[2],
        a[0] * b[1] - a[1] * b[0],
      ],
      unit = (a) => a.map((x) => x / Math.hypot(...a)),
      center = (f) => f.reduce((a, i) => a.map((x, j) => x + m.v[i][j] / f.length), [0, 0, 0]);
    const normal = unit(center(m.f[result - 1])),
      up = unit(cross(normal, Math.abs(normal[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])),
      side = cross(normal, up);
    const base = m.v.map((v) => [dot(v, up), dot(v, side), dot(v, normal)]);
    function rotate(v, a, b, d) {
      let [x, y, z] = v;
      [y, z] = [y * Math.cos(a) - z * Math.sin(a), y * Math.sin(a) + z * Math.cos(a)];
      [x, z] = [x * Math.cos(b) + z * Math.sin(b), -x * Math.sin(b) + z * Math.cos(b)];
      return [x * Math.cos(d) - y * Math.sin(d), x * Math.sin(d) + y * Math.cos(d), z];
    }
    function draw(t) {
      rtgDiceDraw(ctx, m, n, result, t, c);
    }
    return draw;
  });
  let start = performance.now(),
    duration = matchMedia("(prefers-reduced-motion: reduce)").matches ? 1 : 1150;
  function frame(now) {
    let t = Math.min(1, (now - start) / duration);
    draws.forEach((d) => d(t));
    if (t < 1) return requestAnimationFrame(frame);
    const low = Math.min(...values);
    [...face.children].forEach((c, i) => c.classList.toggle("unused1059", values[i] > low));
    label.textContent = values.join(" / ") + " · Gewertet: " + low;
    setTimeout(() => {
      overlay.hidden = true;
      face.classList.remove("double1059");
      busy = false;
      done(low);
    }, 1000);
  }
  requestAnimationFrame(frame);
}

function practice1059() {
  const a = $("practiceAttr1059"),
    t = $("practiceTarget1059"),
    m = $("practiceMode1059"),
    out = $("practiceResult1059"),
    b = $("practiceRoll1059");
  const vals = () => [
    Math.max(0, Math.min(5, Math.round(+a.value || 0))),
    Math.max(5, Math.min(20, Math.round(+t.value || 5))),
    +m.value,
  ];
  function update() {
    const [x, y, n] = vals();
    let p =
      Array.from({ length: 20 }, (_, i) => i + 1).filter((w) => w === 20 || (w !== 1 && w + x >= y))
        .length / 20;
    $("practiceChance1059").textContent =
      "Erfolgschance: " +
      (100 * p ** n).toLocaleString("de-DE", { maximumFractionDigits: 2 }) +
      " % (volle Energie, ohne Solobonus)";
    out.textContent = "";
  }
  for (const el of [a, t, m]) el.oninput = update;
  update();
  b.onclick = () => {
    const [x, y, n] = vals();
    const rolls = Array.from({ length: n }, () => die(20));
    b.disabled = true;
    out.classList.add("rolling1059");
    out.textContent = "🎲 ".repeat(n);
    setTimeout(() => {
      const w = Math.min(...rolls);
      out.classList.remove("rolling1059");
      out.textContent =
        rolls.join(" / ") +
        " · Gewertet: " +
        w +
        " + " +
        x +
        " = " +
        (w + x) +
        " · " +
        (w === 20 || (w !== 1 && w + x >= y) ? "Erfolg" : "Misserfolg");
      b.disabled = false;
    }, 450);
  };
}
(() => {
  const old = sceneCard;
  sceneCard = function (title, description, kind, actions) {
    const r = old(title, description, kind, actions),
      c = $("sceneCard"),
      p = players[current],
      building =
        !!buildings[p?.pos] &&
        kind !== "npc" &&
        (kind === buildings[p.pos].name || title === buildings[p.pos].name);
    c.classList.toggle("building1059", building);
    if (building) {
      $("sceneText").textContent = description;
      const a = $("sceneActions");
      a.querySelectorAll("button").forEach((b) =>
        b.classList.toggle("risk1059", b.textContent.includes("Hohes Risiko")),
      );
      requestAnimationFrame(fitBuilding1059);
    } else
      c.querySelectorAll("button").forEach((b) =>
        b.classList.toggle("risk1059", b.textContent.includes("Hohes Risiko")),
      );
    return r;
  };
})();
function fitBuilding1059() {
  const c = $("sceneCard");
  if (!c.classList.contains("building1059") || $("scenePopup").hidden) return;
  c.style.setProperty("--building-font", "17px");
  c.classList.remove("compact1059");
  const over = () =>
    ["sceneText", "sceneCheck", "sceneActions"].some((id) => {
      const e = $(id);
      return !e.hidden && e.scrollHeight > e.clientHeight + 2;
    });
  if (over()) c.classList.add("compact1059");
  for (let n = 17; n >= 12 && over(); n--) c.style.setProperty("--building-font", n + "px");
}
new MutationObserver(() => requestAnimationFrame(fitBuilding1059)).observe($("sceneCheck"), {
  childList: true,
  subtree: true,
  attributes: true,
  attributeFilter: ["hidden"],
});
window.addEventListener("resize", fitBuilding1059);
