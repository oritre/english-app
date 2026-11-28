// A focus track (ori, 2026-11-28): one learner works on a single track until it
// is mastered, e.g. Re'i on the letters ("אלופי האותיות", data/course.json tracks.abc).
// It is turned on by the weekly review (tools/coach.py set ... 'focus={"track": "abc"}'),
// a review-owned profile field that devices never write (sync.js COACH_FIELDS), so it
// affects only that learner. While it is on, the learner sees only English and, in
// English, only the track; everything opens again by itself once the track is passed.
import { loadCourse } from './course.js';
import { bestByLesson } from './progress.js';
import { store } from './db.js';
import { knownGroups, trackStates } from './focusLogic.js';

export { trackLessons, passMark, knownGroups, trackStates, inTrack } from './focusLogic.js';

// The current learner's focus, or null when none is set. `active` is true until the track is passed.
export async function focusNow(profile) {
  const id = profile?.focus?.track;
  if (!id) return null;
  const track = (await loadCourse()).tracks?.[id];
  if (!track) return null;
  const [best, attempts] = await Promise.all([bestByLesson(), store.byIndex('attempts', 'profile_id', profile.id).catch(() => [])]);
  const known = knownGroups(track, attempts);
  const st = trackStates(track, best, known);
  return { track, best, known, ...st, active: !st.complete };
}
