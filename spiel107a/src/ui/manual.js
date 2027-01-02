(() => {
  const dock = $("mobileButtons96"),
    mission = $("mission937");
  if (!dock || !mission) return;
  const button = document.createElement("button");
  button.id = "guide1011";
  button.type = "button";
  button.title = "Spielanleitung";
  button.setAttribute("aria-label", "Spielanleitung");
  button.innerHTML =
    '<svg width="27" height="27" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M12 5C8 2 4 3 2 4v15c4-2 7-1 10 1 3-2 6-3 10-1V4c-2-1-6-2-10 1v15M5 8l4 1M5 12l4 1M15 9l4-1M15 13l4-1"/></svg>';
  mission.after(button);
  const d = document.createElement("dialog");
  d.id = "guideDialog1011";
  d.setAttribute("aria-labelledby", "guideTitle1011");
  d.innerHTML =
    '<header><h2 id="guideTitle1011">Spielanleitung</h2><button type="button" aria-label="Anleitung schließen">✕</button></header><nav role="tablist" aria-label="Anleitungsregister"></nav><section id="guideContent1011" role="tabpanel" tabindex="0"></section><footer><button type="button" data-prev>‹ Zurück</button><span></span><button type="button" data-next>Weiter ›</button></footer>';
  document.body.append(d);
  const content = d.querySelector("section"),
    nav = d.querySelector("nav");
  let active = 0;
  const fields = [
    ["#eee0bd", "·", "Lauffeld", "Normale Straße; Bewegung kostet einen Schritt."],
    [
      "#e9ac48",
      "!",
      "Ereignis",
      "Beim Landen kann eine Geschichte mit Entscheidungen und W20-Proben starten.",
    ],
    ["#65b6ad", "⌂", "Gebäude", "Betreten, durchsuchen, ausruhen oder barrikadieren."],
    ["#9bc85d", "▣", "Vorräte", "Ein Versteck oder Fundort; die Ereigniskarte erklärt die Aktion."],
    ["#85b9e8", "♟", "Person", "Eine Begegnung; nicht automatisch ein bereits bekannter NPC."],
    [
      "#bd9ae5",
      "⚑",
      "Fluchtpunkt",
      "Auto, Wald oder Hubschrauber; Voraussetzungen müssen erfüllt sein.",
    ],
    ["#f4d45c", "✚", "Kirche", "Startpunkt und Rückkehrort nach Bewusstlosigkeit."],
  ];
  const itemGroups = Catalog.read("manual.itemGroups");
  const uses = Catalog.read("manual.uses");
  window.itemDescription1060 = (i) =>
    (weapons[i]
      ? weapons[i][0] + " Grundschaden · " + weapons[i][1] + " Energie pro Angriff"
      : itemInfo994(i)) +
    ". " +
    uses[i];
  const tabs = [
    [
      "Grundlagen",
      () =>
        `<h3>Überlebe bis zur Flucht</h3><p>1–5 Spieler erkunden Rettigheim abwechselnd. Entkommt vor Mitternacht. Der Tag beginnt um 06:00; je nach Spielerzahl: 1 Spieler 72 Runden à 15 Minuten, 2 Spieler 54 à 20, 3 Spieler 36 à 30, 4 Spieler 27 à 40, 5 Spieler 24 à 45. Um Mitternacht endet die Partie. Zombieaktivität: ab 12 Uhr 125 %, ab 18 Uhr 150 %, ab 22 Uhr 175 %, ab 23 Uhr 200 %.</p><h4>Dein Zug</h4><p>Würfle mit dem W6 und wähle erreichbare Felder. Ein Schritt entspricht einer Straßenverbindung. Feste Ereignisse werden nur am gewählten Zielfeld ausgelöst. Kämpfe und NPC-Begegnungen können die Bewegung unterbrechen. Der Würfelbutton wird zum Pfeil für das Zugende. Alternativ kannst du zu Zugbeginn ausruhen (20 + 4 × Ausdauer Energie, ganzer Zug).</p><h4>W20-Proben</h4><p>Bei einer Probe zählt der W20 plus einmal das angezeigte Attribut (solo zusätzlich +2; körperliche Proben bei wenig Energie −2 bzw. −4). Erreicht die Summe den Zielwert, gelingt die Aktion. Natürliche 1 scheitert, natürliche 20 gelingt immer. Lies die Folgen auf der Ereigniskarte.</p>`,
    ],
    [
      "Spielfelder",
      () =>
        `<h3>Kartenlegende</h3>${fields.map(([c, i, n, t]) => `<div class="guideItem"><span class="guideField" style="background:${c}">${i}</span><div><b>${n}</b><br>${t}</div></div>`).join("")}<p>Farbige Spielfiguren zeigen Spieler; rote Zombiezeichen zeigen sichtbare Gegner. Bekannte NPCs werden mit Namen markiert. Nach dem Würfeln sind nicht erreichbare Felder abgeblendet. Die Feldnummer dient der Orientierung.</p>`,
    ],
    [
      "Charakter",
      () =>
        `<h3>Attribute und Zustand</h3><p><b>STR</b> Stärke: Nahkampf und Kraftaufgaben.<br><b>GES</b> Geschicklichkeit: präzise Aktionen, Treffer und Ausweichen.<br><b>INT</b> Intelligenz: technische Aufgaben und Rätsel.<br><b>AUS</b> Ausdauer: Energieverbrauch, Erholung und Flucht.<br><b>CHA</b> Charisma: soziale Entscheidungen.</p><p>Gesundheit, Infektion und Energie reichen von 0 bis 100. Schaden senkt Gesundheit; Bisse erhöhen Infektion. Pro 30 Spielminuten sinkt Infektion um 2 Punkte, beim Ausruhen um 5; anteilig je nach Rundendauer. Ab 50 Infektion droht Energieverlust, ab 75 zusätzlich Gesundheitsschaden. Energie wird bei Aktionen verbraucht; Ausruhen gibt 20 + 4 × Ausdauer zurück. Verteile bei der Charakterwahl 10 Punkte, maximal 5 je Attribut.</p><p>Bei 0 Gesundheit oder 100 Infektion wirst du bewusstlos, setzt zwei Runden aus und kehrst zur Kirche zurück. Normale Gegenstände gehen verloren; noch benötigte Missionsgegenstände werden zur Kirche gebracht. Ausdrücklich gefährliche Ereignisse können dauerhaften Tod verursachen.</p>`,
    ],
    [
      "Gegenstände",
      () =>
        `<h3>Inventar und Verwendung</h3><p>Tippe auf ein Inventarbild, um die Gegenstandskarte zu öffnen. Wähle Ausrüsten, Benutzen oder eine verfügbare Übergabe. Nur ein Gegenstand ist aktiv in der Hand. Verbrauchsgegenstände verschwinden nach Benutzung. Werkzeuge für Ereignisse müssen nur im Inventar liegen; sie bleiben erhalten. Fehlende Werkzeuge sperren die entsprechende Wahl. Standard: 8 Plätze, Rucksack: 12, großer Rucksack: 16.</p>${itemGroups
          .map(
            ([g, items]) =>
              `<h4>${g}</h4>${items
                .split("|")
                .map(
                  (i) =>
                    `<div class="guideItem"><span class="guideArt">${itemGraphic917(i)}</span><div><b>${i}</b><br><small>${window.itemDescription1060(i)}</small></div></div>`,
                )
                .join("")}`,
          )
          .join("")}`,
    ],
    [
      "Gebäude",
      () =>
        `<h3>Gebäude erkunden</h3><p>Auf einem Gebäudefeld zeigt die Aktionstaste ein Haus. Tippe darauf, um die Gebäudekarte zu öffnen. Betreten ist freiwillig. Zu Beginn eines Zuges im Gebäude kannst du durchsuchen, barrikadieren oder ausruhen. Diese Aktionen beenden den Zug.</p><p>Durchsuchen: W20, normale Beute ab 5; verfügbare einzigartige Missionsfunde können garantiert sein. Ein bereits durchsuchtes Gebäude liefert keine neue normale Beute; Missionsfunde bleiben zugänglich. Missionsaktionen erscheinen zuerst im Gebäudemenü. Ereignisse bleiben beim Weitergehen offen. Ist dein Inventar voll, bleibt der Fund am Boden.</p><p>Barrikade: Hammer, Brecheisen oder Axt im Inventar und Stärke 3 nötig; Schutzwert 50 HP. Bau kostet 20 Energie (solo 15), Reparatur 10; ein Hammer spart 5 Energie, Ausdauer reduziert die Kosten zusätzlich. Reparatur stellt 25 HP wieder her. Maximal zwei eigene Barrikaden. Zombies können auch ein ungeschütztes Gebäude betreten; intakte Barrikaden blockieren sie. Ausruhen gibt 20 + 4 × Ausdauer Energie. Beim Verlassen entfällt der Schutz. Tauschen ist bei gemeinsamem Aufenthalt möglich.</p>`,
    ],
    [
      "Missionen",
      () =>
        `<h3>NPC-Aufgaben</h3><p>Du musst auf dem Feld eines NPCs landen. Lies die Vorstellung und wähle eine Gesprächsantwort. Bei Vertrauen erhältst du die Handynummer und die aktuelle Aufgabe erscheint im Missionsmenü. Neutral: erneut versuchen. Misstrauen: fünf vollständige Runden warten.</p><p>Das Missionsbuch zeigt die Voraussetzungen bekannter NPC-Missionen und markiert abgeschlossene Schritte. Alle Spieler teilen den Fortschritt. Nur der Spieler mit dem benötigten Gegenstand im eigenen Inventar kann die entsprechende Aktion auslösen. Benötigte Gegenstände können persönlich beim NPC übergeben werden; die Übergabe kostet keine Energie und keine Probe. Die Aufgabe bleibt freiwillig.</p><h4>Flucht</h4><p>Die drei Fluchtmöglichkeiten sind Auto, Waldweg und Hubschrauber. Hinweise erhältst du durch Gespräche, SMS und Ereignisse. Beim Auto müssen Werkzeug und Benzin übergeben werden; die Reparatur dauert zwei Runden. Weitere Aufgaben erscheinen erst, wenn sie aktiv sind.</p>`,
    ],
    [
      "Kämpfe",
      () =>
        `<h3>Einzelkampf</h3><p>Ein Zombie unterbricht die Bewegung. Trefferchance: 60 % + 5 Prozentpunkte je Geschicklichkeit, bei wenig Energie reduziert. Schaden: Waffengrundschaden + 3 × Stärke; natürliche 20 verdoppelt den Schaden. Ausdauer senkt körperliche Energiekosten um 5 % je Punkt. Bei Energiemangel wird auf Fäuste gewechselt. Reicht die Energie auch dafür nicht aus, kannst du verschnaufen oder einen Gegenstand benutzen.</p><p>Zombiearten normal/schnell/stark: 50/35/100 LP, Schaden 15/10/25, Infektion 10/15/20. Zombie-W20 1–5 verfehlt, 20 kritisch. Solo 20 % weniger Schaden. Geschicklichkeit gibt 2 Prozentpunkte Ausweichchance je Punkt.</p><p>Flucht: Grundchance 35/10/50 %, plus 3 Prozentpunkte je Ausdauer und solo +5, auf 5er-Schritte abgerundet. Mindestens 5 Energie nötig. Erfolg kostet 5 Energie, führt automatisch bis zu zwei Felder auf einem sicheren Weg weg vom Gegner und verbraucht entsprechende Restschritte; verbleibende Schritte kannst du neu wählen. Misserfolg kostet bis zu 10 Energie und ermöglicht einen Gegenangriff. Bei Energiemangel kannst du verschnaufen (+8 + Ausdauer); der Zombie greift dann an.</p><p>Die Zombiebewegung hängt von der Spielzeit ab. Ab 13 Uhr nimmt die Anzahl deutlich zu, ab 14 Uhr gilt der doppelte Zielwert, ab 16 Uhr wieder der normale Verlauf. Die Zielanzahl berücksichtigt verbliebene Spieler. Entfernte überzählige Gegner verschwinden nach und nach, sichtbare Gegner bleiben. Erkennungsradius der Zombies normal/schnell/stark: 1/2/1, nachts 2/3/2 Felder. Deine Sichtweite beträgt tagsüber 5, nachts 3 Felder; die ausgerüstete Taschenlampe erhöht sie um 2.</p>`,
    ],
    [
      "Doppelkämpfe",
      () =>
        `<h3>Gemeinsam gegen einen Zombie</h3><p>Ein aktiver Mitspieler außerhalb eines Gebäudes kann aus höchstens drei Straßenfeldern Entfernung unterstützen. Der aktive Spieler greift zuerst an; der Helfer greift danach an oder setzt aus. Jeder nutzt seine eigenen Attribute und Energie. Überlebt der Zombie, folgt ein Gegenangriff gegen den aktiven Spieler.</p>`,
    ],
    [
      "Ereignisse",
      () =>
        `<h3>Erneute Versuche</h3><p>Wiederholbare Aufgaben bleiben nach einer gescheiterten Probe oder einem Abbruch für andere Spieler offen. Jeder Spieler hat höchstens einen Versuch pro Feld. Erfolg, Fund, ausgelöste Falle oder einmaliges Ereignis schließen das Feld ab. Gefährliche Sonderereignisse behalten ihre besonderen Folgen. Sind alle Spieler an der Reihe gewesen, ist das Feld erledigt.</p>`,
    ],
    [
      "Optionen",
      () =>
        `<h3>Bedienung und Atmosphäre</h3><p>! öffnet verfügbare Aktionen; das Haus öffnet Gebäude. Das Missionsbuch zeigt Aufgaben, i öffnet diese Anleitung. Das Zahnrad öffnet Sound, Stimme, Schriftgröße, Kamera, Atmosphäre und Neustart. Grafikstufen Sparsam, Standard und Ultra verändern nur die Darstellung. Wetter und Beleuchtung ändern keine Spielregeln. Neustart erfordert eine Bestätigung.</p>`,
    ],
    [
      "Kommunikation",
      () =>
        `<h3>Nur in unmittelbarer Nähe sprechen</h3><p><b>Spielregel:</b> Spieler dürfen nur miteinander reden, beraten oder Informationen austauschen, wenn ihre Figuren auf demselben Feld oder auf direkt miteinander verbundenen Nachbarfeldern stehen.</p><p>Die Entfernung zählt entlang der Straßenverbindungen, nicht nach Luftlinie. Zwei oder mehr Schritte Abstand bedeuten: keine Gespräche, keine Tipps und keine gemeinsame Planung. Jeder entscheidet selbst. NPC-SMS und der gemeinsame Missionsfortschritt bleiben verfügbar.</p><p>Diese Regel gilt für die Personen am Tisch und muss von euch eingehalten werden. Das Spiel kann gesprochene Gespräche nicht kontrollieren. Gegenstandsübergaben zwischen Spielern folgen weiterhin den im Inventar angebotenen Möglichkeiten.</p>`,
    ],
  ];
  tabs.push([
    "Attribute & W20",
    () =>
      `<h3>Attribute und Würfelproben</h3><p>10 Punkte auf fünf Attribute, höchstens 5 pro Attribut. W20 + Attribut (+2 solo; körperlich bei 1–24 Energie −2, bei 0 Energie −4) muss den Zielwert erreichen. Natürliche 1 scheitert, natürliche 20 gelingt. Kämpfe haben eigene Regeln.</p><p>Beispiel: 11 + Stärke 3 = 14, Ziel 13: Erfolg. Hohes Risiko: zwei W20, der niedrigere zählt. 17 und 8 → 8 + 3 = 11, Ziel 13: Misserfolg. Bei markierter Lebensgefahr kann ein gewerteter Wurf 1–3 bei Misserfolg zum permanenten Tod führen.</p><div id="practice1059"><label>Würfel <select id="practiceMode1059"><option value="1">1 × W20</option><option value="2">2 × W20</option></select></label><label>Attribut <input id="practiceAttr1059" type="number" min="0" max="5" value="3"></label><label>Ziel <input id="practiceTarget1059" type="number" min="5" max="20" value="13"></label><p id="practiceChance1059"></p><button id="practiceRoll1059">Übungswurf</button><p id="practiceResult1059" aria-live="polite"></p></div>`,
  ]);
  tabs.push(["Ego", () =>
    `<h3>Unterwegs auf Augenhöhe</h3>
    <p>Du spielst aus der Ego-Perspektive. Wische mit einem Finger, um dich umzusehen. Deine Blickrichtung bleibt beim Gehen erhalten.</p>
    <p>Würfle und tippe auf ein grünes Feld oder einen Richtungspfeil. Die Pfeile unten zeigen die Nachbarfelder relativ zu deinem Blick, auch hinter dir. Ein Straßenabschnitt kostet einen Bewegungspunkt (BP).</p>
    <p>Bei Kreuzungen, Gebäuden und Funden kannst du neu wählen. <b>Anhalten</b> beendet die Bewegung und gibt verbleibende Punkte auf. Mit der Aktionstaste kannst du dann z. B. das Gebäude öffnen. Kämpfe und Ereignisse unterbrechen die Route.</p>
    <p>Bei Nacht beleuchtet eine ausgerüstete Taschenlampe deine Blickrichtung. Das Kartensymbol zeigt deine persönliche Erkundungskarte. Wische zum Verschieben und ziehe zwei Finger auseinander zum Vergrößern. Nur besuchte Felder bleiben sichtbar. Die Karte kostet keine Punkte. Eine unterbrochene Fahrt zählt erst bei Ankunft. ISO und Draufsicht gibt es im Testlabor.</p>`
  ]);
  function show(i) {
    active = Math.max(0, Math.min(tabs.length - 1, i));
    content.innerHTML = tabs[active][1]();
    if ($("practice1059")) practice1059();
    content.scrollTop = 0;
    [...nav.children].forEach((b, j) => b.setAttribute("aria-selected", String(j === active)));
    nav.children[active].scrollIntoView({ block: "nearest", inline: "nearest" });
    d.querySelector("footer span").textContent = active + 1 + " / " + tabs.length;
    d.querySelector("[data-prev]").disabled = active === 0;
    d.querySelector("[data-next]").disabled = active === tabs.length - 1;
  }
  tabs.forEach(([name], i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = name;
    b.setAttribute("role", "tab");
    b.onclick = () => show(i);
    nav.append(b);
  });
  d.querySelector("header button").onclick = () => d.close();
  d.querySelector("[data-prev]").onclick = () => show(active - 1);
  d.querySelector("[data-next]").onclick = () => show(active + 1);
  button.onclick = () => {
    if (busy || d.open) return;
    d.showModal();
    show(active);
  };
  d.addEventListener("close", () => button.focus());
})();
