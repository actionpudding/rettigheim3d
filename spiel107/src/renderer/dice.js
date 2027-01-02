/* V0.005 — visual-only dice rendering, no random numbers or rule changes. */
(() => {
  const add = (a, b) => a.map((v, i) => v + b[i]),
    sub = (a, b) => a.map((v, i) => v - b[i]),
    mul = (a, k) => a.map((v) => v * k),
    dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0),
    cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
    unit = (a) => mul(a, 1 / (Math.hypot(...a) || 1)),
    avg = (a) => mul(a.reduce(add, [0, 0, 0]), 1 / a.length);
  const meshes = new WeakMap(),
    canvases = new WeakMap(),
    light = unit([-0.45, 0.72, 1]),
    P = Math.PI;
  function mesh(m, n) {
    if (meshes.has(m)) return meshes.get(m);
    const faces = [],
      edges = new Map(),
      vertices = m.v.map(() => []);
    m.f.forEach((f, i) => {
      let center = avg(f.map((k) => m.v[k])),
        normal = unit(center),
        vs = f.map((k) => add(center, mul(sub(m.v[k], center), n === 6 ? 0.87 : 0.91)));
      const u = unit(sub(vs[1], vs[0])),
        v = unit(cross(normal, u));
      faces.push({ vs, center, normal, label: i + 1, u, v, kind: 0 });
      f.forEach((k, j) => {
        vertices[k].push(vs[j]);
        let l = f[(j + 1) % f.length],
          key = [k, l].sort((a, b) => a - b).join(",");
        if (!edges.has(key)) edges.set(key, []);
        edges.get(key).push(k < l ? [vs[j], vs[(j + 1) % f.length]] : [vs[(j + 1) % f.length], vs[j]]);
      });
    });
    function bevel(vs, kind) {
      let center = avg(vs),
        normal = unit(cross(sub(vs[1], vs[0]), sub(vs[2], vs[0])));
      if (dot(center, normal) < 0) normal = mul(normal, -1);
      faces.push({ vs, center, normal, kind });
    }
    for (const a of edges.values()) if (a.length === 2) bevel([a[0][0], a[0][1], a[1][1], a[1][0]], 1);
    vertices.forEach((vs, i) => {
      const axis = unit(m.v[i]),
        mid = avg(vs),
        u = unit(cross(axis, Math.abs(axis[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])),
        v = cross(axis, u);
      vs.sort(
        (a, b) =>
          Math.atan2(dot(sub(a, mid), v), dot(sub(a, mid), u)) -
          Math.atan2(dot(sub(b, mid), v), dot(sub(b, mid), u)),
      );
      bevel(vs, 2);
    });
    meshes.set(m, faces);
    return faces;
  }
  function rotate(v, a, b, d) {
    let [x, y, z] = v;
    [y, z] = [y * Math.cos(a) - z * Math.sin(a), y * Math.sin(a) + z * Math.cos(a)];
    [x, z] = [x * Math.cos(b) + z * Math.sin(b), -x * Math.sin(b) + z * Math.cos(b)];
    return [x * Math.cos(d) - y * Math.sin(d), x * Math.sin(d) + y * Math.cos(d), z];
  }
  const pips = [
    [],
    [[0, 0]],
    [
      [-1, 1],
      [1, -1],
    ],
    [
      [-1, 1],
      [0, 0],
      [1, -1],
    ],
    [
      [-1, -1],
      [-1, 1],
      [1, -1],
      [1, 1],
    ],
    [
      [-1, -1],
      [-1, 1],
      [0, 0],
      [1, -1],
      [1, 1],
    ],
    [
      [-1, -1],
      [-1, 0],
      [-1, 1],
      [1, -1],
      [1, 0],
      [1, 1],
    ],
  ];
  function path(ctx, pts) {
    ctx.beginPath();
    pts.forEach((p, i) => (i ? ctx.lineTo(...p) : ctx.moveTo(...p)));
    ctx.closePath();
  }
  function impact(c, state, t) {
    // Existing sound preference; independent from the game's random generator.
    if (t >= 1 && state.last === 0) {
      state.last = t;
      return;
    }
    for (const [threshold, freq, vol] of [
      [0.28, 165, 0.1],
      [0.55, 120, 0.075],
      [0.77, 95, 0.04],
    ]) {
      if (
        state.last < threshold &&
        t >= threshold &&
        typeof sound7 !== "undefined" &&
        sound7 &&
        typeof audio7 !== "undefined" &&
        audio7?.state === "running"
      ) {
        try {
          const a = audio7,
            o = a.createOscillator(),
            g = a.createGain(),
            now = a.currentTime;
          o.type = "triangle";
          o.frequency.setValueAtTime(freq, now);
          o.frequency.exponentialRampToValueAtTime(52, now + 0.07);
          g.gain.setValueAtTime(vol, now);
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
          o.connect(g);
          g.connect(a.destination);
          o.start(now);
          o.stop(now + 0.085);
        } catch (_) {}
      }
    }
    state.last = t;
  }
  window.rtgDiceDraw = (ctx, m, n, result, t, c) => {
    let state = canvases.get(c);
    if (!state) {
      const f = mesh(m, n)[result - 1],
        normal = f.normal,
        u = unit(cross(normal, Math.abs(normal[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])),
        v = cross(normal, u);
      state = { normal, u, v, last: 0, index: [...c.parentElement.children].indexOf(c) };
      canvases.set(c, state);
    }
    impact(c, state, t);
    let q = (1 - t) ** 2,
      dir = state.index % 2 ? -1 : 1,
      tilt = n === 6 ? 0.32 : 0.16,
      a = q * (18 + state.index * 5) + tilt,
      b = dir * q * 22 + 0.24,
      d = dir * q * 13 - 0.1;
    const r = (v) => rotate([dot(v, state.u), dot(v, state.v), dot(v, state.normal)], a, b, d);
    const intervals = [
      [0, 0.28, 65],
      [0.28, 0.55, 29],
      [0.55, 0.77, 12],
      [0.77, 1, 4],
    ];
    const [lo, hi, amp] = intervals.find((x) => t <= x[1]) || intervals[3];
    const lift = amp * Math.sin((P * (t - lo)) / (hi - lo)),
      shift = -dir * 58 * q + dir * Math.sin(t * P * 4) * q * 18;
    const bottom = Math.max(...m.v.map(r).map((v) => (-v[1] * 130) / (1 - v[2] * 0.16))),
      centerY = 249 - bottom;
    const proj = (v) => {
      let k = 130 / (1 - v[2] * 0.16);
      return [220 + v[0] * k + shift, centerY - v[1] * k - lift];
    };
    ctx.setTransform(c.width / 440, 0, 0, c.height / 360, 0, 0);
    ctx.clearRect(0, 0, 440, 360);
    ctx.save();
    ctx.translate(220 + shift, 250);
    ctx.scale(1, 0.24);
    const shadow = ctx.createRadialGradient(0, 0, 9, 0, 0, 135 + lift * 0.35);
    shadow.addColorStop(0, "rgba(0,0,0," + (0.78 - lift * 0.004) + ")");
    shadow.addColorStop(0.5, "#0007");
    shadow.addColorStop(1, "#0000");
    ctx.fillStyle = shadow;
    ctx.fillRect(-160, -160, 320, 320);
    ctx.restore();
    const fs = mesh(m, n)
      .map((f) => ({
        ...f,
        vs: f.vs.map(r),
        mid: r(f.center),
        normal: r(f.normal),
        u: f.u && r(f.u),
        v: f.v && r(f.v),
      }))
      .filter((f) => f.normal[2] > 0.015)
      .sort((a, b) => a.mid[2] - b.mid[2]);
    for (const f of fs) {
      const pts = f.vs.map(proj),
        mid = proj(f.mid),
        lit = Math.max(0, dot(f.normal, light)),
        spec = Math.pow(Math.max(0, dot(f.normal, unit([-0.12, 0.2, 1]))), 20);
      const shade = Math.round(
        (f.kind ? 39 : 19) + (f.kind ? 64 : 49) * lit + spec * (f.kind ? 40 : 14),
      );
      let g = ctx.createLinearGradient(mid[0] - 65, mid[1] - 65, mid[0] + 65, mid[1] + 65);
      g.addColorStop(0, `rgb(${shade + 15},${shade + 15},${shade + 17})`);
      g.addColorStop(
        1,
        `rgb(${Math.max(8, shade - 12)},${Math.max(8, shade - 10)},${Math.max(10, shade - 8)})`,
      );
      path(ctx, pts);
      ctx.fillStyle = g;
      ctx.fill();
      ctx.strokeStyle = f.kind ? "#35312d" : "#151719";
      ctx.lineWidth = 0.55;
      ctx.stroke();
      if (!f.label) continue;
      ctx.save();
      ctx.clip();
      const surface = (x, y) => add(f.mid, add(mul(f.u, x), mul(f.v, y)));
      if (n === 6) {
        for (const [x, y] of pips[f.label]) {
          const center = surface(x * 0.235, y * 0.235),
            circle = (radius) =>
              Array.from({ length: 20 }, (_, i) =>
                proj(
                  add(
                    center,
                    add(
                      mul(f.u, Math.cos((i * P) / 10) * radius),
                      mul(f.v, Math.sin((i * P) / 10) * radius),
                    ),
                  ),
                ),
              );
          path(ctx, circle(0.09));
          ctx.fillStyle = "#111213";
          ctx.fill();
          path(ctx, circle(0.069));
          const cp = proj(center),
            gold = ctx.createLinearGradient(cp[0] - 8, cp[1] - 8, cp[0] + 8, cp[1] + 8);
          gold.addColorStop(0, "#e6c58e");
          gold.addColorStop(0.45, "#bc9558");
          gold.addColorStop(1, "#80613b");
          ctx.fillStyle = gold;
          ctx.fill();
        }
      } else {
        let u = f.u,
          v = f.v;
        // Orient each number on its own plane, keeping the final result upright.
        let right = proj(add(f.mid, mul(u, 0.1))),
          up = proj(add(f.mid, mul(v, 0.1)));
        if (up[1] > mid[1]) {
          u = mul(u, -1);
          v = mul(v, -1);
          right = proj(add(f.mid, mul(u, 0.1)));
          up = proj(add(f.mid, mul(v, 0.1)));
        }
        if (Math.abs(up[0] - mid[0]) > Math.abs(up[1] - mid[1])) {
          const prev = u;
          u = mul(v, up[0] > mid[0] ? 1 : -1);
          v = mul(prev, right[1] < mid[1] ? 1 : -1);
          right = proj(add(f.mid, mul(u, 0.1)));
          up = proj(add(f.mid, mul(v, 0.1)));
        }
        const faceSize = f.label >= 10 ? 0.29 : 0.34;
        ctx.translate(...mid);
        ctx.transform(
          ((right[0] - mid[0]) * faceSize) / 10,
          ((right[1] - mid[1]) * faceSize) / 10,
          (-(up[0] - mid[0]) * faceSize) / 10,
          (-(up[1] - mid[1]) * faceSize) / 10,
          0,
          0,
        );
        ctx.font = "750 100px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.lineWidth = 7;
        ctx.strokeStyle = "#171718";
        ctx.strokeText(String(f.label), 0, 3);
        ctx.fillStyle = "#d9b677";
        ctx.fillText(String(f.label), 0, 3);
      }
      ctx.restore();
    }
  };
})();
