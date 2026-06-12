// Kapitel 12: das Ikosaeder in die Fuller-/Dymaxion-Lage drehen
// Gram-Schmidt-Dreibein aus zwei Ecken, Rotationsmatrix, Probe gegen
// Grays publizierte Vertexkoordinaten.
// Ausführen: node Beispiel_02_fuller_rotation.js

// ---- Vektor- und Matrixhelfer ---------------------------------------
function dot(a, b) {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

function kreuz(a, b) {
  return [a[1] * b[2] - a[2] * b[1],
          a[2] * b[0] - a[0] * b[2],
          a[0] * b[1] - a[1] * b[0]];
}

function sub(a, b) {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}

function skal(a, f) {
  return [a[0] * f, a[1] * f, a[2] * f];
}

function norm(a) {
  const l = Math.hypot(a[0], a[1], a[2]);
  return [a[0] / l, a[1] / l, a[2] / l];
}

// Matrizen als Array dreier Spaltenvektoren
function matMul(A, B) {
  const zeile = (M, i) => [M[0][i], M[1][i], M[2][i]];
  return [0, 1, 2].map((spalte) =>
    [0, 1, 2].map((i) => dot(zeile(A, i), B[spalte])));
}

function transponiert(M) {
  return [0, 1, 2].map((i) => [M[0][i], M[1][i], M[2][i]]);
}

function wende(M, v) {
  return [
    M[0][0] * v[0] + M[1][0] * v[1] + M[2][0] * v[2],
    M[0][1] * v[0] + M[1][1] * v[1] + M[2][1] * v[2],
    M[0][2] * v[0] + M[1][2] * v[1] + M[2][2] * v[2],
  ];
}

// ---- Das Dreibein-Rezept aus dem Buch -------------------------------
// z zeigt auf a, x ist der zu a senkrechte Anteil von b, y ergänzt.
function dreibein(a, b) {
  const z = norm(a);
  const x = norm(sub(b, skal(z, dot(b, z))));
  const y = kreuz(z, x);
  return [x, y, z];
}

function main() {
  // Quelle: Standard-Ikosaeder mit Ecke 1 am Nordpol und Ecke 2
  // auf Länge 0 bei Breite arctan(1/2)
  const u1 = [0, 0, 1];
  const b = Math.atan(0.5);
  const u2 = [Math.cos(b), 0, Math.sin(b)];

  // Ziel: Grays Fuller-Ecken 1 und 2 als Einheitsvektoren
  const v1 = [0.420152, 0.078145, 0.904083];
  const v2 = [0.995005, -0.091348, 0.040147];

  // M = Bziel * (Bquelle)^T bildet u1 auf v1 und u2 auf v2 ab
  const M = matMul(dreibein(v1, v2), transponiert(dreibein(u1, u2)));

  // Probe 1: die beiden definierenden Ecken landen exakt richtig
  const fehler1 = Math.hypot(...sub(wende(M, u1), norm(v1)));
  const fehler2 = Math.hypot(...sub(wende(M, u2), norm(v2)));
  console.log("Fehler Ecke 1:", fehler1.toExponential(2));
  console.log("Fehler Ecke 2:", fehler2.toExponential(2));
  console.assert(fehler1 < 1e-5 && fehler2 < 1e-5, "Rotation trifft nicht");

  // Probe 2: M ist eine echte Rotation (orthogonal, Determinante +1)
  const MtM = matMul(transponiert(M), M);
  const istEinheit = [0, 1, 2].every((i) => [0, 1, 2].every((j) =>
    Math.abs(MtM[i][j] - (i === j ? 1 : 0)) < 1e-12));
  console.log("M^T * M = Einheitsmatrix:", istEinheit);

  // Probe 3: Nordpol in Breite/Länge der Fuller-Lage
  const p = wende(M, u1);
  const breite = Math.asin(p[2]) * 180 / Math.PI;
  const laenge = Math.atan2(p[1], p[0]) * 180 / Math.PI;
  console.log(`Ecke 1 nach Drehung: ${breite.toFixed(2)} Grad Nord, ` +
              `${laenge.toFixed(2)} Grad Ost`);
  console.log("(Grays Wert: 64,70 Grad Nord, 10,54 Grad Ost)");
}

main();
