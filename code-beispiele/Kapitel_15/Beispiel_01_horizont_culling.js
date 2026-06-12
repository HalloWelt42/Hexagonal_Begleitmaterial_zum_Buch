// Kapitel 15: Horizont-Culling auf der Kugel
// Ein Skalarprodukt entscheidet, ob eine Zelle hinter dem Horizont liegt.
// Reine Mathematik ohne Engine, mit Plausibilitätstests.
// Ausführen: node Beispiel_01_horizont_culling.js

function dot(a, b) {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

function laenge(a) {
  return Math.hypot(a[0], a[1], a[2]);
}

function norm(a) {
  const l = laenge(a);
  return [a[0] / l, a[1] / l, a[2] / l];
}

// kamPos relativ zum Kugelmittelpunkt, R = Kugelradius.
// zellNormale = normierte Zellposition auf der Einheitskugel.
export function hinterDemHorizont(zellNormale, kamPos, R) {
  const d = laenge(kamPos);
  const kamRichtung = norm(kamPos);
  const horizontKos = R / d;
  return dot(zellNormale, kamRichtung) < horizontKos;
}

function main() {
  const R = 1;

  // Kamera weit weg auf der x-Achse: fast die halbe Kugel ist sichtbar
  const weitWeg = [100, 0, 0];
  console.log("Kamera bei Abstand 100:");
  console.log("  Zelle direkt vor der Kamera sichtbar:",
    !hinterDemHorizont([1, 0, 0], weitWeg, R));
  console.log("  Zelle auf der Rückseite verworfen:",
    hinterDemHorizont([-1, 0, 0], weitWeg, R));
  console.log("  Zelle seitlich (knapp vor 90 Grad) sichtbar:",
    !hinterDemHorizont(norm([0.02, 1, 0]), weitWeg, R));

  // Kamera nah an der Oberfläche: nur ein kleiner Fleck bleibt
  const nah = [1.05, 0, 0];
  const grenzWinkel = Math.acos(R / laenge(nah)) * 180 / Math.PI;
  console.log(`\nKamera bei Abstand 1,05: Horizont bei ${grenzWinkel.toFixed(1)} Grad`);
  console.log("  Zelle 10 Grad seitlich sichtbar:",
    !hinterDemHorizont([Math.cos(0.1745), Math.sin(0.1745), 0], nah, R));
  console.log("  Zelle 30 Grad seitlich verworfen:",
    hinterDemHorizont([Math.cos(0.5236), Math.sin(0.5236), 0], nah, R));

  // Anteil verworfener Zellen einer gleichverteilten Stichprobe
  let verworfen = 0;
  const N = 10000;
  for (let i = 0; i < N; i++) {
    // gleichmäßig auf der Kugel: Fibonacci-Spirale
    const z = 1 - (2 * i + 1) / N;
    const radius = Math.sqrt(1 - z * z);
    const winkel = i * 2.399963229728653;   // goldener Winkel
    const zelle = [radius * Math.cos(winkel), radius * Math.sin(winkel), z];
    if (hinterDemHorizont(zelle, [3, 0, 0], R)) verworfen++;
  }
  console.log(`\nKamera bei Abstand 3: ${(verworfen / N * 100).toFixed(1)} % ` +
    "der Zellen liegen hinter dem Horizont (erwartet: gut 50 %)");
}

main();
