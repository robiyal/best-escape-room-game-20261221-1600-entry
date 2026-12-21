// Nocturne for the Blind Piano Tuner — boot, input, and the render loop.
// The room is true 3D (WebGL, over the tuner's shoulder); a text overlay
// carries the poster title, lock plaque, inventory and the two brass
// plates. Mouse and keyboard both play: click the fork, dial wheels,
// drawer, strings and keypad keys; or F, S, M, arrows, digits, H, R.

import { createState, DAWN_MINUTES } from "./state.js";
import { Scene3D } from "./scene3d.js";
import { drawOverlay } from "./overlay.js";
import { grainAndVignette } from "./paint.js";
import { activateHotspot, hotspotAt, keypadKeyAt, pressKeypad, adjustTension, showHint } from "./puzzles.js";
import { applyShot, shotFromUrl } from "./shots.js";
import { ensureAudio } from "./audio.js";

const canvas = document.getElementById("game");
const hud = document.getElementById("hud").getContext("2d");
const status = document.getElementById("status");
const W = 1280, H = 720;
const scene = new Scene3D(canvas);

const shot = shotFromUrl();
let state = applyShot(createState(), shot);
state.startedAt = state.startedAt || performance.now();
state.lastActionAt = performance.now();
const frozenShot = Boolean(shot);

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
  const anchors = scene.render(state, t, shot, minutesLeft(now));
  drawOverlay(hud, state, anchors, minutesLeft(now), shot);
  if (!frozenShot) grainAndVignette(hud, W, H, 11);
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
