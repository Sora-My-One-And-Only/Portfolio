import { type Mesh, Vector3 } from 'three';
import type { PtWord } from '../../../content/world-words/pt';
import { type Egg, onTouch, say } from '../../pt/link';
import { mix, ramp } from '../maths';
import { plays, type Turn } from '../plays';
import type { Lap } from './laps';
import { LIT } from './look';
import { FIRST, GAP, type Place } from './path';
import { AJAR, BULBS, FAR, HALF, TABLE } from './plan';
import type { Gate, Things } from './things';

/** 彩蛋の、続く長さ・ひとことの出る間・動きを減らす設定で見せる形・ある章 */
const ACTS: Record<Egg, Turn<PtWord>> = {
  lamp: { long: 8, lines: [['shadow', 2.6, 6.0]], still: [3.6, 5], chapter: 0 }, gap: { long: 10, lines: [['busy', 1.5, 4.3]], still: [2.4, 5], chapter: 0 },
  photo: { long: 4.4, lines: [['next', 0.7, 3.9]], still: [1, 4.4], chapter: 1 }, bag: { long: 6, lines: [['empty', 1.7, 4.5]], still: [2.4, 5], chapter: 1 },
  dark: { long: 8, lines: [['bright', 0.6, 3.3]], still: [1.6, 5], chapter: 3 }, clock: { long: 6.4, lines: [['midnight', 3.2, 6.1]], still: [1.4, 5], chapter: 4 }, phone: { long: 6.6, lines: [['hello', 0.9, 4.9]], still: [2, 5], chapter: 4 },
  door: { long: 11, lines: [['bye', 0.4, 3.0]], still: [1.2, 5], chapter: 5 },
};
/** 灯りが、1 度だけ、ふっと落ちて、また点く（点滅はさせない）。at は、いちばん暗い時刻 */
const dip = (t: number, at: number) => (t < 0 ? 0 : ramp(at - 0.2, at - 0.03, t) * ramp(at + 0.42, at + 0.05, t));
const MORNING: Lap['mood'] = { one: ['#f3e9d2', 6.5], two: ['#f3e9d2', 6], day: ['#efe6cf', 0.5], air: ['#cfc8b2', 0.20], eyes: 0.6, haze: 0.003 };
/** ひとことの出る所：押せる所からの、ずれ（m）と、そこから左右どちらへ書くか（0 は、真ん中） */
const MOUTHS: Record<Egg, [number, number, number, -1 | 0 | 1]> = { lamp: [0.2, -0.62, 0.95, 0], gap: [0, 0.62, 0, 0], photo: [0, -0.13, 0, 0], bag: [0, 0.16, 0.10, -1], dark: [0, 0.30, 0, 0], clock: [0, 0.42, 0, 0], phone: [0, 0.50, 0, 0], door: [0, 0.80, 0, 0] };
/** 棚の上の紙袋の置き場所（右・手前・向き）。離れて戻るたびに、次へ替わる */
const BAGS = [[-0.10, 0.19, -0.28], [-0.02, 0.16, 0.95], [-0.17, 0.21, -1.75]] as const;
const H = TABLE.high, v = new Vector3();

/** 廊下に隠れた、ぬいぐるみのうさぎの出番。どれも、押されると始まり、終わると、もとの廊下に戻る */
export function cast(set: Things, calm: boolean) {
  const run = plays<Egg, PtWord>(ACTS, onTouch, line => say(line), calm), one = set.rabbit, parts: [Mesh, number][] = []; one.all.traverse(part => { if ((part as Mesh).isMesh) parts.push([part as Mesh, part.layers.mask]); });
  let [only, away, turned, lap, passed, seat, stood] = [false, false, false, 0, 0, { x: 0, y: 1.5, w: 0.3, h: 0.4, rail: 1.2 }, 0];
  /** 章ごとの、何度めに来たか・いまの章に着いてからの秒数。戻ってくると、見ていなかったところだけが、少し変わっている */
  const visits = [1, 0, 0, 0, 0, 0]; let here = 99; const bag = (which: number) => BAGS[which === 1 ? Math.max(0, visits[1] - 1) % BAGS.length : 0];
  /** 影だけを落とす（姿は見せない）か */
  const ghost = (on: boolean) => { if (on === only) return; only = on; parts.forEach(([part, mask]) => { part.layers.mask = on ? mask & 2 : mask; }); };
  const stand = (x: number, y: number, z: number, turn: number, size = 1) => { one.all.visible = true; one.all.position.set(x, y, z); one.all.rotation.set(0, turn, 0); one.all.scale.setScalar(size); };
  /** 机の上の場所（机の真ん中から、右・上・手前）に、こちらを向いて立つ */
  const onDesk = (x: number, y: number, z: number, size: number, turn = 0) => { set.desk.all.updateMatrixWorld(); v.set(x, y, z).applyMatrix4(set.desk.all.matrixWorld); stand(v.x, v.y, v.z, Math.PI / 2 + turn, size); };
  /** 記事の額の前に立ったとき、右に見えている端まで（m）。横に狭い窓では、額と額の真ん中が画面の外に出るので、見える所まで寄る */
  let room = 9; const gapOf = (tale: number) => FIRST + GAP * Math.round(tale) + Math.min(GAP / 2, room - 0.09);
  return {
    /** 家族写真の、壁の上の場所と、鍵掛けの上の端の高さ */
    fit(x: number, y: number, w: number, h: number, rail: number) { seat = { x, y, w, h, rail }; },
    beside(edge: number) { room = edge; },
    tick(dt: number, p: number, main: boolean, mouth: (at: Vector3) => { x: number; y: number }) {
      here += dt;
      run.tick(dt, p, main, egg => { const [x, y, z, to] = MOUTHS[egg]; return { ...mouth(this.spot(egg).at.clone().add(v.set(x, y, z))), to }; });
      const t = run.at('photo'); if (t >= 0.2 && !turned) { turned = true; away = !away; } if (t < 0) turned = false; if (Math.abs(p - 1) > 0.9) away = false;
    },
    /** 押せる所：場所と半径（m） */
    spot(egg: Egg): { at: Vector3; r: number } {
      if (egg === 'lamp') return { at: new Vector3(BULBS[1][0], BULBS[1][1] - 0.17, BULBS[1][2]), r: 0.17 }; if (egg === 'gap') return { at: new Vector3(AJAR.x + 0.27, 0.92, -FAR + 0.06), r: 0.24 }; if (egg === 'photo') return { at: new Vector3(-HALF + 0.05, seat.y, -seat.x), r: Math.min(seat.w, seat.h) * 0.46 };
      if (egg === 'door') return { at: new Vector3(0, 0.44, 0.16), r: 0.36 }; if (egg === 'dark') return { at: new Vector3(gapOf(stood), 1.02, -FAR + 0.3), r: 0.24 };
      set.desk.all.updateMatrixWorld(); const [x, y, z, r] = { bag: [bag(lap)[0], H + 0.14, bag(lap)[1] + 0.05, 0.12], clock: [-0.46, H + 0.06, 0.28, 0.115], phone: [0.40, H + 0.09, 0.28, 0.12] }[egg]; return { at: new Vector3(x, y, z).applyMatrix4(set.desk.all.matrixWorld), r };
    },
    at: run.at, look: run.look, get away() { return away; },
    /** 灯りの落ちている割合と、朝になっている割合 */
    dim: () => Math.max(dip(run.at('photo'), 0.2), dip(run.at('clock'), 0.2), dip(run.at('clock'), 2.7), dip(run.at('phone'), 0.2), dip(run.at('phone'), 5.3)),
    morning: () => { const t = run.at('clock'); return t > 0.2 && t < 2.7 ? MORNING : null; },
    /** 影の絵を、描き直す目印 */
    key: () => (Object.keys(ACTS) as Egg[]).map(egg => run.at(egg).toFixed(2)).join() + away,
    /** 吊り灯り 2 の、横への揺れ */
    sway: () => { const t = run.at('lamp'); if (t < 0 && !calm && lap === 0 && visits[0] > 1 && here < 9) return 0.085 * Math.exp(-here * 0.42) * Math.cos(here * 3.7) * ramp(9, 7, here) + 0.05 * run.look('lamp'); return (t < 0 ? 0 : 0.26 * Math.exp(-t * 0.40) * Math.sin(t * 3.7) * ramp(0, 0.25, t)) + 0.05 * run.look('lamp'); },
    /** 最後の戸の開き（1 で、開いている） */
    door: () => { const t = run.at('door'); return t < 0 ? 1 : 1 - ramp(3.1, 4.7, t) + ramp(8.0, 9.9, t); },
    /** 戸の丸い窓を、向こう側の影が通る：通りすぎた戸の数で、向きと、立ち止まる所が変わる */
    who(place: Place, time: number) { if (place.lap !== lap) { lap = place.lap; passed++; visits[lap]++; here = 0; } const far = place.door; LIT.uWho.value.set([0, mix(1.0, -1.0, ramp(7.0, 4.9, far)), mix(1.1, 0.40, ramp(7.0, 5.6, far)), 0, mix(-1.0, 1.0, ramp(7.0, 4.9, far)), 0][place.lap] + (calm ? 0 : 0.008 * Math.sin(time * 1.4)), [1, 2, 4].includes(place.lap) && far < 7 && far > 1.6 && !(place.lap !== 2 && passed % 3 === 0) ? 0.86 : 0); },
    passed: () => passed,
    /** lap 周めの廊下を整えたあと、うさぎと、押された物を、その時刻の形にする。main は、いま歩いている廊下か */
    pose(which: number, gate: Gate, own: Lap, place: Place, time: number, main: boolean, light?: Vector3) {
      ghost(false); const { sin, exp } = Math, at = (egg: Egg) => (main && ACTS[egg].chapter === which ? run.at(egg) : -1);
      if (which === 0) {
        const left = own.gap + 0.12 * Math.min(3, visits[0] - 1); let t = at('gap'); const near = main ? run.look('gap') : 0; if (t >= 0) { const shut = ramp(4.7, 5.0, t) * ramp(9.9, 8.6, t); set.bath.set(mix(left + 0.80 * ramp(0.1, 0.9, t) * ramp(4.95, 4.6, t), 0.004, shut)); const peek = ramp(0.8, 1.5, t) * ramp(4.6, 4.2, t); if (peek > 0) { stand(AJAR.x + mix(0.34, 0.02, peek), 0.02 * Math.abs(sin(t * 9)) * (1 - peek), -FAR - mix(0.55, 0.02, peek), -1.12, 1.16); one.set({ tilt: -0.16 * peek, turn: 0.10 * sin(t * 1.7), ears: 0.10 * sin(t * 2.1), arms: [0.10, 0.10] }); } } else set.bath.set(left + 0.05 * near);
        t = at('lamp'); if (t > 1 && t < 7.4) { const come = ramp(1.1, 2.5, t), go = ramp(6.0, 7.3, t), hop = Math.abs(sin(t * 5.2)) * 0.06 * (1 - ramp(2.2, 2.6, t) + ramp(5.9, 6.2, t)); stand(4.5 + mix(1.75, 0.10, come) - 2.1 * go, 0.46 + hop, -5.03, Math.PI, 1); one.all.scale.set(3.4, 1, 1); one.set({ tilt: 0.16 * sin(t * 1.9), ears: 0.20 * sin(t * 2.6), arms: [0.2, 0.3 + 1.9 * ramp(2.8, 3.4, t) * ramp(5.7, 5.2, t) + 0.28 * sin(t * 6)] }); ghost(true); }
      }
      if (which === 1 || which === 4) { const [x, z, turn] = bag(which); set.desk.bag.position.set(x, H, z); set.desk.bag.rotation.y = turn; }
      if (which === 1) {
        const t = at('bag'), stir = main ? run.look('bag') : 0, shake = t < 0 ? 0.022 * stir * sin(time * 21) : 0.05 * exp(-t * 3) * sin(t * 26) + 0.02 * ramp(4.6, 4.8, t) * exp(-(t - 4.6) * 3) * sin(t * 26); set.desk.bag.rotation.z = shake;
        if (t >= 0) { const up = ramp(0.7, 1.25, t) * ramp(5.2, 4.8, t), ears = ramp(0.45, 0.75, t) * ramp(5.4, 5.0, t); if (ears > 0) { const [x, z] = bag(1); onDesk(x - 0.004, H - 0.15 + 0.06 * ears + 0.18 * up, z - 0.008, 0.34, -0.28); one.set({ turn: 0.55 * sin((t - 1.2) * 1.5) * up, ears: 0.12 * sin(t * 4), tilt: 0.05, arms: [0, 0] }); } }
        const f = set.family().all; f.rotation.z = -0.035 * (passed > 3 ? 1 : 0) + 0.018 * (main ? run.look('photo') : 0); if (away && t < 0) { stand(-HALF + 0.052, seat.rail, -(seat.x + seat.w / 2 + 0.072), Math.PI / 2 - 0.25, 0.25); one.set({ turn: -0.3 + 0.25 * sin(time * 0.9), tilt: 0.12, ears: 0.10 * sin(time * 1.3), arms: [0.15, 0.4 + 0.9 * (calm ? 0.6 : ramp(0.2, 0.9, sin(time * 0.8)))] }); }
      }
      if (which === 3 && main) {
        // 額と額の間の、暗がりに立っている。光が当たっている間は動かず、光がそれたときに、いなくなる。狭い窓では、耳が絵に掛からないよう、反対へ首をかしげる
        const t = at('dark'), next = Math.round(Math.max(0, place.tale)), still = place.tale >= 0 && Math.abs(place.tale - next) < 0.1, lit = light ? Math.abs(light.x - gapOf(stood)) < 0.8 : false; if (stood !== next && t < 0 && !lit) stood = next;
        const gone = t < 0 ? 0 : ramp(3.6, 5.0, t); if (((stood === next && still) || lit) && gone < 1) { const hide = t < 0 ? 0 : ramp(0.25, 0.7, t); stand(gapOf(stood) + 0.03 + 0.55 * gone, 0.02 * Math.abs(sin(t * 5)) * (gone > 0 ? 1 : 0), -FAR + 0.30, mix(-0.12, 1.1, gone), 1.3); one.set({ turn: -0.35 * hide * (1 - gone), tilt: (room - 0.09 < GAP / 2 ? -1 : 1) * (0.10 + 0.10 * hide), nod: 0.10 * hide, ears: 0.05 * sin(time * 0.7) - 0.16 * hide, arms: [0.12, mix(0.12, 0.5, hide)], reach: [2.35 * hide * (1 - gone), 1.2 * hide * (1 - gone)] }); }
      }
      if (which === 4) {
        let t = at('clock'); LIT.uDial.value = 1 + 0.7 * (main ? run.look('clock') : 0); if (t > 0.2 && t < 2.7) { set.say('0:00'); onDesk(-0.45, H + 0.112, 0.19, 0.50, 0.12); const up = ramp(0.4, 1.0, t) * ramp(2.4, 1.9, t); one.set({ arms: [0.2 + 2.5 * up, 0.2 + 2.5 * up], tilt: 0.10 * sin(t * 2), nod: -0.12 * up, ears: 0.1 * sin(t * 2.4) }); }
        t = at('phone'); set.desk.call.all.rotation.z = main && t < 0 ? 0.012 * run.look('phone') * sin(time * 34) : 0; if (t > 0.2 && t < 5.3) { set.desk.call.rest(true, true); onDesk(0.105, H, 0.20, 0.62, 0.10); one.set({ turn: 0.18 + 0.10 * sin(t * 1.1), tilt: -0.16 + 0.05 * sin(t * 2.3), nod: 0.05 + 0.09 * ramp(1.9, 2.2, t) * ramp(2.8, 2.5, t), ears: 0.10 * sin(t * 1.7), arms: [0.14, 0.35], reach: [0, 2.15] }); }
      }
      if (which === 5 && gate === 'out') {
        const t = at('door'), open = this.door(), wave = calm ? 0.4 : 0.5 + 0.5 * sin(time * 5.2) * ramp(-0.2, 0.5, sin(time * 0.7)); if (t > 6.4 && t < 7.2) { const k = 0.016 * (exp(-((t - 6.55) ** 2) * 900) + exp(-((t - 6.85) ** 2) * 900)); set.door.leaves[0].rotation.y += k; set.door.leaves[1].rotation.y -= k; }
        LIT.uEyes.value = 1.15 * ramp(0.35, 0.02, open); if (open < 0.04) return; const bow = t < 0 ? 0 : ramp(0.3, 0.9, t) * ramp(2.4, 1.7, t), back = t < 0 ? 0 : ramp(2.3, 3.2, t) * ramp(9.4, 8.4, t); stand(0, t < 0 ? 0 : 0.10 * Math.max(0, sin((t - 0.02) * 9)) * ramp(0.36, 0.3, t), 0.16 + 0.55 * back, Math.PI, 1); one.set({ turn: 0.10 * sin(time * 0.5), tilt: 0.06, nod: 0.03 + 0.55 * bow, ears: 0.05 * sin(time * 0.9) + 0.18 * bow, arms: [0.16, mix(2.1 + 0.35 * wave, 0.16, bow)], reach: [0, 0.2 * (1 - bow)] });
      }
    },
    stop: run.stop,
  };
}
export type Cast = ReturnType<typeof cast>;
