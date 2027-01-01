(() => {
  const arrival = showArrival;
  function exitCard1017() {
    const p = players[current];
    if (p?.pos === 174 && phase === "event" && (escapeUsed1065(174) || exitUnlocked1051(174))) {
      phase = "done";
      remaining = 0;
    }
    if (!p || p.down || p.z || p.escaped || busy || !["roll", "done"].includes(phase)) return false;
    const car = p.pos === 5,
      forest = p.pos === 174;
    if ((!car && !forest) || !exitUnlocked1051(p.pos)) return false;
    const a = campaign.alex1010,
      ready = car
        ? !!(campaign.car && campaign.fuel && (campaign.key || p.inv.includes("Autoschlüssel")))
        : !!window.forestReady1014?.();
    const route = car ? "Auto" : "Wald";
    const actions = [];
    if (ready)
      actions.push([
        car ? "Mit dem Auto fliehen" : "Durch den Wald fliehen",
        () => escape1064a(p, route),
      ]);
    actions.push(["Noch bleiben", () => {}]);
    if (car && !ready) {
      if (!campaign.car && p.inv.includes("Werkzeugkasten") && !a?.tools)
        actions.unshift([
          "Auto reparieren – W20",
          () =>
            animateDie(20, (w) => {
              if (w + p.a[2] >= 14) {
                p.inv.splice(p.inv.indexOf("Werkzeugkasten"), 1);
                campaign.car = true;
              } else log("Reparatur fehlgeschlagen");
              phase = "done";
              render();
              persist();
              exitCard1017();
            }),
        ]);
      if (!campaign.fuel && p.inv.includes("Benzinkanister") && !a?.fuel)
        actions.unshift([
          "Auto betanken",
          () => {
            p.inv.splice(p.inv.indexOf("Benzinkanister"), 1);
            campaign.fuel = true;
            render();
            persist();
            exitCard1017();
          },
        ]);
      if (
        !campaign.key &&
        !a?.key &&
        !hasMission994("Autoschlüssel") &&
        !campaign.story925?.people?.Alex?.phone
      )
        actions.unshift([
          "Autoschlüssel suchen – W20",
          () =>
            animateDie(20, (w) => {
              if (w + p.a[2] >= 12) giveMission994(p, "Autoschlüssel");
              else log("Kein Schlüssel gefunden");
              phase = "done";
              render();
              persist();
              exitCard1017();
            }),
        ]);
    }
    const msg = car
      ? ready
        ? "Das Auto ist fahrbereit. Ihr könnt Rettigheim verlassen."
        : "Noch benötigt: " +
          [
            !campaign.car ? "Reparatur" : null,
            !campaign.fuel ? "Treibstoff" : null,
            !(campaign.key || p.inv.includes("Autoschlüssel")) ? "Autoschlüssel" : null,
          ]
            .filter(Boolean)
            .join(", ") +
          "."
      : ready
        ? "Der Waldweg ist gesichert. Ihr könnt Rettigheim verlassen."
        : "Jürgens und Krissis Missionen müssen abgeschlossen sein.";
    sceneCard(car ? "Fluchtauto – Feld 005" : "Waldausgang – Feld 174", msg, "event", actions);
    return true;
  }
  showArrival = function () {
    if (!exitCard1017()) return arrival();
  };
  const old = renderCampaign;
  renderCampaign = function () {
    old();
    const p = players[current],
      q = $("campaignPanel");
    if (
      p &&
      q &&
      !p.escaped &&
      !p.down &&
      !p.z &&
      [5, 174].includes(p.pos) &&
      exitUnlocked1051(p.pos) &&
      ["roll", "done"].includes(phase)
    )
      btn(q, "Fluchtpunkt öffnen", exitCard1017);
  };
})();
