import { soundFX } from '../sound';
import { calm, isPointed, keepDrawing, poked, tell } from '../stage/egg';
import { between, type Bits, type Screen } from './bits';
import { metre, onRidge, sizeOf, type Hill } from './rebirth-hill';
import type { Moment } from './runner';
import type { Sprite } from './sprites';

/**
 * 花の間から、ときどき顔を出す、黄色い雛。なでると飛び出してきて、そのあとは、ページについてくる：
 * いま見えている窓の縁へ飛び移って、とまる。お礼では、題名の上から、隕石を見上げる
 */

/** とまる所：窓の、上の縁の横の位置（0〜1）。bare は、うしろが透ける所や文字の上で、値は、縁から足もとを下げる分（高さに対する割合） */
interface Perch { of: string; x: number; bare?: number }
const PERCHES: Perch[] = [
  { of: '.rb-status', x: 0.8 },
  { of: '.rb-slots', x: 0.84 },
  { of: '.rb-analysis > header', x: 0.72 },
  { of: '.rb-talk', x: 0.8, bare: 0 },
  { of: '.rb-ending h2 span:last-child', x: 0.92, bare: 0.13 },
];
/** 狭い画面では、マテリアの列のすぐ上に見出しの文があるので、その文の上に */
const SLIM: Perch[] = PERCHES.map(one => (one.of === '.rb-slots' ? { of: '.rb-works > header p', x: 0.86, bare: -0.12 } : one));
/** 丘の、隠れている所（絵の中の横の位置） */
const NEST = { wide: 0.418, square: 0.418, slim: 0.525 };
/** ヘッダーに隠れる高さと、飛び移る時間。耳の先までの高さと、目だけを出して沈める深さ（m） */
const HEADER = 62, FLIGHT = 0.85, TALL = 0.72, DUCK = 0.29;

/** 足もとの場所と、1 m の長さ（px）。mid は、窓やヘッダーに隠れずに見えている所の、真ん中の高さ（押す所を、そこに重ねる） */
interface Spot { x: number; y: number; size: number; mid: number }
type Place = Spot & { key: string; hidden: boolean };

export function chickAct(bits: Bits) {
  const pat = poked('chick', 'chirp', 'flutter', 'pet');
  let found = false, pats = 0;
  let here = '', from: Spot | null = null, left = -1e6, spot: Spot | null = null;
  let happy = -1e6, blink = 3, tilt = 6, faces = 1, peek = 0, lost = 0;
  let pin: readonly [number, number] | null = null;
  tell('chick', '');

  /** いま見えている、とまれる所 */
  function places(hill: Hill, { chapter }: Moment, { wide, high }: Screen): Place[] {
    const slim = wide < 1024, all: Place[] = [], size = Math.min(172, Math.max(112, high * 0.15)) * (slim ? 0.82 : 1);
    if (chapter < 0.5) {
      const [u, v] = onRidge(hill, NEST[sizeOf(hill)], 0.10), x = u * wide, tall = metre(hill) * high;
      // 低くて狭い画面では、題名の帯が、花の上までかかる。帯に隠れないように、帯の上へ背のびさせる
      const band = document.querySelector<HTMLElement>('.rb-cover p'), brim = band && x < band.offsetWidth ? band.offsetTop : high, y = Math.min((1 - v) * high, brim + 0.16 * tall);
      all.push({ key: 'nest', x, y, size: tall, mid: (y - TALL * tall + Math.min(y, brim)) / 2, hidden: true });
    }
    for (const { of, x, bare } of slim ? SLIM : PERCHES) {
      const at = document.querySelector(of)?.getBoundingClientRect();
      if (!at?.width || at.top > high * 0.94) continue;
      // ヘッダーとのすき間が足りなければ、窓のうしろへ沈んで、目から上だけをのぞかせる
      const top = at.top + at.height * (bare ?? 0) + 2, room = top - HEADER, need = TALL * size, duck = bare === undefined ? Math.min(DUCK * size, Math.max(0, need - room)) : 0;
      if (room > (bare === undefined ? 0.2 : 0.5) * size) all.push({ key: of, x: at.left + at.width * x, y: top + duck, size, mid: (Math.max(HEADER, top + duck - need) + top) / 2, hidden: false });
    }
    return all;
  }

  return {
    /** 見つけてもらって、ついてきているか */
    found: () => found,
    pin: () => pin,
    /** gaze は、隕石を見上げているか */
    step(now: number, hill: Hill, moment: Moment, screen: Screen, gaze: boolean): { sprites: Sprite[]; hidden: boolean } {
      const fresh = pat(), all = places(hill, moment, screen), nothing = { sprites: [], hidden: false };
      pin = null;
      if (!found) {
        const nest = all.find(({ key }) => key === 'nest');
        if (!nest) return nothing;
        // いつもは、頭だけ。指されると、背のびをする
        const over = isPointed('chick');
        peek += ((over ? 1 : 0) - peek) * (calm ? 1 : 0.16);
        spot = { ...nest, y: nest.y - 0.13 * peek * nest.size };
        if (fresh) { found = true; here = 'nest'; from = { ...spot }; left = now; tell('chick', 'out'); }
      } else {
        // 見えている所のうち、いまの所にとまり続ける。見えなくなったら、画面の真ん中に近い所へ
        const best = all.find(({ key }) => key === here) ?? all.sort((a, b) => Math.abs(a.y - screen.high * 0.45) - Math.abs(b.y - screen.high * 0.45))[0];
        if (!best) {
          // とまる所がない間は、画面の外で待つ
          if (now - lost > 0.3 && here) { here = ''; from = spot; left = now; }
        } else {
          lost = now;
          if (best.key !== here) {
            const away = !here || !spot || spot.y < -spot.size || spot.y > screen.high + spot.size * 2;
            from = away ? { ...best, x: screen.wide * 1.08, y: Math.max(120, best.y - best.size * 1.4) } : { ...spot! };
            left = now;
            here = best.key;
            if (!calm) soundFX.playEgg('flutter', { level: 0.7, pan: best.x / screen.wide * 1.2 - 0.6 });
          }
        }
        const goal = best ?? { x: screen.wide * 1.12, y: screen.high * 0.2, size: spot?.size ?? 150, mid: 0 };
        const t = calm ? 1 : Math.min(1, (now - left) / FLIGHT);
        if (t < 1 && from) {
          const k = t * t * (3 - 2 * t), arc = Math.sin(Math.PI * t) * Math.max(0.42 * goal.size, Math.min(0.16 * screen.high, Math.abs(goal.x - from.x) * 0.3));
          spot = { x: from.x + (goal.x - from.x) * k, y: from.y + (goal.y - from.y) * k - arc, size: from.size + (goal.size - from.size) * k, mid: goal.mid };
          if (Math.abs(goal.x - from.x) > 20) faces = goal.x > from.x ? 1 : -1;
        } else {
          if (!best) return nothing;
          spot = goal;
          from = null;
        }
      }

      const flying = from !== null, age = now - happy;
      if (fresh) {
        happy = now;
        pats++;
        const pan = spot.x / screen.wide * 1.2 - 0.6;
        if (pats === 1) soundFX.playEgg('flutter', { pan });
        soundFX.playEgg(pats % 2 ? 'chirp' : 'pet', { pan, wait: pats === 1 ? 0.12 : 0 });
        if (!calm) for (let i = 0; i < 6; i++) bits.add({ cell: 'fluff', x: spot.x + between(-0.12, 0.12) * spot.size, y: spot.y - between(0.16, 0.4) * spot.size, size: spot.size * between(0.6, 1.1), vx: between(-0.5, 0.5), vy: between(0.3, 1), spin: between(-2, 2), drag: 2.6, fall: 0.35, sway: 0.25, beat: 2.2, life: between(1.4, 2.4) }, now);
      }
      if (now > blink + 0.13) blink = now + between(1.6, 5);
      if (now > tilt + 1.2) tilt = now + between(4, 9);
      const pleased = now - happy < 1.25;
      const mood = flying ? 'hop' : gaze ? 'awe' : pleased ? (pats % 2 && now - happy < 0.45 ? 'chirp' : 'happy') : now > blink && !calm ? 'blink' : (isPointed('chick') && found) || (now > tilt && !calm) ? 'tilt' : 'idle';
      const night = moment.chapter > 2.55, cell = mood === 'awe' ? 'chick-awe' : `${night ? 'dusk' : 'chick'}-${mood}`;
      // 羽ばたき・なでられたときの弾み・ふだんの息づかい
      const flap = flying ? Math.sin(now * 62) : 0, wobble = pleased ? Math.exp(-(now - happy) * 4.5) * Math.sin((now - happy) * 21) : 0, breath = calm ? 0 : 0.010 * Math.sin(now * 2.6);
      if (flying || pleased || age < 1.5) keepDrawing();
      const { x, y, size, mid } = spot, bounce = pleased && !calm ? Math.abs(Math.sin((now - happy) * 9)) * 0.05 * Math.max(0, 1 - (now - happy) / 0.8) : 0;
      if (y > -size && y < screen.high + size * 0.3) pin = [x / screen.wide, 1 - mid / screen.high];
      return {
        hidden: here === 'nest' || !found,
        sprites: [{
          cell, at: [x / screen.wide, 1 - (y + (0.02 * flap - bounce) * size) / screen.high], size: size / screen.high,
          squash: [(flying ? faces : 1) * (1 - 0.06 * wobble + 0.05 * flap), 1 + 0.10 * wobble + breath - 0.06 * flap], turn: flying ? -faces * 0.10 : 0,
        }],
      };
    },
  };
}
export type Chick = ReturnType<typeof chickAct>;
