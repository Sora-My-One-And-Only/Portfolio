"""Offline, one performance per gesture. Frequencies in Hz and lengths in ms."""
from zlib import crc32

import numpy as np

from .music import RATE, TAU


def steel_string(f0, duration, gauge, rng, shape):
    """A fretted string released by the pick. Gauge runs from bass (0) to treble (5)."""
    t = np.arange(round(RATE*duration/1000))/RATE
    # Small variations in pick position change the comb of missing harmonics.
    p = rng.uniform(.112, .152)+.012*gauge
    pickup = .214-.006*gauge
    bend = .015*np.exp(-t*32)
    phase = TAU*f0*(t+(bend[0]-bend)/32)
    x = np.zeros_like(t)
    for i in range(1, min(65, int(9600/f0))):
        mode = i*np.sqrt(1+(.000021+.000006*gauge)*i*i)
        amt = np.sin(np.pi*p*i)*np.sin(np.pi*pickup*i)/i**1.04
        x += amt*np.exp(-t*(2.55+.37*i+.009*i*i))*np.cos(phase*mode)
    # A short noise burst follows the resistance of this string, then the free vibration.
    grit = shape(rng.standard_normal(len(t)), 1350+140*gauge, 5450+440*gauge)
    scrape = grit*np.exp(-t*(119+10*gauge))*(.415-.019*gauge)
    # The pick brushes the winding before the contact breaks free.
    x = np.tanh((x+scrape)*2.75)+.47*scrape
    return shape(x, 57, 5600+270*gauge)


def texture(instrument, duration, voice, shape):
    # Source ID includes the edition, shot, action and position in the score.
    # A succession of impacts has different contact noise and partials at each strike.
    kind, *notes = instrument.split(':')
    pitch, *end = map(float, notes)
    n = round(RATE*duration/1000)
    rng = np.random.default_rng(crc32(voice.encode()))
    t = np.arange(n)/RATE
    if kind == 'steel':
        return steel_string(pitch, duration, end[0], rng, shape)
    u = t*1000/duration
    seed = rng.normal(size=n)

    def grain(lo, hi):
        x = shape(seed, lo, hi)
        return x / (np.std(x)+1e-8)

    def sinus(frequency, phase=0):
        return np.sin(TAU*np.cumsum(np.broadcast_to(frequency, t.shape))/RATE+phase)

    if kind == 'harmonic':
        # A touch that opens into two neighbouring partials, then dissolves.
        # Keep the fundamental in tune with the D / A / E of the cover music.
        attack = min(.019, duration / 15000)
        bloom = (1-np.exp(-t/attack))*np.minimum(1, (1-u)*5)
        body = sinus(pitch)+.22*sinus(pitch*rng.uniform(.996, 1.004), .55)
        halo = .34*sinus(pitch*2.001)+.14*sinus(pitch*3.006)+.048*sinus(pitch*5.017)
        touch = grain(pitch*1.3, pitch*4.3)*np.exp(-t*52)
        return bloom*(body*np.exp(-u*3.55)+halo*np.exp(-u*6.55)+.15*touch)

    # Dispersive resonators. Mode stretch and damping depend on the material.
    modes = {
        'wood': ((1, 2.72, 5.17, 8.78), 6.8, .006, .38),
        'key': ((1, 1.56, 3.82, 5.47), 9, .026, .76),
        'iron': ((1, 1.439, 2.26, 3.52, 5.8, 7.7), 4.1, .007, .44),
        'gong': ((.502, 1, 1.189, 1.501, 2.001, 2.71), 2.75, .0028, .11),
        'glass': ((1, 2.006, 2.69, 4.38), 4.6, .0011, .095),
        'bell': ((1, 1.997, 3.01, 4.188, 6.01), 3.4, .0016, .093),
        'clay': ((1, 1.717, 2.827, 5.03), 6.6, .028, .37),
        'pluck': ((1, 2.002, 3.008, 4.018, 5.034, 6.061), 4.1, .00058, .135),
        'bass': ((1, 2, 3, 4.005, 5.019), 4.55, .00096, .04),
    }
    goal = end[0] if end else pitch
    if kind in modes:
        ratios, decay, detune, strike = modes[kind]
        pressure = rng.uniform(.83, 1.19)
        x = strike * grain(240, min(pitch*8+1020, 6900))*np.exp(-t*155)
        for i, partial in enumerate(ratios):
            f = partial*rng.normal(1, detune)*(pitch+(goal-pitch)*u)
            bend = .045 if kind in ('bass', 'wood', 'clay', 'key') else .003
            mode = sinus(f*(1+bend*np.exp(-t*90)), rng.uniform(-.7, .7))
            x += mode*np.exp(-u*decay*(1+.28*i)*pressure)*rng.uniform(.8, 1.15)/(1+i*.78)
        if kind in ('key', 'wood', 'clay'):
            # A hard impact and its contact rattle have a different pitch trajectory.
            # Use more of the vibrating material on toy instruments.
            trans = grain(.94*pitch, 3.3*pitch+250)*np.exp(-u*4.8)
            tok = grain(1100, 6400)*np.exp(-t*184)
            flex = rng.uniform(.71, 1.19)
            if kind == 'key':
                gap = round(RATE*rng.uniform(.006, .017))
                return x*.32+trans*.94*flex+tok*.43+.61*np.roll(tok, gap)
            if kind == 'wood':
                toy = voice.split('/')[1] in ('astro', 'walk', 'forest', 'mario', 'kirby')
                x = x*(.94 if toy else .48)+flex*trans*(.24 if toy else .99)+.17*tok
            else:
                x = .66*x+trans*.68*flex
        if kind == 'iron':
            # Spread high modes, with beating and a much shorter inharmonic attack.
            weight = rng.uniform(.7, 1.15)
            x *= .46
            x += .45*grain(.79*pitch, 3.2*pitch+137)*np.exp(-u*6.14)
            for ratio in [2.832, 3.416, 4.713, 6.487, 8.91, 11.47]:
                w = rng.uniform(.91, 1.07)*ratio*pitch
                if w < 13000:
                    x += sinus(w, rng.uniform(0, TAU))*np.exp(-u*weight*(2.88+.43*ratio))*.26
        return np.tanh(1.36*x) if kind == 'bass' else x
    if kind in ('kick', 'slap', 'shot', 'thud', 'snare'):
        drop, ring, noise, grit = {
            'kick': (3.2, 5.9, .14, 2600), 'slap': (1.6, 7., .77, 4100),
            'shot': (1.4, 8., 1.33, 8200), 'thud': (1.74, 7.5, .45, 1020),
            'snare': (1.028, 9, .91, 7400),
        }[kind]
        f = pitch*(1+drop*np.exp(-t*rng.uniform(55, 140)))
        top = grain(350, grit)*np.exp(-u*(5.5 if kind in ('shot', 'snare') else 17.))
        shell = grain(pitch*.76, pitch*3.8) * np.exp(-u*5)
        body = (sinus(f)+.24*sinus(f*1.94))*np.exp(-u*ring)
        return np.tanh((body+noise*top+.45*shell)*(1.88 if kind == 'shot' else 1.09))
    if kind in ('air', 'silk', 'brush', 'spark', 'dust', 'gravel', 'sizzle', 'mist'):
        lo, hi, exponent, rate = {
            'air': (.35, 2.41, 1.53, 9), 'silk': (.75, 3.13, 1.05, 23),
            'brush': (.46, 4.5, .79, 118), 'spark': (1.23, 4.15, .28, 74),
            'dust': (.58, 6.6, .4, 166), 'gravel': (.64, 3.91, .71, 41),
            'sizzle': (1.41, 3.88, .56, 239), 'mist': (.31, 1.41, .95, 5)
        }[kind]
        motion = grain(pitch*lo, pitch*hi)*(1-u)+grain(goal*lo, goal*hi)*u
        contact = np.interp(u, np.linspace(0, 1, 2+round(rate*duration/1000)),
                            rng.uniform(.13, 1.24, 2+round(rate*duration/1000)))
        env = np.maximum(0, np.sin(np.pi*u))**exponent
        if kind in ('gravel', 'spark', 'dust'):
            env = env*np.exp(-u*2.1)
            contact **= 2.15
        if kind == 'silk':
            motion = motion*.7 + grain(pitch*.11, pitch*.65)*.6
        if kind == 'brush':
            motion *= .72+.56*sinus(rng.uniform(66, 235))
        return motion*contact*env
    if kind in ('drop', 'boing', 'zap', 'pipe', 'arc', 'beam', 'choir', 'chirp'):
        path = u**(.55 if kind in ('boing', 'drop', 'chirp') else 1.32)
        f = pitch*(goal/pitch)**path
        if kind == 'boing':
            f *= 1+.48*np.sin(14*u)*np.exp(-u*2.55)
        if kind == 'zap':
            f *= 1+.19*sinus(rng.uniform(51, 131)*np.ones(n))
        a = sinus(f)
        if kind == 'drop':
            return (a+.17*sinus(f*1.98)+.15*grain(350, 2900))*np.exp(-u*4.77)
        if kind == 'arc':
            return (a+.31*sinus(f*1.53)+grain(pitch, pitch*5)*.27)*np.sin(np.pi*u)**1.14
        if kind == 'choir':
            f *= 1+.0048*sinus(5.1)
            return (a+.84*sinus(f*1.008)+.42*sinus(f*2.008)+.16*sinus(f*3.001))*np.sin(np.pi*u)**1.38
        if kind == 'pipe':
            return (a+.12*sinus(f*2)+.06*grain(500, 3600))*np.sin(np.pi*u)**.78
        if kind == 'beam':
            return np.tanh(1.2*a+.45*sinus(f*2.003)+.12*grain(140, 4200))*np.exp(-3*u)
        return (a+.13*sinus(f*3))*np.exp(-u*(3.38 if kind == 'zap' else 1.81))
    if kind in ('ecg', 'bit', 'chip', 'amp', 'radio', 'buzz'):
        f = pitch*(goal/pitch)**u
        if kind == 'bit':
            f = pitch*(goal/pitch)**(np.floor(u*7)/7)
        if kind == 'ecg':
            return (sinus(f)+.092*sinus(f*2.01))*np.minimum(1, (1-u)*3.8)
        if kind == 'radio':
            return np.round(7*(sinus(f)+.53*grain(770, 3250)))/7*np.exp(-u*2)
        if kind == 'amp':
            return np.tanh((sinus(f)+.84*sinus(f*1.498)+.27*sinus(f*2.003)+
                            .046*grain(520, 4400))*3.5)*np.exp(-u*1.63)
        if kind == 'buzz':
            return (sinus(f)+.5*sinus(f*2.01)+.3*sinus(f*3.01))*grain(165, 2300)*np.exp(-u*1.8)
        return sum(sinus(f*i)/i for i in range(1, 9, 2 if kind == 'chip' else 1))*np.exp(-u*2.2)
    raise ValueError(f'No instrument for {instrument}')
