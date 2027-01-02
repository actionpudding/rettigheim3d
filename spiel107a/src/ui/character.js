(() => {
  const char = renderCharacter;
  renderCharacter = function (p) {
    char(p);
    let held = $("characterCard").querySelector(".held62");
    if (held && p.held) {
      let a = document.createElement("span");
      a.innerHTML = itemGraphic917(p.held);
      held.prepend(a);
    }
  };
  const menu = $("menu92");
  let cover = document.createElement("img");
  cover.className = "cover947";
  cover.alt = "Rettigheim – Kirche St. Nikolaus";
  cover.src = churchPhoto098;
  menu.prepend(cover);
  menu.querySelector("h2").textContent = "Rettigheim 3D · V0.107a";
  let version = document.createElement("small");
  version.textContent = "Lokales Mehrspieler-Brettspiel";
  menu.append(version);
  const scene = sceneCard;
  sceneCard = function (title, description, kind, actions) {
    scene(title, description, kind, actions);
    let t = $("sceneText"),
      a = $("sceneActions");
    let words = t.textContent.split(/\s+/),
      pages = [],
      chunk = [];
    for (let w of words) {
      if (chunk.join(" ").length + w.length > 240 && chunk.length) {
        pages.push(chunk.join(" "));
        chunk = [];
      }
      chunk.push(w);
    }
    if (chunk.length) pages.push(chunk.join(" "));
    if (pages.length < 2) return;
    let i = 0,
      nav = document.createElement("div");
    nav.className = "page947";
    let prev = document.createElement("button"),
      next = document.createElement("button"),
      label = document.createElement("span");
    prev.textContent = "‹ Zurück";
    next.textContent = "Weiter ›";
    nav.append(prev, label, next);
    t.after(nav);
    function draw() {
      t.textContent = pages[i];
      label.textContent = i + 1 + " / " + pages.length;
      prev.disabled = i === 0;
      next.disabled = i === pages.length - 1;
      a.hidden = i !== pages.length - 1;
      a.style.display = i === pages.length - 1 ? "" : "none";
    }
    prev.onclick = () => {
      if (i > 0) i--;
      draw();
    };
    next.onclick = () => {
      if (i < pages.length - 1) i++;
      draw();
    };
    draw();
  };
  const scene2 = sceneCard;
  sceneCard = function (...args) {
    document.querySelectorAll(".page947").forEach((x) => x.remove());
    $("sceneActions").hidden = false;
    $("sceneActions").style.display = "";
    scene2(...args);
  };
})();
