// Kapitel 14: Chunks mit Ghost-Zellen
// Eigentümer-Prinzip, Dirty-Tracking und der Synchronisationstakt,
// demonstriert an zwei Mini-Chunks.
// Ausführen: node Beispiel_02_chunk_ghost.js

export class Chunk {
  constructor(id, eigeneZellen) {
    this.id = id;
    this.zellen = eigeneZellen;   // Map: zellId -> Zustand (Eigentum)
    this.ghosts = new Map();      // Map: zellId -> Kopie (schreibgeschützt)
    this.dirtyRand = new Set();   // geänderte eigene Randzellen
    this.randZellen = new Set();  // welche eigenen Zellen am Rand liegen
  }

  // transparent: eigene Zelle oder Ghost-Kopie, der Aufrufer
  // (Wegfindung, Sicht) merkt den Unterschied nicht
  holeZelle(zellId) {
    return this.zellen.get(zellId) ?? this.ghosts.get(zellId) ?? null;
  }

  // schreiben darf nur der Eigentümer-Chunk
  setzeZelle(zellId, zustand) {
    if (!this.zellen.has(zellId)) {
      throw new Error(`Zelle ${zellId} gehört nicht Chunk ${this.id}`);
    }
    this.zellen.set(zellId, zustand);
    if (this.randZellen.has(zellId)) {
      this.dirtyRand.add(zellId);    // fürs Dirty-Tracking vormerken
    }
  }

  // wird nur vom Synchronisationstakt aufgerufen, nie von der Spiellogik
  empfangeGhosts(randKopien) {
    for (const [zellId, kopie] of randKopien) {
      this.ghosts.set(zellId, kopie);
    }
  }

  // liefert die seit dem letzten Takt geänderten Randzellen
  dirtyAbholen() {
    const paket = new Map();
    for (const zellId of this.dirtyRand) {
      paket.set(zellId, structuredClone(this.zellen.get(zellId)));
    }
    this.dirtyRand.clear();
    return paket;
  }
}

// Synchronisationstakt: erst rechnen alle Chunks, dann werden alle
// Ghosts aufgefrischt; dazwischen liest niemand halbfertige Daten.
export function synchronisiere(chunkA, chunkB) {
  const vonA = chunkA.dirtyAbholen();
  const vonB = chunkB.dirtyAbholen();
  chunkB.empfangeGhosts(vonA);
  chunkA.empfangeGhosts(vonB);
}

function main() {
  // Zwei Chunks: A besitzt Zellen 0-3, B besitzt 4-7.
  // Zellen 3 und 4 liegen an der gemeinsamen Grenze.
  const a = new Chunk("A", new Map([
    [0, { terrain: "gras" }], [1, { terrain: "gras" }],
    [2, { terrain: "wald" }], [3, { terrain: "gras" }],
  ]));
  a.randZellen.add(3);

  const b = new Chunk("B", new Map([
    [4, { terrain: "berg" }], [5, { terrain: "gras" }],
    [6, { terrain: "gras" }], [7, { terrain: "wasser" }],
  ]));
  b.randZellen.add(4);

  // Initialer Austausch der Randzustände
  a.dirtyRand.add(3);
  b.dirtyRand.add(4);
  synchronisiere(a, b);

  // Chunk A kann jetzt über die Grenze schauen, ohne B zu fragen
  console.log("A sieht Zelle 4 (Ghost):", a.holeZelle(4));

  // A ändert seine Randzelle; B sieht es erst nach dem nächsten Takt
  a.setzeZelle(3, { terrain: "strasse" });
  console.log("B sieht Zelle 3 vor dem Takt:", b.holeZelle(3));
  synchronisiere(a, b);
  console.log("B sieht Zelle 3 nach dem Takt:", b.holeZelle(3));

  // Das Eigentümer-Prinzip ist technisch erzwungen, nicht nur Konvention
  try {
    b.setzeZelle(3, { terrain: "berg" });
  } catch (fehler) {
    console.log("Schreibversuch auf fremde Zelle:", fehler.message);
  }
}

main();
