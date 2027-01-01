const art1006 = {
  1: IMAGE1062[176],
  4: IMAGE1062[179],
  7: IMAGE1062[182],
  11: IMAGE1062[186],
  15: IMAGE1062[190],
  19: IMAGE1062[194],
};
const buildings1006 = Catalog.read("actions.buildings1006");

weapons.Machete = [25, 15];
weapons.Rohrzange = [15, 10];
const oldInfo1006 = itemInfo994;
itemInfo994 = function (i) {
  return (
    {
      Schmerztabletten: "+15 Gesundheit",
      Wasserflasche: "+10 Energie",
      Traubenzucker: "+20 Energie",
      Seil: "Ermöglicht Kletter- und Rettungsaktionen.",
      Bolzenschneider: "Öffnet Ketten und Schlösser.",
      Dietrich: "Öffnet Schlösser leise.",
      Fernglas: "Erkundet entfernte Gefahren.",
      Wanderkarte: "Hinweis auf den Waldweg.",
      Signalrakete: "Signal für die Rettung.",
      Brecheisen: "25 Schaden · 15 Energie · Türen aufhebeln",
      Hammer: "15 Schaden · 10 Energie · Barrikaden bauen",
      Axt: "30 Schaden · 20 Energie · Hindernisse beseitigen",
      Machete: "25 Schaden · 15 Energie · Gestrüpp entfernen",
      Rohrzange: "15 Schaden · 10 Energie · Ventile öffnen",
      Küchenmesser: "10 Schaden · 5 Energie · Seile schneiden",
      Baseballschläger: "20 Schaden · 10 Energie · Fenster einschlagen",
      Taschenlampe: "Ausgerüstet: Zombies zwei Straßenfelder früher erkennen; dunkle Räume durchsuchen.",
    }[i] || oldInfo1006(i)
  );
};
const oldMission1006 = isMission994;
isMission994 = (i) => oldMission1006(i) || ["Wanderkarte", "Signalrakete"].includes(i);
const oldKind1006 = kind994;
kind994 = (i) =>
  ["Schmerztabletten", "Wasserflasche", "Traubenzucker"].includes(i) ? "consumable" : oldKind1006(i);
const oldLoot1006 = showLoot;
showLoot = function (p, i, m) {
  oldLoot1006(p, i, m);
  $("lootInfo").textContent = itemInfo994(i) + (m === "ground" ? " · Liegt am Boden" : "");
};
for (const [id, b] of Object.entries(buildings)) {
  const d = buildings1006[id];
  if (d) {
    b.name = d[0];
    sceneDescriptions[b.name] = d[1];
  }
}
const oldScene1006 = sceneCard;
sceneCard = function (t, d, k, a) {
  oldScene1006(t, d, k, a);
  const p = players[current],
    b = buildings[p?.pos],
    v = buildings1006[p?.pos];
  if (b && v && k === b.name) {
    $("sceneText").textContent = d;
  }
};
const oldMenu1006 = itemMenu933;
itemMenu933 = function (p, i) {
  oldMenu1006(p, i);
  const item = p.inv[i],
    effect = { Schmerztabletten: ["hp", 15], Wasserflasche: ["en", 10], Traubenzucker: ["en", 20] }[
      item
    ];
  if (
    !effect ||
    busy ||
    p !== players[current] ||
    p.down ||
    p.escaped ||
    (phase === "fight" && campaign.duel1048b?.pending) ||
    !["roll", "done", "fight"].includes(phase)
  )
    return;
  let b = document.createElement("button");
  b.textContent = "Benutzen";
  b.onclick = () => {
    if (
      p.inv[i] !== item ||
      busy ||
      p !== players[current] ||
      p.down ||
      p.escaped ||
      (phase === "fight" && campaign.duel1048b?.pending)
    )
      return;
    p[effect[0]] = cap(p[effect[0]] + effect[1]);
    p.inv.splice(i, 1);
    $("scenePopup").hidden = true;
    if (phase === "fight") fight("item");
    else render();
    persist();
  };
  $("sceneActions").prepend(b);
};
open937 = function () {
  if (!players.length || busy) return;
  campaign.npcNew1006 = false;
  const people = campaign.story925?.people || {},
    tasks = Catalog.read("missions.tasks");
  const text = Object.entries(people)
    .filter(([n, v]) => v.phone && v.result === "Gut")
    .map(([n, v]) => {
      const task = ["Krissi", "Jürgen"].includes(n)
        ? window.forestTask1014?.(n)
        : n === "Alex"
          ? window.alexTask1010?.()
          : v.side938?.status === "Erfüllt" || v.side938?.status === "Abgelehnt"
            ? null
            : tasks[n];
      return task ? n + " – " + task : null;
    })
    .filter(Boolean)
    .join("\n\n");
  persist();
  sceneCard("Aktive Missionen", text || "Keine aktiven Missionen.", "npc", [
    [
      "Schließen",
      () => {
        render();
      },
    ],
  ]);
};
const oldRender1006 = render;
render = function () {
  oldRender1006();
  $("mission937")?.classList.toggle("new937", !!campaign.npcNew1006);
};
