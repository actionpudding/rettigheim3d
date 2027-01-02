# Rettigheim 3D · V0.107a

[Spielen](https://actionpudding.github.io/rettigheim3d/spiel107a/) · [Testlabor](https://actionpudding.github.io/rettigheim3d/spiel107a/?test=1) · [Änderungen](CHANGELOG.md) · [Testbericht](TESTS.md)

Die statische Version läuft im Repository unter `spiel107a/`. Für lokale Tests im Stammordner `python -m http.server 8077` starten und [das Spiel](http://127.0.0.1:8077/spiel107a/) öffnen. Der Ordner benötigt Babylon.js, Kamerasteuerung, Geodaten und vorhandene Spielmedien aus dem übrigen Repository.

## Spielen

Die Kamera beginnt in der Ego-Perspektive auf 1,70 m Augenhöhe. Wischen ändert nur den Blick. Nach dem Würfeln auf ein grünes Feld, sein Schild oder einen Richtungspfeil tippen. Eine abgeschlossene Verbindung kostet einen Punkt. Kreuzungen, Funde und Begegnungen unterbrechen die Fahrt wie bisher.

Das **Kartensymbol** in der unteren Leiste öffnet die eigene Erkundungskarte. Ein Finger verschiebt sie, zwei Finger oder die Tasten + und − verändern den Maßstab. ◎ zentriert die eigene Position. **Zurück** setzt das Spiel fort. Ein Kartenaufruf während der Fahrt bricht nur den noch nicht abgeschlossenen Schritt ab. Bereits erreichte Felder und die dafür verbrauchten Punkte bleiben erhalten.

* Um jedes tatsächlich besuchte Feld wird ein Radius von 25 m aufgedeckt. Das reicht, um bei höchstens 25 m Feldabstand angrenzende Bereiche ohne Lücke zu verbinden. Die Umgebung enthält ein vereinfachtes Höhenbild aus dem Geländemodell. Nur Straßenstücke mit zwei bekannten Endpunkten erscheinen. Beschriftungen berücksichtigen die Kartenoptionen. Der türkis-weiße Punkt markiert die eigene Position.
* Namen und Ereignisse erscheinen nur an besuchten Orten. Die drei bereits im Spiel hinterlegten Gebäudeanker 000, 073 und 631 erlauben zusätzliche Gebäudeumrisse innerhalb des aufgedeckten Bereichs. Andere Gebäude werden über ihr Feld dargestellt. Die Karte gibt keine geschätzte Hauszuordnung als gesichert aus.
* Die Ansicht selbst kann weder ein Ziel wählen noch Erkundung hinzufügen. Die reguläre 3D-Welt zeigt weiterhin die Umgebung. Bei fehlendem WebGL ist ein erneuter Ladeversuch möglich. Die vollständige 2D-Karte wird dabei nicht freigeschaltet.
* **Einstellungen → Musik & Lautstärke** bietet einen Musikregler, „Musik aus“ und optional die bisherige Situationsmusik. Die Tonfreigabe erfolgt durch eine Benutzerinteraktion. Die Musik pausiert bei ausgeblendeter Seite. Eingesprochene Texte und Szenen senken den Hintergrundpegel. Die bisherigen Endsequenzen mit eigenen Tonspuren bleiben erhalten.

## Testlabor

Über **Test** im Hauptmenü eine eigene Sitzung starten. Die voreingestellte freie Bewegung für normale W6-Abläufe abschalten. Im laufenden Labor **Test → Weißmodell** oder das Zahnrad in der 3D-Ansicht verwenden. In Ego, ISO und Draufsicht bleibt der Schalter ohne Neuladen wirksam. Die 2D-Referenz des alten Spielbretts ist separat über das Labor erreichbar. Das Kartensymbol zeigt die temporäre Karte der aktuellen Testfigur. Start und tatsächlich betretene Felder decken jeweils 25 m auf. Bei einem Sprung wird nur das Ziel hinzugefügt. Neuladen oder Verlassen des Testlabors verwirft alle Testbesuche.

## Speicherung und Schnittstellen

* `src/movement/exploration.js` verwaltet `player.visited107` als Liste eindeutiger Feldnummern. Der Start, abgeschlossene Einzelschritte, tatsächlich genutzte Fluchtwege und Respawn rufen `Exploration.visit` oder `restore` auf. Die Spielstandverwaltung speichert die Liste zusammen mit der Figur. Es gibt keine gemeinsame globale Erkundung.
* `src/storage/` kopiert fehlende Schlüssel beim ersten Start aus dem jüngsten verfügbaren Versionsbereich einschließlich V0.107 nach `rettigheim3d-v107a-`. Alte Partien ohne Besuchsliste starten mit der zuletzt gespeicherten Position je Spieler. Frühere Wege lassen sich nicht zuverlässig rekonstruieren. Der alte Speicher bleibt unabhängig. Die Migration erfordert dasselbe Browserprofil, dieselbe Origin und verfügbaren Speicher. Bei Tests ersetzt ein flüchtiger Speicher den lokalen Speicher.
* `ui/exploration.js` zeichnet ausschließlich den aktuellen Kartenausschnitt auf ein separates Canvas. `ui/exploration.css` enthält die mobilen Bedienelemente und Safe Areas. `bridge.js` trennt das Kartensymbol von der 2D-Testansicht. `src/renderer/bridge.js` veröffentlicht den Spielzustand und das Testkennzeichen. `renderer/hud.js` begrenzt die reguläre Kamerawahl auf Ego. `renderer/streetCamera.js` und der Bewegungsgraph bleiben unverändert.
* `renderer/environment.js`, `architecture.js`, `perimeter.js` und `sky.js` verwenden den Shaderparameter `clay`. Die Originalmaterialien bleiben zugewiesen. Nur der Beleuchtungsanteil einschließlich der weichen vorab berechneten Schatten bleibt auf den weißen Flächen. Das Umschalten erfordert keine Kopien der Texturen. Spielfiguren und Markierungen verwenden getrennte Materialien.
* `tools/architecture.py` ordnet die LoD2-Dreiecke den 1.606 Gebäuden zu. Zusammenhängende Flächenteile werden in die lokale Wandebene projiziert. Der Generator prüft die komplette Öffnung mit Rand, Nachbargebäuden, Gelände und Abstand zum Wegenetz. Er verwirft ungeeignete Positionen. Häuser erhalten eine Geschosshöhe zwischen 2,78 und 3,35 m. Giebelfenster folgen der jeweiligen Firstposition. An engen oder unsicheren Wänden können Öffnungen fehlen.
* `assets/details.gz` enthält 16 Byte pro Bauteil vor Komprimierung. Gemeinsamer Texturatlas und Thin Instances, feine Bauteile bis 40 m, größere bis 120 m. Danach verbleiben die ursprünglichen Hausflächen mit vereinfachtem Material. `renderer/plinth.js` lädt die zusätzlichen Sockel in ein gemeinsames Mesh. `tools/contact.py` erzeugt diese Sockel an den Geländedreiecken sowie eine Beleuchtungsmaske mit ergänzter Kontaktverschattung. Diese Ergänzungen und alle Fassadendetails sind gestalterische Annahmen.
* `src/assets/pulse.js` streamt die bereitgestellte Datei über ein Audioelement und einen Web-Audio-GainNode. `src/assets/music.js` verwaltet Freigabe, Einstellungen und Situationen. Bei nicht verfügbarer Datei wird ein Fehler im Audiodialog angezeigt. Es gibt keinen automatischen Musikaustausch.
* Spielinhalte und Regeln sind weiterhin in `src/data/`, `src/config/`, `src/turns/`, `src/movement/`, `src/combat/`, `src/missions/` und den übrigen Fachmodulen organisiert. Details zur gemeinsamen Architektur sind in [V0.106](../spiel106/README.md) dokumentiert.

## Erzeugen der statischen Dateien

Für Änderungen an den Quellmodulen in `src/` genügt `python -B tools/build.py` aus diesem Ordner. Der Build prüft die Reihenfolge in `src/order.json` und erstellt `index.html`, `catalog.js`, `board.js` und `geo/network.js`. Die übrigen Browserdateien sind direkt nutzbar. Es ist kein zusätzlicher Serverdienst erforderlich.

Mit Python, NumPy, Shapely 2.1 und Pillow können die neuen Geometrie- und Beleuchtungsdaten aus den Bestandsdaten erneut erzeugt werden.

```sh
python -B tools/architecture.py
python -B tools/contact.py
python -B tools/contours.py
python -B tools/build.py
```

## Quellen und Rechte

* Gelände und Gebäude aus [Kartenlabor 06a](../kartenlabor06a/README.md) und [V0.103](../spiel/README.md). Datenquelle [LGL Baden-Württemberg](https://www.lgl-bw.de/), [dl-de/by-2-0](https://www.govdata.de/dl-de/by-2-0), geändert. Fundamente, Öffnungen und Zustandsdetails sind keine amtlichen Gebäudemerkmale.
* Straßen und davon abgeleitetes Wegenetz © [OpenStreetMap-Mitwirkende](https://www.openstreetmap.org/copyright), [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Breiten aus OSM oder Annahmen des Kartenlabors.
* [Babylon.js](../babylon.js) unter [Apache 2.0](../Babylon-License.md), siehe [NOTICE](../Babylon-NOTICE.md).
* „Restrained Pulse.mp3“ stammt unverändert aus dem Upload in Commit `b654577`. Eine gesonderte Lizenz zur Weiterverwendung der Musik ist hier nicht ausgewiesen. Für die bisherigen Medien gelten die jeweiligen Rechte.
