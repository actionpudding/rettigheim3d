(() => {
  const hint = document.createElement("div");
  hint.id = "moveHint948a";
  hint.hidden = true;
  map.append(hint);
  const old = render;
  render = function () {
    old();
    const active = document.body.classList.contains("moving927");
    hint.hidden = !active;
    hint.textContent = remaining + " Schritte übrig · Grünes Zielfeld antippen";
  };
})();
