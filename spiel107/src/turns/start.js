function start() {
  let pp = [];
  for (let i = 0; i < +$("count").value; i++) {
    let a = attrs.map((_, j) => +$("a" + i + "_" + j).value);
    if (
      a.some((x) => !Number.isInteger(x) || x < 0 || x > Balance.maxAttribute) ||
      a.reduce((x, y) => x + y, 0) !== Balance.budget
    ) {
      $("error").textContent = "Genau " + Balance.budget + " Attributpunkte pro Spieler verteilen.";
      return;
    }
    pp.push({
      name: $("name" + i).value || "Spieler",
      sex: $("sex" + i).value,
      portrait918: picks918[i],
      a,
      pos: 0,
      hp: testConfig1016?.hp ?? 100,
      inf: 0,
      en: testConfig1016?.en ?? 100,
      inv:
        testMode1015 && testConfig1016?.items !== false && i === 0
          ? "Küchenmesser|Hammer|Baseballschläger|Brecheisen|Axt|Machete|Rohrzange|Verband|Verbandskasten|Medikamente|Energy-Drink|Lebensmittel|Schokolade|Schmerztabletten|Wasserflasche|Traubenzucker|Handy|Taschenlampe|Rucksack|Großer Rucksack|Seil|Bolzenschneider|Dietrich|Fernglas|Autoschlüssel|Werkzeugkasten|Benzinkanister|Abschiedsbrief|Wanderkarte|Signalrakete".split(
              "|",
            )
          : ["Handy"],
      test1015: testMode1015 && testConfig1016?.items !== false && i === 0,
      weapon: "Fäuste",
      z: false,
    });
  }
  draft92 = pp;
  $("setup").hidden = true;
  $("prologue92").hidden = false;
  storyIndex922 = 0;
  if (testConfig1016?.skip) begin92();
  else prologue1005();
}
function begin92() {
  if (!draft92) return;
  delete campaign.notes1046;
  players = draft92;
  Exploration.restore();
  draft92 = null;
  setTestStart1065a();
  campaign.notes1046 = { start: round, found: false, sent: false };
  $("prologue92").hidden = true;
  zombies = [];
  refill1058();
  phase = "roll";
  warn1058();
  $("setup").hidden = true;
  $("game").hidden = false;
  log(clockLabel1065a() + " – Ihr erwacht in der Kirche.");
  render();
}
