function heli1013() {
  return (campaign.heli1013 ??= {
    medic: false,
    bandage: false,
    flareFound: false,
    called: false,
    start: null,
    wave: 0,
    departed: false,
  });
}
function heliMessage1013(name, msg) {
  const st = (campaign.story925 ??= { people: {}, inbox: [], pending: [], cursor: 0, pairs: {} });
  const m = { name, msg, time: round };
  if (queueNPCMessage1065a(st, m)) campaign.npcNew1006 = true;
}

function isMission994(i) {
  return ["Autoschlüssel", "Werkzeugkasten", "Benzinkanister", "Abschiedsbrief"].includes(i);
}
function usedMission994(i) {
  return !!{
    Autoschlüssel: campaign.key,
    Werkzeugkasten: campaign.car || campaign.alex1010?.tools,
    Benzinkanister: campaign.fuel || campaign.alex1010?.fuel,
    Abschiedsbrief: campaign.letter994,
  }[i];
}
function hasMission994(i) {
  return (
    usedMission994(i) ||
    players.some((p) => !p.escaped && !p.dead949 && p.inv.includes(i)) ||
    Object.values(ground).some((a) => a.includes(i))
  );
}
function giveMission994(p, i) {
  if (hasMission994(i)) return i + " bereits vorhanden oder eingesetzt";
  if (p.inv.length < capacity(p)) {
    p.inv.push(i);
    return i + " erhalten";
  }
  (ground[p.pos] ??= []).push(i);
  return i + " liegt am Boden";
}
function giveFood1065a(p, i) {
  if (p.inv.length < capacity(p)) {
    p.inv.push(i);
    return i + " erhalten";
  }
  (ground[p.pos] ??= []).push(i);
  return i + " liegt am Boden";
}
function kind994(i) {
  return isMission994(i)
    ? "mission"
    : weapons[i]
      ? "weapon"
      : [
            "Verband",
            "Verbandskasten",
            "Medikamente",
            "Energy-Drink",
            "Lebensmittel",
            "Schokolade",
          ].includes(i)
        ? "consumable"
        : "gear";
}
function itemInfo994Base1051(i) {
  return isMission994(i)
    ? "◆ Einzigartiger Missionsgegenstand · " +
        {
          Autoschlüssel: "Fluchtauto starten",
          Werkzeugkasten: "Fluchtauto reparieren",
          Benzinkanister: "Fluchtauto betanken",
          Abschiedsbrief: "Ein letztes Versprechen",
        }[i] +
        " · Nur bei passender Mission verwendbar."
    : weapons[i]
      ? weapons[i][0] +
        " Grundschaden · " +
        weapons[i][1] +
        " Energie pro Angriff" +
        (i === "Hammer" ? " · Barrikade kostet 5 Energie weniger." : "")
      : {
          Verband: "+10 Gesundheit",
          Verbandskasten: "+30 Gesundheit",
          Medikamente: "−20 Infektion",
          "Energy-Drink": "+25 Energie",
          Lebensmittel: "+15 Energie",
          Schokolade: "+10 Energie",
          Rucksack: "12 Inventarplätze",
          "Großer Rucksack": "16 Inventarplätze",
          Handy: "Nachrichten und Missionen",
          Taschenlampe: "Aktiv ausrüsten für Licht bei Dunkelheit",
        }[i] || "Ausrüstung";
}
function normalize994() {
  const quest = campaign.side949?.[8];
  if (
    quest &&
    !quest.finished &&
    !campaign.letter994 &&
    !hasMission994("Abschiedsbrief") &&
    players.length
  ) {
    const p = players[current] || players[0];
    giveMission994(p, "Abschiedsbrief");
  }
  const seen = new Set();
  for (const a of [...players.map((p) => p.inv), ...Object.values(ground)]) {
    for (let j = 0; j < a.length;) {
      const i = a[j];
      if (isMission994(i)) {
        if (seen.has(i) || usedMission994(i)) {
          a.splice(j, 1);
          continue;
        }
        seen.add(i);
      }
      j++;
    }
  }
}
