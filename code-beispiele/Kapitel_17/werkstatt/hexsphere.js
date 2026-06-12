// Kapitel 17, Schritt 2 bis 4: die reine Geometrie der Hexsphere.
// Ikosaeder, Unterteilung mit Kanten-Cache, Dual mit Winkelsortierung.
// Keine Zeile Three.js: das Modul läuft genauso in Node oder einem Worker.

export const PHI = (1 + Math.sqrt(5)) / 2;   // goldener Schnitt

export function normalisiere(p) {
  const l = Math.hypot(p[0], p[1], p[2]);
  return [p[0] / l, p[1] / l, p[2] / l];
}

function kreuz(a, b) {
  return [a[1] * b[2] - a[2] * b[1],
          a[2] * b[0] - a[0] * b[2],
          a[0] * b[1] - a[1] * b[0]];
}

function skalar(a, b) {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

// Schritt 2: das Ikosaeder. 12 Ecken über den goldenen Schnitt,
// 20 Flächen passend zur Punktreihenfolge.
export function ikosaeder() {
  const punkte = [
    [0, 1, PHI], [0, 1, -PHI], [0, -1, PHI], [0, -1, -PHI],
    [1, PHI, 0], [1, -PHI, 0], [-1, PHI, 0], [-1, -PHI, 0],
    [PHI, 0, 1], [PHI, 0, -1], [-PHI, 0, 1], [-PHI, 0, -1],
  ].map(normalisiere);
  const flaechen = [
    [0, 2, 8],  [0, 8, 4],  [0, 4, 6],  [0, 6, 10], [0, 10, 2],
    [1, 3, 9],  [1, 9, 4],  [1, 4, 6],  [1, 6, 11], [1, 11, 3],
    [2, 8, 5],  [2, 5, 7],  [2, 7, 10], [3, 9, 5],  [3, 5, 7],
    [3, 7, 11], [4, 9, 8],  [5, 8, 9],  [6, 11, 10], [7, 10, 11],
  ];
  return { punkte, flaechen };
}

// Schritt 3: unterteilen. Jede Fläche zerfällt in m*m kleine Dreiecke,
// alle Punkte werden auf die Kugel normalisiert. Der Kanten-Cache
// verhindert doppelte Vertices auf geteilten Kanten.
export function unterteile(iko, m) {
  const punkte = iko.punkte.map((p) => p.slice());
  const flaechen = [];
  const kantenCache = new Map();

  // kanonischer Schlüssel "min:max:schritt": beide Richtungen
  // derselben Kante liefern denselben Eintrag
  function kantenSchluessel(u, v, k) {
    return u < v ? `${u}:${v}:${k}` : `${v}:${u}:${m - k}`;
  }

  function gitterPunkt(eckA, eckB, eckC, i, j) {
    if (i === 0 && j === 0) return eckA;   // Ecken: Original-Vertices
    if (i === m && j === 0) return eckB;
    if (i === 0 && j === m) return eckC;

    let schluessel = null;             // liegt der Punkt auf einer Kante?
    if (j === 0)          schluessel = kantenSchluessel(eckA, eckB, i);
    else if (i === 0)     schluessel = kantenSchluessel(eckA, eckC, j);
    else if (i + j === m) schluessel = kantenSchluessel(eckB, eckC, j);
    if (schluessel !== null && kantenCache.has(schluessel)) {
      return kantenCache.get(schluessel);
    }

    const A = iko.punkte[eckA], B = iko.punkte[eckB], C = iko.punkte[eckC];
    const w = m - i - j;               // baryzentrische Gewichte (w, i, j)
    punkte.push(normalisiere([
      w * A[0] + i * B[0] + j * C[0],
      w * A[1] + i * B[1] + j * C[1],
      w * A[2] + i * B[2] + j * C[2],
    ]));
    const index = punkte.length - 1;
    if (schluessel !== null) kantenCache.set(schluessel, index);
    return index;
  }

  for (const [eckA, eckB, eckC] of iko.flaechen) {
    const gitter = [];
    for (let i = 0; i <= m; i++) {
      gitter[i] = [];
      for (let j = 0; j <= m - i; j++) {
        gitter[i][j] = gitterPunkt(eckA, eckB, eckC, i, j);
      }
    }
    for (let i = 0; i < m; i++) {
      for (let j = 0; j < m - i; j++) {
        flaechen.push([gitter[i][j], gitter[i + 1][j], gitter[i][j + 1]]);
        if (i + j < m - 1) {
          flaechen.push([gitter[i + 1][j],
                         gitter[i + 1][j + 1],
                         gitter[i][j + 1]]);
        }
      }
    }
  }
  return { punkte, flaechen };
}

// Schritt 4: das Dual. Ecken einer Zelle = Schwerpunkte der angrenzenden
// Dreiecke, im Winkel um das Zellzentrum sortiert.
function sortiereUmHerum(zentrum, ecken) {
  // Tangentialebene: zwei Achsen senkrecht zum Zellzentrum
  const hilfe = Math.abs(zentrum[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0];
  const achse1 = normalisiere(kreuz(zentrum, hilfe));
  const achse2 = kreuz(zentrum, achse1);
  return ecken
    .map((e) => ({ e, winkel: Math.atan2(skalar(e, achse2),
                                         skalar(e, achse1)) }))
    .sort((p, q) => p.winkel - q.winkel)
    .map((p) => p.e);
}

export function bildeDual(netz) {
  const { punkte, flaechen } = netz;

  // Schwerpunkt jedes Dreiecks, zurück auf die Kugel projiziert
  const schwerpunkte = flaechen.map(([a, b, c]) => normalisiere([
    punkte[a][0] + punkte[b][0] + punkte[c][0],
    punkte[a][1] + punkte[b][1] + punkte[c][1],
    punkte[a][2] + punkte[b][2] + punkte[c][2],
  ]));

  // pro Vertex: angrenzende Dreiecke und Nachbar-Vertices sammeln
  const angrenzend = punkte.map(() => []);
  const nachbarMenge = punkte.map(() => new Set());
  flaechen.forEach(([a, b, c], f) => {
    angrenzend[a].push(f); angrenzend[b].push(f); angrenzend[c].push(f);
    nachbarMenge[a].add(b).add(c);
    nachbarMenge[b].add(a).add(c);
    nachbarMenge[c].add(a).add(b);
  });

  return punkte.map((mittelpunkt, v) => ({
    mittelpunkt,
    ecken: sortiereUmHerum(mittelpunkt,
                           angrenzend[v].map((f) => schwerpunkte[f])),
    nachbarn: [...nachbarMenge[v]],
  }));
}

export function hexsphere(m) {
  return bildeDual(unterteile(ikosaeder(), m));
}
