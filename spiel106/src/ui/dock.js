(() => {
  const panel = document.getElementById("mobilePanel96"),
    sound = document.getElementById("audio947g"),
    voice = document.getElementById("voice947f");
  if (!panel || !sound || !voice) return;
  const audioDialog = document.getElementById("on947j")?.closest("dialog");
  if (audioDialog) audioDialog.id = "audioDialog947k";
  const d = document.createElement("dialog");
  d.id = "settings947kDialog";
  d.innerHTML =
    '<h3>Einstellungen · Audio</h3><button type="button" data-a="sound">Sound &amp; Lautstärke</button><button type="button" data-a="voice">Erzähler &amp; Stimme</button><button type="button" data-a="close">Schließen</button>';
  document.body.append(d);
  function open() {
    d.showModal();
  }
  const b = document.createElement("button");
  b.id = "settings947k";
  b.type = "button";
  b.textContent = "⚙ Audio";
  b.onclick = open;
  const close = document.getElementById("mobileClose96");
  if (close) close.after(b);
  else panel.prepend(b);
  const menu = document.getElementById("menu92");
  if (menu) {
    const m = document.createElement("button");
    m.type = "button";
    m.textContent = "⚙ Audio";
    m.onclick = open;
    menu.append(m);
  }
  d.addEventListener("click", (e) => {
    const action = e.target.dataset.a;
    if (!action) return;
    d.close();
    if (action === "sound") sound.click();
    if (action === "voice") voice.click();
  });
})();
