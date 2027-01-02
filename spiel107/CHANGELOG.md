# Rettigheim 3D · V0.107

Grundlage ist [V0.106](../spiel106/) aus Commit `2175efb`. Commit `b654577` liefert die vom Projektinhaber bereitgestellte Musik. Alle Änderungen stehen in `spiel107/`.

* **Weißmodell im Testlabor.** Im Labor oder in den 3D-Einstellungen ein- und ausschaltbar. Himmel und Umgebung werden neutral, Straßen bleiben grau. Figuren, Zombies und Feldmarkierungen behalten ihre Farben. Beim Umschalten bleiben Kameraposition, Materialien und Spielzeit erhalten.
* **Fassaden.** Vollständige Fenster, Läden, Türen und Tore sitzen als eigene instanzierte Flächen vor dem Putz. Geprüfte Fassadenpolygone begrenzen die Platzierung. Eigene Giebelfenster und Fensterbänke, einheitliche Geschosshöhe pro Haus. Bauteile sind Schätzungen. Amtliche LoD2-Geometrie unverändert.
* **Bodenkontakt.** Geländefolgende Fundamente, angepasste Zaun- und Heckenprofile, Bodenanschluss der entfernten Bäume und zusätzliche Kontaktschatten.
* **Musik.** Restrained Pulse als Endlosschleife mit Web-Audio-Lautstärke, Überblendung und Absenkung bei Sprache und Szenen. Bisherige Situationsmusik bleibt wählbar.
* **Erkundung.** Fortbewegung im regulären Spiel nur in Ego. Das Kartensymbol öffnet eine persönliche, frei verschiebbare Karte. Unbekannte Gebiete bleiben schwarz. Die Karte hat keine Bewegungseingabe. Testansichten und Speicherdaten bleiben getrennt.

Alle 679 Felder, 717 Kanten und die Spielregeln bleiben erhalten. [Testbericht](TESTS.md) · [Bedienung und Architektur](README.md)
