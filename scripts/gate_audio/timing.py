"""One full cycle of the logo. The music bar and star-map slots are independent."""
import json
from pathlib import Path

with (Path(__file__).resolve().parents[2]/'src/lib/ident/timing.json').open(encoding='utf8') as stream:
    TIMING = json.load(stream)
COVER_MS = TIMING['coverMs']


def downstroke():
    # Each string vibrates when L reaches STRUM(i) in editions/hifi.js.
    # The takes sounded at 148, 147, 294, 296, 441 and 591 Hz. Retune them
    # separately to open D. One attack per string, held as a single chord.
    stroke = TIMING['downstroke']
    strings = [
        ('sixd',    .4947,  73.416, .497),
        ('sixa',    .7497, 110.000, .424),
        ('sixmid',  .4988, 146.832, .358),
        ('sixg',    .6256, 184.997, .337),
        ('sixb',    .4984, 220.000, .342),
        ('sixe',    .4971, 293.665, .315),
    ]
    for i, (take, speed, hz, gain) in enumerate(strings):
        phase = stroke['first']+i*stroke['step']
        at = round(COVER_MS*(stroke['rest']+(1-stroke['rest'])*phase), 6)
        side = .19-.076*i
        sustain = round(COVER_MS-at-22, 3)
        yield take, at, speed, gain, side, sustain/1000
        yield f'steel:{hz}:{i}', at, sustain, .83-.033*i, side
