function toggleGM() {
  if (busy) return;
  $("gm").hidden = !$("gm").hidden;
  document.body.classList.toggle("editing63", !$("gm").hidden);
  if (!$("gm").hidden) {
    overview();
    loadEvent();
  } else if (players.length) autoCamera(true);
}
for (let n of nodes) {
  let o = document.createElement("option");
  o.value = n.id;
  o.textContent = fmt(n.id) + " · " + n.street;
  $("gmField").append(o);
}
attrs.forEach((a, i) => {
  let o = document.createElement("option");
  o.value = i;
  o.textContent = a;
  $("gmAttr").append(o);
});
