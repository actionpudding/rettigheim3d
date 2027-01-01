# Rettigheim 3D · V0.105

[Spielen](https://actionpudding.github.io/rettigheim3d/spiel105/) · [Testmodus](https://actionpudding.github.io/rettigheim3d/spiel105/?test=1) · [Wegenetz](wege.svg) · [Änderungen](CHANGELOG.md) · [Testbericht](TESTS.md)

Die Version läuft als statische Website. V0.103 bleibt in [spiel](../spiel/) und dient auch als Quelle für unveränderte Medien und die Quarantänezone. Das Repository als Ganzes bereitstellen, damit die relativen Pfade funktionieren. Lokal im Repository `python -m http.server 8071` starten und [spiel104](http://127.0.0.1:8071/spiel105/) öffnen.

## Ego spielen

Im Spiel **EGO** neben ISO und OBEN antippen. Im Testlabor **Test → Ego** wählen. Für reguläre W6-Züge im Labor die voreingestellte freie Testbewegung abschalten. Die Spielanleitung hat einen neuen Reiter **Ego**.

* Mit einem Finger die Umgebung verschieben. Weder Loslassen noch eine Kurve dreht die Blickrichtung weiter. Ein zweiter Finger unterbricht die Blickgeste.
* Nach dem Würfeln auf ein grünes Feld, sein Schild oder einen der Richtungspfeile unten tippen. Die Pfeile zeigen alle direkten Nachbarfelder relativ zur Blickrichtung, auch hinter der Kamera. Bei ausgeblendeten Nummern erscheint die ungefähre Entfernung.
* **BP** zeigt die übrigen Bewegungspunkte. Jede abgeschlossene Straßenverbindung kostet einen Punkt. Ein ferneres Ziel führt nur bis zur nächsten Entscheidung. An einer Kreuzung, einem Gebäude oder einem Fundort erneut wählen. **Anhalten** beendet die Bewegung unter Verzicht auf Restpunkte. Für Gebäude anschließend die Aktionstaste benutzen.
* **ISO**, **OBEN** und **2D** wechseln die Darstellung. In den 3D-Einstellungen lässt sich der automatische Perspektivwechsel wieder einschalten. Das Spiel speichert die letzte Ansicht und die 2D-Auswahl im Schlüssel `rettigheim3d-v105-view`. Im Testmodus gilt die Auswahl nur für die Sitzung.
* Bei Nacht die Taschenlampe im Inventar ausrüsten. Der Lichtkegel folgt der Blickrichtung.

## Aufbau der Ego-Ansicht

1. `src/movement/street.js` nutzt Routenplan, Eingabesperre und Einzelschritt aus `walk.js` und `move.js`. Die Kamera meldet nur Ankunft oder Abbruch. Der Spielkern validiert Besitzer, Phase, Punkte und Nachbarschaft vor und nach der Fahrt. Bei einem regulären Treffer auf einen Zombie bleibt die ausstehende Ankunft in `campaign.streetArrival105` gespeichert. Einzel- und Gemeinschaftskampf melden die Auflösung zurück, damit auch am letzten Punkt ein fälliges Ereignis stattfinden kann.
2. `src/renderer/bridge.js` liefert die Nachbarn und den Zustand an das Kartenfenster. `bridge.js` verwaltet die Ansichtsauswahl. `renderer/hud.js` und `testing.js` binden die Schalter und Testdiagnose ein.
3. `renderer/streetCamera.js` steuert eine Babylon FreeCamera ohne Standard-Inputs. Die Orbitkamera aus 06a bleibt erhalten. Die Kamera interpoliert entlang der Linien aus `BOARD.paths` in 380–720 ms, bei reduzierter Bewegung ohne Fahrt. Höhe aus dem triangulierten Geländemodell plus Straßenauflage und 1,70 m. Die einzige seitliche Korrektur liegt auf 199–309. Hier schneidet die Straßenachse eine Fassade. Die Kamera weicht bis zu einen Meter innerhalb der 5,5 m breiten Fahrbahn aus und erreicht beide unveränderten Feldmitten.
4. `renderer/streetLayer.js` erzeugt eine gemeinsame, tiefengeprüfte Geometrie im Umkreis von 155 m. Die Außenkante liegt bei 77,5 % Fahrbahndurchmesser. Nahe Felder verwenden 36, fernere 20 Segmente. Beschriftungen und Trefferflächen sind separat. `tools/sightlines.py` erzeugt `geo/sightlines.js` aus Straßen und LoD2-Wänden, damit Schilder hinter Fassaden entfallen. Sichtlinien bis 105 m sind vorberechnet. Die Pfeile bleiben auch an verdeckten Kurven nutzbar.
5. `renderer/view.js` schaltet die aktive Figur in Ego aus und blendet Figuren jenseits von 160 m aus. `renderer/lighting.js` und die lokale Fassung von `renderer/environment.js` ergänzen Himmel und Taschenlampenkegel auf Untergrund, Fassaden und Dächern. Die vorhandenen Entfernungsstufen für Vegetation, Mauer und Trümmer bleiben aktiv.

## Wo Änderungen hingehören

| Pfad | Inhalt und Abhängigkeiten |
| --- | --- |
| `src/page.html`, `src/order.json` | HTML-Vorlage und Ausführungsreihenfolge der 130 JS-Quelldateien. Jeder Block erhält seinen eigenen klassischen Script-Kontext im Dokument. |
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

Reguläre Sitzungen kopieren beim ersten Aufruf fehlende Schlüssel aus `rettigheim3d-v104-` (V0.104), `rettigheim3d-v100-` (V0.103) oder älteren Formaten in `rettigheim3d-v105-`. Das funktioniert im selben Browserprofil auf derselben Origin mit verfügbarem localStorage. Die ältere Version bleibt unabhängig. Eine spätere Synchronisierung findet nicht statt. Position und Restschritte bleiben beim Fortsetzen erhalten, mögliche Ziele folgen dem neuen Netz. Die Kartenoptionen liegen unter `rettigheim3d-v105-map`. Im Testmodus verwendet `src/storage/session.js` einen flüchtigen Speicher.

### Wegenetz bearbeiten und bauen

In `geo/fields.json` stehen die Weltkoordinaten pro Feld-ID. `paths.json` enthält Straßenlinien mit den Schlüsseln `kleinereID-größereID` und den Stützpunkten in dieser Richtung. Daraus entstehen beide Nachbarschaften. `profiles.json` enthält Fahrbahnbreite und Richtung, `anchors.json` Gebäudeanker. `coords.json`, `svg.json`, `transform.json` und `paper.svg` dienen der 2D-Projektion. `removed.json` bewahrt alte Zuordnungen. `ids.json` reserviert die neuen IDs anhand gerundeter Positionen. Bei einer Verlegung die bisherige ID gezielt mitführen.

Nach Quelländerungen in diesem Verzeichnis `python -B tools/build.py` ausführen. Dafür genügt Python 3. Die erzeugten Dateien `index.html`, `catalog.js`, `board.js` und `geo/network.js` mit einchecken. Der Build prüft Modulzuordnung, Feldschlüssel und Endpunkte. Die Bündel halten die Anzahl der Browseranfragen klein.

Nur zur **Neuberechnung** der Geodaten mit NumPy und Shapely 2.1 zuerst `python -B tools/network.py` ausführen. Das überschreibt erzeugte Geodateien aus V0.103, der alten Papierkarte, der Mauerlinie und `../kartenlabor/rettigheim-osm.json.gz`. Danach `python -B tools/sightlines.py` für Sichtlinien und Wandabstände ausführen. Anschließend Build, `python -B tools/map.py` für die Übersicht und die [Tests](TESTS.md) ausführen. Die Generatoren laufen ausschließlich in der Entwicklung.

### Quellen und Lizenzen

* Gelände und Gebäude aus [Kartenlabor 06a](../kartenlabor06a/README.md) und [V0.103](../spiel/README.md). Datenquelle [LGL Baden-Württemberg](https://www.lgl-bw.de/), [dl-de/by-2-0](https://www.govdata.de/dl-de/by-2-0), geändert. Spielorte, Feldabstände, Zerstörungen und Mauer sind Spielgestaltung.
* Straßen und davon abgeleitetes Wegenetz © [OpenStreetMap-Mitwirkende](https://www.openstreetmap.org/copyright), [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Die Breiten verwenden OSM-Angaben oder die Breitenannahmen nach Straßenklasse aus dem Kartenlabor.
* [Babylon.js](../babylon.js) unter [Apache 2.0](../Babylon-License.md), siehe [NOTICE](../Babylon-NOTICE.md). Gemeinsame Ressourcen sind u. a. `../kartenlabor06a/camera.js`, `grain.png` aus demselben Ordner, `../kartenlabor05/atlas.jpg`, `../spiel/zone/`, `../spiel/perimeter.js` und `../spiel/world.css`. Für Spielmedien gelten die bisherigen Rechte.
