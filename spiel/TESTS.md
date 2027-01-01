# Prüfbericht V0.100

Lokale Tests mit Chromium, Playwright, mobiler Touch-Emulation und SwiftShader. Vergleichsquelle war die separat ausgelieferte, unveränderte HTML-Datei aus dem [angegebenen Originalcommit](README.md). Die Tests laufen in temporären Browserprofilen.

## Ergebnisse

| Prüfung | Beobachtung |
|---|---|
| Import | Alle 69 Skriptinhalte nach Rücknahme der dokumentierten Anpassungen mit dem Original bytegenau verglichen. 161 JPEG, 84 WebP, 2 SVG, 12 MP3 und 2 WAV aus den Quelldaten extrahiert. |
| Feldgraph | IDs und alle Nachbarschaften stimmen überein. 157 Wegpositionen und 180 Verbindungen innerhalb der zugeschnittenen 06a-Fläche. Anfang und Ende jedes Linienzuges gegen die Feldpositionen geprüft. |
| Spielvergleich | 20 Ergebnisgruppen in compare.py stimmen überein. Darunter Ereignis-, Gebäude- und Waffenwerte, Startattribute, 100 Kombinationen von Attribut und W20 bei Zielwert 14, Uhrzeiten, Reichweiten ab 000 für W6 von 1 bis 6 und das Inventar. |
| Diagnose | Die 11 Originalprüfungen liefen durch. In der unveränderten Quelle bricht der Diagnoseknopf wegen Set.every ab. Der Prüfaufbau ergänzt nur für diesen Aufruf eine temporäre every-Methode. Im importierten Diagnoseknopf ist die Konvertierung explizit enthalten. |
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
- Bei großen Reichweiten und starkem Herauszoomen können Symbole, Figuren und Wege eng beieinanderliegen. Ziele werden bei Bedarf mit einer Verbindungslinie versetzt. Alternativ näher heranzoomen oder **Zielfelder** verwenden. Bei niedriger Bildrate kann die Animation zwischen den 190-ms-Schritten des Originals verkürzt erscheinen.
- Das Originalbrett und die Dialoge bleiben Teil der Browserlaufzeit. Der 3D-Adapter ersetzt die Kartenanzeige, die gesamte alte DOM-Kopplung zu entfernen bleibt ein separates Refactoring.

## Reproduktion

Voraussetzungen sind Python mit NumPy, SciPy, Shapely 2 und Playwright sowie Chromium unter /usr/bin/chromium. Das originale index.html separat unter /tmp/eld/ bereitstellen. Die Generatoren laufen im Verzeichnis spiel/. Die Ortsnamen in tools/places.json stammen aus den 20 Gebäudeeinträgen des laufenden Originals. Zum Testen der eingecheckten Version sind die ersten beiden Aufrufe optional.

```sh
python -B tools/import_game.py /tmp/eld/index.html
python -B tools/register.py /tmp/eld/index.html
python -m http.server 8073 --bind 127.0.0.1 --directory /tmp/eld &
python -m http.server 8071 --bind 127.0.0.1 --directory .. &
python -B tools/compare.py http://127.0.0.1:8073/ http://127.0.0.1:8071/spiel/
python -B tools/smoke.py http://127.0.0.1:8071/spiel/
python -B tools/party.py http://127.0.0.1:8071/spiel/
python -B tools/outros.py http://127.0.0.1:8071/spiel/
```
