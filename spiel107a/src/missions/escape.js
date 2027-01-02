function escapeUsed1065(id) {
  id = +id;
  const route = { 5: "Auto", 174: "Wald", 106: "Hubschrauber" }[id];
  if (!route) return false;
  return !!(
    campaign.escapeUsed1065?.[id] ||
    Object.values(campaign.ending941?.routes || {}).includes(route) ||
    (campaign.escaped || []).some((x) => typeof x === "string" && x.endsWith(" (" + route + ")")) ||
    (id === 106 && campaign.heli1013?.departed)
  );
}
function markEscape1065(id) {
  (campaign.escapeUsed1065 ??= {})[id] = true;
  const f = $("f" + id);
  if (f) {
    f.classList.remove("unlock1051", "exit1056");
    f.querySelector(".exitLabel1056")?.remove();
    if (+id === 174) f.classList.remove("event");
  }
}
function exitUnlocked1051(id) {
  if (escapeUsed1065(id)) return false;
  const q = campaign.story925?.people || {},
    done = (n) => q[n]?.side938?.status === "Erfüllt";
  return id === 5
    ? done("Alex") && done("Jana")
    : id === 174
      ? done("Krissi") && done("Jürgen")
      : id === 106
        ? done("Adam") && done("Vanessa")
        : false;
}
function npcNames1065a() {
  return ["Alex", "Jana", "Adam", "Vanessa", "Krissi", "Jürgen"];
}
function npcDeparted1065a(n) {
  const e = campaign.ending941 || {};
  return !!(
    campaign.npcDeparted1065a?.[n] ||
    ["rescued", "autoLost1030", "forestLost1032", "heliLost1034"].some(
      (k) => Array.isArray(e[k]) && e[k].includes(n),
    )
  );
}
function remainingNPCs1065a() {
  return npcNames1065a().filter((n) => !npcDeparted1065a(n));
}
function escapeCast1065a() {
  return remainingNPCs1065a().filter((n) => {
    const q = campaign.story925?.people?.[n];
    return Array.isArray(campaign.joined1012)
      ? campaign.joined1012.includes(n)
      : !!(q?.phone && q.side938?.status === "Erfüllt" && (n !== "Alex" || campaign.alex1010?.key));
  });
}
function npcMessageDeparted1065a(m) {
  return (
    npcDeparted1065a(m.name) ||
    npcDeparted1065a(m.sender1065a) ||
    npcNames1065a().some(
      (n) =>
        npcDeparted1065a(n) && m.name === "Überlebende – Gruppe" && String(m.msg).startsWith(n + ":"),
    )
  );
}
function queueNPCMessage1065a(st, m) {
  if (npcMessageDeparted1065a(m)) return false;
  (st.inbox ??= []).push(m);
  (st.pending ??= []).push(m);
  return true;
}
function purgeNPCMessages1065a() {
  const st = campaign.story925;
  if (st?.pending) st.pending = st.pending.filter((m) => !npcMessageDeparted1065a(m));
  if (campaign.arc932?.queue)
    campaign.arc932.queue = campaign.arc932.queue.filter((m) => !npcDeparted1065a(m.n));
}
function syncDepartures1065a() {
  const departed = npcNames1065a().filter((n) => npcDeparted1065a(n));
  if (!departed.length) return;
  const e = (campaign.ending941 ??= { shown: false, routes: {}, rescued: [] });
  e.rescued = [...new Set([...(e.rescued || []), ...departed])];
  const d = (campaign.npcDeparted1065a ??= {});
  for (const n of departed)
    d[n] ??= e.autoLost1030?.includes(n)
      ? "Auto"
      : e.forestLost1032?.includes(n)
        ? "Wald"
        : e.heliLost1034?.includes(n)
          ? "Hubschrauber"
          : "Entkommen";
  if (Array.isArray(campaign.joined1012))
    campaign.joined1012 = campaign.joined1012.filter((n) => !departed.includes(n));
  purgeNPCMessages1065a();
}
function markNPCDeparted1065a(cast, route) {
  const d = (campaign.npcDeparted1065a ??= {});
  for (const n of cast) if (npcNames1065a().includes(n)) d[n] = route;
  syncDepartures1065a();
}
function snapshotDepartures1065a() {
  return {
    map: campaign.npcDeparted1065a ? { ...campaign.npcDeparted1065a } : undefined,
    pending: campaign.story925?.pending?.slice(),
    queue: campaign.arc932?.queue?.slice(),
  };
}
function restoreDepartures1065a(s) {
  if (!s) return;
  campaign.npcDeparted1065a = s.map;
  if (campaign.story925 && s.pending) campaign.story925.pending = s.pending;
  if (campaign.arc932 && s.queue) campaign.arc932.queue = s.queue;
}
function markMissionRecovery1065a(items) {
  const a = (campaign.recovery1065a ??= []),
    f = (campaign.found1056 ??= []);
  for (const i of items.filter((i) => isMission994(i) || ["Wanderkarte", "Signalrakete"].includes(i))) {
    if (!a.includes(i)) a.push(i);
    if (!f.includes(i)) f.push(i);
  }
}
function sightRange1066(p) {
  return (
    (clockRound1016() >= 32 ? Balance.sight.night : Balance.sight.day) +
    (p.held === "Taschenlampe" && p.inv.includes("Taschenlampe") ? Balance.sight.torch : 0)
  );
}
function activePopulation1066() {
  return players.filter((p) => !p.escaped && !p.dead949 && !p.z).length;
}
function safeFlightPaths1066(p) {
  const safe = (id) => !zombies.some((z) => z.hp > 0 && z.pos === id),
    first = [...(nodeById[p.pos]?.adj || [])].filter(safe);
  const paths = new Map();
  for (const id of first)
    for (const next of nodeById[id].adj)
      if (next !== p.pos && safe(next) && !first.includes(next)) paths.set(next, [id, next]);
  if (!paths.size) for (const id of first) paths.set(id, [id]);
  return paths;
}
function safeFlight1051(p) {
  return [...safeFlightPaths1066(p).keys()];
}
function flightDestination1066(p) {
  const paths = safeFlightPaths1066(p),
    live = zombies.filter((z) => z.hp > 0),
    ds = live.map((z) => distances(z.pos));
  const candidates = [...paths.entries()];
  candidates.sort(
    (a, b) =>
      Math.min(Infinity, ...ds.map((d) => d[b[0]])) - Math.min(Infinity, ...ds.map((d) => d[a[0]])) ||
      a[0] - b[0],
  );
  return candidates[0] || null;
}
function finishFlight1066(p) {
  const dest = flightDestination1066(p);
  if (!dest) return false;
  const [id, path] = dest;
  p.en = cap(p.en - 5);
  p.pos = id;
  Exploration.visit(p,...path,id);
  p.inside = false;
  remaining = Math.max(0, remaining - path.length);
  combat = null;
  delete campaign.duel1048b;
  window.resumeRoute934 = null;
  phase = remaining > 0 ? "move" : events[id] && eventOpen1050e(p, id) ? "event" : "done";
  detect1048();
  log("Flucht gelungen – Feld " + fmt(id) + (remaining ? " · " + remaining + " Schritte übrig." : "."));
  return true;
}

function itemInfo994(i) {
  const base = itemInfo994Base1051(i),
    p = players[current];
  if (weapons[i])
    return (
      "Nahkampfwaffe – " +
      i +
      "\n" +
      base +
      "\nStärke: +3 HP je Punkt. Kritischer Treffer: doppelter Schaden.\n" +
      (p
        ? "Dein Schaden: " +
          (weapons[i][0] + 3 * attr49(p, 0)) +
          " HP · Energie: " +
          cost49(p, weapons[i][1]) +
          "\n"
        : "") +
      "Im Inventar ausrüsten; mehrfach verwendbar."
    );
  const descriptions = Catalog.read("escape.descriptions");
  const consume = [
    "Verband",
    "Verbandskasten",
    "Medikamente",
    "Energy-Drink",
    "Lebensmittel",
    "Schokolade",
  ].includes(i);
  return (
    (descriptions[i] || "Ausrüstung für passende Situationen.") +
    "\n" +
    base +
    "\n" +
    (consume
      ? "Im Inventar benutzen; wird verbraucht."
      : isMission994(i)
        ? "Bei passender Aufgabe einsetzen."
        : "Im Inventar antippen; verfügbare Aktionen werden angezeigt.")
  );
}
