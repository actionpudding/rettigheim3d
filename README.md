# Rettigheim – Die letzte Nacht 3D · V0.001

**Freigegebenes Paket 01: Grafik- und Performanceprototyp.** Unabhängig vom bestehenden Spiel V1.066. Kein vollständiges Spiel; keine Änderung an dessen Regeln oder Spielständen.

## Start auf dem iPhone
- Die eigenständige HTML-Datei enthält Babylon.js 8.0.0, Kartendaten, CSS und Spielcode. Sie braucht keine externen Skripte und keinen Server für Spiellogik.
- Auf GitHub neues, separates Repository `rettigheim-3d` anlegen (https://github.com/new). Den Ordner/ZIP nicht auf das bisherige Repository `eldoria` hochladen.
- Aus der ZIP **nur die Datei `index.html` auf der obersten Ebene** in das neue Repository hochladen. Alternativ die separat heruntergeladene HTML-Datei vor dem Upload in `index.html` umbenennen.
- Upload (nach Anlegen): https://github.com/actionpudding/rettigheim-3d/upload/main
- GitHub Pages für Branch `main`, Ordner `/ (root)` einrichten: https://github.com/actionpudding/rettigheim-3d/settings/pages
- Spielstart (nach GitHub-Pages-Veröffentlichung): https://actionpudding.github.io/rettigheim-3d/
- Safari im Querformat öffnen. Für weniger Browserchrome kann Safari „Zum Home-Bildschirm“ verwenden. Browser-Sandbox-/iOS-Verhalten unterscheidet sich; ein tatsächlicher iPhone-Test ist noch ausstehend.

## Testen
1. 14 Originalfelder, 15 Originalverbindungen. Startfeld 000 mit 3 Testschritten. W6 erzeugt neue Testschritte. Grüne Felder auswählen; der Spieler läuft auf den Original-Kanten, verbleibende Schritte reduzieren sich. Keine Kämpfe oder anderen Spielregeln im Prototyp.
2. Ziehen dreht die isometrische (orthografische) Kamera; zwei Finger zoomen/verschieben. Alternativ Kameratasten. Fadenkreuz folgt dem Spieler, Übersicht zeigt den gesamten Ausschnitt.
3. Uhr antippen: Tag, Dämmerung, Nacht. Einstellungen > Auto: künstlich beschleunigter grafischer Tag-Nacht-Zyklus. Keine Spielzeit-/Rundenänderung.
4. Über Einstellungen: Sparsam (max. 1 CSS-Pixel-Verhältnis); Standard (max. 1,25); Hoch (max. 2, Echtzeitschatten). Standard und Sparsam zeigen günstige Kontakt-/Bodenschatten. Bei Leistungsschwierigkeiten Sparsam wählen.
5. „Lasttest“ simuliert insgesamt 598 Gebäude und 16 Figuren. 589 zusätzliche Häuser sind vereinfachte Instanzen, **keine vollständige Rettigheim-Karte**. Lasttest ausschalten, um wieder zum Kirchenausschnitt zurückzukehren.
6. „60 s“ startet eine reale 60-Sekunden-Messung mit Durchschnitts-FPS, schlechtestem vollständigen 1-Sekunden-FPS-Fenster und 95. Perzentil der Framezeit. Währenddessen Kamera, Zoom und Figurenbewegung ausprobieren. Zweites Antippen bricht ab. Ein Wechsel des Tabs oder Displaygröße bricht den Test ab. Die Messwerte lassen sich kopieren.
7. Bitte dem Projekt die Messwerte für Kirchenausschnitt und Lasttest sowie dein Gefühl zur Touchbedienung zurückgeben.

## Implementierung und Herkunft
- 14 Positionsdaten und 15 Kanten samt exakten Wegpfaden aus der finalen V1.066-Karte; 17 zugeschnittene Straßenabschnitte.
- Neun Modelle aus originalen Gebäudegrundrissen, darunter Kirche St. Nikolaus.
- Höhen, Dächer, Fassaden und Figuren wurden für diese Testdarstellung künstlerisch vereinfacht; die Zuordnung aller weiteren namentlichen Gebäude zum jeweiligen Grundriss ist noch nicht geprüft. Keine echten Höhen-/Gebäudemaße.
- 4 animierte Testfiguren, Patrouillen folgen dem vorhandenen Graphen, keine originalen Begegnungs-/Kampfmechaniken. NPC und Zombies im Prototyp sind Testfiguren, nicht die tatsächlichen Missionspositionen.
- 30+ vereinfachte Bäume, kleine Ausstattung, Straßenlaternen.
- Kein Originalspielcode, Originalspielstand, originale Musik oder Story-Assets geändert oder übernommen. Referenz: SHA-256 der unveränderten ursprünglichen index.html: 97eed202411f893ae817f58f8f7d06a01756e9535673ef41b13c7db613538648.
- Kartenbasis: © OpenStreetMap-Mitwirkende, https://www.openstreetmap.org/copyright (Attribution wie im Original). Babylon.js: Apache License 2.0, 8.0.0. Lizenz und Notice in dieser ZIP und in der eigenständigen HTML-Datei enthalten.

## Entwicklungsdateien
Die ZIP enthält die separat wartbare Variante unter `src/`: `index.html`, `style.css`, `map-data.js`, `game.js`, `vendor/babylon.js` und die Lizenzdateien.
Die selbständige `index.html` auf ZIP-Oberster-Ebene ist der bequemste Upload. Sie ist aus den Entwicklungsdateien erzeugt.
