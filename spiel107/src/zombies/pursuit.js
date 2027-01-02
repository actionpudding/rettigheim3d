function radius1048(z) {
  return (z.type === 1 ? 2 : 1) + (worldRound1055() >= 32 ? 1 : 0);
}
function detect1048() {
  for (let z of zombies.filter((z) => z.hp > 0)) {
    let d = distances(z.pos),
      ps = players.filter(
        (p) =>
          !p.down &&
          !p.escaped &&
          !p.z &&
          p.pos !== 0 &&
          !(p.protect1048 > round) &&
          d[p.pos] <= (p.inside ? 1 : radius1048(z)),
      );
    ps.sort((a, b) => d[a.pos] - d[b.pos]);
    if (ps.length) {
      let near = ps.filter((p) => d[p.pos] === d[ps[0].pos]);
      z.target1048 = near[die(near.length) - 1].pos;
      z.memory1048 = z.type === 1 ? 2 : 1;
      z.seen1048 = true;
    } else z.seen1048 = false;
  }
}
function damageWall1066(id, z) {
  const b = buildings[id];
  if (!b || !(b.wall > 0)) return;
  b.wall = Math.max(0, b.wall - Balance.wallDamage[z.type]);
  log(b.name + " · " + (b.wall ? "Barrikade: " + b.wall + " / 50 HP" : "Barrikade zerstört!"));
  if (!b.wall) delete b.owner1048;
}
function walk1048(z) {
  let occupied = (id) => zombies.some((q) => q !== z && q.hp > 0 && q.pos === id);
  let target = z.memory1048 > 0 ? z.target1048 : null;
  let d = target == null ? null : distances(target);
  let steps = z.type === 1 ? (d ? 3 : 2) : 1;
  for (let i = 0; i < steps; i++) {
    if (players.some((p) => !p.down && !p.escaped && p.pos === z.pos)) break;
    let opts = [...nodeById[z.pos].adj].filter((id) => id !== 0 && !occupied(id));
    if (!opts.length) break;
    let wallTarget = opts.find((id) => buildings[id]?.wall > 0 && id === target);
    if (wallTarget != null) {
      damageWall1066(wallTarget, z);
      break;
    }
    let open = opts.filter((id) => !buildings[id]?.wall);
    if (d) open.sort((a, b) => d[a] - d[b]);
    let best = d ? open.find((id) => d[id] < d[z.pos]) : open[die(Math.max(1, open.length)) - 1];
    if (best == null) {
      let wall = opts.find((id) => buildings[id]?.wall && (!d || d[id] < d[z.pos]));
      if (wall != null) {
        damageWall1066(wall, z);
      }
      break;
    }
    z.pos = best;
    if (z.pos === target) break;
  }
  if (!z.seen1048 || z.pos === target) z.memory1048 = Math.max(0, (z.memory1048 || 0) - 1);
}
