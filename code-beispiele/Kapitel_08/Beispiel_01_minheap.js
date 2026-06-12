// Kapitel 8: der binäre Min-Heap für Dijkstra und A*
// Im Buch nur erwähnt, hier vollständig: push, pop, istLeer.
// Ausführen: node Beispiel_01_minheap.js

export class MinHeap {
  constructor() {
    this.eintraege = [];   // { wert, prio }
  }

  istLeer() {
    return this.eintraege.length === 0;
  }

  push(wert, prio) {
    this.eintraege.push({ wert, prio });
    this.#hoch(this.eintraege.length - 1);
  }

  // liefert den Wert mit der kleinsten Priorität
  pop() {
    const bester = this.eintraege[0];
    const letzter = this.eintraege.pop();
    if (this.eintraege.length > 0) {
      this.eintraege[0] = letzter;
      this.#runter(0);
    }
    return bester.wert;
  }

  #hoch(i) {
    while (i > 0) {
      const eltern = (i - 1) >> 1;
      if (this.eintraege[eltern].prio <= this.eintraege[i].prio) break;
      [this.eintraege[eltern], this.eintraege[i]] =
        [this.eintraege[i], this.eintraege[eltern]];
      i = eltern;
    }
  }

  #runter(i) {
    const n = this.eintraege.length;
    while (true) {
      const links = 2 * i + 1;
      const rechts = 2 * i + 2;
      let kleinster = i;
      if (links < n && this.eintraege[links].prio < this.eintraege[kleinster].prio) {
        kleinster = links;
      }
      if (rechts < n && this.eintraege[rechts].prio < this.eintraege[kleinster].prio) {
        kleinster = rechts;
      }
      if (kleinster === i) break;
      [this.eintraege[kleinster], this.eintraege[i]] =
        [this.eintraege[i], this.eintraege[kleinster]];
      i = kleinster;
    }
  }
}

function main() {
  // Test: 1000 Zufallswerte hinein, sortiert wieder heraus
  // (läuft nur beim direkten Aufruf, nicht beim Import)
  const heap = new MinHeap();
  const werte = [];
  let saat = 42;
  for (let i = 0; i < 1000; i++) {
    saat = (saat * 1103515245 + 12345) & 0x7fffffff;   // einfacher LCG
    const w = saat % 10000;
    werte.push(w);
    heap.push(w, w);
  }
  werte.sort((a, b) => a - b);

  let korrekt = true;
  for (const erwartet of werte) {
    if (heap.pop() !== erwartet) korrekt = false;
  }
  console.log("MinHeap liefert 1000 Werte in sortierter Reihenfolge:", korrekt);
  console.assert(heap.istLeer(), "Heap muss am Ende leer sein");
}

import { fileURLToPath } from "node:url";

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  main();
}
