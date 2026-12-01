"""ABC mastery track ("אלופי האותיות"), asked for by ori on 2026-11-28 for Re'i (grade 3).

Re'i went through the ABC starter units (tools/starter_content.py) but her/his
log shows the letters are not solid: about half right on b, d, n, p, s, g, and
the confusions s/a, b/d, b/p, p/n, r/h, g/k, l/f. ori wants a week on the
letters only, from the start, until they are fully mastered: every letter by
name, sound, capital and small, and above all b and d never mixed up.

The track:
  1. A short opening game that finds which letters are already known.
     A group whose letters were all right there makes its teaching lesson
     optional (its small quiz still has to be passed).
  2. Six letter groups, each a teaching lesson with explanation cards, then a
     small quiz after every two groups and a bigger checkpoint test.
     b and d are taught far apart (groups 4 and 6), each with its own trick.
  3. A "twins" unit on b d p q: bed, bat-and-ball / drum-and-stick, the
     two fists, words with a missing first letter, then a strict quiz.
  4. The whole alphabet in order, and the final champion test.

A lesson counts as passed only from its pass mark (`PASS`). While the track is
on (profile.focus.track = 'abc', a weekly-review field), the learner sees only
this track; everything opens again when the final test is passed. Hear-and-tap
only, no typing; every instruction is in Hebrew and read aloud, addressed in
the plural like the rest of the ABC track. Letter names are played as
"letter B" so that every voice says the name and not the word "a".
"""

# name in Hebrew letters, the sound as a Hebrew letter, example words (word, emoji, Hebrew)
LETTERS = {
    'a': ('אֵיי', 'אַ, כמו בהתחלה של apple', [('apple', '🍎', 'תפוח'), ('ant', '🐜', 'נמלה')]),
    'b': ('בִּי', 'בּ', [('ball', '⚽', 'כדור'), ('bed', '🛏️', 'מיטה'), ('banana', '🍌', 'בננה')]),
    'c': ('סִי', 'ק, כמו בהתחלה של cat', [('cat', '🐱', 'חתול'), ('car', '🚗', 'מכונית'), ('cake', '🎂', 'עוגה')]),
    'd': ('דִּי', 'ד', [('dog', '🐶', 'כלב'), ('duck', '🦆', 'ברווז'), ('door', '🚪', 'דלת')]),
    'e': ('אִי', 'אֶ, כמו בהתחלה של egg', [('egg', '🥚', 'ביצה'), ('elephant', '🐘', 'פיל')]),
    'f': ('אֶף', 'פ (בלי דגש)', [('fish', '🐟', 'דג'), ('fork', '🍴', 'מזלג')]),
    'g': ('גִ\'י', 'ג, כמו בהתחלה של goat', [('goat', '🐐', 'עז'), ('gift', '🎁', 'מתנה')]),
    'h': ('אֵייץ\'', 'ה', [('hat', '🎩', 'כובע'), ('house', '🏠', 'בית'), ('hand', '✋', 'יד')]),
    'i': ('אַיי', 'אִ, כמו בהתחלה של insect', [('insect', '🐞', 'חרק'), ('ink', '🖋️', 'דיו')]),
    'j': ('גֵ\'יי', 'ג\'', [('juice', '🧃', 'מיץ'), ('jar', '🫙', 'צנצנת')]),
    'k': ('קֵיי', 'ק', [('kite', '🪁', 'עפיפון'), ('key', '🔑', 'מפתח')]),
    'l': ('אֶל', 'ל', [('lion', '🦁', 'אריה'), ('leaf', '🍃', 'עלה'), ('lemon', '🍋', 'לימון')]),
    'm': ('אֶם', 'מ', [('moon', '🌙', 'ירח'), ('milk', '🥛', 'חלב')]),
    'n': ('אֶן', 'נ', [('nest', '🪺', 'קן'), ('nose', '👃', 'אף')]),
    'o': ('אוֹ', 'אוֹ, כמו בהתחלה של octopus', [('octopus', '🐙', 'תמנון'), ('ox', '🐂', 'שור')]),
    'p': ('פִּי', 'פּ (עם דגש)', [('pen', '🖊️', 'עט'), ('pear', '🍐', 'אגס'), ('pizza', '🍕', 'פיצה')]),
    'q': ('קְיוּ', 'קוו, וכמעט תמיד באה אחריה u', [('queen', '👑', 'מלכה'), ('quiet', '🤫', 'שקט')]),
    'r': ('אַר', 'ר', [('rain', '🌧️', 'גשם'), ('ring', '💍', 'טבעת'), ('rose', '🌹', 'ורד')]),
    's': ('אֶס', 'ס', [('sun', '☀️', 'שמש'), ('sock', '🧦', 'גרב')]),
    't': ('טִי', 'ט', [('tree', '🌳', 'עץ'), ('tent', '⛺', 'אוהל')]),
    'u': ('יוּ', 'אַ קצרה, כמו בהתחלה של up', [('umbrella', '☂️', 'מטרייה'), ('up', '⬆️', 'למעלה')]),
    'v': ('וִי', 'ו, כמו בהתחלה של van', [('van', '🚐', 'טנדר'), ('violin', '🎻', 'כינור')]),
    'w': ('דַּאבֶּל יוּ', 'וו, שפתיים עגולות כמו בנשיקה קטנה', [('water', '💧', 'מים'), ('watch', '⌚', 'שעון'), ('window', '🪟', 'חלון')]),
    'x': ('אֶקְס', 'קס, בדרך כלל בסוף מילה', [('box', '📦', 'קופסה'), ('fox', '🦊', 'שועל'), ('six', '6️⃣', 'שש')]),
    'y': ('וַאי', 'י, כמו בהתחלה של yellow', [('yellow', '🟡', 'צהוב'), ('yo-yo', '🪀', 'יו־יו')]),
    'z': ('זִי', 'ז', [('zebra', '🦓', 'זברה'), ('zero', '0️⃣', 'אפס')]),
}

# A small tip for letters that are easy to mix up (from Re'i's log), shown on its card.
TIPS = {
    'a': 'a קטנה: עיגול, ומימין לו קו קטן. לא להתבלבל עם s, שהיא נחש מתפתל.',
    's': 's נראית כמו נחש מתפתל, וגם נשמעת כמו נחש: ססס.',
    'h': 'h: קו גבוה וגשר אחד. n היא בלי הקו הגבוה, רק גשר.',
    'n': 'n: גשר אחד, נמוך. h היא אותו גשר עם קו גבוה בצד שמאל. m היא שני גשרים.',
    'm': 'm: שני גשרים, כמו שני הרים. n היא רק גשר אחד.',
    'r': 'r: קו קטן וענף שמתחיל לצאת. h היא עם קו גבוה וגשר שלם.',
    'l': 'l: רק קו ישר וגבוה. f היא עם כובע מעוקל וקו באמצע.',
    'f': 'f: קו גבוה עם כובע מעוקל למעלה וקו קטן באמצע.',
    'g': 'g: עיגול עם זנב שיורד למטה ומתעקם. k היא קו ישר עם שתי ידיים.',
    'k': 'k: קו גבוה ושתי ידיים פתוחות. שם האות k הוא קֵיי, והצליל שלה ק.',
    'c': 'c: עיגול פתוח מימין, כמו פה שפתוח לאכול.',
    'e': 'e: עיגול קטן עם קו באמצע.',
    'o': 'o: עיגול סגור לגמרי, כמו כדור.',
    'u': 'u: כמו כוס פתוחה למעלה, עם קו קטן מימין.',
    'i': 'i: קו קטן עם נקודה מעליו.',
    'j': 'j: קו שיורד למטה ומתעקם שמאלה, ועם נקודה למעלה.',
    't': 't: קו עם פס חוצה, כמו עמוד.',
    'w': 'w: שני עמקים, כמו שני u צמודים.',
    'v': 'v: עמק אחד מחודד.',
    'y': 'y: כמו v עם זנב שיורד למטה.',
    'x': 'x: שני קווים שנחתכים.',
    'z': 'z: זיגזג, כמו ברק.',
}

BIG_SMALL = {
    'b': 'b קטנה היא כמו B גדולה שאיבדה את הבטן העליונה.',
    'p': 'P גדולה ו־p קטנה נראות אותו דבר, רק ש־p הקטנה יורדת מתחת לשורה.',
    'd': 'D גדולה ו־d קטנה לא דומות. צריך לזכור: d קטנה, קודם העיגול ואז הקו.',
    'q': 'Q גדולה היא עיגול עם זנב קטן. q קטנה היא עיגול וקו שיורד למטה.',
    'a': 'A גדולה כמו גג עם קו באמצע. a קטנה כמו עיגול עם קו קטן.',
    'e': 'E גדולה ישרה עם שלוש ידיים. e קטנה עגולה.',
    'g': 'G גדולה כמו C עם מדף קטן. g קטנה עם זנב למטה.',
    'h': 'H גדולה היא כמו סולם. h קטנה היא כיסא עם גב גבוה.',
    'r': 'R גדולה עם בטן ורגל. r קטנה רק קו וענף.',
    'n': 'N גדולה עם קו באלכסון. n קטנה גשר אחד.',
}


def name_audio(l):
    return f'letter {l.upper()}'


def TEACH(title_he, body_he, examples=(), big=None, narration=None, say_he=None, say=None):
    ex = {'type': 'teach', 'title_he': title_he, 'body_he': list(body_he),
          'examples': [{'en': e, 'emoji': m, 'he': h} for e, m, h in examples]}
    if big:
        ex['big'] = big
    if narration:
        ex['narration'] = narration
    else:
        ex['say_he'] = say_he or ' '.join([title_he, *body_he])
        if say:
            ex['say'] = say
    return ex


def H(t):
    return {'he': t}


def E(t):
    return {'en': t}


def letter_card(l, extra=()):
    name, sound, words = LETTERS[l]
    body = [f'השם של האות: {name}.', f'הצליל שלה: {sound}.']
    if l in BIG_SMALL:
        body.append(BIG_SMALL[l])
    if l in TIPS:
        body.append(TIPS[l])
    body += list(extra)
    first = words[0][0]
    where = 'בסוף של המילה' if l == 'x' else 'בהתחלה של המילה'
    narration = [H('זאת האות'), E(name_audio(l)), H(f'היא נשמעת כמו {sound.split(",")[0]}, כמו {where}'), E(first)]
    if l in TIPS:
        narration.append(H(TIPS[l]))
    return TEACH(f'האות {l.upper()} {l}', body, words, big=f'{l.upper()} {l}', narration=narration)


def _pick(prompt_he, answer, options, audio=None, show=None, group=None, label=str):
    assert answer in options, (answer, options)
    assert len(set(options)) == len(options), options
    ex = {'type': 'pick', 'prompt_he': prompt_he, 'say_he': prompt_he, 'answer': answer,
          'options': [{'label': label(o), 'value': o} for o in options]}
    if audio:
        ex['audio'] = audio
    if show:
        ex['show'] = show
    if group:
        ex['group'] = group
    return ex


def NAME_LOW(l, others, group=None):
    """Hear the letter's name, tap the small letter."""
    return _pick('הקשיבו לשם של האות ובחרו את האות הקטנה', l, [l, *others], audio=name_audio(l), group=group)


def NAME_UP(l, others, group=None):
    """Hear the letter's name, tap the capital letter."""
    return _pick('הקשיבו לשם של האות ובחרו את האות הגדולה', l.upper(), [l.upper(), *[o.upper() for o in others]],
                 audio=name_audio(l), group=group)


def UP_LOW(l, others, group=None):
    """See a capital letter, tap its small letter (no sound: only the eyes)."""
    return _pick('מצאו את האות הקטנה של האות הגדולה', l, [l, *others], show=l.upper(), group=group)


def LOW_UP(l, others, group=None):
    """See a small letter, tap its capital letter."""
    return _pick('מצאו את האות הגדולה של האות הקטנה', l.upper(), [l.upper(), *[o.upper() for o in others]],
                 show=l, group=group)


def FIRST(word, emoji, letters, group=None):
    """See a picture and hear its word, tap the letter it starts with."""
    return _pick('באיזו אות מתחילה המילה?', word[0], letters, audio=word, show=emoji, group=group)


def MISSING(word, emoji, letters):
    """A word with its first letter missing: hear it and fill in (b or d...)."""
    return _pick('איזו אות חסרה? הקשיבו למילה', word[0], letters, audio=word, show=f'{emoji}  _{word[1:]}')


def READ(word, emoji, others):
    """See a picture, tap the written word (it is said only after answering)."""
    return _pick('איזו מילה כתובה פה נכון? קראו לפי הצלילים', word, [word, *others], show=emoji)


def CASES(*letters):
    return {'type': 'match_pairs', 'right': 'en', 'title_he': 'התאימו כל אות גדולה לאות הקטנה שלה',
            'pairs': [[l.upper(), l] for l in letters], 'say': {x: name_audio(l) for l in letters for x in (l, l.upper())}}


# ---------------------------------------------------------------- the opening game
START = [
    TEACH('ברוכים הבאים למסלול אלופי האותיות!', [
        'בשלב הזה הופכים לאלופים בכל 26 האותיות: השם של כל אות, הצליל שלה, האות הגדולה והאות הקטנה.',
        'מתחילים במשחק פתיחה קצר, שמראה אילו אותיות כבר מכירים טוב.',
        'לא נורא לטעות פה. ככה יודעים מה כדאי ללמוד. רק לא לנחש: מסתכלים טוב ובוחרים.'],
        big='🏆', say_he='ברוכים הבאים למסלול אלופי האותיות! מתחילים במשחק פתיחה קצר, שמראה אילו אותיות כבר מכירים טוב. לא נורא לטעות. רק לא לנחש.'),
    UP_LOW('a', ['s', 'o', 'e'], 'g1'), NAME_LOW('s', ['a', 'c', 'z'], 'g1'), UP_LOW('e', ['c', 'o', 'a'], 'g1'), LOW_UP('c', ['o', 'g', 's'], 'g1'),
    UP_LOW('h', ['n', 'k', 'l'], 'g2'), NAME_LOW('t', ['l', 'f', 'i'], 'g2'), LOW_UP('k', ['h', 'x', 'r'], 'g2'), UP_LOW('i', ['l', 'j', 't'], 'g2'),
    UP_LOW('n', ['h', 'm', 'u'], 'g3'), NAME_LOW('r', ['n', 'h', 'v'], 'g3'), LOW_UP('m', ['n', 'w', 'h'], 'g3'), UP_LOW('u', ['n', 'v', 'o'], 'g3'),
    UP_LOW('b', ['d', 'p', 'q'], 'g4'), NAME_LOW('g', ['q', 'k', 'j'], 'g4'), LOW_UP('f', ['t', 'l', 'e'], 'g4'), NAME_LOW('b', ['d', 'p', 'h'], 'g4'),
    UP_LOW('p', ['q', 'b', 'd'], 'g5'), NAME_LOW('w', ['v', 'm', 'y'], 'g5'), LOW_UP('j', ['g', 'i', 'y'], 'g5'), NAME_LOW('v', ['w', 'u', 'y'], 'g5'),
    UP_LOW('d', ['b', 'q', 'p'], 'g6'), NAME_LOW('y', ['v', 'w', 'j'], 'g6'), LOW_UP('x', ['k', 'z', 'y'], 'g6'), NAME_LOW('d', ['b', 'p', 'g'], 'g6'),
    NAME_LOW('q', ['p', 'g', 'd'], 'g6'), LOW_UP('z', ['s', 'x', 'n'], 'g6'),
]


def group_lesson(letters, intro, practice):
    out = [intro]
    for l in letters:
        out.append(letter_card(l))
        out += practice[l]
    out.append(CASES(*letters))
    return out


# ---------------------------------------------------------------- group 1: a c e o s
G1 = group_lesson('aceos', TEACH('האותיות העגולות', [
    'באנגלית לכל אות יש שני פרצופים: אות גדולה ואות קטנה. כמו מ ו־ם בעברית, אותה אות בשתי צורות.',
    'רוב הזמן כותבים באותיות קטנות, ולכן חשוב להכיר אותן הכי טוב.',
    'קוראים וכותבים משמאל לימין. מתחילים מחמש אותיות עגולות: a, c, e, o, s.'],
    [('A a', None, 'אותה אות'), ('S s', None, 'אותה אות')], big='A a',
    say_he='לכל אות באנגלית יש אות גדולה ואות קטנה, כמו מ וּם סופית בעברית. רוב הזמן כותבים באותיות קטנות. מתחילים מחמש אותיות עגולות.'), {
    'a': [FIRST('apple', '🍎', ['a', 's', 'o']), UP_LOW('a', ['o', 'e', 's'])],
    'c': [FIRST('cat', '🐱', ['c', 'o', 'e']), NAME_LOW('c', ['e', 'o', 's'])],
    'e': [UP_LOW('e', ['c', 'a', 'o']), FIRST('egg', '🥚', ['e', 'a', 'c'])],
    'o': [NAME_LOW('o', ['a', 'c', 'e']), LOW_UP('o', ['c', 'a', 'e'])],
    's': [FIRST('sun', '☀️', ['s', 'a', 'c']), UP_LOW('s', ['a', 'c', 'e']), NAME_LOW('a', ['s', 'e', 'o']), NAME_UP('s', ['a', 'c', 'e'])],
})

# ---------------------------------------------------------------- group 2: t i l h k
G2 = group_lesson('tilhk', TEACH('אותיות עם קו גבוה', [
    'עכשיו אותיות שיש להן קו ישר: t, i, l, h, k.',
    'שימו לב לפרטים הקטנים: נקודה למעלה, פס באמצע, גשר או ידיים. הם מה שמבדיל בין האותיות.'],
    big='t i l h k', say_he='עכשיו אותיות שיש להן קו ישר. שימו לב לפרטים הקטנים: נקודה, פס, גשר או ידיים.'), {
    't': [FIRST('tree', '🌳', ['t', 'l', 'i']), UP_LOW('t', ['f', 'l', 'i'])],
    'i': [NAME_LOW('i', ['l', 'j', 'e']), UP_LOW('i', ['l', 'j', 't'])],
    'l': [FIRST('lion', '🦁', ['l', 'f', 't']), LOW_UP('l', ['i', 't', 'f'])],
    'h': [FIRST('house', '🏠', ['h', 'n', 'r']), UP_LOW('h', ['n', 'r', 'k']), NAME_LOW('h', ['n', 'k', 'r'])],
    'k': [FIRST('kite', '🪁', ['k', 'h', 'g']), NAME_LOW('k', ['c', 'h', 'x']), LOW_UP('k', ['h', 'x', 'r'])],
})

# ---------------------------------------------------------------- group 3: n m r u
G3 = group_lesson('nmru', TEACH('גשרים והרים', [
    'n, m, r ו־u קרובות זו לזו: גשר, שני גשרים, ענף וכוס.',
    'מי שמתבלבל בין n ל־h, או בין r ל־h, ילמד פה איך לראות את ההבדל.'],
    big='n m r u', say_he='בשיעור הזה ארבע אותיות קרובות: גשר, שני גשרים, ענף וכוס. נלמד לראות את ההבדל.'), {
    'n': [FIRST('nest', '🪺', ['n', 'h', 'm']), UP_LOW('n', ['h', 'm', 'u']), NAME_LOW('n', ['h', 'm', 'r'])],
    'm': [FIRST('moon', '🌙', ['m', 'n', 'w']), UP_LOW('m', ['n', 'w', 'h'])],
    'r': [FIRST('rain', '🌧️', ['r', 'h', 'n']), NAME_LOW('r', ['h', 'n', 'v']), LOW_UP('r', ['n', 'h', 'p'])],
    'u': [FIRST('umbrella', '☂️', ['u', 'o', 'a']), UP_LOW('u', ['n', 'v', 'w']), LOW_UP('n', ['u', 'h', 'm'])],
})

# ---------------------------------------------------------------- group 4: b f g (b on its own)
BAT_BALL = TEACH('הטריק של b: מחבט וכדור', [
    'b מתחילה במילה bat, מחבט, ובמילה ball, כדור.',
    'כותבים b כמו שמשחקים: קודם המחבט, קו ארוך מלמעלה למטה, ואז הכדור, עיגול מימין למטה.',
    'קודם הקו, אחר כך הבטן: b.'],
    [('bat', '🏏', 'מחבט'), ('ball', '⚽', 'כדור'), ('bed', '🛏️', 'מיטה')], big='| + o = b',
    narration=[H('הטריק של בִּי: קודם המחבט, קו ארוך, ואז הכדור, עיגול למטה מימין. קודם הקו, אחר כך הבטן.'), E('bat, ball')])
G4 = group_lesson('bfg', TEACH('האות b, ועוד שתיים', [
    'בשיעור הזה פוגשים את b. היא אות חשובה מאוד, ויש לה אחות שנראית כמעט כמוה: d. את d נלמד בהמשך, ועכשיו מכירים רק את b, טוב טוב.',
    'וגם שתי אותיות עם זנב או כובע: f ו־g.'],
    big='B b', say_he='בשיעור הזה פוגשים את האות בִּי. מכירים אותה טוב טוב, ואת האחות שלה נלמד בהמשך.'), {
    'b': [BAT_BALL, FIRST('ball', '⚽', ['b', 'p', 'h']), FIRST('banana', '🍌', ['b', 'n', 'p']), UP_LOW('b', ['p', 'h', 'q']),
          NAME_LOW('b', ['p', 'h', 'k']), LOW_UP('b', ['p', 'r', 'h'])],
    'f': [FIRST('fish', '🐟', ['f', 'l', 't']), UP_LOW('f', ['l', 't', 'k'])],
    'g': [FIRST('goat', '🐐', ['g', 'k', 'q']), NAME_LOW('g', ['k', 'j', 'q']), UP_LOW('g', ['q', 'k', 'c'])],
})

# ---------------------------------------------------------------- group 5: p j v w
G5 = group_lesson('pjvw', TEACH('p, ועוד שלוש', [
    'p נשמעת כמו פּ עם דגש. היא יורדת מתחת לשורה, כמו ק בעברית שיורדת למטה.',
    'גם j, v ו־w בשיעור. v ו־w דומות, ושומעים את ההבדל בשפתיים.'],
    big='P p', say_he='בשיעור הזה האות פִּי, שיורדת מתחת לשורה, ועוד שלוש אותיות.'), {
    'p': [TEACH('p יורדת למטה', ['p: הקו יורד למטה מתחת לשורה, והעיגול למעלה מימין.',
                                  'b: הקו עולה למעלה, והעיגול למטה מימין.', 'אותו צד, כיוון הפוך: b עולה, p יורדת.'],
                [('pen', '🖊️', 'עט'), ('ball', '⚽', 'כדור')], big='b p',
                narration=[H('פִּי: הקו יורד למטה. בִּי: הקו עולה למעלה. אותו צד, כיוון הפוך.'), E('pen, ball')]),
          FIRST('pen', '🖊️', ['p', 'b', 'n']), FIRST('pear', '🍐', ['p', 'n', 'b']), UP_LOW('p', ['b', 'n', 'q']), NAME_LOW('p', ['b', 'n', 'q']),
          NAME_LOW('b', ['p', 'n', 'h'])],
    'j': [FIRST('juice', '🧃', ['j', 'g', 'y']), UP_LOW('j', ['i', 'g', 'y'])],
    'v': [FIRST('van', '🚐', ['v', 'w', 'f']), UP_LOW('v', ['w', 'u', 'y'])],
    'w': [FIRST('water', '💧', ['w', 'v', 'm']), NAME_LOW('w', ['v', 'm', 'u']), LOW_UP('w', ['m', 'v', 'n'])],
})

# ---------------------------------------------------------------- group 6: d y x z
DRUM = TEACH('הטריק של d: תוף ומקל', [
    'd מתחילה במילה drum, תוף.',
    'כותבים d כמו שמתופפים: קודם התוף, עיגול, ואז המקל, קו ארוך מימין לתוף.',
    'קודם הבטן, אחר כך הקו: d. ב־b זה הפוך: קודם הקו, אחר כך הבטן.'],
    [('drum', '🥁', 'תוף'), ('dog', '🐶', 'כלב'), ('duck', '🦆', 'ברווז')], big='o + | = d',
    narration=[H('הטריק של דִּי: קודם התוף, עיגול, ואז המקל, קו ארוך מימין. קודם הבטן, אחר כך הקו.'), E('drum, dog')])
G6 = group_lesson('dyxz', TEACH('האות d, האחות של b', [
    'זוכרים את b? היום פוגשים את האחות שלה, d. הן נראות כמו תמונה במראה, ולכן הרבה ילדים מתבלבלים ביניהן בהתחלה.',
    'יש טריק שעוזר להבדיל, ותכף נלמד אותו. וגם שלוש אותיות אחרונות: x, y ו־z.'],
    big='D d', say_he='היום פוגשים את דִּי, האחות של בִּי. הן נראות כמו תמונה במראה, ויש טריק שעוזר להבדיל ביניהן.'), {
    'd': [DRUM, FIRST('dog', '🐶', ['d', 'b', 'g']), FIRST('duck', '🦆', ['d', 'b', 'p']), UP_LOW('d', ['b', 'p', 'q']),
          NAME_LOW('d', ['b', 'p', 'g']), FIRST('ball', '⚽', ['b', 'd', 'p']), LOW_UP('d', ['b', 'p', 'q'])],
    'y': [FIRST('yellow', '🟡', ['y', 'v', 'j']), UP_LOW('y', ['v', 'j', 'g'])],
    'x': [FIRST('box', '📦', ['b', 'd', 'p']), TEACH('x בסוף המילה', ['x נשמעת כמו קס, ובדרך כלל באה בסוף מילה: box, fox, six.'],
                                                [('box', '📦', 'קופסה'), ('fox', '🦊', 'שועל'), ('six', '6️⃣', 'שש')], big='box',
                                                narration=[H('אֶקְס נשמעת כמו קס, בסוף המילה.'), E('box, fox, six')]),
          UP_LOW('x', ['k', 'z', 'y'])],
    'z': [FIRST('zebra', '🦓', ['z', 's', 'x']), NAME_LOW('z', ['s', 'x', 'c'])],
})

# ---------------------------------------------------------------- the twins: b d p q
BED = TEACH('הטריק של המיטה: bed', [
    'כתבו בראש את המילה bed, מיטה. היא נראית כמו מיטה!',
    'b היא הראש של המיטה, בצד שמאל. d היא הרגליים, בצד ימין. ה־e באמצע היא השמיכה.',
    'וזה גם הסדר של הקריאה: מתחילים משמאל ב־b, ומסיימים ב־d.'],
    [('bed', '🛏️', 'מיטה')], big='bed',
    narration=[H('המילה'), E('bed'), H('נראית כמו מיטה. בִּי היא הראש של המיטה, משמאל. דִּי היא הרגליים, מימין.')])
FISTS = TEACH('הטריק של הידיים', [
    'קמצו את שתי הידיים לאגרוף, הרימו את האגודלים למעלה, וצמדו את האגרופים זה לזה.',
    'היד השמאלית עושה b: האגודל הוא הקו, והאגרוף הוא הבטן.',
    'היד הימנית עושה d. ביחד הן עושות מיטה: b בשמאל, d בימין, כמו במילה bed.'],
    [('bed', '👍🛏️👍', 'מיטה')], big='👍 👍',
    narration=[H('קמצו אגרופים והרימו אגודלים. יד שמאל עושה בִּי, יד ימין עושה דִּי. ביחד הן מיטה:'), E('bed')])
BD1 = [
    TEACH('התאומות b ו־d', [
        'עכשיו כשמכירים את b ואת d, מתאמנים להבדיל ביניהן מהר ובלי לטעות.',
        'שני טריקים: המיטה והידיים. בוחרים את הטריק שהכי עוזר.'],
        [('b', None, 'בּ'), ('d', None, 'ד')], big='b d',
        say_he='עכשיו מתאמנים להבדיל בין בִּי לדִּי, מהר ובלי לטעות. יש שני טריקים: המיטה והידיים.'),
    BED,
    UP_LOW('b', ['d']), UP_LOW('d', ['b']), NAME_LOW('d', ['b']), NAME_LOW('b', ['d']),
    FISTS,
    FIRST('bed', '🛏️', ['b', 'd']), FIRST('dog', '🐶', ['d', 'b']), FIRST('ball', '⚽', ['b', 'd']), FIRST('duck', '🦆', ['d', 'b']),
    LOW_UP('d', ['b', 'p']), LOW_UP('b', ['d', 'p']),
    FIRST('door', '🚪', ['d', 'b']), FIRST('banana', '🍌', ['b', 'd']),
    CASES('b', 'd', 'p'),
]
BD2 = [
    TEACH('b ו־d בתוך מילים', [
        'עכשיו מוצאים את b ואת d בתוך מילים.',
        'מקשיבים: בּ או ד? ואז בודקים בעיניים: קודם הקו (b) או קודם הבטן (d)?'],
        [('bad', None, 'רע'), ('dad', '👨', 'אבא'), ('bed', '🛏️', 'מיטה'), ('bug', '🐞', 'חרק')], big='dad',
        say_he='עכשיו מוצאים את בִּי ואת דִּי בתוך מילים. מקשיבים, ואז בודקים בעיניים: קודם הקו, או קודם הבטן?'),
    MISSING('bed', '🛏️', ['b', 'd']), MISSING('dog', '🐶', ['d', 'b']), MISSING('bat', '🏏', ['b', 'd']), MISSING('duck', '🦆', ['d', 'b']),
    READ('bed', '🛏️', ['deb', 'beb']), READ('dog', '🐶', ['bog', 'gob']),
    MISSING('ball', '⚽', ['b', 'd']), MISSING('door', '🚪', ['d', 'b']),
    READ('dad', '👨', ['bab', 'bad']), READ('bus', '🚌', ['dus', 'sub']),
    _pick('כמה פעמים יש b במילה baby?', '2', ['1', '2', '3'], show='baby 👶'),
    _pick('איזו אות מופיעה פעמיים במילה dad?', 'd', ['d', 'b', 'a'], show='dad 👨'),
    MISSING('drum', '🥁', ['d', 'b']), MISSING('bird', '🐦', ['b', 'd']),
]
PQ = [
    TEACH('ארבע התאומות: b d p q', [
        'יש עוד שתי אותיות שדומות ל־b ול־d: p ו־q.',
        'הקו בצד שמאל: b (הקו עולה) ו־p (הקו יורד).',
        'הקו בצד ימין: d (הקו עולה) ו־q (הקו יורד).',
        'ול־q יש חברה קבועה: אחריה באה כמעט תמיד u, כמו במילה queen, מלכה, כמו אסתר המלכה.'],
        [('queen', '👑', 'מלכה'), ('pen', '🖊️', 'עט'), ('ball', '⚽', 'כדור'), ('dog', '🐶', 'כלב')], big='b d p q',
        narration=[H('הקו משמאל: בִּי למעלה, פִּי למטה. הקו מימין: דִּי למעלה, קְיוּ למטה. אחרי קְיוּ באה כמעט תמיד יוּ, כמו ב'), E('queen')]),
    letter_card('q'),
    UP_LOW('q', ['p', 'd', 'b']), UP_LOW('p', ['q', 'b', 'd']), NAME_LOW('q', ['p', 'g', 'd']), NAME_LOW('p', ['q', 'b', 'd']),
    FIRST('queen', '👑', ['q', 'p', 'd']), FIRST('pen', '🖊️', ['p', 'q', 'b']),
    LOW_UP('q', ['p', 'g', 'd']), LOW_UP('p', ['q', 'b', 'd']),
    UP_LOW('b', ['d', 'p', 'q']), UP_LOW('d', ['b', 'q', 'p']),
    NAME_UP('q', ['p', 'o', 'g']),
    CASES('b', 'd', 'p', 'q'),
]

# Look-alike letters (weekly review 2026-12-01): after b d p q, Re'i's log still mixes n/h (5 times),
# n/m (4), t/i (4), u/v, r/n, g/c, k/h and f/t (3 each). One lesson on exactly those pairs, side by side.
ALIKE = [
    TEACH('אותיות שמתבלבלות', [
        'יש עוד כמה אותיות שקל לבלבל. היום מסתכלים עליהן אחת ליד השנייה.',
        'n גשר אחד נמוך. h אותו גשר עם קו גבוה. m שני גשרים. r רק ענף קטן, בלי גשר שלם.',
        'u כוס עגולה עם קו קטן מימין. v עמק מחודד, בלי קו.',
        't עמוד עם פס חוצה. i קו קטן עם נקודה. f קו גבוה עם כובע מעוקל.',
        'g עיגול עם זנב למטה. c עיגול פתוח, בלי זנב. k קו גבוה עם שתי ידיים.'],
        [('nest', '🪺', 'קן'), ('hat', '🎩', 'כובע'), ('moon', '🌙', 'ירח'), ('van', '🚐', 'טנדר')], big='n h m · u v · t i f',
        say_he='יש עוד כמה אותיות שקל לבלבל. היום מסתכלים עליהן אחת ליד השנייה: גשר אחד, גשר עם קו גבוה, ושני גשרים. כוס עגולה ועמק מחודד. עמוד עם פס, וקו קטן עם נקודה.'),
    UP_LOW('n', ['h', 'm', 'r']), UP_LOW('h', ['n', 'k', 'r']), NAME_LOW('m', ['n', 'h', 'w']), NAME_LOW('n', ['m', 'h', 'u']),
    LOW_UP('r', ['n', 'h', 'p']), FIRST('hat', '🎩', ['h', 'n', 'k']), FIRST('nest', '🪺', ['n', 'h', 'm']), FIRST('moon', '🌙', ['m', 'n', 'w']),
    UP_LOW('u', ['v', 'n', 'w']), NAME_LOW('v', ['u', 'w', 'y']), FIRST('van', '🚐', ['v', 'u', 'w']),
    UP_LOW('t', ['i', 'f', 'l']), NAME_LOW('i', ['t', 'l', 'j']), LOW_UP('f', ['t', 'l', 'k']), FIRST('fish', '🐟', ['f', 't', 'l']),
    UP_LOW('g', ['c', 'q', 'k']), NAME_LOW('k', ['h', 'c', 'x']), FIRST('goat', '🐐', ['g', 'c', 'k']),
    CASES('n', 'h', 'm', 'u', 'v'),
]

# ---------------------------------------------------------------- the whole alphabet
ORDER = [
    TEACH('כל 26 האותיות, לפי הסדר', [
        'עכשיו מכירים את כל האותיות! באנגלית יש להן סדר קבוע, כמו א״ב בעברית: A B C D E F G...',
        'לחצו על כל שורה ושמעו את השמות לפי הסדר.'],
        [('A B C D E F G', None, ''), ('H I J K L M N', None, ''), ('O P Q R S T U', None, ''), ('V W X Y Z', None, '')], big='A B C',
        say_he='באנגלית לאותיות יש סדר קבוע, כמו אלף בית. לחצו על כל שורה ושמעו את השמות לפי הסדר.'),
    _pick('איזו אות באה אחרי A B?', 'C', ['C', 'D', 'E'], show='A B _'),
    _pick('איזו אות באה אחרי B C?', 'D', ['D', 'P', 'B'], show='B C _'),
    _pick('איזו אות חסרה?', 'N', ['N', 'H', 'M'], show='L M _ O'),
    _pick('איזו אות חסרה?', 'Q', ['Q', 'G', 'O'], show='O P _ R'),
    _pick('איזו אות חסרה?', 'X', ['X', 'K', 'Z'], show='V W _ Y Z'),
    CASES('a', 's', 'n', 'h', 'r'),
    CASES('g', 'k', 'l', 'f', 'b'),
    CASES('d', 'p', 'q', 'u', 'm'),
    _pick('מה שמה של האות הראשונה?', 'A', ['A', 'S', 'E'], show='A B C'),
    NAME_LOW('a', ['s', 'e', 'o']), NAME_LOW('s', ['a', 'c', 'z']),
    NAME_LOW('h', ['n', 'r', 'k']), NAME_LOW('n', ['h', 'm', 'u']),
]


# ---------------------------------------------------------------- quizzes and tests
def quiz_intro(title, body):
    return TEACH(title, body, big='⭐', say_he=' '.join([title, *body]))


Q1 = [
    quiz_intro('בוחן קטן: a c e o s, t i l h k', ['עשר שאלות קצרות על מה שלמדנו. מסתכלים טוב, לא ממהרים.']),
    UP_LOW('a', ['s', 'o', 'e']), NAME_LOW('s', ['a', 'c', 'e']), UP_LOW('e', ['c', 'o', 'a']), LOW_UP('c', ['o', 'e', 'g']),
    NAME_LOW('o', ['a', 'c', 'e']), UP_LOW('h', ['n', 'k', 'l']), NAME_LOW('k', ['h', 'c', 'x']), LOW_UP('t', ['f', 'l', 'i']),
    UP_LOW('i', ['l', 'j', 't']), FIRST('lion', '🦁', ['l', 'f', 'i']),
]
Q2 = [
    quiz_intro('בוחן קטן: n m r u, b f g', ['שתים עשרה שאלות קצרות. זוכרים את המחבט והכדור של b?']),
    UP_LOW('n', ['h', 'm', 'u']), NAME_LOW('r', ['h', 'n', 'v']), UP_LOW('m', ['n', 'w', 'h']), LOW_UP('u', ['n', 'v', 'o']),
    UP_LOW('b', ['p', 'h', 'q']), NAME_LOW('b', ['p', 'h', 'k']), LOW_UP('f', ['t', 'l', 'e']), NAME_LOW('g', ['k', 'j', 'q']),
    FIRST('ball', '⚽', ['b', 'p', 'h']), FIRST('nest', '🪺', ['n', 'h', 'm']), LOW_UP('h', ['n', 'r', 'k']), UP_LOW('r', ['n', 'h', 'v']),
]
T1 = [
    quiz_intro('מבחן ביניים: 17 אותיות', ['זה מבחן גדול יותר על כל מה שלמדנו עד עכשיו. עוברים מ־90.',
                                         'אם לא עוברים בפעם הראשונה, זה בסדר: חוזרים על השיעורים ומנסים שוב.']),
    UP_LOW('a', ['s', 'o', 'e']), UP_LOW('s', ['a', 'c', 'z']), NAME_LOW('c', ['e', 'o', 's']), LOW_UP('e', ['c', 'o', 'a']), NAME_UP('o', ['a', 'c', 'e']),
    UP_LOW('t', ['f', 'l', 'i']), NAME_LOW('i', ['l', 'j', 'e']), LOW_UP('l', ['i', 't', 'f']), UP_LOW('h', ['n', 'k', 'r']), NAME_LOW('k', ['h', 'c', 'x']),
    NAME_LOW('n', ['h', 'm', 'r']), UP_LOW('m', ['n', 'w', 'h']), LOW_UP('r', ['n', 'h', 'p']), NAME_LOW('u', ['n', 'v', 'o']),
    UP_LOW('b', ['p', 'h', 'q']), NAME_UP('b', ['p', 'r', 'h']), UP_LOW('f', ['l', 't', 'k']), UP_LOW('g', ['q', 'k', 'c']),
    FIRST('banana', '🍌', ['b', 'p', 'n']), FIRST('goat', '🐐', ['g', 'k', 'c']),
]
Q3 = [
    quiz_intro('בוחן קטן: p j v w, d x y z', ['שתים עשרה שאלות. זוכרים את התוף והמקל של d?']),
    UP_LOW('p', ['b', 'n', 'q']), NAME_LOW('p', ['b', 'n', 'q']), UP_LOW('j', ['i', 'g', 'y']), NAME_LOW('v', ['w', 'u', 'y']),
    LOW_UP('w', ['m', 'v', 'n']), UP_LOW('d', ['b', 'p', 'q']), NAME_LOW('d', ['b', 'p', 'g']), LOW_UP('y', ['v', 'j', 'g']),
    UP_LOW('x', ['k', 'z', 'y']), NAME_LOW('z', ['s', 'x', 'c']), FIRST('dog', '🐶', ['d', 'b', 'p']), FIRST('pen', '🖊️', ['p', 'b', 'd']),
]
Q4 = [
    quiz_intro('בוחן התאומות: b d p q', ['עשרים שאלות רק על ארבע התאומות. פה צריך כמעט הכל נכון: עוברים מ־95.',
                                        'לא ממהרים. בכל שאלה חושבים על המיטה או על הידיים.']),
    UP_LOW('b', ['d', 'p', 'q']), UP_LOW('d', ['b', 'q', 'p']), UP_LOW('p', ['q', 'b', 'd']), UP_LOW('q', ['p', 'd', 'b']),
    NAME_LOW('b', ['d', 'p', 'q']), NAME_LOW('d', ['b', 'p', 'q']), NAME_LOW('p', ['q', 'b', 'd']), NAME_LOW('q', ['p', 'd', 'b']),
    LOW_UP('b', ['d', 'p', 'q']), LOW_UP('d', ['b', 'p', 'q']),
    MISSING('bed', '🛏️', ['b', 'd', 'p']), MISSING('dog', '🐶', ['d', 'b', 'q']), MISSING('pen', '🖊️', ['p', 'b', 'd']),
    MISSING('duck', '🦆', ['d', 'b', 'p']), MISSING('ball', '⚽', ['b', 'd', 'p']), MISSING('queen', '👑', ['q', 'p', 'd']),
    READ('bed', '🛏️', ['deb', 'bep']), READ('dad', '👨', ['bad', 'bab']),
    FIRST('door', '🚪', ['d', 'b', 'p']), FIRST('banana', '🍌', ['b', 'd', 'p']),
]
FINAL_LETTERS = [
    UP_LOW('a', ['s', 'o', 'e']), NAME_LOW('b', ['d', 'p', 'q']), LOW_UP('c', ['o', 'g', 's']), UP_LOW('d', ['b', 'q', 'p']),
    NAME_LOW('e', ['a', 'i', 'c']), UP_LOW('f', ['l', 't', 'k']), NAME_LOW('g', ['k', 'j', 'q']), UP_LOW('h', ['n', 'r', 'k']),
    LOW_UP('i', ['l', 'j', 'e']), NAME_LOW('j', ['g', 'y', 'i']), UP_LOW('k', ['h', 'x', 'c']), NAME_LOW('l', ['i', 'f', 't']),
    LOW_UP('m', ['n', 'w', 'h']), NAME_LOW('n', ['h', 'm', 'u']), UP_LOW('o', ['c', 'a', 'e']), UP_LOW('p', ['q', 'b', 'd']),
    NAME_LOW('q', ['p', 'g', 'd']), UP_LOW('r', ['n', 'h', 'v']), NAME_LOW('s', ['a', 'c', 'z']), LOW_UP('t', ['f', 'l', 'i']),
    UP_LOW('u', ['n', 'v', 'o']), NAME_LOW('v', ['w', 'u', 'y']), UP_LOW('w', ['m', 'v', 'n']), LOW_UP('x', ['k', 'z', 'y']),
    NAME_LOW('y', ['v', 'w', 'j']), UP_LOW('z', ['s', 'x', 'n']),
]
FINAL = [
    quiz_intro('מבחן האלופים!', ['זה המבחן הגדול: כל 26 האותיות, ועוד שאלות על b ו־d.',
                                 'עוברים מ־95, כלומר כמעט הכל נכון. מי שעובר הוא אלוף אותיות אמיתי! 🏆',
                                 'אם לא עוברים הפעם, חוזרים על מה שהיה קשה ומנסים שוב.']),
    *FINAL_LETTERS,
    NAME_LOW('d', ['b', 'p', 'q']), LOW_UP('b', ['d', 'p', 'q']), LOW_UP('d', ['b', 'p', 'q']),
    MISSING('bed', '🛏️', ['b', 'd', 'p']), MISSING('dog', '🐶', ['d', 'b', 'p']), MISSING('bird', '🐦', ['b', 'd', 'p']),
]

# ---------------------------------------------------------------- the track
# (lesson id, title, exercises, pass mark, diagnostic group that makes it optional, shuffle)
TRACK = {
    'id': 'abc', 'title_he': 'אלופי האותיות', 'icon': '🏆',
    'about_he': 'השלב הבא במסלול: כל 26 האותיות, גדולות וקטנות, בשם ובצליל. ובסוף מבחן אלופים.',
    'units': [
        {'id': 'abc1', 'title_he': 'משחק הפתיחה', 'title_en': 'Start', 'lessons': [
            ('abc-start', 'משחק פתיחה: אילו אותיות כבר מכירים?', START, 0, None, False)]},
        {'id': 'abc2', 'title_he': 'אותיות עגולות ואותיות גבוהות', 'title_en': 'a c e o s · t i l h k', 'lessons': [
            ('abc-g1', 'a c e o s: האותיות העגולות', G1, 80, 'g1', False),
            ('abc-g2', 't i l h k: אותיות עם קו', G2, 80, 'g2', False),
            ('abc-q1', '⭐ בוחן קטן', Q1, 90, None, True)]},
        {'id': 'abc3', 'title_he': 'גשרים, הרים, ו־b', 'title_en': 'n m r u · b f g', 'lessons': [
            ('abc-g3', 'n m r u: גשרים והרים', G3, 80, 'g3', False),
            ('abc-g4', 'b f g: מחבט וכדור', G4, 80, 'g4', False),
            ('abc-q2', '⭐ בוחן קטן', Q2, 90, None, True),
            ('abc-t1', '🏅 מבחן ביניים', T1, 90, None, True)]},
        {'id': 'abc4', 'title_he': 'האותיות האחרונות, ו־d', 'title_en': 'p j v w · d y x z', 'lessons': [
            ('abc-g5', 'p j v w', G5, 80, 'g5', False),
            ('abc-g6', 'd y x z: תוף ומקל', G6, 80, 'g6', False),
            ('abc-q3', '⭐ בוחן קטן', Q3, 90, None, True)]},
        {'id': 'abc5', 'title_he': 'התאומות b d p q', 'title_en': 'b d p q', 'lessons': [
            ('abc-bd1', 'b או d? המיטה והידיים', BD1, 90, None, False),
            ('abc-bd2', 'b ו־d בתוך מילים', BD2, 90, None, False),
            ('abc-pq', 'ארבע התאומות: b d p q', PQ, 90, None, False),
            ('abc-q4', '⭐ בוחן התאומות', Q4, 95, None, True)]},
        {'id': 'abc6', 'title_he': 'אלופי האותיות', 'title_en': 'A to Z', 'lessons': [
            ('abc-alike', 'אותיות שמתבלבלות: n h m r, u v, t i f, g c k', ALIKE, 90, None, False),
            ('abc-order', 'כל האותיות לפי הסדר', ORDER, 80, None, False),
            ('abc-final', '🏆 מבחן האלופים', FINAL, 95, None, True)]},
    ],
}


def build(lessons_out, titles):
    """Adds the track's lessons to lessons_out and returns its catalog entry for course.json."""
    entry = {k: TRACK[k] for k in ('id', 'title_he', 'icon', 'about_he')} | {'units': [], 'pass': {}, 'optional_if': {}, 'diag': 'abc-start', 'diag_groups': {}}
    for unit in TRACK['units']:
        ids = []
        for lesson_id, title_he, exercises, pass_mark, group, shuffle in unit['lessons']:
            exs = [dict(e) for e in exercises]
            for i, ex in enumerate(exs):
                ex['id'] = f'{lesson_id}e{i + 1}'
                g = ex.pop('group', None)
                if lesson_id == entry['diag'] and g:
                    entry['diag_groups'].setdefault(g, []).append(ex['id'])
            lesson = {'id': lesson_id, 'unit_id': unit['id'], 'title_he': title_he, 'track': TRACK['id'], 'exercises': exs}
            if shuffle:
                lesson['shuffle'] = True
            lessons_out.append(lesson)
            titles[lesson_id] = title_he
            ids.append(lesson_id)
            if pass_mark:
                entry['pass'][lesson_id] = pass_mark
            if group:
                entry['optional_if'][lesson_id] = group
        entry['units'].append({k: unit[k] for k in ('id', 'title_he', 'title_en')} | {'lessons': ids})
    return entry
