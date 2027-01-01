(() => {
  const npcs = Catalog.read("contacts.npcs");
  const scenes = Catalog.read("contacts.scenes");

  const npcArt935 = {
    Alex: IMAGE1062[103],
    Jana: IMAGE1062[104],
    Adam: IMAGE1062[105],
    Vanessa: IMAGE1062[106],
    Krissi: IMAGE1062[107],
  };
  npcArt935["Jürgen"] = IMAGE1062[108];
  window.endingPortrait941 = (name) => npcArt935[name];
  const sms1055 = Catalog.read("contacts.sms1055");
  const st = () => (campaign.story925 ??= { people: {}, inbox: [], cursor: 0, pending: [], pairs: {} });
  window.smsState1001 = st;
  window.smsPortrait1001 = (name) => portrait935(name, true);
  const person = (n) => (st().people[n[0]] ??= { met: false, result: null, fed: false });
  const fixedNPC1045 = Catalog.read("npcs.fixed");
  const position = (n) => {
    const id = fixedNPC1045[n[0]];
    return id != null && nodes.some((f) => f.id === id) ? id : n[1];
  };
  window.placeNPC1016 = () => {
    const used = new Set();
    for (const n of npcs) {
      const d = distances(n[1]);
      const options = nodes
        .filter(
          (f) =>
            !used.has(f.id) &&
            f.id !== 0 &&
            ![5, 174, 107, 106].includes(f.id) &&
            !buildings[f.id] &&
            !events[f.id] &&
            !specialTypes[f.id],
        )
        .sort((a, b) => (d[a.id] ?? Infinity) - (d[b.id] ?? Infinity) || a.id - b.id);
      if (options.length) n[1] = options[0].id;
      used.add(n[1]);
    }
  };
  const pair = (n) => [n[0], n[2]].sort().join("/");
  function give(p, item) {
    if (p.inv.length < capacity(p)) p.inv.push(item);
    else (ground[p.pos] ??= []).push(item);
  }
  function enqueue(name, msg) {
    if (joined1012(name)) return;
    if (!npcs.some((n) => n[0] === name && person(n).result === "Gut")) return;
    let m = { name, msg, time: round };
    queueNPCMessage1065a(st(), m);
  }
  function joined1012(name) {
    return (campaign.joined1012 || []).includes(name) || npcDeparted1065a(name);
  }
  function join1012(name) {
    if (joined1012(name)) return;
    const n = npcs.find((x) => x[0] === name);
    if (!n || !person(n).phone || sideState(n).status !== "Erfüllt") return;
    (campaign.joined1012 ??= []).push(name);
    campaign.npcNew1006 = true;
    const messages = Catalog.read("contacts.messages");
    enqueue(name, messages[name]);
  }
  function reunite(n) {
    if (npcDeparted1065a(n[0]) || npcDeparted1065a(n[2])) return;
    let mate = npcs.find((x) => x[0] === n[2]),
      a = person(n),
      b = person(mate);
    if (
      sideState(n).status !== "Erfüllt" ||
      sideState(mate).status !== "Erfüllt" ||
      person(n).result !== "Gut" ||
      person(mate).result !== "Gut" ||
      st().pairs[pair(n)]
    )
      return;
    st().pairs[pair(n)] = true;
    enqueue(n[0], "Wir haben uns wiedergefunden! Danke für eure Hilfe.");
    if (["Alex", "Jana"].includes(n[0])) return;
    if (["Krissi", "Jürgen"].includes(n[0])) campaign.forest = true;
    if (["Adam", "Vanessa"].includes(n[0])) {
      let arc = arc932();
      arc.queue.push({
        due: round + 3,
        n: "Adam",
        effect: ["trade", -1, "Vanessa und ich sind zusammen. Ab jetzt bekommt ihr faire Preise."],
        who: [],
      });
      let helpers = [
        ...new Set([sideState(n).helper, sideState(mate).helper].filter((i) => Number.isInteger(i))),
      ];
      arc.queue.push({
        due: round + 3,
        n: "Vanessa",
        effect: ["heal", 20, "Adam hat die Verbände gebracht. Wir versorgen eure Wunden."],
        who: helpers,
      });
    }
  }
  function dynamic930() {
    return;
    let z = st();
    if (z.lastWorldRound === round) return;
    z.lastWorldRound = round;
    if (round === 0) return;
    for (let n of npcs) {
      let name = n[0],
        a = person(n),
        mate = npcs.find((x) => x[0] === n[2]);
      if (!a.met || z.pairs[pair(n)]) continue;
      let pos = position(n),
        start = pos;
      let target = position(mate);
      if (
        sideState(n).status !== "Erfüllt" ||
        sideState(mate).status !== "Erfüllt" ||
        a.result !== "Gut" ||
        (name === "Adam" && !person(mate).met) ||
        (name === "Jana" && !a.fed)
      ) {
        if (!a.goal || a.goal === pos) {
          let d = distances(pos);
          let opts = Object.keys(buildings)
            .map(Number)
            .filter((id) => d[id] >= 3 && d[id] <= 12 && !zombies.some((q) => q.hp > 0 && q.pos === id));
          a.goal = opts.length ? opts[(round + n[1]) % opts.length] : target;
        }
        target = a.goal;
      }
      let d = distances(target);
      let steps = name === "Jürgen" ? 3 : 1;
      for (let i = 0; i < steps; i++) {
        if (pos === target) break;
        let opts = [...nodeById[pos].adj].filter(
          (id) => name === "Vanessa" || !zombies.some((q) => q.hp > 0 && q.pos === id),
        );
        opts.sort((x, y) => d[x] - d[y]);
        if (!opts.length || d[opts[0]] >= d[pos]) break;
        pos = opts[0];
        if (name === "Vanessa") {
          let enemy = zombies.find((q) => q.hp > 0 && q.pos === pos);
          if (enemy) {
            enemy.hp = Math.max(0, enemy.hp - 30);
            break;
          }
        }
      }
      a.pos = pos;
      reunite(n);
    }
  }
  function portrait935(name, small = false) {
    let img = document.createElement("img");
    if (!npcArt935[name]) return null;
    img.src = npcArt935[name];
    img.alt = name;
    img.style.cssText = small
      ? "width:48px;height:48px;object-fit:cover;border-radius:50%;float:left;margin:0 8px 4px 0"
      : "width:100%;max-height:62dvh;object-fit:contain";
    return img;
  }
  const scene935 = sceneCard;
  sceneCard = function (title, description, kind, actions) {
    scene935(title, description, kind, actions);
    if (kind === "npc") {
      let name = npcs.find((n) => title.startsWith(n[0]))?.[0];
      let img = portrait935(name);
      if (img) $("sceneArt").replaceChildren(img);
    }
  };
  function tick() {
    if (!players.length || phase === "over") return;
    purgeNPCMessages1065a();
    updateAlex1010();
    dynamic930();
    let arc = arc932();
    for (let entry of arc.queue.filter((e) => e.due <= round)) {
      let [kind, v, msg] = entry.effect;
      let targets = entry.who.map((i) => players[i]).filter((p) => p && !p.down && !p.escaped);
      switch (kind) {
        case "car":
          campaign.car = true;
          break;
        case "forest":
          campaign.forest = true;
          break;
        case "food":
          person(npcs.find((n) => n[0] === "Jana")).fed = true;
          campaign.forest = true;
          break;
        case "trade":
          arc.trade = Math.max(-1, Math.min(2, arc.trade + v));
          break;
        case "trust":
          arc.trust[entry.n] = Math.max(-4, Math.min(4, (arc.trust[entry.n] || 0) + v));
          break;
        case "heal":
          targets.forEach((p) => (p.hp = cap(p.hp + v)));
          break;
        case "energy":
          targets.forEach((p) => (p.en = cap(p.en + v)));
          break;
        case "loot":
          targets.forEach((p) => give(p, "Verband"));
          break;
      }
      arc.history.push({ round, n: entry.n, msg });
      enqueue(entry.n, msg);
      log(entry.n + ": " + msg);
    }
    arc.queue = arc.queue.filter((e) => e.due > round);
    let z = st();
    z.pending = z.pending.filter((m) => !joined1012(m.name));
    let slot = Math.floor(worldRound1055() / 2);
    if (campaign.contacts947f !== false && slot > 0 && z.slot1055 !== slot && !z.pending.length) {
      z.slot1055 = slot;
      const stage =
        worldRound1055() < 12 ? 0 : worldRound1055() < 24 ? 1 : worldRound1055() < 32 ? 2 : 3;
      const sent = (z.sent1055 ??= []);
      let pool = npcs
        .filter((n) => person(n).result === "Gut" && !joined1012(n[0]))
        .flatMap((n) =>
          sms1055[n[0]]
            .map((msg, i) => ({ name: n[0], msg, i }))
            .filter(
              (m) =>
                (stage === 0
                  ? m.i < 2
                  : stage === 1
                    ? m.i >= 2 && m.i < 4
                    : stage === 2
                      ? m.i === 4
                      : m.i === 5) && !sent.includes(m.name + ":" + m.i),
            ),
        );
      pool = pool.filter(
        (m) => !(m.name === "Jana" && m.i === 1 && person(npcs.find((n) => n[0] === "Jana")).fed),
      );
      if (pool.length) {
        let m = pool[die(pool.length) - 1];
        if (m.name === "Alex" && m.i === 2) {
          let j = person(npcs.find((n) => n[0] === "Jana"));
          if (joined1012("Jana"))
            m.msg = "Danke, dass ihr Jana eingesammelt habt. Jetzt bin ich etwas beruhigter.";
          else if (j.met) m.msg = "Gut, dass ihr Jana gefunden habt. Lasst sie bitte nicht allein.";
        }
        sent.push(m.name + ":" + m.i);
        enqueue(m.name, m.msg);
      }
    }
    persist();
  }
  function popup() {
    purgeNPCMessages1065a();
    st().pending = st().pending.filter((m) => !joined1012(m.name));
    if (
      !players.length ||
      busy ||
      phase === "fight" ||
      phase === "over" ||
      document.querySelector("dialog[open]") ||
      !$("scenePopup").hidden ||
      !st().pending.length ||
      document.querySelector("#phone1001[open]")
    )
      return;
    let m = st().pending[0],
      d = document.createElement("dialog");
    d.id = "sms925";
    let h = document.createElement("h3");
    h.textContent = "✉ SMS · " + m.name;
    let t = document.createElement("p");
    t.textContent = m.msg;
    let b = document.createElement("button");
    b.textContent = "Gelesen ✓";
    t.className = "incoming1001";
    d.append(h, t, b);
    let img = portrait935(m.name, true);
    if (img) t.prepend(img);
    document.body.append(d);
    d.addEventListener("cancel", (e) => e.preventDefault());
    b.onclick = () => {
      st().pending.shift();
      persist();
      d.close();
      d.remove();
    };
    d.showModal();
  }
  setInterval(popup, 500);
  afterTurn1065a(() => {
    tick();
    if (players.length) render();
  });
  const oldBegin = begin92;
  begin92 = function () {
    oldBegin();
    tick();
  };
  const dialogue1004 = Catalog.read("contacts.dialogue1004");
  function talk(n) {
    const a = person(n),
      d = dialogue1004[n[0]],
      previous = phase;
    if (a.result === "Gut") return;
    if (a.lastTalk === round + ":" + current) return;
    if (round < (a.retryRound ?? 0)) {
      sceneCard(
        n[0],
        n[0] + " möchte momentan nicht mit dir sprechen. Noch " + (a.retryRound - round) + " Runde(n).",
        "npc",
        [
          [
            "Weiter",
            () => {
              if (previous === "event") showArrival();
            },
          ],
        ],
      );
      return;
    }
    a.lastTalk = round + ":" + current;
    const first = !a.met;
    a.met = true;
    remaining = 0;
    phase = "done";
    function conversation() {
      sceneCard(
        n[0] + " – Gespräch",
        (first ? "" : d[4] + "\n\n") +
          (n[0] === "Krissi" && joined1012("Jürgen")
            ? "Krissi entdeckt Jürgen in eurer Gruppe. „Jürgen! Da bist du ja!“ Sie schaut euch erleichtert an."
            : d[1]),
        "npc",
        (n[0] === "Krissi" && joined1012("Jürgen")
          ? [
              "Komm mit uns, wir bleiben zusammen.",
              "Warte noch einen Moment.",
              "Wir können dir nicht helfen.",
            ]
          : d[2]
        ).map((label, i) => [
          label,
          () => {
            a.result = ["Gut", "Neutral", "Schlecht"][i];
            campaign.npcNew1006 = true;
            a.retryRound = i === 2 ? round + 5 : 0;
            arc932().trust[n[0]] = [4, 0, -4][i];
            if (i === 0) {
              a.side938 ??= { status: "Offen", attempts: 0 };
              campaign.npcNew1006 = true;
              a.phone = "0171 · XXX " + String(npcs.indexOf(n) + 1).padStart(3, "0");
              enqueue(n[0], "Hallo, hier ist " + n[0] + ". Wir bleiben in Kontakt.");
              if (!(campaign.hints1043 ??= {})[n[0]]) {
                campaign.hints1043[n[0]] = true;
                enqueue(
                  n[0],
                  {
                    Alex: "Ich kann aus fast jedem Schrotthaufen ein Auto machen. Aber nicht mit bloßen Händen. Such mal dort, wo Motoren repariert werden. Sprit wäre auch nicht schlecht. Schieben ist unter meiner Würde. Werkzeug könnte auch in Klines Lagerhaus (074) liegen.",
                    Jana: "Ich sterbe! Nicht wegen der Zombies, sondern vor Hunger. Schau mal, wo es morgens frische Brötchen gibt. Und wo Kinder sind, gibt's bestimmt Schokolade. Die brauchen sie jetzt sowieso nicht mehr.",
                    Adam: "Such mal dort, wo normalerweise ein Erste-Hilfe-Kasten hängen müsste. Ich würde dir ja selbst einen verkaufen, aber meine Lagerbestände sind momentan etwas kritisch.",
                    Vanessa:
                      "Der Sanitäter steckt fest. Wir müssen die Tür aufbekommen und ihn da rausholen. Falls du keine Kraft hast, mach Platz. Ich hab heute sowieso noch nicht trainiert.",
                    Krissi:
                      "Such bitte Jürgen. Der wollte einen Fluchtweg finden. Wahrscheinlich läuft der Idiot gerade einen Marathon, während ich hier auf ihn warte. Bring mir wenigstens ein Lebenszeichen von ihm!",
                    Jürgen:
                      "Bei meinem letzten Lauf bin ich an einem kleinen Ort der Andacht am Waldrand vorbeigekommen. Da könnte noch eine Wanderkarte liegen. Ohne Karte landen wir nachher in Bayern. Ich will aber nach Düsseldorf. Da gibt's wenigstens vernünftiges Altbier.",
                  }[n[0]],
                );
              }
            }
            persist();
            render();
            sceneCard(
              n[0] + " – " + ["Vertraut dir", "Neutral", "Misstrauisch"][i],
              (n[0] === "Krissi" && joined1012("Jürgen")
                ? [
                    "Danke! Endlich sind wir wieder zusammen.",
                    "Na gut, ich warte.",
                    "Dann bleibe ich erst einmal hier.",
                  ][i]
                : d[3][i]) +
                (i === 0
                  ? "\n\n" +
                    (n[0] === "Krissi" && joined1012("Jürgen")
                      ? "Jürgen ist schon bei euch. Sprich mit Krissi, damit sie sich anschließt."
                      : d[5]) +
                    "\n\n" +
                    a.phone
                  : i === 2
                    ? "\n\nErneut ansprechbar in fünf Runden."
                    : ""),
              "npc",
              [
                [
                  "Weiter",
                  () => {
                    render();
                    persist();
                    if (i === 0 && n[0] === "Vanessa") {
                      sideOpen(n);
                      return;
                    }
                    if (i === 0 && ["Krissi", "Jürgen"].includes(n[0])) {
                      forestOpen1014(n);
                      return;
                    }
                    if (
                      i === 0 &&
                      delivery1007(n, () => {
                        if (previous === "event") {
                          phase = "event";
                          render();
                          showArrival();
                        }
                      })
                    )
                      return;
                    if (previous === "event") {
                      phase = "event";
                      render();
                      showArrival();
                    }
                  },
                ],
              ],
            );
          },
        ]),
      );
    }
    if (first) sceneCard(n[0] + " – Charaktervorstellung", d[0], "npc", [["Weiter", conversation]]);
    else conversation();
  }

  const side938 = Catalog.read("contacts.side938");
  function sideState(n) {
    return (person(n).side938 ??= { status: "Offen", attempts: 0 });
  }
  function sideFinish(n, p, good) {
    let q = sideState(n),
      d = side938[n[0]],
      a = arc932();
    if (q.status !== "Offen") return;
    if (good && n[0] === "Adam" && !heli1013().flareFound) {
      heli1013().bandage = true;
      campaign.npcNew1006 = true;
      enqueue(
        "Adam",
        "Wir brauchen eine Signalrakete. Schau mal bei irgendwelchen Notfallvorräten nach. Normalerweise würde ich dafür eine Rakete bei Amazon bestellen, aber der Lieferdienst scheint gerade Probleme zu haben.",
      );
      persist();
      render();
      return;
    }
    if (good && n[0] === "Vanessa") {
      heli1013().medic = true;
      heliMessage1013(
        "Vanessa",
        "Der Sanitäter ist gerettet! Er hat uns die Nummer der Rettungsleitstelle gegeben.",
      );
    }
    q.status = good ? "Erfüllt" : "Abgelehnt";
    campaign.npcNew1006 = true;
    if (good) enqueue(n[0], "Danke für deine Hilfe! Die Aufgabe ist abgeschlossen.");
    a.trust[n[0]] = Math.max(-4, Math.min(4, (a.trust[n[0]] || 0) + (good ? 2 : -2)));
    if (good) {
      q.helper = players.indexOf(p);
      person(n).result = "Gut";
      if (n[0] === "Jana") person(n).fed = true;
      if (!["Adam", "Vanessa", "Alex"].includes(n[0]))
        a.queue.push({
          due: round + 3,
          n: n[0],
          effect: [d[5], d[5] === "trust" ? 1 : 20, d[4]],
          who: [q.helper],
        });
      reunite(n);
      join1012(n[0]);
    } else enqueue(n[0], "Schade. Ich hatte auf eure Hilfe gehofft.");
    persist();
    render();
    sceneCard(
      n[0] + " – " + q.status,
      good
        ? ["Adam", "Vanessa"].includes(n[0])
          ? "Jetzt müssen wir uns wiederfinden."
          : "Danke. Du hörst in drei Runden wieder von mir."
        : "Die Entscheidung beeinflusst unser Vertrauen.",
      "npc",
      [["Weiter", () => {}]],
    );
  }
  function sideItems996(n, p) {
    const need = side938[n[0]][2];
    return [
      ...new Set(
        p.inv.filter((x) =>
          need === "*"
            ? x !== "Handy" && !x.includes("Rucksack") && !isMission994(x)
            : n[0] === "Jana"
              ? ["Schokolade", "Lebensmittel"].includes(x)
              : n[0] === "Adam"
                ? ["Verband", "Verbandskasten"].includes(x)
                : !!need && x === need,
        ),
      ),
    ];
  }
  function autoSide996(n) {
    const p = players[current],
      q = sideState(n),
      items = sideItems996(n, p);
    if (person(n).result !== "Gut" || q.status !== "Offen" || !items.length) return false;
    const before = phase;
    phase = "done";
    render();
    function resume() {
      phase = before;
      render();
      persist();
      if (before !== "move") showArrival();
    }
    const text =
      n[0] === "Jana"
        ? "Moment mal! Hast du da etwa etwas Süßes? Du glaubst gar nicht, wie lange ich darauf gewartet habe."
        : side938[n[0]][1];
    sceneCard(n[0] + " – " + side938[n[0]][0], text + "\nBenötigter Gegenstand vorhanden.", "npc", [
      ...items.map((item) => [
        item + (n[0] === "Alex" ? " zeigen" : " übergeben"),
        () => {
          if (!p.inv.includes(item) || q.status !== "Offen") return resume();
          if (n[0] !== "Alex") p.inv.splice(p.inv.indexOf(item), 1);
          if (n[0] !== "Alex" && p.held === item) {
            p.held = null;
            p.weapon = "Fäuste";
          }
          sideFinish(n, p, true);
          sceneCard(n[0] + " – Erfüllt", "Danke. Du hörst in drei Runden wieder von mir.", "npc", [
            ["Weiter", resume],
          ]);
        },
      ]),
      ["Jetzt nicht – weiterlaufen", resume],
    ]);
    return true;
  }
  const adventures997 = Catalog.read("contacts.adventures997");
  function adventure997(n, p) {
    let q = sideState(n),
      steps = adventures997[n[0]],
      i = q.stage997 || 0;
    if (q.status !== "Offen") return;
    if (i >= steps.length) return sideFinish(n, p, true);
    let [story, l1, a1, t1, l2, a2, t2] = steps[i];
    function attempt(a, t) {
      if (p.en < 10)
        return sceneCard(
          n[0],
          "Du brauchst mindestens 10 Energie. Dein Fortschritt bleibt erhalten.",
          "npc",
          [["Später", () => {}]],
        );
      animateDie(20, (w) => {
        q.attempts++;
        p.en = cap(p.en - 10);
        let ok = probe49(p, a, w, t);
        if (ok) q.stage997 = i + 1;
        persist();
        render();
        sceneCard(
          n[0] + " – " + (ok ? "Erfolg" : "Misserfolg"),
          "W20: " +
            w +
            " + " +
            bonus49(p, a) +
            " / Ziel " +
            t +
            "\n" +
            (ok
              ? "Ihr habt das Hindernis überwunden."
              : "Ihr müsst es später erneut versuchen. Der bisherige Fortschritt bleibt erhalten."),
          "npc",
          [
            [
              "Weiter",
              () => {
                if (ok && q.stage997 === steps.length) sideFinish(n, p, true);
                else if (ok) adventure997(n, p);
              },
            ],
          ],
        );
      });
    }
    sceneCard(n[0] + " – " + (i + 1) + "/3", story, "npc", [
      [l1 + " · " + attrs[a1] + " " + t1, () => attempt(a1, t1)],
      [l2 + " · " + attrs[a2] + " " + t2, () => attempt(a2, t2)],
      ...(n[0] === "Vanessa" && i === 0 && p.inv.includes("Brecheisen") && p.en >= 10
        ? [
            [
              "Brecheisen einsetzen · 10 Energie",
              () => {
                p.en -= 10;
                q.stage997++;
                persist();
                render();
                adventure997(n, p);
              },
            ],
          ]
        : []),
      ...(n[0] === "Vanessa" &&
      i === 2 &&
      players.some((x) => x !== p && !x.down && !x.escaped && distances(p.pos)[x.pos] <= 2) &&
      p.en >= 10
        ? [
            [
              "Mitspieler hilft beim Tragen",
              () => {
                p.en -= 10;
                q.stage997++;
                sideFinish(n, p, true);
              },
            ],
          ]
        : []),
      ["Später", () => {}],
    ]);
  }
  function sideOpen(n) {
    if (["Krissi", "Jürgen"].includes(n[0])) return forestOpen1014(n);
    let p = players[current],
      q = sideState(n),
      d = side938[n[0]];
    if (person(n).result !== "Gut" || q.status !== "Offen") return;
    let actions = [];
    for (const item of sideItems996(n, p))
      actions.push([
        item + (n[0] === "Alex" ? " zeigen" : " übergeben"),
        () => {
          const idx = p.inv.indexOf(item);
          if (idx < 0) return sideOpen(n);
          let x = p.inv[idx];
          if (n[0] !== "Alex") p.inv.splice(idx, 1);
          if (n[0] !== "Alex" && p.held === x) {
            p.held = null;
            p.weapon = "Fäuste";
          }
          sideFinish(n, p, true);
        },
      ]);
    if (["Vanessa", "Jürgen"].includes(n[0]))
      actions.push(["Aufgabe angehen", () => adventure997(n, p)]);
    else if (!d[2])
      actions.push([
        "Helfen – W20",
        () =>
          animateDie(20, (w) => {
            q.attempts++;
            p.en = cap(p.en - 10);
            if (
              probe49(p, d[3], w, 12 - (q.lastGroupChoice === 0 ? 2 : q.lastGroupChoice === 2 ? -2 : 0))
            )
              sideFinish(n, p, true);
            else {
              persist();
              render();
              sceneCard(n[0] + " – Versuch misslungen", "Du kannst es später erneut versuchen.", "npc", [
                ["Weiter", () => {}],
              ]);
            }
          }),
      ]);
    actions.push(["Später", () => {}], ["Hilfe verweigern", () => sideFinish(n, p, false)]);
    sceneCard(n[0] + " – " + d[0], d[1], "npc", actions);
  }
  function alex1010() {
    return (campaign.alex1010 ??= { tools: false, fuel: false, due: null, ready: false, key: false });
  }
  function updateAlex1010() {
    if (npcDeparted1065a("Alex")) return;
    const a = alex1010(),
      n = npcs.find((n) => n[0] === "Alex"),
      j = npcs.find((n) => n[0] === "Jana");
    if (person(n).result !== "Gut") return;
    if (a.tools && a.fuel && a.due === null) {
      a.due = round + 2;
      campaign.npcNew1006 = true;
      enqueue("Alex", "Ich mache die Karre fertig. Gib mir zwei Runden.");
    }
    if (a.due !== null && round >= a.due && !a.ready) {
      a.ready = true;
      campaign.car = true;
      campaign.fuel = true;
      campaign.npcNew1006 = true;
      enqueue(
        "Alex",
        "Gute Nachrichten! Die Karre läuft wieder. Hätte mich auch gewundert, wenn ich das nicht hinbekommen hätte. 😎",
      );
      if (sideState(j).status !== "Erfüllt")
        enqueue(
          "Alex",
          "Aber ohne Jana fahre ich nirgendwohin. Hilf mir, sie zu finden. Dann können wir hier verschwinden.",
        );
      else enqueue("Alex", "Jana ist versorgt. Hol den Autoschlüssel bei mir ab.");
    }
  }
  window.alexTask1010 = () => {
    const a = alex1010();
    if (!a.tools) return "Werkzeugkasten zu Alex bringen.";
    if (!a.fuel) return "Benzinkanister zu Alex bringen.";
    if (!a.ready) return "Auf die Reparatur warten (noch " + Math.max(0, a.due - round) + " Runden).";
    if (sideState(npcs.find((n) => n[0] === "Jana")).status !== "Erfüllt")
      return "Jana finden und ihr helfen.";
    if (!a.key) return "Autoschlüssel bei Alex abholen.";
    return null;
  };
  function delivery1007(n, after = () => {}) {
    const p = players[current],
      q = sideState(n),
      name = n[0];
    if (person(n).result !== "Gut" || p.pos !== position(n) || p.down || p.escaped) return false;
    const specs =
      name === "Alex"
        ? [
            [
              "Werkzeugkasten",
              () => alex1010().tools,
              () => {
                alex1010().tools = true;
              },
            ],
            [
              "Benzinkanister",
              () => alex1010().fuel,
              () => {
                alex1010().fuel = true;
              },
            ],
          ]
        : name === "Jana"
          ? [
              [
                "Lebensmittel / Schokolade",
                () => q.status === "Erfüllt",
                () => {},
                ["Lebensmittel", "Schokolade"],
              ],
            ]
          : name === "Adam"
            ? [
                [
                  "Verband / Verbandskasten",
                  () => heli1013().bandage || q.status === "Erfüllt",
                  () => {},
                  ["Verband", "Verbandskasten"],
                ],
              ]
            : [];
    if (!specs.length) return false;
    const actions = [],
      lines = [];
    for (const [label, done, apply, alternatives] of specs) {
      const choices = alternatives || [label];
      if (done()) {
        lines.push("✓ " + label + " – übergeben");
        continue;
      }
      const available = choices.filter((i) => p.inv.includes(i));
      lines.push((available.length ? "✓ Vorhanden: " : "Fehlt: ") + label);
      for (const item of available)
        actions.push([
          item + " übergeben",
          () => {
            if (players[current] !== p || p.pos !== position(n) || done() || !p.inv.includes(item))
              return;
            p.inv.splice(p.inv.indexOf(item), 1);
            if (p.held === item) {
              p.held = null;
              p.weapon = "Fäuste";
            }
            apply();
            campaign.npcNew1006 = true;
            enqueue(name, "Danke für " + item + "! Der Missionsfortschritt wurde gespeichert.");
            if (name === "Alex") updateAlex1010();
            else if (q.status === "Offen") sideFinish(n, p, true);
            persist();
            render();
            sceneCard(
              name + " – Übergabe erfolgreich",
              item + " wurde übergeben. Der Fortschritt gilt für alle Spieler.",
              "npc",
              [["Weiter", () => delivery1007(n, after)]],
            );
          },
        ]);
    }
    if (name === "Alex") {
      updateAlex1010();
      const a = alex1010();
      if (
        a.ready &&
        (q.status !== "Erfüllt" || !hasMission994("Autoschlüssel")) &&
        sideState(npcs.find((x) => x[0] === "Jana")).status === "Erfüllt"
      )
        actions.push([
          "Autoschlüssel entgegennehmen",
          () => {
            if (players[current] !== p || p.pos !== position(n) || p.down || p.escaped || !a.ready)
              return;
            if (!hasMission994("Autoschlüssel")) giveMission994(p, "Autoschlüssel");
            a.key = true;
            q.status = "Erfüllt";
            st().pairs[pair(n)] = true;
            campaign.npcNew1006 = true;
            enqueue("Alex", "Hier ist der Schlüssel. Wir sehen uns am Auto!");
            join1012("Alex");
            persist();
            render();
            after();
          },
        ]);
      lines.push(window.alexTask1010() || "Aufgabe abgeschlossen.");
    }
    actions.push(["Vorerst behalten / Weiter", after]);
    sceneCard(
      name + " – Gegenstände übergeben",
      (name === "Alex"
        ? "Ich kümmere mich um Reparatur und Treibstoff. Gib mir, was du bereits gefunden hast."
        : side938[name][1]) +
        "\n\n" +
        lines.join("\n"),
      "npc",
      actions,
    );
    return true;
  }
  function forest1014() {
    const f = (campaign.forest1014 ??= { map: false, voice: false });
    if (joined1012("Jürgen")) f.voice = true;
    return f;
  }
  window.resumeForest1019 = () => {
    const n = window
      .npcAt933()
      .find(
        (n) =>
          ["Krissi", "Jürgen"].includes(n[0]) &&
          person(n).result === "Gut" &&
          sideState(n).status === "Offen",
      );
    if (n && phase === "roll" && !busy) {
      forestOpen1014(n);
      return true;
    }
    return false;
  };
  window.forestReady1014 = () =>
    !escapeUsed1065(174) &&
    ["Krissi", "Jürgen"].every((name) => {
      const n = npcs.find((x) => x[0] === name);
      return person(n).phone && sideState(n).status === "Erfüllt";
    });
  window.forestTask1014 = (name) => {
    const n = npcs.find((x) => x[0] === name),
      q = sideState(n),
      f = forest1014();
    if (q.status !== "Offen") return null;
    if (name === "Krissi")
      return f.voice
        ? "Jürgens Sprachnachricht zu Krissi bringen."
        : "Jürgen finden und eine Sprachnachricht aufnehmen lassen.";
    return !f.map
      ? "Wanderkarte zu Jürgen bringen."
      : ["Umgestürzten Baum überwinden.", "Richtige Abzweigung finden.", "Tiefen Graben überwinden."][
          q.stage997 || 0
        ] || "Waldweg sichern.";
  };
  function forestOpen1014(n) {
    const p = players[current],
      q = sideState(n),
      f = forest1014(),
      name = n[0];
    if (
      !p ||
      p.pos !== position(n) ||
      p.down ||
      p.escaped ||
      person(n).result !== "Gut" ||
      q.status !== "Offen" ||
      busy
    )
      return;
    const j = npcs.find((x) => x[0] === "Jürgen");
    const save = () => {
      campaign.npcNew1006 = true;
      persist();
      render();
    };
    if (name === "Krissi") {
      if (joined1012("Jürgen"))
        return sceneCard(
          "Krissi – Wieder vereint",
          "Jürgen ist bereits bei euch! Krissi ist erleichtert, ihn endlich wiederzusehen. „Da bist du ja! Warum hast du dich nicht früher gemeldet?“",
          "npc",
          [
            [
              "Krissi mitnehmen",
              () => {
                phase = "done";
                remaining = 0;
                sideFinish(n, p, true);
              },
            ],
            ["Später", () => {}],
          ],
        );
      const actions = [];
      if (f.voice)
        actions.push([
          "Sprachnachricht abspielen",
          () => {
            phase = "done";
            remaining = 0;
            sideFinish(n, p, true);
          },
        ]);
      actions.push(["Später", () => {}]);
      return sceneCard(
        "Krissi – Ein Lebenszeichen",
        f.voice
          ? "„Krissi, mir geht’s gut! Ich habe einen möglichen Fluchtweg gefunden. Mach dir keine Sorgen. Und nein, ich bin nicht an Corona erkrankt!“"
          : "Finde Jürgen und bitte ihn um eine Sprachnachricht.",
        "npc",
        actions,
      );
    }
    const actions = [];
    if (!f.voice)
      actions.push([
        "Sprachnachricht für Krissi aufnehmen",
        () => {
          f.voice = true;
          enqueue(
            "Jürgen",
            "Krissi, mir geht’s gut! Ich habe einen möglichen Fluchtweg gefunden. Mach dir keine Sorgen. Und nein, ich bin nicht an Corona erkrankt!",
          );
          save();
          forestOpen1014(n);
        },
      ]);
    if (!f.map) {
      if (p.inv.includes("Wanderkarte"))
        actions.push([
          "Wanderkarte übergeben",
          () => {
            if (!p.inv.includes("Wanderkarte")) return;
            p.inv.splice(p.inv.indexOf("Wanderkarte"), 1);
            f.map = true;
            save();
            forestOpen1014(n);
          },
        ]);
      actions.push(["Später", () => {}]);
      return sceneCard(
        "Jürgen – Wanderkarte",
        "Wir brauchen eine Wanderkarte. " +
          (p.inv.includes("Wanderkarte") ? "Du hast sie dabei." : "Sie fehlt noch."),
        "npc",
        actions,
      );
    }
    const steps = [
      [
        "Der umgestürzte Baum",
        "Ein mächtiger Baum versperrt den Waldweg.",
        "Darüberklettern",
        1,
        "Äste beseitigen",
        0,
        "Axt",
        15,
      ],
      [
        "Die falsche Abzweigung",
        "Die Wanderkarte stimmt nicht mehr mit den tatsächlichen Wegen überein.",
        "Spuren untersuchen",
        2,
        "Umweg erkunden",
        3,
        "Fernglas",
        5,
      ],
      [
        "Der tiefe Graben",
        "Eine zerstörte Holzbrücke versperrt den letzten Abschnitt.",
        "Hinüberklettern",
        1,
        "Umweg nehmen",
        3,
        "Seil",
        10,
      ],
    ];
    const i = q.stage997 || 0;
    if (i >= 3) return sideFinish(n, p, true);
    const [title, story, l1, a1, l2, a2, tool, cost] = steps[i];
    if (q.lastForestTurn === round + ":" + current)
      return sceneCard("Jürgen – " + title, "Du kannst im nächsten Zug weitermachen.", "npc", [
        ["Weiter", () => {}],
      ]);
    function finish(ok) {
      q.lastForestTurn = round + ":" + current;
      phase = "done";
      remaining = 0;
      if (ok) q.stage997 = i + 1;
      else if (i === 2) {
        p.hp = cap(p.hp - 5);
        turnZombie(p);
      }
      save();
      if (ok && q.stage997 === 3) {
        f.voice = true;
        enqueue(
          "Jürgen",
          "Geschafft! Der Weg ist frei. Wir können die Absperrungen durch den Wald umgehen. Jetzt aber nichts wie weg hier. Wenn wir in Düsseldorf ankommen, geht das erste Altbier auf mich!",
        );
        sideFinish(n, p, true);
      } else
        sceneCard(
          "Jürgen – " + (ok ? "Erfolg" : "Misserfolg"),
          ok
            ? "Hindernis überwunden."
            : "Der Versuch ist gescheitert. Dein Fortschritt bleibt erhalten.",
          "npc",
          [["Weiter", () => {}]],
        );
    }
    function attempt(a) {
      if (p.en < 10) return;
      p.en -= 10;
      animateDie(20, (w) => finish(probe49(p, a, w, 12 + i)));
    }
    if (p.en >= 10)
      actions.push(
        [l1 + " · " + attrs[a1] + " " + (12 + i), () => attempt(a1)],
        [l2 + " · " + attrs[a2] + " " + (12 + i), () => attempt(a2)],
      );
    if (p.inv.includes(tool) && p.en >= cost)
      actions.push([
        tool + " einsetzen · " + cost + " Energie",
        () => {
          p.en -= cost;
          finish(true);
        },
      ]);
    actions.push(["Später", () => {}]);
    sceneCard(
      "Jürgen – " + title,
      story +
        "\n" +
        (!p.inv.includes(tool)
          ? "🔒 " + tool + " erforderlich für Werkzeuglösung."
          : p.en < cost
            ? "Zu wenig Energie für " + tool + "."
            : "") +
        (p.en < 10 ? "\nZu wenig Energie für Würfelprobe." : ""),
      "npc",
      actions,
    );
  }
  window.finishAdam1013 = () =>
    sideFinish(
      npcs.find((n) => n[0] === "Adam"),
      players[current],
      true,
    );
  window.sideBook938 = function () {
    let i = 0;
    function show() {
      let n = npcs[i],
        q = sideState(n),
        d = side938[n[0]];
      sceneCard(
        n[0] + " – Nebenmission " + (i + 1) + "/6",
        d[0] + "\n" + d[1] + "\nStatus: " + (person(n).met ? q.status : "Noch nicht getroffen"),
        "npc",
        [
          [
            "Zurück",
            () => {
              i = (i + 5) % 6;
              show();
            },
          ],
          [
            "Weiter",
            () => {
              i = (i + 1) % 6;
              show();
            },
          ],
          ["Schließen", () => {}],
        ],
      );
    }
    show();
  };
  window.npcTargets937 = () =>
    npcs
      .filter((n) => !npcDeparted1065a(n[0]))
      .map((n) => ({ name: n[0], pos: position(n), met: person(n).result === "Gut" }));
  window.npcAt933 = () => npcs.filter((n) => !joined1012(n[0]) && position(n) === players[current]?.pos);
  window.npcMeet933 = () => {
    let n = window.npcAt933().find((n) => person(n).result !== "Gut");
    if (!n) {
      const v = window
        .npcAt933()
        .find(
          (n) => n[0] === "Vanessa" && person(n).result === "Gut" && sideState(n).status === "Offen",
        );
      if (v) {
        phase = "done";
        remaining = 0;
        sideOpen(v);
        return true;
      }
      const forest = window
        .npcAt933()
        .find(
          (n) =>
            person(n).result === "Gut" &&
            ["Krissi", "Jürgen"].includes(n[0]) &&
            sideState(n).status === "Offen",
        );
      if (forest) {
        phase = "done";
        remaining = 0;
        forestOpen1014(forest);
        return true;
      }
      const ready = window
        .npcAt933()
        .find((n) => person(n).result === "Gut" && ["Alex", "Jana", "Adam"].includes(n[0]));
      if (!ready) return false;
      const before = phase;
      phase = "done";
      remaining = 0;
      return delivery1007(ready, () => {
        if (before === "event") {
          phase = "event";
          render();
          showArrival();
        } else {
          render();
          persist();
        }
      });
    }
    window.npcMoving933 = false;
    talk(n);
    return true;
  };
  const oldRender = render;
  render = function () {
    oldRender();
    if (!players.length) return;
    let p = players[current];
    for (let n of npcs) {
      if ((person(n).result === "Gut" || tc1016()?.npc) && !joined1012(n[0])) {
        let f = nodeById[position(n)],
          g = el(
            "g",
            { transform: `translate(${f.x} ${f.y - 30})`, "pointer-events": "auto" },
            $("tokens"),
          );
        const portrait = portrait935(n[0], true);
        if (portrait) {
          el("image", { href: portrait.src, x: -16, y: -16, width: 32, height: 32 }, g);
          g.onclick = () =>
            sceneCard(n[0], "Mission: " + sideState(n).status, "npc", [["Weiter", () => {}]]);
        }
        el("circle", { r: 12, fill: "none", stroke: "#59452f", "stroke-width": 2 }, g);
        el("circle", { cy: -4, r: 4, fill: "#292b25" }, g);
        el("path", { d: "M-8 8 Q-8 0 0 0 Q8 0 8 8Z", fill: "#292b25" }, g);
        el(
          "text",
          {
            "text-anchor": "middle",
            y: -15,
            fill: "#173e50",
            "font-size": 12,
            "paint-order": "stroke",
            stroke: "#fff0c8",
            "stroke-width": 3,
          },
          g,
        ).textContent = n[0];
      }
      if (
        !joined1012(n[0]) &&
        p.pos === position(n) &&
        !p.down &&
        !p.escaped &&
        ["roll", "done"].includes(phase) &&
        person(n).result !== "Gut" &&
        round >= (person(n).retryRound ?? 0) &&
        person(n).lastTalk !== round + ":" + current
      )
        btn($("actions"), "Mit " + n[0] + " sprechen", () => talk(n));
      if (
        !joined1012(n[0]) &&
        p.pos === position(n) &&
        person(n).result === "Gut" &&
        sideState(n).status === "Offen" &&
        !p.down &&
        !p.escaped &&
        ["roll", "done"].includes(phase)
      )
        btn($("actions"), "Nebenmission: " + n[0], () => delivery1007(n) || sideOpen(n));
      if (
        !joined1012(n[0]) &&
        p.pos === position(n) &&
        person(n).result === "Gut" &&
        ["Alex", "Jana", "Adam"].includes(n[0]) &&
        !p.down &&
        !p.escaped &&
        ["roll", "done"].includes(phase)
      )
        btn($("actions"), "Gegenstände an " + n[0] + " übergeben", () => delivery1007(n));
      if (
        !joined1012(n[0]) &&
        p.pos === position(n) &&
        n[0] === "Adam" &&
        person(n).result === "Gut" &&
        phase === "roll" &&
        !p.down
      )
        btn($("actions"), "Handel mit Adam", () => {
          let cost = Math.max(1, (person(n).result === "Gut" ? 1 : 2) + arc932().trade);
          cost = Math.max(1, cost - Math.floor(cost * attr49(p, 4) * 0.05));
          let items = p.inv.filter((x) => x !== "Handy");
          sceneCard("Adams Handel", "Ein Verband kostet " + cost + " Gegenstände.", "npc", [
            [
              "Tauschen: " + items.slice(0, cost).join(" + "),
              () => {
                if (items.length < cost) {
                  log("Nicht genug Gegenstände.");
                  return;
                }
                for (let x of items.slice(0, cost)) p.inv.splice(p.inv.indexOf(x), 1);
                give(p, "Verband");
                phase = "done";
                render();
                persist();
              },
            ],
            ["Abbrechen", () => {}],
          ]);
        });
    }
    if (p.pos === 20 && phase === "roll" && !p.down && !st().food) {
      btn($("actions"), "Lebensmittel suchen", () => {
        st().food = true;
        give(p, "Lebensmittel");
        phase = "done";
        render();
        persist();
      });
    }
  };
  const oldPhone = showPhone;
  showPhone = function () {
    oldPhone();
    let q = $("phone");
    if (q.hidden) return;
    for (let m of [...st().inbox].reverse()) {
      let t = document.createElement("p");
      t.textContent = m.name + " · " + clockLabel1065a(m.time || 0) + " – " + m.msg;
      let img = portrait935(m.name, true);
      if (img) t.prepend(img);
      q.insertBefore(t, q.lastChild);
    }
  };
  const oldCampaign = renderCampaign;
  renderCampaign = function () {
    oldCampaign();
    let q = $("campaignPanel"),
      d = document.createElement("details");
    let h = document.createElement("summary");
    h.textContent = "Personen und Rettungsmissionen";
    d.append(h);
    for (let n of npcs) {
      let p = document.createElement("p");
      p.textContent =
        n[0] +
        " · " +
        (st().pairs[pair(n)] ? "Wiedervereint" : person(n).result || "Noch nicht getroffen");
      d.append(p);
    }
    q.append(d);
  };
})();
