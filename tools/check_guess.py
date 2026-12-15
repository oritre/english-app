"""How often can a multiple-choice answer be guessed from its length?

For every course (ידע כללי, parasha) counts the mcq questions where the right
answer is the longest option, and where it is clearly the longest (25% longer
than the next one). CONTENT_REVIEW.md asks builders to run this before a PR:
aim for about a third "longest", never more than half, and few "clearly".

Run: python3 tools/check_guess.py [course_id ...]
"""
import glob
import json
import os
import sys

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'data')


def stats(lesson_paths):
    n = longest = clearly = 0
    for p in lesson_paths:
        if not os.path.exists(p):
            continue
        for e in json.load(open(p, encoding='utf-8')).get('exercises', []):
            o, a = e.get('options'), e.get('answer')
            if e.get('type') != 'mcq' or not o or not isinstance(a, str) or a not in o or len(o) < 2:
                continue
            n += 1
            s = sorted((len(x) for x in o), reverse=True)
            if len(a) == s[0] and s[0] > s[1]:
                longest += 1
                clearly += s[0] >= 1.25 * s[1]
    return n, longest, clearly


def main(only):
    know = json.load(open(os.path.join(ROOT, 'know.json'), encoding='utf-8'))
    rows = []
    for c in know['courses']:
        ids = [l for u in c.get('units', []) for l in u.get('lessons', [])]
        rows.append((c['id'], stats([os.path.join(ROOT, 'lessons', f'{i}.json') for i in ids])))
    rows.append(('parasha', stats(sorted(glob.glob(os.path.join(ROOT, 'lessons', 'p-*.json'))))))
    print(f"{'course':12} {'mcq':>4} {'longest':>8} {'clearly':>8}")
    for cid, (n, lg, cl) in rows:
        if only and cid not in only or not n:
            continue
        flag = '  <- over half' if lg > n / 2 else ''
        print(f'{cid:12} {n:4} {lg:4} {round(100 * lg / n):3}% {cl:4} {round(100 * cl / n):3}%{flag}')


if __name__ == '__main__':
    main(set(sys.argv[1:]))
