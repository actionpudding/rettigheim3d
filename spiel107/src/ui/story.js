let storyIndex922 = 0,
  storyPending922 = null;
const story922 = Catalog.read("main.story922");
function storyDraw922() {
  let [time, title, body, art] = story922[storyIndex922];
  $("storyTime922").textContent = "17. Dezember · " + time;
  $("storyTitle922").textContent = title;
  $("storyText922").textContent = body;
  $("storyArt922").innerHTML = sceneImage(art);
  $("storyNext922").textContent = storyIndex922 === 2 ? "Abenteuer beginnen" : "Weiter";
}
function storyNext922() {
  if (storyIndex922 < 2) {
    storyIndex922++;
    storyDraw922();
  } else begin92();
}
function storyMessage922() {
  return worldRound1055() >= 32
    ? "22:00 – Unbekannter Absender: Die Dunkelheit macht sie gefährlicher. Bleibt auf der Hut."
    : worldRound1055() >= 24
      ? "18:00 – Unbekannter Absender: Die Hauptstraßen sind blockiert. Auto, Wald oder Luftrettung bleiben eure Chancen."
      : "16:00 – Unbekannter Absender: Bleibt zusammen. Sucht Ausrüstung und einen sicheren Unterschlupf.";
}
const storyMissions922 = Catalog.read("main.storyMissions922");
const oldCampaign922 = renderCampaign;
renderCampaign = function () {
  oldCampaign922();
  let q = $("campaignPanel");
  if (!q) return;
  let stage = Math.min(4, campaign.stage);
  let d = document.createElement("details");
  let h = document.createElement("summary");
  h.textContent = "Missionskarte · " + (stage + 1);
  d.append(h);
  let art = document.createElement("div");
  art.innerHTML = sceneImage(stage === 1 ? "Kirche" : "event");
  d.append(art);
  let p = document.createElement("p");
  p.textContent = storyMissions922[stage];
  d.append(p);
  q.append(d);
};
function arc932() {
  return (campaign.arc932 ??= { trust: {}, queue: [], trade: 0, history: [] });
}
function storyEnding922(p, route) {
  let endings = Catalog.read("main.endings");
  let q = document.createElement("dialog");
  q.style.cssText =
    "max-width:min(90vw,540px);max-height:85vh;overflow:auto;background:#e8d9b8;color:#30291d;border:4px double #ad925b;border-radius:8px";
  let h = document.createElement("h2");
  h.textContent = p.name + " – Entkommen: " + route;
  q.append(h);
  let a = document.createElement("div");
  a.innerHTML = sceneImage("event");
  q.append(a);
  let t = document.createElement("p");
  t.textContent =
    (endings[route] || "Du hast Rettigheim verlassen.") +
    " Wiedervereinte Paare: " +
    Object.keys(campaign.story925?.pairs || {}).filter((k) => campaign.story925.pairs[k]).length +
    "/3. Eure Entscheidungen haben " +
    arc932().history.length +
    " spätere Folgen ausgelöst.";
  q.append(t);
  btn(q, "Weiter", () => {
    q.close();
    q.remove();
  });
  document.body.append(q);
  q.showModal();
}
