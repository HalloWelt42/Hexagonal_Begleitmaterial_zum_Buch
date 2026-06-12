// Kapitel 11: Goldberg-Polyeder GP(m,n) durchzählen
// T-Zahl, Flächen, Ecken, Kanten samt Euler-Probe und Feldzahl-Tabelle.
// Ausführen: node Beispiel_01_goldberg_zahlen.js

export function goldberg(m, n) {
  const T = m * m + m * n + n * n;
  return {
    T,
    flaechen: 10 * T + 2,    // 12 Pentagone + 10(T-1) Hexagone
    pentagone: 12,
    hexagone: 10 * (T - 1),
    ecken: 20 * T,
    kanten: 30 * T,
  };
}

function main() {
  // Bekannte Familienmitglieder
  const beispiele = [
    ["GP(1,0)  Dodekaeder", 1, 0],
    ["GP(1,1)  Fussball/C60", 1, 1],
    ["GP(2,0)  Werkstatt Kap. 17", 2, 0],
    ["GP(2,1)  kleinstes chirales", 2, 1],
    ["GP(3,0)", 3, 0],
  ];
  console.log("Name                        T  Flächen  Ecken  Kanten");
  for (const [name, m, n] of beispiele) {
    const g = goldberg(m, n);
    console.log(
      name.padEnd(26),
      String(g.T).padStart(3),
      String(g.flaechen).padStart(8),
      String(g.ecken).padStart(6),
      String(g.kanten).padStart(7)
    );
    // Euler-Probe: V - E + F = 2
    console.assert(g.ecken - g.kanten + g.flaechen === 2, "Euler verletzt!");
  }

  // Spielfeldgrößen der Klasse I: 10m² + 2
  console.log("\nSpielfeldgrößen GP(m,0):");
  for (const m of [1, 2, 4, 8, 16, 32, 64, 100]) {
    const g = goldberg(m, 0);
    console.log(`  m = ${String(m).padStart(3)}: ${g.flaechen} Felder`);
  }
  console.log("\n12 Pentagone, immer. Egal wie groß die Welt wird.");
}

main();
