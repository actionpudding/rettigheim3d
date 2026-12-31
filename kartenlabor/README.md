# Kartenlabor 01 – Rettigheim 3D

Eigenständige Testseite. Die übrigen Dateien des Spiels bleiben unverändert.

## Daten

`rettigheim-osm.json.gz` ist ein unveränderter, verlustfrei gzip-komprimierter Overpass-JSON-Snapshot vom 31.12.2026 (OSM-Datenstand 2026-12-31T19:39:48Z) für 49.232,8.686 bis 49.250,8.709 (S,W,N,E). 2.597 OSM-Elemente insgesamt; der Renderer zeigt 1.966 Gebäudegrundrisse und 306 Straßen-/Wegabschnitte. Enthält auch Landnutzung/Vegetation. Gebäudehöhen und Dachformen werden bei fehlenden OSM-Angaben angenähert; kein Höhenmodell. Gebäude-Relationen, Fassaden und Gebäudeinnenräume sind noch nicht berücksichtigt.

**© OpenStreetMap-Mitwirkende** – Daten verfügbar unter der Open Database License (ODbL): https://www.openstreetmap.org/copyright und https://opendatacommons.org/licenses/odbl/1-0/. Der Datensatz ist als eigenständige Datenbank getrennt vom Spielcode hinterlegt.

Abfrage: `[out:json][timeout:35];(way[building](49.232,8.686,49.250,8.709);way[highway](49.232,8.686,49.250,8.709);way[landuse](49.232,8.686,49.250,8.709);way[natural](49.232,8.686,49.250,8.709);node[natural=tree](49.232,8.686,49.250,8.709););out geom;`

## Start

`https://actionpudding.github.io/rettigheim3d/kartenlabor/` – lädt die gespeicherten Geodaten automatisch, ohne externe Geodaten-API; Babylon.js aus dem Hauptprojekt. Alternativer Canvas-Kompatibilitätsmodus für Browser ohne WebGL. Die Schaltfläche Daten erlaubt einen neuen Overpass-Abruf und lokalen JSON-Import/-Export.

Nächster Schritt: LGL BW LoD2-Gebäudemodelle und DGM, jeweils mit Quellen- und Lizenznachweis, danach Abstimmung der originalen Spielfelder.
