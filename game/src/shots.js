// Deterministic screenshot states: each frame is a different moment of
// the same room, reached by playing the chain, never composited.
// ?shot=cover | dial | tension | dawn

import { giveItem } from "./state.js";

export function applyShot(state, shot) {
  if (!shot) return state;
  state.startedAt = performance.now() - 1000;
  if (shot === "cover") {
    // Mid-chain poster: fork heard, score lit, safe open, string still red.
    state.forkHeard = true;
    state.scoreRead = true;
    state.metronomeSeen = true;
    state.dial = [4, 4, 0];
    state.safeOpen = true;
    state.stage = 2;
    state.pulse = 0.85;
    state.pulseNote = "A440";
    ["fork", "score", "brass key", "felt"].forEach((i) => giveItem(state, i));
    state.message = "A440 opened the safe. The red string is next.";
  } else if (shot === "dial") {
    state.forkHeard = true;
    state.scoreRead = true;
    state.dial = [4, 4, 0];
    state.stage = 1;
    state.pulse = 0.7;
    ["fork", "score"].forEach((i) => giveItem(state, i));
    state.message = "The fork sang 440; the dial answers.";
  } else if (shot === "tension") {
    state.forkHeard = true;
    state.scoreRead = true;
    state.dial = [4, 4, 0];
    state.safeOpen = true;
    state.drawerOpen = true;
    state.tension = 72;
    state.tuned = true;
    state.stage = 4;
    state.keypad = "88";
    state.pulse = 0.9;
    ["fork", "score", "brass key", "felt", "tuning hammer"].forEach((i) => giveItem(state, i));
    state.message = "72 — in tune. The keypad wakes: 88, then dawn.";
  } else if (shot === "dawn") {
    state.forkHeard = true;
    state.scoreRead = true;
    state.dial = [4, 4, 0];
    state.safeOpen = true;
    state.drawerOpen = true;
    state.tension = 72;
    state.tuned = true;
    state.keypad = "8806";
    state.doorOpen = true;
    state.stage = 5;
    state.ended = "out";
    state.pulse = 0.8;
    ["fork", "score", "brass key", "felt", "tuning hammer"].forEach((i) => giveItem(state, i));
    state.message = "Out before dawn.";
  }
  return state;
}

export function shotFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return params.get("shot") || "";
}
