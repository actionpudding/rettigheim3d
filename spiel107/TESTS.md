# Testbericht · Rettigheim 3D V0.107

Vergleich mit V0.106 aus `2175efb`, Musik aus `b654577`. Lokaler HTTP-Server, Chromium mit Playwright, Touch-Emulation und SwiftShader. Hauptformat 844 × 390 CSS-Pixel. Die angegebenen Werte sind keine Messungen auf einem physischen iPhone.

[Erkundungskarte](docs/karte.png) · [Hochformat](docs/hoch.png) · [Fassaden](docs/haus.png) · [Kirche und Sockel](docs/ego.png) · [Weißmodell in ISO](docs/iso.png) · [Weißmodell in Ego](docs/weiss.png)

## 1 · Weißmodell

`clay.py` schaltet den Modus über den tatsächlichen Schalter im 3D-Menü in Draufsicht, ISO und Ego jeweils ein und wieder aus. Die Tests vergleichen die Materialreferenzen aller vorhandenen Meshes und die Canvasbilder mit reduzierter Bewegung. Das Bild muss sich beim Aktivieren ändern. Nach dem Ausschalten ist weniger als 1 % abweichender Bildpunkte zulässig. Die Materialreferenzen blieben gleich. Nach dem Rückwechsel unterschieden sich 30 Bildpunkte in Draufsicht, 42 in ISO und 180 in Ego. Die Prüfung umfasst sechs Shadergruppen für Boden, Grün und Stadtmöbel, Sperrzone, Fassaden und Dächer einschließlich Fundamenten, Himmel und Bauteile. Die Spielfiguren und Markierungen verwenden ihre eigenen Materialien.

## 2 · Fassaden

`tools/architecture.py` hat 1.606 Gebäude durchlaufen. Alle 26.887 Wanddreiecke stammen aus der unveränderten LoD2-Datei. Auf 6.518 geeigneten Wandabschnitten prüft der Generator mögliche Öffnungen. Schmale, verdeckte oder ungeeignete Wände bleiben ganz oder teilweise frei. Die Geschosshöhe liegt zwischen 2,78 und 3,35 m. Giebel werden unabhängig von den unteren Fensterreihen geprüft.

| Ergebnis | Anzahl |
| --- | ---: |
| Reguläre Fenster | 12.028 |
| Giebelfenster | 684 |
| Bogenfenster | 34 |
| Fensterbänke | 12.746 |
| Türen | 549 |
| Tore | 952 |
| Verworfene Vorschläge wegen Umriss, Rand oder bereits belegter Fläche | 2.145 |
| Verworfene Vorschläge wegen Gelände, Nachbarn oder Wegenetz | 918 |

Die Ablehnungen zählen Platzierungsvorschläge, nicht nachgewiesene Fehler der alten Textur. Der Generator prüft die komplette Hüllfläche eines Elements und anschließend die gerundeten Koordinaten der exportierten Öffnung erneut. Keine fehlgeschlagene Einschlussprüfung. Fassadendetails, Materialzustand und Eingänge sind gestalterische Annahmen.

`details.py` prüft die reale Darstellung mit und ohne Zusatzteile an Feld 014. 54.207 Teile insgesamt, in Ego 2.368 aktiv, davon 318 feine Teile. Die Zahl der Babylon-Instanzen stimmt mit der Auswahl überein. Das Ein- und Ausblenden der Geometrie verändert das Bild.

| Kameraradius ISO | Aktiv | Davon feine Teile |
| --- | ---: | ---: |
| 28 m | 2.253 | 327 |
| 80 m | 1.791 | 0 |
| 340 m | 0 | 0 |

## 3 · Bodenkontakt

`tools/contact.py` schneidet jede Grundkante an allen Grenzen und Diagonalen der Dreiecke des ausgelieferten Geländemodells. Es berücksichtigt den im Renderer verwendeten Höhenversatz von 140,35 m. Auf jedem so entstehenden Teilstück ist der Höhenverlauf linear. Sockel beginnen am unveränderten Gebäudefuß und reichen mindestens 5,5 cm in den Boden. Sie sind ein separates Mesh.

* 11.433 Grundkanten geprüft. 7.792 mit mindestens einer positiven Lücke, größte Lücke vor Korrektur 0,969 m. 34.270 ergänzte Dreiecke. Alle geprüften unteren Sockelkanten liegen unter dem Gelände.
* 1.750 Bäume, 480 Büsche, 1.328 Hecken, 740 Zäune und 280 Laternen auf gültige Geländeproben geprüft. Die Endpfosten folgen der Hangneigung. Kein positiver Abstand des mittleren Pfostens in der Prüfung. Die entfernte Baumdarstellung reicht bis ins Erdreich.
* 1.030 Wandsegmente entlang ihrer Achse kontrolliert. Bereits vorher mindestens 0,318 m Einbindung. Kein Versetzen der Mauer. Die blaue Komponente der vorhandenen Lichtmaske enthält zusätzliche geglättete Kontaktschatten. Es handelt sich um vorberechnete Schatten.
* `zone_browser.py` prüft Übersicht, Mauer, Durchlass, beide Trümmerzonen, Nacht und Sparmodus.

## 4 · Musik

`audio.py` prüft die identische Datei mit 4.799.859 Byte, die Medienwiedergabe im Browser und den Web-Audio-Pegel. Vor dem ersten echten Klick blieb das Medium pausiert. Die Wiedergabezeit stieg nach dem Klick an. Der Schleifenschalter war aktiv. Der Test simuliert die Start- und Endsignale einer Sprachdatei und öffnet die Szenenanzeige. Bei 45 % Musiklautstärke sank der Pegel von 0,324 auf 0,072. Nach der Szene erreichte er bei 80 % den Wert 0,576. Stummschalten blendete auf null aus und pausierte das Medium. Regler und Stummschaltung blieben nach Neuladen erhalten. Der vollständige Schleifenübergang und die Lautstärke auf iOS wurden nicht akustisch geprüft.

## 5 · Persönliche Karte

* `explore.py` startet zwei Figuren auf 000. Nach zwei getrennten Bewegungen hat Mira genau 000 und 1053, Ada genau 000 und 1055 besucht. Bei geöffnetem Dialog wechselten Name und Zähler mit dem aktiven Spieler. Tippen, Verschieben, Vergrößern, Pinch-Zoom und Zentrieren führten weder zu Bewegung noch zur Aufdeckung weiterer Felder. Nach Neuladen blieb Ada aktiv mit vier Punkten. Ein anschließender freier Testsprung auf 1053 erzeugte keine Besuchsliste und der reguläre Speichereintrag blieb bytegleich.
* `rotation.py` isoliert die Kartenoberfläche und prüft das Verhältnis von Zeichenpuffer und angezeigter Fläche bei emulierter Pixeldichte 3. Nach einer Korrektur der Größenanpassung waren die Puffer bei 844 × 390, 390 × 844 und 667 × 375 jeweils exakt doppelt so groß wie das innere Canvas. Keine Überschneidung der Bediengruppen.
* `street.py` prüft den realen Tipp von 000 nach 1053 mit vier auf drei Punkte. Eine während der nächsten Fahrt geöffnete Karte ließ Feld und Restpunkte unverändert. Rückkehr in Ego, Rundumsicht, Kreuzungen, Fund, Gebäude, Ereignis vor dem Ziel, Kampf am letzten Schritt mit anschließendem Ereignis, NPC Alex, Spielerwechsel, Nacht und Taschenlampe bestanden.
* `routes.py` lädt einen in V0.106 erzeugten Spielstand auf 074. Genau 074 wird zunächst bekannt. Name, vier Restpunkte, Gesundheit, Infektion, Energie und Kampagnendaten bleiben erhalten. Speichern und Laden auf Feld 1221 bestanden. Der alte Eintrag bleibt bytegleich. 521 gültige Verfolgungsschritte und ein regelbedingter Halt des Zombies auf 1053 vor der Kirche.
* `fallback.py` deaktiviert WebGL. Die vollständige Testkarte bleibt verborgen. Weder der alte Bewegungseinstieg noch die Auswahl ohne 3D-Renderer bewegen die Figur. Der persönliche Kartendialog bleibt nutzbar.

## Regression und Leistung

* `compare.py` vergleicht unter anderem Feldnetz, Reichweiten, Attribute, Würfelproben, Uhr, Ereignisdaten, Inventar, Aufgaben, Wald, Hubschrauber, Flucht, Schaden, Tod, Respawn und Mitternacht direkt mit V0.106. Keine Abweichung der geprüften Ergebnisse. `src/data/`, `src/config/` und `board.js` stimmen byteweise überein. `contents.cjs` findet nach Versionsbereinigung von 3.964 unterschiedlichen geprüften Textfragmenten alle bis auf den gezielt aktualisierten Anleitungstext zur Ego-Ansicht wieder.
* 679 Felder und 717 Verbindungen unverändert. Größte Entfernung entlang der Straße mit Gelände 24,955873 m. Keine Kollision mit Sperrflächen. `camera.cjs` prüft 1.434 gerichtete Fahrten und Abbrüche mit 34.460 Augenpositionen.
* `scale.py` prüft 101 Zoomwerte an drei Neigungen. Alle 679 Felder kamen vor. 77,5 % Durchmesser einschließlich Rand in 29.014 Messungen in Draufsicht und 32.411 in ISO. Keine Überlappungen. Am maximalen Neigungswinkel von 1,12 rad verkleinert der unveränderte Überlappungsschutz 986 von 39.498 Darstellungen unter 75 %.
* `lab.py` prüft Testmenü, Attribute, Infektion, Inventar, Nacht, Spielleiter, Perspektivwechsel, Einzel- und gemeinsamen Kampf sowie die Trennung von Test- und Spielspeicher. `outros.py` öffnet alle vier Endvorschauen und prüft erstes Bild, Weiterschalten und Abbruch.
* `switches.py` prüft die Testkamera und Mehrfingergesten bei 667 × 375, 390 × 844 und 844 × 390. Die Kamera driftete nicht und die geprüften Bedienelemente überlappten sich nicht. `smoke.py` prüft die Laboransichten, W6, Hauskarte, SMS, Abstimmung, Missionssuche, Nacht und Wechsel der Ausrichtung.
* Beim Rückwechsel aus der 2D-Referenz gab es zunächst veraltete Beschriftungen. Das Kartenfenster aktualisiert nun die Beschriftung direkt beim Wiederaufnehmen. Eine ausstehende Renderanforderung bleibt bis zur Darstellung erhalten. Der erneute Test mit `options.py` bestätigte alle vier Kombinationen der beiden Beschriftungsschalter und die Gebäudekarte. Der Orientierungstest gleicht die Zeichenfläche mit der inneren Größe des Kartendialogs ab, einschließlich des zwei Pixel breiten Unterschieds durch den Dialograhmen.

### Lokale Messung

Ein einzelner Lauf von `performance.py` in separaten kalten Browserkontexten im Testmodus bei 555 Pixeln interner Renderbreite. Während der Messung liefen weitere Tests. Kein simuliertes Mobilfunknetz. Gemessen wurde bis zum Menüsignal und dann ab Spielstart bis zum ersten Feld. Nicht alle optionalen Inhalte sind zu diesem Zeitpunkt geladen.

| Messwert | V0.106 | V0.107 |
| --- | ---: | ---: |
| Menü | 3.813 ms | 5.006 ms |
| Kartenstart | 9.964 ms | 8.703 ms |
| Erfasste Ressourcen im Kartenfenster | 13.440.066 Byte | 14.845.130 Byte |
| Mittlerer JS-Aufwand für Markierungen bei Kameradrehung, 30 Aufrufe | 9,92 ms | 4,37 ms |

Die Zusatzdaten erhöhen den erfassten Umfang der Karte um etwa 1,41 MB. Die Musik wird separat gestreamt. In Ego dauerte eine Aktualisierung der Markierungen im Mittel 4,36 ms bei 60 Aufrufen. Das sind keine vollständigen GPU-Bildzeiten. Die wechselnde Last und Softwaregrafik lassen keine belastbare Aussage über einen Geschwindigkeitsvorteil oder tatsächliche iPhone-Bildraten zu.

## Grenzen und ausstehende Prüfungen

* Physisches iPhone mit Safari, realer Audiofreigabe nach Gerätelock, Unterbrechungen durch Anrufe, Lautstärke über Bluetooth, längerem Betrieb, Speicherdruck und thermischer Drosselung. Alte Safari-Versionen ohne `DecompressionStream` benötigen bereits entpackte Geometriedaten vom Server.
* Die Sichtprüfung ist eine Stichprobe. Die mathematische Prüfung ersetzt keine fotografische Kontrolle aller Häuser und Anschlüsse. Die Daten haben begrenzte Genauigkeit. Geländemodell, Türhöhen, Sockelfarbe und tatsächliche Bebauung können voneinander abweichen. Feine Kanten können im Sparmodus flimmern. Die Kontaktschatten folgen dem statischen Modell.
* Bei sehr schräger Testkamera ist der oben beschriebene Überlappungsschutz weiterhin aktiv. Testbewegungen sind absichtlich von persönlicher Erkundung ausgeschlossen. Ein vollständiger Spielabend mit mehreren Personen und das reguläre Erreichen aller vier Enden stehen aus.

## Reproduktion

Im Repository-Stamm `python -m http.server 8077` starten. Ein zweites Terminal mit Python, NumPy, Shapely 2.1, Pillow, Playwright, Chromium unter `/usr/bin/chromium`, Node und Acorn 8 verwenden. Die Geometriegeneratoren und ihre Prüfungen sind in [README.md](README.md) aufgeführt. Die Testprofile verwenden keinen persönlichen Browserspeicher.

```sh
set -e
cd spiel107
cmp board.js ../spiel106/board.js
cmp 'assets/audio/Restrained Pulse.mp3' '../Restrained Pulse.mp3'
node tests/camera.cjs
node tests/contents.cjs
python -B tests/geography.py
url=http://127.0.0.1:8077/spiel107/
python -B tests/compare.py http://127.0.0.1:8077/spiel106/ "$url"
for test in clay details zone_browser audio explore rotation street routes scale lab switches options fallback smoke outros performance
do
  python -B "tests/$test.py" "$url"
done
```
