// The three-lock chain, the inventory, and the two endings.
// Lock 1: the A440 tuning fork names the safe dial code, 440.
// Lock 2: the safe holds the brass key and the felt; the key opens the tool drawer.
// Lock 3: tune the bass string to the metronome mark 72, then the door keypad
//         takes 88 (the keys) and 06 (dawn, when the shop is sealed).

export const SAFE_CODE = [4, 4, 0];
export const TENSION_TARGET = 72;
export const KEYPAD_CODE = "8806";
export const DAWN_MINUTES = 10;

export function createState() {
  return {
    stage: 0,               // 0 fork, 1 dial, 2 drawer, 3 tension, 4 keypad, 5 out
    inventory: [],          // fork, score, brass key, felt, tuning hammer
    dial: [0, 0, 0],
    safeOpen: false,
    drawerOpen: false,
    tension: 38,            // the bass string starts slack and red
    tuned: false,
    keypad: "",
    doorOpen: false,
    forkHeard: false,
    metronomeSeen: false,
    scoreRead: false,
    letterRead: false,
    message: "The shop is sealed at dawn. Find what the room is telling you.",
    hint: "",
    lastActionAt: 0,
    startedAt: 0,
    ended: "",              // "", "out", "dawn"
    pulse: 0,               // visible sound: rings from the last note
    pulseNote: "",
    mistakes: 0,
  };
}

export function hasItem(state, item) {
  return state.inventory.includes(item);
}

export function giveItem(state, item) {
  if (!hasItem(state, item)) state.inventory.push(item);
}

export function locksSolved(state) {
  return (state.safeOpen ? 1 : 0) + (state.drawerOpen ? 1 : 0) + (state.doorOpen ? 1 : 0);
}

export function objectiveLine(state) {
  if (state.ended === "out") return "Out before dawn.";
  if (state.ended === "dawn") return "Dawn. The seal falls. Press R to tune the night again.";
  switch (state.stage) {
    case 0: return "Touch the tuning fork. Hear — and see — its number.";
    case 1: return "Set the safe dial. The fork already named the code.";
    case 2: return "The brass key fits one drawer in this room.";
    case 3: return "Tune the red bass string to the metronome's mark: 72.";
    case 4: return "Keypad: 88 keys, then dawn.";
    default: return "The door is open.";
  }
}

export function hintLine(state) {
  switch (state.stage) {
    case 0: return "Hint: the fork is stamped A440. Sound you can see.";
    case 1: return "Hint: click each dial wheel. 4 — 4 — 0.";
    case 2: return "Hint: the drawer under the piano's left cheek.";
    case 3: return "Hint: arrow keys or the hammer. Stop the needle on 72.";
    case 4: return "Hint: 88 keys, sealed at 06:00. Type 8806.";
    default: return "";
  }
}
