function btn(parent, t, fn, disabled = false) {
  let b = document.createElement("button");
  b.textContent = t;
  b.onclick = () => {
    if (!busy) fn();
  };
  b.disabled = disabled;
  parent.append(b);
}
