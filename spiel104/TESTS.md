# Testbericht V0.104

Basis ist [V0.103, 536c6ea](https://github.com/actionpudding/rettigheim3d/tree/536c6ea/spiel). Die Browserprüfungen liefen lokal mit Playwright und Chromium, Software-WebGL über SwiftShader, mobiler Touch-Emulation bei 844 × 390 CSS-Pixeln und ergänzendem Hochformatwechsel.

## Prüfschritte

1. **Vor dem Umbau** bestanden der vorhandene Referenzvergleich mit V0.008 und der Browserdurchlauf von V0.103. W6 mit drei Schritten ab 000 ergab 15 erreichbare Felder.
2. **Nach der Aufteilung** ergab der Vergleich mit V0.103 bei unverändertem Netz gleiche Ergebnisse einschließlich Graph, Routen, Kampf, Flucht, Missionen, Tod und Respawn.
3. **Nach dem Netzausbau** bestanden der erneute Vergleich, die unabhängige Prüfung aller Start-Ziel-Paare und die Browserprüfung der tatsächlichen Wegsuche. Graph, Reichweiten, Fluchtpfade und Zielpositionen werden getrennt von den unveränderten Regeln geprüft.
4. **Nach den Kartenoptionen** bestanden alle vier Schalterkombinationen im 3D-Canvas und im 2D-SVG sowie der Test nach Neuladen. Das Haussymbol und der Text der Gebäudekarte blieben erhalten. Die [Kontrollkarte](wege.svg) wurde zusätzlich visuell geprüft.

## Spiel und Daten

| Prüfung | Beobachtung |
| --- | --- |
| Inhalte | Alle 3.864 unterschiedlichen untersuchten Textfragmente der alten Inline-Skripte sind mit mindestens ihrer bisherigen Häufigkeit vorhanden. Der AST-Vergleich berücksichtigt literale Texte und Vorlagenfragmente ab sechs Zeichen mit Buchstaben. Pfade, Version, Speicherschlüssel und zwei konfigurierte Standardwerte werden normalisiert. |
| Regeln | Gleiche Startwerte, Würfelprüfungen, Uhrzeiten, Inventaraktionen, Aufträge, Waldflucht, Hubschrauberlandung und Abflug, Treffer, Tod, Respawn und Zeitlimit. Interne Logikprüfungen ohne Fehlermeldungen. |
| Flucht | Beim Test ab 000 mit Bedrohung auf 014 war das frühere gewählte Ziel 008. Jetzt führt der Weg über 789 zu 012. Kosten, Erfolg, Phase und Restschritte stimmen überein. |
| Zombies | Verfolgung von allen 161 neuen Feldern zum Ziel 074. 160 legale Schritte zum näheren Nachbarn. Auf 789 blieb der Zombie stehen, da der einzige kürzere Schritt auf das für ihn gesperrte Kirchenfeld 000 führt. |
| Spielstände | In V0.103 gespeicherte Bewegungsphase auf 074 mit vier Restschritten, Statuswerten und Kampagnenmarker in V0.104 geladen. Dann auf 700 gespeichert und erneut geladen. Der alte Speicherwert blieb bytegleich. Übernahme aus V0.008 und Isolation des Testmodus ebenfalls geprüft. |
| Bedienung und Testlabor | Verschieben, Pinch-Zoom, Ausrichtungswechsel, W6, Wohnhaus, Fortsetzen, SMS, Abstimmung, W20, Nacht, Attribute, Start von Einzel- und Gemeinschaftskampf, freie Bewegung und Editor geprüft. Alle vier Endvorschauen geöffnet und weitergeschaltet. Testansichten für Mauer, Tor und Trümmer sowie 2D-Ersatzansicht geprüft. |

## Wegenetz und Balance

| Messung | V0.103 | V0.104 |
| --- | ---: | ---: |
| Felder | 157 | 318 |
| Ungerichtete Verbindungen | 180 | 356 |
| Summe der Linienlängen, einschließlich geteilter Teilstücke | 7.986 m | 13.393 m |
| Median der Abstände entlang der Wege | 44,08 m | 37,28 m |
| Mittlerer kürzester Weg zwischen alten Orten | 10,87 Schritte | 12,57 Schritte |
| Im Mittel erreichbare Felder in fünf Schritten ab alten Orten | 24,50 | 25,29 |
| Erreichbare Ziele ab 000 für W6 von 1 bis 6 | 2 / 8 / 15 / 23 / 33 / 47 | 2 / 6 / 12 / 19 / 27 / 38 |

Alle 318 Felder sind verbunden. Keine doppelten Koordinaten oder Kanten. Alle neuen Felder haben den normalen Feldtyp und liegen innerhalb der Mauer, außerhalb der Trümmerzonen. Keine Verbindung schneidet ein Stahlsegment. Beim Erzeugen wurde jede Feldmitte mit 5 cm Toleranz gegen die OSM-Achsen geprüft, jeder Weg mit 6 cm. Der kleinste direkte Abstand beträgt 10,82 m. Entlang der Straßen reichen die Abstände von 12,73 bis 55,36 m. Abzweige unter 11 m Abstand werden teilweise zusammengefasst.

Von 12.246 ungeordneten Paaren alter Orte sind 84 Wege kürzer, 2.745 gleich und 9.417 länger. Die mittlere Zahl der Schritte steigt um **15,6 %**. Ab der Kirche 000 steigt der kürzeste Weg zum Auto 005 von 2 auf 3, zum Festplatz 106 von 4 auf 5, zum Wald 174 von 6 auf 9 und zur Werkstatt 067 von 3 auf 4 Schritte. Zu 074 und 107 steigt er von 5 auf 6, zu 631 von 14 auf 16 und zu 015 von 11 auf 15.

Für zeitkritische Missionen können mehr Züge nötig sein. Sicht und Bewegung der Zombies zählen weiterhin Felder. Bei kürzeren Abständen decken sie weniger Meter ab. Das Zeitlimit, die Würfel und die übrigen Regeln wurden nicht nachjustiert. Eine Aussage zur Siegquote erfordert vollständige Spielserien.

## Projektion und Leistung

Je Neigung wurden 101 logarithmisch verteilte Kameraradien von 28 bis 3.000 geprüft. Über alle Stichproben waren alle 318 IDs vertreten. Die Mitte entsprach der Babylon-Projektion. Kein Feldkreis überlappte einen anderen.

| Ansicht | Sichtbare Feldmessungen | Ergebnis inkl. Rand |
| --- | ---: | --- |
| Draufsicht, β = 0,035 | 13.563 | 77,5 % der Fahrbahn |
| ISO, β = 0,79 | 14.995 | 77,5 % |
| Starke Neigung, β = 1,12 | 18.283 | 200 unter 75 % wegen Kollisionsschutz, keine über 80 % |

Die folgende Einzelmessung nutzte pro Version einen frischen Browserkontext, lokales HTTP ohne simulierte Netzlatenz und eine Renderbreite von 555 Pixeln. Die Ressourcengrößen stammen aus den jeweiligen Browser-Performance-Einträgen.

| Messung | V0.103 | V0.104 |
| --- | ---: | ---: |
| Menü bereit | 3.507 ms | 1.614 ms |
| Menü-Ressourcen | 1.282.316 B | 1.137.016 B |
| Spielstart bis erste Kartenmarker | 6.673 ms | 3.870 ms |
| Ressourcen im Kartenframe | 12.415.159 B | 12.437.818 B |
| CPU-Zeit für Einblendungen, Mittel aus 30 Kameraänderungen | 2,73 ms | 1,93 ms |
| 1.000 Distanzabfragen mit zehn wiederkehrenden Startorten | 11,1 ms | 27,3 ms |

Die Distanzabfragen waren in diesem Lauf langsamer. Die Messwerte schwanken zwischen Läufen. Das sind weder garantierte Ladezeiten noch Bildraten. Offen bleiben echte iPhone-Safari-Messungen einschließlich Speicherverbrauch, dauerhafter Bildrate und Wärmeentwicklung, weitere extreme Kamerawinkel sowie vollständige Mehrspielerpartien über alle Entscheidungszweige. Der Textvergleich prüft keine dynamisch zusammengesetzten Dialogabläufe.

## Wiederholen

Im Repository `python -m http.server 8071` starten. In einem zweiten Terminal werden Python mit Playwright, Chromium unter `/usr/bin/chromium` und für den Textvergleich Node mit auflösbarem Acorn 8 benötigt.

```sh
cd spiel104
set -e
base=http://127.0.0.1:8071
python -B tools/build.py
python -B tests/network.py
node tests/contents.cjs
python -B tests/compare.py "$base/spiel/" "$base/spiel104/"
for test in routes scale smoke lab source fallback outros zone_browser options performance
do
  python -B "tests/$test.py" "$base/spiel104/"
done
```
