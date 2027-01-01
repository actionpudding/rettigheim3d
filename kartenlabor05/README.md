# Kartenlabor 05 · Fassaden und Dächer

Im Repository-Stamm `python -m http.server 8071 --bind 127.0.0.1` starten und
[die Testkarte](http://127.0.0.1:8071/kartenlabor05/) öffnen. Unter **Daten → St. Nikolaus**
ist die Kirche direkt erreichbar. Die Tag-Taste wechselt zum Nachtbild. Die
Kamera aus 04a bleibt erhalten, einschließlich Doppeltippen und Zurücksetzen.

## Daten und Grenzen

Die Karte lädt weiterhin `../kartenlabor03/rettigheim.bin` und den OSM-Snapshot
aus Kartenlabor 01. [Datenquellen, Downloadlinks, Lizenzen und Höhenbezug](../kartenlabor03/README.md)
gelten weiter. Datenquelle: LGL, [www.lgl-bw.de](https://www.lgl-bw.de/),
[dl-de/by-2-0](https://www.govdata.de/dl-de/by-2-0), geändert. Für die Oberflächen
wurden die Gebäudefunktionen der LoD2-Kacheln 477/5452 und 477/5454 zusätzlich
ausgewertet. © [OpenStreetMap-Mitwirkende](https://www.openstreetmap.org/copyright),
ODbL. Babylon.js wie in 04a, [Apache 2.0](../Babylon-License.md).

**Alle Materialien, Farben und Fassadendetails sind gestalterische Schätzungen.**
Das gilt auch für Anzahl, Ausrichtung und Größe von Fenstern, Fensterläden,
Türen, Toren und Ziegeln sowie für die nächtliche Beleuchtung. Diese Gestaltung
ist keine amtliche Bestandsaufnahme. Auf unregelmäßigen Flächen können Muster
angeschnitten sein. Eingangswände werden nach Breite ausgewählt, ohne Prüfung
des Straßenzugangs. Die Karte eignet sich daher nicht zur Eingangssuche.

| Stil | Verwendete Endziffern von bldg:function | Objekte |
| --- | --- | ---: |
| Wohnen und Mischnutzung | 1010, 1123, 1312 | 1.248 |
| Garage | 2463 | 1.027 |
| Scheunenstil | 2723 | 312 |
| Gewerbestil | 2112, 2120, 2140, 2020 | 81 |
| Kirche | 3041 | 1 |
| Zurückhaltende Oberfläche ohne Nutzungsschätzung | übrige | 230 |

Die Zuordnung ist eine Darstellungsregel. Nur ausreichend breite und hohe
Flächen erhalten Öffnungen. Für St. Nikolaus wurden der OSM-Eintrag an der
Malscher Straße 12 (Wikidata Q2322089), die LoD2-Teilflächen und die
Kirchendarstellung in [game.js](../game.js) herangezogen. Heller Stein,
dunklere Turmeindeckung, Gesimse und Zifferblatt greifen diese Illustration
auf. Bogenfenster, Portal und Schallöffnungen sind frei gestaltet. Es lag
keine verifizierte Fotovorlage vor. Die vereinfachte amtliche Turmform bleibt
auch dort bestehen, wo die Illustration eine ausgeprägtere Spitze zeigt.

## Technik

- Beim Erzeugen der Oberflächendatei werden alle Float32-Eckpunkte der
  48.301 Wand- und 19.300 Dachdreiecke in Originalreihenfolge verglichen.
  Jede Abweichung bricht den regulären Build ab. Es entstehen keine neuen
  Gebäudepolygone. Im Vergleichsmodus „Eben“ gilt wie in 04a die Verschiebung
  auf Basishöhe null.
- `surfaces.bin` enthält pro Eckpunkt zwei normierte UInt16-Texturkoordinaten,
  danach pro Dreieck drei Farbbytes. Keine Ersatzgeometrie. Ein gemeinsamer
  2048 × 1024 JPEG-Atlas versorgt die beiden vorhandenen Gebäude-Meshes.
  Zusammen rund 1,74 MB zusätzliche Downloads. Als RGBA8 inklusive Mipmaps
  benötigt der Atlas rechnerisch rund 10,7 MiB, die zusätzlichen Float32-
  Vertexattribute rund 4,6 MiB, ohne CPU-Kopien und Treiberkosten.
- Material-LOD mit trilinear gefilterten Mipmaps. Bis 95 m volle Textur,
  bis 360 m stufenloser Übergang zur Gebäudefarbe. Danach bleibt die
  Geometrie dieselbe. Das spart separate Detailobjekte und Materialwechsel.
  Auch in der Ferne bleibt ein Texturzugriff im Shader. Nachts wird der
  Glaston bis 225 m warm aufgehellt, ohne zusätzliche Lichtquellen.
- Reproduktion im Verzeichnis kartenlabor05 mit Python, NumPy, Pillow und
  mapbox-earcut 2.1.0. Die Originalarchive gegen [die Prüfsummen](../kartenlabor03/sources.sha256)
  prüfen. Dann `python atlas.py` und `python surfaces.py /Pfad/zu/den/ZIPs`.
  Die fertigen Dateien liegen bei. Zum Anzeigen ist kein Python-Build nötig.

## Darstellung und Leistung

Testserver wie oben, Python-Playwright und Chromium unter /usr/bin/chromium.
`python test_render.py` vergleicht 05 und 04a mit identischer Kamera und
844 × 390 Renderpixeln. Die Aufnahmen liegen nach dem Lauf unter /tmp
(z. B. 05village.png, 05church.png, 05night.png). Der Test stoppt die
automatische Schleife und misst pro Ansicht nach zwei Aufwärmbildern den
Median von sieben Einzelbildern inklusive synchronisierendem Auslesen eines
Pixels. Die folgende Messung erfolgte mit ANGLE/SwiftShader vor der letzten
Formkorrektur der Schallöffnungen im Atlas.

| Ansicht | Draw Calls 04a / 05 | 04a (ms) | 05 (ms) |
| --- | ---: | ---: | ---: |
| Ort | 13 / 13 | 403,6 | 230,9 |
| St. Nikolaus am Tag | 12 / 12 | 392,3 | 320,3 |
| St. Nikolaus bei Nacht | 12 / 12 | 334,2 | 240,2 |

Die Softwaremessung schwankt mit der Systemlast und ist kein Nachweis
eines Geschwindigkeitsgewinns auf Mobilgeräten. Die Zahl der aktiven
Indizes blieb in allen Paaren gleich. Die Sichtprüfung zeigte verschieden
gedeckte Dächer in der Übersicht, Fensterläden und Dachstruktur im Nahbereich
sowie die Turmuhr bei Tag und warme Fenster bei Nacht. Auf iPhone Safari
stehen Bildrate, Speicherverbrauch und Langzeittest noch aus.

`python test_projection.py` bestand alle 64 Richtungsprüfungen in Hoch- und
Querformat einschließlich Layoutwechsel. Maximaler gemessener Fehler 0,028
CSS-Pixel. Sparmodus mit 260 × 563 und 563 × 260 Renderpixeln geprüft.
`python ../kartenlabor03/test_model.py` bestätigte 2.899 Gebäude und 62.500
Geländepunkte. `cmp camera.js ../kartenlabor04a/camera.js` bestätigt identische
Kamerasteuerung.

`python test_camera.py` bestand die Touch-Tests für Verschieben, Zoom,
Neigung, Drehung, Stillstand, Reset und Doppeltippen. Der abschließende
UI-Test öffnete über das Datenmenü die Kirche, wechselte zum Nachtmodus
und danach zur Ebenenansicht. Die Wandflächen behielten 144.903 Indizes.

![St. Nikolaus am Tag](docs/tag.png)
![St. Nikolaus bei Nacht](docs/nacht.png)
