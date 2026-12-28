# Lizenznachweise

Technische Übersicht, keine Rechtsberatung.

| Lizenz | Was | Pflicht |
|---|---|---|
| GPL 3.0 | alles, was für dieses Spiel entstanden ist | Lizenztext und Quelltext weitergeben |
| MIT | three.js r188, Microsoft Rocketbox | Urheberzeile und Lizenztext beilegen |
| Apache 2.0 | Kitten TTS 2 Nano erzeugte die Stimmen (Modell liegt nicht bei), eine Tabelle in `werkzeuge/stimmen/kit.py` | Lizenztext und Hinweis |
| CC0 1.0 | 63 Werke von Poly Haven, ambientCG und OpenGameArt | keine, Urheber trotzdem genannt |
| OFL 1.1 | Schriften Grenze und Grenze Gotisch | Lizenz beilegen, Schrift nicht einzeln verkaufen |

- `inventar.csv`: jede Datei mit Prüfsumme, Herkunft, Lizenz und Bearbeitung
- `sbom.cdx.json`: Stückliste im Format CycloneDX 1.6
- `LICENSES/`: Wortlaut aller Lizenzen

`python3 werkzeuge/compliance/pruefen.py` prüft jede Datei auf Herkunft, erlaubte Lizenz, Pflichthinweise, fremde Server und Schlüssel. Mit `--schreiben` werden Inventar und Stückliste erneuert.
