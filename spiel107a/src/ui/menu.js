(() => {
  const panel = $("mobilePanel96"),
    opts = $("settings947kDialog"),
    gear = $("gear992");
  if (!panel || !opts || !gear) return;
  const close = opts.querySelector('[data-a="close"]');
  const mapOptions = document.createElement("div");
  mapOptions.className = "options1050c";
  const heading = document.createElement("strong");
  heading.textContent = "Karte & Verwaltung";
  mapOptions.append(heading);
  opts.insertBefore(mapOptions, close);
  const section = [...panel.children].find((e) => e.tagName === "SECTION" && e.querySelector("#follow"));
  if (section) {
    for (const el of [...section.children]) {
      if (el.matches("button") && el.textContent.trim() === "? Hilfe") {
        el.remove();
        continue;
      }
      if (el.matches("button") && el.textContent.trim() === "Spielleiter") {
        el.addEventListener("click", () => opts.close(), true);
      }
      mapOptions.append(el);
    }
    section.remove();
  }
  for (const b of [...panel.children]) {
    if (b.tagName !== "BUTTON") continue;
    const label = b.textContent.trim();
    if (label === "Neustart") {
      b.remove();
      continue;
    }
    if (b.title === "Atmosphäre") {
      b.remove();
      continue;
    }
  }
  const legacy = $("settings947k");
  if (legacy) legacy.hidden = true;
  const sound = $("sound7");
  if (sound) {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = "Ton ein / aus";
    b.onclick = () => sound.click();
    mapOptions.append(b);
  }
  gear.onclick = () => {
    if (busy || document.querySelector("dialog[open]") || !$("scenePopup").hidden) return;
    panel.hidden = true;
    opts.showModal();
  };
})();
