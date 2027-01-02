window.continueEscape1038 = function () {
  if (!players.length || !players[current]?.escaped) return;
  remaining = 0;
  phase = "done";
  endTurn();
  persist();
};
