function eventOpen1050e(p, id) {
  if (+id === 174 && (escapeUsed1065(174) || exitUnlocked1051(174))) return false;
  return (
    !searched.includes(id) && !(campaign.eventAttempts1050e?.[id] || []).includes(players.indexOf(p))
  );
}
function eventFinish1050e(p, id, closed) {
  const a = ((campaign.eventAttempts1050e ??= {})[id] ??= []);
  const i = players.indexOf(p);
  if (!a.includes(i)) a.push(i);
  if (closed || players.every((v, j) => v.escaped || a.includes(j))) {
    if (!searched.includes(id)) searched.push(id);
  }
}
function eventRoll() {
  if (phase !== "event" || busy) return;
  if (custom63[players[current].pos]?.options?.length) {
    showArrival();
    return;
  }
  animateDie(20, eventResolved);
}
function eventResolved(w) {
  let p = players[current],
    result = "",
    item = null;
  log("W20: " + w);
  let custom = custom63[p.pos];
  if (custom) {
    let success = probe49(p, custom.attr, w, custom.target);
    eventFinish1050e(p, p.pos, success);
    if (success && custom.loot) {
      item = custom.loot;
      if (p.inv.length < capacity(p)) p.inv.push(item);
      else {
        (ground[p.pos] ??= []).push(item);
        item = null;
      }
    }
    if (!success) p.hp = cap(p.hp - custom.damage);
    result = success
      ? "Erfolg" + (custom.loot ? " · " + custom.loot + (item ? " erhalten" : " liegt am Boden") : "")
      : "Misserfolg · −" + custom.damage + " Gesundheit";
    phase = "done";
    log(result);
    render();
    sceneCard(events[p.pos][0] + " · W20: " + w, result, "event", [
      [
        "Weiter",
        () => {
          if (item) showLoot(p, item);
        },
      ],
    ]);
    return;
  }
  let type = specialTypes[p.pos];
  if (type) {
    let c = eventCheck(p),
      score = w + c.value,
      target = c.target;
    const success = probe49(p, c.index, w, target);
    eventFinish1050e(p, p.pos, success || type === "person");
    if (success) {
      if (type === "obstacle") {
        result = "Du überwindest das Hindernis ohne Schaden.";
      } else {
        item = loot[die(loot.length) - 1];
        if (p.inv.length < capacity(p)) {
          p.inv.push(item);
          result = "Du erhältst: " + item;
        } else {
          (ground[p.pos] ??= []).push(item);
          result = "Inventar voll. Am Boden: " + item;
          item = null;
        }
      }
    } else {
      result =
        type === "obstacle"
          ? "Du verletzt dich am Hindernis. −10 Gesundheit."
          : type === "person"
            ? "Die Person geht weiter."
            : "Du findest nichts.";
      if (type === "obstacle") p.hp = cap(p.hp - 10);
    }
    phase = "done";
    log(result);
    render();
    sceneCard(events[p.pos][0] + " · W20: " + w, result, "event", [
      [
        "Weiter",
        () => {
          if (item) showLoot(p, item);
        },
      ],
    ]);
    return;
  }
  eventFinish1050e(p, p.pos, true);
  if (
    w === 1 &&
    Math.random() < Odds.fumble &&
    !p.z &&
    zombies.filter((z) => z.hp > 0).length < zombieLimit()
  ) {
    if (!zombies.some((z) => z.hp > 0 && z.pos === p.pos))
      zombies.push({ pos: p.pos, hp: 50, type: 0, art919: Math.floor(Math.random() * 10) });
    p.inside = false;
    encounter();
    result = "Ein Zombie taucht auf! Bereite dich auf den Kampf vor.";
  } else {
    if (w >= 4 && w <= 5) {
      p.hp = cap(p.hp - 10);
      result = "Du verletzt dich. −10 Gesundheit.";
      log("Verletzung.");
    } else if (w >= 13 && p.inv.length < capacity(p)) {
      item = loot[die(loot.length) - 1];
      p.inv.push(item);
      result = "Du entdeckst einen Gegenstand: " + item + ".";
      log(p.name + " gefunden: " + item);
    } else {
      result = "Du findest nichts Brauchbares. Du kannst deinen Weg fortsetzen.";
      log("Keine Ausbeute.");
    }
    phase = "done";
  }
  render();
  sceneCard("Ereignis · W20: " + w, result, "event", [
    [
      "Weiter",
      () => {
        if (item) showLoot(p, item);
      },
    ],
  ]);
}
