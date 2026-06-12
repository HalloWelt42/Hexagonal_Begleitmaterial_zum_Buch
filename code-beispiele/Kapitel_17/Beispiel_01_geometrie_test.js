// Kapitel 17: die Geometrie-Proben aus Schritt 3 und 4, ohne Browser.
// Importiert das Werkstatt-Modul und prüft die Zählformeln.
// Ausführen: node Beispiel_01_geometrie_test.js

import { ikosaeder, unterteile, hexsphere } from "./werkstatt/hexsphere.js";

function main() {
  // Euler-Probe am rohen Ikosaeder
  const iko = ikosaeder();
  console.log(`Ikosaeder: ${iko.punkte.length} Ecken, ${iko.flaechen.length} Flächen`);
  console.assert(iko.punkte.length === 12 && iko.flaechen.length === 20,
    "Ikosaeder muss 12 Ecken und 20 Flächen haben");

  for (const m of [1, 2, 4, 8, 16]) {
    const netz = unterteile(iko, m);
    const erwartetPunkte = 10 * m * m + 2;
    const erwartetFlaechen = 20 * m * m;
    console.assert(netz.punkte.length === erwartetPunkte,
      `m=${m}: ${netz.punkte.length} statt ${erwartetPunkte} Punkte (Kanten-Cache?)`);
    console.assert(netz.flaechen.length === erwartetFlaechen,
      `m=${m}: ${netz.flaechen.length} statt ${erwartetFlaechen} Dreiecke`);

    const zellen = hexsphere(m);
    const pentagone = zellen.filter((z) => z.ecken.length === 5).length;
    const hexagone = zellen.filter((z) => z.ecken.length === 6).length;
    console.assert(pentagone === 12, `m=${m}: ${pentagone} statt 12 Pentagone`);
    console.assert(zellen.every((z) => z.ecken.length === z.nachbarn.length),
      `m=${m}: Eckenzahl und Nachbarzahl weichen ab`);

    console.log(
      `GP(${m},0): ${zellen.length} Zellen ` +
      `(${pentagone} Pentagone, ${hexagone} Hexagone), ` +
      `${netz.flaechen.length} Dreiecke im Netz`
    );
  }
  console.log("\nAlle Proben bestanden.");
}

main();
