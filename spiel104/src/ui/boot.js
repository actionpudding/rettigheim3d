/* Installed in the head: only reveal the finished game interface. */
(() => {
  "use strict";
  let ready = false;
  const get = () => document.getElementById("rtgBoot");
  const status = (text) => {
    const el = get()?.querySelector("[role=status]");
    if (el) el.textContent = text;
  };
  const slow = setTimeout(() => {
    if (!ready) status("Spiel wird noch vorbereitet …");
  }, 12000);
  document.addEventListener("DOMContentLoaded", () => {
    if (!ready) {
      status("Spiel konnte nicht vollständig geladen werden.");
      const btn = get()?.querySelector("button");
      if (btn) btn.hidden = false;
    }
  });
  window.rtgBootFinish = () => {
    if (ready) return;
    ready = true;
    clearTimeout(slow);
    const reveal = () => {
      requestAnimationFrame(() => {
        document.documentElement.classList.remove("rtg-booting");
        document.documentElement.dataset.rtgBootReady = "1";
        const loading = get();
        if (loading) loading.remove();
      });
    };
    // The title image is part of the current menu; don't flash a partially built menu.
    const cover = document.querySelector("#menu92 .cover947");
    if (cover && !cover.complete && typeof cover.decode === "function") {
      Promise.race([
        cover.decode().catch(() => {}),
        new Promise((resolve) => setTimeout(resolve, 750)),
      ]).then(reveal);
    } else reveal();
  };
})();
