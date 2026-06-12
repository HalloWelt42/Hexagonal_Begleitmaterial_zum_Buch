// Kapitel 6: Drehen, Spiegeln und Linien ziehen
// Rotation um 60 Grad, Spiegelung, cubeRunden und die Hex-Linie.
// Ausführen: node Beispiel_02_rotation_und_linien.js

export function addiere(a, b) {
  return { q: a.q + b.q, r: a.r + b.r, s: a.s + b.s };
}

export function subtrahiere(a, b) {
  return { q: a.q - b.q, r: a.r - b.r, s: a.s - b.s };
}

export function hexDistanz(a, b) {
  return Math.max(
    Math.abs(a.q - b.q),
    Math.abs(a.r - b.r),
    Math.abs(a.s - b.s)
  );
}

// 60 Grad im Uhrzeigersinn: Koordinaten rotieren, Vorzeichen kippen
export function rotiereRechts(z) {
  return { q: -z.r, r: -z.s, s: -z.q };
}

export function rotiereLinks(z) {
  return { q: -z.s, r: -z.q, s: -z.r };
}

// Rotation um ein beliebiges Zentrum: hinschieben, drehen, zurückschieben
export function rotiereUm(zentrum, zelle, schritte) {
  let d = subtrahiere(zelle, zentrum);
  const s = ((schritte % 6) + 6) % 6;
  for (let i = 0; i < s; i++) d = rotiereRechts(d);
  return addiere(zentrum, d);
}

// Spiegelung an der q-Achse: r und s tauschen
export function spiegleQ(z) {
  return { q: z.q, r: z.s, s: z.r };
}

// Krummes Koordinatentripel auf die nächste gültige Zelle runden
export function cubeRunden(z) {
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

export function lerp(a, b, t) {
  return {
    q: a.q + (b.q - a.q) * t,
    r: a.r + (b.r - a.r) * t,
    s: a.s + (b.s - a.s) * t,
  };
}

// Die Hex-Linie mit Epsilon-Versatz gegen Kantenfälle
export function hexLinie(a, b) {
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

function main() {
  // Sechsfache Rotation ist die Identität
  let z = { q: 3, r: -1, s: -2 };
  let gedreht = z;
  for (let i = 0; i < 6; i++) gedreht = rotiereRechts(gedreht);
  console.log("6x rotiert == Original:",
    gedreht.q === z.q && gedreht.r === z.r && gedreht.s === z.s);

  // Der Ost-Nachbar wird durch Rechtsdrehung zum Südost-Nachbarn
  const ost = { q: 1, r: 0, s: -1 };
  console.log("Ost rechtsgedreht:", rotiereRechts(ost), "(erwartet 0,1,-1)");

  // Jede Linie besteht aus lauter Nachbarpaaren
  const linie = hexLinie({ q: 0, r: 0, s: 0 }, { q: 5, r: -2, s: -3 });
  console.log("Linie (0,0,0) -> (5,-2,-3):",
    linie.map((c) => `(${c.q},${c.r},${c.s})`).join(" "));
  let alleNachbarn = true;
  for (let i = 1; i < linie.length; i++) {
    if (hexDistanz(linie[i - 1], linie[i]) !== 1) alleNachbarn = false;
  }
  console.log("Aufeinanderfolgende Zellen sind Nachbarn:", alleNachbarn);
  console.assert(linie.length === 6, "Linie der Distanz 5 hat 6 Zellen");
}

main();
