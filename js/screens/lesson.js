import { el, mixed, shuffle } from '../util.js';
import { focusNow, inTrack, passMark } from '../focus.js';
import { loadLesson, loadThink, loadKnow, loadParasha } from '../course.js';
import { rendererFor, isSupported } from '../exercises/index.js';
import { forGrade } from '../storyLogic.js';
import { withoutTyping } from '../typing.js';
import { checkAnswer } from '../check.js';
import { diagnose } from '../grammar.js';
import { glossify, closePop } from '../gloss.js';
import { speak, speakSequence, canSpeakLang, warmSpeech } from '../speech.js';
import { spokenLines } from '../spoken.js';
import { getSettings, setSetting, RATE_CHOICES } from '../settings.js';
import { xpForLesson } from '../streak.js';
import { saveLessonResult, logAttempt, getProfile, lessonProgress, accuraciesIn, updateProfile } from '../progress.js';
import { repeatKind, roundXp, autoLevel, repeatClosed, courseOpen, subjectOfLesson } from '../learnRules.js';
import { nextAutoLevel } from '../thinkLogic.js';
import { COACH_LESSON, coachLesson } from '../coach.js';
import { THINK_TYPES, txt, setReadAloud, renderConcept } from '../exercises/think.js';
import { startSession, markFinished, endSession } from '../activity.js';
import { roundNow, isLocked } from '../rotation.js';
import { isGuess } from '../insights.js';
import { guessyRound, GUESS_STOP } from '../learnRules.js';

const MAX_MISSES = 3;

// Runs one lesson: every exercise once, wrong ones re-queued at the end until
// answered right, or until MAX_MISSES misses. Progress bar counts first-time-right plus fixed mistakes.
const answerIsHebrew = (ex) => ex.type === 'translate_en_he' || (ex.type === 'listen_translate' && ex.lang === 'en')
  || (ex.type === 'read' && /[\u0590-\u05FF]/.test(ex.answer));

export async function renderLesson(root, nav, { lessonId, module = 0 }) {
  const profile = await getProfile();
  if (profile?.asr && getSettings().asr !== profile.asr) setSetting('asr', profile.asr);
  // A subject that used its minutes in today's round opens again once the others had theirs.
  if (isLocked(await roundNow(profile).catch(() => null), lessonId === COACH_LESSON ? 'coach' : lessonId)) { nav('path'); return; }
  // A learner on a focus track opens only the track's lessons, in order (js/focus.js).
  const focus = await focusNow(profile).catch(() => null);
  if (focus?.active && (lessonId === COACH_LESSON || !inTrack(focus.track, lessonId) || focus.states[lessonId] === 'locked')) { nav('path'); return; }
  const lesson = lessonId === COACH_LESSON ? coachLesson(profile, module) : await loadLesson(lessonId);
  if (lessonId === COACH_LESSON) lessonId = lesson.id;
  // A lesson done before: a mastered one is only a repeat (no XP, not learning
  // time), a weak one is worth redoing. See learnRules.js.
  const prev = await lessonProgress(lessonId).catch(() => null);
  // A focus-track lesson counts as passed only from its pass mark.
  const pass = passMark(focus?.track, lessonId);
  const repeat = repeatKind(lessonId, prev, pass);
  // A mastered lesson opens for one repeat only, and nothing above the learner's
  // grade opens unless the weekly review opened it (learnRules.js).
  if (repeatClosed(lessonId, prev, pass)) { nav('path'); return; }
  const subj = subjectOfLesson(lessonId);
  if (lesson.course && subj !== 'english') {
    const data = await (subj === 'know' ? loadKnow() : subj === 'parasha' ? loadParasha() : loadThink()).catch(() => null);
    const c = data?.courses?.find((x) => x.id === lesson.course);
    if (c && !courseOpen(c, profile, subj)) { nav('path'); return; }
  }
  const exercises = withoutTyping(forGrade(lesson.exercises, profile?.grade), profile).filter(isSupported);
  const voiceTyping = !!profile?.voice_typing;
  // Young readers (grades 1-2) hear every question unless turned off in settings.
  const readAloud = profile?.read_aloud ?? (parseInt(profile?.grade, 10) <= 2);
  setReadAloud(readAloud);
  // The home Pi records the lesson's lines in a natural voice while the first exercise is up.
  warmSpeech(spokenLines(exercises, { thinkAloud: readAloud }));
  // Quizzes and tests (lesson.shuffle) ask in a new order every round; their opening card stays first.
  const lead = lesson.shuffle ? exercises.findIndex((e) => e.type !== 'teach') : 0;
  const queue = lesson.shuffle && lead >= 0 ? [...exercises.slice(0, lead), ...shuffle(exercises.slice(lead))] : exercises.slice();
  const mistakes = new Set();
  // A missed exercise comes back at the end of the round, but not forever: a kid
  // stuck on one question has already seen its answer, so after MAX_MISSES misses the round goes on.
  const misses = new Map();
  const again = (ex) => {
    const n = (misses.get(ex.id) || 0) + 1;
    misses.set(ex.id, n);
    if (n < MAX_MISSES) queue.push(ex);
    else solved++;
  };
  let total = exercises.length;
  let solved = 0;
  const started = Date.now();
  // Active time in this lesson, saved even if it is left halfway (see activity.js).
  const session = startSession(lessonId, { repeat });

  const bar = el('div', { class: 'progress-fill' });
  const quit = el('button', { class: 'icon-btn', type: 'button', 'aria-label': 'יציאה' }, '✕');
  const quitDialog = el('div', { class: 'quit-dialog', hidden: true },
    el('p', {}, 'לצאת מהשיעור? ההתקדמות בשיעור הזה לא תישמר.'),
    el('div', { class: 'row' },
      el('button', { class: 'btn primary', type: 'button', onclick: () => { quitDialog.hidden = true; } }, 'להמשיך ללמוד'),
      el('button', { class: 'btn ghost', type: 'button', onclick: () => nav('path') }, 'יציאה')));
  quit.addEventListener('click', () => { quitDialog.hidden = false; });
  const homeBtn = el('button', { class: 'icon-btn', type: 'button', 'aria-label': 'מסך הבית', onclick: () => { quitDialog.hidden = false; } }, '🏠');
  // Reading speed, changeable mid-lesson: the choice is kept for the next lessons too.
  const speedRow = el('div', { class: 'speed-row', hidden: true }, RATE_CHOICES.map(([id, label]) => {
    const b = el('button', { class: 'seg-btn', type: 'button', 'aria-pressed': String(getSettings().rate === id) }, label);
    b.addEventListener('click', () => {
      setSetting('rate', id);
      speedRow.querySelectorAll('.seg-btn').forEach((x, i) => x.setAttribute('aria-pressed', String(RATE_CHOICES[i][0] === id)));
      speak('This is the new speed.');
    });
    return b;
  }));
  const speedBtn = el('button', { class: 'icon-btn speed-btn', type: 'button', 'aria-label': 'מהירות ההקראה', onclick: () => { speedRow.hidden = !speedRow.hidden; } }, '🐢');
  const body = el('main', { class: 'ex-body' });
  const checkBtn = el('button', { class: 'btn primary wide', type: 'button', disabled: true }, 'בדיקה');
  const footer = el('footer', { class: 'lesson-footer' }, checkBtn);
  // A think lesson's bar is split into one step per exercise (--steps), so the end is in sight.
  const progress = el('div', { class: `progress ${lesson.course ? 'stepped' : ''}` }, bar);
  const screen = el('div', { class: `screen lesson ${lesson.course ? 'think-lesson' : ''}` },
    el('div', { class: 'lesson-top' }, quit, progress, speedBtn, homeBtn),
    repeat === 'mastered' ? el('div', { class: 'repeat-note', role: 'note' },
      el('span', { class: 'repeat-note-icon', 'aria-hidden': 'true' }, '🔁'),
      el('span', {}, `כבר קיבלת ${prev.best_accuracy}% בשיעור הזה. חזרה עליו לא נותנת XP, ושיעור חדש כן.`)) : null,
    speedRow, body, footer, quitDialog);
  root.replaceChildren(screen);
  // A think lesson borrows its course's colour for the manipulatives and the progress bar, and its icon for the concept cards.
  if (lesson.course) Promise.all([loadThink(), loadKnow(), loadParasha()]).then((cats) => {
    const c = cats.flatMap((t) => t.courses || []).find((x) => x.id === lesson.course);
    if (c) { screen.style.setProperty('--course', c.color); screen.style.setProperty('--course-icon', JSON.stringify(c.icon)); }
  }).catch(() => {});

  // Every tap inside an exercise is kept with its answer: which cards were
  // tried before the final one, audio replays, meanings looked up. The report
  // turns this into confusions and hesitations.
  let shownCount = 0;
  let taps = [];
  let tapStart = Date.now();
  const record = (k, v) => { if (taps.length < 40) taps.push({ k, v: String(v ?? '').slice(0, 60), t: Date.now() - tapStart }); };
  const TAP_KINDS = [['.speaker.slow', 'slow'], ['.speaker', 'play'], ['.gloss', 'gloss'], ['.mic', 'mic'],
    ['.spell-slot', 'unplace'], ['.spell-tile', 'letter'], ['.choice-card, .read-option', 'choice'], ['.tile', 'tile']];
  body.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn || !body.contains(btn)) return;
    const kind = TAP_KINDS.find(([sel]) => btn.matches(sel));
    if (kind) record(kind[1], btn.dataset.value ?? btn.textContent.trim());
  }, true);

  const setProgress = () => { bar.style.width = `${Math.round((solved / total) * 100)}%`; progress.style.setProperty('--steps', total); };
  // Right answers in a row (first try), shown as a small "3 ברצף" chip on the think track.
  let combo = 0;
  // Guessing: a wrong answer too fast to have been read, or 3+ choices tried.
  // After GUESS_STOP guesses the lesson stops for a moment, shows the
  // explanation again, and from then on every question waits a few seconds
  // before it can be answered. A round full of guesses isn't counted as known.
  let guesses = 0;
  let slow = false;
  const teachCard = exercises.find((e) => e.type === 'teach');
  const SLOW = { type: '__slow' };
  // The kid sees it too: a guessed answer says so on its feedback sheet.
  let justGuessed = false;
  const guessFlag = () => (justGuessed ? el('div', { class: 'guess-flag', role: 'note' },
    '🎲 ', guesses >= GUESS_STOP ? 'עוד ניחוש. ' : '', 'ענית מהר מדי, וזה נראה כמו ניחוש. ניחוש לא נותן נקודות ולא נחשב. קרא את השאלה עד הסוף ותחשוב.') : null);
  const noteGuess = (ex, outcome, ms) => {
    if (!isGuess({ type: ex.type, outcome, ms, taps })) return;
    justGuessed = true;
    guesses++;
    if (guesses === GUESS_STOP && !slow) {
      slow = true;
      if (teachCard) { queue.unshift({ ...teachCard, id: `${teachCard.id}-again` }); total++; }
      queue.unshift(SLOW);
    }
  };

  function next() {
    setProgress();
    footer.className = 'lesson-footer';
    if (queue.length === 0) {
      // Clear the last exercise while the result saves, so nothing can be tapped twice.
      body.replaceChildren();
      footer.replaceChildren();
      return finishLesson();
    }
    const ex = queue.shift();
    justGuessed = false;
    body.replaceChildren();
    if (ex === SLOW) {
      body.append(el('div', { class: 'slow-card' },
        el('div', { class: 'slow-card-icon', 'aria-hidden': 'true' }, '🤔'),
        el('h2', {}, 'רגע, עוצרים לשנייה'),
        el('p', {}, 'נראה שהתשובות האחרונות היו ניחוש. ניחוש לא מלמד, וגם לא נותן נקודות.'),
        el('p', {}, teachCard ? 'נקרא שוב את ההסבר, ואז כל שאלה תחכה כמה שניות כדי שיהיה זמן לקרוא ולחשוב.' : 'מעכשיו כל שאלה תחכה כמה שניות כדי שיהיה זמן לקרוא ולחשוב.')));
      footer.replaceChildren(checkBtn);
      checkBtn.textContent = 'הבנתי, לאט ובזהירות';
      checkBtn.disabled = false;
      checkBtn.onclick = () => next();
      return;
    }
    checkBtn.textContent = 'בדיקה';
    checkBtn.disabled = true;
    let handled = false;
    let retried = false;
    const shownAt = Date.now();
    shownCount++;
    taps = [];
    tapStart = shownAt;
    let firstLogged = false;
    const log = (outcome, given) => {
      if (!firstLogged && outcome !== 'skipped') { firstLogged = true; noteGuess(ex, outcome, Date.now() - shownAt); }
      return logRaw(outcome, given);
    };
    const logRaw = (outcome, given) => logAttempt({
      lessonId, exercise: ex, outcome, ms: Date.now() - shownAt,
      given: given == null ? null : String(given), expected: ex.answer ?? null,
      taps: taps.slice(), pos: shownCount, lessonSec: Math.round((shownAt - started) / 1000), sid: session?.rec.id,
    });

    closePop();
    // Think lessons show their teach cards as concept cards, one line at a time.
    const render = lesson.course && ex.type === 'teach' ? renderConcept : rendererFor(ex);
    const api = render(body, ex, {
      gloss: (text) => glossify(text, lesson.new_words),
      track: (k, v) => record(k, v),
      voiceTyping,
      // A video seen before can be skimmed; on a first viewing it has to really play.
      seen: repeat !== 'new',
      learnerId: profile?.id,
      setReady: (ok) => { checkBtn.disabled = !ok; },
      finish: (clean) => {
        handled = true;
        log(clean ? 'correct' : 'retry');
        showFeedback(ex, clean ? 'correct' : 'correct-after-tries', null);
      },
      // Speaking can be paused ("can't talk now"): drop every speaking exercise
      // left in this lesson without counting it as a mistake.
      skip: () => {
        log('skipped');
        const before = queue.length;
        for (let i = queue.length - 1; i >= 0; i--) if (queue[i].type === 'speak') queue.splice(i, 1);
        total -= 1 + (before - queue.length);
        next();
      },
    });

    // Slow mode: the question can't be answered in its first seconds.
    if (slow && !api.info) {
      body.classList.add('hold');
      setTimeout(() => body.classList.remove('hold'), 3000);
    }

    // Explanation cards: nothing to check, just move on.
    // A cartoon (story / video) holds the button until it has played to the end.
    // A concept card reveals one more line per tap (api.pending) before it lets go.
    if (api.info) {
      const label = () => { checkBtn.textContent = api.pending?.() ? 'המשך' : api.nextLabel || 'הבנתי, ממשיכים'; };
      label();
      checkBtn.disabled = !!api.gated && !api.ready?.();
      checkBtn.onclick = () => { if (api.pending?.()) { api.advance(); label(); return; } solved++; next(); };
      return;
    }

    checkBtn.onclick = () => {
      if (handled) return;
      if (api.selfChecking) return;
      handled = true;
      const given = api.getAnswer();
      // Math and logic exercises check themselves (numbers, fractions, positions).
      if (api.check) {
        const right = api.check();
        log(right ? 'correct' : 'wrong', given);
        if (right) { showFeedback(ex, retried ? 'correct-after-tries' : 'correct', api.expectedText()); return; }
        mistakes.add(ex.id);
        // One more go before the answer is shown: the exercise stays as it is, so the learner can fix it.
        const reveal = () => { again(ex); body.classList.add('revealed'); api.reveal?.(); showFeedback(ex, 'wrong', api.expectedText()); };
        if (!retried) {
          retried = true;
          showRetry(ex, () => {
            handled = false; footer.replaceChildren(checkBtn); footer.className = 'lesson-footer';
            // A wrong choice stays greyed out with ✗, so the next pick is a different one.
            body.querySelectorAll('.choice-card.selected').forEach((c) => { c.classList.remove('selected'); c.classList.add('was-wrong'); c.disabled = true; });
          }, reveal);
          return;
        }
        reveal();
        return;
      }
      const { result, expected } = checkAnswer(given, ex.answer, ex.alternatives || [], { allowTypos: !!api.allowTypos });
      log(result === 'wrong' ? 'wrong' : result === 'typo' ? 'typo' : 'correct', given);
      if (result === 'wrong') {
        mistakes.add(ex.id);
        again(ex);
      }
      const englishOut = ex.type === 'translate_en_he' ? ex.prompt
        : ex.type === 'listen_translate' ? (ex.lang === 'en' ? ex.audio_text : expected)
        : ex.type === 'fill_blank' ? api.fullSentence() : expected;
      if (result !== 'wrong' && englishOut && getSettings().autoplay && !['choose', 'read', 'pick', 'spell'].includes(ex.type)) speak(englishOut);
      // Grammar explanation for English answers that are wrong for a grammar reason.
      const grammarNote = result === 'wrong' && !answerIsHebrew(ex) && !['choose', 'fill_blank', 'read', 'pick', 'spell'].includes(ex.type)
        ? diagnose(api.getAnswer(), expected) : null;
      showFeedback(ex, result, expected, grammarNote);
    };
  }

  // A wrong answer on a think exercise: a nudge (and the hint, if there is one), then "try again".
  function showRetry(ex, again, reveal) {
    const sheet = el('div', { class: 'feedback bad retry' },
      el('div', { class: 'feedback-title' }, '💪 ', 'לא בדיוק'),
      el('div', { class: 'feedback-explain' }, ex.hint_he ? ['💡 ', ...mixed(ex.hint_he)] : 'אפשר לנסות שוב, או לראות את הפתרון.'));
    const tryBtn = el('button', { class: 'btn primary wide', type: 'button', onclick: again }, '🔁 נסו שוב');
    const showBtn = el('button', { class: 'btn wide', type: 'button', onclick: reveal }, '👀 הראו לי');
    footer.replaceChildren(...[guessFlag(), sheet, el('div', { class: 'retry-row' }, tryBtn, showBtn)].filter(Boolean));
    footer.className = 'lesson-footer bad';
  }

  // Splits an explanation into short steps of one or two sentences.
  const pageSentences = (text) => {
    const parts = String(text).match(/[^.!?]+[.!?]*\s*/g) || [String(text)];
    if (text.length < 90 || parts.length < 2) return [String(text).trim()];
    const steps = [];
    for (const part of parts) {
      const last = steps[steps.length - 1];
      if (last && (last + part).length <= 90) steps[steps.length - 1] = last + part;
      else steps.push(part);
    }
    return steps.map((x) => x.trim()).filter(Boolean);
  };

  const PRAISE = ['מעולה!', 'כל הכבוד!', 'בדיוק!', 'יפה מאוד!', 'נכון!'];
  const sparkles = () => el('div', { class: 'sparkles', 'aria-hidden': 'true' }, Array.from({ length: 14 }, (_, i) =>
    el('i', { style: `--i: ${i}; --l: ${Math.round(4 + Math.random() * 92)}%; --d: ${Math.round(Math.random() * 180)}ms; --h: ${Math.round(Math.random() * 360)}` })));

  function showFeedback(ex, result, expected, grammarNote = null) {
    const ok = result !== 'wrong';
    if (ok) solved++;
    if (result === 'correct-after-tries') mistakes.add(ex.id);
    setProgress();
    const think = THINK_TYPES.has(ex.type);
    const title = result === 'wrong' ? 'לא בדיוק' : result === 'typo' ? 'כמעט! שימו לב לאיות'
      : think ? PRAISE[Math.floor(Math.random() * PRAISE.length)] : 'מעולה!';
    // The explanation can be read aloud when the device has a Hebrew voice.
    const readBtn = (text) => (text && canSpeakLang('he-IL') ? el('button', {
      class: 'speaker small read-explain', type: 'button', 'aria-label': 'הקראת ההסבר',
      onclick: () => speakSequence([{ text, lang: 'he-IL' }]),
    }, '🔊') : null);
    // Think track: the explanation opens on demand ("למה?"), a sentence or two at a time, with read-aloud.
    const why = (text) => {
      const steps = pageSentences(text);
      let at = 0;
      const page = el('div', { class: 'why-text' });
      const dots = el('span', { class: 'why-dots' });
      const nextBtn = el('button', { class: 'btn small why-next', type: 'button' }, 'הבא ←');
      const show = () => {
        page.replaceChildren(...[...mixed(steps[at]), readBtn(steps[at])].filter(Boolean));
        dots.textContent = steps.length > 1 ? `${at + 1}/${steps.length}` : '';
        nextBtn.hidden = at >= steps.length - 1;
      };
      nextBtn.addEventListener('click', () => { at++; show(); });
      const box = el('div', { class: 'why-box', hidden: true }, page, steps.length > 1 ? el('div', { class: 'why-nav' }, dots, nextBtn) : null);
      const btn = el('button', { class: 'why-btn', type: 'button', onclick: () => { btn.hidden = true; box.hidden = false; show(); record('why', ''); } }, '🤔 למה?');
      return el('div', { class: 'why' }, btn, box);
    };
    if (ok) body.classList.add('solved');
    if (think) combo = result === 'correct' ? combo + 1 : result === 'wrong' ? 0 : combo;
    const sheet = el('div', { class: `feedback ${ok ? 'good' : 'bad'}` },
      ok ? sparkles() : null,
      el('div', { class: 'feedback-title' }, think ? (ok ? '🎉 ' : '🤔 ') : ok ? '✔ ' : '✘ ', title,
        think && combo >= 3 ? el('span', { class: 'combo' }, `${combo} ברצף! 🔥`) : null),
      (result === 'wrong' || result === 'typo') && expected
        ? el('div', { class: 'feedback-answer' }, 'התשובה הנכונה: ',
            el('span', { dir: THINK_TYPES.has(ex.type) ? 'auto' : answerIsHebrew(ex) ? 'rtl' : 'ltr' }, ...(THINK_TYPES.has(ex.type) ? txt(expected) : [expected])))
        : null,
      ex.type === 'listen_translate' && result !== 'correct'
        ? el('div', { class: 'feedback-explain' }, 'נאמר: ', el('span', { dir: ex.lang === 'he' ? 'rtl' : 'ltr' }, ex.audio_text))
        : null,
      grammarNote ? el('div', { class: 'feedback-explain grammar' }, '📘 ', ...mixed(grammarNote))
        : think && ex.explain_he ? why(ex.explain_he)
        : ex.explain_he && result !== 'correct' ? el('div', { class: 'feedback-explain grammar' }, '📘 ', ...mixed(ex.explain_he), readBtn(ex.explain_he))
          : ex.explain_he ? el('div', { class: 'feedback-explain' }, ...mixed(ex.explain_he), readBtn(ex.explain_he)) : null);
    footer.replaceChildren(...[guessFlag(), sheet, checkBtn].filter(Boolean));
    footer.className = `lesson-footer ${ok ? 'good' : 'bad'}`;
    checkBtn.disabled = false;
    checkBtn.textContent = 'המשך';
    checkBtn.onclick = () => { footer.replaceChildren(checkBtn); next(); };
  }

  async function finishLesson() {
    const durationS = Math.round((Date.now() - started) / 1000);
    const accuracy = Math.round(((total - mistakes.size) / total) * 100);
    const prevBest = Number(prev?.best_accuracy) || 0;
    const guessy = guessyRound(guesses, total);
    const fullXp = roundXp(repeat, xpForLesson({ mistakes: mistakes.size, total }), accuracy, prevBest);
    const xp = guessy ? Math.floor(fullXp / 2) : fullXp;
    const activeMin = session ? Math.round(session.activeMs / 60000) : null;
    // Wall time can run for hours when a lesson is left open; reports use the active time.
    const activeS = session ? Math.round(session.activeMs / 1000) : null;
    markFinished();
    endSession(); // saves the lesson's time now, so the round sees it on the next screen
    const streakInfo = await saveLessonResult({ lessonId, xp, accuracy, durationS, activeS, mistakes: [...mistakes], repeat, guessy });
    await updateThinkLevel(lesson, lessonId).catch(() => {});
    // The concept cards' titles make the "what we learned" recap on the complete screen.
    const concepts = lesson.course ? exercises.filter((ex) => ex.type === 'teach' && ex.title_he).map((ex) => ex.title_he) : [];
    nav('complete', { xp, accuracy, durationS: activeS ?? durationS, ...streakInfo, lessonTitle: lesson.title_he, lessonId, course: lesson.course || null, concepts, repeat, prevBest, guessy, guesses, activeMin, fullXp, passMark: pass || null, track: lesson.track || null });
  }

  // Think courses: three strong rounds in a row raise the course's level, three weak ones lower it.
  async function updateThinkLevel(l, id) {
    const think = await loadThink();
    const course = (think.courses || []).find((c) => c.id === l.course || `tp-${c.id}` === id);
    if (!course || !profile) return;
    const accs = await accuraciesIn([...course.units.flatMap((u) => u.lessons), `tp-${course.id}`]);
    const fresh = await getProfile();
    const entry = nextAutoLevel(course, fresh, accs, autoLevel);
    if (!entry) return;
    fresh.think_auto = { ...(fresh.think_auto || {}), [course.id]: entry };
    await updateProfile(fresh);
  }

  next();
}
