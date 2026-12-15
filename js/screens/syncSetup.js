import { el } from '../util.js';
import { store } from '../db.js';
import {
  getFamilyCode, setFamilyCode, newFamilyCode, normalizeCode, pullAll, pushAll, checkAccess,
  getCustomConfig, setCustomConfig, parseFirebaseConfig, storageMode, markStorageChosen,
} from '../sync.js';
import { rebuildDays } from '../progress.js';

// Rules for a user's own Firebase project: the family code is the only key.
export const OWN_RULES = `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /families/{code}/{store}/{id} {
      allow read, write: if code.size() == 8
        && store in ['profiles', 'progress', 'results', 'days', 'attempts'];
    }
  }
}`;

const TIMEOUT_MS = 20000;

function withTimeout(promise) {
  return Promise.race([promise, new Promise((_, rej) => setTimeout(() => rej(Object.assign(new Error('timeout'), { code: 'timeout' })), TIMEOUT_MS))]);
}

function failText(err, own) {
  const code = err?.code || '';
  if (code === 'permission-denied') {
    return own
      ? 'Firebase סירב לגישה. בדקו שהדבקתם את כללי האבטחה בלשונית Rules ולחצתם Publish.'
      : 'הקוד הזה לא מוכר. בדקו אותו מול מי שנתן לכם אותו.';
  }
  if (code === 'not-found' || code === 'failed-precondition') return 'לא נמצא מסד Firestore בפרויקט. צרו אותו (Build > Firestore Database > Create database) ונסו שוב.';
  if (code === 'invalid-argument') return 'הגדרות ה־Firebase לא תקינות. העתיקו אותן שוב מהמסוף.';
  return 'החיבור נכשל. בדקו את החיבור לאינטרנט ונסו שוב.';
}

function topBar(nav, title, first) {
  return el('div', { class: 'form-top' },
    first ? null : el('button', { class: 'icon-btn', type: 'button', 'aria-label': 'חזרה', onclick: () => nav('back') }, '→'),
    el('h1', {}, title));
}

// Connects this device to a family code on the active project: checks access,
// pulls what the other devices have, then uploads what this device has.
// On failure restores the previous code and project.
async function connect(status, { code, config, own }) {
  const prev = { code: getFamilyCode(), config: getCustomConfig() };
  setCustomConfig(config || null);
  setFamilyCode(code);
  status.textContent = 'מתחבר...';
  try {
    await withTimeout(checkAccess());
    status.textContent = 'מסנכרן את הלומדים...';
    const n = await withTimeout(pullAll(store));
    await rebuildDays();
    await pushAll(store);
    markStorageChosen();
    return n || 0;
  } catch (err) {
    console.warn('Sync connect failed', err);
    setCustomConfig(prev.config);
    setFamilyCode(prev.code);
    status.textContent = failText(err, own);
    return null;
  }
}

export async function renderSync(root, nav, params = {}) {
  const { step, first } = params;
  if (step === 'own') return renderOwn(root, nav, params);
  if (step === 'code') return renderJoinFamily(root, nav, params);
  if (getFamilyCode()) return renderConnected(root, nav);
  return renderChoice(root, nav, { first });
}

// Asked on first open of a device with no learners and no family code, and
// shown in settings while the data is kept in this browser only.
function renderChoice(root, nav, { first }) {
  const local = el('button', { class: 'choice-big', type: 'button' },
    el('span', { class: 'emoji' }, '💻'),
    el('strong', {}, 'בדפדפן הזה בלבד'),
    el('span', {}, 'בלי חשבון ובלי סנכרון. הנתונים נשמרים רק במכשיר ובדפדפן הזה.'));
  local.addEventListener('click', () => { markStorageChosen(); nav(first ? 'back' : 'settings'); });
  const own = el('button', { class: 'choice-big', type: 'button', onclick: () => nav('sync', { step: 'own', first }) },
    el('span', { class: 'emoji' }, '☁️'),
    el('strong', {}, 'בחשבון Firebase שלי'),
    el('span', {}, 'סנכרון בין המכשירים שלכם דרך פרויקט Firebase חינמי משלכם.'));
  root.replaceChildren(el('div', { class: 'screen form storage-choice' },
    first
      ? el('div', { class: 'welcome' }, el('div', { class: 'celebrate' }, '👋'),
        el('h1', {}, 'ברוכים הבאים!'), el('p', { class: 'muted' }, 'לפני שמתחילים: איפה לשמור את הנתונים של הלומדים?'))
      : topBar(nav, 'שמירה וסנכרון'),
    first ? null : el('p', {}, 'כרגע הנתונים נשמרים רק בדפדפן הזה. אפשר לחבר סנכרון:'),
    first ? local : null,
    own,
    el('button', { class: 'link-btn', type: 'button', onclick: () => nav('sync', { step: 'code', first }) }, 'קיבלתם קוד משפחה? חיבור עם הקוד'),
    first ? el('p', { class: 'muted small' }, 'אפשר לשנות את זה בכל זמן: ⚙️ הגדרות > שמירה וסנכרון.') : null));
}

// The user's own Firebase project: paste its web config, then create or join a code.
function renderOwn(root, nav, { first }) {
  const current = getCustomConfig();
  const status = el('p', { class: 'muted sync-status', 'aria-live': 'polite' });
  const rules = el('textarea', { class: 'text-input code-text', dir: 'ltr', readonly: true, rows: 9 });
  rules.value = OWN_RULES;
  const copyRules = el('button', { class: 'btn', type: 'button' }, 'העתקת הכללים');
  copyRules.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(OWN_RULES); copyRules.textContent = 'הועתק ✔'; } catch { rules.select(); }
  });
  const cfg = el('textarea', { id: 'fb-config', class: 'text-input code-text', dir: 'ltr', rows: 8, placeholder: 'const firebaseConfig = {\n  apiKey: "...",\n  projectId: "...",\n  appId: "..."\n};' });
  if (current) cfg.value = JSON.stringify(current, null, 2);
  const input = el('input', { id: 'own-code', class: 'text-input code-input', type: 'text', dir: 'ltr', maxlength: 12, autocomplete: 'off', placeholder: 'XXXXXXXX' });

  const readConfig = () => {
    const c = parseFirebaseConfig(cfg.value);
    if (!c) status.textContent = 'לא מצאתי apiKey, projectId ו־appId בטקסט. העתיקו את כל הבלוק firebaseConfig מהמסוף.';
    return c;
  };
  const done = (n, created) => {
    status.textContent = created ? 'מחובר. זה קוד המשפחה שלכם.' : `מחובר. ${n} רשומות הגיעו מהמכשירים האחרים.`;
    setTimeout(() => nav(first ? 'back' : 'sync'), 1200);
  };
  const create = el('button', { class: 'btn primary wide', type: 'button' }, 'יצירת קוד משפחה חדש');
  create.addEventListener('click', async () => {
    const config = readConfig();
    if (!config) return;
    const n = await connect(status, { code: newFamilyCode(), config, own: true });
    if (n !== null) done(n, true);
  });
  const join = el('button', { class: 'btn wide', type: 'button' }, 'חיבור עם קוד קיים');
  join.addEventListener('click', async () => {
    const config = readConfig();
    if (!config) return;
    const c = normalizeCode(input.value);
    if (c.length !== 8) { status.textContent = 'הקוד צריך להיות 8 תווים.'; return; }
    const n = await connect(status, { code: c, config, own: true });
    if (n !== null) done(n, false);
  });

  root.replaceChildren(el('div', { class: 'screen form' },
    el('div', { class: 'form-top' },
      el('button', { class: 'icon-btn', type: 'button', 'aria-label': 'חזרה', onclick: () => nav('sync', { first }) }, '→'),
      el('h1', {}, 'חיבור ל־Firebase שלכם')),
    el('p', {}, 'פעם אחת, במחשב (החבילה החינמית מספיקה):'),
    el('ol', { class: 'steps' },
      el('li', {}, 'נכנסים ל־console.firebase.google.com ויוצרים פרויקט (בלי Analytics).'),
      el('li', {}, 'Build > Firestore Database > Create database, במצב Production.'),
      el('li', {}, 'בלשונית Rules מוחקים הכל, מדביקים את הכללים שלמטה ולוחצים Publish.'),
      el('li', {}, 'Project settings > General > Your apps > Web (</>), נותנים שם ומעתיקים את הבלוק firebaseConfig.')),
    rules, copyRules,
    el('label', { class: 'field-label', for: 'fb-config' }, 'מדביקים כאן את firebaseConfig:'), cfg,
    el('p', { class: 'muted small' }, 'ההגדרות נשמרות רק בדפדפן הזה. במכשיר נוסף מדביקים אותן שוב ומקלידים את קוד המשפחה.'),
    create,
    el('div', { class: 'or' }, 'או'),
    el('label', { class: 'field-label', for: 'own-code' }, 'כבר יצרתם קוד במכשיר אחר?'), input, join,
    status));
}

// A family code on the app's built-in Firebase: only codes its owner allowed.
function renderJoinFamily(root, nav, { first }) {
  const status = el('p', { class: 'muted sync-status', 'aria-live': 'polite' });
  const input = el('input', { id: 'family-code', class: 'text-input code-input', type: 'text', dir: 'ltr', maxlength: 12, autocomplete: 'off', placeholder: 'XXXXXXXX' });
  const join = el('button', { class: 'btn primary wide', type: 'button' }, 'חיבור');
  join.addEventListener('click', async () => {
    const c = normalizeCode(input.value);
    if (c.length !== 8) { status.textContent = 'הקוד צריך להיות 8 תווים.'; return; }
    const n = await connect(status, { code: c, config: null, own: false });
    if (n === null) return;
    status.textContent = `מחובר. ${n} רשומות הגיעו מהמכשירים האחרים.`;
    setTimeout(() => nav(first ? 'back' : 'sync'), 1200);
  });
  root.replaceChildren(el('div', { class: 'screen form' },
    el('div', { class: 'form-top' },
      el('button', { class: 'icon-btn', type: 'button', 'aria-label': 'חזרה', onclick: () => nav('sync', { first }) }, '→'),
      el('h1', {}, 'חיבור עם קוד משפחה')),
    el('p', {}, 'עם קוד משפחה, אותם לומדים וההתקדמות שלהם מופיעים בכל מכשיר: בטלפון, בטאבלט ובמחשב.'),
    el('label', { class: 'field-label', for: 'family-code' }, 'הקלידו את הקוד:'), input, join, status));
  input.focus();
}

function renderConnected(root, nav) {
  const mode = storageMode();
  const code = getFamilyCode();
  const status = el('p', { class: 'muted sync-status', 'aria-live': 'polite' });
  const copy = el('button', { class: 'btn', type: 'button' }, 'העתקה');
  copy.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(code); copy.textContent = 'הועתק ✔'; } catch { status.textContent = 'סמנו את הקוד והעתיקו ידנית.'; }
  });
  const now = el('button', { class: 'btn primary wide', type: 'button' }, 'סנכרון עכשיו');
  now.addEventListener('click', async () => {
    status.textContent = 'מסנכרן...';
    try {
      const n = await withTimeout(pullAll(store));
      await rebuildDays();
      await pushAll(store);
      status.textContent = n ? `עודכן. ${n} רשומות חדשות הגיעו.` : 'הכל מעודכן.';
    } catch (e) { console.warn(e); status.textContent = failText(e, mode === 'own'); }
  });
  const change = mode === 'own'
    ? el('button', { class: 'btn wide', type: 'button', onclick: () => nav('sync', { step: 'own' }) }, 'שינוי חיבור ה־Firebase')
    : null;
  const leave = el('button', { class: 'btn ghost wide', type: 'button' }, 'מעבר לשמירה בדפדפן הזה בלבד');
  leave.addEventListener('click', () => {
    // The learners stay on this device; only the link to the cloud is dropped.
    setFamilyCode(null);
    setCustomConfig(null);
    markStorageChosen();
    nav('sync');
  });
  root.replaceChildren(el('div', { class: 'screen form' },
    topBar(nav, 'שמירה וסנכרון'),
    el('p', {}, mode === 'own'
      ? `המכשיר מסונכרן דרך פרויקט ה־Firebase שלכם (${getCustomConfig().projectId}). כדי לחבר מכשיר נוסף, הדביקו בו את אותן הגדרות Firebase והקלידו את הקוד:`
      : 'המכשיר מסונכרן. כדי לחבר מכשיר נוסף, פתחו בו את האפליקציה, היכנסו למסך הזה והקלידו את הקוד:'),
    el('div', { class: 'code-box' }, el('span', { class: 'code', dir: 'ltr' }, code.replace(/(.{4})/, '$1 ')), copy),
    el('p', { class: 'muted small' }, 'כל מי שיש לו את הקוד רואה ומשנה את ההתקדמות של כל הלומדים. שתפו אותו רק עם המשפחה.'),
    now, change, leave,
    el('p', { class: 'muted small' }, 'במעבר לשמירה בדפדפן, הלומדים וההתקדמות נשארים במכשיר הזה.'),
    status));
}

// Called once at startup: brings in what other devices did since last time.
export async function syncOnLoad() {
  if (!getFamilyCode()) return;
  const timeout = new Promise((r) => setTimeout(r, 4000));
  await Promise.race([(async () => { if (await pullAll(store)) await rebuildDays(); })(), timeout])
    .catch((e) => console.warn('Sync on load failed', e));
}
