# Rettigheim 3D · V0.104

[Spielen](https://actionpudding.github.io/rettigheim3d/spiel104/) · [Testmodus](https://actionpudding.github.io/rettigheim3d/spiel104/?test=1) · [Wegenetz](wege.svg) · [Änderungen](CHANGELOG.md) · [Testbericht](TESTS.md)

Die Version läuft als statische Website. V0.103 bleibt in [spiel](../spiel/) und dient auch als Quelle für unveränderte Medien und die Quarantänezone. Das Repository als Ganzes bereitstellen, damit die relativen Pfade funktionieren. Lokal im Repository `python -m http.server 8071` starten und [spiel104](http://127.0.0.1:8071/spiel104/) öffnen.

## Wo Änderungen hingehören

| Pfad | Inhalt und Abhängigkeiten |
| --- | --- |
| `src/page.html`, `src/order.json` | HTML-Vorlage und Ausführungsreihenfolge der 129 JS-Quelldateien. Jeder Block erhält seinen eigenen klassischen Script-Kontext im Dokument. |
| `src/core/catalog.js`, `src/data/` | Registrierung und Inhalte für Attribute, Gebäude, Entscheidungen, Dialoge, Enden, Ereignisse, Gegenstände, Altkarte, Medien, Missionen, NPCs, SMS und Geschichte. |
| `src/config/` | `balance.js` enthält u. a. Attributbudget, Zeit, Erholung, Sicht, Schaden und Zombieanzahl. `probabilities.js` enthält Patzer, Fehlschläge, Ausweichen und Zombiemischung. |
| `src/movement/`, `src/combat/`, `src/turns/`, `src/zombies/`, `src/rules/` | Wege und Bewegung, Kampf und Flucht, Zugablauf, Gegner und weitere Regeln. Die Wegsuche arbeitet mit dem gemeinsamen Feldgraphen. |
| `src/buildings/`, `src/events/`, `src/items/`, `src/missions/`, `src/npc/` | Auswertung von Aktionen und Inhalten im aktuellen Spielzustand. |
| `src/storage/` | Speicherauswahl, Übernahme alter Daten, Speichern, Fortsetzen und bestehende Editorwerte. |
| `src/ui/`, `ui/`, `spiel.css` | Menüs, Dialoge, SVG-Karte, Bedienung und Stile. Beide Karten beziehen Beschriftungen über `MapOptions.get()` und `set("names" oder "numbers", boolean)`. |
| `src/renderer/bridge.js`, `world.html`, `renderer/` | `RTG3D.snapshot()` liefert den Zustand für `__rettigheim.receiveState`. Eingaben gelangen über `RTG3D.selectField(id)` zurück zur Spielprüfung. Welt, Ansicht, Licht, Modelle und Einblendungen sind getrennt. |
| `src/assets/`, `src/data/media.js` | Bild- und Tonzugriff. Bilder und Audio liegen gemeinsam unter `../spiel/media/`. Effekte ohne Vorladen, 3D-Welt erst zum Spiel, 2D-Hintergrund bei Bedarf. Programmierte Sequenzen bleiben im Code. |
| `geo/`, `tools/` | Spielgeometrie, Generatoren und statischer Build. |
| `src/tests/`, `testing.js`, `tests/` | Bestehende Testfunktionen im Spiel sowie externe Regressionstests. |

### Inhalte und Kompatibilität

`Catalog.define(id, factory)` registriert jeden Schlüssel genau einmal. `Catalog.ids()` listet die Schlüssel auf. `Catalog.read(id, ...context)` ruft die zugehörige Funktion auf, damit veränderliche Inhalte pro Aufruf neu entstehen können. Beispiele sind `main.attrs`, `main.weapons`, `decisions.data` und `missions.delivery`. Feld- und Ereignisnummern sowie bereits gespeicherte Gegenstands- und NPC-Schlüssel stabil halten. Bei Umbenennungen zuerst die Migration klären.

Die Analyse der 74 ausführbaren Inline-Blöcke und der externen Skripte berücksichtigt spätere Funktionsersetzungen. Der Build erhält die Reihenfolge der Deklarationen, Listener und nachträglichen Erweiterungen. Die Aufteilung erfolgt auf Quelltextebene. Teile des alten Codes nutzen weiterhin gemeinsame globale Variablen, Funktionsüberschreibungen und direkte Dialogaufrufe. Situationsabhängige Texte, Bedingungen und Spezialwahrscheinlichkeiten stehen teilweise in ausführbaren Funktionen. Für einen künftigen rein datenbasierten Editor wären weitere Schemas und eine Entkopplung dieser Aufrufe erforderlich. Ein neuer Editor ist nicht eingebaut.

Reguläre Sitzungen kopieren beim ersten Aufruf fehlende Schlüssel aus `rettigheim3d-v100-` (V0.103) oder älteren Formaten in `rettigheim3d-v104-`. Das funktioniert im selben Browserprofil auf derselben Origin mit verfügbarem localStorage. Die ältere Version bleibt unabhängig. Eine spätere Synchronisierung findet nicht statt. Position und Restschritte bleiben beim Fortsetzen erhalten, mögliche Ziele folgen dem neuen Netz. Die Kartenoptionen liegen unter `rettigheim3d-v104-map`. Im Testmodus verwendet `src/storage/session.js` einen flüchtigen Speicher.

### Wegenetz bearbeiten und bauen

In `geo/fields.json` stehen die Weltkoordinaten pro Feld-ID. `paths.json` enthält Straßenlinien mit den Schlüsseln `kleinereID-größereID` und den Stützpunkten in dieser Richtung. Daraus entstehen beide Nachbarschaften. `profiles.json` enthält Fahrbahnbreite und Richtung, `anchors.json` Gebäudeanker. `coords.json`, `svg.json`, `transform.json` und `paper.svg` dienen der 2D-Projektion. `removed.json` bewahrt alte Zuordnungen. `ids.json` reserviert die neuen IDs anhand gerundeter Positionen. Bei einer Verlegung die bisherige ID gezielt mitführen.

Nach Quelländerungen in diesem Verzeichnis `python -B tools/build.py` ausführen. Dafür genügt Python 3. Die erzeugten Dateien `index.html`, `catalog.js`, `board.js` und `geo/network.js` mit einchecken. Der Build prüft Modulzuordnung, Feldschlüssel und Endpunkte. Die Bündel halten die Anzahl der Browseranfragen klein.

Nur zur **Neuberechnung** der Geodaten mit NumPy und Shapely 2.1 zuerst `python -B tools/network.py` ausführen. Das überschreibt erzeugte Geodateien aus V0.103, der alten Papierkarte, der Mauerlinie und `../kartenlabor/rettigheim-osm.json.gz`. Anschließend Build, `python -B tools/map.py` für die Übersicht und die [Tests](TESTS.md) ausführen. Die Generatoren laufen ausschließlich in der Entwicklung.

### Quellen und Lizenzen

* Gelände und Gebäude aus [Kartenlabor 06a](../kartenlabor06a/README.md) und [V0.103](../spiel/README.md). Datenquelle [LGL Baden-Württemberg](https://www.lgl-bw.de/), [dl-de/by-2-0](https://www.govdata.de/dl-de/by-2-0), geändert. Spielorte, Feldabstände, Zerstörungen und Mauer sind Spielgestaltung.
* Straßen und davon abgeleitetes Wegenetz © [OpenStreetMap-Mitwirkende](https://www.openstreetmap.org/copyright), [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Die Breiten verwenden OSM-Angaben oder die Breitenannahmen nach Straßenklasse aus dem Kartenlabor.
* [Babylon.js](../babylon.js) unter [Apache 2.0](../Babylon-License.md), siehe [NOTICE](../Babylon-NOTICE.md). Gemeinsame Ressourcen sind u. a. `../kartenlabor06a/camera.js`, `grain.png` aus demselben Ordner, `../kartenlabor05/atlas.jpg`, `../spiel/zone/`, `../spiel/perimeter.js` und `../spiel/world.css`. Für Spielmedien gelten die bisherigen Rechte.
