// Nocturne for the Blind Piano Tuner — boot, input, and the render loop.
// One room, three locks, sound you can see. Mouse and keyboard both play:
// click the fork, dial, drawer, strings and keypad; or use F, S, M,
// arrow keys for tension, digits for the keypad, H for a hint, R to restart.

import { createState, DAWN_MINUTES } from "./state.js";
import { drawRoomShell, drawGrandPiano, drawBlindTuner, drawWorkLamp, drawLampDust } from "./room.js";
import { drawDialSafe, drawToolDrawer, drawTensionGauge, drawSealedDoor, drawTuningForkTable } from "./props.js";
import { drawLockPlaque, drawCaptionRibbon, drawInventoryTray, drawEndingVeil } from "./hud.js";
import { grainAndVignette } from "./paint.js";
import { activateHotspot, hotspotAt, keypadKeyAt, pressKeypad, adjustTension, showHint } from "./puzzles.js";
import { applyShot, shotFromUrl } from "./shots.js";
import { ensureAudio } from "./audio.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const status = document.getElementById("status");
const W = 1280, H = 720;

let state = applyShot(createState(), shotFromUrl());
state.startedAt = state.startedAt || performance.now();
state.lastActionAt = performance.now();
const frozenShot = Boolean(shotFromUrl());

function minutesLeft(now) {
  if (frozenShot) return state.doorOpen ? 0.4 : 6.5;
  const elapsed = (now - state.startedAt) / 60000;
  return Math.max(0, DAWN_MINUTES - elapsed);
}

function render(now) {
  const t = frozenShot ? 2.35 : now / 1000;
  if (!frozenShot) {
    if (state.pulse > 0) state.pulse = Math.max(0, state.pulse - 0.012);
    if (!state.ended && minutesLeft(now) <= 0) {
      state.ended = "dawn";
      state.message = "Dawn. The seal falls on the shop.";
    }
    if (!state.ended && !state.hint && now - state.lastActionAt > 45000) showHint(state);
  }
  drawRoomShell(ctx, state, t);
  drawDialSafe(ctx, state, t);
  drawTuningForkTable(ctx, state, t);
  drawGrandPiano(ctx, state, t);
  drawBlindTuner(ctx, state, t);
  drawToolDrawer(ctx, state);
  drawTensionGauge(ctx, state, t);
  drawWorkLamp(ctx, state, t);
  drawLampDust(ctx, t);
  drawSealedDoor(ctx, state, t, minutesLeft(now));
  drawLockPlaque(ctx, state);
  drawCaptionRibbon(ctx, state);
  drawInventoryTray(ctx, state);
  drawEndingVeil(ctx, state);
  grainAndVignette(ctx, W, H, 11);
  status.textContent = state.message;
  requestAnimationFrame(render);
}

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (W / rect.width),
    y: (event.clientY - rect.top) * (H / rect.height),
  };
}

canvas.addEventListener("pointerdown", (event) => {
  ensureAudio();
  const { x, y } = canvasPoint(event);
  const key = keypadKeyAt(x, y);
  if (key) {
    state.lastActionAt = performance.now();
    pressKeypad(state, key);
    return;
  }
  const spot = hotspotAt(x, y);
  if (spot) activateHotspot(state, spot.id);
});

window.addEventListener("keydown", (event) => {
  ensureAudio();
  const k = event.key.toLowerCase();
  if (k === "r") {
    state = createState();
    state.startedAt = performance.now();
    state.lastActionAt = performance.now();
    return;
  }
  if (state.ended) return;
  state.lastActionAt = performance.now();
  if (k === "h") showHint(state);
  else if (k === "f") activateHotspot(state, "fork");
  else if (k === "s") activateHotspot(state, "score");
  else if (k === "m") activateHotspot(state, "metronome");
  else if (k === "arrowright" || k === "arrowup") adjustTension(state, 2);
  else if (k === "arrowleft" || k === "arrowdown") adjustTension(state, -2);
  else if (/^[0-9*#]$/.test(k)) pressKeypad(state, k);
});

requestAnimationFrame(render);
