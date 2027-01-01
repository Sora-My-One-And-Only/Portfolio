"""Build the gate with Python, numpy, soundfile and ffmpeg. No service calls.
python scripts/make-gate-audio.py <folder with source/*.mp3> [--only fx|music]
Masters and editable, time-aligned layers stay outside public/.
"""
import argparse
import os
import re
import shutil
import subprocess
from hashlib import sha256
from zlib import crc32
from pathlib import Path

import numpy as np
import soundfile as sf

from gate_audio.cuts import TRIM, TRAVEL, DRAWN, STUDIO, FOCUS as DRAWN_FOCUS
from gate_audio.flat import FLAT, FOCUS as FLAT_FOCUS
from gate_audio.music import arrange, pan, RATE
from gate_audio.timing import COVER_MS
from gate_audio.textures import texture

SITE = Path(__file__).resolve().parents[1] / 'public/audio/gate'
FFMPEG = os.getenv('FFMPEG') or shutil.which('ffmpeg') or 'D:/Tools/ffmpeg/ffmpeg.exe'
EDGE = .25
# Slots are 400 ms with 40 ms of guard space. The browser uses the same alphabetical order.
SLOT = .4
MAP = {'open': 2.30, 'close': 1.5, 'set': 1.35, 'turn': .49}
# The dive plays underneath a fresh entrance. Keep the camera behind the
# instrument and allow repeated turns without a succession of loud attacks.
MAP_LEVEL = {'open': -23.8, 'close': -24.6, 'turn': -28.7, 'set': -30.4}
# Dull brittle contact noise after repitching, without muffling the entire cue.
ROLLOFF = {
    'tiltwheel': 3700, 'scarboard': 4800, 'reel': 4600, 'cubes': 4900, 'windwake': 4650, 'rigging': 5010,
    'sky': 4510, 'wrong': 3310, 'doctor': 4120, 'heartkey': 3780, 'toykey': 4800, 'visors': 4330,
    'found': 4930, 'lifter': 4100, 'arc': 5070, 'rift': 4210, 'zap:821:118': 4090, 'freezechain': 5100,
    'bind': 4550, 'rankup': 4200, 'rush': 5510, 'redbell': 3320, 'pfghost': 3210, 'pfgta6': 4300,
    'pdghost': 4250, 'pfarc': 3900, 'pfhifi': 3700, 'pdsky': 3700, 'pfsky': 3300, 'pdouter': 4170,
    'pfouter': 3560, 'slip': 4600, 'stardust': 3720, 'sunset': 3450, 'chartring': 3500, 'fly': 3640,
    'foliotome': 6230, 'foliocorners': 3650, 'folioimprint': 4930, 'foliolift': 6380,
    'folioaccordion': 4630, 'foliotabsess': 4970, 'foliotabsoh': 5620, 'foliotabsar': 6060,
    'foliotabsay': 6220, 'foliopivot': 5140, 'foliowash': 6050, 'foliorim': 4310, 'foliovelvet': 5210,
    'foliochord': 5130, 'foliopigment': 5930, 'folioquill': 5240, 'folioairturnflame': 7420,
    'folioairturnbolt': 7400, 'folioairturnbead': 6560, 'folioalto': 3710, 'folioairturnbreeze': 6110,
    'foliowick': 5910, 'foliospark': 6610, 'folioairturn': 5690, 'folioparchment': 5730,
    'folioaccordionfold': 6130, 'foliotuck': 5400, 'folioclasp': 5210, 'folioribbon': 4860,
    'folioeyelet': 6930, 'foliopetals': 6060, 'foliobrushend': 6010, 'foliopleat': 3850,
    'foliostring': 4170, 'tonguefreed': 3650, 'leafstrain': 2350, 'innerhook': 4650, 'parquetnear': 3320,
    'halldraught': 1520, 'parquetfar': 3000, 'unseenheel': 1670, 'bulbwakes': 1370, 'esses': 5850,
    'scumble': 5500, 'roundferrule': 5570, 'legdown': 6150, 'hookright': 5100, 'bristleheel': 5200,
    'leftslant': 5460, 'rightslant': 5800, 'crossbeam': 4900, 'lastfibre': 4150, 'ceilingpull': 2340,
    'movingcoat': 2450, 'shadowleft': 2010, 'doorsmeet': 2440, 'shadowright': 1910, 'brokenwire': 3440,
    'brassleft': 2340, 'brassright': 2610, 'radioveil': 2280, 'slopedfelt': 3470, 'foldontile': 2360,
    'longshadow': 2880, 'lightbends': 2410, 'hairline': 1380, 'behindwall': 1520, 'blackbutton': 2780,
    'absentbreath': 2630, 'floorbeyond': 1595, 'deadair': 1570, 'latchmoves': 3230, 'litcrack': 2870,
    'turnkey': 3470, 'littlepane': 3070, 'wardcatches': 2460, 'oldtooth': 2900, 'dimmoved': 2370,
    'strainhalo': 1720,
}
# Some foley has very sharp attacks, other sounds carry almost all their power
# below laptop speaker range. Gain here is relative to the loudest 400 ms.
TRIMS = {'sora': -1.2, 'return': -1.6, 'arcane': -.65, 'siege': -.9, 'last': -1.3, 'splat': .05,
         'control': -1.6, 'doctor': -1.45, 'well': -1.24, 'dive': -.5, 'hifi': .12, 'ghost': -.75,
         'sky': -.54, 'nier': -.9, 'forest': -.55, 'cyber': -.9, 'mgs': -.88, 'sifu': -.4, 'rdr2': -.7,
         'kratos': -.18, 'outer': .28, 'rift': -.25, 'xvi': -.65, 'kirby': -.45, 'astro': -1.1,
         'mario': -.95, 'walk': -.35, 'miside': -1.2, 'pair': -.27, 'ring': -.26, 'ori': -.52, 'arc': -.67,
         'dmc': -.85, 'zelda': -.35, 'drawn/pt': -1.23, 'flat/pt': -2.74, 'focus/drawn/pt': -1.97,
         'focus/flat/pt': -3.18, 'flat/arcane': -.3, 'focus/drawn/arcane': -.135,
         'focus/flat/arcane': -.135}


def shaped(x, low=52, high=9100):
    # Smooth high/low cuts to suppress handling rumble and fatigue from repeated clicks.
    f = np.fft.rfftfreq(len(x), 1/RATE)
    curve = 1/np.sqrt((1+(low/np.maximum(f, 1))**4)*(1+(f/high)**6))
    return np.fft.irfft(np.fft.rfft(x)*curve, len(x))


def envelope(x, attack, tail):
    t = np.arange(len(x))/RATE
    env = np.minimum(1, t/attack) * np.minimum(1, (len(x)/RATE-t)/tail)
    return x * (env if x.ndim == 1 else env[:, None])


def block_level(x, ms):
    power = (x**2).sum(axis=1) if x.ndim == 2 else x*x
    n = min(len(power), round(RATE*ms/1000))
    steps = np.cumsum(np.r_[0, power])
    return np.sqrt(np.max(steps[n:] - steps[:-n])/n)


def finish(x, target):
    # K-weighted maximum momentary level. The gaps in a rhythmic cut must stay quiet.
    z = np.exp(-2j*np.pi*np.fft.rfftfreq(len(x)))
    shelf = (1.535125-2.691696*z+1.198393*z*z)/(1-1.690659*z+.732481*z*z)
    weight = shelf * (1-z)**2/(1-1.990047*z+.990072*z*z)
    y = np.fft.irfft(np.fft.rfft(x, axis=0)*weight[:, None], len(x), axis=0)
    # Protect short, sharp accents as well as the 400 ms level. Preserve quiet
    # passages and the contrast between cloth, metal, bells and big impacts.
    ref = max(block_level(y, 400), block_level(y, 50)*.55, 1e-5)
    x = x * 10**((target+.691)/20)/ref
    return .62 * np.tanh(x/.62)


def save(path, x):
    path.parent.mkdir(parents=True, exist_ok=True)
    sf.write(path.with_suffix('.wav'), x, RATE, subtype='PCM_24')


def encode(name, x, rate=32000, quality=5):
    path = (SITE / name).with_suffix('.mp3')
    path.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run([FFMPEG, '-v', 'error', '-y', '-f', 'f32le', '-ar', str(RATE), '-ac', '2',
                    '-i', '-', '-ar', str(rate), '-c:a', 'libmp3lame', '-q:a', str(quality),
                    '-map_metadata', '-1', str(path)], input=x.astype('<f4').tobytes(), check=True)


def source(folder, name):
    x, rate = sf.read(folder / 'source' / (name+'.mp3'), always_2d=True)
    return x, rate


def score(folder):
    x, rate = source(folder, 'junction')
    if rate != RATE or x.shape[1] != 2:
        raise ValueError('Expected stereo at 48 kHz')
    parts = arrange(x)
    mix = sum(parts.values())
    probe = subprocess.run([FFMPEG, '-hide_banner', '-nostats', '-f', 'f32le', '-ar', str(RATE),
                            '-ac', '2', '-i', '-', '-af', 'ebur128', '-f', 'null', '-'],
                           capture_output=True, input=mix.astype('<f4').tobytes(), check=True)
    whole = float(re.findall(rb'I:\s*([-.\d]+) LUFS', probe.stderr)[-1])
    gain = min(10**((-20.5-whole)/20), .78/abs(mix).max())
    for name, stem in parts.items():
        save(folder/'stems'/name, stem*gain)
    loop = mix*gain
    save(folder/'masters/bgm', loop)
    edge = round(EDGE*RATE)
    encode('bgm', np.vstack([loop[-edge:], loop, loop[:edge]]), RATE, 4)
    print(f'BGM {len(loop)/RATE:.1f} s, {whole+20*np.log10(gain):.1f} LUFS, peak {abs(loop).max():.2f}')


def recording(folder, name):
    raw, sr = source(folder, name)
    start, end = TRIM[name]
    x = raw[round(start*sr):round(end*sr)].mean(1)
    x = np.interp(np.arange(0, len(x), sr/RATE), np.arange(len(x)), x)
    return envelope(x, .001, .021)


def place(bus, folder, voice, take, ms, rate, level, side=0, length=None):
    start = round(ms*.001*RATE)
    if take in TRIM:
        raw = recording(folder, take)
    else:
        raw = texture(take, rate, voice, shaped)
        rate = 1
    if rate < 0:
        raw = raw[::-1]
    # Filter before pitching up to avoid aliasing the metal and brittle transients.
    if abs(rate) > 1.35:
        raw = shaped(raw, 32, 15500/abs(rate))
    n = min(int(len(raw)/abs(rate)), len(bus)-start, round((length or 4)*RATE))
    if start < 0 or n < 1:
        raise ValueError(f'{voice}: {take} outside the performance')
    x = np.interp(np.arange(n)*abs(rate), np.arange(len(raw)), raw)
    # The pick stays sharp, but the chord releases under the returning logo.
    picked = take.startswith(('six', 'steel:'))
    full = len(bus) == round(COVER_MS*.001*RATE)
    release = .16 if full and start+n == len(bus) else .065
    tail = min(.245 if picked else release, (.34 if full else .32)*n/RATE)
    x = envelope(shaped(x, high=ROLLOFF.get(take, 9100)), .00075 if picked else .002, tail)
    if picked and take in TRIM:
        x *= np.exp(-np.arange(n)/RATE*2.18)
    if isinstance(side, tuple):
        side = np.linspace(*side, n)
    amp = max(block_level(x, 70), np.max(abs(x))*.14)
    if amp < .00001:
        raise ValueError(f'Empty take {take} at {ms} ms')
    bus[start:start+n] += pan(x, side) * (level/amp)


# Space here belongs to each scene. A held drawing never restarts these tails.
# (first reflection in seconds, decay time, wet level, reflected upper cutoff)
SPACES = {
    'well': (.048, .83, .29, 3600), 'outer': (.068, .72, .19, 3900),
    'control': (.038, .67, .25, 2100), 'last': (.037, .45, .16, 2500),
    'rdr2': (.086, .49, .19, 2800), 'siege': (.012, .24, .23, 4900),
    'ori': (.034, .86, .28, 5800), 'ring': (.039, .91, .29, 3200),
    'rebirth': (.045, .92, .27, 6000), 'xvi': (.028, .65, .20, 4400),
    'sky': (.047, .51, .17, 4600), 'ghost': (.056, .46, .19, 4000),
    'kratos': (.021, .43, .19, 2700), 'portal': (.025, .42, .21, 5700),
    'hifi': (.008, .09, .094, 6400), 'doctor': (.009, .075, .068, 4200),
    'persona': (.007, .113, .085, 5300), 'splat': (.017, .16, .115, 4700),
    'mgs': (.013, .145, .109, 3000), 'nier': (.043, .61, .217, 3100),
    'zelda': (.055, .77, .235, 4500), 'strand': (.038, .45, .17, 2900),
    'ryza': (.012, .26, .14, 4600), 'sifu': (.018, .245, .174, 2900),
    'dmc': (.023, .32, .15, 4400), 'rescue': (.027, .39, .215, 2400),
    'wilds': (.044, .51, .19, 3100), 'dive': (.025, .33, .16, 3650),
    'drawn/arcane': (0.0125, 0.337, 0.064, 6170),
    'drawn/pt': (0.017, 0.59, 0.167, 3580),
    'flat/pt': (0.021, 0.68, 0.175, 3070),
    'focus/drawn/pt': (0.014, 0.315, 0.221, 3290),
    'focus/flat/pt': (0.014, 0.387, 0.29, 2390),
}


def reflections(dry, name):
    # Versions of a logo may have rooms of their own: 'drawn/pt', 'focus/flat/pt'.
    own = name if '/' in name else 'drawn/'+name
    key = own if own in SPACES else name.rsplit('/', 1)[-1]
    # Short studio reflections for cards, toys and map gestures.
    room = np.zeros_like(dry)
    if key not in SPACES:
        for i, (gap, amount) in enumerate([(.014, .126), (.031, .084), (.053, .071),
                                          (.089, .054), (.128, .037), (.17, .016)]):
            offset = round(gap*RATE)
            room[offset:] += dry[:-offset, ::-1 if i%2 == 0 else 1]*amount
        return room
    early, tail, gain, high = SPACES[key]
    rng = np.random.default_rng(crc32(name.encode()))
    for side in range(2):
        # Decorrelated, band-limited impulse with a fixed energy budget.
        at = round((early+.003*side)*RATE)
        t = np.arange(round(tail*RATE))/RATE
        ir = shaped(rng.standard_normal(len(t)), 185, high)*np.exp(-6*t/tail)
        ir /= np.linalg.norm(ir)
        ir[0] += .53
        direct = .68*dry[:, side]+.32*dry[:, 1-side]
        n = 1 << (len(ir)+len(dry)-2).bit_length()
        convolved = np.fft.irfft(np.fft.rfft(direct, n)*np.fft.rfft(ir, n), n)
        room[at:, side] = gain*convolved[:len(room)-at]
    return room


def render(folder, name, cuts, duration=COVER_MS/1000, target=-23):
    layers = {kind: np.zeros((round(duration*RATE), 2)) for kind in ('foley', 'tones')}
    for i, cut in enumerate(cuts):
        place(layers['foley' if cut[0] in TRIM else 'tones'], folder, f'{name}/{i}/{cut[1]}', *cut)
    dry = sum(layers.values())
    preview = name.startswith('focus/')
    room = reflections(dry, name) * (.55 if preview else 1)
    layers['room'] = room
    mix = envelope(dry+room, .003, .117 if preview else .07)
    if duration == COVER_MS/1000:
        # Clear the last 10 ms before the next frame, including reflections.
        mix[-round(.04*RATE):] *= np.interp(np.arange(round(.04*RATE))/RATE, [0, .03], [1, 0])[:, None]
    master = finish(mix, target)
    # Print the common gain curve so the layers sum back to the master.
    ratio = np.divide(master, dry+room, out=np.zeros_like(master), where=abs(dry+room)>1e-9)
    for kind, layer in layers.items():
        save(folder/'stems'/name/kind, layer*ratio)
    save(folder/'masters'/name, master)
    if not preview:
        encode(name, master)
    return master


def check_takes(folder):
    """Each foley cut belongs to exactly one event; one recording may hold several notes."""
    used = {}
    recordings = {}
    synthesis = set()
    for bank in [DRAWN, FLAT, DRAWN_FOCUS, FLAT_FOCUS, TRAVEL]:
        for key, events in bank.items():
            for take, _, width, *_ in events:
                if ':' in take:
                    if (take, width) in synthesis:
                        raise ValueError(f'{key}: repeated synthesis {take}, {width} ms')
                    synthesis.add((take, width))
                    continue
                if take in used or take not in TRIM:
                    raise ValueError(f'{key}: missing or repeated recording {take}, first in {used.get(take)}')
                used[take] = key
                digest = sha256(source(folder, take)[0].tobytes() + repr(TRIM[take]).encode()).digest()
                if digest in recordings:
                    raise ValueError(f'{take} duplicates audio in {recordings[digest]}')
                recordings[digest] = take
    if used.keys() != TRIM.keys():
        raise ValueError(f'Unused recordings {TRIM.keys()-used.keys()}')
    print(f'{len(used)} exclusive recordings and {len(synthesis)} individual gestures')


def effects(folder):
    if DRAWN.keys() != FLAT.keys() or MAP.keys() != TRAVEL.keys():
        raise ValueError('Mismatched edition keys')
    check_takes(folder)
    rendered = set()

    def unique(*args):
        x = render(folder, *args)
        digest = sha256(x.astype('<f4').tobytes()).digest()
        if digest in rendered:
            raise ValueError(f'Duplicate performance {args[0]}')
        rendered.add(digest)
        return x

    for kind, bank, previews in [('drawn', DRAWN, DRAWN_FOCUS), ('flat', FLAT, FLAT_FOCUS)]:
        if previews.keys() != bank.keys()-{'return'}:
            raise ValueError(f'{kind} focus cues do not match the destinations')
        voices = []
        for key in sorted(bank):
            name = key if kind == 'drawn' and key in STUDIO else kind+'/'+key
            unique(name, bank[key], COVER_MS/1000, -23+TRIMS.get(name, TRIMS.get(key, 0)))
            if key in previews:
                # Short performances have their own recordings, never sampled from a mark.
                clip = unique('focus/'+kind+'/'+key, previews[key], SLOT-.04, -27+TRIMS.get('focus/'+kind+'/'+key, .45*TRIMS.get(key, 0)))
                voices.append(np.pad(clip, ((0, round(SLOT*RATE)-len(clip)), (0, 0))))
        encode(kind+'/focus', np.vstack(voices), 24000, 6)
        print(f'{kind} {len(voices)} destinations + return')
    for name, duration in MAP.items():
        unique(name, TRAVEL[name], duration, MAP_LEVEL[name])
    print(f'{len(rendered)} distinct effects')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('folder', type=Path)
    parser.add_argument('--only', choices=['music', 'fx'])
    args = parser.parse_args()
    if args.only != 'fx':
        score(args.folder)
    if args.only != 'music':
        effects(args.folder)
