// Kapitel 17, Schritt 5 bis 8: Szene, Terrain, Picking, A* und Bewegung.
// Alles, was sichtbar ist. Die Geometrie liefert hexsphere.js.

import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { hexsphere, normalisiere } from "./hexsphere.js";

const M = 2;                       // Frequenz: GP(M,0) hat 10*M*M+2 Zellen
const zellen = hexsphere(M);

// Stichproben aus Schritt 3 und 4, bevor irgendetwas erscheint
console.assert(zellen.length === 10 * M * M + 2,
  "Vertexzahl muss 10*m*m+2 sein (fehlt der Kanten-Cache?)");
const pentagone = zellen.filter((z) => z.ecken.length === 5);
console.assert(pentagone.length === 12, "genau 12 Pentagone");
console.assert(zellen.every((z) => z.ecken.length === z.nachbarn.length),
  "Eckenzahl und Nachbarzahl müssen pro Zelle gleich sein");

// ---- Terrain: seedbarer Zufall, gleiche Saat = gleiche Welt ----------
const TERRAIN = [
  { name: "Wasser", farbe: 0x2d6a8f, kosten: Infinity },
  { name: "Gras",   farbe: 0x86b049, kosten: 1 },
  { name: "Wald",   farbe: 0x3f6d3a, kosten: 2 },
  { name: "Berg",   farbe: 0x8a7a66, kosten: 3 },
];

function zufallAb(saat) {          // mulberry32: seedbarer Zufall
  let s = saat | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), s | 1);
    t = (t + Math.imul(t ^ (t >>> 7), t | 61)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const wuerfel = zufallAb(7);       // andere Saat, andere Welt
const terrain = zellen.map(() => {
  const w = wuerfel();
  return w < 0.3 ? 0 : w < 0.65 ? 1 : w < 0.85 ? 2 : 3;
});

// ---- Schritt 5: rendern ----------------------------------------------
const SPALT = 0.96;   // Ecken leicht einziehen: sichtbare Fugen

function baueKugelMesh(zellen, terrain) {
  const positionen = [];
  const farben = [];
  const dreieckZuZelle = [];
  const farbe = new THREE.Color();

  zellen.forEach((zelle, z) => {
    farbe.setHex(TERRAIN[terrain[z]].farbe);
    const mp = zelle.mittelpunkt;
    const ecken = zelle.ecken.map((e) => [
      mp[0] + (e[0] - mp[0]) * SPALT,
      mp[1] + (e[1] - mp[1]) * SPALT,
      mp[2] + (e[2] - mp[2]) * SPALT,
    ]);
    for (let i = 0; i < ecken.length; i++) {
      const a = ecken[i];
      const b = ecken[(i + 1) % ecken.length];
      positionen.push(...mp, ...a, ...b);    // ein Fächer-Dreieck
      for (let k = 0; k < 3; k++) farben.push(farbe.r, farbe.g, farbe.b);
      dreieckZuZelle.push(z);
    }
  });

  const geometrie = new THREE.BufferGeometry();
  geometrie.setAttribute("position",
    new THREE.Float32BufferAttribute(positionen, 3));
  geometrie.setAttribute("color",
    new THREE.Float32BufferAttribute(farben, 3));
  geometrie.computeVertexNormals();

  const material = new THREE.MeshStandardMaterial({
    vertexColors: true, flatShading: true });
  const mesh = new THREE.Mesh(geometrie, material);
  mesh.userData.dreieckZuZelle = dreieckZuZelle;
  return mesh;
}

const szene = new THREE.Scene();
const kamera = new THREE.PerspectiveCamera(
  45, innerWidth / innerHeight, 0.1, 100);
kamera.position.set(0, 0, 3.2);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(devicePixelRatio);
renderer.setClearColor(0x101418);
document.body.appendChild(renderer.domElement);

szene.add(new THREE.AmbientLight(0xffffff, 0.6));
const sonne = new THREE.DirectionalLight(0xffffff, 1.6);
sonne.position.set(3, 2, 4);
szene.add(sonne);

const kugel = baueKugelMesh(zellen, terrain);
szene.add(kugel);

const steuerung = new OrbitControls(kamera, renderer.domElement);
steuerung.enableDamping = true;

addEventListener("resize", () => {
  kamera.aspect = innerWidth / innerHeight;
  kamera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

renderer.setAnimationLoop((zeit) => {
  steuerung.update();
  bewegeEinheit(zeit);
  renderer.render(szene, kamera);
});

// ---- Schritt 6: Picking, vom Klick zur Zelle --------------------------
const raycaster = new THREE.Raycaster();
const maus = new THREE.Vector2();

function zelleUnterMaus(ereignis) {
  maus.x = (ereignis.clientX / innerWidth) * 2 - 1;
  maus.y = -(ereignis.clientY / innerHeight) * 2 + 1;
  raycaster.setFromCamera(maus, kamera);
  const treffer = raycaster.intersectObject(kugel);
  if (treffer.length === 0) return null;
  return kugel.userData.dreieckZuZelle[treffer[0].faceIndex];
}

// ---- Schritt 7: eine Einheit läuft ------------------------------------
// größter Winkelabstand zweier Nachbarzellen, einmal vorberechnet
let maxZellWinkel = 0;
zellen.forEach((zelle) => {
  for (const n of zelle.nachbarn) {
    maxZellWinkel = Math.max(maxZellWinkel,
      grosskreisWinkel(zelle.mittelpunkt, zellen[n].mittelpunkt));
  }
});

const MIN_KOSTEN = 1;          // billigstes begehbares Terrain: Gras

function grosskreisWinkel(a, b) {
  const c = Math.max(-1, Math.min(1,
    a[0] * b[0] + a[1] * b[1] + a[2] * b[2]));
  return Math.acos(c);         // Skalarprodukt von Einheitsvektoren
}

function heuristik(z, ziel) {
  const winkel = grosskreisWinkel(zellen[z].mittelpunkt,
                                  zellen[ziel].mittelpunkt);
  return (winkel / maxZellWinkel) * MIN_KOSTEN;
}

function aSternKugel(start, ziel) {
  const kamVon = new Map([[start, null]]);
  const gKosten = new Map([[start, 0]]);
  const offen = [{ zelle: start, prio: heuristik(start, ziel) }];

  while (offen.length > 0) {
    let beste = 0;                    // lineare Minimumsuche
    for (let i = 1; i < offen.length; i++) {
      if (offen[i].prio < offen[beste].prio) beste = i;
    }
    const aktuell = offen.splice(beste, 1)[0].zelle;

    if (aktuell === ziel) {           // Pfad rückwärts ablesen
      const pfad = [];
      for (let z = ziel; z !== null; z = kamVon.get(z)) pfad.unshift(z);
      return pfad;
    }
    for (const n of zellen[aktuell].nachbarn) {
      const schritt = TERRAIN[terrain[n]].kosten;
      if (schritt === Infinity) continue;     // Wasser: unpassierbar
      const neuesG = gKosten.get(aktuell) + schritt;
      if (!gKosten.has(n) || neuesG < gKosten.get(n)) {
        gKosten.set(n, neuesG);
        kamVon.set(n, aktuell);
        offen.push({ zelle: n, prio: neuesG + heuristik(n, ziel) });
      }
    }
  }
  return null;                        // kein Weg vorhanden
}

const einheit = new THREE.Mesh(
  new THREE.SphereGeometry(0.04, 24, 16),
  new THREE.MeshStandardMaterial({ color: 0xf4e9d0 }));
szene.add(einheit);

let einheitZelle = terrain.findIndex((t) => TERRAIN[t].kosten !== Infinity);
let pfad = [];                        // noch abzulaufende Zellen
let schrittStart = 0;
const SCHRITT_DAUER = 350;            // Millisekunden pro Zelle

function setzeAuf(objekt, p) {
  objekt.position.set(p[0], p[1], p[2]).multiplyScalar(1.03);
}
setzeAuf(einheit, zellen[einheitZelle].mittelpunkt);

function mische(a, b, t) {
  // normalisierte Mischung bleibt auf der Kugel: slerp-artig
  return normalisiere([a[0] + (b[0] - a[0]) * t,
                       a[1] + (b[1] - a[1]) * t,
                       a[2] + (b[2] - a[2]) * t]);
}

function bewegeEinheit(zeit) {
  if (pfad.length === 0) return;
  const t = (zeit - schrittStart) / SCHRITT_DAUER;
  if (t >= 1) {
    einheitZelle = pfad.shift();      // Schritt abgeschlossen
    schrittStart = zeit;
    setzeAuf(einheit, zellen[einheitZelle].mittelpunkt);
    return;
  }
  setzeAuf(einheit, mische(zellen[einheitZelle].mittelpunkt,
                           zellen[pfad[0]].mittelpunkt, t));
}

// ---- Klick-Handler: Drehen vom Marschbefehl unterscheiden -------------
let druckPunkt = { x: 0, y: 0 };
renderer.domElement.addEventListener("pointerdown", (e) => {
  druckPunkt = { x: e.clientX, y: e.clientY };
});

renderer.domElement.addEventListener("click", (ereignis) => {
  const dx = ereignis.clientX - druckPunkt.x;
  const dy = ereignis.clientY - druckPunkt.y;
  if (dx * dx + dy * dy > 25) return; // das war Drehen, kein Befehl

  const ziel = zelleUnterMaus(ereignis);
  if (ziel === null || ziel === einheitZelle) return;
  const ergebnis = aSternKugel(einheitZelle, ziel);
  if (ergebnis === null) return;      // Wasser oder abgeschnitten
  pfad = ergebnis.slice(1);           // erste Zelle ist der Standort
  schrittStart = performance.now();
});
