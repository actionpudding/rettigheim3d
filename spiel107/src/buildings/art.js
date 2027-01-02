(() => {
  const art = (window.buildingArtNew1062 = {
    74: IMAGE1062[230],
    92: IMAGE1062[231],
    5: IMAGE1062[232],
    12: IMAGE1062[233],
    37: IMAGE1062[234],
    38: IMAGE1062[235],
    53: IMAGE1062[236],
    67: IMAGE1062[237],
    73: IMAGE1062[238],
    106: IMAGE1062[239],
    107: IMAGE1062[240],
    116: IMAGE1062[241],
    147: IMAGE1062[242],
  });
  const old = sceneCard;
  sceneCard = function (t, d, k, a) {
    const r = old(t, d, k, a),
      p = players[current],
      b = buildings[p?.pos];
    if (b && art[p.pos] && k !== "npc" && k !== b.name && t === b.name) {
      const im = new Image();
      im.src = art[p.pos];
      im.alt = b.name;
      $("sceneArt").replaceChildren(im);
    }
    return r;
  };
})();
