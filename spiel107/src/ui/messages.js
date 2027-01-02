(() => {
  const oldPhone = showPhone;
  const names = [
    "Alex",
    "Jana",
    "Adam",
    "Vanessa",
    "Krissi",
    "Jürgen",
    "Rettungsleitstelle",
    "Überlebende – Gruppe",
  ];
  let dialog = null;
  function elem(tag, text, cls) {
    const e = document.createElement(tag);
    if (text) e.textContent = text;
    if (cls) e.className = cls;
    return e;
  }
  function avatar(name) {
    const a = elem("span", null, "avatar"),
      im = window.smsPortrait1001?.(name);
    if (im) a.append(im);
    else a.textContent = name[0];
    return a;
  }
  function time(r) {
    return clockLabel1065a(r || 0);
  }
  function show(name) {
    const st = window.smsState1001();
    dialog.replaceChildren();
    const head = elem("header"),
      back = elem("button", name ? "‹ Chats" : "Schließen");
    back.onclick = () => (name ? show() : dialog.close());
    head.append(back);
    if (name) head.append(avatar(name));
    head.append(elem("strong", name || "Nachrichten"));
    if (name) head.append(elem("small", "SMS"));
    dialog.append(head);
    const body = elem("div", null, "chatbody");
    dialog.append(body);
    if (!name) {
      for (const n of names.filter((n) =>
        n === "Überlebende – Gruppe"
          ? campaign.notes1046?.sent || st.inbox.some((m) => m.name === n)
          : n === "Rettungsleitstelle"
            ? heli1013().medic
            : st.people[n]?.result === "Gut",
      )) {
        const ms = st.inbox.filter((m) => m.name === n),
          last = ms.at(-1),
          count = st.pending.filter((m) => m.name === n).length,
          b = elem("button", null, "contact"),
          label = elem("span");
        label.append(
          elem("strong", n),
          document.createElement("br"),
          elem("small", last ? last.msg.slice(0, 65) : "Noch keine Nachricht"),
        );
        b.append(
          avatar(n),
          label,
          elem("small", count ? String(count) + " neu" : last ? time(last.time) : ""),
        );
        b.onclick = () => show(n);
        body.append(b);
      }
      const more = elem("button", "Missionen / weitere Nachrichten");
      more.onclick = () => {
        dialog.close();
        $("phone").hidden = true;
        oldPhone();
      };
    } else {
      if (false) {
        body.append(elem("div", "16:00", "stamp"), elem("p", campaign.outgoing947f, "bubble outgoing"));
      }
      if (name === "Rettungsleitstelle" && !heli1013().called) {
        const call = elem("button", "Notruf senden");
        call.onclick = () => {
          heli1013().called = true;
          heliMessage1013(
            name,
            Catalog.read("sms.emergency"),
          );
          persist();
          show(name);
        };
        body.append(call);
      }
      for (const m of st.inbox.filter((m) => m.name === name)) {
        body.append(
          elem("div", m.stamp1058 || time(m.time), "stamp"),
          elem("p", m.msg, m.outgoing1046 ? "bubble outgoing" : "bubble"),
        );
      }
      st.pending = st.pending.filter((m) => m.name !== name);
      persist();
      body.scrollTop = body.scrollHeight;
    }
  }
  showPhone = function () {
    if (!players.length) return;
    if (dialog?.open) {
      dialog.close();
      return;
    }
    $("phone").hidden = true;
    if (!dialog) {
      dialog = elem("dialog");
      dialog.id = "phone1001";
      document.body.append(dialog);
    }
    show();
    dialog.showModal();
  };
})();
