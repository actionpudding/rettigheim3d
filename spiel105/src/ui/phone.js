function showPhone() {
  let q = $("phone");
  q.hidden = !q.hidden;
  q.replaceChildren();
  let h = document.createElement("h3");
  h.textContent = "📱 Handy";
  q.append(h);
  let t = document.createElement("p");
  t.textContent = storyMessage922();
  q.append(t);
  let m = document.createElement("p");
  m.textContent = missionText();
  q.append(m);
  btn(q, "Schließen", () => (q.hidden = true));
}
