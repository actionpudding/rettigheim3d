function attr49(p, i) {
  return Math.max(0, Math.min(Balance.maxAttribute, Number(p.a[i]) || 0));
}
function penalty49(p) {
  return p.en === 0 ? 4 : p.en < 25 ? 2 : 0;
}
function bonus49(p, i) {
  return (
    attr49(p, i) +
    (players.length === 1 ? Balance.soloBonus : 0) -
    ([0, 1, 3].includes(i) ? penalty49(p) : 0)
  );
}
function probe49(p, i, w, t, b = 0) {
  return w === 20 || (w !== 1 && w + bonus49(p, i) + b >= t);
}
function cost49(p, n) {
  return Math.ceil((n * (100 - Balance.efficiency * attr49(p, 3))) / 100);
}
function regen49(p) {
  return Balance.baseRecovery + Balance.recoveryStep * attr49(p, 3);
}
