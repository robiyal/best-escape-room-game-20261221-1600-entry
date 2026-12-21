// Diegetic HUD: a chalk lock-plaque, a caption ribbon that makes sound
// visible, and the tuner's wooden inventory tray along the bottom.

import { roundRect, line, circle, text, woodGrain } from "./paint.js";
import { drawBrassKey } from "./props.js";
import { locksSolved, objectiveLine } from "./state.js";

const ITEM_LABELS = [
  ["fork", "tuning fork"],
  ["score", "Nocturne score"],
  ["brass key", "brass key"],
  ["felt", "red felt"],
  ["tuning hammer", "tuning hammer"],
];

export function drawLockPlaque(ctx, state) {
  // Chalkboard at top left: the chain of three locks, always legible.
  roundRect(ctx, 28, 26, 318, 84, 10, "#12241e");
  ctx.strokeStyle = "#6b5636";
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.roundRect(28, 26, 318, 84, 10);
  ctx.stroke();
  text(ctx, `THREE LOCKS · ${locksSolved(state)}/3 OPEN`, 48, 52, 19, "#f2ead2", "Georgia, serif", "left", "bold");
  const names = ["1 safe", "2 drawer", "3 keypad"];
  const done = [state.safeOpen, state.drawerOpen, state.doorOpen];
  names.forEach((name, i) => {
    const x = 48 + i * 104;
    drawPadlock(ctx, x + 8, 84, done[i]);
    text(ctx, name, x + 22, 86, 13.5, done[i] ? "#8fe8a8" : "#cfe0d4", "Georgia, serif", "left", done[i] ? "bold" : "");
  });
}

function drawPadlock(ctx, x, y, open) {
  ctx.strokeStyle = open ? "#8fe8a8" : "#e8c26a";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x, y - 6, 7, Math.PI, open ? Math.PI * 1.55 : Math.PI * 2);
  ctx.stroke();
  roundRect(ctx, x - 9, y - 6, 18, 15, 3, open ? "#2e7d46" : "#8a6a2e");
  circle(ctx, x, y + 1, 2.8, "#0c0f16");
}

export function drawCaptionRibbon(ctx, state) {
  // What he hears, written where the judge can read it.
  roundRect(ctx, 724, 596, 516, 38, 19, "rgba(8,10,24,0.82)");
  ctx.strokeStyle = "rgba(201,162,77,0.65)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(724, 596, 516, 38, 19);
  ctx.stroke();
  // Little waveform: sound made visible.
  for (let i = 0; i < 9; i++) {
    const hgt = 6 + Math.abs(Math.sin(i * 1.7 + state.pulse * 6)) * (state.pulse > 0 ? 15 : 6);
    roundRect(ctx, 742 + i * 9, 615 - hgt / 2, 4.5, hgt, 2, "#ffd873");
  }
  const line1 = state.hint || objectiveLine(state);
  text(ctx, line1, 1006, 616, 16.5, "#f6ecd2", "Georgia, serif", "center", "italic");
}

export function drawInventoryTray(ctx, state) {
  woodGrain(ctx, 28, 640, 1224, 66, "#3a2614", "#241407", "#5a4020", 4);
  ctx.strokeStyle = "#c9a24d";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(28, 640, 1224, 66, 8);
  ctx.stroke();
  text(ctx, "INVENTORY", 52, 673, 16, "#e8c26a", "Georgia, serif", "left", "bold");
  const slotTints = ["rgba(140,180,255,0.20)", "rgba(255,205,110,0.20)", "rgba(255,170,70,0.22)",
                     "rgba(220,70,85,0.22)", "rgba(120,225,190,0.20)"];
  ITEM_LABELS.forEach(([item, label], i) => {
    const x = 176 + i * 208, y = 650;
    const held = state.inventory.includes(item);
    roundRect(ctx, x, y, 192, 46, 8, held ? slotTints[i] : "rgba(0,0,0,0.34)");
    ctx.strokeStyle = held ? "#ffd873" : "rgba(201,162,77,0.4)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x, y, 192, 46, 8);
    ctx.stroke();
    drawItemIcon(ctx, item, x + 30, y + 23, held);
    text(ctx, held ? label : "· · ·", x + 58, y + 24, 16.5, held ? "#fff3d0" : "#7a6a4e", "Georgia, serif", "left", held ? "bold" : "");
  });
}

function drawItemIcon(ctx, item, x, y, held) {
  ctx.save();
  ctx.globalAlpha = held ? 1 : 0.28;
  if (item === "fork") {
    line(ctx, x - 7, y - 16, x - 7, y + 2, "#d8dce8", 4.6);
    line(ctx, x + 7, y - 16, x + 7, y + 2, "#d8dce8", 4.6);
    line(ctx, x - 7, y + 2, x + 7, y + 2, "#b9c0d4", 4.6);
    line(ctx, x, y + 2, x, y + 16, "#d8dce8", 4.6);
  } else if (item === "score") {
    roundRect(ctx, x - 13, y - 16, 26, 32, 3, "#f0e4c4");
    for (let i = 0; i < 4; i++) line(ctx, x - 9, y - 8 + i * 7, x + 9, y - 8 + i * 7, "#6a5636", 1.6);
    circle(ctx, x - 3, y + 4, 3.6, "#e8861a");
    circle(ctx, x + 5, y - 2, 3.6, "#e8861a");
  } else if (item === "brass key") {
    drawBrassKey(ctx, x, y, 0.85);
  } else if (item === "felt") {
    roundRect(ctx, x - 16, y - 10, 32, 20, 6, "#a8232e");
    roundRect(ctx, x - 16, y - 10, 32, 7, 4, "#c93a46");
  } else if (item === "tuning hammer") {
    line(ctx, x - 14, y + 14, x + 8, y - 8, "#a8763e", 6);
    roundRect(ctx, x + 4, y - 17, 17, 12, 4, "#d8d2c2");
  }
  ctx.restore();
}

export function drawEndingVeil(ctx, state) {
  if (!state.ended) return;
  ctx.fillStyle = state.ended === "out" ? "rgba(60,30,8,0.34)" : "rgba(4,6,18,0.62)";
  ctx.fillRect(0, 0, 1280, 720);
  const title = state.ended === "out" ? "OUT BEFORE DAWN" : "SEALED AT DAWN";
  ctx.save();
  ctx.shadowColor = "rgba(255,190,80,0.6)";
  ctx.shadowBlur = 22;
  text(ctx, title, 640, 252, 62, "#f2c96b", "Georgia, serif", "center", "bold");
  ctx.restore();
  roundRect(ctx, 290, 278, 700, 76, 14, "rgba(10,8,24,0.66)");
  const sub = state.ended === "out"
    ? "Three locks, one room, a Nocturne left ringing in 88 strings."
    : "The red string, the dial, the door — the room keeps its secret. Press R.";
  text(ctx, sub, 640, 302, 21, "#f6ecd2", "Georgia, serif", "center", "italic");
  text(ctx, `mistakes ${state.mistakes} · locks ${locksSolved(state)}/3 · press R to play again`,
       640, 336, 17, "#d8c9a3", "Georgia, serif", "center");
}
