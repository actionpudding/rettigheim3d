function atmosphere7() {
  let h = ((360 + clockRound1016() * 30) % 1440) / 60,
    light = h >= 22 || h < 6 ? "night" : h < 8 ? "dawn" : h >= 18 ? "evening" : "day";
  document.body.dataset.light = light;
  $("light7").textContent = {
    night: "☾ Nacht",
    dawn: "Morgendämmerung",
    evening: "Abenddämmerung",
    day: "Tag",
  }[light];
}
function portrait7(p) {
  if (Number.isInteger(p.portrait918) && portraits918[p.portrait918])
    return (
      '<img class="portraitImage918" alt="Charakterporträt" src="' + portraits918[p.portrait918] + '">'
    );
  let female = p.sex === "Weiblich";
  return `<svg viewBox="0 0 240 140" role="img" aria-label="Überlebendenporträt" xmlns="http://www.w3.org/2000/svg"><rect width="240" height="140" fill="#77765b"/><path d="M0 105L0 57 30 33 60 57V108M155 100V45L192 17 229 45V110M185 25V5H194V25" fill="#a49b76" stroke="#514e3c" stroke-width="2"/><path d="M10 62h12v19H10zM39 62h12v19H39zM178 49h13v23h-13zM204 49h13v23h-13z" fill="#474d40"/><path d="M0 116L42 91 68 111 170 88 240 109V140H0" fill="#515b48"/><g stroke="#352f27" stroke-width="2" stroke-linejoin="round"><path d="M48 140L58 112 83 99 100 94H140L166 103 184 116 192 140" fill="#414e43"/><path d="M103 84L101 104 120 119 139 103 137 84" fill="#b58d6b"/><path d="M85 47Q80 13 119 13Q157 13 155 48L149 77Q139 99 120 100Q99 98 90 76Z" fill="#c4a07b"/><path d="M90 53L96 78 110 93 120 96 107 76 103 51Z" fill="#997454" stroke="none"/><path d="${female ? "M85 78Q67 17 105 10Q156 -2 164 40L158 107 144 99 148 47Q117 42 106 26L94 48 97 100 81 107Z" : "M85 53Q73 21 99 12Q131 0 151 20L158 48 147 39 139 25 106 30 94 49Z"}" fill="#463b30"/><path d="M94 50l17 -3m18 0 17 3M119 51l-4 18 7 3M109 82q11 -4 23 0" fill="none"/><path d="M97 55q6 -4 13 0m20 0q7 -4 13 0" fill="none"/><circle cx="104" cy="55" r="2" fill="#34382d"/><circle cx="136" cy="55" r="2" fill="#34382d"/><path d="M82 103l19 -8 19 24 -13 14 -18 -14M158 103l-19 -8 -19 24 13 14 18 -14" fill="#6c7054"/><path d="M70 109l15 -5 16 36H84zM170 109l-15 -5 -16 36h17z" fill="#a18a5d"/><path d="M120 120v20M62 128l13 3m90 0 13 -3" fill="none"/></g><g stroke="#e1c79a" opacity=".35" stroke-width=".7"><path d="M89 20l-7 18m13 -20 -8 20m11 -22 -8 19M60 117l-5 15m10 -14 -5 17M175 117l7 16M101 70l5 8m-3 -10 6 8"/></g><rect x="2" y="2" width="236" height="136" fill="none" stroke="#b69b65" stroke-width="3"/></svg>`;
}

function render() {
  atmosphere7();
  let p = players[current];
  drawCombat();
  $("players").replaceChildren();
  players.forEach((v, i) => {
    if (v.escaped) return;
    let d = document.createElement("div");
    d.className = "player " + (i === current ? "active" : "");
    d.textContent = (v.down ? "💤 " : v.sex === "Weiblich" ? "👩 " : "👨 ") + v.name;
    $("players").append(d);
  });
  let m = (360 + clockRound1016() * 30) % 1440;
  $("turn").textContent =
    p.name +
    " · Runde " +
    (round + 1) +
    " · " +
    String(Math.floor(m / 60)).padStart(2, "0") +
    ":" +
    String(m % 60).padStart(2, "0");
  $("status").textContent = {
    roll: "Würfeln oder ausruhen",
    move: remaining + " Schritte übrig",
    event: events[p.pos]?.[0] || "Ereignis",
    fight: "Zombie-Kampf",
    done: "Zug beendet",
    over: "Partie beendet",
  }[phase];
  $("roll").disabled = phase !== "roll";
  $("event").disabled = phase !== "event";
  $("end").disabled = phase !== "done";
  $("choices").replaceChildren();
  $("actions").replaceChildren();
  $("inventory").replaceChildren();
  document.querySelectorAll(".next").forEach((e) => e.classList.remove("next"));
  if (phase === "move")
    for (let id of nodeById[p.pos].adj) {
      $("f" + id).classList.add("next");
      btn($("choices"), fmt(id), () => move(id));
    }
  if (phase === "roll") {
    btn(
      $("actions"),
      "Ausruhen +" + regen49(p) + " Energie",
      () => {
        p.en = cap(p.en + regen49(p));
        p.rest1048 = true;
        phase = "done";
        render();
      },
      p.z,
    );
    if (encounter()) return render();
    if (p.z)
      for (let v of players.filter((v) => !v.z && !v.down && !v.escaped && v.pos === p.pos))
        btn($("actions"), "Angreifen: " + v.name, () => {
          if (die(20) + p.a[0] >= 12) {
            v.hp = cap(v.hp - 15);
            v.inf = cap(v.inf + 25);
            turnZombie(v);
          }
          phase = "done";
          render();
        });
  }
  if (phase === "fight") {
    let z = zombies[combat];
    if (!z || z.hp <= 0) {
      phase = "done";
      return render();
    }
    let [d, e, k] = weapon49(p);
    btn($("actions"), "Angreifen (" + k + ") · " + e + " Energie", () => fight("hit"), p.en < e);
    btn(
      $("actions"),
      p.en < 5 ? "Fliehen – mind. 5 Energie" : "Fliehen · " + fleeThreshold934(p) * 5 + "%",
      () => fight("flee"),
      p.en < 5 || !safeFlight1051(p).length,
    );
    if (p.en < 25)
      btn($("actions"), "Verschnaufen +" + (8 + attr49(p, 3)) + " Energie", () => fight("recover"));
  }
  renderCharacter(p);
  $("tokens").replaceChildren();
  let sight = players
    .filter((v) => !v.z && !v.down && !v.escaped)
    .map((v) => ({ d: distances(v.pos), radius: sightRange1066(v) }));
  zombies.forEach((z) => {
    if (z.hp > 0 && (tc1016() || sight.some(({ d, radius }) => d[z.pos] <= radius))) {
      let n = nodeById[z.pos];
      if (!n) return;
      let test = !!tc1016(),
        g = el("g", { transform: `translate(${n.x} ${n.y + (test ? 34 : 20)})` }, $("tokens"));
      if (test) {
        el("line", { x1: 0, y1: -34, x2: 0, y2: -17, stroke: "#ff5555", "stroke-width": 3 }, g);
        el("circle", { r: 23, fill: "none", stroke: "#ff5555", "stroke-width": 3 }, g);
      }
      el("circle", { r: test ? 19 : 15, fill: "#a11", stroke: "#fff", "stroke-width": 2.5 }, g);
      el("text", { "text-anchor": "middle", y: 6, "font-size": test ? 24 : 19 }, g).textContent = "🧟";
      if (test) {
        el(
          "text",
          {
            "text-anchor": "middle",
            y: 34,
            "font-size": 12,
            fill: "#fff",
            stroke: "#260000",
            "stroke-width": 3,
            "paint-order": "stroke",
            "font-weight": "bold",
          },
          g,
        ).textContent = (["Normal", "Schnell", "Stark"][z.type] || "Zombie") + " · " + z.hp + " HP";
      }
    }
  });
  players.forEach((v, i) => {
    if (v.escaped || v.down) return;
    let n = nodeById[v.pos];
    let c = colors[i],
      g = el(
        "g",
        {
          transform: `translate(${n.x} ${n.y})`,
          "pointer-events": "none",
          class: i === current ? "activePawn948" : "pawn948",
        },
        $("tokens"),
      );
    let same = players.filter((p) => !p.escaped && !p.down && p.pos === v.pos),
      idx = same.indexOf(v),
      dx = (idx - (same.length - 1) / 2) * 13;
    el("circle", { r: 17, fill: c, opacity: 0.35, stroke: c, "stroke-width": 5, class: "glow948" }, g);
    el("circle", { r: 12, fill: c, stroke: "#fff0c8", "stroke-width": 2 }, g);
    let pawn = el("g", { transform: `translate(${dx} 0)` }, g);
    el(
      "path",
      { d: "M-8 9 L-5 -3 Q0 -7 5 -3 L8 9 Q0 13 -8 9Z", fill: c, stroke: "#fff", "stroke-width": 1.7 },
      pawn,
    );
    el("circle", { cy: -10, r: 6, fill: c, stroke: "#fff", "stroke-width": 1.7 }, pawn);
    el(
      "text",
      { y: 7, "text-anchor": "middle", "font-size": 9, fill: "white", "font-weight": "bold" },
      pawn,
    ).textContent = i + 1;
  });
  $("saveStatus").textContent = "";
  autoCamera();
  renderExplore();
  renderCampaign();
  persist();
}
