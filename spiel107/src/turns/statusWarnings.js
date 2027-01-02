function statusWarnings1066(p) {
  if (!p || p.escaped || p.dead949 || p.down) return [];
  const out = [];
  if (p.inf >= 75)
    out.push([
      "inf",
      "Infektion kritisch",
      "Ab 75 % verlierst du Gesundheit und Energie. Bei 100 % wirst du bewusstlos. Medikamente helfen.",
    ]);
  else if (p.inf >= 50)
    out.push(["inf", "Infektion hoch", "Ab 50 % verlierst du Energie. Medikamente helfen."]);
  if (p.hp <= 25)
    out.push(["hp", "Gesundheit niedrig", "Heilung verwenden. Bei 0 Gesundheit wirst du bewusstlos."]);
  if (p.en < 25) out.push(["en", "Energie niedrig", "Ausruhen oder Energiegegenstand benutzen."]);
  return out;
}
function warningStatus1066() {
  const p = players[current],
    el = $("status");
  if (!p || !el || phase === "over") return;
  const w = statusWarnings1066(p);
  el.textContent = el.textContent.split(" · ⚠ ")[0];
  if (w.length) {
    el.textContent += " · ⚠ " + w[0][1];
    el.title = w.map((x) => x[2]).join(" ");
  } else el.title = "";
  for (const [i, key] of ["hp", "inf", "en"].entries()) {
    const row = $("characterCard")?.querySelectorAll(".stat62")[i];
    if (row) {
      const item = w.find((x) => x[0] === key);
      row.classList.toggle("warn1066", !!item);
      if (item) row.title = item[2];
    }
  }
}
function lateWarning1066() {
  if (
    campaign.lateWarning1066 ||
    !players.length ||
    clockRound1016() < 34 ||
    ["setup", "over"].includes(phase)
  )
    return;
  campaign.lateWarning1066 = true;
  const st = window.smsState1001(),
    m = {
      name: "Überlebende – Gruppe",
      sender1065a: "System",
      msg: "Es ist 23 Uhr. Nur noch eine Stunde bis Mitternacht. Nutzt einen freigeschalteten Fluchtweg!",
      time: round,
      stamp1058: "23:00",
    };
  if (queueNPCMessage1065a(st, m)) campaign.npcNew1006 = true;
  persist();
}
