# Na, was denn?

Ein vollständig statisches, deutschsprachiges Knobelspiel angelehnt an Only Connect und Sag's doch einfach.

## Spielen

Öffne `index.html` in einem aktuellen Browser. Alle Dateien und der Ordner `assets` müssen dabei im selben Ordner bleiben.

- Wähle in Runde 1 und 2 die Hundemotive. Mit **Nächster Hinweis** oder einem Klick auf ein verdecktes Feld zeigst du den jeweils nächsten Begriff.
- **Antwort einloggen** sperrt die Hinweise und merkt sich die angezeigte mögliche Punktzahl. Die Antwort wird erst durch **Auflösung zeigen** sichtbar.
- Bewerte die Antworten nach der Auflösung als richtig oder falsch; die Punkte werden automatisch erfasst. Bei der Wand gibst du zusätzlich an, wie viele Oberthemen du richtig hattest. Vor dem Finale wird dein Punktestand angezeigt und kann angepasst werden.
- Die Wand startet ihre drei Minuten erst mit **Wand aufdecken**. Richtige Vierergruppen bleiben farbig markiert. Falsche Kombinationen wackeln kurz und werden deselektiert.
- Im Finale kosten Buchstaben mit Häufigkeitsangabe 2 Punkte, Buchstaben mit Position 3 Punkte und Tipps 6 Punkte. Alle Käufe werden unmittelbar abgezogen. Frequenzen beziehen sich auf die noch verdeckten (nicht gekauften) Buchstaben; eingetippte Vermutungen werden dabei nicht berücksichtigt.
- Der Spielstand wird im Browser lokal gespeichert. **Neu starten** setzt ihn nach Bestätigung zurück.

## Bilder und Antworten austauschen

Im Ordner `assets/` liegen jeweils vier JPEG-Bilder für die beiden Bilderrätsel:

| Dateien | Runde |
| --- | --- |
| `verbindung-1.jpeg` bis `verbindung-4.jpeg` | Was verbindet die 4 Begriffe? (Mops) |
| `folge-1.jpeg` bis `folge-4.jpeg` | Wie lautet der vierte Begriff? (Dackel) |


**Wichtig:** Trage vor dem Spiel in `raetsel.js` bei den beiden Bilderrätseln die gewünschte Auflösung unter `answer` und ggf. `explanation` ein.
Die übrigen Fragen, Lösungen, Hundereihenfolge, Kosten und Tipps findest du ebenfalls in dieser Datei.

Die Hundeporträts sind in einem gemeinsamen Bild `assets/hunde.jpeg` gespeichert und werden über CSS als einzelne Kacheln angezeigt. Die abgebildeten Hunde sind KI-generierte Platzhalter.

### Bildnachweise

- Die Bilder für `assets/folge-2.jpeg` bis `assets/folge-4.jpeg` sowie `assets/verbindung-1.jpeg`, `assets/verbindung-2.jpeg` und `assets/verbindung-4.jpeg` wurden mit ChatGPT (OpenAI) erstellt.
- `assets/folge-1.jpeg`: „2022-04-20 Eisbären Berlin gegen Adler Mannheim (Deutsche Eishockey-Liga 2021-22, Playoff-Halbfinale) by Sandro Halank–124.jpg“, Sandro Halank, Wikimedia Commons, lizenziert unter [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/); [Quelldatei](https://commons.wikimedia.org/wiki/File:2022-04-20_Eisb%C3%A4ren_Berlin_gegen_Adler_Mannheim_%28Deutsche_Eishockey-Liga_2021-22,_Playoff-Halbfinale%29_by_Sandro_Halank%E2%80%93124.jpg). Im Projekt verwendete Fassung: jpeg, 768 × 851 Pixel.
- `assets/verbindung-3.jpeg`: „2022-03-29 Eisbären Berlin gegen Augsburger Panther (Deutsche Eishockey-Liga 2021-22) by Sandro Halank–092.jpg“, Sandro Halank, Wikimedia Commons, lizenziert unter [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/); [Quelldatei](https://commons.wikimedia.org/wiki/File:2022-03-29_Eisb%C3%A4ren_Berlin_gegen_Augsburger_Panther_%28Deutsche_Eishockey-Liga_2021-22%29_by_Sandro_Halank%E2%80%93092.jpg). Im Projekt verwendete Fassung: jpeg, 822 × 768 Pixel.

## GitHub Pages

1. Erstelle ein Repository.
2. Lade den Inhalt dieses Ordners (nicht nur `index.html`) in das Wurzelverzeichnis des Repositorys hoch: `index.html`, `style.css`, `raetsel.js`, `app.js`, `assets/` und `.nojekyll`.
3. Aktiviere in **Settings → Pages** die Veröffentlichung vom gewünschten Branch (`main`) und Ordner `/ (root)`.
4. Öffne anschließend die von GitHub bereitgestellte Seiten-URL.

Hinweis: Bei einer statischen Website stehen die Rätselantworten im JavaScript-Quelltext. Wenn das Rätsel eine Überraschung sein soll, sollte die spielende Person vor dem Spiel weder die Website-Dateien noch den Quelltext einsehen. Die Veröffentlichung macht den Inhalt und bei einem öffentlichen Repository auch den Quelltext zugänglich.

## Dateien

- `index.html`: Grundstruktur
- `style.css`: responsives Design und Farben
- `raetsel.js`: sämtliche Inhalte, Bilder und Einstellungen
- `app.js`: Abläufe, Timer, Zustände und das Finale
- `assets/`: lokale Bilder
