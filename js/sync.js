// Optional sync between devices through Firebase Firestore, same model as
// reading-practice-app: every local write is mirrored to the cloud, and on
// load the cloud copy is pulled in. A family code groups the devices; anyone
// with the code shares the same learners.
//
// Where the data lives, chosen on first open and in settings:
// - this browser only (no family code): IndexedDB, nothing leaves the device;
// - the built-in Firebase (js/firebaseConfig.js) with a family code: only for
//   codes the owner listed in allowed_families (see firestore.rules);
// - the user's own Firebase project: its web config is pasted in the app and
//   kept in localStorage, and they create or join a family code there.
//
// Best-effort by design: no config, no code or no network means the app just
// keeps working from IndexedDB on this device.

export const SYNC_STORES = ['profiles', 'progress', 'results', 'days', 'attempts'];
const CODE_KEY = 'english_app_family_code';
const CONFIG_KEY = 'english_app_firebase_config';
const CHOSEN_KEY = 'english_app_storage_chosen';
const ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'; // no 0/O/1/I
const SDK = '10.13.2';

let fs = null;
let fdb = null;
let initPromise = null;

export function getFamilyCode() {
  try { return localStorage.getItem(CODE_KEY); } catch { return null; }
}

export function setFamilyCode(code) {
  try { code ? localStorage.setItem(CODE_KEY, code) : localStorage.removeItem(CODE_KEY); } catch { /* storage blocked */ }
}

// The user's own Firebase web config, or null for the built-in one.
export function getCustomConfig() {
  try { const c = JSON.parse(localStorage.getItem(CONFIG_KEY) || 'null'); return c && c.projectId ? c : null; } catch { return null; }
}

export function setCustomConfig(config) {
  try { config ? localStorage.setItem(CONFIG_KEY, JSON.stringify(config)) : localStorage.removeItem(CONFIG_KEY); } catch { /* storage blocked */ }
  initPromise = null;
}

// Where this device keeps its data: 'local' (this browser only), 'family'
// (built-in Firebase with a family code) or 'own' (the user's own Firebase).
export function storageMode() {
  if (!getFamilyCode()) return 'local';
  return getCustomConfig() ? 'own' : 'family';
}

// The first-open question is asked once per device.
export function storageChosen() {
  try { return !!localStorage.getItem(CHOSEN_KEY); } catch { return true; }
}

export function markStorageChosen() {
  try { localStorage.setItem(CHOSEN_KEY, '1'); } catch { /* storage blocked */ }
}

// Reads the web config the Firebase console shows (Project settings > Your
// apps), pasted as JSON or as the `const firebaseConfig = {...}` snippet.
// Returns null when apiKey, projectId or appId is missing.
export function parseFirebaseConfig(text) {
  const keys = ['apiKey', 'authDomain', 'projectId', 'storageBucket', 'messagingSenderId', 'appId'];
  const out = {};
  for (const k of keys) {
    const m = String(text || '').match(new RegExp(`["']?${k}["']?\\s*:\\s*["']([^"']+)["']`));
    if (m) out[k] = m[1].trim();
  }
  if (!out.apiKey || !out.projectId || !out.appId) return null;
  if (!/^[a-z0-9-]+$/.test(out.projectId)) return null;
  return out;
}

export function newFamilyCode() {
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join('');
}

export function normalizeCode(text) {
  return String(text || '').toUpperCase().replace(/[^0-9A-Z]/g, '');
}

export async function builtInConfig() {
  try {
    const { firebaseConfig } = await import('./firebaseConfig.js');
    return firebaseConfig || null;
  } catch { return null; }
}

async function activeConfig() {
  return getCustomConfig() || builtInConfig();
}

async function init() {
  if (initPromise) return initPromise;
  initPromise = (async () => {
    const config = await activeConfig();
    if (!config) return null;
    const app = await import(`https://www.gstatic.com/firebasejs/${SDK}/firebase-app.js`);
    fs = await import(`https://www.gstatic.com/firebasejs/${SDK}/firebase-firestore.js`);
    // One Firebase app per project, so switching projects needs no reload.
    const name = `p-${config.projectId}`;
    const fbApp = app.getApps().find((a) => a.name === name) || app.initializeApp(config, name);
    fdb = fs.getFirestore(fbApp);
    return fdb;
  })().catch((err) => {
    console.warn('Sync disabled: Firebase failed to load', err);
    return null;
  });
  return initPromise;
}

// Fails (throws) when the project can't be reached or its rules refuse this
// family code; used before a device joins or creates a family.
export async function checkAccess() {
  const code = getFamilyCode();
  if (!code) throw new Error('no family code');
  if (!(await init())) throw Object.assign(new Error('Firebase failed to load'), { code: 'unavailable' });
  const col = fs.collection(fdb, 'families', code, 'profiles');
  await fs.getDocs(fs.query(col, fs.limit(1)));
}

// Profile fields only the weekly review (tools/coach.py) sets.
export const COACH_FIELDS = ['coach', 'think_plan', 'know_plan', 'think_level', 'talk_focus', 'unlock_courses', 'focus'];

export async function mirrorWrite(storeName, record) {
  if (!SYNC_STORES.includes(storeName)) return;
  const code = getFamilyCode();
  if (!code) return;
  try {
    if (!(await init())) return;
    // Firestore rejects undefined fields; a JSON round-trip drops them.
    const data = JSON.parse(JSON.stringify(record));
    const ref = fs.doc(fdb, 'families', code, storeName, String(record.id));
    if (storeName === 'profiles') {
      // The weekly review writes these from outside the app; a device that has
      // not pulled them yet must not overwrite them with its older copy.
      for (const k of COACH_FIELDS) delete data[k];
      await fs.setDoc(ref, data, { merge: true });
    } else {
      await fs.setDoc(ref, data);
    }
  } catch (err) {
    console.warn('Sync: write stays on this device for now', err);
  }
}

// Firestore's free plan allows 50,000 reads a day for the whole family, and
// every record fetched is a read. So in between the daily checks a device asks
// only for records changed since the newest one it has seen (with an hour of
// overlap, since each device stamps updated_at with its own clock). Once a day it
// re-reads the small stores in full, but of the logs, which keep growing, only
// the last week; the logs are read in full once a month.
const SEEN_KEY = 'english_app_pull_seen';
const DAY_MS = 24 * 3600 * 1000;
const OVERLAP_MS = 3600 * 1000;
const LOG_STORES = ['attempts', 'results'];
const LOG_WINDOW_MS = 7 * DAY_MS;
const LOG_FULL_EVERY_MS = 30 * DAY_MS;

// How to pull one store now: since = 0 means everything. `daily` and `whole`
// say which stamps to set once the pull has succeeded.
export function planPull(state, name, now) {
  // Before v85 one stamp, state.full, covered all the stores.
  const whole = state.whole?.[name] || state.full || 0;
  const daily = state.daily?.[name] || state.full || 0;
  const seen = state[name] || 0;
  const log = LOG_STORES.includes(name);
  if (!whole || !seen || now - whole > (log ? LOG_FULL_EVERY_MS : DAY_MS)) return { since: 0, daily: true, whole: true };
  if (now - daily > DAY_MS) return { since: Math.min(seen, now - LOG_WINDOW_MS), daily: true, whole: false };
  return { since: seen - OVERLAP_MS, daily: false, whole: false };
}

function pullState(code) {
  // Keyed by code and project, so a switch of either starts with a full pull.
  const project = getCustomConfig()?.projectId || '';
  try {
    const s = JSON.parse(localStorage.getItem(SEEN_KEY) || '{}');
    return s.code === code && (s.project || '') === project ? s : { code, project };
  } catch { return { code, project }; }
}

// Pulls every synced store and keeps the newer copy of each record. Returns
// the number of records that changed locally, or null when sync is off.
export async function pullAll(store) {
  const code = getFamilyCode();
  if (!code) return null;
  if (!(await init())) return null;
  const state = pullState(code);
  let changed = 0;
  for (const name of SYNC_STORES) {
    const col = fs.collection(fdb, 'families', code, name);
    const now = Date.now();
    const plan = planPull(state, name, now);
    const snap = await fs.getDocs(plan.since ? fs.query(col, fs.where('updated_at', '>=', plan.since)) : col);
    for (const d of snap.docs) {
      const remote = d.data();
      state[name] = Math.max(state[name] || 0, remote.updated_at || 0);
      const local = await store.get(name, remote.id);
      if (!local || (remote.updated_at || 0) > (local.updated_at || 0)) {
        await store.putLocal(name, remote);
        changed++;
      } else if (name === 'profiles' && COACH_FIELDS.some((k) => JSON.stringify(remote[k]) !== JSON.stringify(local[k]))) {
        // This device wrote the profile later, but the review's fields come from the cloud.
        for (const k of COACH_FIELDS) { if (k in remote) local[k] = remote[k]; else delete local[k]; }
        await store.putLocal(name, local);
        changed++;
      }
    }
    if (plan.whole) state.whole = { ...state.whole, [name]: now };
    if (plan.daily) state.daily = { ...state.daily, [name]: now };
    // Saved after each store, so a pull that stops midway goes on from here next time.
    try { localStorage.setItem(SEEN_KEY, JSON.stringify(state)); } catch { /* storage blocked */ }
  }
  return changed;
}

// Pushes everything on this device, used when a device first joins a family.
export async function pushAll(store) {
  if (!getFamilyCode() || !(await init())) return 0;
  let n = 0;
  for (const name of SYNC_STORES) {
    for (const r of await store.all(name)) { await mirrorWrite(name, r); n++; }
  }
  return n;
}
