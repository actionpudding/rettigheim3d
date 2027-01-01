(() => {
  const oldArrival = showArrival;
  function heliCard1021() {
    const p = players[current];
    if (!p || p.pos !== 106 || p.down || p.escaped || p.z || busy || !["roll", "done"].includes(phase))
      return false;
    const h = heli1013(),
      people = campaign.story925?.people || {};
    if (people.Vanessa?.side938?.status === "Erfüllt" || campaign.joined1012?.includes("Vanessa"))
      h.medic = true;
    if (people.Adam?.side938?.status === "Erfüllt" || campaign.joined1012?.includes("Adam"))
      h.bandage = true;
    const actions = [];
    let msg = "";
    function valid() {
      return players[current] === p && p.pos === 106 && !p.down && !p.escaped && !busy;
    }
    if (escapeUsed1065(106)) msg = "Der Hubschrauber ist bereits abgeflogen.";
    else if (h.start !== null) {
      msg = h.landed
        ? "Der Hubschrauber ist gelandet. Noch " +
          Math.max(0, h.start + 5 - round) +
          " Runden Zeit zum Einsteigen."
        : "Signal gesehen. Ankunft in " + Math.max(0, h.start + 3 - round) + " Runden.";
      if (h.landed)
        actions.push([
          "Jetzt mit Hubschrauber fliehen",
          () => {
            if (!valid()) return;
            renderCampaign();
            const b = [...$("campaignPanel").querySelectorAll("button")].find(
              (b) => b.textContent === "Jetzt mit Hubschrauber fliehen",
            );
            if (b) b.click();
          },
        ]);
    } else {
      msg = [
        (h.medic ? "✓" : "✗") + " Rettungsleitstelle bekannt",
        (h.called ? "✓" : "✗") + " Notruf gesendet",
        (p.inv.includes("Signalrakete") ? "✓" : "✗") + " Signalrakete im Inventar",
      ].join("\n");
      if (h.medic && !h.called)
        actions.push([
          "Notruf senden",
          () => {
            if (!valid()) return;
            h.called = true;
            heliMessage1013(
              "Rettungsleitstelle",
              "Notruf erhalten. Zünden Sie die Signalrakete am Festplatz.",
            );
            persist();
            render();
            heliCard1021();
          },
        ]);
      if (h.called && p.inv.includes("Signalrakete"))
        actions.push([
          "Signalrakete zünden",
          () => {
            if (!valid()) return;
            renderCampaign();
            const b = [...$("campaignPanel").querySelectorAll("button")].find(
              (b) => b.textContent === "Signalrakete zünden",
            );
            if (b) {
              b.click();
              heliCard1021();
            }
          },
        ]);
    }
    actions.push([
      "Noch bleiben",
      () => {
        if (valid()) {
          phase = "done";
          remaining = 0;
          endTurn();
        }
      },
    ]);
    sceneCard("Festplatz – Feld 106", msg, "event", actions);
    return true;
  }
  showArrival = function () {
    if (!heliCard1021()) return oldArrival();
  };
})();
