# Werkzeuge

Die Skripte, mit denen Figuren, Pflanzen, Tiere, Stimmen und Musik gerechnet und das Spiel geprüft wurde. Zum Spielen wird nichts davon gebraucht.

| Ordner | Inhalt |
|---|---|
| `baum`, `flora`, `natur` | Bäume, Büsche, Gras, Steine |
| `figuren`, `tiere`, `tierbau` | Menschen, Bewegungen, Tiere |
| `stimmen`, `musik` | Sprachaufnahmen, Musik der Szenen |
| `compliance` | Lizenzprüfung |
| `test` | Prüfskripte. `test/akte` spielt die fünf Akte durch, `test/akte/a5.js` alle fünf Enden, `test/nachsp.js` das Nachspiel |

Die Skripte erwarten die Ordner `/home/claude/spiel`, `/home/claude/bau` und `/home/claude/test`. Wer sie anderswo benutzt, passt diese Pfade an.

Nicht enthalten sind die heruntergeladenen Rohdaten (Modelle, Texturen, Aufnahmen, Sprachmodell). Herkunft und Lizenz jeder daraus gebauten Datei stehen in `compliance/inventar.csv`.
