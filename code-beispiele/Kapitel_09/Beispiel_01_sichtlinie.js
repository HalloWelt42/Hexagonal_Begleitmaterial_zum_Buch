// Kapitel 9: die Sichtlinie
// Hex-Linie mit Epsilon-Versatz, Blocker-Test, Symmetrie-Probe.
// Ausführen: node Beispiel_01_sichtlinie.js

function hexDistanz(a, b) {
  return Math.max(Math.abs(a.q - b.q), Math.abs(a.r - b.r), Math.abs(a.s - b.s));
}

function cubeRunden(z) {
  let q = Math.round(z.q);
  let r = Math.round(z.r);
  let s = Math.round(z.s);
  const dq = Math.abs(q - z.q);
  const dr = Math.abs(r - z.r);
  const ds = Math.abs(s - z.s);
  if (dq > dr && dq > ds) q = -r - s;
  else if (dr > ds) r = -q - s;
  else s = -q - r;
  return { q, r, s };
}

function lerp(a, b, t) {
  return {
    q: a.q + (b.q - a.q) * t,
    r: a.r + (b.r - a.r) * t,
    s: a.s + (b.s - a.s) * t,
  };
}

// kanonische Reihenfolge: Linien sind damit richtungsunabhängig
function kanonisch(a, b) {
  if (a.q < b.q || (a.q === b.q && a.r <= b.r)) return [a, b];
  return [b, a];
}

export function hexLinie(von, nach) {
  const [a, b] = kanonisch(von, nach);
  const n = hexDistanz(a, b);
  if (n === 0) return [a];
  const aEps = { q: a.q + 1e-6, r: a.r + 1e-6, s: a.s - 2e-6 };
  const bEps = { q: b.q + 1e-6, r: b.r + 1e-6, s: b.s - 2e-6 };
  const ergebnis = [];
  for (let i = 0; i <= n; i++) {
    ergebnis.push(cubeRunden(lerp(aEps, bEps, i / n)));
  }
  return ergebnis;
}

// Zentrum-zu-Zentrum-Sicht: Zwischenfelder dürfen nicht blockieren
export function sichtbar(a, b, blockiertSicht) {
  const linie = hexLinie(a, b);
  for (let i = 1; i < linie.length - 1; i++) {
    if (blockiertSicht(linie[i])) return false;
  }
  return true;
}

function main() {
  // Das Beispiel aus dem Buch: Wald bei (2,-1,-1) blockiert (0,0,0) -> (5,-2,-3)
  const blocker = new Set(["2,-1"]);
  const blockiert = (z) => blocker.has(z.q + "," + z.r);

  const a = { q: 0, r: 0, s: 0 };
  const b = { q: 5, r: -2, s: -3 };
  console.log("Sicht (0,0,0) -> (5,-2,-3) mit Wald bei (2,-1,-1):",
    sichtbar(a, b, blockiert), "(erwartet: false)");

  // Symmetrie-Probe über viele Paare: sieht A B, dann sieht B A
  let asymmetrien = 0;
  for (let q = -4; q <= 4; q++) {
    for (let r = Math.max(-4, -q - 4); r <= Math.min(4, -q + 4); r++) {
      const z = { q, r, s: -q - r };
      const hin = sichtbar(a, z, blockiert);
      const zurueck = sichtbar(z, a, blockiert);
      if (hin !== zurueck) asymmetrien++;
    }
  }
  console.log("Asymmetrische Sichtpaare im Radius 4:", asymmetrien, "(erwartet: 0)");
}

main();
