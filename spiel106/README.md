# Rettigheim 3D · V0.106

[Spielen](https://actionpudding.github.io/rettigheim3d/spiel106/) · [Testmodus](https://actionpudding.github.io/rettigheim3d/spiel106/?test=1) · [Wegenetz](wege.svg) · [Änderungen](CHANGELOG.md) · [Testbericht](TESTS.md)

Die Version läuft als statische Website. V0.103 bleibt in [spiel](../spiel/) und dient auch als Quelle für unveränderte Medien und die Quarantänezone. Das Repository als Ganzes bereitstellen, damit die relativen Pfade funktionieren. Lokal im Repository `python -m http.server 8076` starten und [spiel106](http://127.0.0.1:8076/spiel106/) öffnen.

## Neuerungen in V0.106

Die [Kontrollkarte](wege.svg) zeigt die 318 übernommenen Felder in Gold und die 361 zusätzlichen normalen Felder in Türkis. Beim Laden einer älteren Partie bleiben Position, Restpunkte und bisherige Orte erhalten. Die nächste Bewegung verwendet das feinere Netz. Die Auswirkungen auf Reisezeiten sind im [Testbericht](TESTS.md) berechnet.

### 360°-Himmel

`renderer/sky.js` zeichnet eine mitgeführte Skybox mit zwölf Dreiecken in beiden Babylon-Kameras. Ein Richtungsvektor pro Bildpunkt vermeidet sichtbare Würfelkanten. Die Wolken verwenden vier Abtastungen einer wiederholbaren 128 × 128 Zufallstextur. Auch die Sterne greifen auf diese Textur zu. Horizont, Zenit, Sonnenstand, Mond und Sterne folgen den Spielminuten von 06:00 bis Mitternacht. Zwischen Spielzeitschritten wird über 1,25 Sekunden interpoliert. Die Himmelsbahn ist für das Spiel gestaltet und keine astronomische Berechnung für ein konkretes Datum.

Bei ruhender Ego-Kamera mit sichtbarem Himmel werden höchstens vier zusätzliche Bilder pro Sekunde für den Wolkenzug angefordert, im Sparmodus zwei. Bei verdeckter Karte und in 2D pausiert das Rendering. Bei reduzierter Bewegung bleiben die Wolken stehen und die Uhrzeit wird sofort übernommen. Die ISO-Kamera ist wie bisher nach unten gerichtet. Hier sieht man den Himmel vor allem am Kartenrand. In Ego lässt er sich durch Hochschauen rundum betrachten.

### Hausdetails und Herkunft

**Alle ergänzten Bauteile, Texturen, Materialzustände und Lichtwirkungen sind gestalterische Annahmen.** Sie erlauben keine Rückschlüsse auf reale Eingänge, Zustand oder Ausstattung. Die 1.606 Gebäude, darunter St. Nikolaus, verwenden weiterhin die unveränderten LoD2-Dreiecke und Höhen aus `../spiel/zone/rettigheim.bin` sowie die vorhandene UV-Zuordnung aus `surfaces.bin`.

* `tools/materials.py` führt den prozeduralen Atlas aus Kartenlabor 05 fort. Zwei gemeinsame Texturen unter `assets/` enthalten Grundfarben und Oberflächennormalen. Sie bilden unter anderem Fenster, teilweise geschlossene Rollläden, Eingangstüren, segmentierte Garagentore, Ziegel, Putz und Alterung ab.
* `tools/architecture.py` ordnet die Dreiecke anhand der bestehenden Gebäudegruppen aus 06a zu. Fensterbänke folgen den Fensterachsen des Atlas. Wohnfassaden mit ausreichendem Platz erhalten Stufen und Vordächer, einzelne Obergeschosse Balkone. Überstände, Rinnen und Fallrohre folgen geeigneten Traufen. Größere geneigte Wohnhausdächer können einen Schornstein tragen. Der Generator prüft Abstand zum Laufwegenetz und zu benachbarten Gebäudehüllen. Das Kirchenmotiv bleibt separat.
* `renderer/architecture.js` lädt `assets/details.gz` nach dem Aufbau der Karte. 37.309 optionale Teile sind kompakt beschrieben. Ein räumliches Raster wählt aus den umliegenden Zellen die sichtbare Entfernungsstufe. Alle aktiven Teile verwenden ein gemeinsames Babylon-Thin-Instance-Modell.

| Kameraabstand zum Bauteil | Darstellung |
| --- | --- |
| bis 40 m | Normal Map mit weichem Auslauf ab 27 m, Fensterbänke, Stufen, Stützen, Rohrschellen und Geländerstäbe zusätzlich zu den größeren Bauteilen |
| über 40 bis 120 m | größere Bauteile wie Überstände, Rinnen, Rohre, Vordächer, Balkonkörper und Schornsteine sowie Atlas mit Mipmaps |
| über 120 m | LoD2-Flächen mit kontrastärmeren Materialien, in der Ferne Übergang zur Gebäudefarbe |

### Wegenetz

`geo/chains.json` ordnet jeder bisherigen Verbindung die Felder in Laufrichtung zu. `tools/distance.py` schneidet jeden Straßenabschnitt an den Grenzen und Diagonalen der DGM-Dreiecke. Die Strecke ergibt sich aus der Summe der räumlichen Teilstrecken. `tools/network.py` zerlegt jede alte Straße in gleich lange Abschnitte von höchstens 25 m. Alle Kurvenstützpunkte und alten Kreuzungen bleiben erhalten. Es gibt keine neue Querverbindung. Neue IDs von 861 bis 1221 sind in `geo/ids.json` reserviert.

Der vorhandene, durch den offenen Durchlass erreichbare Weg zu 016 und 015 gehört zum Spielgebiet. Das neue Feld 1164 liegt auf dieser Straße außerhalb der Mauer. Die beiden nicht spielbaren Trümmerzonen und der Geländerand bleiben frei. Siehe die [Dokumentation zum Durchlass](../spiel/README.md).

## Ego spielen

Im Spiel **EGO** neben ISO und OBEN antippen. Im Testlabor **Test → Ego** wählen. Für reguläre W6-Züge im Labor die voreingestellte freie Testbewegung abschalten. Die Spielanleitung hat einen neuen Reiter **Ego**.

* Mit einem Finger die Umgebung verschieben. Weder Loslassen noch eine Kurve dreht die Blickrichtung weiter. Ein zweiter Finger unterbricht die Blickgeste.
* Nach dem Würfeln auf ein grünes Feld, sein Schild oder einen der Richtungspfeile unten tippen. Die Pfeile zeigen alle direkten Nachbarfelder relativ zur Blickrichtung, auch hinter der Kamera. Bei ausgeblendeten Nummern erscheint die ungefähre Entfernung.
* **BP** zeigt die übrigen Bewegungspunkte. Jede abgeschlossene Straßenverbindung kostet einen Punkt. Ein ferneres Ziel führt nur bis zur nächsten Entscheidung. An einer Kreuzung, einem Gebäude oder einem Fundort erneut wählen. **Anhalten** beendet die Bewegung unter Verzicht auf Restpunkte. Für Gebäude anschließend die Aktionstaste benutzen.
* **ISO**, **OBEN** und **2D** wechseln die Darstellung. In den 3D-Einstellungen lässt sich der automatische Perspektivwechsel wieder einschalten. Das Spiel speichert die letzte Ansicht und die 2D-Auswahl im Schlüssel `rettigheim3d-v106-view`. Im Testmodus gilt die Auswahl nur für die Sitzung.
* Bei Nacht die Taschenlampe im Inventar ausrüsten. Der Lichtkegel folgt der Blickrichtung.

## Aufbau der Ego-Ansicht

1. `src/movement/street.js` nutzt Routenplan, Eingabesperre und Einzelschritt aus `walk.js` und `move.js`. Die Kamera meldet nur Ankunft oder Abbruch. Der Spielkern validiert Besitzer, Phase, Punkte und Nachbarschaft vor und nach der Fahrt. Bei einem regulären Treffer auf einen Zombie bleibt die ausstehende Ankunft in `campaign.streetArrival105` gespeichert. Einzel- und Gemeinschaftskampf melden die Auflösung zurück, damit auch am letzten Punkt ein fälliges Ereignis stattfinden kann.
2. `src/renderer/bridge.js` liefert die Nachbarn und den Zustand an das Kartenfenster. `bridge.js` verwaltet die Ansichtsauswahl. `renderer/hud.js` und `testing.js` binden die Schalter und Testdiagnose ein.
3. `renderer/streetCamera.js` steuert eine Babylon FreeCamera ohne Standard-Inputs. Die Orbitkamera aus 06a bleibt erhalten. Die Kamera interpoliert entlang der Linien aus `BOARD.paths` in 380–720 ms, bei reduzierter Bewegung ohne Fahrt. Höhe aus dem triangulierten Geländemodell plus Straßenauflage und 1,70 m. Die einzige seitliche Korrektur liegt auf 309–1086 der bisherigen Verbindung 199–309. Hier schneidet die Straßenachse eine Fassade. Die Kamera weicht um bis zu einen Meter innerhalb der 5,5 m breiten Fahrbahn aus und erreicht beide unveränderten Feldmitten.
4. `renderer/streetLayer.js` erzeugt eine gemeinsame, tiefengeprüfte Geometrie im Umkreis von 155 m. Die Außenkante liegt bei 77,5 % Fahrbahndurchmesser. Nahe Felder verwenden 36, fernere 20 Segmente. Beschriftungen und Trefferflächen sind separat. `tools/sightlines.py` erzeugt `geo/sightlines.js` aus Straßen und LoD2-Wänden, damit Schilder hinter Fassaden entfallen. Sichtlinien bis 105 m sind vorberechnet. Die Pfeile bleiben auch an verdeckten Kurven nutzbar.
5. `renderer/view.js` schaltet die aktive Figur in Ego aus und blendet Figuren jenseits von 160 m aus. `renderer/lighting.js` und die lokale Fassung von `renderer/environment.js` ergänzen den Taschenlampenkegel auf Untergrund, Fassaden und Dächern. Die vorhandenen Entfernungsstufen für Vegetation, Mauer und Trümmer bleiben aktiv.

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

Reguläre Sitzungen kopieren beim ersten Aufruf fehlende Schlüssel aus `rettigheim3d-v105-` (V0.105), `rettigheim3d-v104-` (V0.104), `rettigheim3d-v100-` (V0.103) oder älteren Formaten in `rettigheim3d-v106-`. Das funktioniert im selben Browserprofil auf derselben Origin mit verfügbarem localStorage. Die ältere Version bleibt unabhängig. Eine spätere Synchronisierung findet nicht statt. Position und Restschritte bleiben beim Fortsetzen erhalten, mögliche Ziele folgen dem neuen Netz. Die Kartenoptionen liegen unter `rettigheim3d-v106-map`. Im Testmodus verwendet `src/storage/session.js` einen flüchtigen Speicher.

### Wegenetz bearbeiten und bauen

In `geo/fields.json` stehen die Weltkoordinaten pro Feld-ID. `paths.json` enthält Straßenlinien mit den Schlüsseln `kleinereID-größereID` und den Stützpunkten in dieser Richtung. Daraus entstehen beide Nachbarschaften. `profiles.json` enthält Fahrbahnbreite und Richtung, `anchors.json` Gebäudeanker. `coords.json`, `svg.json`, `transform.json` und `paper.svg` dienen der 2D-Projektion. `removed.json` bewahrt alte Zuordnungen. `ids.json` reserviert die neuen IDs anhand gerundeter Positionen. Bei einer Verlegung die bisherige ID gezielt mitführen.

Nach Quelländerungen in diesem Verzeichnis `python -B tools/build.py` ausführen. Dafür genügt Python 3. Die erzeugten Dateien `index.html`, `catalog.js`, `board.js` und `geo/network.js` mit einchecken. Der Build prüft Modulzuordnung, Feldschlüssel und Endpunkte. Die Bündel halten die Anzahl der Browseranfragen klein.

Für die vollständige Neuberechnung im Ordner `spiel106/` werden Python 3, NumPy, Shapely 2.1 und Pillow benötigt. Der Generator liest V0.105, den vorhandenen OSM-Ausschnitt, die LGL-Geländedaten und die bisherige Zone. Er schreibt ausschließlich in den neuen Versionsordner. Die ausgelieferte Version erfordert keine dieser Entwicklungsabhängigkeiten.

```sh
python -B tools/materials.py
python -B tools/architecture.py
python -B tools/network.py
python -B tools/sightlines.py
python -B tools/build.py
python -B tools/map.py
```

### Quellen und Lizenzen

* Gelände und Gebäude aus [Kartenlabor 06a](../kartenlabor06a/README.md) und [V0.103](../spiel/README.md). Datenquelle [LGL Baden-Württemberg](https://www.lgl-bw.de/), [dl-de/by-2-0](https://www.govdata.de/dl-de/by-2-0), geändert. Spielorte, Feldabstände, Zerstörungen und Mauer sind Spielgestaltung.
* Straßen und davon abgeleitetes Wegenetz © [OpenStreetMap-Mitwirkende](https://www.openstreetmap.org/copyright), [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Die Breiten verwenden OSM-Angaben oder die Breitenannahmen nach Straßenklasse aus dem Kartenlabor.
* [Babylon.js](../babylon.js) unter [Apache 2.0](../Babylon-License.md), siehe [NOTICE](../Babylon-NOTICE.md). Gemeinsame Ressourcen sind u. a. `../kartenlabor06a/camera.js`, `grain.png` aus demselben Ordner, `../spiel/zone/`, `../spiel/perimeter.js` und `../spiel/world.css`. Für Spielmedien gelten die bisherigen Rechte.
