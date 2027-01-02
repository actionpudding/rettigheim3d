(() => {
  const data = Catalog.read("decisions.data"),
    byField = Object.fromEntries(data.map((e) => [e.field, e]));
  window.events949 = data;
  const sideNames = Catalog.read("decisions.sideNames");
  const npcNames = {};
  function install() {
    for (const e of data) {
      if (custom63[e.field] || [237, 602, 508, 198, 377].includes(e.field)) continue;
      events[e.field] = [e.title, 0];
      const g = $("f" + e.field);
      if (g) {
        g.classList.add("event");
        g.querySelector("title").textContent = fmt(e.field) + " · " + e.title;
      }
    }
  }
  install();
  const resume = resume92;
  resume92 = function () {
    resume();
    install();
    if (players.length) {
      render();
      if (phase === "event") showArrival();
    }
  };
  function give949(p, item) {
    if (isMission994(item)) return giveMission994(p, item);
    if (p.inv.length < capacity(p)) {
      p.inv.push(item);
      return item + " erhalten";
    }
    (ground[p.pos] ??= []).push(item);
    return item + " liegt am Boden (Inventar voll)";
  }
  function consume949(p, item) {
    const i = p.inv.indexOf(item);
    if (i < 0) return false;
    p.inv.splice(i, 1);
    if (p.held === item) {
      p.held = null;
      p.weapon = "Fäuste";
    }
    return true;
  }
  function near949(name, p) {
    const n = window.npcTargets937?.().find((x) => x.name === name);
    return !!(n?.met && nodeById[n.pos] && distances(p.pos)[n.pos] <= 2);
  }
  function allowed(o, p) {
    return (
      (!o.need || p.inv.includes(o.need)) &&
      (!o.weapon || (p.weapon !== "Fäuste" && !!weapons[p.weapon])) &&
      (!o.npc || near949(o.npc, p))
    );
  }
  const art949a = [
    IMAGE1062[115],
    IMAGE1062[116],
    IMAGE1062[117],
    IMAGE1062[118],
    IMAGE1062[119],
    IMAGE1062[120],
    IMAGE1062[121],
    IMAGE1062[122],
    IMAGE1062[123],
    IMAGE1062[124],
    IMAGE1062[125],
    IMAGE1062[126],
    IMAGE1062[127],
    IMAGE1062[128],
    IMAGE1062[129],
    IMAGE1062[130],
    IMAGE1062[131],
    IMAGE1062[132],
    IMAGE1062[133],
    IMAGE1062[134],
    IMAGE1062[135],
    IMAGE1062[136],
    IMAGE1062[137],
    IMAGE1062[138],
    IMAGE1062[139],
    IMAGE1062[140],
    IMAGE1062[141],
    IMAGE1062[142],
  ];
  const voice951 = Catalog.read("decisions.voice951");
  let audio951 = null;
  function card(e, text, actions) {
    if (audio951) audio951.pause();
    sceneCard(e.title, text, "event", actions);
    $("sceneText").textContent = text;
    $("sceneCheck").hidden = true;
    const im = document.createElement("img");
    im.src = art949a[e.id - 1];
    im.alt = e.title;
    im.style.cssText = "width:100%;height:100%;max-height:65dvh;object-fit:contain";
    if (!window.applyBuildingScene1062a?.(players[current]?.pos, e.title, text))
      $("sceneArt").replaceChildren(im);
    $("sceneText").style.whiteSpace = "pre-wrap";
    $("sceneText").style.overflowY = "auto";
    $("sceneText").style.maxHeight = "48dvh";
    $("sceneActions").style.overflowY = "auto";
    $("sceneActions").style.maxHeight = "38dvh";
    $("sceneText").scrollTop = 0;
    $("sceneActions").scrollTop = 0;
    const b = document.createElement("button");
    b.textContent = "🔊 Vorlesen";
    b.type = "button";
    b.onclick = () => {
      try {
        if (audio951 && !audio951.paused) {
          audio951.pause();
          return;
        }
        if (voice951[text]) {
          audio951 = new Audio(voice951[text]);
          Pulse107.watch(audio951);
          audio951.play().catch(() => {
            b.textContent = "Ton nicht verfügbar";
          });
          return;
        }
        const sy = window.speechSynthesis;
        if (!sy) return;
        if (sy.speaking) {
          sy.cancel();
          return;
        }
        const u = new SpeechSynthesisUtterance(text);
        u.lang = "de-DE";
        u.rate = voiceRate1056();
        sy.speak(u);
      } catch (err) {
        console.warn(err);
      }
    };
    $("sceneActions").append(b);
  }
  function intro(e) {
    const p = players[current];
    const n = npcNames[e.id];
    if (n && !near949(n, p)) {
      card(e, n + " ist noch nicht in deiner Nähe. Dieses Ereignis bleibt offen.", [
        [
          "Weiter",
          () => {
            phase = "done";
            render();
          },
        ],
      ]);
      return;
    }
    card(e, e.story, [["Entscheidungen anzeigen", () => choices(e)]]);
  }
  const toolRows1008 = Catalog.read("decisions.toolRows1008");
  window.toolRows1008 = toolRows1008;
  function choices(e) {
    const p = players[current];
    let a = e.options.map((o) => [
      (!allowed(o, p) ? "🔒 " : "") +
        (o.risk ? "⚠ Hohes Risiko · 2 × W20 · " : "") +
        o.label +
        (!allowed(o, p) && o.need ? " · benötigt " + o.need : ""),
      () => {
        if (allowed(o, p)) choose(e, o);
        else choices(e);
      },
    ]);
    const tools = toolRows1008.filter((r) => r[0] === e.id);
    for (const r of tools) {
      const [, item, label, cost, attr, target, win, fail, good, bad] = r;
      const missing = !p.inv.includes(item),
        low = p.en < cost;
      const o = { label, need: item, attr, target, win, fail, good, bad, cost1008: cost };
      a.push([
        (missing || low ? "🔒 " : "") +
          label +
          " · " +
          item +
          " · " +
          cost +
          " Energie" +
          (attr < 0 ? " · ohne Wurf" : " · W20 + " + attrs[attr]) +
          (missing ? " · fehlt" : low ? " · zu wenig Energie" : ""),
        () => {
          if (!missing && !low) choose(e, o);
          else choices(e);
        },
      ]);
    }
    card(e, "Was möchtest du tun?", a);
    const buttons = $("sceneActions").querySelectorAll("button");
    e.options.forEach((o, i) => {
      if (!allowed(o, p)) buttons[i].disabled = true;
    });
    tools.forEach((r, i) => {
      if (!p.inv.includes(r[1]) || p.en < r[3]) buttons[e.options.length + i].disabled = true;
    });
  }
  let selected996 = null;
  function tools996(e, o, p) {
    return [
      ["Brecheisen", 3, e.id === 3 && o.label === "Tür aufbrechen"],
      ["Küchenmesser", 2, e.id === 12 && o.label === "Leine durchschneiden"],
      ["Axt", 3, e.id === 5 && o.label === "Ast anheben"],
      ["Taschenlampe", 2, [2, 4, 9, 11, 28].includes(e.id) && o.attr === 1 && worldRound1055() >= 24],
    ].filter(([i, b, ok]) => ok && p.inv.includes(i));
  }
  function bonus995(e, o, p) {
    return selected996?.p === p && selected996.e === e && selected996.o === o ? selected996.b : 0;
  }
  function choose(e, o) {
    const p = players[current];
    selected996 = null;
    if (phase !== "event" || !allowed(o, p) || p.en < cost49(p, o.cost1008 || 0)) return choices(e);
    if (o.attr < 0) return resolve(e, o, null);
    const tools = [];
    function proceed(i, b) {
      selected996 = { p, e, o, b };
      const v = bonus49(p, o.attr) + b;
      card(
        e,
        (o.risk
          ? "LEBENSGEFAHR: Bei natürlicher 1–3 und Misserfolg stirbt dein Charakter dauerhaft.\n\n"
          : "") +
          attrs[o.attr] +
          " + " +
          (o.risk ? "2 × W20 (niedrigerer zählt)" : "W20") +
          " · Ziel " +
          o.target +
          " · Attribut inkl. Hilfsmittel: " +
          v +
          " · Benötigter Wurf: " +
          Math.max(1, o.target - v),
        [
          [
            o.risk ? "2 × W20 werfen" : "W20 werfen",
            () => {
              if (i && !p.inv.includes(i)) return choose(e, o);
              (o.risk ? (cb) => doubleDie1059(cb) : (cb) => animateDie(20, cb))((w) => {
                resolve(e, o, w);
                selected996 = null;
              });
            },
          ],
          [
            "Zurück",
            () => {
              selected996 = null;
              choices(e);
            },
          ],
        ],
      );
    }
    if (tools.length)
      card(e, "Passende Hilfsmittel im Inventar. Möchtest du eines verwenden?", [
        ...tools.map(([i, b]) => [i + " verwenden (+" + b + ")", () => proceed(i, b)]),
        ["Ohne Hilfsmittel versuchen", () => proceed(null, 0)],
        ["Zurück", () => choices(e)],
      ]);
    else proceed(null, 0);
  }
  function resolve(e, o, w) {
    const p = players[current];
    if (
      phase !== "event" ||
      !eventOpen1050e(p, p.pos) ||
      !allowed(o, p) ||
      p.en < cost49(p, o.cost1008 || 0)
    )
      return;
    const ok = !o.alwaysFail && (w === null || probe49(p, o.attr, w, o.target, bonus995(e, o, p)));
    const lines = [];
    if (o.cost1008) {
      p.en -= cost49(p, o.cost1008);
      lines.push("Werkzeug: " + o.need + " · Energie −" + cost49(p, o.cost1008));
    }
    let fight = null;
    const dead = o.risk && !ok && w <= 3;
    const abandon = o.attr < 0 && /^(Weitergehen|Umgehen|Sitzung verlassen)$/.test(o.label);
    const terminal =
      dead ||
      o.alwaysFail ||
      [15, 16].includes(e.id) ||
      (!ok && /fight:|inf:|consume:|side:|key:/.test(o.bad || ""));
    if (!abandon) eventFinish1050e(p, p.pos, terminal || ok);
    remaining = 0;
    phase = "done";
    if (o.consume && consume949(p, o.consume)) lines.push(o.consume + " verbraucht");
    if (dead) {
      markMissionRecovery1065a(p.inv);
      (ground[p.pos] ??= []).push(...p.inv);
      p.inv = [];
      p.weapon = "Fäuste";
      p.held = null;
      p.hp = 0;
      p.dead949 = true;
      p.escaped = true;
      p.inside = false;
      lines.push("Permanenter Tod. Inventar liegt am Boden.");
    } else
      for (const token of (ok || o.alwaysFail ? o.good : o.bad).split("|").filter(Boolean)) {
        const [k, v] = token.split(":");
        if (k === "hp" || k === "en" || k === "inf") {
          p[k] = cap(p[k] + Number(v));
          lines.push(
            { hp: "Gesundheit", en: "Energie", inf: "Infektion" }[k] +
              " " +
              (Number(v) > 0 ? "+" : "") +
              v,
          );
        } else if (k === "skip") {
          p.skip949 = (p.skip949 || 0) + Number(v);
          lines.push("Eine Runde aussetzen");
        } else if (k === "consume") {
          consume949(p, v);
          lines.push(v + " verbraucht");
        } else if (k === "fight") {
          fight = Number(v);
          lines.push("Zombie-Kampf");
        } else if (k === "after") {
          (p.after949 ??= []).push(v);
        } else if (k === "key") {
          lines.push(giveMission994(p, "Autoschlüssel"));
        } else if (k === "side") {
          (campaign.side949 ??= {})[v] = { due: round + 2, name: sideNames[v] };
          lines.push("Nebenhandlung freigeschaltet: " + sideNames[v]);
        } else lines.push(give949(p, k));
      }
    if (fight !== null && !dead && p.hp > 0 && p.inf < 100) {
      if (tc1016()?.z === "aus") {
        lines.push("Kampf im Testmodus deaktiviert.");
      } else {
        let z = zombies.findIndex((z) => z.hp > 0 && z.pos === p.pos);
        if (z < 0) {
          zombies.push({ pos: p.pos, hp: [50, 35, 100][fight] || 50, type: fight, art919: 0 });
          z = zombies.length - 1;
        }
        p.inside = false;
        combat = z;
        phase = "fight";
        p.afterZombie949 = combat;
      }
    }
    if (players.every((x) => x.escaped)) phase = "over";
    const text =
      (w === null
        ? ""
        : "W20: " +
          w +
          " + " +
          bonus49(p, o.attr) +
          " = " +
          (w + bonus49(p, o.attr) + bonus995(e, o, p)) +
          " (inkl. Ausrüstung)\n") +
      (dead ? "Permanenter Tod\n" : o.alwaysFail ? "Misserfolg\n" : ok ? "Erfolg\n" : "Misserfolg\n") +
      (dead
        ? "Die riskante Aktion endet tödlich. Dein Charakter kehrt nicht zurück."
        : o.alwaysFail
          ? o.win
          : ok
            ? o.win
            : o.fail) +
      "\n\n" +
      lines.join("\n");
    log(e.title + " · " + text.replace(/\n/g, " · "));
    render();
    persist();
    card(e, text, [
      [
        "Weiter",
        () => {
          if (dead && phase === "done" && players[current] === p) {
            endTurn();
            return;
          }
          render();
        },
      ],
    ]);
  }
  const oldArrival = showArrival;
  showArrival = function () {
    const p = players[current],
      e = byField[p?.pos];
    if (e && phase === "event" && !custom63[p.pos] && eventOpen1050e(p, p.pos)) return intro(e);
    return oldArrival();
  };
  const oldRoll = eventRoll;
  eventRoll = function () {
    const p = players[current];
    if (byField[p?.pos] && !custom63[p.pos] && phase === "event") return showArrival();
    return oldRoll();
  };
  $("event").onclick = () => eventRoll();
  const oldFight = fightResolved;
  fightResolved = async function (action, w) {
    const p = players[current],
      z = zombies[combat];
    const result = await oldFight(action, w);
    if (p?.after949?.length && z && z.hp === 0 && p.hp > 0 && p.inf < 100) {
      for (const i of p.after949) log(give949(p, i));
      delete p.after949;
      delete p.afterZombie949;
      persist();
    } else if (p?.after949 && phase !== "fight") {
      delete p.after949;
      delete p.afterZombie949;
      persist();
    }
    return result;
  };

  const side951 = Catalog.read("decisions.side951");
  function journal951() {
    const entries = Object.entries(campaign.side949 || {});
    const p = players[current];
    let actions = [];
    let text = entries.length
      ? "Deine freiwilligen Nebenhandlungen:\n\n"
      : "Noch keine Nebenhandlung entdeckt.";
    for (const [id, s] of entries) {
      const c = side951[id];
      if (!c) continue;
      if (!nodeById[c.target]) {
        const candidates = nodes.filter((n) => !buildings[n.id] && !byField[n.id] && n.id !== 0);
        c.target = candidates[(Number(id) * 7) % candidates.length].id;
      }
      text +=
        s.name +
        " · " +
        (s.finished
          ? s.finished
          : round < s.due
            ? "Hinweis wird ausgewertet"
            : c.msg + " Ziel: Feld " + fmt(c.target)) +
        "\n\n";
      if (!s.finished && round >= s.due) {
        actions.push([
          "Ziel " + fmt(c.target) + " · " + s.name,
          () => {
            if (p.pos === c.target && ["roll", "done"].includes(phase)) openSide951(id);
            else
              sceneCard(s.name, c.msg + "\nGehe zu Feld " + fmt(c.target) + ".", "event", [
                ["Zurück", journal951],
              ]);
          },
        ]);
      }
    }
    actions.push(["Schließen", () => {}]);
    sceneCard("Nebenhandlungen", text, "event", actions);
  }
  function openSide951(id) {
    const c = side951[id],
      s = campaign.side949[id],
      p = players[current];
    if (String(id) === "8" && !p.inv.includes("Abschiedsbrief")) {
      sceneCard("Ein letztes Versprechen", "Du benötigst den Abschiedsbrief im Inventar.", "event", [
        ["Zurück", journal951],
      ]);
      return;
    }
    if (
      !c ||
      !s ||
      s.finished ||
      round < s.due ||
      p.pos !== c.target ||
      !["roll", "done"].includes(phase)
    )
      return;
    sceneCard(s.name, c.scene, "event", [
      ...c.options.map((o) => [
        o[0],
        () => {
          const finish = (w) => {
            if (s.finished) return;
            const ok = w === null || probe49(p, o[1], w, o[2]);
            if (String(id) === "8") {
              if (!p.inv.includes("Abschiedsbrief")) return;
              if (!ok) {
                sceneCard(s.name, o[4] + " Du behältst den Brief.", "event", [
                  ["Weiter", () => render()],
                ]);
                return;
              }
              consume949(p, "Abschiedsbrief");
              campaign.letter994 = true;
            }
            s.finished = ok ? "Erfüllt" : "Beendet";
            let text = ok ? o[3] : o[4];
            if (ok && o[5]) text += "\n" + give949(p, o[5]);
            phase = "done";
            log(s.name + " · " + s.finished);
            render();
            persist();
            sceneCard(s.name, text, "event", [["Weiter", () => render()]]);
          };
          if (o[1] < 0) finish(null);
          else
            sceneCard(s.name, attrs[o[1]] + " + W20 · Ziel " + o[2], "event", [
              ["W20 werfen", () => animateDie(20, finish)],
              ["Zurück", () => openSide951(id)],
            ]);
        },
      ]),
      ["Später", () => {}],
    ]);
  }
  const oldPhone = showPhone;
  showPhone = function () {
    oldPhone();
    const q = $("phone");
    if (q.hidden) return;
    btn(q, "Neue Nebenhandlungen / SMS", () => {
      q.hidden = true;
      journal951();
    });
  };
})();
