# Testbericht · Rettigheim 3D V0.106

Vergleich mit [V0.105](../spiel105/) aus Commit `9285d89`. Lokaler HTTP-Server, Chromium mit Playwright, Touch-Emulation und SwiftShader. Hauptformat 844 × 390 CSS-Pixel. Die ergänzenden Prüfungen der Drehung und Bedienflächen umfassen 390 × 844 und 667 × 375. Die Messungen sind keine Messungen auf einem iPhone.

[Häuser bei 06:00 Uhr](docs/haus.png) · [Mittag](docs/tag.png) · [Nacht](docs/nacht.png) · [Straßenansicht](docs/ego.png) · [Kontrollkarte](wege.svg)

## 1 · Himmel

* `sky.py` prüft die Spieluhr bei 06:00, 12:00, 19:15 und 23:00 Uhr. Wolkenversatz bei ruhender Ego-Kamera, Sonne tagsüber und Mond bei Nacht über dem Horizont, Sternanteil mittags 0, abends 0,076 und nachts 1. Skybox nach Wechsel in die ISO-Kamera aktiv. Keine gemeldeten Shader- oder Ladefehler.
* Die Kameratests prüfen Rundumsicht und Höhenwinkel. Der Tagesverlauf ist stilisiert. In der üblichen nach unten gerichteten ISO-Ansicht verdeckt der Boden einen Großteil des Himmels.

## 2 · Gebäude

* 1.606 Gebäude aus derselben Geometriedatei wie in V0.105. Keine Veränderung der LoD2-Flächen. Die neuen Fenster, Bauteile, Texturen und Gebrauchsspuren sind Schätzungen. Der Atlas benötigt 715.169 Byte, die Normal Map 634.292 und die komprimierte Bauteilliste 256.782.
* `details.py` prüft die Darstellung an Feld 014. Von 37.309 Teilen waren dort in Ego 1.084 aktiv, darunter 244 feine Teile. Die Zahl der Babylon-Instanzen entspricht dem ausgewählten Satz. Ein Bildvergleich bei identischer Kamera mit und ohne Zusatzteile zeigte eine sichtbare Änderung. Die Auswahl erfolgt nach Abstand zum einzelnen Teil, unabhängig davon, ob es vor oder hinter der Kamera liegt.

| ISO-Kameraradius | Aktive Zusatzteile | Davon nur bis 40 m |
| --- | ---: | ---: |
| 28 m | 1.035 | 267 |
| 80 m | 693 | 0 |
| 340 m | 0 | 0 |

## 3 · Feldnetz

| Messung | V0.105 | V0.106 |
| --- | ---: | ---: |
| Felder | 318 | 679 |
| Ungerichtete Verbindungen | 356 | 717 |
| Abschnitte über 25 m | 331 | **0** |
| Kürzester Abschnitt mit Geländehöhe | 12,736 m | 12,520 m |
| Median mit Geländehöhe | 37,346 m | 18,181 m |
| Längster Abschnitt mit Geländehöhe | 55,539 m | **24,956 m** |
| Längster Abschnitt in der Horizontalen | 55,364 m | 24,946 m |
| Gesamtlänge horizontal | 13.392,697 m | 13.392,697 m |

* `network.py` und `geography.py` prüfen alle Feldpaare, IDs, Positionen, Straßenprofile, Gebäudeanker, Endpunkte und Kurven. Die 361 neuen Felder 861–1221 sind normale Lauffelder. Alle 679 Felder sind gegenseitig erreichbar. Beim Zusammensetzen der alten Linien wird jedes neue Teilstück genau einmal verwendet. Abweichung der Straßenlinien unter 0,00001 m. Die Messung folgt den Kurven und allen Schnitten durch Geländedreiecke des Spielmodells. Sie ist keine Vor-Ort-Vermessung.
* Keine doppelten Felder, keine Überlappungen. Kleinster Abstand zwischen Feldrändern 3,280 m. Alle Kreisscheiben liegen vollständig auf dem Gelände und außerhalb der Trümmerzonen und der Mauer. Die Mittellinien halten mindestens 4,004 m Abstand zum Schutt, 3,999 m zur Mauer und 8,852 m zum Kartenrand. Auf dem bereits begehbaren Außenweg zu 016 und 015 liegt das neue Zwischenfeld 1164. Es gibt keinen zusätzlichen Durchbruch.
* `camera.cjs` prüft 1.434 Fahrten in beiden Richtungen einschließlich Abbrüchen und 34.460 Positionen in 1,70 m Augenhöhe. Der bestehende Schlenker um eine Fassade liegt jetzt auf 309–1086 und misst einschließlich Korrektur 20,829 m. Kleinster horizontaler Abstand der Kameralinien zu den geprüften LoD2-Wänden 0,464 m.
* `scale.py` prüft 101 Zoomwerte von 28 bis 3.000 m bei drei Neigungen. Alle 679 Felder kamen vor. Bei Draufsicht und normalem ISO betrug der Durchmesser einschließlich Rand in 29.014 bzw. 32.411 Messungen 77,5 % der projizierten Straßenbreite. Keine Überlappungen. Bei maximaler Neigung von 1,12 rad verkleinerte der bestehende Überlappungsschutz 986 von 39.498 Darstellungen auf unter 75 %. In Ego liegen die Markierungen mit 77,5 % Durchmesser auf der Fahrbahn.

### Folgen für Bewegung und Missionen

Von 50.403 Paaren bisheriger Felder benötigen 50.341 mehr Schritte und 62 gleich viele. Der Mittelwert steigt von 16,29 auf 32,80 Schritte. Von den alten Startpunkten aus sind mit fünf Punkten durchschnittlich 15,29 statt 22,03 Ziele erreichbar. Von der Kirche aus erreicht man mit einem bis sechs Punkten jetzt 2, 4, 8, 12, 19 bzw. 28 Ziele.

| Ab Kirche 000 | Schritte bisher → neu | Erwartete W6-Würfe bisher → neu |
| --- | ---: | ---: |
| 005 | 3 → 4 | 1,36 → 1,59 |
| 106 · Hubschrauber | 5 → 8 | 1,85 → 2,78 |
| 174 · Wald | 9 → 19 | 3,04 → 5,91 |
| 067 | 4 → 8 | 1,59 → 2,78 |
| 074 | 6 → 10 | 2,16 → 3,32 |
| 015 | 15 → 33 | 4,76 → 9,90 |

Die Erwartungswerte gelten für den kürzesten Weg mit gleichverteiltem W6. Für jede Reststrecke wird ein Wurf plus der Mittelwert der sechs möglichen weiteren Wartezeiten angesetzt. Überzählige Punkte am Ziel verfallen in der Rechnung. Umwege, Kampf, Ereignisse und Wartezüge fehlen. Das sind Schätzungen für einen Reiseabschnitt und keine gemessenen Missionsdauern.

Die Zeitgrenze und das Abflugfenster bleiben unverändert. Mehr benötigte Züge können die Rettung erheblich erschweren. Auch Zombies legen bei gleicher Schrittzahl meist weniger Meter zurück. Feldbasierte Wahrnehmung reicht räumlich oft weniger weit. `routes.py` prüft die Verfolgung Richtung 074 von 522 Feldern ab Nummer 700 aus. 521 gültige Schritte verringerten die Entfernung. Auf 1053 blieb der Zombie regelgerecht stehen, weil der kürzeste Weg über die gesperrte Kirche führte. Die Spielbalance wurde nicht nachjustiert.

## Spiel und Kompatibilität

* `contents.cjs` findet nach Bereinigung von Versions- und Pfadangaben alle 3.963 unterschiedlichen geprüften Textfragmente wieder. Die Verzeichnisse `src/data/` und `src/config/` stimmen byteweise überein. `compare.py` vergleicht unter anderem Attribute, Zeit, Würfel, Inventar, Aufgaben, Wald, Hubschrauber, Schaden, Tod, Respawn und Mitternacht. Abweichende Reichweite und Fluchtziele folgen dem neuen Netz.
* `routes.py` setzt einen in V0.105 geschriebenen Spielstand auf 074 mit vier Restpunkten, Statuswerten und Kampagnendaten fort, speichert auf 1221 und lädt erneut. Der ursprüngliche Speichereintrag bleibt bytegleich. `lab.py` prüft zusätzlich die Trennung von Testmodus und Partie, Einzel- und gemeinsamen Kampf.
* `street.py` prüft unter anderem einen echten Tipp von 000 nach 1053 mit vier auf drei Punkte, Abbruch, Kreuzung, Fund, Gebäude, Ereignis vor dem Ziel, Kampf am letzten Schritt, NPC Alex, Spielerwechsel, Taschenlampe und gespeicherte Ansicht. `switches.py`, `smoke.py`, `options.py`, `fallback.py` und `zone_browser.py` prüfen Ansichten, Gesten, Größe, Kartenoptionen, 2D-Bewegung, SMS, Abstimmung, Mauer, Durchlass und Trümmer.
* `source.py` prüft zusätzlich die Übernahme eines Speicherstands aus V0.008, getrennte Speicherschlüssel und Auflösungswechsel. `outros.py` startet alle vier Endvorschauen, lädt das erste Bild, schaltet weiter und überspringt den Rest. Das prüft nicht das Erspielen aller vier Enden.

## Ladezeit und Rechenaufwand

Ein Vergleichslauf mit je frischem Browserkontext und ohne künstliche Netzlatenz. Das Menü wurde bis zum Startsignal gemessen, die Zeit zur Karte separat vom Spielstart mit übersprungenem Prolog bis zu den ersten projizierten Feldern. Beide Karten renderten intern mit 555 Pixeln Breite.

| Messwert aus `performance.py` | V0.105 | V0.106 |
| --- | ---: | ---: |
| Menü | 1.807 ms | 1.189 ms |
| Kartenstart | 4.739 ms | 3.420 ms |
| Erfasste Ressourcen im Kartenfenster bis dahin | 12.467.521 Byte | 13.440.066 Byte |
| 1.000 Wegabfragen mit wiederkehrenden Startpunkten | 8,4 ms | 1,3 ms |
| Mittlerer Aufwand der Kartenmarkierungen bei Drehung über 30 Aktualisierungen | 2,72 ms | 1,67 ms |

Die Messung der Markierungen umfasst den JavaScript-Aufruf und keine vollständige GPU-Bildzeit. In Ego waren es 1,24 ms pro Aktualisierung bei 60 Aufrufen. Die Projektion berechnet die Bildschirmmatrix einmal pro Bild und nutzt die projizierten Endpunkte mehrfach. Im ersten Durchlauf vor dieser Optimierung lag der Aufwand für die drehende Karte bei 5,17 ms. Die Laufzeiten schwanken mit der Systemlast. Daraus lässt sich kein verlässlicher Geschwindigkeitsvorteil ableiten. Die Bytezahlen erfassen keine noch ausstehenden oder später nachgeladenen Inhalte.

## Grenzen und offene Tests

* Physisches iPhone mit Safari, Speichergrenze, Wärmeentwicklung und Bildrate über längere Partien sind offen. Bei reduzierter Auflösung können feine Kanten flimmern. Die komprimierten Bauteile benötigen im Browser `DecompressionStream`, wenn der Webserver sie nicht bereits entpackt liefert. Bei einem Ladefehler dieser optionalen Datei bleiben die Grundgebäude sichtbar.
* Bauteile wurden stichprobenartig visuell geprüft. An geneigten Straßen oder ungewöhnlichen Fassaden können Anschlüsse, Eingänge und Stufen vom Gelände oder von der Textur abweichen. Keine Einzelprüfung aller 1.606 Häuser.
* Die Verkleinerung bei extremer Neigung ist oben quantifiziert. Die Tests bestätigen Spielabläufe und Wege, aber keine unveränderte Gewinnchance oder vollständige Kampagne unter Zeitdruck.

## Wiederholen

Im Repository-Stamm `python -m http.server 8076` starten. In einem zweiten Terminal mit Python, NumPy, Shapely 2.1, Playwright, Chromium unter `/usr/bin/chromium`, Node und Acorn 8 ausführen.

```sh
set -e
cd spiel106
node tests/camera.cjs
node tests/contents.cjs
python -B tests/network.py
python -B tests/geography.py
url=http://127.0.0.1:8076/spiel106/
python -B tests/compare.py http://127.0.0.1:8076/spiel105/ "$url"
for test in sky details routes scale street switches smoke lab options fallback zone_browser source outros performance
do
  python -B "tests/$test.py" "$url"
done
```
