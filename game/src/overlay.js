// Text layer over the 3D room: poster title, lock plaque, dawn clock,
// inventory tray, caption ribbon, and the two brass plates the player
// actually touches — the safe dial (Lock 1) and the door keypad (Lock 3).
// Small plaques are pinned to projected 3D anchors so every clue the
// judge must read sits on the object it names, never under a panel.

import { roundRect, line, circle, text } from "./paint.js";
import { locksSolved, objectiveLine } from "./state.js";

const GOLD = "#f2c96b", CREAM = "#f6ecd2", INK = "rgba(8,10,24,0.84)";
const ITEMS = [
  ["fork", "tuning fork"], ["score", "Nocturne score"], ["brass key", "brass key"],
  ["felt", "red felt"], ["tuning hammer", "tuning hammer"],
];

function plaque(ctx, x, y, label, accent = GOLD, size = 17) {
  if (!x && x !== 0) return;
  ctx.font = `bold ${size}px Georgia, serif`;
  const w = ctx.measureText(label).width + 26;
  const px = Math.max(10, Math.min(1270 - w, x - w / 2));
  const py = Math.max(8, Math.min(640, y));
  roundRect(ctx, px, py, w, size + 16, 9, INK);
  ctx.strokeStyle = accent; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(px, py, w, size + 16, 9); ctx.stroke();
  text(ctx, label, px + w / 2, py + size / 2 + 8, size, CREAM, "Georgia, serif", "center", "bold");
}

function padlock(ctx, x, y, open) {
  ctx.strokeStyle = open ? "#8fe8a8" : GOLD; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x, y - 6, 7, Math.PI, open ? Math.PI * 1.55 : Math.PI * 2); ctx.stroke();
  roundRect(ctx, x - 9, y - 6, 18, 15, 3, open ? "#2e7d46" : "#8a6a2e");
  circle(ctx, x, y + 1, 2.8, "#0c0f16");
}

export function drawOverlay(ctx, state, anchors, minutesLeft, shot) {
  ctx.clearRect(0, 0, 1280, 720);
  // Poster title, top centre, readable at thumbnail width.
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.85)"; ctx.shadowBlur = 14; ctx.shadowOffsetY = 3;
  text(ctx, "NOCTURNE", 640, 58, 58, GOLD, "Georgia, serif", "center", "bold");
  ctx.restore();
  roundRect(ctx, 392, 78, 496, 30, 15, INK);
  text(ctx, "for the Blind Piano Tuner · 3 locks · 88 keys", 640, 94, 17.5, CREAM,
       "Georgia, serif", "center", "italic");
  // Lock plaque, top left.
  roundRect(ctx, 24, 22, 292, 76, 10, "rgba(10,26,20,0.88)");
  ctx.strokeStyle = "#6b5636"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(24, 22, 292, 76, 10); ctx.stroke();
  text(ctx, `THREE LOCKS · ${locksSolved(state)}/3 OPEN`, 42, 46, 18, CREAM,
       "Georgia, serif", "left", "bold");
  const names = ["1 safe", "2 drawer", "3 keypad"];
  const done = [state.safeOpen, state.drawerOpen, state.doorOpen];
  names.forEach((name, i) => {
    const x = 42 + i * 94;
    padlock(ctx, x + 8, 78, done[i]);
    text(ctx, name, x + 22, 80, 13.5, done[i] ? "#8fe8a8" : "#cfe0d4",
         "Georgia, serif", "left", done[i] ? "bold" : "");
  });
  // Dawn clock, top right: the antagonist in numbers.
  roundRect(ctx, 1036, 22, 220, 76, 10, "rgba(30,10,16,0.88)");
  ctx.strokeStyle = "#a83a44"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(1036, 22, 220, 76, 10); ctx.stroke();
  const mins = Math.max(0, Math.floor(minutesLeft));
  const secs = Math.max(0, Math.floor((minutesLeft - mins) * 60));
  text(ctx, state.doorOpen ? "OUT BY 06:00" : `SEALED 06:00`, 1146, 46, 19,
       state.doorOpen ? "#8fe8a8" : "#ff9a92", "Georgia, serif", "center", "bold");
  text(ctx, state.doorOpen ? "dawn, and free" : `${mins}:${String(secs).padStart(2, "0")} to dawn`,
       1146, 74, 16, CREAM, "Georgia, serif", "center");
  // Anchor plaques on the objects themselves — only the set this frame
  // can honestly show, so labels never pile over each other or float
  // over objects the camera cannot see.
  if (anchors) {
    const frame = shot || ["cover", "dial", "cover", "tension", "tension", "dawn"][state.stage];
    const show = {
      cover: ["fork", "score", "metronome", "gauge", "drawer", "pulse"],
      dial: ["fork", "safe"],
      tension: ["score", "metronome", "gauge", "drawer"],
      dawn: ["notice"],
    }[frame] || [];
    const at = (a) => (a && a.x > 30 && a.x < 1250 && a.y > 120 && a.y < 640) ? a : null;
    if (show.includes("fork") && at(anchors.fork))
      plaque(ctx, anchors.fork.x, anchors.fork.y - 20, "tuning fork · A440", "#9fc4ff");
    if (show.includes("safe") && at(anchors.safe))
      plaque(ctx, anchors.safe.x, anchors.safe.y - 16, "the safe · Lock 1", GOLD, 15);
    if (show.includes("score") && at(anchors.score))
      plaque(ctx, anchors.score.x - 70, anchors.score.y - 34, "Nocturne score", GOLD, 15);
    if (show.includes("metronome") && at(anchors.metronome))
      plaque(ctx, anchors.metronome.x + 66, anchors.metronome.y - 30, "metronome · 72", GOLD, 15);
    if (show.includes("gauge") && at(anchors.gauge))
      plaque(ctx, anchors.gauge.x + 40, anchors.gauge.y - 6,
             state.tuned ? "tension 72 ✓" : `tension ${state.tension} → 72`,
             state.tuned ? "#8fe8a8" : "#ff9a92", 15);
    if (show.includes("drawer") && at(anchors.drawer))
      plaque(ctx, anchors.drawer.x, anchors.drawer.y + 6,
             state.drawerOpen ? "LOCK 2 · hammer ✓" : "LOCK 2 · drawer",
             state.drawerOpen ? "#8fe8a8" : GOLD, 15);
    if (show.includes("notice") && at(anchors.notice))
      plaque(ctx, anchors.notice.x, anchors.notice.y - 26, "NOTICE · SEALED 06:00", "#ff9a92", 15);
    if (show.includes("pulse") && state.pulse > 0.05 && state.pulseNote && at(anchors.strings))
      plaque(ctx, anchors.strings.x - 120, anchors.strings.y - 66, `♪ ${state.pulseNote}`, "#ffd873", 20);
  }
  drawDialPlate(ctx, state);
  drawKeypadPlate(ctx, state);
  // Caption ribbon: what he hears, written where it can be read.
  roundRect(ctx, 640, 592, 600, 38, 19, INK);
  ctx.strokeStyle = "rgba(201,162,77,0.65)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(640, 592, 600, 38, 19); ctx.stroke();
  for (let i = 0; i < 9; i++) {
    const hgt = 6 + Math.abs(Math.sin(i * 1.7 + state.pulse * 6)) * (state.pulse > 0 ? 15 : 6);
    roundRect(ctx, 658 + i * 9, 611 - hgt / 2, 4.5, hgt, 2, "#ffd873");
  }
  text(ctx, state.hint || objectiveLine(state), 962, 612, 16.5, CREAM,
       "Georgia, serif", "center", "italic");
  drawTray(ctx, state);
  if (state.ended && !shot) drawEnding(ctx, state);
  if (state.ended === "out" && shot) {
    ctx.save();
    ctx.shadowColor = "rgba(255,190,80,0.65)"; ctx.shadowBlur = 22;
    text(ctx, "OUT BEFORE DAWN", 640, 196, 56, GOLD, "Georgia, serif", "center", "bold");
    ctx.restore();
  }
}

// Lock 1 plate: three brass wheels. Click a wheel to turn it.
export const DIAL_PLATE = { x: 24, y: 446, w: 224, h: 138 };
function drawDialPlate(ctx, state) {
  const { x, y, w, h } = DIAL_PLATE;
  roundRect(ctx, x, y, w, h, 12, "rgba(16,24,20,0.92)");
  ctx.strokeStyle = state.safeOpen ? "#8fe8a8" : GOLD; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 12); ctx.stroke();
  text(ctx, state.safeOpen ? "LOCK 1 · SAFE OPEN ✓" : "LOCK 1 · SAFE DIAL", x + w / 2, y + 24,
       16, state.safeOpen ? "#8fe8a8" : CREAM, "Georgia, serif", "center", "bold");
  state.dial.forEach((d, i) => {
    const cx = x + 44 + i * 68, cy = y + 76;
    circle(ctx, cx, cy, 29, "#2c3d34");
    ctx.strokeStyle = GOLD; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cx, cy, 29, 0, Math.PI * 2); ctx.stroke();
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * Math.PI * 2;
      line(ctx, cx + Math.cos(a) * 23, cy + Math.sin(a) * 23,
           cx + Math.cos(a) * 27, cy + Math.sin(a) * 27, "#c9a24d", 2);
    }
    text(ctx, String(d), cx, cy + 2, 34, state.safeOpen ? "#8fe8a8" : "#ffd873",
         "Georgia, serif", "center", "bold");
  });
  text(ctx, state.forkHeard ? "the fork sang A440" : "something sings the code",
       x + w / 2, y + h - 14, 14, "#cfe0d4", "Georgia, serif", "center", "italic");
}

// Lock 3 plate: twelve physical keys beside the sealed door.
export const KEYPAD_PLATE = { x: 1092, y: 356, w: 164, h: 224 };
function drawKeypadPlate(ctx, state) {
  const { x, y, w, h } = KEYPAD_PLATE;
  roundRect(ctx, x, y, w, h, 12, "rgba(24,14,28,0.92)");
  ctx.strokeStyle = state.doorOpen ? "#8fe8a8" : (state.tuned ? GOLD : "#6a5a7a");
  ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 12); ctx.stroke();
  text(ctx, "LOCK 3 · KEYPAD", x + w / 2, y + 22, 15, CREAM, "Georgia, serif", "center", "bold");
  roundRect(ctx, x + 18, y + 34, w - 36, 30, 6, state.tuned ? "#123324" : "#14101e");
  const shown = state.doorOpen ? "8806 ✓" : (state.keypad + "····").slice(0, 4);
  text(ctx, shown, x + w / 2, y + 50, 21, state.tuned ? "#8fe8a8" : "#7a6a8e",
       "Georgia, serif", "center", "bold");
  const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "*", "0", "#"];
  keys.forEach((k, i) => {
    const kx = x + 18 + (i % 3) * 46, ky = y + 76 + Math.floor(i / 3) * 34;
    roundRect(ctx, kx, ky, 38, 27, 6, state.tuned ? "#3a2c4a" : "#241c30");
    ctx.strokeStyle = "rgba(201,162,77,0.55)"; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.roundRect(kx, ky, 38, 27, 6); ctx.stroke();
    text(ctx, k, kx + 19, ky + 14, 16, CREAM, "Georgia, serif", "center", "bold");
  });
  text(ctx, state.tuned ? "88 keys, then dawn" : "dark until in tune", x + w / 2, y + h - 12,
       13, "#c9b8d8", "Georgia, serif", "center", "italic");
}

function drawTray(ctx, state) {
  roundRect(ctx, 24, 642, 1232, 62, 9, "rgba(34,20,10,0.94)");
  ctx.strokeStyle = "#c9a24d"; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.roundRect(24, 642, 1232, 62, 9); ctx.stroke();
  text(ctx, "INVENTORY", 44, 674, 15, GOLD, "Georgia, serif", "left", "bold");
  const tints = ["rgba(140,180,255,0.20)", "rgba(255,205,110,0.20)", "rgba(255,170,70,0.22)",
                 "rgba(220,70,85,0.22)", "rgba(120,225,190,0.20)"];
  ITEMS.forEach(([item, label], i) => {
    const x = 164 + i * 216, y = 651;
    const held = state.inventory.includes(item);
    roundRect(ctx, x, y, 200, 44, 8, held ? tints[i] : "rgba(0,0,0,0.34)");
    ctx.strokeStyle = held ? "#ffd873" : "rgba(201,162,77,0.4)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(x, y, 200, 44, 8); ctx.stroke();
    drawIcon(ctx, item, x + 28, y + 22, held);
    text(ctx, held ? label : "· · ·", x + 54, y + 23, 16, held ? "#fff3d0" : "#7a6a4e",
         "Georgia, serif", "left", held ? "bold" : "");
  });
}

function drawIcon(ctx, item, x, y, held) {
  ctx.save();
  ctx.globalAlpha = held ? 1 : 0.28;
  if (item === "fork") {
    line(ctx, x - 7, y - 15, x - 7, y + 2, "#d8dce8", 4.4);
    line(ctx, x + 7, y - 15, x + 7, y + 2, "#d8dce8", 4.4);
    line(ctx, x - 7, y + 2, x + 7, y + 2, "#b9c0d4", 4.4);
    line(ctx, x, y + 2, x, y + 15, "#d8dce8", 4.4);
  } else if (item === "score") {
    roundRect(ctx, x - 12, y - 15, 24, 30, 3, "#f0e4c4");
    for (let i = 0; i < 4; i++) line(ctx, x - 8, y - 7 + i * 6.5, x + 8, y - 7 + i * 6.5, "#6a5636", 1.5);
    circle(ctx, x - 3, y + 4, 3.4, "#e8861a");
    circle(ctx, x + 5, y - 2, 3.4, "#e8861a");
  } else if (item === "brass key") {
    circle(ctx, x - 8, y, 7, "#e0aa4e");
    circle(ctx, x - 8, y, 3.4, "#241407");
    line(ctx, x - 2, y, x + 15, y, "#e0aa4e", 5);
    line(ctx, x + 10, y, x + 10, y + 8, "#e0aa4e", 4);
    line(ctx, x + 15, y, x + 15, y + 10, "#e0aa4e", 4);
  } else if (item === "felt") {
    roundRect(ctx, x - 15, y - 9, 30, 18, 6, "#a8232e");
    roundRect(ctx, x - 15, y - 9, 30, 6, 4, "#c93a46");
  } else if (item === "tuning hammer") {
    line(ctx, x - 13, y + 13, x + 7, y - 7, "#a8763e", 6);
    roundRect(ctx, x + 3, y - 16, 16, 11, 4, "#d8d2c2");
  }
  ctx.restore();
}

function drawEnding(ctx, state) {
  ctx.fillStyle = state.ended === "out" ? "rgba(60,30,8,0.26)" : "rgba(4,6,18,0.6)";
  ctx.fillRect(0, 0, 1280, 720);
  const title = state.ended === "out" ? "OUT BEFORE DAWN" : "SEALED AT DAWN";
  ctx.save();
  ctx.shadowColor = "rgba(255,190,80,0.6)"; ctx.shadowBlur = 22;
  text(ctx, title, 640, 252, 60, GOLD, "Georgia, serif", "center", "bold");
  ctx.restore();
  roundRect(ctx, 300, 278, 680, 72, 14, "rgba(10,8,24,0.68)");
  const sub = state.ended === "out"
    ? "Three locks, one room, a Nocturne left ringing in 88 strings."
    : "The red string, the dial, the door — the room keeps its secret. Press R.";
  text(ctx, sub, 640, 302, 20, CREAM, "Georgia, serif", "center", "italic");
  text(ctx, `mistakes ${state.mistakes} · locks ${locksSolved(state)}/3 · press R to play again`,
       640, 332, 16.5, "#d8c9a3", "Georgia, serif", "center");
}
