"""別テイクの録音から、押し音・場面転換・隠し物の返事を組む。ほかのページの完成音は使わない。"""

def sounds(world, pitch, takes):
    cues = {
        'air': (12, 0, -45), 'hover': (.15, .06, -44), 'select': (.31, .12, -34),
        'open': (.87, .29, -33), 'turn': (.4, .16, -38), 'chapter': (1.85, .8, -37),
        'enter': (2.35, .86, -32), 'arrive': (1.68, .72, -35), 'done': (1.24, .54, -31),
        'back': (.54, .24, -35),
    }
    # The old arrival take is only used for the optional echo. The two
    # passage sounds are written on the actual frame times in gate_audio.
    raw = {key: '备选/' + take for key, take in zip((k for k in cues if k != 'enter'), takes, strict=True)}
    mixes = {}
    for name, (duration, tail, _) in cues.items():
        if name in ('enter', 'arrive'):
            continue
        speed = pitch if name != 'air' else 1
        limit = (100, 3400 if name == 'hover' else 6200)
        sound = [(raw[name], None, duration * speed, speed, 1, 0, limit, tail)]
        mixes[world + '-' + name] = (duration, sound)
    for name, role, key in [('wake', 'done', 1.26), ('echo', 'arrive', .79)]:
        cues['egg-' + name] = (1.55, .52, -32)
        mixes[world + '-egg-' + name] = (1.55, [
            (raw['select'], None, .22, pitch * key, .5, 0, (190, 3700), .085),
            (raw[role], None, 1.32, pitch * key, .8, .1, (145, 5100), .46),
        ])
    return cues, mixes
