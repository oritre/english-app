import { mixed, el } from '../util.js';
import { loadThink, loadKnow, loadParasha } from '../course.js';
import { requiredLessons } from '../thinkLogic.js';
import { WEAK, MASTERED } from '../learnRules.js';
import { roundNow, isLocked } from '../rotation.js';
import { roundCard } from './round.js';
import { subjectOf } from '../insights.js';
import { focusNow } from '../focus.js';

// Confetti for the lesson-complete screen: a handful of coloured bits that fall once (CSS does the motion).
const confetti = (n = 24) => el('div', { class: 'confetti', 'aria-hidden': 'true' }, Array.from({ length: n }, (_, i) =>
  el('i', { style: `--l: ${Math.round((i / n) * 100 + Math.random() * 4)}%; --d: ${Math.round(Math.random() * 600)}ms; --h: ${Math.round(Math.random() * 360)}; --r: ${Math.round(Math.random() * 360)}deg` })));

// The "what counted" card: XP, learning time and mastery for this round, each with its reason.
function scoreCard(p) {
  const rows = [];
  const add = (tone, icon, text) => rows.push(el('li', { class: `score-row ${tone}` }, el('span', { class: 'score-icon', 'aria-hidden': 'true' }, icon), el('span', {}, text)));
  if (p.repeat === 'mastered') add('neutral', '⭐', 'לא קיבלת XP: כבר שלטת בשיעור הזה, וחזרה עליו לא נותנת נקודות. נקודות מקבלים על שיעור חדש.');
  else if (p.guessy) add('warn', '⭐', `קיבלת רק חצי XP (\u200E+${p.xp} במקום \u200E+${p.fullXp}), כי היו ${p.guesses} ניחושים.`);
  else if (p.repeat && p.repeat !== 'new' && p.accuracy > p.prevBest) add('good', '📈', `שיפור! מ־${p.prevBest}% ל־${p.accuracy}%, ולכן קיבלת XP מלא.`);
  else if (p.repeat && p.repeat !== 'new') add('neutral', '⭐', `חצי XP: חזרת על שיעור בלי לשפר את הציון (הכי טוב שלך: ${p.prevBest}%).`);
  else if (p.xp != null) add('good', '⭐', `\u200E+${p.xp} XP על שיעור חדש.`);
  if (p.repeat === 'mastered') add('neutral', '⏱️', 'הזמן הזה לא נספר כזמן למידה, כי זו חזרה על משהו שכבר יודעים.');
  else if (p.activeMin >= 1) add('good', '⏱️', `${p.activeMin} דקות נספרו לך כזמן למידה.`);
  if (p.guessy) add('warn', '🎲', 'בגלל הניחושים השיעור לא נחשב כידוע. כדאי לחזור עליו לאט, ואז הוא ייחשב.');
  else if (p.guesses > 0) add('warn', '🎲', p.guesses === 1 ? 'היה ניחוש אחד. ניחוש לא מלמד, אז כדאי לקרוא כל שאלה עד הסוף.' : `היו ${p.guesses} ניחושים. ניחוש לא מלמד, אז כדאי לקרוא כל שאלה עד הסוף.`);
  // A focus-track lesson (js/focus.js) opens the next one only from its pass mark.
  if (p.passMark && !p.guessy) {
    if (p.accuracy >= p.passMark) add('good', '🏅', `עברת! עוברים מ־${p.passMark}, וקיבלת ${p.accuracy}. השיעור הבא במסלול נפתח.`);
    else add('neutral', '💪', `כמעט! עוברים מ־${p.passMark}, והפעם יצא ${p.accuracy}. עוד סיבוב, והשיעור הבא נפתח.`);
  } else if (!p.guessy && p.repeat !== 'mastered') {
    if (p.accuracy >= MASTERED) add('good', '✅', 'השיעור נחשב אצלך כשולט (90% ומעלה).');
    else if (p.accuracy >= WEAK) add('neutral', '👍', `השיעור עבר (${p.accuracy}%). מ־90% ומעלה הוא נחשב שליטה.`);
  }
  return rows.length ? el('div', { class: 'score-card' }, el('div', { class: 'score-head' }, '📋 מה נחשב בשיעור הזה'), el('ul', { class: 'score-list' }, rows)) : null;
}

export async function renderComplete(root, nav, p) {
  const { leagueView, getProfile, updateProfile, doneLessonIds } = await import('../progress.js');
  const league = await leagueView();
  const mins = Math.floor(p.durationS / 60);
  const secs = String(p.durationS % 60).padStart(2, '0');
  const streakUp = p.streakAfter > p.streakBefore;

  // The round: if this lesson used up the subject's minutes, the way on is another subject.
  let roundRow = null;
  try {
    const profile = await getProfile();
    const round = await roundNow(profile);
    if (isLocked(round, p.lessonId)) {
      roundRow = roundCard(round, subjectOf(p.lessonId), async (id) => { const fresh = await getProfile(); fresh.subject = id; await updateProfile(fresh); nav('path'); });
    }
  } catch { roundRow = null; }

  // After a think lesson: straight on to the next lesson of the course, or to the catalog when the course is done.
  let nextRow = null;
  if (p.course) {
    try {
      const [thinkData, know, parasha, done, profile] = await Promise.all([loadThink(), loadKnow(), loadParasha(), doneLessonIds(), getProfile()]);
      // The lesson's course is in one of the two catalogs; general knowledge has no practice rounds.
      const subject = (know.courses || []).some((c) => c.id === p.course) ? 'know'
        : (parasha.courses || []).some((c) => c.id === p.course) ? 'parasha' : 'think';
      const think = subject === 'know' ? know : subject === 'parasha' ? parasha : thinkData;
      const course = (think.courses || []).find((c) => c.id === p.course);
      const ids = !course ? [] : subject === 'think' ? requiredLessons(course, profile) : course.units.flatMap((u) => u.lessons);
      const next = ids.find((id) => !done.includes(id));
      const titles = think.lesson_titles || {};
      const goCatalog = async () => { Object.assign(profile, { subject, [`${subject}_course`]: null }); await updateProfile(profile); nav('path'); };
      const goNext = async () => { Object.assign(profile, { subject, [`${subject}_course`]: course.id, [`${subject}_last`]: course.id }); await updateProfile(profile); nav('lesson', { lessonId: next }); };
      if (course) {
        nextRow = el('div', { class: 'next-up', style: `--course: ${course.color}` },
          next
            ? el('button', { class: 'next-lesson', type: 'button', onclick: goNext },
              el('span', { class: 'next-icon' }, course.icon),
              el('span', { class: 'next-text' }, el('span', { class: 'next-kicker' }, 'השיעור הבא'), el('span', { class: 'next-title' }, ...mixed(titles[next] || ''))),
              el('span', { class: 'next-arrow' }, '←'))
            : subject !== 'think' ? el('div', { class: 'next-lesson done-course' },
              el('span', { class: 'next-icon' }, '🏆'),
              el('span', { class: 'next-text' }, el('span', { class: 'next-kicker' }, `סיימת את "${course.title_he}"!`), el('span', { class: 'next-title' }, 'אפשר לבחור נושא חדש')))
            : el('button', { class: 'next-lesson', type: 'button', onclick: () => nav('lesson', { lessonId: `tp-${course.id}` }) },
              el('span', { class: 'next-icon' }, p.lessonId?.startsWith('tp-') ? '🔁' : '🏆'),
              el('span', { class: 'next-text' }, el('span', { class: 'next-kicker' }, p.lessonId?.startsWith('tp-') ? 'עוד סיבוב?' : `סיימת את "${course.title_he}"!`), el('span', { class: 'next-title' }, 'תרגול עם שאלות חדשות')),
              el('span', { class: 'next-arrow' }, '←')),
          el('button', { class: 'btn ghost', type: 'button', onclick: goCatalog }, next ? 'לכל הקורסים' : '🧭 לבחור קורס חדש'));
      }
    } catch { nextRow = null; }
  }

  // After a focus-track lesson: on to the track's next lesson, or another round of this one.
  let trackRow = null;
  if (p.track) {
    try {
      const focus = await focusNow(await getProfile());
      if (focus?.complete && p.lessonId === focus.track.units.at(-1).lessons.at(-1) && p.accuracy >= (p.passMark || 0)) {
        trackRow = el('div', { class: 'next-up', style: '--course: #e0a100' }, el('div', { class: 'next-lesson done-course' },
          el('span', { class: 'next-icon' }, '🏆'),
          el('span', { class: 'next-text' }, el('span', { class: 'next-kicker' }, `עברת את מבחן האלופים!`), el('span', { class: 'next-title' }, 'כל 26 האותיות, גדולות וקטנות. ממשיכים הלאה במסלול'))));
      } else if (focus?.current) {
        const again = focus.current === p.lessonId;
        trackRow = el('div', { class: 'next-up', style: '--course: #e0a100' },
          el('button', { class: 'next-lesson', type: 'button', onclick: () => nav('lesson', { lessonId: focus.current }) },
            el('span', { class: 'next-icon' }, again ? '↻' : focus.track.icon),
            el('span', { class: 'next-text' }, el('span', { class: 'next-kicker' }, again ? 'עוד סיבוב' : 'השיעור הבא'),
              el('span', { class: 'next-title' }, ...mixed((await (await import('../course.js')).loadCourse()).lesson_titles?.[focus.current] || ''))),
            el('span', { class: 'next-arrow' }, '←')));
      }
    } catch { trackRow = null; }
  }

  // Short full-screen beats first (XP flying in, then the streak), one "המשך" each, then the summary.
  const stars = () => el('span', { class: 'stars', 'aria-hidden': 'true' }, Array.from({ length: 8 }, (_, i) => {
    const a = (i / 8) * Math.PI * 2;
    return el('i', { style: `--dx: ${Math.round(Math.cos(a) * 90)}px; --dy: ${Math.round(Math.sin(a) * 70)}px; --d: ${i * 40}ms` }, '⭐');
  }));
  // A replay of a mastered lesson goes straight to the summary: nothing to celebrate there.
  const beats = [
    p.repeat === 'mastered' ? null : () => el('div', { class: 'screen complete beat' },
      el('div', { class: 'beat-big' }, p.guessy ? '🤔' : p.accuracy === 100 ? '🏆' : '🎉'),
      el('h1', {}, p.guessy ? 'סיימת, אבל היו ניחושים' : p.accuracy === 100 ? 'שיעור מושלם!' : 'סיימתם את השיעור!'),
      el('div', { class: 'xp-fly', dir: 'ltr' }, `+${p.xp} XP`, stars()),
      el('p', {}, ...mixed(p.lessonTitle))),
    streakUp ? () => el('div', { class: 'screen complete beat' },
      el('div', { class: 'streak-fire' }, '🔥'),
      el('h1', {}, `רצף של ${p.streakAfter} ${p.streakAfter === 1 ? 'יום' : 'ימים'}!`),
      el('p', {}, p.streakAfter === 1 ? 'התחלתם רצף. מחר שוב?' : 'כל יום שלומדים, הרצף גדל.')) : null,
  ].filter(Boolean);
  let at = 0;
  const showBeat = () => {
    if (at >= beats.length) return showSummary();
    const view = beats[at++]();
    view.append(el('button', { class: 'btn primary wide', type: 'button', onclick: showBeat }, 'המשך'));
    root.replaceChildren(view);
    window.scrollTo(0, 0);
  };
  showBeat();

  function showSummary() {
  root.replaceChildren(el('div', { class: 'screen complete' },
    confetti(),
    el('div', { class: 'celebrate' }, p.accuracy === 100 ? '🏆' : '🎉'),
    el('h1', {}, p.accuracy === 100 ? 'שיעור מושלם!' : 'סיימתם את השיעור!'),
    el('p', { class: 'muted' }, ...mixed(p.lessonTitle)),
    el('div', { class: 'result-cards' },
      el('div', { class: 'result xp' }, el('div', { class: 'label' }, 'XP'), el('div', { class: 'value', dir: 'ltr' }, `+${p.xp}`)),
      el('div', { class: 'result acc' }, el('div', { class: 'label' }, 'דיוק'), el('div', { class: 'value' }, `${p.accuracy}%`)),
      el('div', { class: 'result time' }, el('div', { class: 'label' }, 'זמן'), el('div', { class: 'value', dir: 'ltr' }, `${mins}:${secs}`))),
    streakUp ? el('div', { class: 'streak-banner' }, `🔥 רצף של ${p.streakAfter} ${p.streakAfter === 1 ? 'יום' : 'ימים'}!`) : null,
    league.myRow ? el('button', { class: 'league-note', type: 'button', onclick: () => nav('league') },
      `${league.tier.icon} מקום ${league.myRow.rank} בליגת ${league.tier.name}`) : null,
    p.goalMetNow ? el('p', { class: 'goal-met' }, 'עמדתם ביעד היומי ✔') : null,
    // What counted and what didn't, and why, so the kid understands the rules.
    scoreCard(p),
    !roundRow && !trackRow && p.accuracy < WEAK && !String(p.lessonId).startsWith('tp-') && !String(p.lessonId).startsWith('coach') ? el('div', { class: 'retry-row' },
      el('p', {}, '↻ השיעור הזה מסומן במסלול "לחזק". כשחוזרים עליו ומשתפרים, מקבלים שוב XP.'),
      el('button', { class: 'btn', type: 'button', onclick: () => nav('lesson', { lessonId: p.lessonId }) }, 'לנסות שוב עכשיו')) : null,
    // Think lessons: a recap of the ideas the lesson taught (the concept cards' titles).
    p.concepts?.length ? el('div', { class: 'recap' },
      el('div', { class: 'recap-head' }, '📚 מה למדנו'),
      el('ul', { class: 'recap-list' }, p.concepts.map((t) => el('li', {}, el('span', { class: 'recap-check' }, '✓'), ...mixed(t))))) : null,
    roundRow || nextRow || trackRow,
    el('button', { class: `btn ${nextRow || roundRow || trackRow ? '' : 'primary'} wide`, type: 'button', onclick: () => nav('path') }, nextRow || trackRow ? 'חזרה למסלול' : 'המשך')));
  }
}
