# Werkstatt: eine Mini-Hexsphere von Grund auf

Das komplette Projekt aus Kapitel 17: eine drehbare Wabenkugel im Browser,
auf der eine Einheit per Mausklick mit A* über Gras, Wald und Berg läuft
und Wasser umgeht.

## Starten

ES-Module brauchen einen lokalen Webserver, Doppelklick auf die HTML-Datei
funktioniert nicht:

```bash
npm install
npm start          # oder: npx serve .
```

Dann http://localhost:3000 öffnen.

## Bedienung

- Ziehen: Kugel drehen (Orbit-Steuerung)
- Mausrad: zoomen
- Klick auf ein Feld: die Einheit läuft auf dem günstigsten Weg hin

## Aufdrehen

In `spiel.js` die Konstante `M` ändern:

| M  | Welt          | Zellen |
|----|---------------|--------|
| 1  | Dodekaeder    | 12     |
| 2  | GP(2,0)       | 42     |
| 4  | GP(4,0)       | 162    |
| 8  | GP(8,0)       | 642    |
| 16 | GP(16,0)      | 2562   |

Andere Welt? In `spiel.js` die Saat bei `zufallAb(7)` ändern.

## Dateien

- `hexsphere.js`: reine Geometrie (Ikosaeder, Unterteilung, Dual),
  läuft auch in Node oder einem Worker
- `spiel.js`: Szene, Terrain, Picking, A*, Bewegung
- `index.html`: lädt Three.js per Import-Map

Wenn etwas nicht läuft: Kapitel 17 enthält eine Diagnoseliste
("Wenn es nicht läuft") mit den typischen Unfällen.
