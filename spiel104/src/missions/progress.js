function ms937() {
  return (campaign.m937 ??= {
    gear: false,
    route: null,
    decision: null,
    companions: null,
    announced: 0,
  });
}
function people937() {
  return campaign.story925?.people || {};
}
function missionText() {
  return "Entkomme vor Mitternacht";
}
function advanceMission() {} // progression exclusively evaluated from milestones
function renderCampaign() {
  let p = players[current],
    m = ms937();
  if (!p) return;
  m.gear ||=
    players.some((v) => v.inv.some((i) => i !== "Handy")) ||
    Object.values(ground).some((a) => a.some((i) => i !== "Handy"));
  let q = $("campaignPanel");
  if (!q) {
    q = document.createElement("section");
    q.id = "campaignPanel";
    $("explore").before(q);
  }
  q.replaceChildren();
  let h = document.createElement("h3");
  h.textContent = missionText();
  q.append(h);
  btn(q, "Missionsbuch", open937);
  if (p.z || p.down || p.escaped || !["roll", "done"].includes(phase)) return;
  function task(label, fn) {
    if (phase === "roll")
      btn(q, label, () => {
        if (busy || p !== players[current] || p.down || p.escaped || phase !== "roll") return;
        fn();
        phase = "done";
        render();
      });
  }
  function check(label, attr, target, fn) {
    if (phase === "roll")
      btn(q, label, () =>
        animateDie(20, (w) => {
          if (probe49(p, attr, w, target)) {
            fn();
            log(label + ": Erfolg");
          } else log(label + ": fehlgeschlagen");
          phase = "done";
          render();
        }),
      );
  }
  function escapeVia(route) {
    return escape1064a(p, route);
  }

  if (p.pos === 5 && exitUnlocked1051(5)) {
    if (!campaign.story925?.people?.Alex?.phone && !campaign.key && !hasMission994("Autoschlüssel"))
      check("Autoschlüssel suchen – W20", 2, 12, () => giveMission994(p, "Autoschlüssel"));
    if (!campaign.key && p.inv.includes("Autoschlüssel"))
      task("Autoschlüssel einsetzen", () => {
        p.inv.splice(p.inv.indexOf("Autoschlüssel"), 1);
        campaign.key = true;
      });
    if (!campaign.alex1010?.tools && !campaign.car && p.inv.includes("Werkzeugkasten"))
      check("Auto reparieren – W20", 2, 14, () => {
        p.inv.splice(p.inv.indexOf("Werkzeugkasten"), 1);
        campaign.car = true;
      });
    if (!campaign.alex1010?.fuel && !campaign.fuel && p.inv.includes("Benzinkanister"))
      task("Auto betanken", () => {
        p.inv.splice(p.inv.indexOf("Benzinkanister"), 1);
        campaign.fuel = true;
      });
    if ((campaign.key || p.inv.includes("Autoschlüssel")) && campaign.car && campaign.fuel)
      btn(q, "Mit dem Auto fliehen", () => escapeVia("Auto"));
  }
  if (p.pos === 174 && window.forestReady1014?.())
    btn(q, "Durch den Wald fliehen", () => escapeVia("Wald"));
  if (false && p.pos === 107) {
    if (campaign.rescue === null && p.inv.includes("Handy"))
      task("Rettung anfordern", () => {
        campaign.rescue = round + 3;
        log("Hubschrauber kommt in drei Runden.");
      });
    else if (campaign.rescue !== null) {
      let a = document.createElement("p");
      a.textContent = "Rettung in " + Math.max(0, campaign.rescue - round) + " Runden";
      q.append(a);
      if (round >= campaign.rescue) task("Hubschrauber besteigen", () => escapeVia("Hubschrauber"));
    }
  }
}
function escape1064a(p, route) {
  const car = route === "Auto",
    id = car ? 5 : 174;
  if (
    !["Auto", "Wald"].includes(route) ||
    !p ||
    players[current] !== p ||
    p.pos !== id ||
    p.down ||
    p.z ||
    p.escaped ||
    busy ||
    !["roll", "done"].includes(phase) ||
    escapeUsed1065(id)
  )
    return false;
  const a = campaign.alex1010,
    ready = car
      ? exitUnlocked1051(5) &&
        campaign.car &&
        campaign.fuel &&
        (campaign.key || p.inv.includes("Autoschlüssel"))
      : window.forestReady1014?.();
  if (!ready) {
    alert("Die Fluchtbedingungen sind noch nicht erfüllt.");
    return false;
  }
  if (window.autoEnding1030Active) {
    if (document.querySelector("#auto1030[open],#mid1037[open]")) {
      alert("Eine Endsequenz läuft bereits.");
      return false;
    }
    window.autoEnding1030Active = false;
  }
  const previous = {
    npc: snapshotDepartures1065a(),
    escaped: p.escaped,
    inside: p.inside,
    remaining,
    phase,
    key: campaign.key,
    inv: [...p.inv],
    escapes: [...(campaign.escaped || [])],
    ending: campaign.ending941 ? JSON.parse(JSON.stringify(campaign.ending941)) : undefined,
    joined: [...(campaign.joined1012 || [])],
    used: campaign.escapeUsed1065 ? { ...campaign.escapeUsed1065 } : undefined,
  };
  try {
    if (car) {
      campaign.key = true;
      const i = p.inv.indexOf("Autoschlüssel");
      if (i >= 0) p.inv.splice(i, 1);
    }
    p.escaped = true;
    p.inside = false;
    remaining = 0;
    phase = "done";
    (campaign.escaped ??= []).push(p.name + " (" + route + ")");
    $("scenePopup").hidden = true;
    $("mobilePanel96").hidden = true;
    markEscape1065(id);
    storyEnding922(p, route);
    log(p.name + " ist entkommen: " + route);
    persist();
    return true;
  } catch (error) {
    console.error("Flucht " + route, error);
    p.escaped = previous.escaped;
    p.inside = previous.inside;
    p.inv = previous.inv;
    remaining = previous.remaining;
    phase = previous.phase;
    campaign.key = previous.key;
    campaign.escaped = previous.escapes;
    campaign.ending941 = previous.ending;
    campaign.joined1012 = previous.joined;
    restoreDepartures1065a(previous.npc);
    campaign.escapeUsed1065 = previous.used;
    document.querySelector("#auto1030")?.remove();
    window.autoEnding1030Active = false;
    persist();
    alert("Flucht konnte nicht gestartet werden: " + error.message);
    return false;
  }
}
function open937() {}
function vote937() {
  let eligible = players.filter((p) => !p.z && !p.down && !p.escaped),
    votes = [],
    i = 0;
  if (!eligible.length) return;
  function show() {
    sceneCard(
      "Die letzte Sperre – " + eligible[i].name,
      "Ein Notruf erreicht euch. Vanessa warnt vor einer Horde. Alex drängt zur Eile. Helft ihr den Eingeschlossenen oder sichert ihr zuerst den Fluchtweg?",
      "event",
      [
        ["Helfen", () => next(0)],
        ["Fluchtweg sichern", () => next(1)],
      ],
    );
  }
  function next(v) {
    votes.push(v);
    if (++i < eligible.length) {
      show();
      return;
    }
    let yes = votes.filter((x) => x === 0).length,
      choice =
        yes * 2 === votes.length
          ? (votes[eligible.indexOf(players[current])] ?? votes[0])
          : yes * 2 > votes.length
            ? 0
            : 1;
    ms937().decision = choice === 0 ? "Helfen" : "Sichern";
    for (let p of eligible) p.en = cap(p.en - (choice === 0 ? 15 : 5));
    if (choice === 0) spawnZombie();
    log("Gruppenentscheidung: " + ms937().decision);
    render();
    open937();
  }
  show();
}
function companions937() {
  let m = ms937(),
    names = Object.entries(people937())
      .filter(([k, v]) => v.result === "Gut")
      .map(([k]) => k),
    selected = [];
  function show(i) {
    if (i >= names.length) {
      m.companions = selected;
      render();
      open937();
      return;
    }
    sceneCard(
      "Wer kommt mit? – " + names[i],
      "Entscheidet, ob diese Person zur Fluchtgruppe gehören soll.",
      "event",
      [
        [
          "Mitnehmen",
          () => {
            selected.push(names[i]);
            show(i + 1);
          },
        ],
        ["Zurücklassen", () => show(i + 1)],
      ],
    );
  }
  show(0);
}
