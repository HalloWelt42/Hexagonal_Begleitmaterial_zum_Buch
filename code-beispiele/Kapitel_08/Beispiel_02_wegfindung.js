// Kapitel 8: Breitensuche, Dijkstra und A* auf dem Hexgitter
// Mit Terrainkosten und einer kleinen ASCII-Demo (odd-r-Karte).
// Ausführen: node Beispiel_02_wegfindung.js

import { MinHeap } from "./Beispiel_01_minheap.js";

const RICHTUNGEN = [
  { q: +1, r: 0, s: -1 }, { q: +1, r: -1, s: 0 }, { q: 0, r: -1, s: +1 },
  { q: -1, r: 0, s: +1 }, { q: -1, r: +1, s: 0 }, { q: 0, r: +1, s: -1 },
];

function nachbar(zelle, richtung) {
  const d = RICHTUNGEN[richtung];
  return { q: zelle.q + d.q, r: zelle.r + d.r, s: zelle.s + d.s };
}

function hexDistanz(a, b) {
  return Math.max(Math.abs(a.q - b.q), Math.abs(a.r - b.r), Math.abs(a.s - b.s));
}

function schluessel(z) {
  return z.q + "," + z.r;
}

function gleich(a, b) {
  return a.q === b.q && a.r === b.r;
}

export function pfadAuslesen(kamVon, ziel) {
  if (!kamVon.has(schluessel(ziel))) return null;
  const pfad = [];
  let aktuell = ziel;
  while (aktuell !== null) {
    pfad.unshift(aktuell);
    aktuell = kamVon.get(schluessel(aktuell));
  }
  return pfad;
}

// A*: Dijkstra plus zulässige Heuristik (Hexdistanz mal Minimalkosten)
export function aStern(start, ziel, kosten, minKosten) {
  const h = (z) => hexDistanz(z, ziel) * minKosten;

  const kamVon = new Map([[schluessel(start), null]]);
  const gKosten = new Map([[schluessel(start), 0]]);
  const offen = new MinHeap();
  offen.push(start, h(start));

  while (!offen.istLeer()) {
    const aktuell = offen.pop();
    if (gleich(aktuell, ziel)) {
      return pfadAuslesen(kamVon, ziel);
    }
    for (let i = 0; i < 6; i++) {
      const n = nachbar(aktuell, i);
      const schrittKosten = kosten(n);
      if (schrittKosten === Infinity) continue;

      const neuesG = gKosten.get(schluessel(aktuell)) + schrittKosten;
      const k = schluessel(n);
      if (!gKosten.has(k) || neuesG < gKosten.get(k)) {
        gKosten.set(k, neuesG);
        kamVon.set(k, aktuell);
        offen.push(n, neuesG + h(n));
      }
    }
  }
  return null;
}

// Bewegungsreichweite: Dijkstra ohne Ziel, abgebrochen am Budget
export function erreichbareFelder(start, budget, kosten) {
  const gKosten = new Map([[schluessel(start), 0]]);
  const offen = new MinHeap();
  offen.push(start, 0);

  while (!offen.istLeer()) {
    const aktuell = offen.pop();
    for (let i = 0; i < 6; i++) {
      const n = nachbar(aktuell, i);
      const neuesG = gKosten.get(schluessel(aktuell)) + kosten(n);
      if (neuesG > budget) continue;
      const k = schluessel(n);
      if (!gKosten.has(k) || neuesG < gKosten.get(k)) {
        gKosten.set(k, neuesG);
        offen.push(n, neuesG);
      }
    }
  }
  return gKosten;
}

// ---- Demo: eine kleine Karte als Text -------------------------------
// . Gras (1)   : Strasse (0.5)   w Wald (2)   ^ Berg (3)   ~ Wasser (unpassierbar)
const KARTE = [
  ". . . . ^ ^ . . . .",
  ". w w . ^ . . ~ ~ .",
  ". w . . ^ . ~ ~ . .",
  ". . . : : : : . . .",
  ". w . : ^ ^ . . w .",
  ". . . : . . . w w .",
];

function karteLesen() {
  const felder = new Map();
  KARTE.forEach((zeilenText, zeile) => {
    zeilenText.split(" ").forEach((zeichen, spalte) => {
      const q = spalte - ((zeile - (zeile & 1)) / 2);   // odd-r -> axial
      felder.set(q + "," + zeile, zeichen);
    });
  });
  return felder;
}

function main() {
  const felder = karteLesen();
  const KOSTEN = { ".": 1, ":": 0.5, "w": 2, "^": 3, "~": Infinity };
  const kosten = (z) => {
    const zeichen = felder.get(schluessel(z));
    return zeichen === undefined ? Infinity : KOSTEN[zeichen];
  };

  const start = { q: 0, r: 0, s: 0 };
  const ziel = { q: 9 - ((5 - 1) / 2), r: 5, s: 0 };
  ziel.s = -ziel.q - ziel.r;

  const pfad = aStern(start, ziel, kosten, 0.5);
  console.assert(pfad !== null, "Es muss ein Weg existieren");

  // Pfad in die Karte malen
  const pfadMenge = new Set(pfad.map(schluessel));
  KARTE.forEach((zeilenText, zeile) => {
    const ausgabe = zeilenText.split(" ").map((zeichen, spalte) => {
      const q = spalte - ((zeile - (zeile & 1)) / 2);
      return pfadMenge.has(q + "," + zeile) ? "o" : zeichen;
    });
    const einrueckung = zeile % 2 === 1 ? " " : "";
    console.log(einrueckung + ausgabe.join(" "));
  });

  const gesamt = pfad.slice(1).reduce((summe, z) => summe + kosten(z), 0);
  console.log(`\nPfadlänge: ${pfad.length - 1} Schritte, Kosten: ${gesamt}`);
  console.log("(o = Weg; die Straße aus ':' ist billiger als die Wiese)");

  // Bewegungsreichweite: Infanterie mit 3 Punkten
  const reichweite = erreichbareFelder(start, 3, kosten);
  console.log(`\nInfanterie (Budget 3) erreicht ${reichweite.size - 1} Felder.`);
}

main();
