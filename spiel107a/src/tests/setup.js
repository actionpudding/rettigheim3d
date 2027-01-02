function openTest1016() {
  let d = $("testConfig1016");
  if (!d) {
    d = document.createElement("dialog");
    d.id = "testConfig1016";
    d.innerHTML = `<h2>Testumgebung</h2><div class="testgrid"><label><input id="titems" type="checkbox" checked>Alle 30 Gegenstände</label><label><input id="tfree" type="checkbox" checked>Freie Bewegung</label><label>Gesundheit <input id="thp" type="number" min="1" max="100" value="100" style="width:65px"></label><label>Energie <input id="ten" type="number" min="0" max="100" value="100" style="width:65px"></label><label><input id="tgod" type="checkbox">Unverwundbar</label><label><input id="tauto" type="checkbox">W20-Proben automatisch erfolgreich</label><label>Startzeit <select id="tstart"><option value="0">06:00</option><option value="12">12:00</option><option value="24">18:00</option><option value="32">22:00</option><option value="34">23:00</option></select></label><label>Kampftest <select id="tfight"><option value="none">Keiner</option><option value="single">Einzelkampf</option><option value="double">Doppelkampf (2 Spieler)</option></select></label><label>Zombies <select id="tz"><option value="normal">Normal</option><option value="weniger">Weniger</option><option value="aus">Keine</option></select></label><label><input id="tnpc" type="checkbox">Alle NPC-Positionen sichtbar</label><label><input id="tskip" type="checkbox" checked>Prolog überspringen</label><label><input id="tfreeze" type="checkbox">Zeit anhalten</label></div><button id="tback">Zurück</button> <button id="tgo">Weiter zur Charakterauswahl</button>`;
    document.body.append(d);
    $("tback").onclick = () => d.close();
    $("tgo").onclick = () => {
      testConfig1016 = {
        fight: $("tfight").value,
        items: $("titems").checked,
        free: $("tfree").checked,
        hp: Math.max(1, cap(Number($("thp").value) || 100)),
        en: cap(Number($("ten").value) || 0),
        god: $("tgod").checked,
        auto: $("tauto").checked,
        start: +$("tstart").value,
        z: $("tz").value,
        npc: $("tnpc").checked,
        skip: $("tskip").checked,
        freeze: $("tfreeze").checked,
      };
      testMode1015 = true;
      d.close();
      new92();
      if (!$("setup").hidden && testConfig1016.fight !== "none") {
        if (+$("count").value < 2) {
          $("count").value = "2";
          $("count").dispatchEvent(new Event("change"));
        }
      }
    };
  }
  d.showModal();
}
window.placeNPC1016();
(() => {
  const old = move;
  move = function (id) {
    if (!rtgTesting || !tc1016()?.free) return old(id);
    const p = players[current];
    if (
      !p ||
      busy ||
      p.down ||
      p.escaped ||
      !["roll", "done", "move"].includes(phase) ||
      !nodeById[id] ||
      id === p.pos ||
      !$("scenePopup").hidden ||
      document.querySelector("dialog[open]")
    )
      return;
    p.inside = false;
    p.pos = id;
    Exploration.visit(p,id);
    remaining = 0;
    window.resumeRoute934 = null;
    phase = "done";
    if (encounter()) {
      render();
      persist();
      return;
    }
    phase = events[id] && eventOpen1050e(p, id) ? "event" : "roll";
    render();
    if (phase === "event") showArrival();
    else if (window.npcAt933?.().length) showArrival();
    persist();
  };
  const oldRender = render;
  render = function () {
    if (tc1016()?.god)
      for (const p of players) {
        if (!p.dead949) {
          p.hp = Math.max(1, p.hp);
          p.inf = Math.min(99, p.inf);
        }
      }
    oldRender();
    const free = !!tc1016()?.free && ["roll", "done", "move"].includes(phase);
    document.body.classList.toggle("free1016", free);
    if (free && players.length) {
      $("status").textContent = "Test: Feld antippen";
      for (const n of nodes) $("f" + n.id)?.classList.remove("unreachable1001");
      if (phase === "roll") $("roll").disabled = true;
    }
  };
})();
