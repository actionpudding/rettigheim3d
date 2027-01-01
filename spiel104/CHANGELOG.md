# V0.104 gegenüber V0.103 · 536c6ea

## 1 · Quellcode

* Neue Version unter `spiel104/`. Frühere Versionen bleiben unverändert.
* Inhalte und Konfiguration in eigene Dateien ausgelagert, Spielsysteme nach Aufgaben aufgeteilt, Babylon-Anbindung von Welt, Beleuchtung und Einblendungen getrennt. Der statische Build bewahrt die Ausführungsreihenfolge.
* Eigener Speicherbereich mit einmaliger Übernahme alter Daten. Testmodus bleibt isoliert. [Struktur und Build](README.md)

## 2 · Wege

* 157 → **318 Felder**, 180 → **356 Verbindungen**. Die 161 zusätzlichen Felder 700–860 sind normale Lauffelder. Alle vorherigen IDs, Weltpositionen, alten Anker und Breitenprofile bleiben erhalten.
* Verzweigungen und Sackgassen aus den zusammenhängenden OSM-Straßen innerhalb der Mauer aufgenommen. Zusätzliche Zwischenhalte u. a. zwischen 005 und 028, 005 und 014 sowie 014 und 043, zwei zwischen 014 und 020. Das bestehende offene Tor bleibt nutzbar.
* Zusätzliche Straßenklassen sind residential, tertiary, secondary, unclassified und service. Ausgeschlossen sind als privat oder gesperrt markierte Abschnitte, Einfahrten und Parkplatzgassen. Feld- und Fußwege wurden nicht neu erschlossen. Ein isoliertes Reststück von rund 7 m am Rand hat keinen Anschluss und erhielt kein Feld.
* Zielabstand etwa 37 m. Dicht benachbarte Abzweige teilen teilweise einen Halt und einen kurzen Straßenabschnitt. Fixe alte Orte, Kreuzungen und Sackgassen bedingen unterschiedliche Abstände. [Kontrollkarte](wege.svg)
* 2D-Karte um fehlende Straßen und den erforderlichen Ausschnitt erweitert. Wegsuche, Flucht und Zombies nutzen dieselben Verbindungen. Distanzwerte werden für bis zu 24 Startorte vorgehalten. Keine Anpassung der Schritt-, Zeit-, Kampf- oder Missionsregeln. [Auswirkungen und Grenzen](TESTS.md)

## 3 · Kartendarstellung

Unter **Einstellungen → Kartendarstellung** lassen sich **Feldnummern anzeigen** und **Gebäudenamen anzeigen** getrennt umschalten. Beide Optionen sind zunächst aktiv. Änderungen gelten direkt in 2D und 3D und werden im regulären Spiel lokal gespeichert. Gebäudesymbole, Farben, Gebäudekarten und die separate Trefferauswahl bleiben erhalten.
