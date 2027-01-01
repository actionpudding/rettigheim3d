(() => {
  const notes = Catalog.read("notes.notes");
  const msg = "Hier Leute, das sind die Standorte der Überlebenden. Machen wir uns auf die Suche!";
  function make(id) {
    const d = document.createElement("dialog");
    d.id = id;
    d.addEventListener("cancel", (e) => e.preventDefault());
    document.body.append(d);
    return d;
  }
  function el1046(tag, text, parent) {
    const e = document.createElement(tag);
    e.textContent = text;
    parent.append(e);
    return e;
  }
  function button(parent, text, fn) {
    const b = el1046("button", text, parent);
    b.onclick = fn;
    return b;
  }
  function close(d) {
    d.close();
    d.remove();
  }
  function group() {
    const state = campaign.notes1046,
      d = make("group1046");
    el1046("h2", "Überlebende – Gruppe", d);
    const m = el1046("div", "", d);
    m.className = "message1046";
    const status = el1046("div", "Nachricht wird getippt …", d);
    status.className = "status1046";
    const footer = el1046("footer", "", d);
    const next = button(footer, "Weiter", () => {
      close(d);
      render();
      persist();
    });
    next.disabled = true;
    d.showModal();
    let i = 0;
    const timer = setInterval(() => {
      m.textContent = msg.slice(0, ++i);
      if (i >= msg.length) {
        clearInterval(timer);
        if (!state.sent) {
          const st = window.smsState1001();
          st.inbox.push({ name: "Überlebende – Gruppe", msg, time: round, outgoing1046: true });
          state.sent = true;
          campaign.npcNew1006 = true;
          persist();
        }
        status.textContent = "Gesendet ✓";
        next.disabled = false;
      }
    }, 34);
  }
  window.openNotes1046 = function (first = false) {
    if (document.querySelector("#notes1046[open],#group1046[open]")) return;
    const d = make("notes1046");
    let i = 0;
    function draw() {
      d.replaceChildren();
      el1046("h2", first ? "Sechs Zettel gefunden" : "Fundzettel – Überlebende", d);
      const paper = el1046("div", notes[i][1], d);
      paper.className = "paper1046";
      el1046("div", "– " + notes[i][0], paper).className = "signature1046";
      const f = el1046("footer", "", d);
      const prev = button(f, "‹ Zurück", () => {
        i--;
        draw();
      });
      prev.disabled = i === 0;
      el1046("span", i + 1 + " / " + notes.length, f);
      button(f, i < notes.length - 1 ? "Weiter ›" : first ? "Bestätigen" : "Schließen", () => {
        if (i < notes.length - 1) {
          i++;
          draw();
          return;
        }
        close(d);
        if (first) {
          campaign.notes1046.found = true;
          persist();
          group();
        } else open937();
      });
      if (!first)
        button(d, "Zum Missionsbuch", () => {
          close(d);
          open937();
        });
    }
    draw();
    d.showModal();
  };
  // Wait for the real round transition, including asynchronous card flips, and never interrupt another dialog.
  setInterval(() => {
    if (
      !players.length ||
      $("game").hidden ||
      phase !== "roll" ||
      busy ||
      document.querySelector("dialog[open]") ||
      !$("scenePopup").hidden ||
      document.querySelector("#lootPopup:not([hidden])")
    )
      return;
    const st = (campaign.notes1046 ??= { start: 0, found: false, sent: false });
    if (round <= st.start) return;
    if (!st.found) window.openNotes1046(true);
    else if (!st.sent) group();
  }, 250);
})();
