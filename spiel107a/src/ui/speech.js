(() => {
  const names = ["Alex", "Jana", "Adam", "Vanessa", "Krissi", "Jürgen"];
  let cfg = { auto: true, sms: false, rate: 1.0 };
  try {
    Object.assign(cfg, JSON.parse(rtgStorage().getItem("rettigheim3d-v107a-voice947f") || "{}"));
    if (!rtgStorage().getItem("rettigheim3d-v107a-voice1057")) {
      cfg.rate = 1.0;
      rtgStorage().setItem("rettigheim3d-v107a-voice1057", "1");
      rtgStorage().setItem("rettigheim3d-v107a-voice947f", JSON.stringify(cfg));
    }
  } catch (e) {}
  const synth = window.speechSynthesis;
  let unlocked = false,
    last = "",
    active = null;
  const stop = () => {
    if (synth) synth.cancel();
  };
  function speak(t, name = "") {
    if (!synth || !window.SpeechSynthesisUtterance || !t) return;
    stop();
    let u = new SpeechSynthesisUtterance(t);
    u.lang = "de-DE";
    u.rate = voiceRate1056();
    let voices = synth.getVoices().filter((v) => v.lang.toLowerCase().startsWith("de"));
    let female = /Jana|Vanessa|Krissi/.test(name);
    let v = voices.find((v) =>
      female ? /Anna|Petra|Helena|Katja/i.test(v.name) : /Markus|Martin|Yannick|Hans/i.test(v.name),
    );
    if (v || voices[0]) u.voice = v || voices[0];
    u.pitch = female ? 1.12 : 0.85;
    active = u;
    synth.speak(u);
  }
  const contacts = document.createElement("div");
  contacts.id = "contacts947f";
  contacts.hidden = true;
  contacts.textContent =
    "An alle Überlebenden – versucht diese sechs zu erreichen:\n" +
    names.map((n, i) => n + " · 0171 XXX 00" + (i + 1)).join("   |   ");
  $("storyText922").after(contacts);
  const draw = storyDraw922;
  storyDraw922 = function () {
    draw();
    contacts.hidden = true;
    if (storyIndex922 === 2) {
      $("storyArt922").innerHTML = "";
      let im = document.createElement("img");
      im.src = churchPhoto098;
      im.style.cssText = "max-width:100%;max-height:24vh;object-fit:contain";
      $("storyArt922").append(im);
      $("storyNext922").textContent = "Kontakte speichern und anschreiben";
    }
    unlocked = true;
    last = "";
    if (cfg.auto) speak($("storyText922").textContent);
  };
  const begin = begin92;
  begin92 = function () {
    if (!draft92) return;
    stop();
    campaign.contacts947f = true;
    campaign.outgoing947f =
      "Wir sind an der Kirche. Seid ihr noch am Leben? Meldet euch, sobald ihr könnt. Wir versuchen, euch zu helfen.";
    begin();
    persist();
  };
  const phone = showPhone;
  showPhone = function () {
    phone();
    if (!$("phone").hidden && campaign.outgoing947f)
      btn($("phone"), "Gesendete Nachricht · 6 Kontakte", () => alert(campaign.outgoing947f));
  };
  const b = document.createElement("button");
  b.id = "voice947f";
  b.textContent = "🔊 Stimme";
  document.body.append(b);
  const d = document.createElement("dialog");
  d.id = "voiceDialog947f";
  d.innerHTML =
    '<h3>Sprachausgabe</h3><label><input type="checkbox" id="va947"> Geschichten automatisch</label><br><label><input type="checkbox" id="vs947"> SMS automatisch</label><br><label>Tempo <input type="range" id="vr947" min="0.7" max="1.3" step="0.1"></label><br><button id="vp947">Vorlesen</button> <button id="vx947">Stopp</button> <button id="vc947">Schließen</button>';
  document.body.append(d);
  function target() {
    let q = [...document.querySelectorAll("dialog[open]")].filter((x) => x !== d).pop();
    if (q) {
      let t = [...q.querySelectorAll("p")].map((x) => x.textContent).join(" ");
      return { el: q, t, name: q.querySelector("h2,h3")?.textContent || "", sms: q.id === "sms925" };
    }
    if (!$("prologue92").hidden) return { el: $("prologue92"), t: $("storyText922").textContent };
    if (!$("scenePopup").hidden)
      return { el: $("scenePopup"), t: $("sceneText").textContent, name: $("sceneTitle").textContent };
    return null;
  }
  b.onclick = () => {
    unlocked = true;
    $("va947").checked = cfg.auto;
    $("vs947").checked = cfg.sms;
    $("vr947").value = cfg.rate;
    d.showModal();
  };
  function save() {
    cfg.auto = $("va947").checked;
    cfg.sms = $("vs947").checked;
    cfg.rate = +$("vr947").value;
    try {
      rtgStorage().setItem("rettigheim3d-v107a-voice947f", JSON.stringify(cfg));
    } catch (e) {}
    if (!cfg.auto) stop();
  }
  for (let id of ["va947", "vs947", "vr947"]) $(id).onchange = save;
  $("vp947").onclick = () => {
    let x = target();
    if (x) speak(x.t, x.name);
    else speak("Die Sprachausgabe ist bereit.");
  };
  $("vx947").onclick = stop;
  $("vc947").onclick = () => d.close();
  document.addEventListener(
    "click",
    () => {
      unlocked = true;
    },
    true,
  );
  setInterval(() => {
    if (!unlocked || d.open) return;
    let x = target();
    if (!x) {
      if (last) stop();
      last = "";
      return;
    }
    let key = (x.el.id || "dialog") + "|" + x.t;
    if (key === last) return;
    last = key;
    if (x.sms ? cfg.sms : cfg.auto) speak(x.t, x.name);
    else stop();
  }, 350);
})();
