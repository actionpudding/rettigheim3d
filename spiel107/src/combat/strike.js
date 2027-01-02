function weapon49(p) {
  let k = p.weapon in weapons ? p.weapon : "Fäuste";
  if (p.en < cost49(p, weapons[k][1])) k = "Fäuste";
  return [weapons[k][0], cost49(p, weapons[k][1]), k];
}
function hit49(p, w) {
  return w === 20 || (w !== 1 && w >= Balance.hitTarget - attr49(p, 1) + penalty49(p));
}
function strike49(p, z, w) {
  let [d, e] = weapon49(p);
  if (p.en < e) {
    log(p.name + ": Nicht genug Energie für einen Angriff.");
    return;
  }
  let hit = hit49(p, w);
  p.en = cap(p.en - e);
  p.protect1048 = 0;
  if (hit) {
    z.hp = Math.max(0, z.hp - (d + 3 * attr49(p, 0)) * (w === 20 ? 2 : 1));
    log(p.name + ": " + (w === 20 ? "Kritischer Treffer" : "Treffer"));
  } else log(p.name + ": Angriff verfehlt.");
}
