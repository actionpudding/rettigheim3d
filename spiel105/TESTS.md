# Testbericht V0.105

Vergleich mit [V0.104, 12878e8](https://github.com/actionpudding/rettigheim3d/tree/12878e8/spiel104). Lokale Browserprüfungen liefen in Chromium mit Playwright, Touch-Emulation und SwiftShader. Einzelne Prüfungen setzen gezielt Spielzustände in einem separaten Browserprofil. Die Ergebnisse beziehen sich auf die lokale Fassung.

## Ego und Bewegung

| Test | Ergebnis |
| --- | --- |
| Kamerapfade | 356 Verbindungen in beiden Richtungen. 712 vollständige Fahrten und 712 Abbrüche im deterministischen Test. Alle 26.650 Abtastungen lagen auf der vorgesehenen Kameralinie, 1,70 m über der interpolierten Straßenhöhe. Kein Gierwinkel änderte sich. 000 → 012 als direkte Verbindung abgewiesen. |
| Fassaden | Die ursprüngliche Straßenachse 199–309 schneidet eine LoD2-Wand. Mit dem seitlichen Versatz beträgt der kleinste horizontale Abstand dort 0,734 m. Der kleinste Abstand im gesamten Netz beträgt 0,464 m auf 000–014. Die Berechnung verwendet die horizontal projizierten Wanddreiecke. 944 freie Sichtlinien zwischen Feldpaaren bis 105 m sind hinterlegt. |
| Steuerung | Wischen horizontal über eine volle Drehung, vertikale Blickänderung und Stillstand nach Loslassen bestanden. Zweifingerkontakt und Größenänderungen änderten weder Blick noch Position. Aktive Spielfigur ausgeblendet. |
| Bewegung | Echter Touch-Tipp von 000 auf 789 mit vier BP, danach drei BP. Auf 012 blieben zwei BP und vier auswählbare Richtungen. Ziel außerhalb der Reichweite abgewiesen. Ein entfernteres Ziel stoppte an der Kreuzung. Ein abgelegter Hammer auf 789 unterbrach die Route. |
| Ankunft | Auf 012 über **Anhalten** und Aktion das Wohnhaus geöffnet. Alex auf 036 löste die Charaktervorstellung aus. Eine Route von 707 nach 023 hielt für „Der Lauf vor der Horde“ auf 619 an. Ein Zombie auf 789 unterbrach den Lauf. Auf 619 löste ein siegreicher Kampf auf dem letzten BP das noch offene Ereignis aus. |
| Wechsel | ISO, OBEN, EGO und 2D erhielten drei Restpunkte. Wechsel während einer begonnenen Ego-Fahrt buchte keinen Schritt. Eine laufende Tischkartenroute nach 012 stoppte beim Wechsel auf Ego nach dem bereits verbuchten ersten Abschnitt auf 789. Spielerwechsel auf 199, Fahrt bis 309 und neue aktive Figur geprüft. |
| Speicher | Ego und fünf Restpunkte nach Neuladen und Fortsetzen wiederhergestellt. Gespeicherte 2D-Ansicht und Beschriftungsoptionen nach Neuladen geprüft. Alte Bewegungsphase auf 074 aus V0.104 übernommen und auf 700 gespeichert. Der alte Speicherwert blieb bytegleich. |
| Licht und UI | Ansicht am Morgen und bei Nacht geprüft. Vergleich derselben Kirchenfassade mit und ohne ausgerüstete Taschenlampe zeigte den Lichtkegel nur bei aktiver Lampe. Nummern und Gebäudenamen ließen sich in Ego ausblenden. Bei 844 × 390, 667 × 375 und 390 × 844 lagen Punkteanzeige, Richtungsauswahl, Ansichtstasten und Quellen im geprüften Layout getrennt. |
| Testlabor | Einstieg, Ego-Schalter und Diagnose, Rückkehr zu ISO, freie Testbewegung, Editor, Einzel- und Gemeinschaftskampf geprüft. Der reguläre Spielstand blieb unverändert. |

Während der Entwicklung wurden zwei Testannahmen korrigiert. Das Feld 043 ist auch ein Gebäude. Die Prüfung eines reinen Straßenereignisses verwendet deshalb 619. Beim Neuladen der 2D-Ansicht prüft der Beschriftungstest zuerst die wiederhergestellte 2D-Präferenz und wechselt für den Canvas-Test anschließend auf 3D.

## Regression

* Das komplette Spielbrett einschließlich Feldpositionen und Straßenlinien stimmt bytegleich mit V0.104 überein. Alle 50.403 ungeordneten Feldpaare haben dieselben Mindestschrittzahlen. Die Inhalte unter `src/data/` und `src/config/` sind unverändert. Alle 3.956 untersuchten Textfragmente der Referenz sind nach Normalisierung mit mindestens derselben Häufigkeit vorhanden.
* Der direkte Spielvergleich ergab gleiche Ergebnisse für Graph, W6-Reichweiten, Attribute, W20, Uhr, Inventar, Aufgaben, Fluchtziele, Kampf, Tod, Respawn und Zeitlimit. Waldflucht, Hubschrauberlandung und Abflug geprüft. Für die Zombietests blieben 160 Annäherungen und der regelbedingt blockierte Schritt von 789 über das Kirchenfeld 000 erhalten.
* Browserdurchläufe für Verschieben und Zoom der Orbitkamera, SMS, Abstimmung, Werkzeugkasten, Übernahme von V0.008, Spielenden I–IV als Vorschauen, Mauer, Durchlass, Trümmer, Grafikstufen, 2D-Ausweichmodus ohne WebGL und alle vier Kombinationen der Kartenbeschriftungen bestanden.
* Ego verwendet 77,5 % der jeweiligen Fahrbahnbreite als Außendurchmesser in Weltkoordinaten. Die perspektivische Verkürzung ist bei flachem Blick gewollt. Für die vorhandene Drauf- und ISO-Ansicht ergaben je 101 Kameraradien von 28 bis 3.000 weiterhin 77,5 % bei 13.563 bzw. 14.995 sichtbaren Feldmessungen. Bei der extremen Neigung β = 1,12 wurden unverändert 200 von 18.283 Markierungen zum Kollisionsschutz unter 75 % verkleinert.

## Leistung

Ein lokaler Durchlauf pro Version mit frischem Browserkontext und 555 Pixeln Renderbreite. Werte sind abhängig von der Rechnerlast und keine Hochrechnung für ein iPhone.

| Messung | V0.104 | V0.105 |
| --- | ---: | ---: |
| Menü bereit | 1.688 ms | 2.174 ms |
| Menü-Ressourcen | 1.137.016 B | 1.142.794 B |
| Spielstart bis erste Kartenmarker | 9.244 ms | 4.809 ms |
| Ressourcen im Kartenfenster | 12.437.818 B | 12.467.521 B |
| 1.000 Distanzabfragen mit zehn Startorten | 0,8 ms | 1,5 ms |
| Einblendungen der Orbitkamera je Änderung, 30 Stichproben | 6,32 ms | 4,25 ms |

Die Ego-Einblendungen benötigten durchschnittlich 1,13 ms CPU-Zeit pro Änderung über 60 Stichproben. In der Testszene wurden 5.161 Eckpunkte für das gemeinsame Markierungsmodell und 14 aktive Meshes gezählt. Die Messung der Einblendungen schließt das vollständige WebGL-Rendering aus. Die zusätzlichen Kartendaten in der Ressourcensumme betragen 29.703 Byte. Der längere Menüstart und die höheren Zeiten für Distanzabfragen sind Einzelmessungen.

## Bekannte Grenzen und offene Tests

* Kein physisches iPhone und kein Safari-Gerät getestet. Bildrate, Arbeitsspeicher, Wärmeentwicklung und Safari-Gesten am Bildschirmrand müssen auf echter Hardware geprüft werden.
* Bei sehr flachem Blick erscheinen entfernte Feldkreise als schmale Streifen. Kleine Markierungen und Linien können bei niedriger Renderauflösung flimmern. Für direkte Nachbarn bleiben die Richtungstasten verfügbar.
* Die Sichtprüfung der Schilder verwendet Fassaden im Grundriss. Bäume, Fahrzeuge, Gelände und andere Figuren können einzelne beschriftete Orte weiterhin verdecken. Der Wandabstandstest erfasst keine überstehenden Dächer oder einzelnen Vegetationsmodelle. Die vorhandenen Höhenunterschiede an Gebäudesockeln sind aus der Nähe besser sichtbar.
* Der Lichtkegel wirkt auf Gelände, Straßen und Gebäude. Bewegliche Figuren und Bewuchs erhalten die bisherige Nachtbeleuchtung. Es gibt keine zusätzlichen dynamischen Schlagschatten.
* Keine vollständigen Mehrspielerpartien über alle Entscheidungen und keine Langzeitmessungen. Die freie Bewegung im Testlabor bleibt eine ausdrückliche Ausnahme von der W6-Steuerung.

## Tests wiederholen

Im Repository `python -m http.server 8075` starten. Ein zweites Terminal benötigt Python mit Playwright, Chromium unter `/usr/bin/chromium`, NumPy, Shapely 2.1 sowie Node mit Acorn 8 für den Textvergleich.

```sh
cd spiel105
set -e
base=http://127.0.0.1:8075
python -B tools/build.py
python -B tools/sightlines.py
python -B tests/network.py
node tests/contents.cjs
node tests/camera.cjs
python -B tests/compare.py "$base/spiel104/" "$base/spiel105/"
for test in street switches routes scale smoke lab source fallback outros zone_browser options performance
do
  python -B "tests/$test.py" "$base/spiel105/"
done
```
