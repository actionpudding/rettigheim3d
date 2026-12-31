# Kartenlabor 03 · Rettigheim

Im Repository-Stamm mit `python -m http.server 8000` starten und
[die Testkarte](http://localhost:8000/kartenlabor03/) öffnen.
Die Babylon.js-Szene und die Bedienung basieren auf Kartenlabor 02.
WebGL und für gzip-kodierte Dateien DecompressionStream werden benötigt.
Die Testversion nutzt ausschließlich lokale Dateien und hat keinen Live-Import.

## Amtliche Ausgangsdaten

Datenquelle: LGL, [www.lgl-bw.de](https://www.lgl-bw.de/),
[dl-de/by-2-0](https://www.govdata.de/dl-de/by-2-0), geändert.
Landesamt für Geoinformation und Landentwicklung Baden-Württemberg,
[Open GeoData Portal](https://opengeodata.lgl-bw.de/). Abruf am 31.12.2026.
Die Archive enthalten den Lizenztext als GOVDATA-Datenlizenz_Deutschland.pdf.

| Kachel | Gebäude | Gelände |
| --- | --- | --- |
| 477/5452 | [LoD2 CityGML](https://opengeodata.lgl-bw.de/data/lod2/LoD2_32_477_5452_2_bw.zip) | [DGM1 XYZ](https://opengeodata.lgl-bw.de/data/dgm/dgm1_32_477_5452_2_bw.zip) |
| 477/5454 | [LoD2 CityGML](https://opengeodata.lgl-bw.de/data/lod2/LoD2_32_477_5454_2_bw.zip) | [DGM1 XYZ](https://opengeodata.lgl-bw.de/data/dgm/dgm1_32_477_5454_2_bw.zip) |

* Koordinaten in Metern, ETRS89 / UTM 32N (EPSG:25832), DHHN2016. Szenenursprung bei 478000 Ost, 5454300 Nord, 140 m über NHN. Norden entspricht +Z.
* LoD2-Ausgabe 2026, ALKIS-Stand 01.04.2025 laut INFO. 2.899 vollständig im Quadrat liegende Building-Objekte inklusive Nebengebäuden und Teilen der Umgebung. Keine administrative Ortsgrenze. Originalhöhen der Wand- und Dachpolygone, trianguliert mit Innenringen. LoD2 vereinfacht Dachformen. Farben sind frei gewählt. „Eben“ zieht den tiefsten Modellpunkt je Gebäude ab.
* DGM1 mit 1 m Rasterweite, Teilkacheln 2020 und 2022 laut Dateinamen. Je 8 × 8 Pixel werden gemittelt und die Mittelpunkte als Dreiecksnetz dargestellt. 250 × 250 Werte von 126,13 bis 200,08 m über NHN. Für die Darstellung liegt das Netz 35 cm tiefer. Straßen folgen interpolierten Höhen mit kleinem Abstand. Durch Glättung und unterschiedliche Datenstände können Lücken an Sockeln und Überdeckungen entstehen.
* Straßen, Bäume und Landnutzung aus dem lokalen Snapshot in ../kartenlabor/rettigheim-osm.json.gz, [© OpenStreetMap-Mitwirkende, ODbL](https://www.openstreetmap.org/copyright). Lokale lineare UTM-Näherung, schematische Breiten und Farben. Babylon.js aus dem Stammverzeichnis, Apache-2.0, siehe [Lizenz](../Babylon-License.md) und [NOTICE](../Babylon-NOTICE.md).

## Reproduktion

Die vier ZIP-Dateien unverändert in einem Ordner speichern. Dort mit
`sha256sum -c /Pfad/zu/kartenlabor03/sources.sha256` prüfen.
Das LGL kann die Dateien unter gleicher URL aktualisieren.
In einer Python-Umgebung mit NumPy und mapbox-earcut 2.1.0 im Verzeichnis
kartenlabor03 den Befehl `python build.py /Pfad/zum/Ordner` ausführen.
Die Laufzeitdatei rettigheim.bin enthält Little-Endian UInt32-Zähler
(Gebäude, Wanddreiecke, Dachdreiecke), dann Float32-Gelände von Süd nach Nord
und je Dreieck die Basishöhe und drei lokale XYZ-Punkte.

## Tests

`python test_model.py` prüft den mitgelieferten Stand auf Anzahl, Ausschnitt,
Höhenbereich sowie flache und geneigte Dachflächen. Bei einem neuen Datenstand
müssen die Referenzwerte erneut geprüft werden.

Chromium mit WebGL-Software-Rendering, Touch-Emulation und 844 × 390 CSS-Pixeln
getestet. Sichtprüfung der Startansicht und Bedienung von Daten, Sparmodus,
Karte, Ebene, 3D, Relief und Nacht. Ein Test auf iPhone Safari samt Gesten,
Displayaussparung und Bildrate steht aus.
