import { PointLight } from 'three';
import crag from '../../../assets/models/rescue/crag.pack?url';
import pier from '../../../assets/models/rescue/pier.pack?url';
import shoal from '../../../assets/models/rescue/shoal.pack?url';
import { built } from '../clad';
import { drift } from '../drift';
import { wind } from '../leaves';
import { put } from '../put';
import type { Room } from '../room';
import { water } from '../water';
import { angling } from './angling';

/** 隠した物（彩蛋）の場所。うきは、動かす側が書きかえる */
const PINS: NonNullable<Room['pins']> = {};

/** 長い夜が明けた、朝日の海。桟橋の先の明かりだけが、まだ消えずに残っている */
export const SEA: Room = {
  pins: PINS,
  shadow: { around: [0, 0, -6], reach: 18 },
  async build(stage) {
    const { scene, each } = stage;
    const [[deck, high, low]] = await Promise.all([
      Promise.all([pier, crag, shoal].map(built)),
      angling(stage, PINS),
    ]);
    scene.add(
      deck, put(high, [-14, 0, -23], 0.3, 1.1), put(high, [15.5, 0, -21], 1.75, 0.80), put(high, [27, -0.2, -40], 1.9, 1.25),
      put(low, [7.6, 0, -8.5], 0.4, 1.15), put(low, [-7.4, 0, -12.5], 2.7, 1.3), put(low, [10.6, -0.1, -13.5], 4.4, 0.8),
    );
    const lamp = new PointLight('#ffb469', 3, 5, 1.8);
    lamp.position.set(-1.55, 1.4, -10.48);
    const sea = water({ size: [400, 400], at: [0, 0, -120], deep: '#14343c', murk: 1, ripple: 1.2 });
    scene.add(lamp, sea.plane, drift({ count: 260, size: 0.03, box: [16, 6, 16], flow: [0.4, 0.06, 0.1], stray: 0.6, color: '#ffdcae', power: 1.4, opacity: 0.6, glow: true }));
    each(now => { wind.value = now.clock; sea.flow(now.clock); });
  },
};
