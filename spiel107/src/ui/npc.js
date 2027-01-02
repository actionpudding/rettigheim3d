(() => {
  const colors = {
    Alex: "#c8a06a",
    Jana: "#c99091",
    Adam: "#83b4a1",
    Vanessa: "#9faad0",
    Krissi: "#bca0ce",
    Jürgen: "#a9b67d",
  };
  const old = render;
  render = function (...args) {
    if (players.length) {
      const people = campaign.story925?.people || {};
      for (const [name, v] of Object.entries(people)) {
        if (
          v.phone &&
          v.side938?.status === "Erfüllt" &&
          (name !== "Alex" || campaign.alex1010?.key) &&
          colors[name] &&
          !npcDeparted1065a(name) &&
          !(campaign.joined1012 || []).includes(name)
        ) {
          (campaign.joined1012 ??= []).push(name);
          const m = {
            name,
            msg: "Danke für deine Hilfe! Ich schließe mich euch an. Lass uns endlich abhauen!",
            time: round,
          };
          if (queueNPCMessage1065a(campaign.story925, m)) campaign.npcNew1006 = true;
        }
      }
    }
    const result = old(...args),
      clock = $("clock1005");
    if (clock) {
      let row = $("companions1012");
      if (!row) {
        row = document.createElement("div");
        row.id = "companions1012";
        clock.parentElement.append(row);
      }
      row.replaceChildren();
      for (const name of campaign.joined1012 || []) {
        const b = document.createElement("span");
        b.textContent = name[0];
        b.title = name;
        b.setAttribute("aria-label", name + " begleitet die Gruppe");
        b.style.background = colors[name] || "#ccc";
        row.append(b);
      }
    }
    return result;
  };
})();
