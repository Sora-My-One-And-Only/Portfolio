"""Two independent sound scores per world, keyed to src/lib/passage/*.ts.

Enter starts at frame zero of the shader. Arrive is triggered by the page
swap, not a fixed delay after entering. Event fields: offset in ms, instrument
and pitch in Hz, length in ms, relative level, optional stereo position(s).
"""
import numpy as np

from .music import RATE, pan
from .textures import texture

SCORES = {
    # Three shutters, 360 ms apart. A different guitar voicing on the reveal.
    'hifi': {
        'enter': [
            (38, 'silk:1422:605', 187, .22, -.55), (63, 'kick:74.4', 317, .83, -.18),
            (72, 'steel:73.416:0', 278, .49, -.33), (87, 'steel:110.03:1', 249, .51, -.33),
            (389, 'brush:517:1402', 167, .19, .12), (416, 'snare:182.7', 216, .6),
            (429, 'steel:146.84:2', 263, .374, .16), (441, 'amp:146.89:146.72', 180, .192),
            (756, 'silk:816:1924', 159, .171, .47), (775, 'kick:65.8', 348, .81, .21),
            (791, 'steel:98.02:0', 533, .484, .37), (807, 'steel:146.81:1', 504, .51, .15),
            (824, 'steel:196.01:2', 471, .408, -.05), (848, 'amp:98.2:97.85', 408, .29, .32),
            (997, 'sizzle:1833:3136', 391, .115, (.45, -.51)),
        ],
        'arrive': [
            (6, 'kick:68.6', 349, .61), (18, 'snare:201.5', 246, .28, .09),
            (21, 'steel:110.006:1', 751, .497, -.28), (34, 'steel:164.815:2', 715, .382, -.08),
            (46, 'steel:219.99:3', 685, .365, .13), (58, 'steel:329.617:4', 662, .263, .24),
            (86, 'amp:109.94:109.87', 563, .246, -.13), (138, 'silk:1343:633', 339, .129, (.52, -.41)),
        ],
    },
    # Concrete steps retreat into red light. Each row parts at a different depth.
    'control': {
        'enter': [
            (28, 'mist:109:222', 1462, .34), (146, 'gravel:116:492', 691, .148, (-.4, .44)),
            (222, 'thud:88.4', 274, .286, -.33), (417, 'thud:78.6', 309, .355, .27),
            (648, 'thud:64.3', 484, .593), (776, 'gravel:284:101', 525, .223),
            (659, 'choir:111:107.3', 1332, .297), (916, 'air:317:89', 768, .57),
            (1232, 'bass:55.7:50.4', 726, .45),
        ],
        'arrive': [
            (0, 'gravel:94:467', 501, .187, (0, -.62)), (74, 'mist:179:95', 782, .419),
            (114, 'gravel:405:162', 458, .229, (.15, .62)), (141, 'thud:86.7', 288, .28, -.32),
            (242, 'thud:72.3', 313, .317, .42), (493, 'thud:62.6', 401, .406),
            (211, 'choir:165.2:163.7', 907, .159),
        ],
    },
    # The tuning needle crosses the screen, the dial catches, CRT opens.
    'fallout': {
        'enter': [
            (0, 'key:291.1', 127, .351, -.21), (81, 'radio:173:475', 672, .113, (-.55, .3)),
            (115, 'sizzle:513:1551', 587, .108, -.3), (101, 'buzz:58:60', 1419, .245),
            (373, 'key:362.1', 66, .133, -.29), (499, 'key:368.2', 74, .157, -.14),
            (639, 'key:381.8', 68, .17, .04), (795, 'key:377.4', 78, .131, .26),
            (949, 'key:364.6', 91, .163, .44), (723, 'radio:347:229', 491, .129, (.13, .53)),
            (1183, 'wood:210.4', 155, .343), (1211, 'harmonic:329.634', 441, .225),
        ],
        'arrive': [
            (0, 'key:275.5', 137, .256, .08), (39, 'buzz:60.1:59.8', 682, .116),
            (88, 'silk:317:1812', 363, .105, (-.36, .47)), (113, 'harmonic:493.897', 396, .193),
            (249, 'harmonic:659.201', 537, .228), (355, 'radio:297:168', 304, .041),
        ],
    },
    # The screen folds down the leaf vein, then the two halves open.
    'forest': {
        'enter': [
            (44, 'silk:676:1210', 533, .167, (-.46, .19)), (174, 'wood:281.4', 119, .249, -.24),
            (217, 'wood:423.5', 104, .133, .05), (465, 'brush:363:917', 241, .113, .26),
            (599, 'wood:208.6', 216, .282, .2), (654, 'pluck:293.68', 611, .226, -.13),
            (893, 'silk:735:412', 457, .187, (.33, -.41)), (1162, 'wood:191.8', 236, .296),
            (1191, 'pluck:392.11', 579, .232),
        ],
        'arrive': [
            (8, 'brush:586:1104', 234, .078, -.38), (53, 'silk:441:820', 663, .158, (0, -.55)),
            (94, 'air:716:355', 742, .139, (.09, .54)), (115, 'wood:375.8', 122, .231, .14),
            (166, 'pluck:493.85', 645, .19, -.23), (346, 'harmonic:739.96', 634, .163, .26),
        ],
    },
    # Stretched metal cable, pin, balloon lift through the clouds.
    'mgs': {
        'enter': [
            (54, 'brush:714:322', 411, .115, -.14), (299, 'key:337.5', 88, .359),
            (313, 'iron:262.1', 193, .157, .14), (375, 'key:426.8', 87, .197, -.24),
            (438, 'steel:109.31:1', 328, .231), (543, 'mist:126:451', 548, .269),
            (721, 'slap:108.7', 138, .407), (737, 'thud:82.3', 266, .481),
            (742, 'air:261:571', 931, .369, (.21, -.16)), (857, 'silk:912:341', 572, .103, -.31),
            (1073, 'mist:427:104', 835, .272), (1268, 'iron:361.1', 218, .079, .17),
        ],
        'arrive': [
            (0, 'air:453:142', 879, .297, (-.25, .28)), (139, 'mist:275:135', 781, .183),
            (267, 'key:428.1', 97, .18, -.31), (294, 'iron:296.2', 144, .152, -.34),
            (329, 'thud:123.8', 202, .313, -.15), (394, 'radio:306:264', 122, .078, .16),
        ],
    },
    # Soft phone latch followed by the heavier, physical door behind it.
    'miside': {
        'enter': [
            (74, 'key:611.2', 94, .196), (100, 'harmonic:659.224', 435, .233, -.11),
            (222, 'harmonic:783.88', 395, .152, .16), (334, 'chip:779:766', 69, .048),
            (467, 'silk:968:336', 489, .136, (.27, -.18)), (688, 'wood:335.3', 146, .167),
            (722, 'choir:164.75:151.2', 979, .193), (908, 'mist:316:89', 658, .312),
            (1336, 'wood:135.7', 267, .318), (1395, 'thud:93.1', 301, .416),
            (1492, 'key:352.2', 109, .159),
        ],
        'arrive': [
            (5, 'key:267.1', 98, .261, .23), (64, 'wood:162.1', 173, .312, .12),
            (98, 'air:163:327', 489, .203, (.33, -.35)), (156, 'choir:248.1:241.8', 749, .156),
            (344, 'wood:183.9', 147, .118, -.21), (505, 'glass:660.35', 605, .132, -.39),
        ],
    },
    # Two viscous masses collide at .6 s, then break into smaller droplets.
    'splat': {
        'enter': [
            (0, 'air:327:1096', 445, .139, (-.72, -.07)), (86, 'drop:161:383', 231, .18, -.57),
            (218, 'drop:296:534', 189, .121, .44), (266, 'mist:326:586', 355, .18, (.66, -.03)),
            (482, 'drop:204:764', 246, .265, -.23), (553, 'slap:146.2', 131, .382),
            (572, 'thud:93.8', 313, .468), (579, 'gravel:603:1759', 333, .289, (-.36, .61)),
            (611, 'drop:139:674', 281, .361, .24), (653, 'drop:367:1221', 117, .173, -.38),
            (732, 'drop:268:862', 139, .191, .51), (892, 'drop:440:937', 98, .12, .67),
            (1055, 'drop:321:802', 114, .119, -.61), (1119, 'air:462:228', 409, .126),
        ],
        'arrive': [
            (5, 'slap:191.4', 92, .196), (10, 'drop:232:693', 193, .301, -.09),
            (51, 'dust:617:956', 248, .116, (.09, .42)), (125, 'drop:460:1051', 133, .211, .38),
            (248, 'drop:386:778', 127, .129, -.37), (493, 'drop:553:963', 92, .09, .11),
        ],
    },
    # Spinning brim accelerates; the catch is a soft cloth impact.
    'mario': {
        'enter': [
            (25, 'wood:387.1', 146, .173), (42, 'air:418:825', 307, .211, (-.58, .36)),
            (99, 'harmonic:391.947', 309, .221, -.22), (245, 'harmonic:493.83', 295, .193, .09),
            (336, 'silk:842:428', 248, .16, (.64, -.58)), (388, 'harmonic:587.29', 271, .197, .26),
            (529, 'air:569:1093', 270, .208, (-.42, .39)), (727, 'silk:948:512', 198, .151, (.38, -.23)),
            (823, 'wood:179.5', 191, .289), (854, 'thud:134.4', 251, .39),
            (913, 'mist:541:154', 489, .261), (1092, 'pluck:196.11', 446, .21),
        ],
        'arrive': [
            (8, 'wood:281.8', 136, .277), (21, 'kick:102.1', 211, .268),
            (83, 'pluck:392.03', 259, .213, -.18), (181, 'harmonic:523.21', 299, .241, .03),
            (291, 'harmonic:783.89', 465, .263, .2), (327, 'bell:1567.91', 316, .046, .24),
        ],
    },
    # Air folds inward, then a five-pointed opening blooms from the middle.
    'kirby': {
        'enter': [
            (26, 'mist:152:393', 1258, .234, (-.52, 0)), (116, 'air:242:877', 1227, .19, (.59, 0)),
            (312, 'harmonic:783.93', 468, .105, -.49), (572, 'harmonic:659.271', 398, .108, .41),
            (766, 'harmonic:523.22', 352, .146, -.29), (940, 'harmonic:391.87', 334, .176, .2),
            (1030, 'air:879:168', 369, .187), (1139, 'drop:232:388', 161, .181),
            (1328, 'thud:154.1', 186, .316), (1341, 'drop:192:869', 253, .319),
            (1412, 'harmonic:987.85', 401, .205),
        ],
        'arrive': [
            (8, 'harmonic:523.29', 559, .292), (71, 'harmonic:659.272', 598, .249, -.15),
            (129, 'harmonic:783.91', 641, .208, .24), (184, 'harmonic:1046.471', 687, .155, -.42),
            (229, 'harmonic:1318.5', 703, .082, .47), (41, 'air:337:1422', 721, .069, (0, .59)),
        ],
    },
}


def _shape(x, low, high):
    freq = np.fft.rfftfreq(len(x), 1/RATE)
    gain = ((1+(low/np.maximum(freq, 1))**4)*(1+(freq/high)**6))**-.5
    return np.fft.irfft(np.fft.rfft(x)*gain, len(x))


def passage(world, cue, length, rate):
    bus = np.zeros((round(length*RATE), 2))
    for event in SCORES[world][cue]:
        at, instrument, ms, level, *side = event
        x = texture(instrument, ms, f'passage/{world}/{cue}/{at}', _shape)
        x = _shape(x, 44, 7500)
        t = np.arange(len(x))/RATE
        x *= np.minimum(1, t/.002) * np.minimum(1, (ms*.001-t)/.028)
        x *= level / max(np.max(abs(x))*.28, np.sqrt(np.mean(x*x)))
        position = side[0] if side else 0
        if isinstance(position, tuple):
            position = np.linspace(*position, len(x))
        i = round(at*RATE/1000)
        bus[i:i+len(x)] += pan(x, position)
    # Short reflections to bind the hits. Longer, darker concrete room.
    size = 2.4 if world == 'control' else 1
    dry = bus.copy()
    for delay, gain in [(13, .119), (28, .077), (47, .054), (79, .043), (124, .032)]:
        n = round((delay + len(world)) * .001 * RATE * size)
        bus[n:] += gain * dry[:-n, ::-1]
    times = np.arange(int(length*rate))*RATE/rate
    return np.column_stack([np.interp(times, np.arange(len(x)), x) for x in bus.T])
