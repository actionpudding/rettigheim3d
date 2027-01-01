# V0.100 · Spiel auf Basis von V0.008

- Neue Ausgangsdatei ist die [index.html im Hauptverzeichnis](../index.html) von actionpudding/rettigheim3d. Der Pfad `spiel/index.html` ersetzt die erste V0.100-Fassung. Diese ist über [Commit 1ded180](https://github.com/actionpudding/rettigheim3d/tree/1ded180c562b3d156226717e1a792d20d9a9abbb/spiel) weiterhin abrufbar.
- Startbildschirm, dunkle Oberfläche, Charakterauswahl, Inventarsymbole, Charakterkarte, animierte Würfel, Spielregeln und RTG3D-Schnittstelle aus V0.008 übernommen.
- Das Spiel lädt Kartenlabor 06a als separate 3D-Szene. Die alte eingebettete Kartengeometrie entfällt. Kamera, Gelände, Straßen, Gebäudemodelle und Materialien kommen aus den vorhandenen Kartenordnern.
- Alle 157 Felder und 180 Verbindungen erneut anhand der V0.008-Felddefinitionen geprüft. Figuren, NPCs, Begleiter, Zombies, Routen, Zeit und Feldaktionen verwenden den Zustand des V0.008-Spiels.
- Die Oberfläche für Kamera und Karteneinstellungen stammt aus dem komprimierten V0.008-Spielbrett. Beim Phasenwechsel startet die Kamerafahrt im ersten sichtbaren Frame. Während verdeckender Dialoge und im Ruhezustand setzt das Spiel das Kartenrendering aus.
- 208 Medien der Ausgangsdatei werden über lokale Dateien geladen. Über die zusätzliche 2D-Taste bleibt eine zweite Ansicht derselben Partie verfügbar.
- V0.100 speichert separat und kann beim ersten Start einen bestehenden lokalen V0.008-Spielstand kopieren. Die frühere Startseite und die Kartenlabore bleiben unverändert.

[Prüfergebnisse](TESTS.md) · [Feldregister](felder.md)
