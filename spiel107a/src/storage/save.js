function persist() {
  try {
    rtgStorage().setItem(
      "rettigheim3d-v107a-rettigheim-game-v1029",
      JSON.stringify({
        players,
        current,
        remaining,
        phase,
        round,
        zombies,
        searched,
        historyLog,
        combat,
        events,
        buildings,
        ground,
        campaign,
      }),
    );
    $("saveStatus").textContent = " Lokal gespeichert";
  } catch (e) {
    $("saveStatus").textContent = " Speichern nicht verfügbar";
  }
}
