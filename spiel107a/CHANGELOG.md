# Rettigheim 3D · V0.107a

Ausgangsversion [V0.107](../spiel107/) aus Commit `8134d1c`. Der neue Ordner ist unabhängig von der Vorgängerversion.

* Start und bestätigte Ankünfte decken je Figur einen Kreis von **25 m Radius** auf. Die Kreise werden bei jedem Kartenaufruf aus der Besuchsliste neu gezeichnet. Bereits gespeicherte Besuche profitieren sofort vom größeren Radius.
* Im Testlabor werden Besuche nun ebenfalls erfasst. Jeder Testspieler besitzt eine eigene Karte im Arbeitsspeicher. Ein freier Sprung erschließt nur das Ziel und keine dazwischenliegenden Felder. Bei Kampftests gilt die tatsächliche Startposition.
* Aufdeckung, Markierungen und Beschriftungen verwenden dieselbe kreisförmige Maske. Zweifingerzoom bezieht sich auf die Position innerhalb des Canvas.
* Reguläre Partien übernehmen die Daten von V0.107 in einen neuen Speicherbereich. Das Testlabor bleibt davon getrennt.

[Bedienung](README.md) · [Testbericht](TESTS.md)
