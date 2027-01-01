function missionSearch1064(id) {
  return Catalog.read("search.search")[id];
}
function attempts1064(id) {
  return campaign.search1064?.[id] ?? 0;
}
function recordFail1064(id) {
  const a = (campaign.search1064 ??= {});
  a[id] = Math.min(2, attempts1064(id) + 1);
}
function missionHeld1064(spec) {
  return (
    campaign.story925?.people?.[spec.npc]?.side938?.status === "Erfüllt" ||
    (spec.npc === "Jana"
      ? spec.items.some((i) => players[current]?.inv.includes(i))
      : spec.items.some((i) => hasMission994(i)))
  );
}
function missionAvailable1064(id) {
  const spec = missionSearch1064(id);
  return (
    !!spec &&
    attempts1064(id) < 2 &&
    !missionHeld1064(spec) &&
    campaign.story925?.people?.[spec.npc]?.result === "Gut"
  );
}
function missionTry1064(p, id) {
  const spec = missionSearch1064(id);
  if (
    !spec ||
    busy ||
    p !== players[current] ||
    p.pos !== id ||
    p.down ||
    p.escaped ||
    phase !== "roll" ||
    !missionAvailable1064(id)
  )
    return;
  p.inside = true;
  sceneCard(
    buildings[id].name + " – " + spec.label,
    attrs[spec.attr] + " + W20 · Ziel " + spec.target,
    buildings[id].name,
    [
      [
        "W20 werfen",
        () => {
          if (
            busy ||
            p !== players[current] ||
            p.pos !== id ||
            phase !== "roll" ||
            !missionAvailable1064(id)
          )
            return;
          animateDie(20, (w) => {
            if (p !== players[current] || p.pos !== id || phase !== "roll" || !missionAvailable1064(id))
              return;
            const ok = probe49(p, spec.attr, w, spec.target);
            let text;
            if (ok) {
              const item = spec.items[0];
              text = spec.npc === "Jana" ? giveFood1065a(p, item) : giveMission994(p, item);
            } else {
              recordFail1064(id);
              text =
                "Misserfolg. " +
                (attempts1064(id) < 2
                  ? "Eine zweite Chance bleibt."
                  : "Dieser Fundort ist endgültig gesperrt.");
            }
            remaining = 0;
            phase = "done";
            log(text);
            render();
            persist();
            sceneCard(buildings[id].name + " · W20: " + w, text, buildings[id].name, [
              ["Weiter", () => {}],
            ]);
          });
        },
      ],
      ["Zurück", () => buildingCard83()],
    ],
  );
}
