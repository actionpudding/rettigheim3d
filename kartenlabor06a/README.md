# Kartenlabor 06a · Rettigheim

[Zur Testkarte](https://actionpudding.github.io/rettigheim3d/kartenlabor06a/)

Der Screenshot mit 589 × 1280 Pixeln liefert eine handgezeichnete
Schnittkante. Die innere Kontur der roten Striche wurde in region.py
angenähert und nach innen auf vollständige 8-m-Geländezellen gerundet.
Am nördlichen Feldweg 280252338 bleibt ein schmaler Korridor offen.
Die Auswahl ist keine amtliche Ortsgrenze. Ausfallstraßen und Feldwege
enden an der neuen Kante. Ihre Eignung als Fluchtwege ist ungeprüft.

| Aufbereitete Daten | 06 | 06a |
| --- | ---: | ---: |
| Gelände im Dreiecksnetz | 3,968 km² | 2,479 km² |
| Geländepunkte | 62.500 | 39.240 |
| Ganze Gebäude | 2.899 | 1.956 |
| Straßen und Wege mit Restlänge | 306 | 200 |
| Vegetation, Zäune und Lampen | 11.142 | 6.551 |

Die Laufzeit lädt eigene Dateien für LoD2, DGM, Farb- und UV-Zuordnungen,
Verkehrsflächen und Instanzen. Auch in den Boden- und Lichttexturen sind die
ausgeschnittenen Bildbereiche gelöscht. Das gemeinsame, ortsunabhängige
Fassadenatlasbild stammt aus 05. Die Geometrie aller verbliebenen Gebäude
ist unverändert. Gruppen werden vollständig übernommen oder verworfen.
Weder Geometrie noch Höhen der entfernten Bereiche werden zur Laufzeit geladen.

Start und Reset verwenden den Schwerpunkt der verbliebenen Gebäude bei
477956 m Ost und 5454041 m Nord in EPSG:25832. Der Zielpunkt bleibt im
Restgebiet. Kameraabstand von 28 m bis 3.000 m im Querformat, abhängig
vom Seitenverhältnis bis 4.400 m im Hochformat. Die Gesten aus 06 bleiben
erhalten. Übersicht und 3D-Ansicht orientieren sich am Ort.

## Erzeugung und Prüfung

Aus diesem Ordner mit Python, NumPy, Shapely 2.1.2 und Pillow
`python crop.py` ausführen. Die Datei groups.txt enthält die Startindizes
der ursprünglichen Wand- und Dachgruppen sowie eine Schlusszeile.
Optional mit mapbox-earcut 2.1.0 und `python groups.py /Pfad/zu/den/ZIPs`
aus den [beiden LoD2-Archiven](../kartenlabor03/README.md) reproduzierbar.
Das Skript vergleicht jedes Dreieck mit 03. Beim Zuschnitt lag kein
Gebäude auf der Schnittlinie.

- `python test_geodata.py` mit Node.js prüft die exportierten Daten.
  Alle 5.273 verbleibenden Mittelliniensegmente sind abgedeckt, davon
  30 mit 2 mm Toleranz nach dem Vereinigen auf einem Millimeterraster.
  Alle 765 im Ausgangsgebiet ausdrücklich mit addr:suburb=Rettigheim
  erfassten OSM-Gebäude bleiben im Ausschnitt. Ein weiteres OSM-Gebäude
  an der Ziegelstraße lag schon außerhalb der Südgrenze von 06.
- Im Repository-Stamm `python -m http.server 8071 --bind 127.0.0.1` starten.
  Im Ordner 06a mit Python-Playwright und Chromium unter /usr/bin/chromium
  test_camera.py, test_projection.py und test_extent.py ausführen.
  Touch-Gesten, Reset und 64 Projektionsprüfungen bestanden. Maximale
  Abweichung 0,057 CSS-Pixel. Übersicht im Hoch- und Querformat, Nacht-
  und Ebenenansicht geprüft. Kein Test auf einem physischen iPhone.

## Quellen

Datenquelle: LGL, [www.lgl-bw.de](https://www.lgl-bw.de/),
[dl-de/by-2-0](https://www.govdata.de/dl-de/by-2-0), geändert und zugeschnitten.
© [OpenStreetMap-Mitwirkende](https://www.openstreetmap.org/copyright),
[ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/), auch für die
abgeleiteten OSM-Daten. [Schätzungen, Gestaltung und Datenbasis aus 06](../kartenlabor06/README.md)
gelten weiter. Babylon.js gemäß [Apache 2.0](../Babylon-License.md).
