# Code-Beispiele zum Buch "Hexagonal"

Begleitmaterial zum Buch **Hexagonal - Vom Sechseck in der Natur zur
Spielwelt auf der Kugel**. Pro Kapitel ein Ordner, pro Beispiel eine
eigenständige Datei. Die JavaScript-Beispiele laufen direkt mit
`node <datei>.js` (Node 18+), die Python-Beispiele mit `python <datei>.py`.

## Struktur

```
code-beispiele/
├── Kapitel_05/   Koordinatensysteme: Offset, Axial, Cube
├── Kapitel_06/   Distanz, Ringe, Spiralen, Rotation, Linien
├── Kapitel_07/   Wabenfeld zeichnen: Canvas (HTML) und SVG (Python)
├── Kapitel_08/   Wegfindung: MinHeap, BFS, Dijkstra, A*
├── Kapitel_09/   Sichtlinie und Shadowcasting in sechs Sextanten
├── Kapitel_11/   Goldberg-Polyeder: GP(m,n) durchzählen
├── Kapitel_12/   Gnomonische Projektion, Fuller-/Dymaxion-Rotation
├── Kapitel_14/   SQL-Schema, Chunks mit Ghost-Zellen, FastAPI-Schnitt
├── Kapitel_15/   Horizont-Culling auf der Kugel
└── Kapitel_17/   Werkstatt: die komplette Mini-Hexsphere (Three.js)
```

Hinweis: Kapitel 1 bis 4, 10, 13 und 16 sind Theorie- und Designkapitel,
deshalb keine eigenen Skripte.

## Konventionen

- Deutsche Umlaute in Kommentaren und Ausgaben (kein ae/oe/ue).
- Variablennamen auf Deutsch, wo es lesbar ist; Bezeichner in ASCII.
- Eigenständige Skripte mit eingebauten Proben (`console.assert`).
- Die Zählformeln aus dem Buch dienen überall als Selbsttest:
  Scheibe = 1+3N(N+1), Ring = 6d, Goldberg = 10T+2 Felder, 12 Pentagone.

## Schnellstart

```bash
# Reine Logik, keine Abhängigkeiten (Node 18+)
node Kapitel_06/Beispiel_01_gitter_werkzeuge.js
node Kapitel_08/Beispiel_02_wegfindung.js        # ASCII-Karte mit A*-Pfad
node Kapitel_09/Beispiel_02_sichtfeld_shadowcasting.js
node Kapitel_17/Beispiel_01_geometrie_test.js    # Hexsphere-Zählformeln

# Im Browser, ohne Installation
open Kapitel_07/Beispiel_01_wabenfeld.html       # interaktives Wabenfeld

# Python, ohne Abhängigkeiten
python3 Kapitel_07/Beispiel_02_wabenfeld_svg.py

# FastAPI-Skizze (pip install fastapi uvicorn)
uvicorn Kapitel_14.Beispiel_03_api_fastapi:app --reload
```

## Die Werkstatt (Kapitel 17)

Das Abschlussprojekt des Buchs: eine drehbare Wabenkugel im Browser,
auf der eine Einheit per Klick mit A* über die Kugel läuft.

```bash
cd Kapitel_17/werkstatt
npm install
npm start
```

## Reihenfolge zum Lernen

1. **Kapitel 5** - Koordinaten verstehen (Cube-Invariante q+r+s=0)
2. **Kapitel 6** - der Werkzeugkasten: Distanz, Ringe, Rotation, Linien
3. **Kapitel 7** - das erste sichtbare Wabenfeld
4. **Kapitel 8** - Wegfindung mit Terrainkosten
5. **Kapitel 9** - Sicht und Schatten
6. **Kapitel 11 und 12** - die Mathematik der Kugel
7. **Kapitel 14 und 15** - Architektur und Rendering
8. **Kapitel 17** - alles zusammen: die Mini-Hexsphere

## Unterstützen

Hexagonal ist freie Literatur. Niemand verdient pro Exemplar etwas,
niemand muss es kaufen. Wer mag, kann etwas zurückgeben:

[![Ko-fi](https://ko-fi.com/img/githubbutton_sm.svg)](https://ko-fi.com/HalloWelt42)

**Crypto:**

| Coin | Adresse |
|------|---------|
| BTC | `bc1qnd599khdkv3v3npmj9ufxzf6h4fzanny2acwqr` |
| DOGE | `DL7tuiYCqm3xQjMDXChdxeQxqUGMACn1ZV` |
| ETH | `0x8A28fc47bFFFA03C8f685fa0836E2dBe1CA14F27` |

Copyright (c) 2026 HalloWelt42
