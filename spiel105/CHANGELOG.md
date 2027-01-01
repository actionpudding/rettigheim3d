# Rettigheim 3D V0.105 · Ego-Perspektive

Ausgangspunkt ist [V0.104, Commit 12878e8](https://github.com/actionpudding/rettigheim3d/tree/12878e8/spiel104). Sämtliche Änderungen liegen unter `spiel105/`.

* Neue Ego-Ansicht mit 1,70 m Augenhöhe, 360°-Rundumsicht und vertikaler Wischsteuerung. Keine automatische Drehung während des Laufens. Die eigene Figur wird ausgeblendet. Beim Spielerwechsel wechselt der Standort.
* Kurze Fahrten auf dem bestehenden Wegenetz. Grüne Markierungen, antippbare Schilder, Richtungspfeile und fortlaufende BP-Anzeige. Die Fahrt stoppt an Verzweigungen und Interaktionsorten. Mit **Anhalten** lassen sich verbleibende Punkte bewusst aufgeben.
* Dieselbe Prüfung pro Straßenabschnitt wie in V0.104. Kämpfe unterbrechen die Bewegung. Offene Straßenereignisse und NPC-Kontakte werden vor der Weiterfahrt geprüft. Gebäudeaktionen bleiben über die Aktionstaste verfügbar. Während einer abgebrochenen Fahrt wird kein Schritt verbucht.
* Bodenmarkierungen in Weltkoordinaten, graue inaktive Felder und größenunabhängige Trefferflächen. Feldnummern und Gebäudenamen folgen den bisherigen Einstellungen.
* Himmel je Tageszeit und gerichtete Beleuchtung mit ausgerüsteter Taschenlampe bei Nacht. Vorberechnete Sichtlinien und gemeinsame Geometrie für nahe Straßenmarkierungen.
* Eigene Ansichtspräferenz mit 2D, ISO, OBEN, EGO und Automatik. Getrennter Speicherbereich mit Übernahme von V0.104. Spielanleitung und isoliertes Testlabor erweitert.
* Die 318 Felder, 356 Verbindungen, Geodaten, Gebäudemodelle, Quarantänezone, Inhalte und Regelkonfiguration bleiben erhalten. Für die Kamera wurde der Verlauf entlang einer Fassade auf 199–309 korrigiert.

[Spiel und Architektur](README.md) · [Prüfungen und bekannte Einschränkungen](TESTS.md)
