// Pure rules of a focus track (see js/focus.js), kept apart so the tests can load them.

export const trackLessons = (track) => (track?.units || []).flatMap((u) => u.lessons);
export const passMark = (track, id) => Number(track?.pass?.[id]) || 0;

// Letter groups the opening game showed are already known: every one of the
// group's questions answered right, and none of them ever wrong.
export function knownGroups(track, attempts) {
  const right = new Set();
  const wrong = new Set();
  for (const a of attempts || []) {
    if (a.lesson_id !== track?.diag) continue;
    if (a.outcome === 'wrong') wrong.add(a.exercise_id);
    else if (a.outcome === 'correct') right.add(a.exercise_id);
  }
  return new Set(Object.entries(track?.diag_groups || {})
    .filter(([, ids]) => ids.length && ids.every((id) => right.has(id) && !wrong.has(id))).map(([g]) => g));
}

// Each lesson is 'done' (passed: best score at its pass mark), 'current' (the first
// one not passed), 'bonus' (a teaching lesson the opening game showed is known: it
// may be done, and its quiz still has to be passed) or 'locked'.
export function trackStates(track, best, known = new Set()) {
  const states = {};
  let current = null;
  for (const id of trackLessons(track)) {
    const passed = id in best && best[id] >= passMark(track, id);
    const optional = known.has(track.optional_if?.[id]);
    if (passed) states[id] = 'done';
    else if (current) states[id] = 'locked';
    else if (optional) states[id] = 'bonus';
    else { states[id] = 'current'; current = id; }
  }
  const ids = trackLessons(track);
  const passed = ids.filter((id) => states[id] === 'done' || states[id] === 'bonus').length;
  return { states, current, complete: ids.length > 0 && !current, passed, total: ids.length };
}

export const inTrack = (track, lessonId) => trackLessons(track).includes(lessonId);
