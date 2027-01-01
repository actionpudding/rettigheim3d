function baseZombieLimit1058() {
  if (!activePopulation1066() || tc1016()?.z === "aus") return 0;
  if (tc1016()?.z === "weniger") return 1;
  const rows = Balance.population;
  return rows.filter((r) => r[0] <= worldRound1055()).pop()[Math.min(5, activePopulation1066())] || 0;
}
const zombieArt919 = Catalog.read("main.zombieArt919");
function zombiePortrait919(z) {
  if (!Number.isInteger(z.art919)) z.art919 = Math.floor(Math.random() * (z.type === 0 ? 10 : 5));
  return (
    '<img class="battlePortrait919" alt="Zombie" src="' +
    zombieArt919[[0, 10, 15][z.type] + z.art919] +
    '">'
  );
}
function playerPortrait919(p) {
  return portrait7(p).replace('class="portraitImage918"', 'class="portraitImage918 battlePortrait919"');
}
function waveFactor1058(m) {
  return m >= 780 && m < 840 ? 1.5 : m >= 840 && m < 960 ? 2 : 1;
}
function zombieLimit() {
  const b = baseZombieLimit1058();
  return tc1016()?.z === "weniger" ? b : Math.ceil(b * waveFactor1058(360 + clockRound1016() * 30));
}
function refill1058() {
  const target = zombieLimit(),
    count = () => zombies.filter((z) => z.hp > 0 || round < (z.dead1048 ?? -99) + 3).length;
  const viewers = players
    .filter((p) => !p.down && !p.escaped && !p.dead949)
    .map((p) => ({ d: distances(p.pos), radius: sightRange1066(p) }));
  const live = zombies.filter((z) => z.hp > 0);
  if (live.length > target) {
    const removable = live
      .filter(
        (z) =>
          !z.heli1013 &&
          !z.memory1048 &&
          !z.seen1048 &&
          z !== zombies[combat] &&
          viewers.every((v) => v.d[z.pos] > Math.max(6, v.radius + 1)),
      )
      .sort(
        (a, b) =>
          Math.min(Infinity, ...viewers.map((v) => v.d[b.pos])) -
          Math.min(Infinity, ...viewers.map((v) => v.d[a.pos])),
      );
    const z = removable[0];
    if (z) {
      z.hp = 0;
      z.dead1048 = round - 3;
      z.retired1066 = true;
    }
  }
  let tries = 0;
  while (count() < target && tries++ < 20 && spawnZombie()) {}
}

function warn1058() {
  if (
    campaign.waveWarn1058 ||
    !players.length ||
    360 + clockRound1016() * 30 < 780 ||
    ["setup", "over"].includes(phase)
  )
    return;
  campaign.waveWarn1058 = true;
  const st = window.smsState1001();
  const n = ["Vanessa", "Alex", "Jana", "Adam", "Krissi", "Jürgen"].find(
    (n) => st.people[n]?.result === "Gut" && !npcDeparted1065a(n),
  );
  const m = {
    name: "Überlebende – Gruppe",
    sender1065a: n || "System",
    msg:
      (n || "System") +
      ": Leute, ich sehe immer mehr von diesen Dingern auf der Straße. Bewaffnet euch!",
    time: round,
    stamp1058: "13:00",
  };
  if (queueNPCMessage1065a(st, m)) campaign.npcNew1006 = true;
}
function spawnZombie() {
  const live = zombies.filter((z) => z.hp > 0),
    cool = zombies.filter((z) => z.hp <= 0 && round < (z.dead1048 ?? -99) + 3).length;
  if (live.length + cool >= zombieLimit()) return false;
  const ds = players
      .filter((p) => !p.down && !p.escaped && !p.z)
      .map((p) => ({ d: distances(p.pos), min: Math.max(6, sightRange1066(p) + 1) })),
    church = distances(0);
  let candidates = nodes.filter(
    (n) =>
      ![0, 5, 106, 107, 174].includes(n.id) &&
      !buildings[n.id]?.wall &&
      ds.every((v) => v.d[n.id] >= v.min) &&
      (worldRound1055() >= 8 || church[n.id] >= 6) &&
      !live.some((z) => z.pos === n.id),
  );
  if (!candidates.length) return false;
  const probs = Odds.zombieMix.filter((r) => r[0] <= worldRound1055()).pop(),
    r = Math.random() * 100;
  let type = r < probs[1] ? 0 : r < probs[1] + probs[2] ? 1 : 2;
  const count = activePopulation1066(),
    lim = count === 1 ? [1, 1] : count <= 3 ? [2, 1] : [3, 2];
  if (type && live.filter((z) => z.type === type).length >= lim[type - 1]) type = 0;
  const maps = live.map((z) => distances(z.pos));
  if (maps.length)
    candidates.sort(
      (a, b) => Math.min(...maps.map((d) => d[b.id])) - Math.min(...maps.map((d) => d[a.id])),
    );
  let n = candidates[die(Math.min(12, candidates.length)) - 1];
  zombies.push({ pos: n.id, hp: [50, 35, 100][type], type });
  return true;
}
