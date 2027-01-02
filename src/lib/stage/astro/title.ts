import { Group, Mesh, Quaternion, Vector3, type BufferGeometry } from 'three';
import type { Locale } from '../../../content/interface-copy';
import type { AstroTitle } from '../../../content/world-words/astro';
import { letter, slim } from './letters';
import { plant } from './planet';
import { toy } from './studio';

const FACES: Record<Locale, [string, number]> = { ja: ['800 $ "LINE Seed JP", sans-serif', 0.035], zh: ['900 $ "Noto Sans SC", sans-serif', 0.03], en: ['400 $ "Righteous", sans-serif', 0.075] };
interface Sign { mesh: Mesh; spot: Vector3; base: Quaternion; size: number; high: number; pop: number; up: number; lean: number; fall: number; down: boolean; late: number }
/** 字と字の間・字の並ぶ線の、真ん中の奥行きと、曲がりの半径・芝の分だけ持ち上げる高さ・字の大きさの上限 */
const [GAP, FORE, ARC, TURF, BIG] = [0.13, 4.9, 17, 0.12, 3.2];
/** 字の並ぶ線。真ん中が手前で、両端ほど奥へ下がる（舞台の手前の縁と、ほぼ平行）。x の所の、奥行きを返す */
export const line = (x: number) => FORE - x * x / (2 * ARC);
/** 隠れている子の、足もとから目までの高さ（背丈に対して）・書体を待つ長さ（ミリ秒） */
const [EYES, PATIENCE] = [0.66, 2500];

/** 字の上の、いちばん高くて平らな所（字の座標の、横と高さ）。ロボットが立つ */
function crest(shape: BufferGeometry, wide: number): [number, number] {
  const at = shape.getAttribute('position'), tops = Array.from({ length: 13 }, () => 0);
  for (let i = 0; i < at.count; i++) { const k = Math.round((at.getX(i) / wide + 0.5) * 12); if (tops[k] < at.getY(i)) tops[k] = at.getY(i); }
  let [best, mark] = [6, -9];
  for (let k = 2; k < 11; k++) { const near = tops.slice(k - 1, k + 2), score = Math.min(...near) * 2 - Math.max(...near) - Math.abs(k - 6) * 0.01; if (score > mark) { mark = score; best = k; } }
  return [(best / 12 - 0.5) * wide, tops[best]];
}

/** 表紙の、地平に立つ立体の字。何行もあるときは、積み木のように積む。指すとのけぞり、押すとつぶれる。1 つの字のうしろには、だれかいる */
export function title() {
  const all = new Group(), skin = toy();
  let signs: Sign[] = [], made = '', [stopped, building, hidden] = [false, false, 0];
  /** 字のうしろの隠れ場所と、字の上の、ロボットの立つ所 */
  const den = { spot: new Vector3(), base: new Quaternion(), ready: false, open: false };
  let perches: { spot: Vector3; base: Quaternion }[] = [], [tall, wide] = [1, 8];

  async function build({ rows, hide }: AstroTitle, locale: Locale, widest: number, room: number) {
    building = true;
    const [font, fat] = FACES[locale], cut: { shape: BufferGeometry | null; wide: number }[][] = [];
    // 書体が遅いときや、届かないときは、端末にある書体で先に作る（字ができないと、表紙に題名がないままになる）。あとから届いたら、作り直す
    const coming = Promise.allSettled([font, slim(font)].map(one => document.fonts.load(one.replace('$', '100px'), rows.join(''))));
    if (!await Promise.race([coming, new Promise<null>(next => { setTimeout(next, PATIENCE, null); })])) void coming.then(() => { made = ''; });
    for (const row of rows) {
      cut.push([]);
      for (const char of row) {
        if (stopped) return;
        cut.at(-1)!.push(char === ' ' ? { shape: null, wide: 0.28 } : letter(char, font, { fat }));
        // 1 字ずつ、画面を止めないように休みながら作る
        await new Promise(next => { setTimeout(next, 0); });
      }
    }
    const wides = cut.map(row => row.reduce((sum, one) => sum + one.wide + GAP, -GAP)), highs = cut.map(row => Math.max(...row.map(one => { one.shape?.computeBoundingBox(); return one.shape?.boundingBox?.max.y ?? 0; })));
    const size = Math.min(BIG, widest / Math.max(...wides), room / highs.reduce((sum, high) => sum + high, 0)), fresh: Sign[] = [], steps: (typeof perches)[] = [];
    cut.forEach((row, r) => {
      const high = TURF + highs.slice(r + 1).reduce((sum, one) => sum + one, 0) * size, tops: typeof perches = [];
      let x = -wides[r] / 2;
      for (const one of row) {
        const at = (x + one.wide / 2) * size;
        x += one.wide + GAP;
        if (!one.shape) continue;
        const mesh = new Mesh(one.shape, skin), [spot, base] = [new Vector3(), new Quaternion()];
        plant(at, line(at), base, spot, high - 0.06, at / ARC * 0.5);
        mesh.castShadow = mesh.receiveShadow = true;
        fresh.push({ mesh, spot, base, size, high, pop: 0, up: 0, lean: 0, fall: 0, down: false, late: fresh.length * 0.045 });
        const [cx, cy] = crest(one.shape, one.wide);
        tops.push({ spot: spot.clone().addScaledVector(AWAY.set(cx, cy, 0.17).applyQuaternion(base), size), base });
      }
      steps.push(tops);
    });
    // ロボットは、いちばん上の段に立つ。積み木のように積んで、下に張り出した段があるときは、その両端に立つ（上の段に立つと、標志に重なる）
    const low = wides.indexOf(Math.max(...wides)), out = low > 0 && (wides[low] - wides[low - 1]) * size > 2.4, tops = steps[out ? low : 0], away = steps[0][hide].spot;
    // 隠れている子のすぐとなりには立たせず、端の字へずらす
    const spots = (out ? [0, 1] : [0.2, 0.97]).map(k => { const one = tops[Math.round((tops.length - 1) * k)]; return one.spot.distanceTo(away) < 1.6 ? tops[k < 0.5 ? 0 : tops.length - 1] : one; });
    for (const old of signs) { old.mesh.geometry.dispose(); all.remove(old.mesh); }
    signs = fresh; perches = spots; hidden = hide; tall = highs[0] * size; wide = Math.max(...wides) * size / 2;
    for (const one of signs) all.add(one.mesh);
    const cover = signs[hidden];
    // 字が小さい（積んだ英語の）ときは、目から上だけがのぞくように、下の段のうしろへ沈める
    den.spot.copy(cover.spot).addScaledVector(AWAY.set(0, -Math.max(0, Math.min(cover.high, EYES * HIDER - tall)) / 0.75, -1).applyQuaternion(cover.base), 0.75); den.base.copy(cover.base); den.ready = true; den.open = false;
    building = false;
  }
  const [q, s] = [new Quaternion(), new Vector3()];
  let clock = 0;
  return {
    all, den, hidden: () => hidden, perches: () => perches,
    /** 字の並びの、真ん中から端まで */
    get wide() { return wide; },
    /** 指している字。off は、点から、指している線までの遠さ */
    near(off: (at: Vector3) => number) { let [best, far] = [-1, 0.58]; signs.forEach((one, i) => { if (one.down) return; const d = off(s.copy(one.spot).addScaledVector(AWAY.set(0, 1, 0).applyQuaternion(one.base), one.size * 0.45)) / one.size; if (d < far) { far = d; best = i; } }); return best; },
    push(i: number) {
      const one = signs[i];
      if (!one) return false;
      one.up -= 5.5; one.fall += 1.6;
      if (i !== hidden || den.open) return false;
      one.down = den.open = true;
      return true;
    },
    /** widest は、字の並びが広がってよい幅。room は、地面から標志までの高さ */
    tick(dt: number, words: AstroTitle, locale: Locale, widest: number, room: number, seen: boolean, over: number, calm: boolean) {
      const key = `${locale}:${words.rows.join('/')}:${widest.toFixed(1)}:${room.toFixed(1)}`;
      if (words.rows.length && key !== made && !building) { made = key; void build(words, locale, widest, room); clock = 0; }
      clock = seen ? clock + dt : 0;
      for (const [i, one] of signs.entries()) {
        const goal = seen && clock > one.late ? 1 : 0;
        if (calm) { one.pop = +seen; one.lean = one.down ? 1.42 : 0; }
        else {
          if (goal) { one.up += ((goal - one.pop) * 210 - one.up * 12.5) * dt; one.pop = Math.max(0, one.pop + one.up * dt); } else { one.pop *= Math.exp(-dt * 20); one.up = 0; }
          // 指すとのけぞる。倒れた字は、手前へ寝たまま
          one.fall += (((one.down ? 1.42 : over === i ? -0.34 : 0) - one.lean) * 120 - one.fall * 9) * dt;
          one.lean += one.fall * dt;
        }
        one.mesh.visible = one.pop > 0.02;
        one.mesh.position.copy(one.spot);
        if (one.down && one.high) {
          // 上の段の字は、倒れながら、手前の地面まで落ちる
          const k = Math.min(1, Math.max(0, one.lean / 1.42));
          one.mesh.position.addScaledVector(AWAY.set(0, -one.high * k * k, 1.8 * k).applyQuaternion(one.base), 1);
        }
        one.mesh.quaternion.copy(one.base).multiply(q.setFromAxisAngle(s.set(1, 0, 0), one.lean));
        const wide = one.size * (1 + (1 - Math.min(1.4, one.pop)) * 0.42);
        one.mesh.scale.set(wide, one.size * Math.max(0.01, one.pop), one.size);
      }
      return signs.length > 0;
    },
    stop() { stopped = true; },
  };
}
const AWAY = new Vector3();
/** 字のうしろに隠れている子の背丈（crew.ts） */
export const HIDER = 1.75;
