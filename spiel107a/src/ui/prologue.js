function prologue1005() {
  $("prologue92").hidden = true;
  let root = document.createElement("div");
  root.id = "intro1005";
  document.body.append(root);
  let timer,
    stage = 0,
    ctx;
  const clear = () => {
    clearTimeout(timer);
    root.onclick = null;
    root.replaceChildren();
  };
  const later = (fn, ms) => {
    timer = setTimeout(fn, ms);
  };
  const sound = (freq, dur = 0.18) => {
    try {
      ctx ??= new (window.AudioContext || window.webkitAudioContext)();
      ctx.resume();
      let o = ctx.createOscillator(),
        g = ctx.createGain();
      o.frequency.value = freq;
      g.gain.setValueAtTime(0.035, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
      o.connect(g);
      g.connect(ctx.destination);
      o.start();
      o.stop(ctx.currentTime + dur);
    } catch (e) {}
  };
  function button(label, fn, cls) {
    let b = document.createElement("button");
    b.textContent = label;
    b.className = cls || "";
    b.onclick = (e) => {
      e.stopPropagation();
      fn();
    };
    root.append(b);
    return b;
  }
  function finish() {
    clear();
    root.remove();
    if (ctx) ctx.close();
    if (!draft92) return;
    players = draft92;
    draft92 = null;
    setTestStart1065a();
    campaign.contacts947f = true;
    delete campaign.outgoing947f;
    campaign.notes1046 = { start: round, found: false, sent: false };
    zombies = [];
    refill1058();
    phase = "roll";
    warn1058();
    $("setup").hidden = true;
    $("game").hidden = false;
    log(clockLabel1065a() + " – Ihr erwacht in der Kirche.");
    render();
    persist();
  }
  function crawl(text, next) {
    clear();
    let d = document.createElement("div");
    d.className = "crawl";
    d.style.setProperty("--duration", Math.max(28, text.split(" ").length * 0.38) + "s");
    for (let t of text.split("|")) {
      let p = document.createElement("p");
      p.textContent = t;
      d.append(p);
    }
    root.append(d);
    d.onanimationend = () => {
      clear();
      later(next, 3000);
    };
    root.onclick = () => {
      d.style.animationPlayState = d.style.animationPlayState === "paused" ? "running" : "paused";
    };
    button("Überspringen", next, "skip");
  }
  function church() {
    clear();
    root.onclick = null;
    let im = document.createElement("img");
    im.className = "church";
    im.src = IMAGE1062[143];
    root.append(im);
    later(second, 7000);
    button("Weiter", second, "skip");
  }
  function second() {
    crawl(
      "Du erwachst in einer Kirche.|Dein Kopf schmerzt. Deine Glieder fühlen sich schwer an.|Benommen versuchst du, dich aufzurichten.|Du kannst dich nicht daran erinnern, wie du hierhergekommen bist.|Dein Blick schweift durch den Raum.|Zwischen den Kirchenbänken stehen zahlreiche Krankenbetten.|Medizinische Geräte und zurückgelassene Medikamente liegen verstreut auf dem Boden.|Es ist unheimlich still.|Langsam erkennst du weitere Personen, die offenbar genauso verwirrt sind wie du.|Auch sie scheinen gerade erst erwacht zu sein.",
      chat,
    );
  }
  function chat() {
    clear();
    root.onclick = null;
    let d = document.createElement("div");
    d.className = "chat";
    root.append(d);
    let i = 0;
    function add() {
      if (
        i ===
        [
          "Weißt du, was hier los ist?",
          "Nein, keine Ahnung. Wie kommen wir hierher?",
          "Ich lag gestern noch krank im Bett und habe GTA gespielt.",
          "Ja, ich war auch krank.",
          "Ich denke, wir sind ohnmächtig geworden oder so.",
          "Und dann wurden wir in eine Kirche gebracht, oder wie?",
          "Ich weiß doch auch nicht. Ich glaube, vor uns waren schon andere hier.",
          "Wie kommst du darauf?",
          "Ich habe das hier gefunden.",
        ].length
      ) {
        later(photo, 2000);
        return;
      }
      let p = document.createElement("p");
      if ([1, 3, 4, 6, 8].includes(i)) p.className = "right";
      p.textContent = [
        "Weißt du, was hier los ist?",
        "Nein, keine Ahnung. Wie kommen wir hierher?",
        "Ich lag gestern noch krank im Bett und habe GTA gespielt.",
        "Ja, ich war auch krank.",
        "Ich denke, wir sind ohnmächtig geworden oder so.",
        "Und dann wurden wir in eine Kirche gebracht, oder wie?",
        "Ich weiß doch auch nicht. Ich glaube, vor uns waren schon andere hier.",
        "Wie kommst du darauf?",
        "Ich habe das hier gefunden.",
      ][i++];
      d.append(p);
      d.scrollTop = d.scrollHeight;
      sound(180, 0.1);
      later(add, Math.min(6000, Math.max(3000, p.textContent.length * 55)));
    }
    add();
    button("Weiter", photo, "skip");
  }
  function photo() {
    clear();
    root.onclick = null;
    let d = document.createElement("div");
    d.className = "photo";
    d.innerHTML =
      '<div class="flip"><div class="face"><img alt="Gruppenfoto" src="' +
      IMAGE1062[144] +
      '"></div><div class="face back">An denjenigen, der das findet …<p>Verlier nicht den Mut. Bitte such uns auf. Die Lage ist nicht aussichtslos. Nehmt mit, was ihr finden könnt, und seid stets vorsichtig. Wir haben Hinweise im Dorf verteilt, damit ihr uns finden könnt. Lass dir nicht allzu lange Zeit.</p><p style="color:#963e32">Wenn die Nacht einbricht, wird es deine letzte sein.</p></div></div>';
    root.append(d);
    let b = button("Foto umdrehen", flip, "skip");
    function flip() {
      d.firstChild.classList.toggle("flipped");
      sound(65, 0.3);
      b.textContent = d.firstChild.classList.contains("flipped")
        ? "Abenteuer beginnen"
        : "Foto umdrehen";
      b.onclick = (e) => {
        e.stopPropagation();
        if (d.firstChild.classList.contains("flipped")) finish();
        else flip();
      };
    }
    d.onclick = flip;
    d.tabIndex = 0;
    d.onkeydown = (e) => {
      if (e.key === "Enter") flip();
    };
  }
  crawl(
    "Jahre nach der Corona-Pandemie …|Eine rätselhafte Krankheit bricht aus.|Erste Berichte über Erkrankungen bei ehemals Corona-Infizierten und Geimpften sorgen für Unruhe.|Die Ursache ist unbekannt.|Die Betroffenen verlieren zunehmend den Verstand. Sie werden aggressiv, verlieren jegliches Mitgefühl und fallen schließlich über andere Menschen her.|Was zunächst für eine vorübergehende Erkrankung gehalten wird, entwickelt sich zu einem Albtraum.|Besonders schwer trifft es das kleine Dorf Rettigheim.|Innerhalb weniger Tage versinkt der Ort im Chaos.|Die Behörden ordnen die Evakuierung an.|Rund um das Dorf werden Barrikaden errichtet und sämtliche Zufahrtsstraßen abgeriegelt.|Niemand kommt hinein.|Niemand kommt hinaus.|Rettigheim wird sich selbst überlassen.|Doch in den umliegenden Dörfern verbreitet sich ein Gerücht …|Es soll noch Überlebende geben.|Menschen, die nicht infiziert sind.|Menschen, die auf Rettung warten.",
    church,
  );
}
(() => {
  const old = render;
  render = function () {
    old();
    if (!players.length) return;
    let board = $("board"),
      parent = board.parentElement,
      c = $("clock1005");
    if (!c) {
      c = document.createElement("div");
      c.id = "clock1005";
      if (getComputedStyle(parent).position === "static") parent.style.position = "relative";
      parent.append(c);
    }
    let m = (360 + clockRound1016() * 30) % 1440;
    c.textContent =
      (m >= 1320 || m < 360 ? "☾ " : "☀ ") +
      String(Math.floor(m / 60)).padStart(2, "0") +
      ":" +
      String(m % 60).padStart(2, "0");
    c.classList.toggle("late", clockRound1016() >= 34);
  };
})();
