function log(t) {
  if (
    phase === "fight" &&
    /Treffer|Angriff|Zombie-Biss|Zombie verfehlt|ausgewichen|Flucht|besiegt/i.test(t)
  )
    campaign.fightMessage1050e = t;
  historyLog.unshift(t);
  historyLog = historyLog.slice(0, 80);
  $("log").replaceChildren(
    ...historyLog.map((t) => {
      let p = document.createElement("p");
      p.textContent = t;
      return p;
    }),
  );
}
