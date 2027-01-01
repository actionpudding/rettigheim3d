Catalog.define("main.story922", () => [
  [
    "15:47",
    "Der Ausbruch",
    "Seit Stunden kommen beunruhigende Nachrichten. Straßen werden gesperrt. Sirenen ertönen. Von Alex, Jana, Adam, Vanessa, Krissi und Jürgen fehlt jede Spur. Niemand weiß, ob sie noch am Leben sind.",
    "event",
  ],
  [
    "15:53",
    "Die letzte Nachricht",
    "Kommt zur Kirche. 16 Uhr. Bringt mit, was ihr tragen könnt. Vertraut niemandem, der sich seltsam verhält.",
    "event",
  ],
  [
    "16:00",
    "St. Nikolaus",
    "Auf einer Kirchenbank entdeckt ihr einen handgeschriebenen Zettel mit den Telefonnummern von Alex, Jana, Adam, Vanessa, Krissi und Jürgen. Versucht, sie zu erreichen. Vielleicht können sie euch helfen. Findet einen Weg aus Rettigheim, bevor um sechs Uhr die Nacht endet.",
    "Kirche",
  ],
]);
Catalog.define("main.storyMissions922", () => [
  "Die Straßen sind nicht mehr sicher. Findet Schutz.",
  "Ein Dach allein reicht nicht. Sichert euren Zufluchtsort.",
  "Eine Nachricht erreicht euch. Vielleicht gibt es noch Hoffnung.",
  "Die Geräusche draußen werden lauter. Haltet bis 18 Uhr durch.",
  "Drei Wege führen hinaus. Entscheidet selbst, welchen ihr nehmt.",
]);
Catalog.define("main.endings", () => ({
  Auto: "Der Motor springt an. Die letzten Häuser verschwinden im Rückspiegel. Du hast Rettigheim verlassen.",
  Wald: "Zwischen den Bäumen wird es still. Hinter dir liegt Rettigheim. Du hast einen Weg hinaus gefunden.",
  Hubschrauber: "Rotoren durchbrechen die Stille. Die Dächer werden kleiner. Du bist entkommen.",
}));
Catalog.define("encounters.stories", () => [
  [
    "Hilferuf im Funknetz",
    "Eine fremde Stimme bittet um Hilfe. Im Hintergrund klirrt Glas.",
    [
      [
        "Antworten und nach dem Standort fragen",
        "Die Person verrät ein Vorratsversteck. Alle erhalten einen Verband.",
        0,
        0,
        "Verband",
      ],
      [
        "Laut nach Hilfe rufen",
        "Die Rufe locken Untote an. Alle verlieren 10 Energie.",
        0,
        -10,
        null,
        1,
      ],
      ["Kontakt abbrechen", "Ihr bleibt unentdeckt, verpasst aber die Vorräte.", 0, 0],
    ],
  ],
  [
    "Stromausfall",
    "Die Straßenbeleuchtung flackert. Ein beschädigter Verteilerkasten knistert.",
    [
      ["Abstand halten", "Ihr umgeht die Gefahr sicher.", 0, 0],
      [
        "Den beschädigten Kasten öffnen",
        "Ein Lichtbogen verletzt euch. Alle verlieren 15 Gesundheit.",
        -15,
        0,
      ],
      [
        "Nach Ersatzbeleuchtung suchen",
        "Die Suche kostet Kraft, liefert aber Taschenlampen.",
        0,
        -10,
        "Taschenlampe",
      ],
    ],
  ],
  [
    "Verlassene Vorräte",
    "Auf der Straße stehen Kisten. Eine davon ist mit einem Warnzeichen versehen.",
    [
      ["Nur unbeschädigte Kisten öffnen", "Ihr findet Energy-Drinks.", 0, 0, "Energy-Drink"],
      [
        "Alle Kisten hastig öffnen",
        "Zerbrochenes Glas verletzt euch. Alle verlieren 10 Gesundheit.",
        -10,
        0,
      ],
      ["Weitergehen", "Ihr spart Zeit und bleibt unverletzt.", 0, 0],
    ],
  ],
  [
    "Entfernte Explosion",
    "Ein Knall erschüttert den Ort. Rauch steigt über den Dächern auf.",
    [
      ["In Deckung bleiben", "Die Gefahr zieht vorüber. Alle gewinnen 10 Energie.", 0, 10],
      [
        "Zum Rauch laufen",
        "Trümmer verletzen euch. Alle verlieren 15 Gesundheit und 10 Energie.",
        -15,
        -10,
      ],
      ["Die Umgebung leise beobachten", "Ihr entdeckt eine sichere Route.", 0, 0],
    ],
  ],
  [
    "Unbekannte Nachricht",
    "Eine Nachricht verspricht Rettung, verlangt aber ein lautes Signal.",
    [
      ["Signal geben", "Es war eine Falle. Ein weiterer Zombie erscheint.", 0, -5, null, 1],
      [
        "Nach überprüfbaren Details fragen",
        "Die Nachricht erweist sich als Täuschung. Ihr bleibt sicher.",
        0,
        0,
      ],
      ["Nachricht ignorieren", "Ihr geht kein Risiko ein.", 0, 0],
    ],
  ],
  [
    "Eine Gruppe Fremder",
    "Fremde bieten einen Tausch an. Sie wirken erschöpft und nervös.",
    [
      ["Ruhig verhandeln", "Die Fremden teilen ihre Medikamente.", 0, 0, "Medikamente"],
      [
        "Die Fremden bedrohen",
        "Sie fliehen und verursachen Lärm. Alle verlieren 10 Energie.",
        0,
        -10,
        null,
        1,
      ],
      ["Abstand halten", "Ihr trennt euch friedlich.", 0, 0],
    ],
  ],
  [
    "Klopfen an der Tür",
    "Ein erschöpfter Fremder bittet um Schutz.",
    [
      ["Einlassen", "Er teilt seine Vorräte.", 0, 0, "Verband"],
      ["Durch die Tür sprechen", "Er zieht beruhigt weiter.", 0, 0],
      ["Laut vertreiben", "Der Lärm zieht Zombies an.", 0, -5, null, 1],
    ],
  ],
  [
    "Der letzte Snack",
    "Eine verschlossene Brotdose liegt auf einer Bank.",
    [
      ["Vorsichtig öffnen", "Ihr findet einen Snack.", 0, 5],
      ["Mit Gewalt öffnen", "Ihr verletzt euch an der Kante.", -5, 0],
      ["Liegen lassen", "Ihr zieht weiter.", 0, 0],
    ],
  ],
  [
    "Kalte Nacht",
    "Der Wind wird unangenehm kalt.",
    [
      ["Kurze Pause im Windschutz", "Ihr erholt euch.", 0, 10],
      ["Weiter hetzen", "Die Kälte zehrt an euch.", 0, -10],
      ["Ruhig weitergehen", "Ihr spart Kraft.", 0, 0],
    ],
  ],
  [
    "Falscher Alarm",
    "Hinter einer Hecke raschelt es.",
    [
      ["Leise nachsehen", "Eine Katze verschwindet.", 0, 0],
      ["Davon sprinten", "Ihr verliert unnötig Kraft.", 0, -10],
      ["Laut rufen", "Ein Zombie wird aufmerksam.", 0, 0, null, 1],
    ],
  ],
  [
    "Verletzter Fremder",
    "Ein Mann sitzt mit einer blutenden Wunde am Straßenrand.",
    [
      ["Hilfe leisten", "Er bedankt sich mit einem Verband.", 0, -5, "Verband"],
      ["Aus Abstand Hilfe erklären", "Er versorgt sich selbst.", 0, 0],
      ["Ignorieren", "Ihr geht weiter.", 0, 0],
    ],
  ],
  [
    "Abkürzung",
    "Ein schmaler Durchgang führt durch einen Garten.",
    [
      ["Den Weg prüfen", "Ihr findet einen ruhigen Durchgang.", 0, 5],
      ["Über den Zaun klettern", "Ihr schrammt euch am Metall.", -10, 0],
      ["Auf der Straße bleiben", "Ihr vermeidet das Risiko.", 0, 0],
    ],
  ],
  [
    "Sirene",
    "Ein abgestelltes Auto beginnt zu hupen.",
    [
      ["Leise Abstand gewinnen", "Ihr bleibt unentdeckt.", 0, 0],
      ["Zum Auto rennen", "Der Lärm zieht einen Zombie an.", 0, -5, null, 1],
      ["In Deckung warten", "Ihr sammelt Kraft.", 0, 5],
    ],
  ],
  [
    "Wasserflaschen",
    "Ein Getränkekasten steht im Regen.",
    [
      ["Versiegelte Flaschen nehmen", "Ihr erfrischt euch.", 0, 10],
      ["Alles hastig durchsuchen", "Scherben verursachen Wunden.", -5, 0],
      ["Weitergehen", "Ihr verzichtet auf die Pause.", 0, 0],
    ],
  ],
  [
    "Streit um Vorräte",
    "Zwei Fremde streiten um eine Tasche.",
    [
      ["Vermitteln", "Sie teilen einen Verband mit euch.", 0, -5, "Verband"],
      ["Die Tasche entreißen", "Der Streit eskaliert laut.", -5, 0, null, 1],
      ["Abstand halten", "Ihr bleibt unverletzt.", 0, 0],
    ],
  ],
  [
    "Nasse Schuhe",
    "Eine überflutete Senke versperrt den Weg.",
    [
      ["Umgehen", "Der Umweg kostet Kraft.", 0, -5],
      ["Hindurch waten", "Ihr friert und verliert Kraft.", 0, -10],
      ["Trockenen Rand suchen", "Ihr kommt sicher vorbei.", 0, 0],
    ],
  ],
  [
    "Notiz am Fenster",
    "Auf einem Zettel steht: Hilfe gesucht.",
    [
      ["Leise anklopfen", "Ihr findet einen dankbaren Überlebenden.", 0, 0, "Verband"],
      ["Fenster einschlagen", "Der Lärm lockt Untote an.", -5, 0, null, 1],
      ["Weitergehen", "Ihr verpasst die Begegnung.", 0, 0],
    ],
  ],
  [
    "Leere Akkus",
    "Eine fremde Person bittet um eine Nachricht an ihre Familie.",
    [
      ["Nachricht weitergeben", "Die Dankbarkeit hebt eure Stimmung.", 0, 5],
      ["Ablehnen", "Ihr zieht weiter.", 0, 0],
      ["Laut nach der Familie rufen", "Ein Zombie nähert sich.", 0, 0, null, 1],
    ],
  ],
  [
    "Dunkler Keller",
    "Aus einem Keller dringt ein schwaches Licht.",
    [
      ["Von außen prüfen", "Ihr entdeckt eine Taschenlampe.", 0, 0, "Taschenlampe"],
      ["Blind hinuntergehen", "Ihr stolpert auf der Treppe.", -10, 0],
      ["Meiden", "Ihr bleibt sicher.", 0, 0],
    ],
  ],
  [
    "Umgestürztes Regal",
    "Ein Regal blockiert einen Durchgang.",
    [
      ["Gemeinsam anheben", "Ihr räumt den Weg frei.", 0, -5],
      ["Darüber springen", "Ihr verletzt euch.", -10, 0],
      ["Umkehren", "Ihr verliert etwas Kraft.", 0, -5],
    ],
  ],
  [
    "Gerücht",
    "Ein Fremder behauptet, die Rettung sei schon da.",
    [
      ["Details erfragen", "Die Geschichte ist widersprüchlich.", 0, 0],
      ["Sofort losrennen", "Ihr verschwendet Kraft.", 0, -15],
      ["Abwarten", "Ihr erholt euch kurz.", 0, 5],
    ],
  ],
  [
    "Stille Minute",
    "Zum ersten Mal seit Stunden ist es ruhig.",
    [
      ["Kurz verschnaufen", "Alle gewinnen Energie.", 0, 15],
      ["Weitergehen", "Ihr nutzt die Ruhe.", 0, 0],
      ["Laut feiern", "Ein Zombie hört euch.", 0, 5, null, 1],
    ],
  ],
  [
    "Adams Sonderangebot",
    "Ein Zettel wirbt für Krisenrabatte, ohne Preise zu nennen.",
    [
      ["Kleingedrucktes lesen", "Ihr erkennt den Trick und spart Kraft.", 0, 5],
      ["Dem Werbepfeil folgen", "Ihr landet in einer Sackgasse.", 0, -10],
      ["Ignorieren", "Ihr zieht weiter.", 0, 0],
    ],
  ],
  [
    "Verlorener Rucksack",
    "Ein Rucksack liegt offen am Weg.",
    [
      ["Vorsichtig durchsuchen", "Ihr findet Medikamente.", 0, 0, "Medikamente"],
      ["Hastig hineingreifen", "Ein scharfer Gegenstand verletzt euch.", -10, 0],
      ["Liegen lassen", "Ihr bleibt sicher.", 0, 0],
    ],
  ],
  [
    "Hund im Garten",
    "Ein Hund bellt hinter einem Zaun.",
    [
      ["Ruhig vorbeigehen", "Der Hund beruhigt sich.", 0, 0],
      ["Laut zurückrufen", "Der Lärm zieht Untote an.", 0, 0, null, 1],
      ["Einen Umweg nehmen", "Ihr verliert etwas Kraft.", 0, -5],
    ],
  ],
  [
    "Erschöpfung",
    "Die Gruppe ist müde und gereizt.",
    [
      ["Gemeinsam pausieren", "Ihr gewinnt Energie.", 0, 15],
      ["Weiterdrängen", "Alle verlieren Energie.", 0, -10],
      ["Einander Mut machen", "Ihr gewinnt etwas Kraft.", 0, 5],
    ],
  ],
  [
    "Kaputte Scheibe",
    "Ein Windstoß lässt Glas auf den Gehweg fallen.",
    [
      ["Abstand halten", "Ihr bleibt unverletzt.", 0, 0],
      ["Schnell hindurchlaufen", "Scherben verletzen euch.", -10, 0],
      ["Einen Umweg suchen", "Ihr verliert etwas Kraft.", 0, -5],
    ],
  ],
  [
    "Fremde Taschenlampe",
    "Ein Lichtsignal blinkt aus einem Fenster.",
    [
      ["Leise antworten", "Ein Überlebender gibt euch einen Verband.", 0, 0, "Verband"],
      ["Laut rufen", "Ein Zombie wird aufmerksam.", 0, 0, null, 1],
      ["Nicht reagieren", "Ihr bleibt unentdeckt.", 0, 0],
    ],
  ],
  [
    "Regenpause",
    "Ein Vordach bietet Schutz vor dem Regen.",
    [
      ["Unterstellen", "Ihr sammelt Kraft.", 0, 10],
      ["Weiterlaufen", "Ihr werdet nass und müde.", 0, -5],
      ["Nach Vorräten schauen", "Ihr findet einen Energy-Drink.", 0, 0, "Energy-Drink"],
    ],
  ],
  [
    "Der letzte Witz",
    "Die Stimmung ist am Tiefpunkt. Jemand erzählt einen schlechten Witz.",
    [
      ["Mitlachen", "Die Gruppe entspannt sich.", 0, 10],
      ["Genervt schweigen", "Die Stimmung bleibt angespannt.", 0, 0],
      ["Laut grölen", "Ein Zombie hört euch.", 0, 5, null, 1],
    ],
  ],
]);
Catalog.define("encounters.storyLinks932", () => ({
  0: [
    "Alex",
    [
      ["car", 1, "Die Ersatzteile sind eingebaut. Das Auto ist repariert."],
      ["trust", 0, "Danke für die Nachfrage. Ich suche weiter."],
      ["energy", -8, "Die Suche nach Ersatzteilen hat euch Kraft gekostet."],
    ],
  ],
  2: [
    "Jana",
    [
      ["food", 1, "Danke fürs Essen! Ich verrate euch den sicheren Waldweg."],
      ["energy", 8, "Die Notration hat euch gestärkt."],
      ["trust", -1, "Ohne Essen gibt es keine Tipps."],
    ],
  ],
  22: [
    "Adam",
    [
      ["trade", -1, "Euer Sonderpreis gilt ab sofort."],
      ["trust", 0, "Mein normales Angebot steht."],
      ["trade", 1, "Für euch gilt jetzt ein Risikoaufschlag."],
    ],
  ],
  10: [
    "Vanessa",
    [
      ["heal", 15, "Ich habe euch versorgt. Passt auf euch auf!"],
      ["trust", 1, "Danke für die Warnung."],
      ["trust", -1, "Ich hätte eure Hilfe gebrauchen können."],
    ],
  ],
  18: [
    "Krissi",
    [
      ["loot", 1, "Ich habe noch Verbände für euch."],
      ["trust", 1, "Bitte vergesst Jürgen nicht."],
      ["trust", -2, "Ich mache die Tür nicht mehr auf."],
    ],
  ],
  11: [
    "Jürgen",
    [
      ["forest", 1, "Ich habe den sicheren Waldweg überprüft."],
      ["energy", 5, "Der Hinweis spart euch Kraft."],
      ["energy", -10, "Der Umweg kostet euch Kraft."],
    ],
  ],
}));
Catalog.define("encounters.humor1053", () => [
  [
    "Das Ordnungsamt",
    "Ein Zombie steht vor einem falsch geparkten Auto und stöhnt empört.",
    [
      [
        "Das Auto verteidigen",
        "Der Halter ist vermutlich tot. Für den Zombie keine ausreichende Entschuldigung.",
      ],
      [
        "Dienstaufsichtsbeschwerde androhen",
        "Er zieht sich zurück. Die Angst vor Papierkram überlebt den Hirntod.",
      ],
      ["Zu Fuß falsch parken", "Du stellst dich quer. Für diesen Fall gibt es keine Vorschrift."],
    ],
  ],
  [
    "Gehirn auf Diät",
    "Ein dicker Zombie versucht einen Liegestütz.",
    [
      ["Trainingsplan erklären", "Er legt sich hin. Regenerationstag."],
      ["Intervallfasten empfehlen", "Er schaut dich an, als hättest du seine Religion beleidigt."],
      ["Körperbau loben", "Er zieht den Bauch ein und fällt rückwärts um."],
    ],
  ],
  [
    "Der deutsche Warteschlangenzombie",
    "Vier Zombies warten vor einer geschlossenen Tür. Niemand weiß worauf.",
    [
      ["Hinten anstellen", "Alle stöhnen gleichzeitig. Ein normaler Behördengang."],
      [
        "Vordrängeln",
        "Du hast das letzte funktionierende gesellschaftliche System Deutschlands angegriffen.",
      ],
      ["Zweite Kasse öffnet!", "Alle rennen los. Einer stellt sich vorsichtshalber erneut hinten an."],
    ],
  ],
  [
    "Der Paarungsversuch",
    "Ein Zombie tanzt vor einem anderen. Ein Bandscheibenvorfall mit romantischen Absichten.",
    [
      ["Romantische Stimmung erzeugen", "Du summst. Beide drehen sich angewidert weg."],
      ["Dating-Tipps geben", "Mehr Augenkontakt wäre gut. Schwierig bei insgesamt drei Augen."],
      ["Tanz nachmachen", "Du wurdest gerade von einem verwesenden Leichnam abserviert."],
    ],
  ],
  [
    "Der TÜV-Zombie",
    "Ein Zombie untersucht seine knacksenden Knie.",
    [
      ["Sichtprüfung", "Wirtschaftlicher Totalschaden. Er nimmt es gelassen."],
      ["Weiterfahrt untersagen", "Er bleibt sofort stehen. Deutsche Vorschriften wirken."],
      ["Verkehrstauglich erklären", "Er macht zwei Schritte und fällt auseinander."],
    ],
  ],
  [
    "Die Eigentümerversammlung",
    "Sechs Zombies stöhnen im Kreis. Vermutlich geht es um Müllgebühren.",
    [
      ["Abstimmen", "Fünf heben einen Arm. Der sechste sucht seinen noch."],
      ["Beitrag erhöhen", "Alle stöhnen empört. Abzocke versteht man auch ohne Gehirn."],
      ["Versammlung beenden", "Niemand geht. Die Gartenzaunfarbe fehlt noch."],
    ],
  ],
  [
    "Der Motivationscoach",
    "Ein Zombie gestikuliert vor zwei anderen. Finanzielle Freiheit?",
    [
      ["Geschäftsmodell erfragen", "Er zeigt auf sein Gehirn. Ein Schneeballsystem."],
      ["Vortrag halten", "Ein Zombie versucht zu fliegen. Die Schwerkraft bleibt skeptisch."],
      ["Passives Einkommen", "Er legt sich hin. Passiver geht es nicht."],
    ],
  ],
  [
    "Der letzte Hirnforscher",
    "Ein Zombie klopft gegen seine Stirn und lauscht.",
    [
      ["Lauschen", "Nicht einmal ein Echo."],
      ["Hallo hineinrufen", "Er klopft zurück. Ein untotes Gegensprechsystem."],
      ["Diagnose stellen", "Akuter Hirnleerstand. Er nickt."],
    ],
  ],
  [
    "Die Kehrwoche",
    "Ein Zombie schiebt ein Blatt weg. Der Wind bringt es zurück.",
    [
      ["Arbeit loben", "Er richtet sich stolz auf. Dann weht das Blatt zurück."],
      ["Nachbargehweg zeigen", "Problem delegiert. Schwäbische Meisterleistung."],
      ["Kehrwoche abschaffen", "Der Zombie schreit. Der Weltuntergang war leichter zu verkraften."],
    ],
  ],
  [
    "Der Homeoffice-Zombie",
    "Ein Zombie starrt aus dem Fenster wie in einer Videokonferenz.",
    [
      ["Projektstatus erfragen", "Er zuckt mit den Schultern. Abstimmungsphase."],
      ["Meeting ansetzen", "Du hast die Produktivität eines Toten gesenkt."],
      ["Feierabend verkünden", "Er steht sofort auf. Beeindruckende Motivation."],
    ],
  ],
  [
    "Der falsche Mond",
    "Ein Zombie heult eine Straßenlaterne an.",
    [
      ["Mitheulen", "Dein Gesang ist selbst ihm peinlich."],
      ["Irrtum erklären", "Er heult weiter. Fakten haben ausgedient."],
      ["Als Werwolf begrüßen", "Er läuft auf allen vieren. Sein Rücken beantragt die Scheidung."],
    ],
  ],
  [
    "Die Mülltrennung",
    "Ein Zombie betrachtet sich zwischen Mülltonnen.",
    [
      ["Biomüll empfehlen", "Er nickt. Nachhaltigkeit ist wichtig."],
      ["Restmüll empfehlen", "Er stöhnt beleidigt. Restwürde!"],
      ["Sondermüll empfehlen", "Er flieht vor den Entsorgungsgebühren."],
    ],
  ],
  [
    "Der Zombie mit Burnout",
    "Ein Zombie liegt erschöpft auf der Straße.",
    [
      ["Motivieren", "Er dreht sich um. Motivation ignoriert."],
      ["Work-Life-Balance empfehlen", "Sein Life-Anteil ist bereits erledigt."],
      ["Danebenlegen", "Das angenehmste Gespräch des Tages."],
    ],
  ],
  [
    "Die Verkehrskontrolle",
    "Ein Zombie regelt nicht vorhandenen Verkehr.",
    [
      ["Anweisungen folgen", "Du landest am Ausgangspunkt. Deutsche Verkehrsplanung."],
      ["Führerschein erfragen", "Theorie bestanden, Praxis nicht."],
      ["Kreisverkehr vorschlagen", "Er dreht sich bis er umfällt. Kreisverkehr eröffnet."],
    ],
  ],
  [
    "Der Immobilienmakler",
    "Ein Zombie präsentiert ein verfallenes Haus.",
    [
      ["Kaufpreis erfragen", "Fünf Finger. Vermutlich 500.000 Euro."],
      ["Zustand kritisieren", "Fehlendes Dach: natürliche Belüftung."],
      ["Nachbarschaft erfragen", "Ruhig, überwiegend verstorben."],
    ],
  ],
  [
    "Die unsichtbare Wand",
    "Ein Zombie drückt gegen die Luft.",
    [
      ["Unsichtbare Tür öffnen", "Du löst ein Problem, das nicht existierte."],
      ["Applaudieren", "Er verbeugt sich und fällt um."],
      ["Weitere Wand bauen", "Architektur aus Luft besiegt ihn."],
    ],
  ],
  [
    "Die Zombie-Gewerkschaft",
    "Drei Zombies stöhnen im Streikrhythmus.",
    [
      ["Forderungen erfragen", "Mehr Gehirn pro Arbeitsstunde."],
      ["Urlaub versprechen", "Sie setzen sich sofort hin."],
      ["Vier-Tage-Woche", "Einer zählt an den Fingern. Verhandlungen vertagt."],
    ],
  ],
  [
    "Der Marathonläufer",
    "Ein Zombie läuft drei Zentimeter pro Sekunde.",
    [
      ["Anfeuern", "Vier Zentimeter! Über 30 Prozent Steigerung."],
      ["Überholen", "Du überholst ihn durch Vorlehnen."],
      ["Bestzeit erfragen", "Er misst Laufzeiten in Jahreszeiten."],
    ],
  ],
  [
    "Der beleidigte Künstler",
    "Ein Zombie zeichnet Linien in den Staub.",
    [
      ["Loben", "Seine Karriere beginnt posthum."],
      ["Bedeutung erfragen", "Kritik an der Leistungsgesellschaft, vermutlich."],
      ["Kunst kritisieren", "Er verwischt sein Werk beleidigt."],
    ],
  ],
  [
    "Die Schwiegermutter",
    "Ein Zombie stöhnt einen anderen ununterbrochen an.",
    [
      ["Streit schlichten", "Jetzt bist du schuld."],
      ["Zweitem recht geben", "Der erste stöhnt doppelt so laut."],
      ["Zuhören", "Selbst die Apokalypse löst keine Familienprobleme."],
    ],
  ],
  [
    "Der Sprachkurs",
    "Ein Zombie übt Ääääh und Uuuuh.",
    [
      ["Hochdeutsch", "Es klingt nach einem Steuerbescheid."],
      ["Schwäbisch", "Ääääh. Ausgezeichnete regionale Sprachkenntnisse."],
      ["Englisch", "Ein international einsetzbarer Zombie."],
    ],
  ],
  [
    "Der Verschwörungstheoretiker",
    "Ein Zombie zeigt auf Wolken und seinen Kopf.",
    [
      ["Zustimmen", "Ihr bestätigt eine Theorie, die keiner versteht."],
      ["Beweise erfragen", "Die Quellenlage ist dünn."],
      ["Zombies leugnen", "Er gerät in eine Identitätskrise."],
    ],
  ],
  [
    "Der Fitness-Influencer",
    "Ein Zombie spannt vor einer Scheibe seine Muskeln an.",
    [
      ["Trainingssplit erfragen", "Beide Arme sehen ziemlich gesplittet aus."],
      ["Pose korrigieren", "Es knackt dreimal. Ganzkörpertraining."],
      ["Wettkampf", "Du gewinnst dank intakter Anatomie."],
    ],
  ],
  [
    "Die Zombie-Oper",
    "Ein Zombie stöhnt in verschiedenen Tonlagen.",
    [
      ["Mitsingen", "Die Zuhörer fliehen."],
      ["Zugabe verlangen", "Du bereust es sofort."],
      ["Kritik äußern", "Er verbeugt sich trotzdem."],
    ],
  ],
  [
    "Der Einbürgerungstest",
    "Ein Zombie wartet an einer roten Ampel.",
    [
      ["Bei Rot gehen", "Eine Ordnungswidrigkeit in der Apokalypse!"],
      ["Warten", "Der gesetzestreueste Leichnam Deutschlands."],
      ["Deutsche Tugenden erfragen", "Er verschränkt die Arme. Test bestanden."],
    ],
  ],
  [
    "Die Rentenberatung",
    "Ein alter Zombie sitzt am Straßenrand.",
    [
      ["Renteneintritt erfragen", "Er nimmt Ruhestand wörtlich."],
      ["Arbeiten bis 70 empfehlen", "Er schlurft empört davon."],
      ["Ruhestand wünschen", "Endlich Beratung ohne Formulare."],
    ],
  ],
  [
    "Der schlechte Verlierer",
    "Zwei Zombies spielen Schere, Stein, Papier.",
    [
      ["Regeln erklären", "Beide zeigen Stein. Spiel unbrauchbar."],
      ["Mitspielen", "Drei Siege. Deine Karriere hat einen Tiefpunkt."],
      ["Schiedsrichter spielen", "Beide gewinnen. Einer ist beleidigt."],
    ],
  ],
  [
    "Die letzte Gemeinderatssitzung",
    "Sieben Zombies beraten stöhnend die Zukunft Rettigheims.",
    [
      ["Apokalypse auf Tagesordnung", "An einen Ausschuss verwiesen. Drei Jahre Bearbeitungszeit."],
      ["Umgehungsstraße beantragen", "Alle zeigen in andere Richtungen. Planungsphase."],
      ["Sitzung schließen", "Zum ersten Mal endet eine Sitzung pünktlich."],
    ],
  ],
]);
Catalog.define("epilogue.lines", () => [
  "Alex sucht nach einem neuen fahrbaren Untersatz.",
  "Jana träumt von einem sicheren Ort mit Süßigkeiten.",
  "Adam plant bereits seinen nächsten Tauschhandel.",
  "Vanessa hilft den anderen Überlebenden.",
  "Krissi hofft, dass der Albtraum endlich vorbei ist.",
  "Jürgen möchte nur noch zurück nach Düsseldorf.",
]);
Catalog.define("epilogue.routes", () => ({
  Auto: ["Die letzte Fahrt", "Der Motor springt an. Rettigheim verschwindet im Rückspiegel."],
  Wald: [
    "Der Weg durch den Wald",
    "Zwischen den Bäumen wird es still. Der Weg in die Freiheit liegt vor euch.",
  ],
  Hubschrauber: ["Rettung aus der Luft", "Rotoren durchbrechen die Stille. Die Dächer werden kleiner."],
}));
