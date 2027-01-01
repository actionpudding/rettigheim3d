(() => {
  const approved = Object.freeze({ ...window.buildingArtLegacy1062, ...window.buildingArtNew1062 });
  function source(id) {
    const b = buildings[id],
      c = custom63[id],
      v = buildings1006[id];
    if (!b) return null;
    return (
      approved[id] ||
      (id === 0 ? churchPhoto098 : null) ||
      (c?.type === "building" ? c.image : null) ||
      (v ? art1006[v[3]] : null) ||
      null
    );
  }
  function draw(el, id) {
    const src = source(id),
      b = buildings[id];
    if (src) {
      const im = new Image();
      im.src = src;
      im.alt = b.name;
      im.style.cssText = "width:100%;height:100%;object-fit:contain";
      el.replaceChildren(im);
    } else el.innerHTML = sceneImage(b.name);
  }
  window.buildingImage1062 = source;
  window.applyBuildingScene1062a = function (id, title, text) {
    if (!buildings[id]) return false;
    draw($("sceneArt"), id);
    $("sceneCard").classList.add("building1059");
    $("sceneText").textContent = text;
    active = { p: players[current], id };
    requestAnimationFrame(fitBuilding1059);
    return true;
  };
  let active = null;
  const old = sceneCard;
  sceneCard = function (t, d, k, a) {
    const p = players[current],
      id = p?.pos,
      b = buildings[id],
      c = custom63[id];
    const names = [b?.name, c?.name, events[id]?.[0]].filter(Boolean);
    const isBuilding =
      !!b &&
      (k === b.name ||
        (k === "event" &&
          names.some((n) => t === n || t.startsWith(n + " ·") || t.startsWith(n + " –"))));
    const r = old(t, d, k, a);
    active = isBuilding ? { p, id } : null;
    if (isBuilding) {
      draw($("sceneArt"), id);
      $("sceneCard").classList.add("building1059");
      $("sceneText").textContent = d;
      requestAnimationFrame(fitBuilding1059);
    }
    return r;
  };
  const loot = showLoot;
  showLoot = function (p, i, m) {
    const r = loot(p, i, m),
      card = $("lootCard");
    card.querySelector(".lootItem1062")?.remove();
    const yes = !!buildings[p.pos] && ((active?.p === p && active.id === p.pos) || p.inside);
    card.classList.toggle("buildingLoot1062", yes);
    if (yes) {
      const item = document.createElement("div");
      item.className = "lootItem1062";
      item.innerHTML = itemGraphic917(i);
      $("lootDetails948").prepend(item);
      draw($("lootArt"), p.pos);
    }
    return r;
  };
  function dice(fn) {
    return function (...args) {
      const p = players[current],
        el = $("diceOverlay"),
        yes =
          active?.p === p &&
          active.id === p?.pos &&
          !!buildings[p.pos] &&
          phase !== "fight" &&
          !!source(p.pos);
      el.classList.toggle("buildingDice1062", yes);
      el.style.backgroundImage = yes
        ? 'linear-gradient(#211b1680,#211b1680),url("' + source(p.pos) + '")'
        : "";
      return fn.apply(this, args);
    };
  }
  animateDie = dice(animateDie);
  doubleDie1059 = dice(doubleDie1059);
})();
