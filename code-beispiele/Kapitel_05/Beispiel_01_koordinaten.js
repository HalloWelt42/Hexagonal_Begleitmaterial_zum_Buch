// Kapitel 5: Koordinaten für Sechsecke
// Offset (odd-r), Axial und Cube samt Umrechnungen und Roundtrip-Test.
// Ausführen: node Beispiel_01_koordinaten.js

// Die sechs Richtungsvektoren in Cube-Koordinaten (q + r + s = 0)
export const RICHTUNGEN = [
  { q: +1, r: 0, s: -1 },  // 0: Ost
  { q: +1, r: -1, s: 0 },  // 1: Nordost
  { q: 0, r: -1, s: +1 },  // 2: Nordwest
  { q: -1, r: 0, s: +1 },  // 3: West
  { q: -1, r: +1, s: 0 },  // 4: Südwest
  { q: 0, r: +1, s: -1 },  // 5: Südost
];

export function nachbar(zelle, richtung) {
  const d = RICHTUNGEN[richtung];
  return { q: zelle.q + d.q, r: zelle.r + d.r, s: zelle.s + d.s };
}

// Axial <-> Cube: die dritte Koordinate ist reine Buchhaltung
export function zuCube(axial) {
  return { q: axial.q, r: axial.r, s: -axial.q - axial.r };
}

export function zuAxial(cube) {
  return { q: cube.q, r: cube.r };
}

// Offset (odd-r) <-> Axial
export function oddrZuAxial(spalte, zeile) {
  const q = spalte - ((zeile - (zeile & 1)) / 2);
  return { q: q, r: zeile };
}

export function axialZuOddr(axial) {
  const spalte = axial.q + ((axial.r - (axial.r & 1)) / 2);
  return { spalte: spalte, zeile: axial.r };
}

// String-Schlüssel für Maps
export function schluessel(zelle) {
  return zelle.q + "," + zelle.r;
}

function main() {
  // Invariante prüfen: jede Richtung erhält q + r + s = 0
  for (const d of RICHTUNGEN) {
    console.assert(d.q + d.r + d.s === 0, "Richtungsvektor verletzt Invariante");
  }

  // Beispiel aus dem Buch: ein Schritt nach Nordosten
  const start = { q: 2, r: 3, s: -5 };
  const ziel = nachbar(start, 1);
  console.log("Von (2,3,-5) nach Nordosten:", ziel);
  console.assert(ziel.q + ziel.r + ziel.s === 0, "Probe fehlgeschlagen");

  // Roundtrip Offset -> Axial -> Offset über ein 100x100-Feld
  let fehler = 0;
  for (let zeile = 0; zeile < 100; zeile++) {
    for (let spalte = 0; spalte < 100; spalte++) {
      const axial = oddrZuAxial(spalte, zeile);
      const zurueck = axialZuOddr(axial);
      if (zurueck.spalte !== spalte || zurueck.zeile !== zeile) fehler++;
    }
  }
  console.log(`Roundtrip odd-r <-> axial: ${fehler} Fehler bei 10000 Zellen`);
}

main();
