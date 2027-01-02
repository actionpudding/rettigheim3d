const diceMeshes = Catalog.read("main.diceMeshes");
function animateDie(n, done) {
  if (busy) return;
  const combatFast = n === 20 && phase === "fight";
  busy = true;
  const result = n === 20 && tc1016()?.auto ? 20 : die(n),
    face = $("diceFace"),
    overlay = $("diceOverlay"),
    label = $("diceLabel");
  overlay.hidden = false;
  face.className = "solidDie";
  face.innerHTML = '<canvas width="660" height="540" aria-hidden="true"></canvas>';
  const c = face.firstChild,
    ctx = c.getContext("2d"),
    m = diceMeshes[n];
  label.textContent = "W" + n + " würfelt …";
  const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0),
    cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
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
  let start = performance.now(),
    duration = matchMedia("(prefers-reduced-motion: reduce)").matches ? 1 : combatFast ? 800 : 1150;
  function frame(now) {
    let t = Math.min(1, (now - start) / duration);
    draw(t);
    if (t < 1) requestAnimationFrame(frame);
    else {
      label.textContent = "W" + n + ": " + result;
      setTimeout(
        () => {
          overlay.hidden = true;
          busy = false;
          done(result);
        },
        combatFast ? 400 : 700,
      );
    }
  }
  requestAnimationFrame(frame);
}
