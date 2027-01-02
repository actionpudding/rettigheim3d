/* V0.107a — connect item previews to the single icon registry. */
(() => {
  "use strict";
  const { graphic, has } = window.RTGItemArt;
  const baseSceneImage = sceneImage;
  sceneImage = function (kind) {
    return has(kind) ? graphic(kind) : baseSceneImage.apply(this, arguments);
  };
  const baseScene = sceneCard;
  sceneCard = function (title, description, kind, actions) {
    const r = baseScene.apply(this, arguments);
    if (has(kind)) document.getElementById("sceneArt").innerHTML = graphic(kind);
    return r;
  };
})();

/* Paket 08: vollständiger Original-Regelkern V1.066, 3D-Ansicht als getrennte Darstellung. */
(() => {
  "use strict";
  const byId = (id) => document.getElementById(id);
  let frame = null,
    frameStarted = false,
    prevPhase = null,
    lastSnapshot = null;
  let drawerOpen = false;
  const drawer = byId("characterCard"),
    dock = byId("mobileButtons96");
  const toggle = document.createElement("button");
  toggle.id = "rtgCharToggle";
  toggle.type = "button";
  toggle.title = "Charakterkarte";
  toggle.setAttribute("aria-label", "Charakterkarte ein-/ausblenden");
  toggle.setAttribute("aria-controls", "characterCard");
  toggle.innerHTML =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="7" r="3.3"/><path d="M4.6 21v-2.6a7.4 7.4 0 0 1 14.8 0V21z"/></svg>';
  dock.insertBefore(toggle, byId("gear992"));
  const icon = (content) =>
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    content +
    "</svg>";
  byId("gear992").innerHTML = icon(
    '<path d="M10 3h4l.6 2.8 2 .9 2.4-1.6 2.8 2.8-1.6 2.4.9 2 2.9.6v4l-2.9.6-.9 2 1.6 2.4-2.8 2.8-2.4-1.6-2 .9-.6 2.8h-4l-.6-2.8-2-.9L5 24 2.2 21.2l1.6-2.4-.9-2L0 16v-4l2.9-.6.9-2-1.6-2.4L5 4.2l2.4 1.6 2-.9z" transform="translate(2 0) scale(.83)"/><circle cx="12" cy="12" r="3.3"/>',
  );

  function layoutDrawer() {
    const map = document.querySelector(".map");
    if (!map) return;
    const r = map.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const w = Math.min(320, Math.round(r.width * 0.4), Math.max(170, r.width - 300));
    for (const [k, v] of Object.entries({ x: r.left, y: r.top, h: r.height, w }))
      document.body.style.setProperty("--rtg-map-" + k, Math.round(v) + "px");
    frame?.contentWindow?.__rettigheim?.setInset(drawerOpen ? w + 8 : 0);
  }
  function setDrawer(open) {
    drawerOpen = open;
    document.body.classList.toggle("rtg-drawer-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    drawer.setAttribute("aria-hidden", String(!open));
    drawer.inert = !open;
    layoutDrawer();
  }
  toggle.onclick = () => setDrawer(!drawerOpen);
  setDrawer(false);
  window.addEventListener("resize", layoutDrawer);
  const sleepStatus = () => players[current]?.down;
  const npcPalette = {
    Alex: "#c8a06a",
    Jana: "#c99091",
    Adam: "#83b4a1",
    Vanessa: "#9faad0",
    Krissi: "#bca0ce",
    Jürgen: "#a9b67d",
  };
  const zombieIds = new WeakMap();
  let nextZombie = 0;
  if (!rtgTesting) toggleGM = () => {};
  function snapshot() {
    if (!players.length || !players[current]) return null;
    const p = players[current],
      test = tc1016(),
      valid = (v) => !v.z && !v.down && !v.escaped && !v.dead949;
    let sight = players.filter(valid).map((v) => ({ d: distances(v.pos), r: sightRange1066(v) })),
      a = [];
    players.forEach((v, i) => {
      if (valid(v))
        a.push({
          key: "p" + i,
          kind: "player",
          index: i,
          name: v.name,
          color: colors[i],
          pos: v.pos,
          hp: v.hp,
          sex: v.sex,
          flashlight: v.held === "Taschenlampe" && v.inv.includes("Taschenlampe"),
        });
    });
    zombies.forEach((z, i) => {
      if (z.hp > 0 && (test || sight.some((s) => s.d[z.pos] <= s.r)))
        a.push({
          key:
            "z" + (zombieIds.has(z) ? zombieIds.get(z) : (zombieIds.set(z, ++nextZombie), nextZombie)),
          kind: "zombie",
          index: i,
          name: ["Zombie", "Schneller Zombie", "Starker Zombie"][z.type] || "Zombie",
          pos: z.pos,
          hp: z.hp,
          type: z.type,
        });
    });
    // The original NPC rules decide visibility, position, trust and group membership.
    const targets = window.npcTargets937?.() || [],
      joined = (campaign.joined1012 || []).filter((n) => !npcDeparted1065a(n));
    for (const n of targets) {
      const companion = joined.includes(n.name);
      if (!companion && !n.met && !test?.npc) continue;
      const owner = valid(p) ? p : players.find(valid);
      const id = companion ? owner?.pos : n.pos;
      if (id == null || !nodeById[id]) continue;
      a.push({
        key: "n" + n.name,
        kind: "npc",
        index: npcNames1065a().indexOf(n.name),
        name: n.name,
        color: npcPalette[n.name] || "#e4bd7d",
        pos: id,
        companion,
        sex: ["Jana", "Vanessa", "Krissi"].includes(n.name) ? "Weiblich" : "Männlich",
        hp: 100,
      });
    }
    const fieldStates = {};
    for (const n of nodes) {
      const id = n.id,
        el = byId("f" + id);
      let type =
        id === 0
          ? "start"
          : buildings[id]
            ? "building"
            : events[id] && eventOpen1050e(p, id)
              ? "event"
              : "normal";
      if ([5, 106, 174].includes(id)) {
        if (escapeUsed1065(id)) type = "used";
        else if (el?.classList.contains("exit1056") || exitUnlocked1051(id)) type = "exit";
      }
      const resident = a.find((v) => v.kind === "npc" && !v.companion && v.pos === id);
      if (type !== "normal" || resident || ground[id]?.length)
        fieldStates[id] = {
          type,
          npc: resident?.name || "",
          name: buildings[id]?.name || "",
          ground: !!ground[id]?.length,
        };
    }
    for (const v of a) {
      const together = a.filter((w) => w.pos === v.pos && !w.companion);
      v.offset = v.companion ? 0 : together.indexOf(v) - (together.length - 1) / 2;
    }
    let ds = phase === "move" ? distances(p.pos) : null;
    let reach = ds ? nodes.filter((n) => n.id !== p.pos && ds[n.id] <= remaining).map((n) => n.id) : [];
    let mins = Math.min(1440, 360 + (test?.freeze ? Number(test.start) * 30 : elapsedMinutes1065a()));
    let walls = Object.entries(buildings)
      .map(([id, b]) => [+id, +b.wall || 0])
      .filter((v) => v[1] > 0);
    return {
      current,
      exits: [...nodeById[p.pos].adj],
      name: p.name,
      pos: p.pos,
      remaining,
      phase,
      round: round + 1,
      minutes: mins,
      test: !!test,
      free: !!test?.free && ["roll", "done", "move"].includes(phase),
      reachable: reach,
      actors: a,
      walls,
      fieldStates,
      companions: joined,
    };
  }
  function publish() {
    const s = snapshot();
    if (!s) return;
    lastSnapshot = s;
    try {
      frame?.contentWindow?.__rettigheim?.receiveState(s);
    } catch (e) {
      console.warn("3D-Synchronisierung", e);
    }
  }
  function labelMain() {
    const s = lastSnapshot || snapshot();
    if (!s) return;
    if (byId("turn"))
      byId("turn").textContent =
        s.name + " · Runde " + s.round + " · " + (s.minutes >= 1440 ? "00:00" : clockLabel1065a());
  }
  async function ensureFrame() {
    if (frameStarted) return;
    frameStarted = true;
    const map = document.querySelector(".map");
    if (!map) return;
    const load = document.createElement("div");
    load.id = "rtg3dLoading";
    load.innerHTML = "<b>RETTIGHEIM 3D</b><span>3D-Karte wird aufgebaut …</span>";
    map.append(load);
    frame = document.createElement("iframe");
    frame.id = "rtg3dFrame";
    frame.title = "Rettigheim 3D Spielbrett";
    frame.setAttribute("allow", "fullscreen");
    frame.addEventListener("load", publish);
    map.append(frame);
    frame.src = "world.html";
  }
  function blocked() {
    return (
      busy ||
      document.querySelector("dialog[open]") ||
      !byId("scenePopup").hidden ||
      !byId("lootPopup").hidden
    );
  }
  window.RTG3D = Object.freeze({
    testing:rtgTesting,
    snapshot,
    ready() {
      byId("rtg3dLoading")?.remove();
      layoutDrawer();
      publish();
      window.ViewChoice?.restore();
    },
    streetActive() {
      return !!frame?.contentWindow?.__rettigheim?.streetActive;
    },
    stopWalking() {
      if (!blocked()) StreetWalk.stop();
    },
    selectField(id) {
      if (rtgTesting && !byId("gm").hidden) {
        byId("gmField").value = id;
        loadEvent();
        return {};
      }
      if (!players.length || !nodeById[id]) return { message: "Unbekanntes Feld." };
      if (blocked()) return { message: "Bitte Aktion zuerst abschließen." };
      const p = players[current];
      if (StreetWalk.locked()) return {};
      if (sleepStatus()) return { message: "Dieser Spieler setzt aus." };
      if (id === p.pos && ["roll", "done", "event"].includes(phase)) {
        if (phase === "event") {
          showArrival();
          return {};
        }
        if (window.npcAt933?.().length && window.npcMeet933?.()) return {};
        if (buildings[id]) {
          buildingCard83();
          return {};
        }
        if (exitUnlocked1051(id)) {
          showArrival();
          return {};
        }
        const act = byId("more");
        if (act && !act.disabled) {
          act.click();
          return {};
        }
      }
      if (tc1016()?.free && ["roll", "done", "move"].includes(phase)) {
        move(id);
        return {};
      }
      if (phase === "move") {
        if (id === p.pos || distances(p.pos)[id] > remaining)
          return { message: "Dieses Feld ist mit dem Würfelwurf nicht erreichbar." };
        const view = frame?.contentWindow?.__rettigheim;
        if (view?.streetActive) StreetWalk.to(id,view);
        else if(rtgTesting)move(id);
        return {};
      }
      const state = lastSnapshot?.fieldStates?.[id];
      if (state?.npc)
        return {
          message:
            state.npc + " · Feld " + String(id).padStart(3, "0") + ". Laufe zum Feld, um zu sprechen.",
        };
      return {
        message:
          phase === "fight"
            ? "Kampf zuerst abschließen."
            : phase === "roll"
              ? "Würfle zuerst mit dem W6."
              : phase === "done"
                ? "Beende deinen Zug."
                : "Keine Bewegung möglich.",
      };
    },
  });
  const sourceRender = render;
  render = function (...args) {
    const result = sourceRender.apply(this, args);
    if (players.length && !byId("game").hidden) {
      if (
        prevPhase === "fight" &&
        ["roll", "done"].includes(phase) &&
        byId("scenePopup").hidden &&
        byId("lootPopup").hidden
      ) {
        const panel = byId("mobilePanel96");
        if (panel) panel.hidden = true;
      }
      window.FieldMap?.refresh();
      prevPhase = phase;
      window.MapOptions?.updateNames();
      ensureFrame();
      publish();
      labelMain();
      layoutDrawer();
      const header = drawer.querySelector("h2");
      if (header) {
        header.style.setProperty("background", "#27292b", "important");
        header.style.setProperty("color", "#f3e8d2", "important");
        header.style.setProperty("border-left", "4px solid " + colors[current], "important");
      }
    }
    return result;
  };
  document.title = "Rettigheim 3D – V0.107a";
  const menu = byId("menu92");
  if (menu) {
    const h = menu.querySelector("h2");
    if (h) h.textContent = "Rettigheim 3D · V0.107a";
  }
  for (const button of document.querySelectorAll("button"))
    if (/Spielleiter|Logiktests V1.066/.test(button.textContent)) {
      button.hidden = true;
      button.style.setProperty("display", "none", "important");
      button.dataset.rtg3dLegacy = "true";
    }
  // Suspend only the visual render loop when a full modal hides the map.
  let lastCovered = false;
  setInterval(() => {
    if (!frame) return;
    const covered =
      !!document.querySelector(
        "dialog[open], #scenePopup:not([hidden]), #lootPopup:not([hidden]), #diceOverlay:not([hidden]), #intro1005",
      ) ||
      phase === "fight" ||
      document.hidden;
    if (covered === lastCovered) return;
    const renderer = frame.contentWindow?.__rettigheim;
    if (renderer?.setCovered) {
      lastCovered = covered;
      renderer.setCovered(covered);
    }
  }, 200);
})();

if (window.RTG3D && typeof itemGraphic917 === "function") window.rtgBootFinish();
