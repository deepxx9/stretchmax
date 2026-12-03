#!/usr/bin/env python3
"""
Build StretchMax's stretch library from free-exercise-db (public domain / Unlicense).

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
    stretches = [e for e in data if e['category'] == 'stretching' and '-SMR' not in e['name'] and e['name'] not in EXCLUDE]
    OUT_IMG.mkdir(parents=True, exist_ok=True)
    out = []
    for e in stretches:
        sid = slug(e['name'])
        text = ' '.join(e['instructions'])
        primary = uniq(MUSCLE_TO_REGION[m] for m in e['primaryMuscles'] if m in MUSCLE_TO_REGION)
        secondary = [r for r in uniq(MUSCLE_TO_REGION[m] for m in e['secondaryMuscles'] if m in MUSCLE_TO_REGION) if r not in primary]
        if ANKLE_WORDS.search(e['name']) and 'ankles' not in primary:
            (primary if 'calves' not in primary else secondary).append('ankles')
        if not primary:
            continue
        level = {'beginner': 1, 'intermediate': 2, 'expert': 3}.get(e['level'], 1)
        dynamic = e['force'] == 'push' and bool(re.search(r'repetition|reps|repeat \d|\d+ times|swing|circle', text, re.I))

        dest = OUT_IMG / sid
        dest.mkdir(exist_ok=True)
        for k, rel in enumerate(e['images'][:2]):
            im = Image.open(SRC / 'exercises' / rel).convert('RGB')
            h = round(im.height * IMG_WIDTH / im.width)
            im.resize((IMG_WIDTH, h), Image.LANCZOS).save(dest / f'{k}.webp', 'WEBP', quality=74, method=6)

        out.append({
            'id': sid,
            'name': e['name'].replace('(stretch)', '').strip(),
            'regions': primary,
            'secondary': secondary,
            'muscles': e['primaryMuscles'],
            'secondaryMuscles': e['secondaryMuscles'],
            'level': level,
            'position': position(e['instructions'][0] if e['instructions'] else text),
            'equipment': equipment(e['equipment'], text),
            'perSide': per_side(text),
            'dynamic': dynamic,
            'hold': 20 if dynamic else (30 if level == 1 else 40),
            'steps': e['instructions'],
            'source': e['id'],
        })
    out.sort(key=lambda s: s['name'])
    OUT_JSON.write_text(json.dumps(out, indent=1, ensure_ascii=False) + '\n')
    print(f'{len(out)} stretches written to {OUT_JSON.relative_to(ROOT)}')


if __name__ == '__main__':
    main()
