(() => {
  let page = 0;
  const nav = document.createElement("div");
  nav.id = "nav928";
  $("forms").after(nav);
  function display() {
    let cards = [...$("forms").querySelectorAll(".char92")];
    page = Math.max(0, Math.min(page, cards.length - 1));
    cards.forEach((c, i) => (c.hidden = i !== page));
    nav.replaceChildren();
    let prev = document.createElement("button"),
      next = document.createElement("button"),
      label = document.createElement("span");
    prev.textContent = "❮";
    next.textContent = "❯";
    label.textContent = "Spieler " + (page + 1) + " / " + cards.length;
    prev.disabled = page === 0;
    next.disabled = page === cards.length - 1;
    prev.onclick = () => {
      page--;
      display();
    };
    next.onclick = () => {
      page++;
      display();
    };
    nav.append(prev, label, next);
  }
  const old = setup;
  setup = function () {
    old();
    display();
  };
  display();
  const phone = showPhone;
  showPhone = function () {
    phone();
    let q = $("phone");
    if (q.hidden) return;
    let ps = [...q.querySelectorAll("p")];
    if (ps.length <= 3) return;
    let i = 0;
    ps.forEach((p) => p.classList.add("smsPage928"));
    let n = document.createElement("div");
    let a = document.createElement("button"),
      b = document.createElement("button"),
      t = document.createElement("span");
    a.textContent = "❮";
    b.textContent = "❯";
    function show() {
      ps.forEach((p, j) => p.classList.toggle("current928", j === i));
      t.textContent = i + 1 + " / " + ps.length;
      a.disabled = i === 0;
      b.disabled = i === ps.length - 1;
    }
    a.onclick = () => {
      i--;
      show();
    };
    b.onclick = () => {
      i++;
      show();
    };
    n.append(a, t, b);
    q.insertBefore(n, q.lastChild);
    show();
  };
})();
