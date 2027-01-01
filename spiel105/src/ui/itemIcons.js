/* Paket 08 – original, compact tabletop symbols. Art only: no mutation of item data. */
(() => {
  "use strict";
  const art = Object.freeze({
    Küchenmesser:
      '<path d="M3 19.5 9.5 13l2.5 2.5L5.5 22a1.8 1.8 0 0 1-2.5-2.5Z"/><path d="M9.5 13 21 2.5c1.3 5.3-2.8 11.6-9 13M5.5 19l1-1"/>',
    Hammer:
      '<path d="m11 10 3 3-9 9-3-3z"/><path d="M10 10 6 6l4-4 3 3 4-1 5 5-4 4-3-3-2 2z"/><path d="m4.2 19.2 1.5-1.5"/>',
    Baseballschläger:
      '<path d="M4.2 18.5 15.8 3.8c1.6-2 4.1-2.2 5.4-.7s1.2 3.8-.9 5.5L6 20.1l.6 1.3-1.5 1.2-3.6-3.5 1.2-1.5z"/><path d="m6 16 2 2m.4-4.3 2 2"/>',
    Brecheisen:
      '<path d="M3 21 16.8 7.6c1.1-1.1 1.1-2.8 0-3.9s-2.7-1.2-3.7-.1l-1.5 1.5L9.2 2.8l1.5-1.5c2.4-2.4 6.1-2.4 8.5 0s2.4 6.1 0 8.5L5.5 23z" transform="translate(1 1) scale(.92)"/><path d="m13.3 5.7 2-1.7M4.4 19.2 6 21"/>',
    Axt: '<path d="m13.5 10 3.1 1.9L8 22l-3.1-1.9z"/><path d="m14 4 2-2 3 2.4-2.2 3.1 3.8 3.3c-3.3 2.8-8.5 1.4-13.6-2.5l4.8-6.2C12.2 3 13 3.6 14 4z"/><path d="m7.2 8.2 2.4-3.3"/>',
    Machete:
      '<path d="m2.8 20 6.2-6.2 2.5 2.5-6.2 6.2a1.8 1.8 0 0 1-2.5-2.5Z"/><path d="M9 13.8 18.6 2 22 5c.3 7-6.4 11.6-10.5 11.3Z"/><path d="m12 13 7.3-8"/>',
    Rohrzange:
      '<path d="m3 20 11-11 3 3L6 23z"/><path d="m14 9-4-4 2.5-2.5 3.8 3.8L20 2.6l2.3 2.3-3.8 3.8 1.6 1.6-3.1 3.1zM14 5.1l-1.8 1.8M17 8l-1.8 1.8"/><path d="m6 18 2 2m0-4 2 2"/>',
    Verband:
      '<g transform="rotate(-38 12 12)"><rect x="2.5" y="7.5" width="19" height="9" rx="3.1"/><rect x="8.5" y="7.5" width="7" height="9" rx=".8"/><path d="M5.5 10.5h.1m-.1 3h.1m13-3h.1m-.1 3h.1"/></g>',
    Verbandskasten:
      '<rect x="2.5" y="6.5" width="19" height="15" rx="2.3"/><path d="M8 6.5V3h8v3.5M10 10h4v3h3v4h-3v3h-4v-3H7v-4h3z"/>',
    Medikamente:
      '<rect x="6" y="2.5" width="12" height="4" rx="1"/><path d="M7.5 6.5v3L5.5 12v8q0 2 2 2h9q2 0 2-2v-8l-2-2.5v-3"/><rect x="7.5" y="12" width="9" height="7" rx=".6"/><path d="M10 15.5h4m-2-2v4"/>',
    "Energy-Drink":
      '<path d="M6.5 3.5h11l1 3v13l-1 2h-11l-1-2v-13zM7 6.5h10M7 19h10M10 3.5l3-1.5h2"/><path d="m13 8-4 6h3l-1 4 5-7h-3z"/>',
    Lebensmittel:
      '<path d="M4.5 4.5h15v3h-15zM4.5 16.5h15v3h-15zM5.5 7.5v9m13-9v9"/><rect x="8.5" y="9" width="7" height="6" rx="1"/><path d="m10.5 12 1.5-1.5 1.5 1.5-1.5 1.5z"/>',
    Schokolade:
      '<path d="M6.5 2.5h11v19h-11zM6.5 8.8h11m-11 6.4h11m-5.5-12.7v19"/><path d="M8.2 4.2h1.7m3.7 0h1.7M8.2 10.6h1.7m3.7 0h1.7M8.2 17h1.7m3.7 0h1.7"/>',
    Schmerztabletten:
      '<g transform="rotate(-38 12 12)"><rect x="3.5" y="7.5" width="17" height="9" rx="4.5"/><path d="M12 7.5v9M6.5 10.5h2"/></g>',
    Wasserflasche:
      '<path d="M9 2.5h6v4H9zM10 6.5v2l-3 3v8.5q0 2 2 2h6q2 0 2-2v-8.5l-3-3v-2M7 13h10M7 18h10"/><path d="M12 13.8c-1.6 1.8-2.2 2.5-1.2 3.2.7.6 1.7.6 2.4 0 1-.7.4-1.4-1.2-3.2Z" stroke-width="1.15"/>',
    Traubenzucker:
      '<path d="m4 10 7.5-4 7.5 4v7.5l-7.5 4-7.5-4zM4 10l7.5 4 7.5-4m-7.5 4v7.5M7.5 6.5l5.5-3 5.5 3"/><path d="M9 10.5l2.5-1.4 2.5 1.4"/>',
    Handy:
      '<rect x="6" y="2.2" width="12" height="19.6" rx="2.2"/><path d="M6 17.5h12M9.5 4.8h5"/><circle cx="12" cy="19.7" r=".65" fill="currentColor" stroke="none"/>',
    Taschenlampe:
      '<g transform="rotate(36 12 12)"><path d="M7.5 2.5h9v5l-2 3v10.5h-5V10.5l-2-3zM7.5 7.5h9M9.5 18h5"/><circle cx="12" cy="13" r="1"/></g><path d="M15.9 1.6l1-1M20 5l1.6-.4M20.2 1.5l1.8-1" stroke-width="1.35"/>',
    Rucksack:
      '<path d="M9 6V3.5h6V6M7 6h10q2.5 0 2.5 3v10q0 2-2 2h-11q-2 0-2-2V9q0-3 2.5-3zM4.5 10.5h15"/><rect x="8" y="13.5" width="8" height="4.5" rx="1"/><path d="M14 15.7v.1"/>',
    "Großer Rucksack":
      '<path d="M9 5V2.5h6V5M7 5h10q2 0 2 2.5V20q0 2-2 2H7q-2 0-2-2V7.5Q5 5 7 5zM5 10h14M5 12h-2v7h2m14-7h2v7h-2"/><rect x="7.5" y="13" width="9" height="6" rx="1"/><path d="M10 8v3m4-3v3M10 16h4"/>',
    Seil: '<ellipse cx="11" cy="12" rx="8" ry="9"/><ellipse cx="11" cy="12" rx="5.3" ry="6.5"/><ellipse cx="11" cy="12" rx="2.7" ry="3.8"/><path d="M14.4 20.1c4.8 3.6 7.2-1 5.3-4.3"/>',
    Bolzenschneider:
      '<path d="m8 10-5.5 11L5 22l6-10m5-2 5.5 11L19 22l-6-10M9 10l-3-4 3-3 3 4 3-4 3 3-3 4z"/><circle cx="12" cy="11" r="1.7"/><path d="m10 3 2 2 2-2"/>',
    Dietrich:
      '<path d="M4 21V8q0-3 3-3h5l2-2 1.7 1.7-3 3H8v13Z"/><path d="M15.5 21V10l4-4h2.5v3h-1.6l-2 2v10zM4 15h4m7.5 0h2.9"/>',
    Fernglas:
      '<path d="M3.3 9 5 3h4l1.7 6m2.6 0L15 3h4l1.7 6M10.7 10h2.6M11 14h2"/><circle cx="6.5" cy="15.5" r="5"/><circle cx="17.5" cy="15.5" r="5"/><circle cx="6.5" cy="15.5" r="2.2"/><circle cx="17.5" cy="15.5" r="2.2"/>',
    Autoschlüssel:
      '<path d="M13.5 3a5 5 0 0 1 4.2 7.8L11 17.5H8V21H4v-4l8-8A5 5 0 0 1 13.5 3z"/><circle cx="16" cy="5.8" r="1.2"/><path d="m11.8 13.9 1.8 1.8"/>',
    Werkzeugkasten:
      '<rect x="2.5" y="7" width="19" height="14" rx="2"/><path d="M9 7V3.5h6V7M2.5 12h19M7 10.5h3v3H7zM14 10.5h3v3h-3z"/><path d="M9 17h6"/>',
    Benzinkanister:
      '<path d="M5 5h5V2.5h7v3h2l2 3v13H3v-13zM10 5h7M3.5 9h17"/><path d="m8 12.5 4 3.5-4 3.5m8-7-4 3.5 4 3.5"/><path d="M5 5 3 3.5l2-1 3 2"/>',
    Abschiedsbrief:
      '<rect x="2.5" y="5" width="19" height="14" rx="1.6"/><path d="m3.5 6.5 8.5 7 8.5-7M3.3 17.5l6.3-6m11.1 6-6.3-6"/>',
    Wanderkarte:
      '<path d="m2.5 5.5 6-3 7 3 6-3v16l-6 3-7-3-6 3zM8.5 2.5v16m7-13v16"/><path d="m5 14 2-3 4 3 3-4 4 3" stroke-dasharray="1.1 2"/><path d="M17.5 8.2l2 2m0-2-2 2"/>',
    Signalrakete:
      '<g transform="rotate(34 12 12)"><path d="M9.5 7h5v12h-5zM9.5 7l2.5-4 2.5 4M9.5 11h5M9.5 19l-2.5 3h10l-2.5-3"/></g><path d="M17.5 3v-2m3 3 1.5-1.5M21 7h2M4 6l1 2.5L2 10" stroke-width="1.4"/>',
    Fäuste:
      '<path d="M5 11V8a2 2 0 0 1 4 0V6a2 2 0 0 1 4 0V5a2 2 0 0 1 4 0v3a2 2 0 0 1 4 0v7l-4 7H8l-5-7q-1-2 .2-3.5Z"/><path d="M9 8v5m4-7v7m4-5v5M6 11l4 4 4-1"/>',
  });
  const unknown =
    '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M10 5v5m4-5v5M10 15h4"/>';
  function graphic(item) {
    const shape = Object.hasOwn(art, item) ? art[item] : unknown;
    return (
      '<svg class="rtg-item-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' +
      shape +
      "</svg>"
    );
  }
  window.RTGItemArt = Object.freeze({ graphic, has: (item) => Object.hasOwn(art, item) });
})();
