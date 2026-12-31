# Kartenlabor 04 · Kamerasteuerung

Im Repository-Stamm `python -m http.server 8071 --bind 127.0.0.1` ausführen und
[die Testkarte](http://127.0.0.1:8071/kartenlabor04/) öffnen.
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
im Ordner kartenlabor04 `python test_camera.py` ausführen. Der Test verwendet
Chromium-Touch-Ereignisse und kontrolliert Kamerawerte sowie die Toolbar.
Auf iPhone Safari zusätzlich Displayaussparungen, wechselnde Browserleisten,
Fingerwechsel und die Gesten bei maximalem Zoom prüfen.
