# Rätselabend

Ein vollständig statisches, deutschsprachiges Rätselspiel für GitHub Pages.
Keine Installation, keine Bibliothek, kein Server und keine externen Bildquellen nötig.

## Spielen

Öffne `index.html` in einem aktuellen Browser. Alle Dateien und der Ordner `assets` müssen dabei im selben Ordner bleiben.

- Wähle in Runde 1 und 2 die Hundemotive. Mit **Nächster Hinweis** oder einem Klick auf ein verdecktes Feld zeigst du den jeweils nächsten Begriff.
- **Antwort einloggen** sperrt die Hinweise und merkt sich die angezeigte mögliche Punktzahl. Die Antwort wird erst durch **Auflösung zeigen** sichtbar.
- Die Punkte werden nicht automatisch verbucht. Notiere sie während des Spiels und gib die endgültige Summe vor dem Finale ein.
- Die Wand startet ihre drei Minuten erst mit **Wand aufdecken**. Richtige Vierergruppen bleiben farbig markiert. Falsche Kombinationen wackeln kurz und werden deselektiert.
- Im Finale kosten Buchstaben mit Häufigkeitsangabe 2 Punkte, Buchstaben mit Position 3 Punkte und Tipps 6 Punkte. Alle Käufe werden unmittelbar abgezogen. Frequenzen beziehen sich auf die noch verdeckten (nicht gekauften) Buchstaben; eingetippte Vermutungen werden dabei nicht berücksichtigt.
- Der Spielstand wird im Browser lokal gespeichert. **Neu starten** setzt ihn nach Bestätigung zurück.

## Bilder und Antworten austauschen

Im Ordner `assets/` liegen jeweils vier PNG-Platzhalter für die beiden Bilderrätsel:

| Dateien | Runde |
| --- | --- |
| `verbindung-1.png` bis `verbindung-4.png` | Was verbindet die 4 Begriffe? (Mops) |
| `folge-1.png` bis `folge-4.png` | Wie lautet der vierte Begriff? (Dackel) |

Ersetze diese PNG-Dateien durch deine Bilder (gleiche Dateinamen). Wenn du lieber JPEG oder WebP verwendest, ändere die Dateipfade unter `images` in `raetsel.js`. Die Bilder werden vollständig angezeigt, ohne auf ein Quadrat zugeschnitten zu werden.

**Wichtig:** Trage vor dem Spiel in `raetsel.js` bei den beiden Bilderrätseln die gewünschte Auflösung unter `answer` und ggf. `explanation` ein.
Die übrigen Fragen, Lösungen, Hundereihenfolge, Kosten und Tipps findest du ebenfalls in dieser Datei.

Die Hundeporträts sind in einem gemeinsamen Bild `assets/hunde.png` gespeichert und werden über CSS als einzelne Kacheln angezeigt. Die abgebildeten Hunde sind KI-generierte Platzhalter.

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
