function menu92() {
  $("setup").hidden = true;
  $("prologue92").hidden = true;
  $("menu92").hidden = false;
}
function new92() {
  if (saved92 && !confirm("Vorhandenen Spielstand beim Spielbeginn ersetzen?")) return;
  $("menu92").hidden = true;
  $("setup").hidden = false;
}
function back92() {
  $("prologue92").hidden = true;
  $("setup").hidden = false;
}
function setup() {
  const previous = Array.from($("forms").querySelectorAll(".char92")).map((_, i) => ({
    name: $("name" + i).value,
    sex: $("sex" + i).value,
    a: attrs.map((_, j) => $("a" + i + "_" + j).value),
  }));
  $("forms").innerHTML = Array.from(
    { length: +$("count").value },
    (_, i) =>
      `<section class="char92"><h3>Spieler ${i + 1}</h3><label>Name <input id="name${i}" value="Spieler ${i + 1}"></label><label>Figur <select id="sex${i}"><option>Männlich</option><option>Weiblich</option></select></label><p id="budget${i}" aria-live="polite"></p>${attrs.map((a, j) => `<label class="range92">${a}<input type="range" min="0" max="${Balance.maxAttribute}" step="1" value="2" id="a${i}_${j}" oninput="budget92(${i},${j})"><output id="out${i}_${j}">2</output></label>`).join("")}</section>`,
  ).join("");
  for (let i = 0; i < +$("count").value; i++) {
    if (previous[i]) {
      $("name" + i).value = previous[i].name;
      $("sex" + i).value = previous[i].sex;
      previous[i].a.forEach((v, j) => ($("a" + i + "_" + j).value = v));
    }
    budget92(i, 0);
  }
}
function budget92(i, j) {
  let inputs = attrs.map((_, k) => $("a" + i + "_" + k));
  let other = inputs.reduce((n, e, k) => n + (k === j ? 0 : +e.value), 0);
  inputs[j].value = Math.min(+inputs[j].value, Balance.budget - other);
  let sum = inputs.reduce((n, e) => n + +e.value, 0);
  inputs.forEach((e, k) => {
    $("out" + i + "_" + k).textContent = e.value;
  });
  $("budget" + i).textContent =
    "Verbleibende Punkte: " + (Balance.budget - sum) + " / " + Balance.budget;
  $("error").textContent = "";
}
const portraits918 = Catalog.read("main.portraits918");
let picks918 = [];
function pool918(i) {
  let female = $("sex" + i).value === "Weiblich";
  return Array.from({ length: female ? 20 : 24 }, (_, j) => j + (female ? 24 : 0));
}
function pick918(i, delta = 0) {
  let pool = pool918(i).filter(
    (x) => !picks918.some((v, j) => j !== i && j < +$("count").value && v === x),
  );
  let k = pool.indexOf(picks918[i]);
  picks918[i] = pool[k < 0 ? 0 : (k + delta + pool.length) % pool.length];
  $("pic918_" + i).src = portraits918[picks918[i]];
  $("num918_" + i).textContent =
    picks918[i] -
    (picks918[i] >= 24 ? 24 : 0) +
    1 +
    " / " +
    ($("sex" + i).value === "Weiblich" ? 20 : 24);
}
const oldSetup918 = setup;
setup = function () {
  oldSetup918();
  picks918.length = +$("count").value;
  for (let i = 0; i < +$("count").value; i++) {
    let sel = $("sex" + i),
      wrap = document.createElement("div");
    wrap.className = "picker918";
    wrap.innerHTML = `<button type="button" aria-label="Vorheriges Porträt">❮</button><div><img id="pic918_${i}" alt="Charakterporträt"><small id="num918_${i}"></small></div><button type="button" aria-label="Nächstes Porträt">❯</button>`;
    sel.closest("label").after(wrap);
    let buttons = wrap.querySelectorAll("button");
    buttons[0].onclick = () => pick918(i, -1);
    buttons[1].onclick = () => pick918(i, 1);
    sel.addEventListener("change", () => pick918(i));
    let x = 0;
    wrap.addEventListener("touchstart", (e) => (x = e.changedTouches[0].clientX), { passive: true });
    wrap.addEventListener(
      "touchend",
      (e) => {
        let dx = e.changedTouches[0].clientX - x;
        if (Math.abs(dx) > 35) pick918(i, dx < 0 ? 1 : -1);
      },
      { passive: true },
    );
    pick918(i);
  }
};
setup();
