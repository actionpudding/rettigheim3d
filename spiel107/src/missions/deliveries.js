(() => {
  const names = ["Alex", "Jana", "Adam", "Vanessa", "Krissi", "Jürgen"];
  function dialog(id, title) {
    const d = document.createElement("dialog");
    d.id = id;
    const h = document.createElement("h2");
    h.textContent = title;
    d.append(h);
    document.body.append(d);
    d.addEventListener("close", () => d.remove());
    return d;
  }
  window.boardHeli1022 = function () {
    const h = heli1013(),
      p = players[current];
    if (
      !p ||
      !h.landed ||
      escapeUsed1065(106) ||
      p.pos !== 106 ||
      p.escaped ||
      p.down ||
      p.z ||
      busy ||
      !["roll", "done"].includes(phase) ||
      window.autoEnding1030Active
    )
      return;
    const eligible = players
      .map((x, i) => ({ x, i }))
      .filter(({ x }) => x.pos === 106 && !x.down && !x.escaped && !x.z && !x.dead949);
    const companions = escapeCast1065a();
    const options = [
      ...eligible.map(({ x, i }) => ({ name: x.name, i })),
      ...companions.map((name) => ({ name })),
    ];
    const d = dialog("heliDialog1022", "Hubschrauber – maximal 5 Personen");
    const status = document.createElement("p");
    d.append(status);
    const selected = new Set();
    const boxes = [];
    for (const o of options) {
      const l = document.createElement("label"),
        c = document.createElement("input");
      c.type = "checkbox";
      if (selected.size < 5) {
        selected.add(o);
        c.checked = true;
      }
      c.onchange = () => {
        if (c.checked && selected.size >= 5) {
          c.checked = false;
        } else if (c.checked) selected.add(o);
        else selected.delete(o);
        sync();
      };
      l.append(c, document.createTextNode(" " + o.name + (o.i === undefined ? " (NPC)" : " (Spieler)")));
      d.append(l);
      boxes.push([o, c]);
    }
    function sync() {
      status.textContent =
        selected.size +
        "/5 Plätze belegt" +
        (selected.size === 5 ? " – Hubschrauber voll. Nicht ausgewählte Personen bleiben zurück." : "");
      go.disabled = !Array.from(selected).some((o) => o.i !== undefined);
    }
    btn(d, "Abfliegen", () => {
      if (
        escapeUsed1065(106) ||
        !h.landed ||
        players[current] !== p ||
        p.pos !== 106 ||
        p.escaped ||
        p.down ||
        p.z ||
        busy ||
        !["roll", "done"].includes(phase) ||
        window.autoEnding1030Active
      )
        return;
      const aboard = [...selected];
      if (!aboard.some((o) => o.i !== undefined) || aboard.length > 5) return;
      const previous = {
        npc: snapshotDepartures1065a(),
        ending: campaign.ending941 ? JSON.parse(JSON.stringify(campaign.ending941)) : undefined,
        used: campaign.escapeUsed1065 ? { ...campaign.escapeUsed1065 } : undefined,
        joined: [...(campaign.joined1012 || [])],
        escapes: [...(campaign.escaped || [])],
        remaining,
        phase,
        players: players.map((x) => ({ escaped: x.escaped, inside: x.inside })),
      };
      try {
        const e = (campaign.ending941 ??= { shown: false, routes: {}, rescued: [] });
        for (const o of aboard) {
          if (o.i !== undefined) {
            const x = players[o.i];
            x.escaped = true;
            x.inside = false;
            e.routes[o.i] = "Hubschrauber";
            campaign.escaped.push(x.name + " (Hubschrauber)");
          } else if (!e.rescued.includes(o.name)) e.rescued.push(o.name);
        }
        campaign.joined1012 = companions.filter((n) => !e.rescued.includes(n));
        h.departed = true;
        markEscape1065(106);
        phase = "done";
        remaining = 0;
        d.close();
        persist();
        e.heliLost1034 = aboard.filter((o) => o.i === undefined).map((o) => o.name);
        markNPCDeparted1065a(e.heliLost1034, "Hubschrauber");
        persist();
        if (
          !window.previewHeli1034(() => {
            if (players[current]?.escaped) window.continueEscape1038();
            else {
              endTurn();
              persist();
            }
          }, e.heliLost1034)
        )
          throw Error("Endsequenz konnte nicht geöffnet werden.");
      } catch (error) {
        h.departed = false;
        campaign.ending941 = previous.ending;
        campaign.escapeUsed1065 = previous.used;
        campaign.joined1012 = previous.joined;
        restoreDepartures1065a(previous.npc);
        campaign.escaped = previous.escapes;
        remaining = previous.remaining;
        phase = previous.phase;
        players.forEach((x, i) => Object.assign(x, previous.players[i]));
        persist();
        try {
          render();
        } catch (e) {}
        alert("Flucht konnte nicht gestartet werden: " + error.message);
      }
    });
    const go = d.lastElementChild;
    btn(d, "Noch bleiben – Zug beenden", () => {
      d.close();
      phase = "done";
      remaining = 0;
      endTurn();
    });
    sync();
    d.showModal();
  };
  open937 = function () {
    if (busy || !players.length) return;
    campaign.npcNew1006 = false;
    const d = dialog("missionDialog1022", "Missionsbuch");
    if (campaign.notes1046?.found)
      btn(d, "Fundzettel – Standorte der Überlebenden", () => {
        d.close();
        window.openNotes1046(false);
      });
    const ps = campaign.story925?.people || {},
      a = campaign.alex1010 || {},
      f = campaign.forest1014 || {},
      h = heli1013();
    const done = (n) => ps[n]?.side938?.status === "Erfüllt";
    const steps = (n) => ps[n]?.side938?.stage997 || 0;
    const data = Catalog.read("missions.delivery", a, f, h, done, steps, ps);
    for (const n of names) {
      const v = ps[n];
      if (!v || !(v.met || v.phone || ["Gut", "Neutral", "Schlecht"].includes(v.result))) continue;
      const sec = document.createElement("section"),
        title = document.createElement("strong");
      title.textContent =
        n + (done(n) ? " – Abgeschlossen" : v.result === "Gut" ? " – Offen" : " – Vertrauen fehlt");
      sec.append(title);
      if (v.result !== "Gut") {
        const hint = document.createElement("p");
        hint.textContent =
          v.retryRound > round
            ? "Erneutes Gespräch in " + (v.retryRound - round) + " Runde(n) möglich."
            : "Erneut mit " + n + " sprechen, um Vertrauen zu gewinnen.";
        sec.append(hint);
      }
      for (const [label, ok] of [["Vertrauen gewonnen", ps[n].result === "Gut"], ...data[n]]) {
        const row = document.createElement("p");
        row.textContent = (ok ? "✓ " : "○ ") + label;
        row.style.color = ok ? "#315b32" : "#382619";
        sec.append(row);
      }
      if (["Alex", "Jana"].includes(n)) {
        for (const id of n === "Alex" ? [67, 107] : [20, 92]) {
          const r = document.createElement("p");
          r.textContent =
            fmt(id) +
            " – " +
            missionSearch1064(id).label +
            ": " +
            (missionHeld1064(missionSearch1064(id))
              ? "Gegenstand vorhanden / Aufgabe erfüllt"
              : Math.max(0, 2 - attempts1064(id)) + " von 2 Chancen");
          sec.append(r);
        }
      }
      if (!done(n)) {
        const clue = document.createElement("p");
        clue.textContent =
          "Hinweis: " +
          (n === "Adam" && h.bandage
            ? "Wir brauchen eine Signalrakete. Schau mal bei irgendwelchen Notfallvorräten nach. Normalerweise würde ich dafür eine Rakete bei Amazon bestellen, aber der Lieferdienst scheint gerade Probleme zu haben."
            : {
                Alex: "Ich kann aus fast jedem Schrotthaufen ein Auto machen. Aber nicht mit bloßen Händen. Such mal dort, wo Motoren repariert werden. Sprit wäre auch nicht schlecht. Schieben ist unter meiner Würde. Werkzeug könnte auch in Klines Lagerhaus (074) liegen.",
                Jana: "Ich sterbe! Nicht wegen der Zombies, sondern vor Hunger. Schau mal, wo es morgens frische Brötchen gibt. Und wo Kinder sind, gibt's bestimmt Schokolade. Die brauchen sie jetzt sowieso nicht mehr.",
                Adam: "Such mal dort, wo normalerweise ein Erste-Hilfe-Kasten hängen müsste. Ich würde dir ja selbst einen verkaufen, aber meine Lagerbestände sind momentan etwas kritisch.",
                Vanessa:
                  "Der Sanitäter steckt fest. Wir müssen die Tür aufbekommen und ihn da rausholen. Falls du keine Kraft hast, mach Platz. Ich hab heute sowieso noch nicht trainiert.",
                Krissi:
                  "Such bitte Jürgen. Der wollte einen Fluchtweg finden. Wahrscheinlich läuft der Idiot gerade einen Marathon, während ich hier auf ihn warte. Bring mir wenigstens ein Lebenszeichen von ihm!",
                Jürgen:
                  "Bei meinem letzten Lauf bin ich an einem kleinen Ort der Andacht am Waldrand vorbeigekommen. Da könnte noch eine Wanderkarte liegen. Ohne Karte landen wir nachher in Bayern. Ich will aber nach Düsseldorf. Da gibt's wenigstens vernünftiges Altbier.",
              }[n]);
        clue.style.cssText = "font-size:16px;line-height:1.45;color:#151515;padding:8px 0;margin:6px 0";
        sec.append(clue);
      }
      d.append(sec);
    }
    if (!d.querySelector("section"))
      d.append(document.createTextNode("Noch keine NPC-Mission entdeckt."));
    btn(d, "Schließen", () => d.close());
    persist();
    $("mission937")?.classList.remove("new937");
    d.showModal();
  };
})();
