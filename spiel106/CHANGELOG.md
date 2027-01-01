# Rettigheim 3D V0.106

Grundlage ist [V0.105, Commit 9285d89](https://github.com/actionpudding/rettigheim3d/tree/9285d89/spiel105). Die neue Fassung liegt ausschließlich in `spiel106/`.

1. **Dynamischer Himmel.** Eine gemeinsame Skybox für Ego und ISO zeigt ziehende Wolken, Sonne, Mond und Sterne. Die Farbverläufe richten sich nach der Spielzeit. Wolkenanimation im Stand ist begrenzt und berücksichtigt reduzierte Bewegung.
2. **Gebäudedetails.** Neue prozedurale Farb- und Normalentexturen sowie separat geladene, instanzierte Bauteile. Drei Entfernungsstufen mit Grenzen bei 40 m und 120 m. Sämtliche zusätzlichen Details sind geschätzt. Die amtliche Geometrie bleibt unverändert.
3. **Laufwege.** 331 von 356 bisherigen Verbindungen waren länger als 25 m. Sie erhielten insgesamt 361 Zwischenfelder. Das Ergebnis sind 679 Lauffelder und 717 Verbindungen. Der längste Abschnitt einschließlich Höhenverlauf misst 24,956 m. Alte IDs, Sonderfelder, Aufgaben und Straßenkurven bleiben erhalten.
4. **Kompatibilität.** Eigene Speicherschlüssel mit einmaliger Übernahme aus V0.105, einschließlich Ansicht und Beschriftungen. 2D-Trefferflächen berücksichtigen nahe Nachbarn. Vierstellige Feldnummern und zusätzliche Zwischenziele werden in allen Ansichten unterstützt. Das Testlabor bleibt isoliert.

Keine Änderung an Würfel-, Zeit-, Kampf- oder Missionsregeln. Das dichtere Netz erhöht die Zahl der nötigen Schritte deutlich.

[Bedienung und Architektur](README.md) · [Testbericht und Auswirkungen auf die Balance](TESTS.md) · [Wegenetz](wege.svg)
