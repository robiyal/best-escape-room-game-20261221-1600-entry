// The room in true 3D, seen over the tuner's shoulder.
// One chase camera follows him from lock to lock: safe, drawer, strings,
// dawn door. The grand piano is the dominant subject in every frame;
// the work lamp at its right cheek is the named light source, and the
// stained-glass window answers with cold dawn rim from the left.

import { Mesh, Renderer, hex, compose, translate, rotX, rotY, rotZ, scaleM,
         perspective, lookAt, mul, applyMat, ident } from "./gl3d.js";

const C = {
  wall: hex("#323e74"), wallLow: hex("#173f42"), trim: hex("#c9a24d"),
  floor: hex("#7a4e26"), rug: hex("#7e2233"), beam: hex("#2c1c10"),
  piano: hex("#2a1e40"), pianoEdge: hex("#453263"), gold: hex("#d9a441"),
  board: hex("#c98f2e"), brass: hex("#e0aa4e"), steel: hex("#c8cede"),
  keyWhite: hex("#f4ecd8"), keyBlack: hex("#14100e"),
  coat: hex("#1a6a70"), coatDark: hex("#11484e"), scarf: hex("#d42a35"),
  skin: hex("#cf9464"), hat: hex("#4a2f1a"), trouser: hex("#2a2438"),
  safe: hex("#2c4a3a"), door: hex("#43284a"), paper: hex("#f0e4c4"),
  red: hex("#e0342c"), green: hex("#39d97e"), shelf: hex("#4a3018"),
  bench: hex("#6e1f30"), lampShade: hex("#274b4f"), bulb: hex("#ffd873"),
  dawn: hex("#ffb45e"), shadow: hex("#05060e"), felt: hex("#a8232e"),
};
const BOOK_HUES = ["#b03a48", "#2e7d8c", "#d9a441", "#5a4a9e", "#3f8c4f",
                   "#c96a2e", "#8c2e5a", "#2e5a8c", "#a8a03a", "#7d3a2e"].map(hex);

const PIANO_POS = [0.25, 0, -0.75];
const PIANO_YAW = 0.30;
const LAMP_POS = [3.05, 2.2, 1.05];
const pianoM = () => compose(translate(...PIANO_POS), rotY(PIANO_YAW));

// Grand-piano top outline: straight spine on the left, curved bentside.
const PIANO_OUTLINE = [
  [-1.55, 1.12], [1.55, 1.12], [1.55, 0.25], [1.42, -0.55], [1.08, -1.3],
  [0.45, -1.88], [-0.45, -2.18], [-1.55, -2.18],
];

function buildRoom(m) {
  // Floor, rug, walls, beams: four depth planes before the piano.
  m.box(0, -0.06, 0.2, 15, 0.12, 10.4, C.floor, 2);
  m.box(0.1, 0.012, 0.7, 6.4, 0.025, 4.6, C.rug, 6);
  m.box(0.1, 0.03, 0.7, 5.6, 0.012, 3.9, hex("#93304a"), 6);
  m.box(0, 2.5, -4.62, 15, 5.2, 0.24, hex("#2c3768"), 9);            // back wall
  m.box(0, 0.62, -4.47, 15, 1.24, 0.08, C.wallLow, 1);       // wainscot
  m.box(0, 1.28, -4.45, 15, 0.07, 0.1, C.trim, 7);
  m.box(-7.1, 2.5, 0.2, 0.24, 5.2, 10.4, hex("#252f5c"), 9); // side walls
  m.box(7.1, 2.5, 0.2, 0.24, 5.2, 10.4, hex("#252f5c"), 9);
  for (const bx of [-4.5, -1.5, 1.5, 4.5]) m.box(bx, 4.72, -0.6, 0.34, 0.4, 9.4, C.beam, 1);
  m.box(0, 5.0, 0.2, 15, 0.2, 10.4, hex("#141a30"), 9);
  // Stained-glass window, back left: cold dawn against the warm lamp.
  const wx = -3.55, wy = 2.95;
  m.box(wx, wy, -4.46, 2.15, 2.7, 0.1, hex("#0d1226"), 0);
  m.box(wx, wy, -4.4, 1.85, 2.42, 0.06, hex("#ffffff"), 5);
  m.box(wx, wy + 1.42, -4.42, 2.3, 0.16, 0.14, C.trim, 7);
  m.box(wx, wy - 1.42, -4.42, 2.3, 0.16, 0.14, C.trim, 7);
  m.box(wx - 1.08, wy, -4.42, 0.15, 2.9, 0.14, C.trim, 7);
  m.box(wx + 1.08, wy, -4.42, 0.15, 2.9, 0.14, C.trim, 7);
  m.cyl(wx, wy + 1.35, -4.42, 1.08, 1.08, 0.12, hex("#ffffff"), 5, 20);
  // Mullions + sill: it must read as a window, not a colour poster.
  for (const mx of [-0.62, 0, 0.62]) m.box(wx + mx, wy, -4.34, 0.07, 2.42, 0.05, hex("#141a30"), 0);
  for (const my of [-0.8, 0, 0.8]) m.box(wx, wy + my, -4.34, 1.85, 0.07, 0.05, hex("#141a30"), 0);
  m.box(wx, wy - 1.58, -4.3, 2.5, 0.12, 0.34, C.shelf, 1);          // sill
  m.box(wx, wy + 1.35, -4.33, 0.07, 0.5, 0.05, hex("#141a30"), 0);  // arch spoke
  // Shelves of books and jars, back centre-right.
  for (let s = 0; s < 3; s++) {
    const sy = 1.75 + s * 0.78;
    m.box(2.15, sy - 0.34, -4.28, 2.5, 0.09, 0.42, C.shelf, 1);
    let bx = 1.05;
    for (let i = 0; bx < 3.15; i++) {
      const w = 0.11 + ((i * 37 + s * 13) % 5) * 0.022;
      const h = 0.42 + ((i * 23 + s * 7) % 4) * 0.055;
      if ((i + s) % 6 === 5) {  // a jar among the books
        m.cyl(bx + 0.09, sy - 0.3 + 0.2, -4.28, 0.1, 0.075, 0.4,
              BOOK_HUES[(i + s * 3) % BOOK_HUES.length], 7, 10);
        bx += 0.24;
      } else {
        m.box(bx + w / 2, sy - 0.3 + h / 2, -4.28, w, h, 0.3,
              BOOK_HUES[(i * 3 + s) % BOOK_HUES.length], 3);
        bx += w + 0.018;
      }
    }
  }
  for (const [px, py, hue] of [[-1.15, 3.25, "#8c2e5a"], [-0.15, 3.4, "#2e7d8c"], [0.85, 3.2, "#c96a2e"]]) {
    m.box(px, py, -4.44, 0.78, 1.0, 0.07, C.trim, 7);
    m.box(px, py, -4.4, 0.64, 0.86, 0.05, hex(hue), 3);
    m.cyl(px, py + 0.12, -4.36, 0.16, 0.16, 0.04, C.paper, 3, 14);
    m.box(px, py - 0.24, -4.36, 0.42, 0.07, 0.04, C.paper, 3);
  }
  m.cyl(-0.6, 4.35, -1.6, 0.02, 0.02, 0.7, C.beam, 7, 6);
  m.cyl(-0.6, 3.92, -1.6, 0.3, 0.1, 0.26, hex("#274b4f"), 7, 14);
  m.sphere(-0.6, 3.82, -1.6, 0.1, C.bulb, 8, 10, 8);
  // Wall clock: the antagonist's face, hands near six.
  m.cyl(4.05, 3.62, -4.4, 0.42, 0.42, 0.09, C.brass, 7, 24);
  const clockFace = new Mesh();
  clockFace.cyl(0, 0, 0, 0.36, 0.36, 0.05, C.paper, 3, 24);
  m.add(clockFace, compose(translate(4.05, 3.62, -4.36), rotX(Math.PI / 2)));
  const hand = new Mesh();
  hand.box(0, 0.14, 0, 0.035, 0.3, 0.02, hex("#1a1420"), 0);
  m.add(hand, compose(translate(4.05, 3.62, -4.32), rotZ(2.75)));
  const hand2 = new Mesh();
  hand2.box(0, 0.1, 0, 0.05, 0.22, 0.02, hex("#1a1420"), 0);
  m.add(hand2, compose(translate(4.05, 3.62, -4.32), rotZ(-0.35)));
}

function buildPiano(m) {
  const p = new Mesh();
  p.prism(PIANO_OUTLINE, 0.92, 1.26, C.piano, 7, C.pianoEdge);          // rim/body
  const board = PIANO_OUTLINE.map(([x, z]) => [x * 0.93, z * 0.94 - 0.04]);
  p.prism(board, 1.2, 1.27, C.board, 1, hex("#e0aa4e"));                // soundboard
  for (let i = 0; i < 26; i++) {                                        // strings fan
    const fx = -1.25 + i * 0.1;
    const len = 2.5 - Math.abs(i - 8) * 0.055;
    const s = new Mesh();
    s.box(0, 0, 0, 0.012, 0.012, len, i === 3 ? C.red : hex("#e8d9a8"), 7);
    p.add(s, compose(translate(fx, 1.3, 0.75 - len / 2), rotY((i - 12) * 0.012)));
  }
  for (const sx of [-0.85, -0.1, 0.7]) {                                // bronze struts
    const s = new Mesh();
    s.box(0, 0, 0, 0.13, 0.07, 2.5, hex("#a87a34"), 7);
    p.add(s, compose(translate(sx, 1.32, -0.55), rotY(sx * 0.14)));
  }
  p.box(0, 1.06, 1.3, 2.85, 0.16, 0.42, C.keyWhite, 4);                 // 88 keys bed
  for (let i = 0; i < 36; i++)
    p.box(-1.32 + i * 0.0755, 1.16, 1.2, 0.04, 0.07, 0.24, C.keyBlack, 7);
  p.box(0, 1.24, 1.06, 2.9, 0.2, 0.1, C.piano, 7);                     // fallboard
  p.box(0, 1.35, 1.06, 1.1, 0.05, 0.05, C.gold, 7);                    // nameplate
  for (const [lx, lz] of [[-1.35, 0.95], [1.35, 0.95], [-0.9, -1.85]]) {
    p.cyl(lx, 0.46, lz, 0.11, 0.085, 0.92, C.piano, 7, 10);             // legs
    p.cyl(lx, 0.05, lz, 0.14, 0.14, 0.08, C.brass, 7, 10);
  }
  p.box(0, 0.34, 0.95, 0.34, 0.6, 0.12, C.pianoEdge, 7);               // pedal lyre
  for (let i = -1; i <= 1; i++) p.box(i * 0.11, 0.1, 1.08, 0.07, 0.04, 0.2, C.brass, 7);
  // Music desk + the Nocturne score, lit notes.
  const desk = new Mesh();
  desk.box(0, 0, 0, 0.98, 0.66, 0.04, C.paper, 3);
  desk.box(-0.29, 0, 0.035, 0.5, 0.66, 0.015, hex("#f7efD8".toLowerCase()), 3);
  desk.box(0.29, 0, 0.035, 0.5, 0.66, 0.015, hex("#f7efd8"), 3);
  for (let r = 0; r < 4; r++) for (let ln = 0; ln < 5; ln++)
    desk.box(0, -0.26 + r * 0.16 + ln * 0.022, 0.048, 0.86, 0.006, 0.008, hex("#6a5636"), 0);
  for (let r = 0; r < 4; r++) for (let nI = 0; nI < 5; nI++)
    desk.sphere(-0.45 + nI * 0.21, -0.24 + r * 0.16 + ((nI + r) % 3) * 0.03, 0.055,
                0.019, (r === 1 && nI < 4) ? hex("#e8861a") : hex("#3a2c18"),
                (r === 1 && nI < 4) ? 8 : 0, 8, 6);
  p.add(desk, compose(translate(-0.25, 1.68, 0.62), rotX(-0.42)));
  // Bench with burgundy cushion.
  p.box(0, 0.56, 2.05, 1.7, 0.16, 0.52, C.bench, 3);
  p.box(0, 0.46, 2.05, 1.6, 0.08, 0.44, C.shelf, 1);
  for (const [lx, lz] of [[-0.72, 1.88], [0.72, 1.88], [-0.72, 2.22], [0.72, 2.22]])
    p.cyl(lx, 0.23, lz, 0.045, 0.045, 0.46, C.beam, 1, 8);
  m.add(p, pianoM());
  // The great lid, raised on its spine hinge toward the lamp.
  const lid = new Mesh();
  lid.prism(PIANO_OUTLINE, 0, 0.07, hex("#3a2a58"), 7, hex("#6a529e"), hex("#b57e36"));
  for (const rx of [-1.0, -0.35, 0.3, 0.95])   // gold ribs so the lid reads built, not blank
    lid.box(rx, 0.085, -0.45, 0.07, 0.03, 2.7, hex("#c9973f"), 7);
  m.add(lid, compose(pianoM(), translate(-1.55, 1.28, 0), rotZ(0.5), translate(1.55, 0, 0)));
  const stick = new Mesh();                                             // prop stick
  stick.cyl(0, 0, 0, 0.03, 0.03, 1.15, C.shelf, 1, 8);
  m.add(stick, compose(pianoM(), translate(1.18, 1.75, -0.5), rotZ(-0.5)));
}

function buildProps(m) {
  // Work lamp: the named light, right of the piano.
  m.cyl(LAMP_POS[0], 0.05, LAMP_POS[2], 0.3, 0.34, 0.1, C.beam, 7, 14);
  m.cyl(LAMP_POS[0], 1.1, LAMP_POS[2], 0.035, 0.035, 2.1, C.brass, 7, 8);
  m.cyl(LAMP_POS[0], 2.28, LAMP_POS[2], 0.34, 0.13, 0.34, C.lampShade, 7, 16);
  m.sphere(LAMP_POS[0], 2.14, LAMP_POS[2], 0.13, C.bulb, 8, 12, 9);
  // Fork table, left foreground: the A440 clue in plain sight.
  m.cyl(-3.7, 0.78, 1.35, 0.52, 0.52, 0.07, C.shelf, 1, 18);
  m.cyl(-3.7, 0.39, 1.35, 0.06, 0.09, 0.78, C.beam, 1, 10);
  m.cyl(-3.7, 0.04, 1.35, 0.3, 0.34, 0.08, C.beam, 1, 14);
  const fork = new Mesh();
  fork.cyl(-0.07, 0.16, 0, 0.022, 0.022, 0.34, C.steel, 7, 8);
  fork.cyl(0.07, 0.16, 0, 0.022, 0.022, 0.34, C.steel, 7, 8);
  fork.box(0, 0.0, 0, 0.19, 0.05, 0.05, C.steel, 7);
  fork.cyl(0, -0.13, 0, 0.028, 0.02, 0.22, C.steel, 7, 8);
  m.add(fork, compose(translate(-3.7, 1.06, 1.35), rotZ(0.12)));
  m.box(-3.35, 0.86, 1.6, 0.34, 0.09, 0.26, hex("#5a4a9e"), 3);         // book stack
  m.box(-3.38, 0.94, 1.58, 0.3, 0.07, 0.23, hex("#b03a48"), 3);
  // The safe, left mid-ground (Lock 1).
  m.box(-4.1, 0.62, -0.9, 1.25, 1.24, 0.95, C.safe, 7);
  m.box(-4.1, 1.3, -0.9, 1.35, 0.12, 1.05, hex("#2c3d34"), 7);
  m.box(-4.1, 0.62, -0.41, 1.05, 1.05, 0.06, hex("#24352c"), 7);
  for (let i = 0; i < 3; i++) {
    const wheel = new Mesh();
    wheel.cyl(0, 0, 0, 0.14, 0.14, 0.07, C.brass, 7, 16);
    m.add(wheel, compose(translate(-4.42 + i * 0.32, 0.78, -0.36), rotX(Math.PI / 2)));
  }
  m.box(-4.1, 1.18, -0.4, 1.1, 0.07, 0.05, C.brass, 7);
  for (const [lx, lz] of [[-4.6, -0.55], [-3.6, -0.55], [-4.6, -1.25], [-3.6, -1.25]])
    m.cyl(lx, 0.05, lz, 0.07, 0.07, 0.1, C.brass, 7, 8);
  // Sealed shop door, back right (Lock 3), frame + notice + keypad plate.
  const dx = 5.15, dz = -4.42;
  m.box(dx, 1.85, dz - 0.06, 1.7, 3.7, 0.14, hex("#0d0a18"), 0);       // dark reveal
  m.box(dx - 0.82, 1.85, dz, 0.16, 3.75, 0.2, C.shelf, 1);
  m.box(dx + 0.82, 1.85, dz, 0.16, 3.75, 0.2, C.shelf, 1);
  m.box(dx, 3.78, dz, 1.8, 0.18, 0.2, C.shelf, 1);
  m.box(dx, 3.98, dz, 1.95, 0.22, 0.16, C.trim, 7);
  // Metronome on the piano's right cheek (the 72 mark).
  const metro = new Mesh();
  metro.prism([[-0.17, 0.14], [0.17, 0.14], [0.1, -0.14], [-0.1, -0.14]], 0, 0.52, hex("#5a3418"), 1);
  metro.box(0, 0.3, 0.15, 0.16, 0.34, 0.03, C.paper, 3);
  m.add(metro, compose(pianoM(), translate(1.3, 1.27, 0.92), rotY(-0.2)));
  // Tension gauge on the piano's front-right cheek.
  const gauge = new Mesh();
  gauge.cyl(0, 0, 0, 0.26, 0.26, 0.07, C.brass, 7, 20);
  gauge.cyl(0, 0, 0.045, 0.21, 0.21, 0.03, C.paper, 3, 20);
  m.add(gauge, compose(pianoM(), translate(1.38, 1.04, 1.3), rotX(Math.PI / 2)));
}

// The blind tuner: coat, scarf, dark glasses, white cane, hands that
// read the room by touch. Built facing +Z, then turned toward his work.
function buildTuner(m, pose, t) {
  const breathe = Math.sin(t * 1.6) * 0.012;
  const p = new Mesh();
  p.cyl(-0.14, 0.42, 0, 0.095, 0.075, 0.84, C.trouser, 3, 10);         // legs
  p.cyl(0.14, 0.42, 0.05, 0.095, 0.075, 0.84, C.trouser, 3, 10);
  p.box(-0.14, 0.045, 0.07, 0.16, 0.09, 0.3, hex("#1c1410"), 7);       // shoes
  p.box(0.14, 0.045, 0.12, 0.16, 0.09, 0.3, hex("#1c1410"), 7);
  p.cyl(0, 1.12 + breathe, 0, 0.30, 0.235, 0.72, C.coat, 3, 14);       // coat body
  p.cyl(0, 0.82, 0, 0.33, 0.30, 0.22, C.coatDark, 3, 14);              // coat skirt
  p.box(0, 1.18 + breathe, 0.24, 0.16, 0.52, 0.05, C.scarf, 3);          // scarf fall
  p.cyl(0, 1.5 + breathe, 0, 0.17, 0.19, 0.14, C.scarf, 3, 12);        // scarf ring
  p.sphere(0, 1.72 + breathe, 0, 0.185, C.skin, 3, 14, 10);            // head
  p.box(0, 1.74 + breathe, 0.155, 0.3, 0.09, 0.07, hex("#0c0c12"), 7); // dark glasses
  p.cyl(0, 1.9 + breathe, 0, 0.31, 0.31, 0.045, C.hat, 3, 16);         // hat brim
  p.cyl(0, 2.02 + breathe, 0, 0.19, 0.16, 0.22, C.hat, 3, 14);         // hat crown
  p.cyl(0, 1.94 + breathe, 0, 0.2, 0.185, 0.08, C.scarf, 3, 14);        // hat band
  p.box(0, 1.2 + breathe, -0.27, 0.26, 0.58, 0.05, C.scarf, 3);        // scarf tail down his back
  // Arms reaching forward to the work; right hand holds the cane down.
  const reach = pose.reach;
  const armL = new Mesh();
  armL.cyl(0, -0.26, 0, 0.07, 0.055, 0.54, C.coat, 3, 9);
  armL.sphere(0, -0.55, 0, 0.075, C.skin, 3, 9, 7);
  p.add(armL, compose(translate(-0.3, 1.42 + breathe, 0.02), rotX(-reach), rotZ(0.35)));
  const armR = new Mesh();
  armR.cyl(0, -0.26, 0, 0.07, 0.055, 0.54, C.coatDark, 3, 9);
  armR.sphere(0, -0.55, 0, 0.075, C.skin, 3, 9, 7);
  p.add(armR, compose(translate(0.3, 1.42 + breathe, 0.02), rotX(-reach * 0.55), rotZ(-0.3)));
  const cane = new Mesh();
  cane.cyl(0, -0.55, 0, 0.02, 0.016, 1.15, hex("#f2f2f2"), 7, 8);
  cane.cyl(0, -1.08, 0, 0.024, 0.024, 0.12, C.red, 7, 8);
  p.add(cane, compose(translate(0.47, 1.05, 0.34), rotX(0.32), rotZ(-0.1)));
  m.add(p, compose(translate(...pose.pos), rotY(pose.yaw)));
}

const VIEWS = {
  cover:   { cam: [-3.35, 2.4, 5.75], look: [0.65, 1.05, -1.0],
             tuner: { pos: [-1.9, 0, 1.95], yaw: 2.45, reach: 1.05 } },
  dial:    { cam: [0.45, 2.6, 7.3], look: [-3.1, 0.9, -0.8],
             tuner: { pos: [-2.35, 0, 0.95], yaw: -2.3, reach: 0.95 } },
  tension: { cam: [4.65, 2.55, 5.7], look: [-0.25, 1.1, -0.85],
             tuner: { pos: [2.25, 0, 1.65], yaw: -2.25, reach: 1.15 } },
  dawn:    { cam: [0.7, 2.3, 3.9], look: [4.75, 1.5, -3.9],
             tuner: { pos: [3.55, 0, -1.7], yaw: 2.75, reach: 0.8 } },
};
const STAGE_VIEW = ["cover", "dial", "cover", "tension", "tension", "dawn"];

export class Scene3D {
  constructor(canvas) {
    this.r = new Renderer(canvas);
    const m = new Mesh();
    buildRoom(m); buildPiano(m); buildProps(m);
    this.staticMesh = this.r.upload(m);
    this.viewName = "cover";
    this.cam = [...VIEWS.cover.cam];
    this.look = [...VIEWS.cover.look];
    this.tunerPos = [...VIEWS.cover.tuner.pos];
    this.tunerYaw = VIEWS.cover.tuner.yaw;
  }
  anchors(viewProj) {
    const at = (p) => {
      const v = applyMat(viewProj, p);
      const w = viewProj[3] * p[0] + viewProj[7] * p[1] + viewProj[11] * p[2] + viewProj[15];
      if (w <= 0) return null;
      return { x: ((v[0] / w) * 0.5 + 0.5) * 1280, y: (0.5 - (v[1] / w) * 0.5) * 720 };
    };
    const pianoAt = (x, y, z) => at(applyMat(pianoM(), [x, y, z]));
    return {
      fork: at([-3.7, 1.62, 1.35]),
      score: pianoAt(-0.25, 2.15, 0.62),
      metronome: pianoAt(1.3, 2.02, 0.92),
      gauge: pianoAt(1.38, 1.48, 1.38),
      drawer: pianoAt(-0.55, 0.5, 1.35),
      safe: at([-4.1, 1.72, -0.45]),
      notice: at([5.15, 2.62, -4.3]),
      clock: at([4.05, 4.22, -4.35]),
      door: at([5.15, 1.1, -4.3]),
      strings: pianoAt(-0.5, 1.62, -0.5),
    };
  }
  render(state, t, shot, minutesLeft) {
    const viewName = shot || STAGE_VIEW[state.stage] || "cover";
    const view = VIEWS[viewName] || VIEWS.cover;
    const ease = shot ? 1 : 0.045;
    const lerp3 = (a, b) => a.map((v, i) => v + (b[i] - v) * ease);
    this.cam = lerp3(this.cam, view.cam);
    this.look = lerp3(this.look, view.look);
    this.tunerPos = lerp3(this.tunerPos, view.tuner.pos);
    let dy = view.tuner.yaw - this.tunerYaw;
    while (dy > Math.PI) dy -= Math.PI * 2;
    while (dy < -Math.PI) dy += Math.PI * 2;
    this.tunerYaw += dy * ease;
    const sway = shot ? 0 : Math.sin(t * 0.24) * 0.07;
    const camPos = [this.cam[0] + sway, this.cam[1] + Math.sin(t * 0.31) * 0.03, this.cam[2]];
    const viewProj = mul(perspective(54, 1280 / 720, 0.1, 40), lookAt(camPos, this.look));
    this.r.frame(camPos, viewProj, LAMP_POS, t);
    this.r.draw(this.staticMesh);

    // ---- dynamic layer: everything the chain moves ----
    const dyn = new Mesh();
    const glow = new Mesh();
    // Contact shadows + warm pool under the lamp.
    glow.disc(0.25, 0.045, -0.4, 2.6, C.shadow);
    glow.disc(this.tunerPos[0], 0.05, this.tunerPos[2], 0.62, C.shadow);
    glow.disc(-4.1, 0.045, -0.75, 1.0, C.shadow);
    glow.disc(LAMP_POS[0], 0.048, LAMP_POS[2], 1.5, hex("#8a5a20"));
    glow.disc(-3.55, 0.046, -2.6, 1.7, hex("#1c3a4a"));   // cold window pool
    // Safe door swings open; brass key + felt glow inside (Lock 1 done).
    const safeDoor = new Mesh();
    safeDoor.box(0.5, 0, 0, 1.0, 1.0, 0.07, hex("#2c3d34"), 7);
    safeDoor.cyl(0.5, 0, 0.09, 0.17, 0.17, 0.07, C.brass, 7, 16);
    const safeAngle = state.safeOpen ? -1.85 : 0;
    dyn.add(safeDoor, compose(translate(-4.63, 0.62, -0.37), rotY(safeAngle)));
    if (state.safeOpen) {
      dyn.box(-4.25, 0.5, -0.53, 0.34, 0.16, 0.2, C.felt, 3);
      const key = new Mesh();
      key.cyl(0, 0, 0, 0.09, 0.09, 0.04, C.brass, 8, 12);
      key.box(0.17, 0, 0, 0.24, 0.05, 0.04, C.brass, 8);
      key.box(0.26, -0.06, 0, 0.05, 0.1, 0.04, C.brass, 8);
      dyn.add(key, compose(translate(-3.93, 0.78, -0.47), rotZ(0.5)));
    }
    // Tool drawer under the piano's left cheek slides out (Lock 2).
    const drawer = new Mesh();
    drawer.box(0, 0, 0, 1.05, 0.34, 0.62, hex("#3a2614"), 1);
    drawer.box(0, 0.02, 0.33, 1.1, 0.4, 0.06, hex("#54371c"), 1);
    drawer.cyl(0.36, 0.02, 0.4, 0.05, 0.05, 0.06, C.brass, 7, 10);
    if (state.drawerOpen) {
      const hammer = new Mesh();
      hammer.cyl(0, 0, 0, 0.03, 0.03, 0.5, hex("#a8763e"), 1, 8);
      hammer.box(0, 0.3, 0, 0.16, 0.11, 0.11, C.steel, 7);
      drawer.add(hammer, compose(translate(-0.15, 0.24, 0.05), rotZ(1.25)));
    }
    const drawerOut = state.drawerOpen ? 0.42 : 0;
    dyn.add(drawer, compose(pianoM(), translate(-0.85, 0.58, 0.95 + drawerOut)));
    // The red bass string, glowing until it holds 72 and turns gold.
    const stringMesh = new Mesh();
    const stringColor = state.tuned ? C.gold : C.red;
    stringMesh.box(0, 0, 0, 0.035, 0.035, 2.7, stringColor, 8);
    dyn.add(stringMesh, compose(pianoM(), translate(-0.95, 1.36, -0.55), rotY(0.05)));
    // Metronome pendulum swings the 72 mark.
    const pend = new Mesh();
    pend.cyl(0, 0.19, 0, 0.014, 0.014, 0.38, C.brass, 7, 6);
    pend.box(0, 0.3, 0, 0.07, 0.09, 0.03, C.brass, 7);
    dyn.add(pend, compose(pianoM(), translate(1.3, 1.42, 1.1), rotY(-0.2),
                          rotZ(Math.sin(t * 3.77) * 0.42)));
    // Gauge needle: slack red to the green 72.
    const needle = new Mesh();
    needle.box(0, 0.085, 0, 0.025, 0.17, 0.02, state.tuned ? C.green : C.red, 8);
    const needleAngle = -2.25 + (state.tension / 100) * 4.5;
    dyn.add(needle, compose(pianoM(), translate(1.38, 1.04, 1.4), rotZ(needleAngle)));
    // Sealed door + NOTICE; dawn pours in when Lock 3 opens.
    const door = new Mesh();
    door.box(0.72, 0, 0, 1.44, 3.55, 0.11, C.door, 1);
    for (let i = 0; i < 4; i++)
      door.box(0.2 + i * 0.36, 0, 0.07, 0.05, 3.3, 0.03, hex("#2e1c34"), 1);
    door.box(0.72, 1.05, 0.08, 0.62, 0.8, 0.03, C.paper, 3);       // NOTICE sheet
    door.box(0.72, 1.32, 0.1, 0.5, 0.09, 0.02, C.red, 8);
    door.sphere(1.28, 0, 0.12, 0.07, C.brass, 7, 10, 8);
    const doorAngle = state.doorOpen ? -1.9 : 0;
    dyn.add(door, compose(translate(4.43, 1.82, -4.38), rotY(doorAngle)));
    if (state.doorOpen) {
      glow.box(5.15, 1.82, -4.34, 1.5, 3.6, 0.05, C.dawn, 8);
      glow.disc(5.0, 0.055, -2.9, 1.6, hex("#a86a28"));
    }
    // Visible sound: rings from the last note, note name in the overlay.
    if (state.pulse > 0.02) {
      const rr = 0.35 + (1 - state.pulse) * 1.5;
      glow.ring(0.1, 1.85, 0.4, rr, 0.035, hex("#ffd873"));
      glow.ring(0.1, 1.85, 0.4, rr * 0.66, 0.028, hex("#e8a84e"));
    }
    // Lamp dust motes drifting in the warm cone.
    for (let i = 0; i < 26; i++) {
      const a = i * 2.399 + t * 0.12;
      const rad = 0.25 + ((i * 29) % 10) * 0.09;
      glow.sphere(LAMP_POS[0] + Math.cos(a) * rad,
                  1.15 + ((i * 41) % 10) * 0.11 + Math.sin(t * 0.7 + i) * 0.04,
                  LAMP_POS[2] + Math.sin(a) * rad, 0.016, hex("#ffe2a0"), 8, 6, 5);
    }
    buildTuner(dyn, { pos: this.tunerPos, yaw: this.tunerYaw,
                      reach: view.tuner.reach }, t);
    const dynUp = this.r.upload(dyn);
    this.r.draw(dynUp);
    const glowUp = this.r.upload(glow);
    this.r.draw(glowUp, ident(), 0.5);
    for (const up of [dynUp, glowUp])
      for (const k of ["pos", "norm", "col", "mat"]) this.r.gl.deleteBuffer(up[k]);
    return this.anchors(viewProj);
  }
}
