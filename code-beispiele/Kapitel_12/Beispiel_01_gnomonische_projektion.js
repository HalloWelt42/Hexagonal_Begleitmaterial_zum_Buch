// Kapitel 12: die gnomonische Projektion, vorwärts und rückwärts
// Formeln nach Snyder (USGS), mit Roundtrip-Test.
// Ausführen: node Beispiel_01_gnomonische_projektion.js

// Vorwärts: Kugel -> Tangentialebene. Winkel im Bogenmaß,
// (phi1, lambda0) ist der Tangentialpunkt.
export function gnomonischVorwaerts(phi, lambda, phi1, lambda0, R) {
  const cosC = Math.sin(phi1) * Math.sin(phi)
             + Math.cos(phi1) * Math.cos(phi) * Math.cos(lambda - lambda0);
  if (cosC <= 0) return null;  // auf oder hinter dem Horizont: kein Bild
  const k = 1 / cosC;
  const x = R * k * Math.cos(phi) * Math.sin(lambda - lambda0);
  const y = R * k * (Math.cos(phi1) * Math.sin(phi)
          - Math.sin(phi1) * Math.cos(phi) * Math.cos(lambda - lambda0));
  return { x, y };
}

// Rückwärts: Tangentialebene -> Kugel.
export function gnomonischRueckwaerts(x, y, phi1, lambda0, R) {
  const rho = Math.hypot(x, y);
  if (rho === 0) return { phi: phi1, lambda: lambda0 };
  const c = Math.atan(rho / R);
  const sinC = Math.sin(c);
  const cosC = Math.cos(c);
  const phi = Math.asin(cosC * Math.sin(phi1)
            + (y * sinC * Math.cos(phi1)) / rho);
  // atan2 statt atan, sonst landet die Länge im falschen Quadranten
  const lambda = lambda0 + Math.atan2(
    x * sinC,
    rho * Math.cos(phi1) * cosC - y * Math.sin(phi1) * sinC
  );
  return { phi, lambda };
}

const GRAD = Math.PI / 180;

function main() {
  const phi1 = 48 * GRAD;       // Tangentialpunkt: 48 Grad Nord
  const lambda0 = 11 * GRAD;    // 11 Grad Ost
  const R = 1;

  // Roundtrip über ein Raster rund um den Tangentialpunkt
  let maxFehler = 0;
  for (let dPhi = -30; dPhi <= 30; dPhi += 5) {
    for (let dLambda = -30; dLambda <= 30; dLambda += 5) {
      const phi = phi1 + dPhi * GRAD;
      const lambda = lambda0 + dLambda * GRAD;
      const bild = gnomonischVorwaerts(phi, lambda, phi1, lambda0, R);
      if (bild === null) continue;
      const zurueck = gnomonischRueckwaerts(bild.x, bild.y, phi1, lambda0, R);
      maxFehler = Math.max(maxFehler,
        Math.abs(zurueck.phi - phi), Math.abs(zurueck.lambda - lambda));
    }
  }
  console.log("Maximaler Roundtrip-Fehler (Bogenmaß):", maxFehler.toExponential(2));
  console.assert(maxFehler < 1e-12, "Roundtrip muss numerisch exakt sein");

  // Die Verzerrung wächst mit tan(c): Bildabstand pro 10 Grad Bogen
  console.log("\nVerzerrung am Beispiel (Bogen ab Tangentialpunkt -> Bildradius):");
  for (const grad of [10, 20, 30, 45, 60, 80]) {
    const bild = gnomonischVorwaerts(phi1 + grad * GRAD, lambda0, phi1, lambda0, R);
    console.log(`  ${String(grad).padStart(2)} Grad -> ${bild.x.toFixed(3)}, ${bild.y.toFixed(3)} (Radius ${Math.hypot(bild.x, bild.y).toFixed(3)})`);
  }
  console.log("Punkte bei 90 Grad (Horizont) haben kein Bild mehr:",
    gnomonischVorwaerts(phi1 + 90 * GRAD, lambda0, phi1, lambda0, R));
}

main();
