# Kartenlabor 06 · Straßen und Freiflächen

[Zur Karte](https://actionpudding.github.io/rettigheim3d/kartenlabor06/).
Zum lokalen Test im Repository-Stamm `python -m http.server 8071 --bind 127.0.0.1`
ausführen und [Kartenlabor 06](http://127.0.0.1:8071/kartenlabor06/) öffnen.
Unter **Daten** liegen der Sprung zu St. Nikolaus und der Sparmodus. Die
Kamerasteuerung ist bytegleich mit 05. Die Bedienleiste und der Quellenhinweis
teilen sich einen flexiblen Bereich mit getrennten Zeilen und Abstand zum
Displayrand. Unter 501 CSS-Pixeln stehen die Tasten in zwei Reihen.

![Ortsansicht](docs/ort.png)

## Herkunft und Genauigkeit

Datenquelle: LGL, [www.lgl-bw.de](https://www.lgl-bw.de/),
[dl-de/by-2-0](https://www.govdata.de/dl-de/by-2-0), geändert.
[LoD2 und DGM1 mit Archivlinks und Bearbeitung](../kartenlabor03/README.md).
Die Karte verwendet unverändert die Geometrie in
`../kartenlabor03/rettigheim.bin` und die [geschätzten Fassaden aus 05](../kartenlabor05/README.md).
Die Vergleichsansicht „Eben“ versetzt die Gebäude wie bisher auf Nullhöhe.
© [OpenStreetMap-Mitwirkende](https://www.openstreetmap.org/copyright),
[ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Die aus OSM
abgeleiteten Geodaten stehen ebenfalls unter ODbL 1.0. Grundlage ist
`../kartenlabor/rettigheim-osm.json.gz`. Babylon.js gemäß
[Apache 2.0](../Babylon-License.md) und [NOTICE](../Babylon-NOTICE.md).

**Die Landschaft ist eine Modellierung. Grundstücksgrenzen und Ausstattungen
lassen sich daraus nicht ablesen.**

- Die 306 Straßen- und Wegachsen behalten Projektion, Stützpunkte, Unterteilung
  und Ausschnitt von 05. Übernommen werden auch die Breitenregeln. Neu sind
  vereinigte Straßenflächen und Anschlüsse auf dem Dreiecksraster des Geländes.
  Asphalt, 1,50 m breite Gehwegbereiche und 23 cm breite Bordstreifen sind
  schematisch. Vorhandene sidewalk-Angaben werden berücksichtigt. An
  ausgewählten Straßenklassen ohne Angabe werden beide Seiten angenommen.
- Der Ausschnitt enthält acht als driveway markierte OSM-Wege.
  Zusätzlich modelliert das Skript 1.336 Gartenflächen und 1.164 Zufahrten
  mit Vorplätzen zwischen Gebäudegruppen und nahen Straßen. Rasen, Beete,
  Hecken und Zäune können von der tatsächlichen Nutzung abweichen. Flächen
  können sich überschneiden. Der OSM-Heckenverlauf fließt mit ein.
- Wälder, Obstwiesen, Felder, Weinberge und Grünflächen folgen verfügbaren
  geschlossenen OSM-Polygonen. Einzelbäume und Baumreihen liefern Kandidaten.
  Art, Höhe und ergänzende Positionen sind geschätzt. Die Platzierung prüft
  Kronenradien auch gegen Dächer, Straßen, Wege, Gehwege, Bordsteine und
  modellierte Zufahrten. Die Szene enthält 5.750 Bäume in drei Formen,
  1.214 Büsche, 2.379 Hecken- und 1.245 Zaunsegmente sowie 554 Laternen.
- Gebäude werfen vorberechnete Schatten auf den Boden. Dafür werden die
  Dreiecke anhand der Höhe über der jeweiligen Gebäudebasis entgegen der Sonnenrichtung
  versetzt und auf eine ebene Bezugsfläche projiziert. Hanglage und gegenseitige
  Verschattung sind vereinfacht. Die Laternen haben nachts leuchtende Köpfe
  und vorberechnete Lichtflecken. Sie erzeugen keine einzelnen Echtzeitlichter.

## Darstellung und Leistung

Die Karte nutzt den gemeinsamen Fassadenatlas von 05 mit vierfacher anisotroper
Filterung, gedämpften Farben und warmem Sonnenlicht. Zwei 2048er Texturen
enthalten Bodenfarben sowie Schatten, Nachtlicht und Kontaktabdunklung.
Der Shader ergänzt feine Körnung und Gehwegfugen. Gelände und Verkehrsflächen
bilden ein indiziertes Mesh. Babylon Thin Instances teilen die Geometrie pro
Objekttyp. Sichtbereich und Entfernung begrenzen die Instanzzahl. Ab 325 m
wechseln Bäume zu vereinfachten Kronen, ab 1.400 m entfallen sie.
Im Sparmodus liegen diese Grenzen bei 160 und 800 m. Die Renderauflösung
sinkt auf zwei Drittel pro Achse. Feste Schatten und Lichtflecken können
auch nach dem Ausblenden der Objekte sichtbar bleiben.

Chromium mit WebGL über ANGLE/SwiftShader, 844 × 390 Renderpixel.
Median von sieben Einzelbildern nach zwei Aufwärmbildern inklusive synchronem
Auslesen eines Pixels. Die Werte hängen stark von der Rechnerlast ab.

| Ansicht | Draw Calls 05 → 06 | 05 in ms | 06 in ms |
| --- | ---: | ---: | ---: |
| Ort | 13 → 4 | 433,5 | 436,3 |
| Kirche tagsüber | 12 → 11 | 522,1 | 241,3 |
| Kirche nachts | 12 → 11 | 311,7 | 339,2 |

Die Nachtansicht war in diesem Lauf trotz weniger Zeichenaufrufen langsamer.
Die Messung erlaubt keine Prognose zur Bildrate auf dem iPhone. Ein physischer
Safari-Test einschließlich Temperatur und Speicherverbrauch steht aus.

![Nachtansicht](docs/nacht.png)

## Reproduktion und Tests

Im Ordner kartenlabor06 mit Python, NumPy, Shapely 2.1.2 und Pillow erzeugt
`python prepare.py` die fünf mitgelieferten Landschaftsdateien neu. Der
Browser benötigt WebGL und für komprimierte Antworten gegebenenfalls
DecompressionStream. Die folgenden Tests liefen mit den fertigen Dateien.

- `python test_geodata.py` benötigt zusätzlich Node.js. Die Originalfunktionen
  aus 05 erzeugen 8.158 Mittelliniensegmente. Alle liegen in den exportierten
  Verkehrsflächen. 129 erforderten nach dem Vereinigen auf einem Millimeterraster
  die Prüftoleranz von 2 mm. Keine der 6.964 Baum- und Buschkronen schneidet
  die geprüften Gebäudeflächen oder Verkehrsflächen.
- `python ../kartenlabor03/test_model.py` bestätigt 2.899 Gebäude und 62.500
  Geländepunkte. Beide Versionen zeichnen 48.301 Wand- und 19.300 Dachdreiecke.
- Für die Browsertests werden der lokale Server, Python-Playwright und Chromium
  unter /usr/bin/chromium benötigt. `python test_render.py` vergleicht 05 und 06.
  `python test_camera.py` prüft die Touch-Gesten. `python test_projection.py`
  bestand 64 Wischprüfungen mit maximal 0,028 CSS-Pixeln Abweichung.
- `python test_ui.py` prüft Tag, Nacht, das Datenmenü, die Tasten und den
  Quellenabstand. Bestanden bei 320 × 568, 375 × 667, 390 × 844,
  568 × 320, 667 × 375, 844 × 390 und 932 × 430. Auch der gemeinsame
  Wechsel in Sparmodus, Nacht und Ebenenansicht gelang ohne Browserfehler.

![Hochformat mit Quellenzeile](docs/hochformat.png)
