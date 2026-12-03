#!/usr/bin/env python3
"""
Build StretchMax's stretch + exercise library from free-exercise-db (public domain / Unlicense).

    git clone --depth 1 https://github.com/yuhonas/free-exercise-db /tmp/fedb
    python3 scripts/build_stretches.py /tmp/fedb

Writes:
  src/data/stretches.json          curated + normalised stretch records
  public/stretches/<id>/{0,1}.webp start / end photos (real people), resized to WebP

Requires Pillow (pip install pillow).
"""
import json
import re
import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SRC = Path(sys.argv[1]) if len(sys.argv) > 1 else Path('/tmp/fedb')
OUT_JSON = ROOT / 'src' / 'data' / 'stretches.json'
OUT_IMG = ROOT / 'public' / 'stretches'
IMG_WIDTH = 720

# Joint circles are mobility: they stay in the main library as dynamic stretches.
MOBILITY = {
    'Ankle Circles', 'Arm Circles', 'Elbow Circles', 'Hip Circles (prone)', 'Knee Circles',
    'Shoulder Circles', 'Standing Hip Circles', 'Wrist Circles', 'Torso Rotation',
}
# Stretching-category entries that are really strength drills: exercise library.
STRENGTH_DRILLS = {
    'Inchworm', 'Front Leg Raises', 'Side Leg Raises', 'Rear Leg Raises', 'Superman',
    'Standing Pelvic Tilt', 'Pelvic Tilt Into Bridge',
}
# Held, static strength: main library alongside the stretches.
ISOMETRICS = {
    'Plank', 'Side Bridge', 'Isometric Neck Exercise - Front And Back', 'Isometric Neck Exercise - Sides',
    'Isometric Chest Squeezes',
}
# The separate at-home exercise library: bodyweight, bands and a ball only (no gym gear).
EXERCISE_CATEGORIES = {'strength', 'plyometrics', 'cardio'}
EXERCISE_EQUIPMENT = {'body only', 'bands', None, 'exercise ball'}
EXERCISE_EXCLUDE = {'Stomach Vacuum'}

# Not stretches (strength / cardio drills), foam rolling, or off-style photos.
EXCLUDE = {
    'Ankle Circles', 'Arm Circles', 'Elbow Circles', 'Frog Hops', 'Front Leg Raises',
    'Hip Circles (prone)', 'Inchworm', 'Knee Circles', 'One Handed Hang',
    'On-Your-Back Quad Stretch', 'Pyramid', 'Rear Leg Raises', 'Scissor Kick',
    'Shoulder Circles', 'Shoulder Raise', 'Side Leg Raises', 'Sit Squats', 'Split Squats',
    'Standing Hip Circles', 'Stomach Vacuum', 'Superman', 'Toe Touchers', 'Torso Rotation',
    'Wrist Circles', 'Standing Pelvic Tilt', 'Pelvic Tilt Into Bridge', 'Hug A Ball',
}

MUSCLE_TO_REGION = {
    'abdominals': 'core', 'abductors': 'hips', 'adductors': 'hips', 'biceps': 'arms',
    'calves': 'calves', 'chest': 'chest', 'forearms': 'wrists', 'glutes': 'glutes',
    'hamstrings': 'hamstrings', 'lats': 'upper-back', 'lower back': 'lower-back',
    'middle back': 'upper-back', 'neck': 'neck', 'quadriceps': 'quads',
    'shoulders': 'shoulders', 'traps': 'neck', 'triceps': 'arms',
}
# Exercises: traps belong with the upper back, not the neck.
EXERCISE_MUSCLE_OVERRIDE = {'traps': 'upper-back'}
ANKLE_WORDS = re.compile(r'ankle|achilles|peroneal|tibialis|soleus|foot|toe', re.I)


def slug(name: str) -> str:
    return re.sub(r'[^a-z0-9]+', '-', re.sub(r"['’]", '', name.lower())).strip('-')


def uniq(seq):
    out = []
    for x in seq:
        if x not in out:
            out.append(x)
    return out


def position(text: str) -> str:
    t = text.lower()
    if re.search(r'\b(lie|lying|lay|on your back|on your stomach|face down|prone|supine)\b', t):
        return 'floor'
    if re.search(r'\b(kneel|kneeling|all fours|hands and knees|on your knees)\b', t):
        return 'kneeling'
    if re.search(r'\b(sit|seated|sitting|chair)\b', t):
        return 'seated'
    return 'standing'


def equipment(raw: str | None, text: str) -> str:
    t = text.lower()
    if raw == 'dumbbell':
        return 'dumbbell'
    if raw == 'kettlebells':
        return 'kettlebell'
    if raw == 'medicine ball':
        return 'ball'
    if 'partner' in t or 'assistant' in t:
        return 'partner'
    if raw == 'bands' or ' band' in t or 'strap' in t or 'rope' in t:
        return 'band'
    if raw == 'exercise ball' or 'stability ball' in t:
        return 'ball'
    if 'wall' in t:
        return 'wall'
    if 'chair' in t or 'bench' in t or 'step' in t or 'box' in t or 'doorway' in t:
        return 'support'
    if raw in ('body only', None):
        return 'none'
    if raw == 'other':
        return 'support'
    return 'none'


def per_side(text: str) -> bool:
    return bool(re.search(r'switch|other (leg|side|arm)|opposite (leg|side|arm)|repeat (on|with|for) the|each side|both sides', text, re.I))


def main():
    data = json.loads((SRC / 'dist' / 'exercises.json').read_text())
    def kind_of(e):
        if e['name'] in ISOMETRICS:
            return 'isometric'
        if e['category'] == 'stretching' and '-SMR' not in e['name']:
            if e['name'] in STRENGTH_DRILLS:
                return 'exercise'
            if e['name'] in MOBILITY or e['name'] not in EXCLUDE:
                return 'stretch'
            return None
        if (e['category'] in EXERCISE_CATEGORIES and e['equipment'] in EXERCISE_EQUIPMENT
                and e['level'] != 'expert' and e['name'] not in EXERCISE_EXCLUDE and len(e['images']) >= 2):
            return 'exercise'
        return None

    entries = [(e, kind_of(e)) for e in data]
    entries = [(e, k) for e, k in entries if k]
    OUT_IMG.mkdir(parents=True, exist_ok=True)
    out = []
    seen = set()
    for e, kind in entries:
        sid = slug(e['name'])
        if sid in seen:
            continue
        seen.add(sid)
        text = ' '.join(e['instructions'])
        mapping = {**MUSCLE_TO_REGION, **(EXERCISE_MUSCLE_OVERRIDE if kind != 'stretch' else {})}
        primary = uniq(mapping[m] for m in e['primaryMuscles'] if m in mapping)
        secondary = [r for r in uniq(mapping[m] for m in e['secondaryMuscles'] if m in mapping) if r not in primary]
        if ANKLE_WORDS.search(e['name']) and 'ankles' not in primary:
            (primary if 'calves' not in primary else secondary).append('ankles')
        if not primary:
            continue
        level = {'beginner': 1, 'intermediate': 2, 'expert': 3}.get(e['level'], 1)
        dynamic = e['force'] == 'push' and bool(re.search(r'repetition|reps|repeat \d|\d+ times|swing|circle', text, re.I))

        dest = OUT_IMG / sid
        dest.mkdir(exist_ok=True)
        for k, rel in enumerate(e['images'][:2]):
            target = dest / f'{k}.webp'
            if target.exists():
                continue
            im = Image.open(SRC / 'exercises' / rel).convert('RGB')
            h = round(im.height * IMG_WIDTH / im.width)
            im.resize((IMG_WIDTH, h), Image.LANCZOS).save(target, 'WEBP', quality=72, method=6)

        side = per_side(text)
        if kind == 'stretch' and e['name'] in MOBILITY:
            dose, hold = '10 each direction', 30
        elif kind == 'stretch':
            dose = None
            hold = 20 if dynamic else (30 if level == 1 else 40)
        elif kind == 'isometric':
            dose, hold = ('3 × 20s each side' if side else '3 × 20s'), 20
        elif e['category'] == 'cardio':
            dose, hold = '2–3 min', 120
        elif e['category'] == 'plyometrics':
            dose, hold = '3 × 6' + (' each side' if side else ''), 45
        elif e['name'] in STRENGTH_DRILLS:
            dose, hold = '2 × 10' + (' each side' if side else ''), 30
        else:
            dose, hold = '3 × 10' + (' each side' if side else ''), 45

        out.append({
            'id': sid,
            'kind': kind,
            'category': e['category'],
            'name': e['name'].replace('(stretch)', '').strip(),
            'regions': primary,
            'secondary': secondary,
            'muscles': e['primaryMuscles'],
            'secondaryMuscles': e['secondaryMuscles'],
            'level': level,
            'position': position(e['instructions'][0] if e['instructions'] else text),
            'equipment': equipment(e['equipment'], text),
            'perSide': side,
            'dynamic': dynamic,
            'hold': hold,
            'dose': dose,
            'steps': e['instructions'],
            'source': e['id'],
        })
    out.sort(key=lambda s: s['name'])
    OUT_JSON.write_text(json.dumps(out, indent=1, ensure_ascii=False) + '\n')
    # drop photos for moves no longer in the library
    keep = {o['id'] for o in out}
    for d in OUT_IMG.iterdir():
        if d.is_dir() and d.name not in keep:
            for f in d.iterdir():
                f.unlink()
            d.rmdir()
    from collections import Counter
    print(dict(Counter(o['kind'] for o in out)), 'written to', OUT_JSON.relative_to(ROOT))


if __name__ == '__main__':
    main()
