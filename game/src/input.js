// Keyboard and mouse input for Ember Clash II.
// Player 1: A/D move, W jump, S block, F jab, G kick, J sweep, K uppercut,
//   H special. Kick while airborne is a dive kick.
// Player 2: Arrow keys move/jump/block, Comma jab, Period kick, N sweep,
//   M uppercut, Slash special.
// Mouse: clicks on the buttons and select-screen cards, and clicking a
// fighter's side of the arena during a fight throws that fighter's jab.

const P1_KEYS = {
  left: 'KeyA',
  right: 'KeyD',
  jump: 'KeyW',
  block: 'KeyS',
  jab: 'KeyF',
  kick: 'KeyG',
  sweep: 'KeyJ',
  uppercut: 'KeyK',
  special: 'KeyH',
};

const P2_KEYS = {
  left: 'ArrowLeft',
  right: 'ArrowRight',
  jump: 'ArrowUp',
  block: 'ArrowDown',
  jab: 'Comma',
  kick: 'Period',
  sweep: 'KeyN',
  uppercut: 'KeyM',
  special: 'Slash',
};

// Held keys, by KeyboardEvent.code. Edge-triggered presses are queued here
// and consumed once per frame by the combat step.
const heldKeys = {};
const pressedQueue = [];
let mouseClick = null;

function isKeyHeld(code) {
  return !!heldKeys[code];
}

function wasKeyPressed(code) {
  const index = pressedQueue.indexOf(code);
  if (index === -1) return false;
  pressedQueue.splice(index, 1);
  return true;
}

function clearPressedQueue() {
  pressedQueue.length = 0;
}

function readPlayerInput(keys) {
  return {
    left: isKeyHeld(keys.left),
    right: isKeyHeld(keys.right),
    jump: wasKeyPressed(keys.jump),
    block: isKeyHeld(keys.block),
    jab: wasKeyPressed(keys.jab),
    kick: wasKeyPressed(keys.kick),
    sweep: wasKeyPressed(keys.sweep),
    uppercut: wasKeyPressed(keys.uppercut),
    special: wasKeyPressed(keys.special),
  };
}

// Consume a queued mouse click (canvas coordinates) if one happened.
function takeMouseClick() {
  const click = mouseClick;
  mouseClick = null;
  return click;
}

function installInputListeners(canvas, getCanvasPoint) {
  window.addEventListener('keydown', (event) => {
    if (event.code === 'Enter' || event.code === 'Space') {
      if (!heldKeys[event.code]) pressedQueue.push(event.code);
      heldKeys[event.code] = true;
      event.preventDefault();
      return;
    }
    if (event.code === 'ArrowUp' || event.code === 'ArrowDown' || event.code === 'ArrowLeft' || event.code === 'ArrowRight' || event.code === 'Space') {
      event.preventDefault();
    }
    if (!heldKeys[event.code]) pressedQueue.push(event.code);
    heldKeys[event.code] = true;
  });
  window.addEventListener('keyup', (event) => {
    heldKeys[event.code] = false;
  });
  window.addEventListener('blur', () => {
    for (const code of Object.keys(heldKeys)) heldKeys[code] = false;
  });
  canvas.addEventListener('mousedown', (event) => {
    mouseClick = getCanvasPoint(event.clientX, event.clientY);
  });
}
