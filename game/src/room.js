// The one room: five depth planes — moonlit window, back wall and shelves,
// the grand piano with its lid raised, the blind tuner at the keys, and the
// warm work lamp in front. The piano is the dominant subject; the lamp is
// the named light; the red bass string is the danger inside it.

import { poly, roundRect, line, circle, radialGlow, contactShadow, brailleDots, text } from "./paint.js";

export const PIANO = { x: 330, y: 300, w: 620, keysY: 512 };

export function drawRoomShell(ctx, state, t) {
  // One calm, deep-indigo wall: breathing room around the subject.
  // Richness lives on the piano, lamp, shelves and rug — not in noise
  // sprayed across the background.
  ctx.fillStyle = "#16224a";
  ctx.fillRect(0, 0, 1280, 720);
  // Wainscot panels, same colour family, just enough to give depth.
  ctx.save();
  ctx.strokeStyle = "rgba(140,165,235,0.10)";
  ctx.lineWidth = 3;
  for (let x = 40; x < 1240; x += 196) {
    ctx.beginPath();
    ctx.roundRect(x, 452, 158, 86, 8);
    ctx.stroke();
  }
  ctx.restore();
  roundRect(ctx, 0, 548, 1280, 10, 0, "#3a2a1a");
  // Floorboards running away from the viewer, warm against the cold wall.
  const floor = ctx.createLinearGradient(0, 558, 0, 720);
  floor.addColorStop(0, "#5e3a1c");
  floor.addColorStop(0.5, "#40240f");
  floor.addColorStop(1, "#201106");
  ctx.fillStyle = floor;
  ctx.fillRect(0, 558, 1280, 162);
  // The lamp's warm pool spilling across the boards under the piano.
  ctx.save();
  ctx.translate(760, 626);
  ctx.scale(1, 0.16);
  radialGlow(ctx, 0, 0, 430, "rgba(255,176,84,0.20)", "rgba(255,176,84,0)");
  ctx.restore();
  ctx.save();
  ctx.strokeStyle = "rgba(12,6,2,0.55)";
  ctx.lineWidth = 2;
  for (let i = -6; i <= 14; i++) {
    ctx.beginPath();
    ctx.moveTo(640 + i * 62, 558);
    ctx.lineTo(640 + i * 118, 720);
    ctx.stroke();
  }
  for (const y of [584, 620, 668]) line(ctx, 0, y, 1280, y, "rgba(12,6,2,0.4)", 2);
  ctx.restore();
  drawArchedWindow(ctx, state);
  drawCurtainsAndRug(ctx);
  drawBackShelves(ctx);
  drawHangingSign(ctx);
}

function drawArchedWindow(ctx, state) {
  // Cold plane: the moon, and a first thread of dawn when the door opens.
  const x = 84, y = 118, w = 168, h = 330;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 84);
  ctx.quadraticCurveTo(x + w / 2, y - 58, x + w, y + 84);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, state.doorOpen ? "#3d4a7d" : "#0d1838");
  sky.addColorStop(1, state.doorOpen ? "#e8a35c" : "#1d2c58");
  ctx.fillStyle = sky;
  ctx.fill();
  ctx.clip();
  // Stained-glass tints in the arch: teal, amber, rose, violet.
  const panes = ["rgba(32,150,150,0.34)", "rgba(232,150,50,0.30)", "rgba(205,80,115,0.30)",
                 "rgba(120,85,205,0.32)", "rgba(60,175,110,0.26)", "rgba(70,120,220,0.30)"];
  panes.forEach((tint, i) => {
    ctx.fillStyle = tint;
    ctx.fillRect(x + (i % 3) * (w / 3), y + Math.floor(i / 3) * 92, w / 3, 92);
  });
  circle(ctx, x + 112, y + 78, 34, "#f4ead0");
  circle(ctx, x + 100, y + 68, 30, "rgba(13,24,56,0.25)");
  circle(ctx, x + 124, y + 66, 7, "rgba(210,190,150,0.55)");
  circle(ctx, x + 104, y + 92, 5, "rgba(210,190,150,0.45)");
  for (let i = 0; i < 26; i++) {
    circle(ctx, x + 14 + (i * 53) % 145, y + 24 + (i * 37) % 250, 1.6, "rgba(255,250,230,0.8)");
  }
  // Rooftops below the moon.
  poly(ctx, [[x, y + h], [x, y + h - 58], [x + 52, y + h - 92], [x + 96, y + h - 58], [x + 130, y + h - 84], [x + w, y + h - 52], [x + w, y + h]], "#060b1e");
  ctx.restore();
  ctx.strokeStyle = "#5a4028";
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 84);
  ctx.quadraticCurveTo(x + w / 2, y - 58, x + w, y + 84);
  ctx.lineTo(x + w, y + h);
  ctx.stroke();
  line(ctx, x + w / 2, y + 6, x + w / 2, y + h, "#4a3420", 6);
  line(ctx, x, y + 190, x + w, y + 190, "#4a3420", 6);
  // Moonlight spill across the floor.
  poly(ctx, [[x + 10, y + h], [x + w, y + h], [x + w + 230, 660], [x + 60, 660]], "rgba(150,175,255,0.07)");
}

function drawBackShelves(ctx) {
  // A repair shop's memory: jars, felt rolls, spare hammers — dim, behind.
  ctx.save();
  ctx.globalAlpha = 0.85;
  const jarHues = ["#b03a5e", "#1e7a8e", "#c07a24", "#4e9e3a", "#7a3ea8", "#c44a2e",
                   "#2e6ec4", "#c4a02e", "#3ea87a", "#a83e7a", "#5e8e2e", "#8e2e3a"];
  for (const sy of [196, 268]) {
    roundRect(ctx, 880, sy, 250, 9, 3, "#3d2a18");
    for (let i = 0; i < 6; i++) {
      const bx = 892 + i * 40;
      const bh = 30 + (i * 13) % 22;
      roundRect(ctx, bx, sy - bh, 24, bh, 5, jarHues[(i + (sy > 220 ? 6 : 0)) % 12]);
      roundRect(ctx, bx + 3, sy - bh + 6, 6, bh - 14, 3, "rgba(255,235,200,0.28)");
      roundRect(ctx, bx + 2, sy - bh - 5, 20, 6, 3, "#c9a24d");
    }
  }
  // A third shelf of repair manuals and felt rolls, spine colours out.
  roundRect(ctx, 880, 340, 250, 9, 3, "#3d2a18");
  const spines = ["#8e2434", "#24568e", "#2e7d46", "#b07a1e", "#5e2e8e", "#1e8e7d",
                  "#c45a1e", "#34449e", "#7d2e5e", "#4e7d1e", "#9e3444", "#1e5e8e"];
  spines.forEach((hue, i) => {
    const bh = 38 + (i * 7) % 14;
    roundRect(ctx, 888 + i * 19, 340 - bh, 15, bh, 2, hue);
    roundRect(ctx, 888 + i * 19 + 2, 340 - bh + 5, 11, 3, 1, "rgba(255,230,180,0.65)");
  });
  ctx.restore();
}

function drawHangingSign(ctx) {
  // The shop sign, diegetic: NOCTURNE in gold serif, big enough at 300px.
  line(ctx, 430, 0, 462, 44, "#6b5636", 3);
  line(ctx, 850, 0, 818, 44, "#6b5636", 3);
  const board = ctx.createLinearGradient(0, 40, 0, 138);
  board.addColorStop(0, "#1c1430");
  board.addColorStop(1, "#0d0a1e");
  roundRect(ctx, 352, 40, 576, 100, 12, board);
  ctx.strokeStyle = "#c9a24d";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(352, 40, 576, 100, 12);
  ctx.stroke();
  ctx.save();
  ctx.shadowColor = "rgba(255,190,80,0.55)";
  ctx.shadowBlur = 18;
  text(ctx, "NOCTURNE", 640, 82, 58, "#f2c96b", "Georgia, 'Times New Roman', serif", "center", "bold");
  ctx.restore();
  text(ctx, "for the blind piano tuner  ·  88 keys  ·  sealed at dawn", 640, 122, 19, "#d8c9a3", "Georgia, serif", "center", "italic");
}

export function drawGrandPiano(ctx, state, t) {
  // Classic profile: keyboard at the left, wing body sweeping right,
  // lid raised on its prop, golden soundboard and strings inside.
  contactShadow(ctx, 680, 646, 350, 40, 0.55);
  const lid = ctx.createLinearGradient(520, 180, 940, 470);
  lid.addColorStop(0, "#05060e");
  lid.addColorStop(0.7, "#16142c");
  lid.addColorStop(1, "#33203e");
  poly(ctx, [[548, 452], [872, 168], [936, 198], [742, 458]], lid);
  line(ctx, 872, 168, 936, 198, "#ffb45e", 5);
  line(ctx, 936, 198, 742, 458, "rgba(255,180,94,0.8)", 4);
  line(ctx, 548, 452, 872, 168, "rgba(255,220,170,0.35)", 3);
  line(ctx, 700, 452, 838, 252, "#7a5a34", 7); // prop stick
  ctx.save();
  ctx.globalAlpha = 0.28;
  line(ctx, 640, 430, 880, 214, "#7ab8ff", 9);
  ctx.globalAlpha = 0.2;
  line(ctx, 690, 438, 904, 238, "#ff9ec4", 6);
  ctx.globalAlpha = 0.3;
  line(ctx, 600, 420, 848, 196, "#ffd873", 5);
  ctx.restore();
  // Polished-lid reflections: moonlight blue, lamp amber, felt rose,
  // and the maker's gold decal catching the light.
  ctx.save();
  ctx.globalAlpha = 0.16;
  poly(ctx, [[620, 440], [856, 222], [884, 240], [680, 448]], "#4a7ac4");
  ctx.globalAlpha = 0.20;
  poly(ctx, [[720, 450], [910, 258], [928, 278], [770, 456]], "#e8861a");
  ctx.globalAlpha = 0.14;
  poly(ctx, [[580, 434], [812, 206], [832, 220], [628, 442]], "#c44a7a");
  ctx.restore();
  ctx.save();
  ctx.translate(768, 330);
  ctx.rotate(-0.72);
  text(ctx, "✦ NOCTURNE ✦", 0, 0, 21, "rgba(242,201,107,0.85)", "Georgia, serif", "center", "bold");
  ctx.restore();
  // Body with the curved tail.
  const body = ctx.createLinearGradient(400, 440, 960, 560);
  body.addColorStop(0, "#0a0d1c");
  body.addColorStop(0.55, "#181430");
  body.addColorStop(1, "#38223e");
  ctx.beginPath();
  ctx.moveTo(398, 462);
  ctx.lineTo(884, 438);
  ctx.quadraticCurveTo(962, 446, 950, 500);
  ctx.quadraticCurveTo(940, 556, 856, 566);
  ctx.lineTo(430, 566);
  ctx.quadraticCurveTo(398, 566, 398, 520);
  ctx.closePath();
  ctx.fillStyle = body;
  ctx.fill();
  line(ctx, 398, 462, 884, 438, "rgba(255,196,110,0.9)", 4);
  // Golden soundboard inside the rim.
  const board = ctx.createRadialGradient(680, 490, 30, 680, 490, 330);
  board.addColorStop(0, "#f0b356");
  board.addColorStop(0.55, "#c07e30");
  board.addColorStop(1, "#744816");
  ctx.beginPath();
  ctx.moveTo(486, 468);
  ctx.lineTo(872, 450);
  ctx.quadraticCurveTo(928, 458, 918, 498);
  ctx.quadraticCurveTo(908, 540, 842, 546);
  ctx.lineTo(520, 546);
  ctx.quadraticCurveTo(486, 540, 486, 500);
  ctx.closePath();
  ctx.fillStyle = board;
  ctx.fill();
  ctx.save();
  const grainHues = ["#ffe0a0", "#c96a2a", "#8a4a7a", "#3a8a7a", "#e8b44a", "#a83e2e",
                     "#2e7d8e", "#c48a2e", "#7d3ea8", "#4e9e57"];
  for (let i = 0; i < 26; i++) {
    ctx.globalAlpha = 0.22;
    line(ctx, 500 + i * 16, 470, 486 + i * 15, 540, grainHues[i % 10], 3.2);
  }
  ctx.restore();
  // Cast-iron plate struts over the soundboard, bronze to copper.
  const strutHues = ["#8e5a1e", "#a86a24", "#7d4a2e", "#b07a2e", "#96602a"];
  strutHues.forEach((hue, i) => {
    line(ctx, 540 + i * 78, 466, 512 + i * 82, 544, hue, 9);
    line(ctx, 540 + i * 78, 466, 512 + i * 82, 544, "rgba(255,230,170,0.5)", 2.4);
  });
  drawStringsAndHammers(ctx, state, t);
  // Legs, pedal lyre, casters.
  for (const lx of [452, 856]) {
    poly(ctx, [[lx, 560], [lx + 36, 560], [lx + 29, 632], [lx + 7, 632]], "#0d0b1c");
    line(ctx, lx + 36, 560, lx + 29, 632, "rgba(255,180,94,0.55)", 3);
    circle(ctx, lx + 18, 638, 9, "#c9a24d");
  }
  roundRect(ctx, 622, 562, 62, 52, 5, "#121022");
  for (let i = 0; i < 3; i++) roundRect(ctx, 632 + i * 19, 606, 12, 8, 3, "#e8c26a");
  drawKeyboard(ctx, state, t);
  drawScoreAndMetronome(ctx, state, t);
}

function drawStringsAndHammers(ctx, state, t) {
  for (let i = 0; i < 36; i++) {
    const sx = 512 + i * 11.4;
    const sway = state.tuned ? Math.sin(t * 3 + i) * 0.6 : 0;
    line(ctx, sx, 470, sx - 26 + sway, 540, i % 3 ? "rgba(255,226,160,0.5)" : "rgba(255,240,200,0.9)", 1.4);
  }
  const danger = !state.tuned;
  const vib = danger ? Math.sin(t * 26) * 4.5 : Math.sin(t * 4) * 1.2;
  ctx.save();
  ctx.shadowColor = danger ? "rgba(255,60,40,0.95)" : "rgba(255,200,90,0.9)";
  ctx.shadowBlur = 16;
  line(ctx, 566, 462, 548 + vib, 542, danger ? "#ff2e1a" : "#ffd873", 7.5);
  ctx.restore();
  if (danger) {
    // On its own dark plaque, clear of the drawer label and the caption.
    roundRect(ctx, 676, 556, 258, 28, 14, "rgba(24,8,10,0.82)");
    circle(ctx, 694, 570, 5, "#ff2e1a");
    text(ctx, "bass string about to snap", 708, 570, 15.5, "#ffb09a", "Georgia, serif", "left", "italic");
  }
  for (let i = 0; i < 20; i++) {
    const hx = 530 + i * 19;
    const lift = state.pulse > 0 && i % 5 === 2 ? -6 : 0;
    roundRect(ctx, hx, 524 + lift, 12, 15, 5, "#efe3c8");
  }
  // Damper felts in octave colours along the strings.
  const damperHues = ["#c42e3a", "#e8861a", "#e8c22e", "#4e9e57", "#2e8e9e",
                      "#3456c4", "#7d3ea8", "#c44a8e", "#8e5a2e", "#3ea87d"];
  for (let i = 0; i < 24; i++) {
    roundRect(ctx, 522 + i * 16.4, 502, 11, 13, 3, damperHues[i % 10]);
  }
  for (let r = 0; r < 2; r++) {
    for (let i = 0; i < 28; i++) circle(ctx, 516 + i * 14.4, 458 + r * 9, 2.3, "#2a2f45");
  }
}

function drawKeyboard(ctx, state, t) {
  // Fallboard with the tactile Braille strip, then the 88-key strip.
  roundRect(ctx, 372, 452, 196, 34, 6, "#0d0b1c");
  brailleDots(ctx, 386, 460, "#e8c26a");
  text(ctx, "reads by touch", 466, 470, 14, "#b9a888", "Georgia, serif", "left", "italic");
  const kw = 196 / 30;
  for (let i = 0; i < 30; i++) {
    const lit = state.pulse > 0 && [10, 14, 18, 22].includes(i);
    roundRect(ctx, 372 + i * kw + 0.6, 486, kw - 1.2, 52, 2, lit ? "#ffd873" : "#f2ead6");
  }
  for (let i = 0; i < 29; i++) {
    if ([2, 6, 9, 13, 16, 20, 23, 27].includes(i)) continue;
    roundRect(ctx, 372 + (i + 0.68) * kw, 486, kw * 0.62, 32, 2, "#10101e");
  }
  roundRect(ctx, 364, 538, 212, 16, 4, "#171430");
  line(ctx, 372, 538, 568, 538, "#c9a24d", 3);
}

function drawScoreAndMetronome(ctx, state, t) {
  ctx.save();
  ctx.translate(556, 372);
  ctx.rotate(-0.04);
  roundRect(ctx, -78, -84, 156, 108, 5, "#f0e4c4");
  text(ctx, "NOCTURNE", 0, -66, 16, "#3a2a14", "Georgia, serif", "center", "bold");
  for (let s = 0; s < 5; s++) line(ctx, -64, -46 + s * 10, 64, -46 + s * 10, "#6a5636", 1.3);
  const notes = [[-46, -30], [-16, -36], [14, -42], [44, -54]];
  notes.forEach(([nx, ny]) => {
    const lit = state.scoreRead || state.pulse > 0;
    ctx.save();
    if (lit) { ctx.shadowColor = "rgba(255,170,40,0.95)"; ctx.shadowBlur = 13; }
    circle(ctx, nx, ny, 7, lit ? "#e8861a" : "#2c2012");
    ctx.restore();
    line(ctx, nx + 6.5, ny, nx + 6.5, ny - 27, "#2c2012", 2.4);
  });
  text(ctx, "E   G   B   E", 0, 12, 15, "#5a4020", "Georgia, serif", "center", "bold");
  ctx.restore();
  line(ctx, 556, 396, 556, 452, "#3a2c1c", 6);
  // Metronome on the body, the 72 mark in plain sight.
  const mx = 810, my = 448;
  poly(ctx, [[mx - 36, my], [mx + 36, my], [mx + 18, my - 94], [mx - 18, my - 94]], "#5a3a20");
  poly(ctx, [[mx - 36, my], [mx, my], [mx, my - 94], [mx - 18, my - 94]], "#75502c");
  roundRect(ctx, mx - 14, my - 82, 28, 62, 4, "#e8d9b0");
  const swing = Math.sin(t * (72 / 60) * Math.PI) * 0.42;
  ctx.save();
  ctx.translate(mx, my - 14);
  ctx.rotate(swing);
  line(ctx, 0, 0, 0, -62, "#2c2012", 3.4);
  circle(ctx, 0, -47, 7.5, "#c9a24d");
  ctx.restore();
  roundRect(ctx, mx - 24, my + 4, 48, 26, 6, "#171430");
  text(ctx, "72", mx, my + 18, 20, "#ffd873", "Georgia, serif", "center", "bold");
}

export function drawBlindTuner(ctx, state, t) {
  // Seated at the keys, in profile: dark glasses, one hand on the strings,
  // one on the keys, cane against the bench. A silhouette with a warm rim.
  const bx = 318, by = 556;
  contactShadow(ctx, bx + 40, 646, 130, 24, 0.5);
  // Bench with a burgundy cushion and teal piping.
  roundRect(ctx, bx - 58, by + 34, 168, 18, 6, "#6e2436");
  roundRect(ctx, bx - 58, by + 34, 168, 5, 3, "#2e8e8e");
  for (const lx of [bx - 44, bx + 88]) roundRect(ctx, lx, by + 52, 13, 42, 4, "#1a1224");
  // Coat body, leaning into the piano.
  const coat = ctx.createLinearGradient(bx - 60, by - 170, bx + 90, by + 40);
  coat.addColorStop(0, "#131a36");
  coat.addColorStop(1, "#05070f");
  poly(ctx, [[bx - 52, by + 38], [bx - 38, by - 96], [bx + 6, by - 138], [bx + 52, by - 112], [bx + 66, by + 38]], coat);
  line(ctx, bx + 52, by - 112, bx + 66, by + 38, "rgba(255,180,94,0.8)", 4);
  // Head in profile with the dark glasses band.
  circle(ctx, bx + 26, by - 162, 33, "#c89878");
  poly(ctx, [[bx - 4, by - 188], [bx + 34, by - 198], [bx + 58, by - 176], [bx + 52, by - 150], [bx + 18, by - 142], [bx - 6, by - 158]], "#241a30");
  roundRect(ctx, bx + 18, by - 172, 44, 15, 7, "#05060c");
  line(ctx, bx + 18, by - 165, bx - 8, by - 168, "#05060c", 5);
  poly(ctx, [[bx + 52, by - 152], [bx + 66, by - 140], [bx + 50, by - 136]], "#c89878");
  // Arm reaching to the strings; hand open, listening by touch.
  line(ctx, bx + 44, by - 104, bx + 104, by - 92, "#131a36", 21);
  line(ctx, bx + 44, by - 110, bx + 104, by - 98, "rgba(255,180,94,0.65)", 4);
  circle(ctx, bx + 112, by - 90, 12, "#c89878");
  for (let f = 0; f < 4; f++) line(ctx, bx + 118, by - 98 + f * 6, bx + 136, by - 100 + f * 7, "#c89878", 4);
  // Other arm down to the keys.
  line(ctx, bx + 30, by - 84, bx + 96, by - 34, "#0d1330", 19);
  circle(ctx, bx + 104, by - 30, 12, "#c89878");
  // Legs and shoes.
  poly(ctx, [[bx - 6, by + 30], [bx + 58, by + 30], [bx + 74, by + 78], [bx + 44, by + 84], [bx + 18, by + 52]], "#0a0e22");
  roundRect(ctx, bx + 42, by + 80, 42, 13, 6, "#05060c");
  // White cane leaning on the bench, red tip.
  line(ctx, bx - 74, by + 92, bx - 30, by - 66, "#e8e2d2", 5);
  line(ctx, bx - 74, by + 92, bx - 66, by + 66, "#d83a2a", 6);
  // Visible sound: rings travelling from the strings to his ear.
  if (state.pulse > 0) {
    ctx.save();
    for (let i = 0; i < 3; i++) {
      const r = 26 + i * 30 + (1 - state.pulse) * 36;
      ctx.globalAlpha = state.pulse * (0.75 - i * 0.2);
      ctx.strokeStyle = "#ffd873";
      ctx.lineWidth = 3.4;
      ctx.beginPath();
      ctx.arc(bx + 150, by - 110, r, Math.PI * 0.72, Math.PI * 1.28);
      ctx.stroke();
    }
    ctx.restore();
  }
}

export function drawWorkLamp(ctx, state, t) {
  // The named light: a brass work lamp on a stand, right of the piano.
  const lx = 1012, ly = 300;
  radialGlow(ctx, lx, ly, 252, "rgba(255,176,84,0.26)", "rgba(255,176,84,0)");
  // Light cone falling across the strings.
  poly(ctx, [[lx - 16, ly + 8], [lx + 22, ly + 26], [700, 470], [520, 330]], "rgba(255,190,100,0.07)");
  contactShadow(ctx, lx, 644, 74, 18, 0.5);
  line(ctx, lx, ly + 30, lx, 628, "#3a2c1c", 9);
  line(ctx, lx, 628, lx - 52, 650, "#3a2c1c", 7);
  line(ctx, lx, 628, lx + 52, 650, "#3a2c1c", 7);
  // Shade, bulb, and the hot core.
  poly(ctx, [[lx - 58, ly + 34], [lx + 58, ly + 34], [lx + 30, ly - 44], [lx - 30, ly - 44]], "#7a4a1e");
  poly(ctx, [[lx - 58, ly + 34], [lx, ly + 34], [lx, ly - 44], [lx - 30, ly - 44]], "#96602a");
  circle(ctx, lx, ly + 30, 21, "#ffe9b0");
  circle(ctx, lx, ly + 30, 11, "#fff8dc");
  const flicker = 0.9 + Math.sin(t * 11) * 0.04 + Math.sin(t * 23) * 0.03;
  radialGlow(ctx, lx, ly + 30, 120 * flicker, "rgba(255,214,130,0.5)", "rgba(255,214,130,0)");
}

function drawCurtainsAndRug(ctx) {
  // Plum curtains framing the window; a deep-red patterned rug under the piano.
  for (const cx of [66, 238]) {
    const drape = ctx.createLinearGradient(cx, 100, cx + 34, 100);
    drape.addColorStop(0, "#3a1430");
    drape.addColorStop(0.5, "#6e2448");
    drape.addColorStop(1, "#2a0e24");
    poly(ctx, [[cx, 96], [cx + 36, 110], [cx + 28, 452], [cx + 4, 466]], drape);
    for (let i = 0; i < 4; i++) line(ctx, cx + 7 + i * 8, 116, cx + 6 + i * 7, 452, "rgba(255,170,190,0.16)", 2.4);
  }
  const rug = ctx.createLinearGradient(300, 596, 980, 596);
  rug.addColorStop(0, "#5e1a2a");
  rug.addColorStop(0.5, "#7a2436");
  rug.addColorStop(1, "#4a1424");
  poly(ctx, [[330, 600], [960, 600], [1010, 640], [290, 640]], rug);
  ctx.save();
  ctx.strokeStyle = "rgba(232,194,106,0.5)";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(356, 608); ctx.lineTo(938, 608); ctx.lineTo(976, 634); ctx.lineTo(326, 634);
  ctx.closePath(); ctx.stroke();
  const rugHues = ["rgba(64,200,190,0.55)", "rgba(240,180,80,0.55)", "rgba(120,170,255,0.5)",
                   "rgba(255,140,170,0.5)", "rgba(140,230,150,0.5)"];
  for (let i = 0; i < 9; i++) {
    const dx = 420 + i * 58;
    poly(ctx, [[dx, 612], [dx + 15, 621], [dx, 630], [dx - 15, 621]], rugHues[i % 5]);
  }
  ctx.restore();
}

export function drawLampDust(ctx, t) {
  // Coloured dust motes drifting in the lamp cone — light made visible.
  const hues = ["#ffd873", "#8fe8d8", "#ffb0c8", "#a8c8ff", "#ffe9b0"];
  for (let i = 0; i < 42; i++) {
    const px = 560 + ((i * 97 + Math.sin(t * 0.7 + i) * 14) % 440);
    const py = 300 + ((i * 61) % 220) + Math.cos(t * 0.5 + i * 1.3) * 6;
    ctx.save();
    ctx.globalAlpha = 0.24 + (i % 5) * 0.09;
    circle(ctx, px, py, 1.6 + (i % 3), hues[i % 5]);
    ctx.restore();
  }
}
