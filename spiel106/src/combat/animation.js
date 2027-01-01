function kind920(item) {
  return /messer/i.test(item)
    ? "cut"
    : /axt/i.test(item)
      ? "heavy"
      : /hammer|brechstange|schläger/i.test(item)
        ? "blunt"
        : "fist";
}
function gear920(item) {
  const g = document.createElement("div");
  g.className = "gear920";
  const icon = document.createElement("span");
  icon.innerHTML = itemGraphic917(item);
  const label = document.createElement("span");
  label.textContent = item;
  g.append(icon, label);
  return g;
}
function sound920(kind, hit) {
  window.fx1002?.(hit ? "hit" : "miss");
  if (!sound7) return;
  const f = { cut: 420, heavy: 95, blunt: 125, fist: 155, claw: 260 }[kind] || 150;
  tone7(hit ? f * 0.55 : f, hit ? 0.16 : 0.09);
  if (hit) setTimeout(() => tone7(f * 0.32, 0.12), 45);
}

async function fightResolved(action, w) {
  const p = players[current],
    z = zombies[combat];
  if (busy || !p || !z || z.hp <= 0) return;
  busy = true;
  try {
    if (action === "flee") {
      if (w >= 21 - fleeThreshold934(p) && finishFlight1066(p)) return;
      p.en = cap(p.en - 10);
      log("Flucht gescheitert.");
    }
    if (action === "recover") {
      const gain = 8 + attr49(p, 3);
      p.en = cap(p.en + gain);
      log(p.name + ": Verschnaufen · +" + gain + " Energie. Der Zombie greift an.");
    }
    await battleSequence1063b(p, z, async (step) => {
      if (action === "hit") await step(p, false, () => strike49(p, z, w), w === 20);
      if (z.hp > 0) {
        if (!window.helper1048b?.(p, z, action)) await step(p, true, () => attack1048(p, z));
      } else z.dead1048 = round;
    });
    if (z.hp === 0 || p.hp <= 0 || p.inf >= 100) {
      phase = "done";
      combat = null;
      if (p.down) {
        remaining = 0;
        window.resumeRoute934 = null;
      }
    }
    if (z.hp === 0 && p.hp > 0 && p.inf < 100 && remaining > 0 && action !== "flee") phase = "move";
  } finally {
    busy = false;
    render();
    persist();
    window.StreetWalk?.afterFight();
    if (phase === "move") window.resumeRoute934?.();
    else if (action === "flee" && phase === "event") showArrival();
  }
}
async function battleSequence1063b(p, z, run) {
  const overlay = document.createElement("dialog");
  overlay.id = "battle71";
  overlay.setAttribute("aria-label", "Kampfanimation");
  overlay.addEventListener("cancel", (e) => e.preventDefault());
  const arena = document.createElement("div");
  arena.className = "arena71";
  overlay.append(arena);
  function card(name, portrait, hp, max) {
    const c = document.createElement("div");
    c.className = "card71";
    const art = document.createElement("div");
    art.className = "art71";
    art.innerHTML = portrait;
    c.append(art);
    const title = document.createElement("b");
    title.textContent = name;
    c.append(title);
    const bar = document.createElement("progress");
    bar.max = max;
    bar.value = hp;
    c.append(bar);
    const label = document.createElement("small");
    label.textContent = hp + " / " + max + " LP";
    c.append(label);
    const damage = document.createElement("strong");
    damage.className = "damage71";
    c.append(damage);
    arena.append(c);
    return { c, art, title, bar, label, damage, max };
  }
  const a = card(p.name, playerPortrait919(p), p.hp, 100),
    b = card(
      ["Normaler Zombie", "Schneller Zombie", "Starker Zombie"][z.type],
      zombiePortrait919(z),
      z.hp,
      [50, 35, 100][z.type],
    );
  a.c.append(gear920(p.held || p.weapon || "Fäuste"));
  const menu = $("combatView")?.querySelector(".fighters");
  if (menu) {
    const r = menu.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) {
      arena.style.setProperty("--fight-width", r.width + "px");
      arena.style.setProperty("--fight-height", r.height + "px");
    }
  }
  document.body.append(overlay);
  overlay.showModal();
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const frame = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  const sound = (kind, hit) => {
    try {
      sound920(kind, hit);
    } catch (e) {
      console.warn(e);
    }
  };
  function hp(card, value) {
    card.bar.value = value;
    card.label.textContent = value + " / " + card.max + " LP";
    card.c.classList.toggle("dead71", value <= 0);
  }
  let shown = p;
  try {
    await frame();
    await run(async (actor, reverse, impact, critical = false) => {
      if (shown !== actor) {
        shown = actor;
        a.title.textContent = actor.name;
        a.art.innerHTML = playerPortrait919(actor);
        a.c.querySelector(".gear920")?.remove();
        a.c.append(gear920(actor.held || actor.weapon || "Fäuste"));
        hp(a, actor.hp);
        await frame();
      }
      const att = reverse ? b : a,
        def = reverse ? a : b,
        kind = reverse ? "claw" : kind920(actor.held || actor.weapon || "Fäuste");
      const before = reverse ? actor.hp : z.hp;
      def.damage.style.opacity = "0";
      att.c.style.transition = "none";
      att.c.style.transform = "none";
      await frame();
      sound(kind, false);
      att.c.style.transition = "transform 130ms ease-out";
      att.c.style.transform = "translateX(" + (reverse ? -32 : 32) + "px)";
      await wait(130);
      impact();
      const after = reverse ? actor.hp : z.hp,
        damage = Math.max(0, before - after);
      hp(def, after);
      def.damage.textContent = damage > 0 ? (critical ? "Kritisch! " : "") + "−" + damage : "Verfehlt";
      def.damage.style.opacity = "1";
      sound(kind, damage > 0);
      def.c.style.transition = "transform 140ms ease-out";
      def.c.style.transform =
        damage > 0 ? "translateX(" + (reverse ? -9 : 9) + "px)" : "translateY(-8px)";
      await wait(140);
      att.c.style.transform = "none";
      def.c.style.transition = "transform 130ms ease-out";
      def.c.style.transform = "none";
      await wait(130);
      def.damage.style.opacity = "0";
      await frame();
    });
  } finally {
    overlay.close();
    overlay.remove();
  }
}
