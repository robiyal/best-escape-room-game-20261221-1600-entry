// The locks as physical things in the room: the dial safe, the tool drawer,
// the tension gauge, and the sealed shop door with its keypad, the eviction
// letter, and the clock running to dawn. No floating panels — diegetic UI.

import { poly, roundRect, line, circle, radialGlow, contactShadow, text, brailleDots } from "./paint.js";

export const SAFE = { x: 96, y: 470, w: 196, h: 168 };
export const DOOR = { x: 1086, y: 168, w: 158, h: 392 };
export const DRAWER = { x: 452, y: 580, w: 208, h: 48 };

export function drawDialSafe(ctx, state, t) {
  const { x, y, w, h } = SAFE;
  contactShadow(ctx, x + w / 2, y + h + 14, 118, 20, 0.55);
  const steel = ctx.createLinearGradient(x, y, x + w, y + h);
  steel.addColorStop(0, "#1e3a34");
  steel.addColorStop(0.6, "#12261f");
  steel.addColorStop(1, "#0a1712");
  roundRect(ctx, x, y, w, h, 14, steel);
  ctx.strokeStyle = "#c9a24d";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(x + 9, y + 9, w - 18, h - 18, 10);
  ctx.stroke();
  text(ctx, "LOCK 1 · SAFE", x + w / 2, y + 30, 17, "#e8c26a", "Georgia, serif", "center", "bold");
  if (state.safeOpen) {
    // Door swung open: gold light, the brass key and red felt inside.
    roundRect(ctx, x + 26, y + 48, w - 52, 84, 8, "#0a0d08");
    radialGlow(ctx, x + w / 2, y + 90, 86, "rgba(255,200,90,0.55)", "rgba(255,200,90,0)");
    drawBrassKey(ctx, x + 62, y + 96, 1.15);
    // A stack of spare felts: red, teal, cream.
    roundRect(ctx, x + 116, y + 96, 48, 12, 5, "#efe3c4");
    roundRect(ctx, x + 116, y + 84, 48, 12, 5, "#1e7a7d");
    roundRect(ctx, x + 116, y + 72, 48, 12, 5, "#c42e3a");
    text(ctx, "key + felt", x + w / 2, y + 148, 16, "#ffe9b0", "Georgia, serif", "center", "italic");
    poly(ctx, [[x + w - 14, y + 44], [x + w + 34, y + 62], [x + w + 34, y + 138], [x + w - 14, y + 140]], "#16302a");
  } else {
    // The dial frame: wheels glow, the fork's 440 still ringing.
    radialGlow(ctx, x + w / 2, y + 92, 96, "rgba(255,205,100,0.30)", "rgba(255,205,100,0)");
    // Three dial wheels, big enough to read at thumbnail size.
    state.dial.forEach((digit, i) => {
      const cx = x + 46 + i * 52, cy = y + 92;
      circle(ctx, cx, cy, 24, "#0c0f16");
      ctx.strokeStyle = "#c9a24d";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, 24, 0, Math.PI * 2);
      ctx.stroke();
      for (let k = 0; k < 10; k++) {
        const a = (k / 10) * Math.PI * 2;
        line(ctx, cx + Math.cos(a) * 19, cy + Math.sin(a) * 19, cx + Math.cos(a) * 23, cy + Math.sin(a) * 23, "#8a743f", 2);
      }
      text(ctx, String(digit), cx, cy + 1, 30, "#ffd873", "Georgia, serif", "center", "bold");
      poly(ctx, [[cx - 6, cy - 36], [cx + 6, cy - 36], [cx, cy - 27]], "#ffd873");
    });
    text(ctx, "click the wheels", x + w / 2, y + 148, 15, "#b9c4b2", "Georgia, serif", "center", "italic");
  }
  brailleDots(ctx, x + 18, y + h - 30, "#7fae9d");
}

export function drawBrassKey(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.5);
  ctx.scale(scale, scale);
  ctx.strokeStyle = "#f2c96b";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(-16, 0, 11, 0, Math.PI * 2);
  ctx.stroke();
  line(ctx, -5, 0, 30, 0, "#f2c96b", 6);
  line(ctx, 22, 0, 22, 11, "#f2c96b", 5);
  line(ctx, 30, 0, 30, 14, "#f2c96b", 5);
  ctx.restore();
}

export function drawToolDrawer(ctx, state) {
  const { x, y, w, h } = DRAWER;
  const front = ctx.createLinearGradient(x, y, x, y + h);
  front.addColorStop(0, "#3d2a3a");
  front.addColorStop(1, "#1c1224");
  roundRect(ctx, x, y, w, h, 8, front);
  ctx.strokeStyle = state.drawerOpen ? "#ffd873" : "#8a743f";
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.roundRect(x + 6, y + 6, w - 12, h - 12, 6);
  ctx.stroke();
  // The label lives ON the drawer front, where nothing can cover it.
  if (state.drawerOpen) {
    text(ctx, "LOCK 2 · hammer", x + 16, y + 17, 15.5, "#ffe9b0", "Georgia, serif", "left", "bold");
    // The tuning hammer rests inside, handle toward the viewer.
    line(ctx, x + 96, y + 38, x + 162, y + 24, "#a8763e", 9);
    roundRect(ctx, x + 158, y + 14, 34, 20, 5, "#d8d2c2");
  } else {
    text(ctx, "LOCK 2 · drawer", x + 16, y + h / 2, 15.5, "#f0dcb0", "Georgia, serif", "left", "bold");
    const kx = x + w - 34, ky = y + h / 2;
    circle(ctx, kx, ky, 11, "#0c0f16");
    ctx.strokeStyle = "#f2c96b";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(kx, ky, 11, 0, Math.PI * 2);
    ctx.stroke();
    circle(ctx, kx, ky - 2, 3.6, "#f2c96b");
    roundRect(ctx, kx - 2.4, ky, 4.8, 8, 2, "#f2c96b");
  }
}

export function drawTensionGauge(ctx, state, t) {
  // A brass gauge bolted to the piano cheek: the needle is the puzzle.
  const gx = 968, gy = 498, r = 52;
  contactShadow(ctx, gx, gy + r + 16, 70, 14, 0.4);
  if (state.tuned) radialGlow(ctx, gx, gy, 96, "rgba(90,220,140,0.30)", "rgba(90,220,140,0)");
  circle(ctx, gx, gy, r + 8, "#5a4020");
  circle(ctx, gx, gy, r, "#efe3c4");
  // Green zone at the metronome mark.
  ctx.save();
  ctx.strokeStyle = "#3f9e57";
  ctx.lineWidth = 11;
  ctx.beginPath();
  const a0 = Math.PI * 0.78 + (66 / 100) * Math.PI * 1.44;
  const a1 = Math.PI * 0.78 + (78 / 100) * Math.PI * 1.44;
  ctx.arc(gx, gy, r - 12, a0, a1);
  ctx.stroke();
  ctx.restore();
  for (let v = 0; v <= 100; v += 10) {
    const a = Math.PI * 0.78 + (v / 100) * Math.PI * 1.44;
    line(ctx, gx + Math.cos(a) * (r - 20), gy + Math.sin(a) * (r - 20),
         gx + Math.cos(a) * (r - 8), gy + Math.sin(a) * (r - 8), "#4a3a20", v % 50 ? 2 : 3.4);
  }
  const na = Math.PI * 0.78 + (state.tension / 100) * Math.PI * 1.44;
  const wobble = state.tuned ? 0 : Math.sin(t * 17) * 0.012;
  line(ctx, gx, gy, gx + Math.cos(na + wobble) * (r - 16), gy + Math.sin(na + wobble) * (r - 16),
       state.tuned ? "#2e7d46" : "#c22e22", 5);
  circle(ctx, gx, gy, 8, "#2c2012");
  text(ctx, "TENSION", gx, gy + 28, 11.5, "#4a3a20", "Georgia, serif", "center", "bold");
  text(ctx, state.tuned ? "72 ✓" : `${state.tension}→72`, gx, gy + 44, 16,
       state.tuned ? "#2e7d46" : "#c22e22", "Georgia, serif", "center", "bold");
}

export function drawSealedDoor(ctx, state, t, minutesLeft) {
  const { x, y, w, h } = DOOR;
  contactShadow(ctx, x + w / 2, y + h + 12, 96, 18, 0.55);
  if (state.doorOpen) {
    // Dawn pours in: the one bright rectangle in the room.
    const dawn = ctx.createLinearGradient(x, y, x, y + h);
    dawn.addColorStop(0, "#ffe3ae");
    dawn.addColorStop(0.6, "#ffb45e");
    dawn.addColorStop(1, "#e87a3a");
    roundRect(ctx, x, y, w, h, 8, dawn);
    circle(ctx, x + w / 2, y + 120, 40, "#fff3d0");
    poly(ctx, [[x, y + h], [x, y + h - 70], [x + 54, y + h - 104], [x + 104, y + h - 66], [x + w, y + h - 92], [x + w, y + h]], "#7a3a24");
    poly(ctx, [[x + w, y], [x + w + 26, y + 26], [x + w + 26, y + h - 10], [x + w, y + h]], "#241430");
    radialGlow(ctx, x + w / 2, y + 160, 240, "rgba(255,190,100,0.4)", "rgba(255,190,100,0)");
    roundRect(ctx, x + 14, y + h - 42, w - 28, 30, 8, "rgba(40,18,8,0.78)");
    text(ctx, "DAWN — OUT", x + w / 2, y + h - 27, 17, "#ffe9b0", "Georgia, serif", "center", "bold");
    return;
  }
  const door = ctx.createLinearGradient(x, y, x + w, y);
  door.addColorStop(0, "#2c1e3e");
  door.addColorStop(1, "#170f28");
  roundRect(ctx, x, y, w, h, 8, door);
  // Vertical planks in varied plum-browns, brass hinges on the left.
  const plankHues = ["rgba(122,74,52,0.35)", "rgba(74,44,96,0.35)", "rgba(150,90,50,0.28)",
                     "rgba(52,64,110,0.32)", "rgba(110,52,74,0.32)"];
  plankHues.forEach((hue, i) => {
    ctx.fillStyle = hue;
    ctx.fillRect(x + 8 + i * ((w - 16) / 5), y + 8, (w - 16) / 5 - 3, h - 16);
  });
  for (const hy of [y + 60, y + 210, y + 340]) {
    roundRect(ctx, x + 2, hy, 26, 14, 4, "#c9a24d");
    circle(ctx, x + 9, hy + 7, 3, "#6b4a1e");
    circle(ctx, x + 21, hy + 7, 3, "#6b4a1e");
  }
  ctx.strokeStyle = "#6b5636";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(x + 4, y + 4, w - 8, h - 8, 6);
  ctx.stroke();
  for (const py of [y + 26, y + 196]) {
    ctx.strokeStyle = "rgba(201,162,77,0.4)";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(x + 20, py, w - 40, 140, 6);
    ctx.stroke();
  }
  drawEvictionLetter(ctx, x + 30, y + 40);
  drawDoorClock(ctx, x + w / 2, y - 52, minutesLeft);
  drawKeypad(ctx, state, x + 34, y + 224);
  circle(ctx, x + 24, y + 196, 9, "#c9a24d");
  // Label on the door's bottom panel — never behind the caption ribbon.
  roundRect(ctx, x + 12, y + h - 40, w - 24, 28, 8, "rgba(10,8,24,0.72)");
  text(ctx, "LOCK 3 · shop door", x + w / 2, y + h - 26, 14.5, "#f0dcb0", "Georgia, serif", "center", "bold");
}

function drawEvictionLetter(ctx, x, y) {
  // The antagonist, pinned at eye height: sealed at dawn, red wax seal.
  ctx.save();
  ctx.translate(x + 49, y + 62);
  ctx.rotate(-0.035);
  roundRect(ctx, -49, -62, 98, 124, 4, "#f0e6cc");
  text(ctx, "NOTICE", 0, -42, 19, "#8a1f1f", "Georgia, serif", "center", "bold");
  for (let i = 0; i < 4; i++) roundRect(ctx, -36, -24 + i * 13, 72 - (i % 2) * 16, 5, 2, "#9a8a6a");
  text(ctx, "SEALED", 0, 38, 17, "#8a1f1f", "Georgia, serif", "center", "bold");
  text(ctx, "06:00", 0, 56, 19, "#8a1f1f", "Georgia, serif", "center", "bold");
  circle(ctx, 38, -54, 11, "#b0232e");
  circle(ctx, 38, -54, 7, "#8a1622");
  ctx.restore();
  circle(ctx, x + 49, y + 2, 5, "#c9a24d");
}

function drawDoorClock(ctx, cx, cy, minutesLeft) {
  circle(ctx, cx, cy, 40, "#efe3c4");
  ctx.strokeStyle = "#6b5636";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(cx, cy, 40, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    line(ctx, cx + Math.cos(a) * 31, cy + Math.sin(a) * 31, cx + Math.cos(a) * 36, cy + Math.sin(a) * 36, "#4a3a20", 2.4);
  }
  // Hands crawl from 05:50 toward the 06:00 seal.
  const frac = Math.max(0, Math.min(1, 1 - minutesLeft / 10));
  const minuteAngle = -Math.PI / 2 + (50 + frac * 10) / 60 * Math.PI * 2;
  const hourAngle = -Math.PI / 2 + (5 + (50 + frac * 10) / 60) / 12 * Math.PI * 2;
  line(ctx, cx, cy, cx + Math.cos(hourAngle) * 20, cy + Math.sin(hourAngle) * 20, "#2c2012", 5);
  line(ctx, cx, cy, cx + Math.cos(minuteAngle) * 30, cy + Math.sin(minuteAngle) * 30, "#c22e22", 3.6);
  circle(ctx, cx, cy, 4.5, "#2c2012");
}

function drawKeypad(ctx, state, x, y) {
  roundRect(ctx, x, y, 90, 128, 9, "#0d1220");
  ctx.strokeStyle = state.tuned ? "#ffd873" : "#4a5a7a";
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.roundRect(x, y, 90, 128, 9);
  ctx.stroke();
  roundRect(ctx, x + 10, y + 9, 70, 24, 4, state.tuned ? "#173a24" : "#101a2c");
  const shown = (state.keypad + "····").slice(0, 4);
  text(ctx, shown, x + 45, y + 22, 19, state.tuned ? "#8fe8a8" : "#5a7a9e", "monospace", "center", "bold");
  const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "*", "0", "#"];
  keys.forEach((k, i) => {
    const kx = x + 12 + (i % 3) * 26, ky = y + 44 + Math.floor(i / 3) * 21;
    roundRect(ctx, kx, ky, 20, 16, 4, "#1c2740");
    text(ctx, k, kx + 10, ky + 9, 12, "#cfe0f4", "monospace", "center", "bold");
  });
}

export function drawTuningForkTable(ctx, state, t) {
  // Side table by the window: the fork, stamped A440, clue in plain sight.
  const x = 128, y = 470;
  
  roundRect(ctx, x - 12, y - 6, 104, 10, 5, "#4a3220");
  
  if (!state.forkHeard || state.pulse > 0) {
    ctx.save();
    ctx.translate(x + 40, y - 8);
    ctx.rotate(0.5);
    const ring = state.pulse > 0 ? Math.sin(t * 40) * 1.6 : 0;
    line(ctx, -9 + ring, -58, -9, -12, "#d8dce8", 6);
    line(ctx, 9 - ring, -58, 9, -12, "#d8dce8", 6);
    line(ctx, -9, -12, 9, -12, "#b9c0d4", 6);
    line(ctx, 0, -12, 0, 16, "#d8dce8", 6);
    ctx.restore();
  }
  roundRect(ctx, x + 34, y - 30, 62, 24, 5, "#efe3c4");
  text(ctx, "A440", x + 65, y - 17, 18, "#8a1f1f", "Georgia, serif", "center", "bold");
  roundRect(ctx, x - 8, y - 94, 96, 24, 8, "rgba(10,8,24,0.72)");
  text(ctx, "tuning fork", x + 40, y - 81, 14, "#f0dcb0", "Georgia, serif", "center", "italic");
}
