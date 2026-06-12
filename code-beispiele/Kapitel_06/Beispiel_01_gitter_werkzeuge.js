// Kapitel 6: Rechnen im Gitter
// Distanz, Scheiben, Ringe und Spiralen auf Cube-Koordinaten.
// Ausführen: node Beispiel_01_gitter_werkzeuge.js

export const RICHTUNGEN = [
  { q: +1, r: 0, s: -1 },  // 0: Ost
  { q: +1, r: -1, s: 0 },  // 1: Nordost
  { q: 0, r: -1, s: +1 },  // 2: Nordwest
  { q: -1, r: 0, s: +1 },  // 3: West
  { q: -1, r: +1, s: 0 },  // 4: Südwest
  { q: 0, r: +1, s: -1 },  // 5: Südost
];

export function addiere(a, b) {
  return { q: a.q + b.q, r: a.r + b.r, s: a.s + b.s };
}

export function skaliere(richtung, faktor) {
  return { q: richtung.q * faktor, r: richtung.r * faktor, s: richtung.s * faktor };
}

export function nachbar(zelle, richtung) {
  return addiere(zelle, RICHTUNGEN[richtung]);
}

// Die Hexdistanz: Maximumsform, gleichwertig zur Summenform / 2
export function hexDistanz(a, b) {
  return Math.max(
    Math.abs(a.q - b.q),
    Math.abs(a.r - b.r),
    Math.abs(a.s - b.s)
  );
}

// Alle Zellen mit Distanz <= radius um das Zentrum
export function zellenImRadius(zentrum, radius) {
  const ergebnis = [];
  for (let q = -radius; q <= radius; q++) {
    const rMin = Math.max(-radius, -q - radius);
    const rMax = Math.min(radius, -q + radius);
    for (let r = rMin; r <= rMax; r++) {
      ergebnis.push({
        q: zentrum.q + q,
        r: zentrum.r + r,
        s: zentrum.s - q - r,
      });
    }
  }
  return ergebnis;
}

// Alle Zellen mit Distanz genau d (der Ring)
export function ring(zentrum, d) {
  if (d === 0) return [zentrum];
  const ergebnis = [];
  let zelle = addiere(zentrum, skaliere(RICHTUNGEN[4], d));
  for (let seite = 0; seite < 6; seite++) {
    for (let schritt = 0; schritt < d; schritt++) {
      ergebnis.push(zelle);
      zelle = nachbar(zelle, seite);
    }
  }
  return ergebnis;
}

// Ringe aneinandergehängt: Zellen sortiert nach Distanz
export function spirale(zentrum, maxRadius) {
  const ergebnis = [zentrum];
  for (let d = 1; d <= maxRadius; d++) {
    ergebnis.push(...ring(zentrum, d));
  }
  return ergebnis;
}

function main() {
  const zentrum = { q: 0, r: 0, s: 0 };

  // Distanz-Beispiel aus dem Buch
  const d = hexDistanz({ q: 1, r: 2, s: -3 }, { q: 4, r: -1, s: -3 });
  console.log("Distanz (1,2,-3) -> (4,-1,-3):", d, "(erwartet: 3)");

  // Zentrierte Sechseckzahlen: 1, 7, 19, 37, 61
  for (let n = 0; n <= 4; n++) {
    const anzahl = zellenImRadius(zentrum, n).length;
    const erwartet = 1 + 3 * n * (n + 1);
    console.log(`Scheibe Radius ${n}: ${anzahl} Zellen (erwartet ${erwartet})`);
    console.assert(anzahl === erwartet, "Scheibenformel verletzt");
  }

  // Ring d hat 6d Zellen
  for (let d2 = 1; d2 <= 4; d2++) {
    console.assert(ring(zentrum, d2).length === 6 * d2, "Ringformel verletzt");
  }

  // Spirale: gleiche Zellen wie die Scheibe, aber nach Distanz sortiert
  const s = spirale(zentrum, 3);
  console.assert(s.length === 37, "Spirale muss 37 Zellen liefern");
  let sortiert = true;
  for (let i = 1; i < s.length; i++) {
    if (hexDistanz(zentrum, s[i]) < hexDistanz(zentrum, s[i - 1])) sortiert = false;
  }
  console.log("Spirale nach Distanz sortiert:", sortiert);
}

main();
