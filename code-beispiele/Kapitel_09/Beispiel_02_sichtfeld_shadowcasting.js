// Kapitel 9: das Sichtfeld per Shadowcasting in sechs Sextanten
// Mit ASCII-Demo: Wände werfen Schatten, dahinter wird nichts besucht.
// Ausführen: node Beispiel_02_sichtfeld_shadowcasting.js

const RICHTUNGEN = [
  { q: +1, r: 0, s: -1 }, { q: +1, r: -1, s: 0 }, { q: 0, r: -1, s: +1 },
  { q: -1, r: 0, s: +1 }, { q: -1, r: +1, s: 0 }, { q: 0, r: +1, s: -1 },
];

function schluessel(z) {
  return z.q + "," + z.r;
}

// Zelle i in Reihe k des Sextanten s (i = 0 .. k)
function sextantZelle(beobachter, s, k, i) {
  const a = RICHTUNGEN[s];
  const b = RICHTUNGEN[(s + 2) % 6];
  return {
    q: beobachter.q + k * a.q + i * b.q,
    r: beobachter.r + k * a.r + i * b.r,
    s: beobachter.s + k * a.s + i * b.s,
  };
}

function scanne(beobachter, s, k, von, bis, sichtweite, istWand, markiere) {
  if (k > sichtweite || von >= bis) return;
  const iMin = Math.ceil(k * von - 0.5);
  const iMax = Math.floor(k * bis + 0.5);
  let vorherWand = null;

  for (let i = iMin; i <= iMax; i++) {
    const zelle = sextantZelle(beobachter, s, k, i);
    const mitte = i / k;

    if (istWand(zelle) || (von <= mitte && mitte <= bis)) {
      markiere(zelle);              // symmetrische Bodenregel
    }
    if (vorherWand === true && !istWand(zelle)) {
      von = (2 * i - 1) / (2 * k);  // Schatten endet: Sektor neu öffnen
    }
    if (vorherWand === false && istWand(zelle)) {
      scanne(beobachter, s, k + 1, von, (2 * i - 1) / (2 * k),
             sichtweite, istWand, markiere);
    }
    vorherWand = istWand(zelle);
  }
  if (vorherWand === false) {
    scanne(beobachter, s, k + 1, von, bis, sichtweite, istWand, markiere);
  }
}

export function sichtfeld(beobachter, sichtweite, istWand) {
  const sichtbar = new Set([schluessel(beobachter)]);
  for (let s = 0; s < 6; s++) {
    scanne(beobachter, s, 1, 0, 1, sichtweite, istWand,
           (z) => sichtbar.add(schluessel(z)));
  }
  return sichtbar;
}

function main() {
  // Eine Wand aus drei Zellen östlich des Beobachters
  const waende = new Set(["2,0", "2,-1", "3,-2"]);
  const istWand = (z) => waende.has(schluessel(z));

  const beobachter = { q: 0, r: 0, s: 0 };
  const RADIUS = 5;
  const sichtbar = sichtfeld(beobachter, RADIUS, istWand);

  // ASCII-Ausgabe: @ Beobachter, # Wand, . sichtbar, Leerraum im Schatten
  console.log("Sichtfeld mit Radius " + RADIUS + ":\n");
  for (let r = -RADIUS; r <= RADIUS; r++) {
    let zeile = " ".repeat(Math.abs(r));
    for (let q = Math.max(-RADIUS, -r - RADIUS);
         q <= Math.min(RADIUS, -r + RADIUS); q++) {
      const k = q + "," + r;
      if (q === 0 && r === 0) zeile += "@ ";
      else if (waende.has(k)) zeile += sichtbar.has(k) ? "# " : "* ";
      else zeile += sichtbar.has(k) ? ". " : "  ";
    }
    console.log(zeile);
  }
  console.log("\n@ Beobachter, # sichtbare Wand, Lücken liegen im Schatten");
  console.log("Sichtbare Zellen:", sichtbar.size);
}

main();
