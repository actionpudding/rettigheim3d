Catalog.define("main.buildings", () => ({
  0: { name: "St. Nikolaus", kind: "safe", osm: true },
  5: { name: "Garage", kind: "tools" },
  12: { name: "Wohnhaus", kind: "home" },
  67: { name: "Werkstatt", kind: "tools" },
  107: { name: "Lagerhalle", kind: "tools" },
  147: { name: "Wohnhaus", kind: "home" },
}));
Catalog.define("main.sceneDescriptions", () => ({
  Kirche:
    "Die Kirche dient als Treffpunkt. Im Inneren könnt ihr nach Vorräten suchen und euch verschanzen.",
  Garage: "Eine verlassene Garage. Zwischen Regalen und alten Kisten könnten Werkzeuge liegen.",
  Wohnhaus:
    "Ein stilles Wohnhaus mit geschlossenen Fenstern. Vielleicht sind noch Medikamente und Ausrüstung vorhanden.",
  Werkstatt:
    "Eine verlassene Werkstatt. Werkzeuge und brauchbare Ausrüstung könnten zurückgeblieben sein.",
  Lagerhalle:
    "Eine große Lagerhalle mit Kisten und Regalen. Hier könnten sich nützliche Vorräte befinden.",
}));
Catalog.define("actions.buildings1006", () => ({
  0: [
    "St. Nikolaus",
    "Zwischen den Kirchenbänken stehen zurückgelassene Krankenbetten. Hier hat deine Geschichte begonnen.",
    [],
    11,
  ],
  5: ["Garage", "Ein verlassenes Auto steht zwischen alten Regalen.", ["Hammer", "Brecheisen"], 7],
  12: [
    "Wohnhaus",
    "Auf dem Küchentisch steht noch Geschirr.",
    ["Küchenmesser", "Schmerztabletten", "Fernglas"],
    15,
  ],
  38: [
    "Wohnhaus am Ortsrand",
    "Die Haustür steht einen Spalt offen.",
    ["Baseballschläger", "Lebensmittel", "Fernglas"],
    15,
  ],
  67: [
    "Werkstatt",
    "Werkzeuge und Ersatzteile liegen verstreut.",
    ["Werkzeugkasten", "Rohrzange", "Bolzenschneider"],
    7,
  ],
  107: [
    "Lagerhalle",
    "Zwischen Kisten und Regalen riecht es nach Treibstoff.",
    ["Benzinkanister", "Seil", "Großer Rucksack"],
    9,
  ],
  116: ["Scheune", "Zwischen Strohballen liegen Gartengeräte.", ["Machete", "Axt", "Seil"], 16],
  147: [
    "Wohnhaus",
    "Im Flur liegen zurückgelassene Taschen.",
    ["Wasserflasche", "Dietrich", "Rucksack"],
    15,
  ],
  43: [
    "Volksbank SB-Filiale Rettigheim",
    "Verstreute Geldscheine sind inzwischen wertlos.",
    ["Taschenlampe", "Verband"],
    0,
  ],
  49: [
    "Ursula",
    "Die meisten Regale sind geplündert. Aus dem Lager dringt ein Geräusch.",
    ["Lebensmittel", "Traubenzucker", "Energy-Drink"],
    2,
  ],
  20: [
    "Bäckerei Notheis",
    "Der Geruch von altem Brot liegt in der Luft.",
    ["Lebensmittel", "Wasserflasche", "Schokolade"],
    1,
  ],
  53: [
    "Deutsche Post Filiale 404",
    "Ungeöffnete Pakete stapeln sich hinter dem Schalter.",
    ["Seil", "Dietrich", "Rucksack"],
    0,
  ],
  14: [
    "Art of hair",
    "Umgestürzte Friseurstühle und zerbrochene Spiegel zeugen von einer hastigen Flucht.",
    ["Küchenmesser", "Verband", "Schmerztabletten"],
    4,
  ],
  73: [
    "Gemeindezentrum St. Nikolaus",
    "Einige Versorgungskisten wurden zurückgelassen.",
    ["Signalrakete", "Großer Rucksack", "Medikamente"],
    10,
  ],
  74: [
    "Klines Lagerhaus",
    "Die Tür des kleinen Lagerhauses steht einen Spalt offen. Zwischen verstaubten Regalen, umgestürzten Kisten und verstreutem Werkzeug entdeckst du blutige Fußspuren. Offenbar hat jemand versucht, sich hier vor den Infizierten zu verstecken. Vielleicht findest du noch brauchbare Ausrüstung – doch aus einer dunklen Ecke dringt ein leises Kratzen.",
    ["Hammer", "Brecheisen", "Taschenlampe"],
    0,
  ],
  106: [
    "Festplatz",
    "Verlassene Stände stehen auf dem leeren Platz.",
    ["Wasserflasche", "Traubenzucker"],
    13,
  ],
  37: [
    "Hotel Trödelkeller",
    "Das einst gemütliche Hotel wirkt verlassen. Hinter der Rezeption liegen Zimmerschlüssel. Gäste haben Gepäck zurückgelassen.",
    ["Großer Rucksack", "Wasserflasche", "Schmerztabletten", "Lebensmittel", "Taschenlampe", "Verband"],
    12,
  ],
  92: [
    "Grundschule",
    "Verlassene Schulranzen liegen in den Fluren. An der Tafel steht noch das Datum des letzten Schultages. Offenbar wurde die Schule während des Ausbruchs als provisorische Notunterkunft genutzt. Zwischen umgestürzten Tischen und zurückgelassenen Taschen könnten sich noch Lebensmittel und medizinische Vorräte befinden.",
    ["Schokolade", "Lebensmittel", "Verband"],
    10,
  ],
  370: [
    "Motorrad Förderer",
    "Verlassene Motorräder stehen zwischen Werkzeugen und Ersatzteilen.",
    ["Rohrzange", "Bolzenschneider", "Hammer"],
    7,
  ],
  631: [
    "Waldkapelle",
    "Abseits der Straßen scheint die Welt stillzustehen.",
    ["Wanderkarte", "Wasserflasche"],
    11,
  ],
  193: [
    "Wohnhaus Silcherstraße 3",
    "Die Bewohner haben hastig das Haus verlassen.",
    ["Küchenmesser", "Schmerztabletten"],
    15,
  ],
  166: [
    "Wohnhaus Wiesenstraße 12",
    "Neben dem Haus könnten Werkzeuge lagern.",
    ["Axt", "Seil", "Verbandskasten"],
    15,
  ],
  122: [
    "Wohnhaus Wiesenstraße 6",
    "Die Haustür steht einen Spalt offen.",
    ["Baseballschläger", "Lebensmittel"],
    15,
  ],
  85: [
    "Parkplatz Gotthard-Schuler-Straße",
    "Verlassene Fahrzeuge stehen auf dem Parkplatz.",
    ["Fernglas", "Wasserflasche"],
    19,
  ],
}));
Catalog.define("buildings.fiction", () => ({
  9: { name: "Fiktiver Vorratsraum", kind: "home" },
  18: { name: "Fiktives Sanitätslager", kind: "home" },
  30: { name: "Fiktives Lebensmittellager", kind: "home" },
  38: { name: "Wohnhaus am Ortsrand", kind: "home" },
  48: { name: "Gartenhaus", kind: "tools" },
  57: { name: "Fiktives Gerätehaus", kind: "tools" },
  72: { name: "Schuppen", kind: "tools" },
  88: { name: "Fiktive Unterkunft", kind: "home" },
  96: { name: "Fiktive Krankenstation", kind: "home" },
  116: { name: "Scheune", kind: "tools" },
  128: { name: "Fiktiver Treffpunkt", kind: "home" },
  139: { name: "Fiktiver Verkaufsstand", kind: "home" },
  155: { name: "Wohnhaus mit Garten", kind: "home" },
  168: { name: "Fiktives Schutzhaus", kind: "home" },
}));
Catalog.define("buildings.osm", () => (Catalog.read("buildings.fiction")));
