# Kartenlabor 04a · Kamerasteuerung

Im Repository-Stamm `python -m http.server 8071 --bind 127.0.0.1` ausführen und
[die Testkarte](http://127.0.0.1:8071/kartenlabor04a/) öffnen.
Die Testkarte lädt dieselbe Babylon.js-Version, dieselbe Binärdatei aus
Kartenlabor 03 und denselben OSM-Snapshot. [Datenquellen, Bearbeitung
und Lizenzen](../kartenlabor03/README.md) gelten unverändert.

## Bedienung

* Ein Finger verschiebt die Karte. Auch Ziehen mit der Maus funktioniert.
* Zwei Finger auseinander oder zusammen bewegen und um den Mittelpunkt drehen.
* Zwei Finger parallel nach oben ziehen für mehr Schrägsicht, nach unten für mehr Draufsicht.
* Doppeltippen zentriert den Geländepunkt und halbiert den Kameraabstand bis zur Nahgrenze.
* ↺ stellt die anfängliche 3D-Ansicht wieder her. Karte zeigt den Überblick.
* Plus, Minus und Mausrad ändern den Abstand.

Die Verschiebung wird aus Blickwinkel, Abstand und Bildschirmhöhe berechnet.
Der Zoom ist proportional zum Abstand. Bei direkter Berührung folgt die Karte
ohne Trägheit. Schwellen trennen Neigung und Drehung. Neue Berührungen
unterbrechen die 260 ms langen Übergänge. Bei reduzierter Bewegung entfallen
die Übergänge. Der Zielpunkt bleibt im Ausschnitt. Die Gesten verwenden die
Geländehöhe, keine Dachauswahl oder Gebäudekollision.

## Test

Mit laufendem Server, Python-Playwright und Chromium unter /usr/bin/chromium
im Ordner kartenlabor04a `python test_camera.py` ausführen. Der Test verwendet
Chromium-Touch-Ereignisse und kontrolliert Kamerawerte sowie die Toolbar.
Auf iPhone Safari zusätzlich Displayaussparungen, wechselnde Browserleisten,
Fingerwechsel und die Gesten bei maximalem Zoom prüfen.

## Diagnose und Änderungen gegenüber 04

Die Bildschirm-Y-Achse wächst nach unten. Die bisherige Rechnung verwendete
diesen Wert direkt als vertikale Kamerakoordinate. Bei fast senkrechter
Draufsicht wanderte ein Punkt bei 32 px Wischen nach unten rund 32 px nach
oben. Auch horizontale Gesten abseits der Bildmitte hatten einen falschen
Tiefenfaktor. Die Höhenänderung des Kameraziels beim Verschieben über Relief
verschob zudem den Bezugspunkt im Bild.

04a berechnet die Strahlen aus CSS-Koordinaten, Projektionsmatrix und
Kamerabasis für Start- und Zielpose. Die Differenz der Schnittpunkte mit
der horizontalen Ebene durch das ursprüngliche Kameraziel bestimmt die
Verschiebung. Eine Höhenkorrektur entlang des Zielstrahls gleicht den
Geländeverlauf aus. Die Suchgrenze von ±100 m deckt die Höhenspanne des
Ausschnitts ab. Die Begrenzung auf ±990 m bleibt aktiv. An dieser Grenze
endet das Verschieben. Dachpunkte können wegen ihrer Höhe von der
Interaktionsebene abweichen. Babylon-Eingaben sind explizit entfernt.
Ein parallel aktiver Babylon-Gestenhandler war in 04 nicht nachweisbar.

Die normale Drehung des emulierten Viewports allein ergab in 04 keine
messbare Stauchung über die Rundungsgenauigkeit hinaus. Reproduzierbar war
ein veralteter Renderpuffer nach einer Layoutänderung ohne Fenster-Resize.
Bei einer CSS-Fläche von 740 × 360 blieb er auf 844 × 390. Die horizontale
Bildskala wich dadurch um 5,016 % von der vertikalen ab. Ob genau dieser
Ablauf auf dem gemeldeten iPhone auftrat, ist offen. Die Schrägansicht
verkürzt vertikale Kanten auch bei korrekter perspektivischer Projektion.

04a beobachtet die Canvas-Fläche mit ResizeObserver und aktualisiert nach
Layout, Orientierung, Fenster- und Visual-Viewport-Wechsel im nächsten
Animationsframe Renderpuffer und Projektion. Standardmäßig wird ein
Renderpixel pro CSS-Pixel verwendet, im Sparmodus je Achse zwei Drittel.
Die Modellkoordinaten, Mesh-Erzeugung und Höhen sind unverändert.

## Messergebnisse

Mit laufendem Server im Ordner kartenlabor04a ausführen

- `python test_projection.py kartenlabor04` für die Vergleichsmessung
- `python test_projection.py` für den Regressionstest
- `python test_camera.py` für Chromium-Touch-Gesten

Chromium mit WebGL-Software-Rendering, emuliertem Mobilviewport und DPR 3.
Der Projektionstest verwendet synthetische Pointer-Ereignisse. Er bestimmt
den Ausgangspunkt mit einem Babylon-Picking-Ray und projiziert ihn nach
jedem Wisch von 32 CSS-Pixeln erneut auf den Bildschirm. Die Tabelle zeigt
den größten Abstand zum Sollpunkt über rechts, links, unten und oben.
Winkel sind im Bogenmaß angegeben.

| Drehung α | Neigung β | Radius (m) | Quer 844 × 390 (px) | Hoch 390 × 844 (px) |
| ---: | ---: | ---: | ---: | ---: |
| −π/4 | 0,94 | 732 | 0,014 | 0,028 |
| 0 | 0,035 | 120 | <0,001 | <0,001 |
| 1,8 | 0,70 | 1500 | 0,010 | 0,012 |
| −2,2 | 1,12 | 80 | 0,002 | 0,003 |

Alle 64 Wischprüfungen einschließlich Rückwechsel ins Querformat und
separater CSS-Größenänderung bestanden (Grenze 0,2 px). Die relative
Abweichung der Achsenskalierung aus Projektionsmatrix und CSS-Größe lag
unter 0,00001 %. Im Sparmodus betrug sie durch Rundung rund 0,059 %
bei 563 × 260 bzw. 260 × 563 Renderpixeln. Der Modelltest aus 03 bestätigte
2.899 Gebäude und 62.500 Geländepunkte. Ein physisches iPhone mit Safari
stand für den Test nicht zur Verfügung.

Auch der Touch-Test für Verschieben, Zoom, Drehung, Neigung, Stillstand,
Zurücksetzen, Doppeltippen und die Bedienleiste bestand.
