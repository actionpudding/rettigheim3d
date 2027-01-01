# V0.103 · Ortsgrenze und Trümmerzonen

- 3D-Daten auf 1,279 km² reduziert. Der neue Ausschnitt enthält 1.606 intakte Gebäude. Die vorherigen Kartendateien bleiben unverändert.
- Zwei unbespielbare Trümmerzonen, acht Ruinen und Schutt ergänzt. Die dem Gelände folgende Stahlwand trägt einen Maschendrahtaufsatz.
- Offener Durchlass bei 460–016. [Kontrollkarte](zuschnitt.svg) und [Konfliktbeschreibung](README.md#konflikt-mit-der-spielfeldverbindung).
- Fünf zusätzliche Instanzgruppen mit Entfernungsstufen. Vier Kameraziele im Testdialog ergänzt.
- Spielregeln, 157 Lauffelder, 180 Verbindungen, Feldgrößen, Kameragesten und reguläre Speicherstände wie in V0.102.

# V0.102 · Testumgebung

- Testzugang von V0.008 im Hauptmenü wieder sichtbar. Die ursprünglichen Konfigurations- und Kampfabläufe, Logikprüfungen, Endvorschauen und der Spielleiter-Editor sind über den Testmodus erreichbar.
- Testdaten einschließlich automatischer Speicherung bleiben im Arbeitsspeicher. Reguläre Speicherstände verwenden weiter die Schlüssel der V0.100.
- Infektionswert, Wechsel zwischen freier Bewegung und W6 sowie 3D-Diagnose und Kamera-Feldwahl ergänzt. Der Editor übernimmt die Auswahl aus der 3D-Karte.
- Feldregister, Renderer, Kartenlabor 06a und reguläre Spielregeln unverändert.

# V0.101 · Lauffelder

- Für alle 157 Felder Fahrbahnbreite und Straßenrichtung aus den Kartendaten ergänzt. An gemeinsamen Knoten gilt die breiteste passende Fahrbahn.
- In 3D beide Straßenränder mit Geländehöhe projiziert und den Rand ins Feldmaß eingerechnet. In 2D orientiert sich die Größe an der gezeichneten SVG-Fahrbahn.
- Grüne Ziele und Wege ohne Größenbonus. Feldmitten bleiben auch bei Figuren und engen Abständen fest. Beschriftungen werden bei Platzmangel ausgeblendet.
- Berührungsflächen von der Zeichnung getrennt. In 3D haben direkte Treffer Vorrang. Bei weniger als drei Pixeln Distanzunterschied zwischen indirekten Treffern öffnet sich die Feldauswahl.
- Spielregeln und Speicherbereich von V0.100 beibehalten.

# V0.100 · Spiel auf Basis von V0.008

- Neue Ausgangsdatei ist die [index.html im Hauptverzeichnis](../index.html) von actionpudding/rettigheim3d. Der Pfad `spiel/index.html` ersetzt die erste V0.100-Fassung. Diese ist über [Commit 1ded180](https://github.com/actionpudding/rettigheim3d/tree/1ded180c562b3d156226717e1a792d20d9a9abbb/spiel) weiterhin abrufbar.
- Startbildschirm, dunkle Oberfläche, Charakterauswahl, Inventarsymbole, Charakterkarte, animierte Würfel, Spielregeln und RTG3D-Schnittstelle aus V0.008 übernommen.
- Das Spiel lädt Kartenlabor 06a als separate 3D-Szene. Die alte eingebettete Kartengeometrie entfällt. Kamera, Gelände, Straßen, Gebäudemodelle und Materialien kommen aus den vorhandenen Kartenordnern.
- Alle 157 Felder und 180 Verbindungen erneut anhand der V0.008-Felddefinitionen geprüft. Figuren, NPCs, Begleiter, Zombies, Routen, Zeit und Feldaktionen verwenden den Zustand des V0.008-Spiels.
- Die Oberfläche für Kamera und Karteneinstellungen stammt aus dem komprimierten V0.008-Spielbrett. Beim Phasenwechsel startet die Kamerafahrt im ersten sichtbaren Frame. Während verdeckender Dialoge und im Ruhezustand setzt das Spiel das Kartenrendering aus.
- 208 Medien der Ausgangsdatei werden über lokale Dateien geladen. Über die zusätzliche 2D-Taste bleibt eine zweite Ansicht derselben Partie verfügbar.
- V0.100 speichert separat und kann beim ersten Start einen bestehenden lokalen V0.008-Spielstand kopieren. Die frühere Startseite und die Kartenlabore bleiben unverändert.

[Prüfergebnisse](TESTS.md) · [Feldregister](felder.md)
