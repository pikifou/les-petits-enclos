(function(root) {
  'use strict';
  const palette = ['#e5bd62','#a4cbb0','#b7a1d7','#e6a08c','#93bdd9','#d1ca8d','#d6a0bf','#83b6b1'];
  function fresh(level) {
    const count=(level.rows||level.size)*(level.cols||level.size);
    // ordre : les cases des animaux, dans l'ordre où ils ont été posés (l'aide s'en sert pour remonter au premier animal pas sûr).
    return {marks: Array(count).fill(0), heads: Array(count).fill(-1), selected: 0, errors: 0, ordre: []};
  }
  const clone = state => ({marks: [...state.marks], heads: [...state.heads], selected: state.selected, errors: state.errors || 0, ordre: [...(state.ordre || [])]});
  function restore(level, data) {
    const state = fresh(level), used = new Set(),capacity=level.animals||level.size;
    if (!data || !Array.isArray(data.marks)) return state;
    state.errors = Number.isSafeInteger(data.errors) && data.errors >= 0 ? data.errors : 0;
    state.marks.forEach((_, i) => {
      const mark = data.marks[i], head = data.heads?.[i];
      if (mark === 2) state.marks[i] = 2;
      if (mark === 1 && Number.isInteger(head) && head >= 0 && head < capacity && !used.has(head)) {
        state.marks[i] = 1; state.heads[i] = head; used.add(head);
      }
    });
    const ordre = (Array.isArray(data.ordre) ? data.ordre : []).filter((c, i, all) => state.marks[c] === 1 && all.indexOf(c) === i);
    state.ordre = [...state.marks.flatMap((m, i) => m === 1 && !ordre.includes(i) ? [i] : []), ...ordre];
    state.selected = Number.isInteger(data.selected) && data.selected >= 0 && data.selected < capacity && !used.has(data.selected) ? data.selected : nextFree(state, capacity);
    return state;
  }
  function nextFree(state, n) {
    for (let id = 0; id < n; id++) if (!state.heads.includes(id)) return id;
    return -1;
  }
  function cross(state, cell, value) {
    if (state.marks[cell] === 1) return false;
    state.marks[cell] = value; state.heads[cell] = -1;
    return true;
  }
  function animal(state, cell, n) {
    if (state.marks[cell] === 1) {
      const returned = state.heads[cell]; state.marks[cell] = 0; state.heads[cell] = -1; state.selected = returned;
      state.ordre = (state.ordre || []).filter(c => c !== cell);
      return true;
    }
    let head = state.selected;
    if (head < 0 || state.heads.includes(head)) head = nextFree(state, n);
    if (head < 0) return false;
    state.marks[cell] = 1; state.heads[cell] = head; state.selected = nextFree(state, n);
    state.ordre = [...(state.ordre || []).filter(c => c !== cell), cell];
    return true;
  }
  function place(level, state, cell, logic) {
    if (!Number.isInteger(cell) || cell < 0 || cell >= level.size**2) return {kind:'ignored'};
    if (state.marks[cell] === 1) {
      const head = state.heads[cell]; animal(state, cell, level.size);
      return {kind:'removed', head};
    }
    if (nextFree(state, level.size) < 0) return {kind:'full'};
    // Seule une règle visible refuse un animal (même ligne, colonne, enclos, ou il en touche un autre).
    // Un animal permis mais mal placé reste : l'enfant finira bloqué, et l'aide le lui montrera.
    const trial = clone(state); animal(trial, cell, level.size);
    const rule = logic.inspect(level, trial.marks).rule;
    if (rule) { state.errors++; return {kind:'error', rule}; }
    animal(state, cell, level.size);
    return {kind:'placed', head:state.heads[cell]};
  }
  // The UI receives only a rule key. Solver coordinates never cross this boundary.
  function lesson(level, state, logic) {
    const action = logic.hint(level, state.marks);
    if (action.kind === 'conflict') return action.rule;
    if (action.kind === 'place') return 'single';
    if (action.kind === 'remove') return action.technique === 2 ? 'hypothesis' : 'blocked';
    if (action.kind === 'contradiction') return 'possible';
    return action.kind === 'won' ? 'won' : 'stuck';
  }
  const api = {fresh, clone, restore, cross, animal, place, nextFree, lesson, palette};
  if (typeof module !== 'undefined') module.exports = api;
  else root.EnclosState = api;
})(typeof window !== 'undefined' ? window : globalThis);
