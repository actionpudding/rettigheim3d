# Rettigheim 3D · V0.103 auf Basis von V0.008

[Spiel starten](https://actionpudding.github.io/rettigheim3d/spiel/) · [Änderungen](CHANGELOG.md) · [Testbericht](TESTS.md) · [Feldregister](felder.md) · [Skriptinventar](skripte.md)

Lokales Brettspiel für 1–5 Personen auf einem Gerät. Für Safari im Querformat gestaltet. **Neues Spiel** öffnet die Charakterauswahl. **Weiter** blättert durch den Prolog. Das Foto umdrehen und **Abenteuer beginnen** wählen.

- Unten würfeln und eine grüne Nummer antippen. Der Pfeil schließt den Zug ab. Das Personensymbol öffnet die Charakterkarte mit Handy, Inventar und Attributen. Das Aktionssymbol wechselt abhängig von der Situation.
- Vor dem Wurf folgt die Draufsicht, danach die schräge Perspektive. Ein Finger verschiebt die Karte. Zwei Finger zoomen, drehen oder neigen sie durch paralleles Wischen. Doppeltippen auf freie Karte zoomt. **ISO** zentriert die Spielfigur, **OBEN** zeigt die Übersicht.
- Das Zahnrad auf der Karte öffnet die Karteneinstellungen mit Ortsauswahl, Qualität, Feldnummern und automatischer Perspektive. Das Zahnrad der unteren Leiste öffnet die Spieloptionen. **2D** und **3D** wechseln die Ansicht derselben Partie.
- V0.103 speichert wie V0.100 unter `rettigheim3d-v100-`. Beim ersten Aufruf im selben Browser und auf derselben Domain werden vorhandene Werte einmalig übernommen. Vorrang hat V0.008, danach folgen die erste V0.100-Fassung und die älteren Quellen der V0.008-Migration. Das Kopieren verändert die vorherigen Speicherschlüssel nicht. Eine Partie auf einem anderen Gerät wird nicht automatisch synchronisiert.

## Kartenausschnitt V0.103

[Kontrollkarte in der Ausrichtung des Screenshots](zuschnitt.svg)

Die farbigen Freihandlinien der 1099 × 1039 Pixel großen Vorlage wurden von Hand erfasst. Die Zuordnung zu Kartenlabor 06a über Kartenränder und Straßenverlauf ist näherungsweise. Der Zuschnitt folgt vollständigen 8-m-Zellen. Die Grenzen sind gestalterische Vorgaben. Die Ruinen und die Befestigung sind fiktiv.

- **Rot** entfällt in den 3D-Daten. Der Generator schneidet vier Straßenschichten, Gelände, vollständige Gebäude samt Fassaden, Vegetation und Ausstattung zu. Die Bodentexturen behalten die ursprünglichen UV-Koordinaten. Außerhalb des Ausschnitts werden die Bilddaten geleert. Die früheren Karten und das optionale 2D-Brett bleiben erhalten.
- **Gelb** ersetzt intakte Häuser, Gärten und Vegetation durch zwei Trümmerflächen mit acht Hausruinen und 984 Schutthaufen. Die südliche Markierung wurde bis zum Ortsrand außerhalb der Mauer erweitert, um die angeschnittene Häuserzeile zu erfassen. Alte Straßen bleiben sichtbar. Kein Spielweg und kein Feld liegen in diesen Zonen. Der kleinste Abstand zum Spielnetz beträgt rund 99 m.
- **Blau** folgt der Vorlage mit lokalen Ausweichbögen um erhaltene Gebäude. Die Abweichung zur digitalisierten Linie beträgt bis zu rund 13 m. 1.030 geneigte Segmente folgen dem triangulierten Gelände. Die Felder der Stahlwand sind bis zu 4 m lang und 4 m hoch, darüber liegt ein 1,5 m hoher Drahtaufsatz. Pfosten und Diagonalstreben sind Geometrie, das Drahtgeflecht ist eine durchbrochene Shader-Fläche. Profilrippen und Rost werden im Shader erzeugt. Schatten sind vorberechnet.

### Konflikt mit der Spielfeldverbindung

Die Mauer kreuzt die Verbindung **460–016**. Die Felder **016 und 015** liegen außerhalb der Mauer im verbleibenden Kartenausschnitt. Hier bleibt ein rund 12,4 m breiter Durchlass. Das Spielnetz und die Bewegung wurden dafür nicht geändert. Die Straße endet hinter 015 am Kartenrand. Weitere sichtbare Straßen ohne Spielkante können an der Mauer enden.

Die ursprünglichen Fluchtziele 005 (Auto), 106 (Hubschrauber) und 174 (Wald) bleiben innerhalb der Mauer. Die drei Ziele liegen rund 372, 291 und 139 m von ihr entfernt. Feld 631 bei der Waldkapelle bleibt rund 20 m entfernt. Die drei verankerten Gebäudemodelle sind erhalten. Die Mauer ist Kulisse und verändert weder Fluchtbedingungen noch den Verlauf der Endsequenzen.

### Reproduktion

Aus dem Ordner spiel/ mit Python, NumPy, Pillow und Shapely 2.1:

```sh
python -B tools/zone.py
python -B tools/import_game.py
python -B tools/verify_zone.py
```

Der erste Schritt erzeugt die zugehörigen Kartendaten in `zone/` und die Kontrollkarte. Das zweite Skript erzeugt die Spielseiten und passt den Renderer aus 06a für die gekürzten Daten an. `zone/environment.js` wird dabei überschrieben. Das Feldregister und die Modellnummern in `felder.md` beziehen sich weiterhin auf 06a vor dem Zuschnitt.

## Testumgebung

Im Hauptmenü **Test** auswählen. Die [Testsitzung](https://actionpudding.github.io/rettigheim3d/spiel/?test=1) startet in einem neuen Dokument. Alle 34 Zugriffe auf den Browserspeicher laufen dort über eine leere Map im Arbeitsspeicher, einschließlich Migration, Editor, Einstellungen und automatischer Speicherung. Neu laden oder **Test beenden** verwirft die Testdaten.

- Für Attribute die normale Charakterauswahl verwenden. Im Testdialog lassen sich Gesundheit, Energie, Infektion, Unverwundbarkeit, Startzeit, Zeitstopp, Zombiehäufigkeit und NPC-Sichtbarkeit einstellen. Das vollständige Inventar erhält die erste Figur.
- **Freie Bewegung** erlaubt direkte Feldwahl für Ereignisse, Gebäude und Begegnungen. Für W6-Züge ausschalten. W20-Proben können automatisch gelingen.
- Einzel- und Doppelkampf starten direkt ohne Prolog. Beim Doppelkampf die zweite Person über **um Hilfe bitten** einladen und die Unterstützung bestätigen.
- Die Leiste **Test** im Spiel bietet Missionen, Logikprüfungen, Spielleiter-Editor und Enden I–IV. Im Editor lädt ein Feldtipp die Felddaten. **Feld ansehen** bewegt nur die Kamera. Die Anzeige nennt beim Öffnen unter anderem Auflösung, Kamerawinkel, Radius und sichtbare Felder.
- Über **Test → 3D & Kamera** im laufenden Testspiel lassen sich Stahlmauer, Durchlass, Trümmer Süd und Trümmer West ansehen. Die Figur bleibt stehen.
- Die Endvorschauen mit wählbarer NPC-Besetzung sind bereits vor der Charakterauswahl verfügbar. Sie überspringen die Missionsvoraussetzungen.

## Ausgangscode und Aufbau

Die [index.html im Stamm](https://github.com/actionpudding/rettigheim3d/blob/1ded180c562b3d156226717e1a792d20d9a9abbb/index.html) enthält V0.008. Titel, Startmenü und Paket-08-Code bestätigen die Version. Sie hat 23.450.851 Bytes und SHA-256 `0515dfd1856b65c549a317fb1fb40d27f7073560b8e8638edfd5be57e8c09981`. Die Regelbezeichnung V1.066 kommt innerhalb dieser Datei vor. Zum Erzeugen des Spiels ist kein anderes Repository nötig.

`tools/import_game.py` liest die Ausgangsdatei und belässt ihre 73 ausführbaren Skripte in Parserreihenfolge. Der Generator prüft die Ausgangsdatei anhand ihres Hashes. Die Migration in Block 3 schreibt in einen separaten Namensraum. Der letzte Block lädt `world.html` anstelle des alten komprimierten Spielbretts. Die anderen 71 Blöcke werden nach Rückumwandlung der Versionsangaben, Medienpfade und Speicherschlüssel bytegenau verglichen. Das [Inventar](skripte.md) nennt die Zeilennummern der V0.008-Datei.

- Die ursprünglichen Aktionen, Dialoge, Würfel, Regeln, Charakterkarte und die RTG3D-Schnittstelle laufen im Hauptdokument. Die Brücke in `bridge.js` ergänzt die Umschaltung auf das SVG-Brett und `testing.js` verwaltet die Testoberfläche. Die ursprünglichen Vorschauen sind auch mit `?qa=1` in einer isolierten Sitzung erreichbar.
- `world.html` leitet sich aus Kartenlabor 06a ab und enthält die Kartenbedienung aus V0.008. `hud.js` empfängt über `__rettigheim.receiveState` den vom Spiel bereitgestellten Zustand. Eingaben gehen über `RTG3D.selectField` zurück. Die Karte entscheidet nicht über Würfe, Kampf oder Missionen.
- `view.js` verwendet die Kamerasteuerung und die Höhenabfrage von 06a. Figuren werden instanziert und entlang der Wegstützpunkte bewegt. Eine projizierte Zeichenebene zeigt Wege und Felder. Die Feldmitten bleiben auf ihren Straßenpunkten. Der Außendurchmesser beträgt 77,5 % der senkrecht zur projizierten Straßenlinie gemessenen Fahrbahnbreite ohne Gehwege. Bei drohender Überdeckung schrumpfen beide Kreise proportional. Für kleine Felder gilt ein separater Tippradius von 22 CSS-Pixeln. Bei fast gleich weit entfernten Zielen erscheint eine Auswahlliste.
- Der Renderer nutzt die Detailstufen und Texturatlanten von 06a. Im Ruhezustand und bei verdeckter Karte pausiert er. Im Modus Auto wählt er auf Touch-Geräten mit gemeldeten höchstens vier logischen Kernen oder höchstens 4 GB Gerätespeicher den Sparmodus. Die Qualitätsstufe Hoch verwendet bis zu 1,5 Renderpixel je CSS-Pixel.
- Für den Betrieb müssen die vorhandenen lokalen Medien und Kartenverzeichnisse erreichbar sein. Eine einzelne heruntergeladene HTML-Datei reicht dafür nicht aus. Die Originalregeln benötigen weiterhin das Browser-DOM.

## Kartenquellen und Lizenzen

- [Kartenlabor 06a](../kartenlabor06a/README.md) als Ausgangsdaten. V0.103 zeigt einen Ausschnitt mit 1.606 LoD2-Gebäuden, 164 OSM-Wegen und einem aus DGM1 abgeleiteten 8-m-Geländeraster. Der Spielgraph hat eigene Kanten und benutzt nur einen Teil der sichtbaren Straßen.
- Datenquelle LGL, [www.lgl-bw.de](https://www.lgl-bw.de/), [dl-de/by-2-0](https://www.govdata.de/dl-de/by-2-0), geändert und zugeschnitten. [© OpenStreetMap-Mitwirkende](https://www.openstreetmap.org/copyright), [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/), einschließlich der abgeleiteten OSM-Geodaten. [Schätzungen und Aufbereitung](../kartenlabor06/README.md). [Babylon.js, Apache 2.0](../Babylon-License.md) und [Hinweise](../Babylon-NOTICE.md).
- Spieltexte, Grafiken und Ton stammen aus V0.008. Die bereits in `spiel/media/` vorhandene SVG-Hintergrundkarte dient der Registrierung und der optionalen 2D-Ansicht. Bestehende Bildhinweise bleiben erhalten. Die Geodatenlizenzen gelten nicht automatisch für Spiel und Medien.

## Georeferenzierung

`tools/register.py` liest die endgültigen Feldkoordinaten und die Linienzüge aus dem Original. Die Kirche dient als erster Bezugspunkt. Eine affine Ausgleichsrechnung verwendet anschließend 3.799 Polygonpunkte der Originalgrafik und das lokale OSM-Modell. Der Median der Abweichung zur nächsten Referenzstützstelle beträgt rund 2,3 cm innerhalb dieser beiden abgeleiteten Datensätze. Das ist keine Aussage zur Vermessungsgenauigkeit. Alle 157 Felder liegen rechnerisch weniger als 5 cm von einer OSM-Wegachse entfernt. Alle 180 Linienzüge liegen im Ausschnitt von 06a.

Die Spielfigur bleibt auf der Straße. Ein goldener Hinweis zeigt bei der Kirche und der Waldkapelle auf das zugeordnete Dach, bei Feld 073 auf das angenommene Gemeindehaus. Die 17 weiteren Spielorte haben keine gesicherte Gebäudeidentität. Besonders 025 und 037 weichen von der naheliegenden Ortsbezeichnung ab. Das [Register](felder.md) führt die Zuordnung für alle Felder und die nächsten Modellumrisse separat auf. Die Spielorte sind keine aktuellen Geschäftsadressen oder Empfehlungen für Fluchtwege.
