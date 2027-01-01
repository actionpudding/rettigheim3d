(() => {
  const old = sceneImage;
  sceneImage = function (kind) {
    let src;
    if (kind === "event") {
      let p = players[current],
        id = p?.pos || 0;
      let t = specialTypes[id];
      let pool =
        t === "cache"
          ? [1, 4, 8, 14]
          : t === "person"
            ? [2, 6, 12, 18]
            : t === "obstacle"
              ? [3, 9, 16, 22]
              : [0, 5, 7, 10, 11, 13, 15, 17, 19, 20, 21, 23, 24, 25, 26, 27, 28, 29];
      src = window.eventArt939?.[pool[id % pool.length]];
    } else if (kind === "npc") {
      return old(kind);
    } else {
      let p = players[current];
      let k = buildings[p?.pos]?.kind;
      src =
        k === "tools"
          ? illustrated99[370]?.image
          : k === "home"
            ? illustrated99[122]?.image
            : illustrated99[631]?.image;
    }
    return src
      ? '<img alt="Illustration der Spielsituation" style="width:100%;max-height:30dvh;object-fit:contain" src="' +
          src +
          '">'
      : old(kind);
  };
})();
