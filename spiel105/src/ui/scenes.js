(() => {
  const old = sceneCard;
  sceneCard = function (title, description, kind, actions) {
    old(title, description, kind, actions);
    let name = Object.keys(window.npcArt939 || {}).find(
      (n) => title.startsWith(n + " –") || title.startsWith(n + ":"),
    );
    let src = kind === "npc" && name && title.includes("Nebenmission") ? window.npcArt939[name] : null;
    if (kind === "npc" && name && actions.some((a) => ["Später", "Hilfe verweigern"].includes(a[0])))
      src = window.npcArt939[name];
    if (src) {
      let im = document.createElement("img");
      im.src = src;
      im.alt = title;
      im.style.cssText = "width:100%;max-height:45dvh;object-fit:contain";
      $("sceneArt").replaceChildren(im);
    }
  };
})();
