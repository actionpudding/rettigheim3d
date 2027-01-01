(() => {
  const dock = $("mobileButtons96"),
    more = $("more"),
    roll = $("roll"),
    mission = $("mission937");
  const gear = document.createElement("button");
  gear.id = "gear992";
  gear.type = "button";
  gear.textContent = "⚙";
  gear.title = "Einstellungen";
  gear.setAttribute("aria-label", "Einstellungen");
  dock.append(gear);
  const panel = $("mobilePanel96");
  const oldClick = more.onclick;
  const phone = document.createElement("button");
  phone.textContent = "📱 Handy";
  phone.onclick = () => {
    $("phone").hidden = true;
    showPhone();
    $("phone").scrollIntoView({ block: "start" });
  };
  panel.append(phone);
  gear.onclick = () => {
    const b = $("settings947k");
    if (b) b.click();
    else panel.hidden = !panel.hidden;
  };
  more.onclick = () => {
    if (!matchMedia("(orientation:landscape)").matches) return oldClick.call(more);
    if (busy) return;
    if (phase === "event") return $("event").click();
    if (phase === "done") {
      panel.hidden = false;
      return;
    }
    return oldClick.call(more);
  };
  const end = document.createElement("button");
  end.textContent = "Zug beenden";
  end.onclick = () => {
    panel.hidden = true;
    $("end").click();
  };
  panel.append(end);
  const prev = render;
  render = function (...args) {
    const result = prev(...args);
    if (!players.length) return result;
    end.hidden = phase !== "done";
    const c = $("characterCard");
    c.querySelectorAll(".stat62").forEach((el, i) =>
      el.style.setProperty("grid-row", String(4 + i), "important"),
    );
    const h = c.querySelector("h2");
    if (h) h.title = $("turn").textContent;
    return result;
  };
})();
