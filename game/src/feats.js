// Feats for Ember Clash II: twelve named achievements tracked across one
// match, announced with a toast and a chime, and listed on the match-end
// screen. Combat pushes plain event names into game.events; main.js drains
// them into featEvent here, so feats never touch the combat step directly.

const FEAT_DEFS = [
  { id: 'firstBlood', name: 'First Blood', desc: 'Land the first hit of the match' },
  { id: 'perfect', name: 'Perfect Round', desc: 'Win a round without taking damage' },
  { id: 'comeback', name: 'Comeback Kid', desc: 'Win a round at 25 HP or less' },
  { id: 'parryMaster', name: 'Parry Master', desc: 'Parry 3 attacks in one match' },
  { id: 'clashKing', name: 'Clash King', desc: 'Clash twice in one match' },
  { id: 'surgeUnleashed', name: 'Surge Unleashed', desc: 'Fire a Surge special' },
  { id: 'comboKing', name: 'Four-Hit Fury', desc: 'Land a 4-hit combo' },
  { id: 'antiAir', name: 'Sky Guard', desc: 'Hit an airborne foe with an uppercut' },
  { id: 'sweeper', name: 'Sweeper', desc: 'Land 3 sweeps in one match' },
  { id: 'diveBomber', name: 'Dive Bomber', desc: 'Land a dive kick' },
  { id: 'untouchable', name: 'Untouchable', desc: 'Win the match without losing a round' },
  { id: 'champion', name: 'Shrine Champion', desc: 'Win the match' },
];

function createFeatState() {
  return { unlocked: {}, counts: {}, toasts: [] };
}

function unlockFeat(state, id, frame) {
  if (state.unlocked[id]) return false;
  const def = FEAT_DEFS.find((f) => f.id === id);
  if (!def) return false;
  state.unlocked[id] = true;
  state.toasts.push({ id, name: def.name, desc: def.desc, until: frame + 200 });
  if (state.toasts.length > 3) state.toasts.splice(0, state.toasts.length - 3);
  AudioSynth.playFeat();
  return true;
}

function featCount(state) {
  return Object.keys(state.unlocked).length;
}

// One combat event. `data` carries extra context (for example whether the
// match winner lost no round). Counts live here so thresholds stay in one
// place.
function featEvent(state, name, frame, data) {
  const count = (key) => {
    state.counts[key] = (state.counts[key] || 0) + 1;
    return state.counts[key];
  };
  if (name === 'firstBlood') unlockFeat(state, 'firstBlood', frame);
  else if (name === 'parry') {
    if (count('parry') >= 3) unlockFeat(state, 'parryMaster', frame);
  } else if (name === 'clash') {
    if (count('clash') >= 2) unlockFeat(state, 'clashKing', frame);
  } else if (name === 'surge') unlockFeat(state, 'surgeUnleashed', frame);
  else if (name === 'combo4') unlockFeat(state, 'comboKing', frame);
  else if (name === 'antiAir') unlockFeat(state, 'antiAir', frame);
  else if (name === 'sweep') {
    if (count('sweep') >= 3) unlockFeat(state, 'sweeper', frame);
  } else if (name === 'dive') unlockFeat(state, 'diveBomber', frame);
  else if (name === 'perfect') unlockFeat(state, 'perfect', frame);
  else if (name === 'comeback') unlockFeat(state, 'comeback', frame);
  else if (name === 'matchWin') {
    unlockFeat(state, 'champion', frame);
    if (data && data.unbeaten) unlockFeat(state, 'untouchable', frame);
  }
}
