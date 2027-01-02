const endTurn911 = endTurn;
let flipping911 = false;
endTurn = function () {
  if (flipping911 || busy || phase !== "done") return;
  const card = $("characterCard");
  if (
    players.length < 2 ||
    !card ||
    !card.animate ||
    matchMedia("(prefers-reduced-motion: reduce)").matches ||
    !card.getBoundingClientRect().width
  ) {
    endTurn911();
    return;
  }
  flipping911 = true;
  const shield = document.createElement("div");
  shield.style.cssText = "position:fixed;inset:0;z-index:2147483647;touch-action:none;";
  document.body.append(shield);
  const unlock = () => {
    shield.remove();
    flipping911 = false;
  };
  const first = card.animate(
    [
      { transform: "perspective(1000px) rotateY(0deg)" },
      { transform: "perspective(1000px) rotateY(90deg)" },
    ],
    { duration: 320, easing: "ease-in", fill: "forwards" },
  );
  first.finished.then(
    () => {
      try {
        endTurn911();
      } catch (e) {
        first.cancel();
        unlock();
        throw e;
      }
      first.cancel();
      const second = card.animate(
        [
          { transform: "perspective(1000px) rotateY(-90deg)" },
          { transform: "perspective(1000px) rotateY(0deg)" },
        ],
        { duration: 320, easing: "ease-out" },
      );
      second.finished.then(unlock, unlock);
    },
    () => {
      try {
        endTurn911();
      } finally {
        unlock();
      }
    },
  );
};
