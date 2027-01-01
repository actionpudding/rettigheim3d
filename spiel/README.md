# Rettigheim 3D · Die letzte Nacht · V0.100

[Spiel starten](https://actionpudding.github.io/rettigheim3d/spiel/) · [Änderungen](CHANGELOG.md) · [Testbericht](TESTS.md) · [Feldregister](felder.md) · [Skriptinventar](skripte.md)

Lokales Brettspiel für 1–5 Personen auf einem Gerät. Für Safari im Querformat gestaltet. **Neues Spiel** öffnet die Charakterauswahl. **Weiter** blättert durch den Prolog. Das Foto umdrehen und **Abenteuer beginnen** wählen.

- Oben links öffnet der Spielername die Charakterkarte mit Handy, Inventar und Attributen. Das Fadenkreuz zentriert die Kamera. **2D** öffnet das Originalbrett in derselben Partie, **3D** führt zurück. Bei fehlendem WebGL bleibt die 2D-Karte bedienbar.
- Unten würfeln. Grüne Nummern antippen oder **Zielfelder** nutzen. Eine grüne Linie zeigt eine erreichbare Verbindung. Kleine Verbindungslinien zu versetzten Nummern halten eng benachbarte Ziele bedienbar. Der Pfeil schließt den Zug ab. Das Aktionssymbol wechselt abhängig von der Situation.
- Ein Finger verschiebt die Karte. Zwei Finger zoomen, drehen oder neigen sie durch paralleles Wischen. Doppeltippen auf freie Karte zoomt. Vor dem Wurf folgt die Draufsicht, danach eine schräge Perspektive. Das Haus öffnet die Gebäudeaktionen, das Buch die Missionen, das Info-Symbol die Spielanleitung und das Zahnrad die Optionen.
- Die Partie bleibt lokal im jeweiligen Browser. Speicherschlüssel beginnen mit `rettigheim3d-0100-`. Das Spiel liest und überschreibt keine Spielstände des Originals. Die Version lädt mit HTTP(S) und benötigt die bestehenden Kartenordner im selben Repository.

## Quellen und Versionsprüfung

- [actionpudding/eldoria · index.html](https://github.com/actionpudding/eldoria/blob/4d3a89cec83bbceb9b98ee39a5887b29be09c40a/index.html) bei `4d3a89cec83bbceb9b98ee39a5887b29be09c40a`. SHA-256 der 22.591.895 Bytes ist `97eed202411f893ae817f58f8f7d06a01756e9535673ef41b13c7db613538648`. Dokumenttitel und letzter Regelblock belegen V1.066. Die älteren Anzeigen V1.016 und 0.9.47a im Quelltext sind kein zuverlässiger Versionsnachweis.
- [Kartenlabor 06a](../kartenlabor06a/README.md) bei `194c5fb208d084e1cd1d866b3c70ddc4f233bab4`. 1.956 LoD2-Gebäude, 200 Wege und das aus DGM1 abgeleitete 8-m-Geländeraster. Die Karten- und Kameradateien bleiben unverändert. Der Spielgraph hat eigene Kanten und benutzt nur einen Teil der sichtbaren Straßen.
- Datenquelle LGL, [www.lgl-bw.de](https://www.lgl-bw.de/), [dl-de/by-2-0](https://www.govdata.de/dl-de/by-2-0), geändert und zugeschnitten. [© OpenStreetMap-Mitwirkende](https://www.openstreetmap.org/copyright), [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/), einschließlich der abgeleiteten OSM-Geodaten. [Schätzungen und Aufbereitung](../kartenlabor06/README.md). [Babylon.js, Apache 2.0](../Babylon-License.md) und [Hinweise](../Babylon-NOTICE.md).
- Spieltexte, Grafiken und Ton stammen aus dem bereitgestellten Original. Bestehende Bildhinweise bleiben erhalten. Die Geodatenlizenzen gelten nicht automatisch für Spiel und Medien. Eine separate Rechteprüfung der Originalmedien steht aus.

## Aktiver Code und Grenzen der Trennung

`index.html` führt die 69 Skriptblöcke in ihrer ursprünglichen Reihenfolge aus. [Das Inventar](skripte.md) enthält Quellzeilen, Prüfsummen und statisch erkennbare Deklarationen. Ein automatisches Entfernen älterer Definitionen würde auch weiterhin aufgerufene Funktionen löschen. Viele Überschreibungen speichern erst den Vorgänger und rufen ihn später auf.

| System | Maßgebliche Stellen in V1.066 |
|---|---|
| Start und Laden | Charaktervalidierung ab Zeile 98. Das Ende von prologue1005 ab 744 übernimmt die ausgewählten Spieler. resume92 ab 218 wird unter anderem in 620 und 1200 ergänzt. |
| Zustand und Zug | render ab 125 erhält 26 weitere Zuweisungen. Der letzte Block 1257–1258 prüft Gesundheit und Infektion sowie Warnungen. endTurn ab 135 nutzt advanceTurnCore1038 und turnHooks1065a. Weitere Hüllen in 286, 387 und 480 berücksichtigen Kartenwechsel und ausstehende Abstimmungen. |
| Bewegung | Der Einzelschritt in 129 wird in 453–456 in die Wegsuche mit Unterbrechungen eingebunden. Die Hülle in 813 behandelt den Testmodus. Der Kartenumbau in 911 ersetzt den früheren Graphen und migriert Positionen. |
| Würfel und Kampf | Die Originalanimation projiziert rotierende W6 und W20. Audio und die späteren Würfelhüllen bleiben aktiv. fightResolved ab 244 nutzt battleSequence1063b, die Fluchtprüfungen in 50–53 und den aktuellen Kampfzustand. Die ältere Funktion fightResolvedOriginal71 allein wäre unvollständig. |
| Missionen und Dialoge | Gebäudesuchen in 26–31, Abstimmung in 386–387, NPC-Aufgaben und Auto/Wald ab 427, Helikopter ab 794 und 867, Fundzettel und SMS ab 1082, Rückgewinnung und Ausgänge ab 1161. Die ursprünglichen Ereignis-, Beute-, Entscheidungs- und Dialoghandler laufen weiter. |
| Spielende | Gemeinsamer Sequenzspieler ab 914, Routen ab 1014, 1022, 1040 und 1045. Weitere Abschluss- und Ausstiegsprüfungen bleiben in den Originalskripten. |

`bridge.js` folgt erst danach. Die Brücke liest den Zustand nach dem Original-Rendering, bündelt gleichzeitige Änderungen und gibt der Karte nur Anzeigedaten. Ziele stammen aus den aktiven Routen, die Zombiesicht berücksichtigt Sichtweite und Taschenlampe. Ein Feldtipp löst den ursprünglichen Feldhandler aus. Die Karte würfelt nie und entscheidet nicht über Wege, Ereignisse oder Kampfausgänge.

`world.html` kapselt die 06a-Szene im eigenen Dokument. `view.js` verwendet deren Kamera, Höhenabfrage und Renderzyklus. Die Figuren bestehen aus zusammengefassten, instanzierten Teilen. Die Bewegung interpoliert zwischen den vom Spiel gemeldeten Feldern über die Wegstützpunkte. Die Nummern und Linien liegen auf einer projizierten Zeichenebene. Bei unveränderter Kamera und unverändertem Zustand entfällt das Neuzeichnen. Die Karte übernimmt die Detailstufen, Texturatlanten, Instanzen und Ruhephasen von 06a. Auf Touch-Geräten mit gemeldeten höchstens vier logischen Kernen oder höchstens 4 GB Gerätespeicher aktiviert sie den Sparmodus.

Die neue Darstellung ist vom Regelsystem getrennt. Das Original selbst bleibt DOM-abhängig. Mehrere seiner Renderfunktionen verändern Zustand, verwalten Dialoge oder bereiten Routen vor. Deshalb bleibt das ursprüngliche SVG als funktionale 2D-Ansicht im Dokument. Eine eigenständig ohne Browser laufende Regelbibliothek liegt nicht vor.

## Georeferenzierung

`tools/register.py` liest die endgültigen Feldkoordinaten und die Linienzüge aus dem Original. Die Kirche dient als erster Bezugspunkt. Eine affine Ausgleichsrechnung verwendet anschließend 3.799 Polygonpunkte der Originalgrafik und das lokale OSM-Modell. Der Median der Abweichung zur nächsten Referenzstützstelle beträgt rund 2,3 cm innerhalb dieser beiden abgeleiteten Datensätze. Das ist keine Aussage zur Vermessungsgenauigkeit. Alle 157 Felder liegen rechnerisch weniger als 5 cm von einer OSM-Wegachse entfernt. Alle 180 Linienzüge liegen im Ausschnitt von 06a.

Die Spielfigur bleibt auf der Straße. Ein goldener Hinweis zeigt bei der Kirche und der Waldkapelle auf das zugeordnete Dach, bei Feld 073 auf das angenommene Gemeindehaus. Die 17 weiteren Spielorte haben keine gesicherte Gebäudeidentität. Besonders 025 und 037 weichen von der naheliegenden Ortsbezeichnung ab. Das [Register](felder.md) führt die Zuordnung für alle Felder und die nächsten Modellumrisse separat auf. Die Spielorte sind keine aktuellen Geschäftsadressen oder Empfehlungen für Fluchtwege.
