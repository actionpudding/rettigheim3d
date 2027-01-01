const sceneDescriptions = Catalog.read("main.sceneDescriptions");
Object.assign(sceneDescriptions, {
  Bäckerei: "Hinter der Theke liegen verlassene Taschen.",
  Apotheke: "Die Regale könnten noch medizinische Vorräte enthalten.",
  Supermarkt: "Umgestürzte Einkaufswagen versperren den Eingang.",
  "Wohnhaus am Ortsrand": "Die Haustür steht einen Spalt offen.",
  Gartenhaus: "Zwischen Gartengeräten liegen Kisten.",
  Feuerwehrhaus: "In den Spinden könnten Werkzeuge liegen.",
  Schuppen: "Ein Vorhängeschloss liegt auf dem Boden.",
  Gasthaus: "Die Tische sind verlassen.",
  Arztpraxis: "Im Behandlungszimmer stehen offene Schränke.",
  Scheune: "Zwischen Strohballen stehen alte Werkzeugkisten.",
  Vereinsheim: "Die Mitglieder haben ihre Taschen zurückgelassen.",
  Kiosk: "Hinter dem Tresen stehen Getränkekisten.",
  "Wohnhaus mit Garten": "Im Garten steht eine offene Hintertür.",
  Sportheim: "In der Umkleide liegen Sporttaschen.",
});
function sceneImage(kind) {
  let building = kind !== "event",
    church = kind === "Kirche",
    industrial = ["Garage", "Werkstatt", "Lagerhalle"].includes(kind);
  return `<svg viewBox="0 0 360 190" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${building ? "Gebäudeillustration" : "Verlassene Straße"}"><defs><linearGradient id="skyScene" x2="0" y2="1"><stop stop-color="#b5b4a0"/><stop offset="1" stop-color="#e8d4a9"/></linearGradient></defs><rect width="360" height="190" fill="url(#skyScene)"/><circle cx="290" cy="35" r="23" fill="#f2d9a1"/><path d="M0 105 Q65 62 130 105 T260 95 T360 100 V190 H0Z" fill="#8b9270"/><path d="M0 156 L360 145 V190 H0Z" fill="#b7a283" stroke="#766347"/>${building ? `<g stroke="#574637" stroke-width="2" stroke-linejoin="round"><path d="M83 80 L180 ${industrial ? 52 : 24} L277 80Z" fill="#94634e"/><path d="M96 80 H264 V155 H96Z" fill="#d5bd90"/><path d="M180 ${industrial ? 52 : 24} L277 80 H264 L180 38Z" fill="#775142"/>${industrial ? '<rect x="125" y="94" width="110" height="61" fill="#77796e"/><path d="M125 108 H235 M125 122 H235 M125 136 H235" stroke="#b6b09a"/>' : '<rect x="165" y="105" width="30" height="50" fill="#796047"/><rect x="112" y="94" width="30" height="32" fill="#596b69"/><rect x="218" y="94" width="30" height="32" fill="#596b69"/><path d="M127 94 V126 M112 110 H142 M233 94 V126 M218 110 H248"/>'}${church ? '<path d="M145 80 V35 H215 V80 M137 35 L180 3 L223 35Z" fill="#b69b76"/><path d="M180 3 V-8 M173 0 H187" stroke-width="3"/>' : ""}</g>` : '<g stroke="#594b39" stroke-width="2"><path d="M125 190 L168 91 H190 L265 190Z" fill="#8e8879"/><path d="M180 110 L194 145 M199 155 L214 184" stroke="#e3d2a6" stroke-width="3"/><path d="M15 88 L65 48 L115 88 V139 H15Z M260 90 L305 55 L350 90 V137 H260Z" fill="#bba37d"/><path d="M15 88 L65 48 L115 88 M260 90 L305 55 L350 90" stroke="#865747" stroke-width="7"/></g>'}<g stroke="#5d634b" stroke-width="3" fill="#747d58"><path d="M40 151 V74 M320 151 V75"/><path d="M40 55 L12 115 H68Z M320 52 L290 117 H350Z"/></g></svg>`;
}
function eventCheck(p) {
  let c = custom63[p.pos];
  if (c && c.type !== "building" && c.type !== "normal")
    return { index: c.attr, target: c.target, value: c.attr < 0 ? 0 : p.a[c.attr] };
  let t = specialTypes[p.pos];
  if (!t) return null;
  let index = t === "person" ? 4 : t === "obstacle" ? 0 : 1;
  return { index, target: t === "cache" ? 8 : 12, value: p.a[index] };
}
const churchPhoto098 = IMAGE1062[64];
function sceneCard(title, description, kind, actions) {
  let p = players[current];
  $("sceneTitle").textContent = title;
  $("sceneWho").textContent = p.name + " · Feld " + fmt(p.pos);
  $("sceneText").textContent = description;
  $("sceneArt").innerHTML = sceneImage(kind);
  let custom = custom63[p.pos];
  if (p.pos === 0 && kind === buildings[0]?.name && !custom?.image) {
    let im = document.createElement("img");
    im.src = churchPhoto098;
    im.alt = "Kirche St. Nikolaus – handgezeichnete Illustration";
    im.style.cssText = "width:100%;max-height:30vh;object-fit:contain";
    let credit = document.createElement("small");
    credit.textContent = "Bild: Google Street View · September 2023";
    $("sceneArt").replaceChildren(im, credit);
  }
  if (custom && (kind === "event" || kind === buildings[p.pos]?.name)) {
    if ((custom.desc && phase !== "done") || (custom.desc && kind !== "event"))
      $("sceneText").textContent = custom.desc;
    if (custom.image) {
      let im = document.createElement("img");
      im.src = custom.image;
      im.style.cssText = "width:100%;max-height:30vh;object-fit:contain";
      $("sceneArt").replaceChildren(im);
    }
  }
  let check = $("sceneCheck");
  check.replaceChildren();
  check.hidden = true;
  if (kind === "event" && phase === "event" && actions.some(([label]) => label === "W20 würfeln")) {
    check.hidden = false;
    let c = eventCheck(p);
    let lines = c
      ? [
          ["Benötigtes Attribut", attrs[c.index] || "Keines"],
          ["Dein Attributwert", "+" + c.value],
          ["Schwierigkeit", c.target],
          ["Benötigter W20-Wurf", Math.max(1, c.target - c.value) + " oder höher"],
        ]
      : [
          ["Benötigtes Attribut", "Keines"],
          ["Würfelprobe", "Reiner Zufallswurf (W20)"],
        ];
    for (let [label, value] of lines) {
      let row = document.createElement("div"),
        strong = document.createElement("strong");
      strong.textContent = label + ": ";
      row.append(strong, document.createTextNode(value));
      check.append(row);
    }
  }
  let a = $("sceneActions");
  a.replaceChildren();
  for (let [label, fn] of actions)
    btn(a, label, () => {
      $("scenePopup").hidden = true;
      fn();
    });
  $("scenePopup").hidden = false;
  a.querySelector("button")?.focus();
}
function showArrival() {
  let p = players[current],
    b = buildings[p.pos];
  if (p.z) return;
  if (phase === "event") {
    if (custom63[p.pos]?.options?.length) {
      showChoices72(p);
      return;
    }
    sceneCard(
      events[p.pos]?.[0] || "Zufallsereignis",
      {
        cache: "Durchsuche das Versteck: W20 + Geschicklichkeit, Ziel 8.",
        person: "Sprich mit der Person: W20 + Charisma, Ziel 12.",
        obstacle: "Überwinde das Hindernis: W20 + Stärke, Ziel 12.",
      }[specialTypes[p.pos]] ||
        "Du bemerkst etwas Ungewöhnliches. Würfle mit dem W20, um herauszufinden, was passiert.",
      "event",
      [["W20 würfeln", eventRoll]],
    );
  }
}
