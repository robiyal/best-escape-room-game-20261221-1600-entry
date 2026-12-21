// The chain logic: every clue is physical, every answer is earned in order.
// Fork (A440) -> safe dial 440 -> brass key + felt -> tool drawer ->
// tuning hammer -> bass string to 72 -> keypad 8806 -> dawn door.

import { SAFE_CODE, TENSION_TARGET, KEYPAD_CODE, giveItem, hasItem, hintLine } from "./state.js";
import * as sfx from "./audio.js";

// Screen-space hotspots for the 3D chase view: the brass dial and keypad
// plates are fixed, the room objects use generous boxes around where the
// cover camera puts them. Keyboard play never depends on these.
export const HOTSPOTS = [
  { id: "dial0", x: 36, y: 492, w: 64, h: 64, label: "dial wheel 1" },
  { id: "dial1", x: 104, y: 492, w: 64, h: 64, label: "dial wheel 2" },
  { id: "dial2", x: 172, y: 492, w: 64, h: 64, label: "dial wheel 3" },
  { id: "fork", x: 96, y: 372, w: 170, h: 110, label: "tuning fork" },
  { id: "score", x: 520, y: 230, w: 210, h: 150, label: "Nocturne score" },
  { id: "metronome", x: 820, y: 280, w: 130, h: 150, label: "metronome" },
  { id: "gauge", x: 880, y: 420, w: 130, h: 120, label: "tension gauge" },
  { id: "drawer", x: 430, y: 520, w: 240, h: 80, label: "tool drawer" },
  { id: "strings", x: 480, y: 380, w: 380, h: 130, label: "bass string" },
  { id: "safe", x: 24, y: 446, w: 224, h: 44, label: "safe" },
  { id: "letter", x: 990, y: 170, w: 150, h: 170, label: "eviction letter" },
  { id: "keypad", x: 1092, y: 356, w: 164, h: 224, label: "door keypad" },
  { id: "door", x: 960, y: 150, w: 180, h: 400, label: "shop door" },
];

export function hotspotAt(px, py) {
  return HOTSPOTS.find((h) => px >= h.x && px <= h.x + h.w && py >= h.y && py <= h.y + h.h) || null;
}

function say(state, message) {
  state.message = message;
  state.hint = "";
}

function ring(state, note) {
  state.pulse = 1;
  state.pulseNote = note;
}

export function touchFork(state) {
  sfx.playTuningFork();
  ring(state, "A440");
  if (!state.forkHeard) {
    state.forkHeard = true;
    giveItem(state, "fork");
    if (state.stage === 0) state.stage = 1;
    say(state, "A440. The fork sings its number — the safe dial is listening.");
  } else {
    say(state, "A440 again, steady as a held breath.");
  }
}

export function readScore(state) {
  sfx.playNocturnePhrase();
  ring(state, "E G B E");
  if (!state.scoreRead) {
    state.scoreRead = true;
    giveItem(state, "score");
    say(state, "E — G — B — E. Four notes lit on the page; he plays by touch.");
  } else {
    say(state, "The Nocturne, note by glowing note.");
  }
}

export function touchMetronome(state) {
  sfx.playMetronomeTick();
  state.metronomeSeen = true;
  say(state, "The metronome holds 72. A string tuned true should hold it too.");
}

export function turnDial(state, wheel) {
  if (state.safeOpen) { say(state, "The safe stands open. Lock 1 is done."); return; }
  state.dial[wheel] = (state.dial[wheel] + 1) % 10;
  sfx.playDialClick();
  if (state.dial.every((d, i) => d === SAFE_CODE[i])) {
    if (!state.forkHeard) {
      state.mistakes++;
      say(state, "It clicks — but guessing is not tuning. Hear the fork first.");
      state.dial = [0, 0, 0];
      return;
    }
    state.safeOpen = true;
    state.stage = Math.max(state.stage, 2);
    giveItem(state, "brass key");
    giveItem(state, "felt");
    sfx.playSafeClunk();
    ring(state, "440");
    say(state, "440. The safe exhales: a brass key and a strip of red felt.");
  } else {
    say(state, `Dial reads ${state.dial.join(" — ")}. The fork named three digits.`);
  }
}

export function openDrawer(state) {
  if (state.drawerOpen) { say(state, "The drawer is open; the hammer is yours."); return; }
  if (!hasItem(state, "brass key")) {
    state.mistakes++;
    sfx.playKeypadBeep(false);
    say(state, "Locked. A brass keyhole, waiting for a brass key.");
    return;
  }
  state.drawerOpen = true;
  state.stage = Math.max(state.stage, 3);
  giveItem(state, "tuning hammer");
  sfx.playSafeClunk();
  say(state, "The brass key turns. Inside: the tuning hammer. Lock 2 done.");
}

export function adjustTension(state, delta) {
  if (state.tuned) { say(state, "The bass string holds 72 and glows gold."); return; }
  if (!hasItem(state, "tuning hammer")) {
    state.mistakes++;
    sfx.playStringSnapWarning();
    say(state, "Bare fingers on a snapping string? Find the tuning hammer.");
    return;
  }
  state.tension = Math.max(0, Math.min(100, state.tension + delta));
  sfx.playPianoNote(55 + state.tension * 0.9);
  ring(state, String(state.tension));
  if (Math.abs(state.tension - TENSION_TARGET) <= 2) {
    state.tension = TENSION_TARGET;
    state.tuned = true;
    state.stage = Math.max(state.stage, 4);
    sfx.playNocturnePhrase();
    say(state, "72. The red string turns gold and the keypad wakes.");
  } else if (state.tension > 92) {
    state.mistakes++;
    sfx.playStringSnapWarning();
    say(state, "Too tight — the string screams red. Ease it back toward 72.");
  } else {
    say(state, `Tension ${state.tension}. The metronome's mark is 72.`);
  }
}

export function pressKeypad(state, key) {
  if (state.doorOpen) return;
  if (!state.tuned) {
    state.mistakes++;
    sfx.playKeypadBeep(false);
    say(state, "The keypad is dark. It wakes when the string is in tune.");
    return;
  }
  if (key === "*" || key === "#") { state.keypad = ""; say(state, "Keypad cleared."); return; }
  state.keypad = (state.keypad + key).slice(0, 4);
  sfx.playKeypadBeep(true);
  if (state.keypad.length === 4) {
    if (state.keypad === KEYPAD_CODE) {
      state.doorOpen = true;
      state.stage = 5;
      state.ended = "out";
      sfx.playDoorChime();
      ring(state, "8806");
      say(state, "88 keys, out by 06. The door opens on the dawn.");
    } else {
      state.mistakes++;
      sfx.playKeypadBeep(false);
      say(state, `${state.keypad} — refused. Every key of the piano, then dawn.`);
      state.keypad = "";
    }
  } else {
    say(state, `Keypad: ${state.keypad}····`);
  }
}

export function readLetter(state) {
  state.letterRead = true;
  say(state, "NOTICE: this shop is SEALED at 06:00. The clock is the antagonist.");
}

export function activateHotspot(state, id) {
  state.lastActionAt = performance.now();
  if (state.ended) return;
  if (id === "fork") touchFork(state);
  else if (id === "score") readScore(state);
  else if (id === "metronome") touchMetronome(state);
  else if (id.startsWith("dial")) turnDial(state, Number(id.slice(4)));
  else if (id === "safe") say(state, state.safeOpen ? "Lock 1 open." : "A three-wheel dial. Something in the room sings its code.");
  else if (id === "drawer") openDrawer(state);
  else if (id === "strings" || id === "gauge") adjustTension(state, state.tension < TENSION_TARGET ? 6 : -6);
  else if (id === "letter") readLetter(state);
  else if (id === "keypad" || id === "door") {
    if (!state.tuned) pressKeypad(state, "8");
    else say(state, "Type the code, or click the keys: 88, then dawn.");
  }
}

export function keypadKeyAt(px, py) {
  // The twelve physical keys drawn on the door panel.
  const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "*", "0", "#"];
  const x = 1092, y = 356;
  for (let i = 0; i < 12; i++) {
    const kx = x + 18 + (i % 3) * 46, ky = y + 76 + Math.floor(i / 3) * 34;
    if (px >= kx && px <= kx + 38 && py >= ky && py <= ky + 27) return keys[i];
  }
  return null;
}

export function showHint(state) {
  state.hint = hintLine(state);
  state.lastActionAt = performance.now();
}
