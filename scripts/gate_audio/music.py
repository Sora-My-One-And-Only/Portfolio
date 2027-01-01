"""Junction. 28 bars in 4/4 at 96 bpm. All stems wrap at the same sample."""
import numpy as np

RATE = 48000
BAR = 2.5
BEAT = BAR / 4
TAU = 2 * np.pi


def pan(x, side):
    p = (np.asarray(side) + 1) * np.pi / 4
    return np.column_stack((x * np.cos(p), x * np.sin(p)))


def note(f, length, bow=False):
    t = np.arange(round(length * RATE)) / RATE
    if bow:
        # Two slowly beating stops, a quiet fifth and a breath of vibrato.
        bend = np.sin(TAU * 4.9 * t) * .044 + np.sin(TAU * .46 * t) * .32
        phase = TAU * f * t
        tone = np.sin(phase + bend) + .64 * np.sin(phase * 1.0023 - bend)
        tone += .28 * np.sin(2 * phase + .9 * bend) + .16 * np.sin(3 * phase - bend)
        return tone * np.sin(np.pi * t / length)**1.6
    phase = TAU * f * t
    tone = sum(weight * np.sin(phase * ratio) * np.exp(-damping * t)
               for ratio, weight, damping in [(1, 1, 2), (2.003, .38, 3.1), (3.008, .17, 4.8), (5.07, .085, 12)])
    return tone * (1 - np.exp(-t / .006)) * np.minimum(1, (length - t)/.085)


def arrange(raw):
    # The take repeats the harmony every four bars. Blend the last bar into
    # the bar before our downbeat, retaining ambience on both sides of the cut.
    bar = round(BAR * RATE)
    base = raw[4*bar:32*bar].copy()
    if len(base) != 28*bar:
        raise ValueError('This edit needs the 80-second take of junction.mp3')
    fade = np.linspace(0, np.pi/2, bar)[:, None]
    base[-bar:] = base[-bar:] * np.cos(fade) + raw[3*bar:4*bar] * np.sin(fade)
    pad, keys = np.zeros_like(base), np.zeros_like(base)

    def add(track, at, pitch, duration, weight, side):
        samples = note(440 * 2**((pitch-69)/12), duration*BEAT, track is pad)
        piece = pan(samples, side) * weight
        start = round(at * BEAT * RATE) % len(base)
        split = min(len(piece), len(base) - start)
        track[start:start+split] += piece[:split]
        track[:len(piece)-split] += piece[split:]

    # Open voicings. Leave room for the rhythm of the individual marks.
    for n in range(7):
        for i, pair in enumerate([(50, 57), (52, 57), (47, 54), (50, 55)]):
            strength = [.3, .68, .56, .82, 1, .57, .36][n]
            for j, pitch in enumerate(pair):
                add(pad, 16*n + 4*i - 1.5 + .45*j, pitch, 7, .049 * strength, [-.62, .62][j])
            if n in [2, 3, 4, 5]:
                add(pad, 16*n + 4*i - .5, [66, 64, 62, 59][i], 6.8, .024 * strength, (-1)**i*.33)

    # The D–A–E figure in the opening logo, then a reply a register lower.
    for n, line in enumerate([
        [(1, 74), (2.5, 69), (4, 76), (10.5, 71), (12, 69)],
        [(2, 66), (4, 64), (5.5, 69), (9, 66), (12.5, 62), (14, 64)],
        [(0, 62), (2.5, 57), (4, 64), (7, 66), (11, 62), (13, 59)],
        [(1, 69), (3.5, 74), (6, 76), (8, 78), (11.5, 76), (13, 74)],
        [(0, 78), (3, 76), (5, 69), (6.5, 71), (8, 74), (10, 71), (12, 69), (14.5, 64)],
        [(1, 66), (3, 64), (4.5, 62), (9, 59), (11.5, 62), (13, 57)],
        [(0, 57), (3.5, 62), (5, 64), (8, 66), (11, 62)],
    ]):
        for j, (at, pitch) in enumerate(line):
            when = n*16 + at + .019*np.sin(3.7*j + n)
            level = (.094 if pitch > 69 else .128) * (1 - .09*(j%3))
            side = (-1)**j * .27
            add(keys, when, pitch, 4, level, side)
            add(keys, when+.75, pitch, 3, level*.26, -side*2)
            add(keys, when+1.5, pitch, 3, level*.11, side*2)
    # Pull the quick ostinato into the distance during the middle answer.
    x = np.arange(len(base))/bar
    shade = np.interp(x, [0, 6, 9, 11, 15, 18, 23, 28], [1, .93, .66, .68, .88, .94, .74, 1])
    base *= shade[:, None]
    return {'orbit': base, 'strings': pad, 'keys': keys}
