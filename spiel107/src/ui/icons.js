(() => {
  const icons = {
    roll: '<rect x="3" y="3" width="18" height="18" rx="4"/><g fill="#f0d7a1" stroke="none"><circle cx="8" cy="7" r="1.5"/><circle cx="16" cy="7" r="1.5"/><circle cx="8" cy="12" r="1.5"/><circle cx="16" cy="12" r="1.5"/><circle cx="8" cy="17" r="1.5"/><circle cx="16" cy="17" r="1.5"/></g>',
    event: '<path d="M12 2 22 8v9l-10 5L2 17V8Z M12 2 6 16l16 1M2 8l16 8-6 6M22 8 6 16"/>',
    end: '<path d="M4 12h14m-6-6 6 6-6 6M21 4v16"/>',
    more: '<path d="M8 13V5a2 2 0 0 1 4 0v6-3a2 2 0 0 1 4 0v3a2 2 0 0 1 4 0v4a7 7 0 0 1-7 7h-1c-3 0-5-2-7-5l-2-3a2 2 0 0 1 3-2l2 2"/>',
  };
  const labels = {
    roll: "Bewegung würfeln (W6)",
    event: "Probe würfeln (W20)",
    end: "Zug beenden",
    more: "Aktionen öffnen",
  };
  const dock = document.getElementById("mobileButtons96");
  const more = [...dock.querySelectorAll("button")].find((b) => b.textContent === "Aktionen");
  if (more) more.id = "more";
  for (const [id, path] of Object.entries(icons)) {
    const b = document.getElementById(id);
    if (!b) continue;
    b.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="#f0d7a1" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      path +
      "</svg>";
    b.title = labels[id];
    b.setAttribute("aria-label", labels[id]);
    b.classList.add("icon914");
  }
})();
