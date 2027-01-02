# Erkundungskarte · V0.107a

Ausgangsstand V0.107, Commit `8134d1c`. Die Tests liefen lokal mit Chromium, Playwright und Touch-Emulation. [Testkarte](docs/testkarte.png) · [Reguläres Spiel](docs/karte.png) · [Hochformat](docs/hoch.png)

## Ursache und Ergebnis

V0.107 unterdrückte in Tests sowohl die Aufnahme der Besuche als auch die Darstellung der bekannten Felder. Beide Sperren sind entfernt. Der bestehende flüchtige Speicher bleibt für die Isolation verantwortlich. Freie Testbewegungen melden ihre Landung direkt, da sie nicht durch die reguläre Schrittlogik laufen.

| Prüfung | Ergebnis |
| --- | --- |
| Startfeld und Kartenmaske | In beiden Modi 25 m Radius. An den äußeren, geglätteten Pixeln ergaben sich rechnerisch 25,03 bis 25,04 m. Alle acht Messungen vor und nach Verschieben, Vergrößern und Verkleinern lagen weniger als einen CSS-Pixel vom Soll entfernt. Außerhalb blieb das Canvas schwarz. |
| Zwei Spieler | Mira besuchte 000 und 1053, Ada 000 und 1055. Beim Wechsel mit offener Karte aktualisierten sich Spieler und Zähler. Die Besuche blieben nach regulärem Speichern und Laden getrennt. |
| Testlabor | Für beide Testfiguren wurden getrennte Listen im Speicher angelegt. Wiederherstellen innerhalb der Sitzung gelang. Nach Neuladen und erneutem Start war nur 000 bekannt. Der reguläre lokale Speicher blieb bytegleich. |
| Migration | Ein Spielstand aus V0.107 mit 000 und 1053 wurde übernommen. Die alten Speicherschlüssel blieben unverändert. |
| Eingaben | Kartenaufruf, Tippen, Verschieben, Pinch-Zoom, Zentrieren und Schließen änderten weder Bewegungspunkte noch Feldposition. Der reguläre Test verwendete das echte 3D-Spiel. |
| Ausrichtung | 844 × 390, 390 × 844 und 667 × 375, einschließlich Rückwechsel. Keine Überlappung der geprüften Bediengruppen. Zeichenpuffer bei emulierter Pixeldichte 3 jeweils doppelt so groß wie das innere Canvas. |
| Bestand | `board.js` bytegleich mit V0.107. Kameratest mit 1.434 gerichteten Fahrten, Abbrüchen und 34.460 geprüften Positionen bestanden. |

Die isolierten Masken- und Rotationstests ersetzen das 3D-Fenster durch eine leere Seite. Der Integrationstest `explore.py` lädt Babylon.js. Kein physisches iPhone mit Safari und keine vollständige Kampagne in dieser Korrekturversion getestet. Weitere Systeme wurden aus [V0.107](../spiel107/TESTS.md) übernommen.

## Wiederholen

Im Repository-Stamm `python -m http.server 8078` starten. In einem zweiten Terminal mit Playwright, Chromium und Node ausführen.

```sh
cd spiel107a
cmp board.js ../spiel107/board.js
node tests/camera.cjs
for test in explore mask rotation
do
  python -B "tests/$test.py" http://127.0.0.1:8078/spiel107a/
done
```
