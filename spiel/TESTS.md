# Prüfbericht V0.103

Lokale Tests mit Chromium, Playwright, SwiftShader und Touch-Emulation bei 844 × 390 CSS-Pixeln sowie mit Formatwechsel. Kein physisches iPhone, keine belastbare Safari-FPS-Messung. Die Zuordnung zur Freihandzeichnung wurde visuell kontrolliert. Die metrischen Prüfungen beziehen sich auf die daraus abgeleiteten Polygone.

| Prüfung | Ergebnis |
|---|---|
| Datenzuschnitt | 1.278.592 m² statt 2.478.592 m². 20.326 gespeicherte Höhenproben stimmen mit den Ausgangsdaten überein. Alle Gebäudedreiecke, alle 73.377 Straßendreiecke der vier Schichten und 4.578 Ausstattungspunkte liegen im Zuschnitt. |
| Konflikte | Alle 157 Felder inklusive Fahrbahnradius und 180 Wege mit 8 m Puffer im Zuschnitt. Kein Feld und kein Weg in Gelb. Genau eine Kreuzung mit der geplanten Mauer bei 460–016. Nach Öffnen des Durchlasses überall mindestens 5,99 m Abstand zwischen Spielweg und Mauerachse. |
| Höhen | 41 Messungen je Stahlsegment, zusammen 42.230 Proben. Sichtbare Höhe über dem DGM im Mittel 4,00 m, Minimum 3,75 m, Maximum 4,16 m. Der Drahtaufsatz ist weitere 1,50 m hoch. Die Geländeabweichungen entstehen zwischen Segmentenden. |
| 3D-Darstellung | Alle vier Kamera-Ziele im Testdialog geöffnet. Figur blieb auf 000. Nahansicht von Mauer und beiden Ruinengebieten, Durchlass, Übersicht, Nacht und Sparmodus geprüft. Keine JavaScript-, Shader- oder Ladefehler im abschließenden Lauf. |
| Instancing und LOD | In der Nahansicht Süd waren alle fünf Zusatzgruppen aktiv. In der Gesamtansicht blieben nur die 1.030 Stahlsegmente und acht Ruinensilhouetten in zwei Gruppen aktiv. Draht, Stützen, Schutthaufen und Kleinteile wurden ausgeblendet. |
| Felder und Steuerung | Je 101 Zoomwerte in Draufsicht, ISO und maximaler Neigung. Identische Zählwerte wie V0.101. Keine Überlappungen. Schieben, Pinch-Zoom, 2D-Wechsel und Formatwechsel bestanden. |
| Spiel und Testsitzung | Regulärer Start, W6 mit 15 Zielen, Wohnhaus, Fortsetzen, SMS, Abstimmung, W20-Werkzeugsuche und Nacht bestanden. Attributwahl, Einzel- und Doppelkampfstart, Editor, freies Ereignis und Speicherisolation bestanden. Migration aus V0.008 und Grafikstufen geprüft. |
| Missionen und Enden | Vergleich mit V0.008 für Regeln, Inventar, Aufgaben, Wald, Hubschrauber, Kampf, Flucht, Tod, Respawn und Zeitlimit bestanden. Alle vier Endvorschauen geöffnet, weitergeschaltet und übersprungen. Keine vier vollständigen Partien durchgespielt. |

Die Aufbereitung und geometrische Prüfung sind in der [Anleitung](README.md#reproduktion) beschrieben. Browserprüfungen aus spiel/ mit lokalem Webserver im Stammverzeichnis:

```sh
for test in zone_browser scale smoke lab source outros
do
  python -B tools/$test.py http://127.0.0.1:8071/spiel/
done
python -B tools/compare.py http://127.0.0.1:8071/ http://127.0.0.1:8071/spiel/
```

# Prüfbericht V0.102

Chromium mit Playwright, mobiler Touch-Emulation und SwiftShader. Die Tests liefen lokal, ohne physisches iPhone. Ausgangsdatei war V0.008 im Stamm, Vergleich für die Darstellung war Commit 85a75d1.

| Prüfung | Beobachtung |
|---|---|
| Hauptmenü und Konfiguration | Test über die sichtbare Taste gestartet. Geänderte Attribute 1 und 3, 26 % Infektion, 30 Gegenstände und Startzeit 22 Uhr übernommen. |
| 3D und Ereignis | NPCs im 3D-Zustand, 1.956 Gebäude und Kameradaten im Testdialog. ISO umgeschaltet. Der Editor lud 012 bei unveränderter Spielerposition 000. Nach Schließen führte die freie Wahl von 012 ins Ereignis. |
| Kampf | Einzel- und Doppelkampf in der Kampfphase gestartet. Der Helfer im Doppelkampf war genau drei Kanten entfernt. Kein vollständiger gemeinsamer Kampf bis zum Sieg getestet. |
| Speicher | Reguläre Partie für Mira angelegt. Nach jedem der drei Tests einschließlich persist() war die JSON-Darstellung des gesamten localStorage bytegleich. Mira danach über Spielstand laden wiederhergestellt. |
| Enden | Alle vier Vorschauen aus dem Testdialog geöffnet, erstes Bild geladen, weitergeschaltet und übersprungen. Keine Prüfung jeder einzelnen Szene. |
| Regelvergleich | Gleiche Ergebnisse wie V0.008 für Feldgraph, Würfel, Uhr, Inventar, Aufgaben, Wald, Hubschrauber, Flucht, Treffer, Tod, Respawn und Zeitlimit. Alle elf internen Logikprüfungen erfolgreich. |
| Reguläre Partie | Im parallelen Lauf überschritt der W6-Übergang das Zeitlimit von 16 Sekunden. Der separate Wiederholungslauf bestand ohne Änderungen mit 15 Zielen, Wohnhaus, Fortsetzen, SMS, Abstimmung, W20-Werkzeugsuche, Nacht, Gesten und Formatwechsel. |
| Darstellung | view.js, board.js und Kartenlabor 06a gegenüber V0.101 unverändert. Die Zoom-Messreihe unten gehört zu V0.101. |

Reproduktion mit Server im Repository-Stamm, Skriptaufrufe aus spiel/:

```sh
python -B tools/lab.py http://127.0.0.1:8071/spiel/
python -B tools/outros.py http://127.0.0.1:8071/spiel/
python -B tools/compare.py http://127.0.0.1:8071/ http://127.0.0.1:8071/spiel/
python -B tools/smoke.py http://127.0.0.1:8071/spiel/
```

# Prüfbericht V0.101

Chromium mit Touch-Emulation, 844 × 390 CSS-Pixel, SwiftShader. Für jeden Winkel wurden 101 logarithmisch verteilte Kameraradien von 28 bis 3000 einschließlich beider Grenzen geprüft. Der Test zeichnet die Feldebene mit den Babylon-Projektionsmatrizen und prüft die Kreisgeometrie. Er ist kein Pixelvergleich und kein Test auf einem physischen iPhone.

| Ansicht (Neigung in Radiant) | Sichtbare Feldmessungen | Unter 75 % | Überlappungen |
|---|---:|---:|---:|
| Draufsicht (0,035) | 7.915 | 0 | 0 |
| ISO (0,79) | 8.735 | 0 | 0 |
| Maximale Neigung (1,12) | 10.213 | 133 | 0 |

In Draufsicht und ISO betrug der Außendurchmesser 77,5 % der projizierten Fahrbahn. Bei maximaler Neigung hat Kollisionsfreiheit Vorrang. Über alle Messungen wurden sämtliche 157 Felder erfasst. Abweichung vom projizierten Mittelpunkt höchstens 0,001 CSS-Pixel. Die Einträge fields, paths und anchors stimmen mit Commit 6906bff überein.

Auch Verschieben, Pinch-Zoom, W6 mit 15 Zielen, Gebäude, Fortsetzen, SMS, Abstimmung, W20-Werkzeugsuche, Nacht und Formatwechsel liefen ohne JavaScript-Fehler. Ein separater Zug in der SVG-Ansicht gelang.

Aus dem Ordner spiel bei laufendem lokalem Server:

```sh
python -B tools/scale.py http://127.0.0.1:8071/spiel/
python -B tools/smoke.py http://127.0.0.1:8071/spiel/
```

# Prüfbericht V0.100

Lokale Tests mit Chromium, Playwright, mobiler Touch-Emulation und SwiftShader. Vergleichsquelle war die [unveränderte index.html V0.008](../index.html) im Stamm desselben Repositorys. Die Tests laufen in temporären Browserprofilen.

## Ergebnisse

| Prüfung | Beobachtung |
|---|---|
| Import | SHA-256 der V0.008 geprüft. Alle 73 ausführbaren Skripte vorhanden. Die 71 Blöcke außerhalb von Speichermigration und Kartenintegration wurden nach Rückumwandlung der dokumentierten Anpassungen bytegenau verglichen. 156 JPEG, 38 WebP, 12 MP3 und 2 WAV stimmen mit den lokalen Mediendateien überein. |
| Herkunft und Migration | Das Testprofil erzeugte mit der echten V0.008 eine Partie für Mira auf 012 und lud diese in V0.100. Nach dem Speichern auf 000 blieb der vorherige Speicherwert bytegleich. Die RTGItemArt- und Würfelfunktionen sind verfügbar. Die Karte meldete 1.956 Gebäude und 200 Wege. Sparsam → Standard → Sparsam änderte die Renderbreite und stellte sie wieder her. |
| Feldgraph | IDs und alle Nachbarschaften stimmen überein. 157 Wegpositionen und 180 Verbindungen innerhalb der zugeschnittenen 06a-Fläche. Anfang und Ende jedes Linienzuges gegen die Feldpositionen geprüft. |
| Spielvergleich | 20 Ergebnisgruppen in compare.py stimmen überein. Darunter Ereignis-, Gebäude- und Waffenwerte, Startattribute, 100 Kombinationen von Attribut und W20 bei Zielwert 14, Uhrzeiten, Reichweiten ab 000 für W6 von 1 bis 6 und das Inventar. |
| Diagnose | Die 11 integrierten Prüfungen liefen mit V0.008 und V0.100 ohne Anpassung der Nachbarmengen durch. |
| 2D-Rückfall | Bei deaktiviertem WebGL in 390 × 844 erschien die SVG-Karte. Alle sieben Schaltflächen passten in die untere Leiste. Ein Tipp auf 012 bewegte die Figur. |
| Missionszustände | Wald mit Krissi und Jürgen nach vorbereiteter Erfüllung freigegeben und nach Benutzung gesperrt. Mit vorbereitetem Notruf auf 106 die Signalrakete ausgelöst. Start in Runde 1, drei Wellen und Landung in Runde 4, Abflug in Runde 6. Die Tests setzen Zwischenstände und springen gezielt zu den relevanten Runden. |
| Kampf, Flucht und Respawn | Bei vorbereitetem Gegner kritischer Treffer mit W20 = 20, Gegner von 50 auf 28, Energie von 100 auf 97. Erfolgreicher Fluchtpfad nach 008 mit einem Restschritt. Bei 0 Gesundheit Missionsobjekt abgelegt. In Runde 9 an der Kirche mit 100 Gesundheit, 50 Energie und 0 Infektion erwacht. Am Zeitlimit Zustand over und 00:00. |
| Touch und Spielablauf | 844 × 390. Start über die Originalfunktionen, Prolog mit Weiter durchlaufen, Draufsicht, Wischen, Pinch-Zoom, Zentrieren, Charakterkarte und 2D-Wechsel. Fixierter Zufall für W6 = 3 ergab 15 Ziele. Feld 012 per Touch gewählt, Wohnhaus geöffnet und nach einem Neuladen Position 012 wiederhergestellt. |
| Dialoge | Sechs Fundzettel weitergeblättert, Gruppen-SMS versandt und Eingang geprüft, Abstimmung abgegeben. Mit vorbereitetem Alex-Kontakt auf 067 W20-Suche über den Dialog ausgelöst und den Werkzeugkasten erhalten. |
| Anzeige | Nacht um 22:15 mit Lampen und sichtbarem Zombie. Wechsel 844 × 390 → 390 × 844 → 844 × 390. Kein Seitenfehler und kein fehlgeschlagener HTTP-Abruf im abschließenden smoke.py-Lauf. |
| Mehrspieler und Last | Fünf Spieler mit je zehn Attributpunkten. Fünf Zugwechsel führten zu Spieler 1 in Runde 1. Fünf Babylon-Instanzen. Bei sechs Schritten ab 000 meldeten SVG und 3D jeweils 47 Ziele. Nach dem Einschwingen gab es in einem 850-ms-Messfenster keinen weiteren Babylon-Szenenrender. Die Originaltimer laufen weiter. |
| Enden | Die vier Originalvorschauen für Auto, Wald, Hubschrauber und Vernichtung luden jeweils das erste Bild. Weiter und Überspringen wurden ausgeführt. |

## Grenzen und offene Arbeiten

- Keine komplette Partie für jede Verzweigung. Die Tests setzen an einigen Stellen Position, Uhrzeit, Kontakte, Missionen, Würfelzufall oder Gegner. Nicht vollständig geprüft sind insbesondere alle Ereignisoptionen und NPC-Dialoge, Auto-Reparatur inklusive Schlüsselübergabe, sämtliche Mehrspielerentscheidungen, lange Kampfketten, alle Speicherzeitpunkte und die vollständige Wiedergabe der Enden aus regulären Partien.
- Kein Test auf einem physischen iPhone oder mit Safari. Audiofreigabe, Sprachausgabe, Speichergrenzen, Safe Areas, langfristige Bildrate und Akkuverbrauch bleiben auf dem Gerät zu prüfen. Die Messung im Leerlauf ist kein FPS-Benchmark.
- Die 3D-Karte zeigt Straßenpositionen. Für 17 Spielorte fehlt ein belastbarer Nachweis des konkreten Gebäudes. Die Zuordnung von 073 ist eine Annahme. Siehe [Feldregister](felder.md).
- Bei großen Reichweiten und starkem Herauszoomen können Symbole, Figuren und Wege eng beieinanderliegen. In V0.100 werden Ziele bei Bedarf mit einer Verbindungslinie versetzt. Alternativ näher heranzoomen oder zur 2D-Ansicht wechseln. Bei niedriger Bildrate kann die Animation zwischen den 190-ms-Schritten des Originals verkürzt erscheinen.
- Das Originalbrett und die Dialoge bleiben Teil der Browserlaufzeit. Der 3D-Adapter ersetzt die Kartenanzeige, die gesamte alte DOM-Kopplung zu entfernen bleibt ein separates Refactoring.

## Reproduktion

Voraussetzungen sind Python mit NumPy, SciPy, Shapely 2 und Playwright sowie Chromium unter /usr/bin/chromium. Alle Aufrufe laufen in spiel/. Die ersten beiden Aufrufe erzeugen die eingecheckten Dateien neu. Der Generator benötigt die in diesem Repository enthaltenen Medien. Die Ortsnamen in tools/places.json stammen aus den Gebäudeeinträgen des Spielgraphen.

```sh
python -B tools/import_game.py
python -B tools/register.py ../index.html
python -m http.server 8071 --bind 127.0.0.1 --directory .. &
python -B tools/compare.py http://127.0.0.1:8071/ http://127.0.0.1:8071/spiel/
python -B tools/source.py http://127.0.0.1:8071/spiel/
python -B tools/smoke.py http://127.0.0.1:8071/spiel/
python -B tools/party.py http://127.0.0.1:8071/spiel/
python -B tools/outros.py http://127.0.0.1:8071/spiel/
python -B tools/fallback.py http://127.0.0.1:8071/spiel/
```
