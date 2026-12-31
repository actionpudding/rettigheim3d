# Kartenlabor 02 – Höhenrelief

Eigenständige Weiterentwicklung; Kartenlabor 01 und Hauptspiel bleiben unverändert.

## Daten
- Gebäudegrundrisse, Straßen, Landnutzung: bestehender unveränderter OSM-Snapshot aus ../kartenlabor/ (© OpenStreetMap-Mitwirkende, ODbL, https://www.openstreetmap.org/copyright).
- Höhen: Copernicus DEM 2021 GLO-90 (90 m Quellauflösung), über Open-Meteo Elevation API, Abruf 31.12.2026. 10 × 10 Stichproben auf 2.5 × 2.5 km, Schrittweite 277.78 m. Gelände bilinear interpoliert und für die Darstellung in 25-m-Zellen tesselliert. Das Raster ist eine grobe Annäherung, kein amtliches DGM1; DEM kann Oberflächenobjekte enthalten. Stichproben 125–227 m, keine künstliche Höhenübertreibung. Höhenbezug für die Szene: 140 m abgezogen.
- Attribution: Copernicus programme, via Open-Meteo, https://open-meteo.com/en/docs/elevation-api ; DOI https://doi.org/10.5270/ESA-c5d3d65 ; CC BY 4.0 https://creativecommons.org/licenses/by/4.0/ . Änderungen: Abtastung, Interpolation, Umrechnung in Szenenkoordinaten, grafische Darstellung.
- Landesamt für Geoinformation und Landentwicklung: LoD2/DGM1 im Open GeoData Portal https://opengeodata.lgl-bw.de/ . Erster Downloadversuch der LoD2-Kachel 477-5454 nicht erfolgreich (Verbindungsabbruch). Noch keine LoD2-Geometrie oder DGM1-Daten integriert. Gebäudehöhen und Dachformen bleiben geschätzt.

## Bedienung
„Relief“ wechselt zwischen echter Höhenannäherung und ebener Vergleichskarte, Kameraposition bleibt erhalten. Straßen werden abschnittsweise entlang des Geländes geführt, Gebäudegrundlagen angepasst. Landnutzung wird für iPhone-Performance im Geländeraster farblich approximiert.

## Test
Code-Test mit 1.966 Gebäuden, 306 Wegabschnitten aus dem gespeicherten OSM-Snapshot, Höhenbereich und Relief-Umschaltung. Echter iPhone-Test steht aus.
