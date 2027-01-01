# V0.100 · Erste 3D-Spielversion

- Neuer Pfad `spiel/`. Der bestehende Einstieg, frühere Kartenlabore und das Originalrepository bleiben unverändert.
- Import aller 69 Originalskripte von V1.066 in Parserreihenfolge. Menüversion und Zeichensatzangabe aktualisiert, lokale Speicherung getrennt. Test- und Endvorschauknöpfe im normalen Menü ausgeblendet. Für die Diagnose steht der URL-Parameter `?qa=1` zur Verfügung.
- 261 unterschiedliche eingebettete Medien in Dateien mit inhaltsbezogenen Namen ausgelagert. Der Editor behält die benötigten JPEG-Daten für sein Importformat. Die HTML-Datei umfasst 1.617.254 statt 22.591.895 Bytes. Später geladene Medien und Kartendaten kommen hinzu.
- Zwei technische Korrekturen am Import. Der letzte Ladehandler kann jetzt die bestehende Funktion refresh948c aufrufen. Der interne Graphentest wandelt Nachbarmengen vor Array.every in Arrays um. Spielregeln und Würfelergebnisse bleiben beim Original.
- 157 Felder und 180 Wegverbindungen auf Kartenlabor 06a. Instanzierte Figuren, sichtbare Zombies, Weganimation, Kamerafahrten, grüne Ziele und Linien, Beleuchtung gemäß Spielzeit. Die animierten W6 und W20 laufen wie bisher in der Würfelansicht des Originals.
- Einklappbare Charakterkarte, kompakte Aktionsleiste, Zentrierung und 2D-Umschaltung. Die Spielkarte bleibt bei einer Drehung ins Hochformat sichtbar. Der ursprüngliche Sperrbildschirm für Hochformat entfällt im Spiel.
- [Tests und offene Arbeiten](TESTS.md) · [Daten und Zuordnungen](felder.md)
