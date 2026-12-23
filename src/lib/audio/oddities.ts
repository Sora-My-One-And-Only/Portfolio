import { createBag } from '../shuffle';
import { dropFar } from './distant-drop';
import { playSample } from './samples';
import { somewhere } from './space';

/** ページのまわりで、忘れたころに起きる物音 */
interface Oddity {
  sound: string;
  level: number;
  /** 床は足もと、よその部屋の電球は上のほうから聞こえる */
  height: number;
  /** 鳴っている間に、向きが動く角度 */
  sweep?: number;
}

const ODDITIES: Oddity[] = [
  { sound: 'floor-creak-01', level: 0.5, height: -0.5 },
  { sound: 'floor-creak-02', level: 0.5, height: -0.5 },
  { sound: 'floor-creak-03', level: 0.5, height: -0.5 },
  { sound: 'floor-creak-04', level: 0.45, height: -0.5 },
  // 後ろを、端から端まで歩いていく
  { sound: 'floor-creak-05', level: 0.5, height: -0.5, sweep: 170 },
  { sound: 'bulb-break-01', level: 0.34, height: 0.4 },
  { sound: 'bulb-break-03', level: 0.32, height: 0.4 },
  { sound: 'bulb-break-04', level: 0.34, height: 0.2 },
  { sound: 'bulb-break-05', level: 0.32, height: 0.6 },
];

/** 遠くで物が落ちる音（その場で合成する）も、ときどき混ぜる */
const DROP = 'drop';
const next = createBag<Oddity | typeof DROP>([...ODDITIES, DROP, DROP, DROP]);

export function stir(ctx: BaseAudioContext, noise: AudioBuffer, out: AudioNode) {
  const oddity = next();
  if (oddity === DROP) {
    // 重い物は強く響くので、ほかの物音にそろえる。
    const quieter = ctx.createGain();
    quieter.gain.value = 0.5;
    quieter.connect(out);
    dropFar(ctx, noise, quieter);
    return;
  }
  const { sound, level, height, sweep = 0 } = oddity;
  // 見えない所の気配にしたいので、真横から後ろに置く。
  const angle = sweep ? (180 - sweep / 2) * (Math.random() < 0.5 ? -1 : 1) : somewhere(55, 165);
  void playSample(ctx, out, sound, {
    level, height, angle,
    move: sweep ? (place, _, end) => place.moveTo(angle + sweep * Math.sign(angle), end) : undefined,
  });
}
