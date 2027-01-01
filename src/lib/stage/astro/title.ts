import { Group, Mesh, Quaternion, Vector3, type BufferGeometry } from 'three';
import type { Locale } from '../../../content/interface-copy';
import type { AstroTitle } from '../../../content/world-words/astro';
import { letter, slim } from './letters';
import { plant, R } from './planet';
import { toy } from './studio';

const FACES: Record<Locale, [string, number]> = { ja: ['800 $ "LINE Seed JP", sans-serif', 0.035], zh: ['900 $ "Noto Sans SC", sans-serif', 0.03], en: ['400 $ "Righteous", sans-serif', 0.075] };
interface Sign { mesh: Mesh; spot: Vector3; base: Quaternion; size: number; high: number; pop: number; up: number; lean: number; fall: number; down: boolean; late: number }
/** 字と字の間と、字の立つ所（真ん中から、少し手前） */
const GAP = 0.13;
export const LAT = 0.26;
/** 隠れている子の、足もとから目までの高さ */
const EYES = 0.9;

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
  let perches: { spot: Vector3; base: Quaternion }[] = [], tall = 1;

  async function build({ rows, hide }: AstroTitle, locale: Locale, widest: number, room: number, lift: number) {
    building = true;
    const [font, fat] = FACES[locale], cut: { shape: BufferGeometry | null; wide: number }[][] = [];
    await Promise.all([font, slim(font)].map(one => document.fonts.load(one.replace('$', '100px'), rows.join(''))));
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
    const size = Math.min(1.9, widest * R / Math.max(...wides), room / highs.reduce((sum, high) => sum + high, 0)), fresh: Sign[] = [], steps: (typeof perches)[] = [];
    cut.forEach((row, r) => {
      const high = lift + highs.slice(r + 1).reduce((sum, one) => sum + one, 0) * size, tops: typeof perches = [];
      let x = -wides[r] / 2;
      for (const one of row) {
        const lon = (x + one.wide / 2) * size / (R + high) / Math.cos(LAT);
        x += one.wide + GAP;
        if (!one.shape) continue;
        const mesh = new Mesh(one.shape, skin), [spot, base] = [new Vector3(), new Quaternion()];
        plant(0, lon, LAT, base, spot, high - 0.06);
        mesh.castShadow = mesh.receiveShadow = true;
        fresh.push({ mesh, spot, base, size, high, pop: 0, up: 0, lean: 0, fall: 0, down: false, late: fresh.length * 0.045 });
        const [cx, cy] = crest(one.shape, one.wide);
        tops.push({ spot: spot.clone().addScaledVector(AWAY.set(cx, cy, 0.17).applyQuaternion(base), size), base });
      }
      steps.push(tops);
    });
    // ロボットは、いちばん上の段に立つ。積み木のように積んで、下に張り出した段があるときは、その両端に立つ（上の段に立つと、標志に重なる）
    const low = wides.indexOf(Math.max(...wides)), out = low > 0 && (wides[low] - wides[low - 1]) * size > 1.5, tops = steps[out ? low : 0], away = steps[0][hide].spot;
    // 隠れている子のすぐとなりには立たせず、端の字へずらす
    const spots = (out ? [0, 1] : [0.12, 0.94]).map(k => { const one = tops[Math.round((tops.length - 1) * k)]; return one.spot.distanceTo(away) < 0.8 ? tops[k < 0.5 ? 0 : tops.length - 1] : one; });
    for (const old of signs) { old.mesh.geometry.dispose(); all.remove(old.mesh); }
    signs = fresh; perches = spots; hidden = hide; tall = highs[0] * size;
    for (const one of signs) all.add(one.mesh);
    const cover = signs[hidden];
    // 字が小さい（積んだ英語の）ときは、目から上だけがのぞくように、下の段のうしろへ沈める
    den.spot.copy(cover.spot).addScaledVector(AWAY.set(0, -Math.max(0, Math.min(cover.high, EYES - tall)) / 0.42, -1).applyQuaternion(cover.base), 0.42); den.base.copy(cover.base); den.ready = true; den.open = false;
    building = false;
  }
  const [q, s] = [new Quaternion(), new Vector3()];
  let clock = 0;
  return {
    all, den, hidden: () => hidden, perches: () => perches, tall: () => tall,
    near(at: Vector3) { let [best, far] = [-1, 0.95]; signs.forEach((one, i) => { const d = s.copy(one.spot).addScaledVector(AWAY.set(0, 1, 0).applyQuaternion(one.base), one.size * 0.45).distanceTo(at) / one.size; if (d < far) { far = d; best = i; } }); return best; },
    push(i: number) {
      const one = signs[i];
      if (!one) return false;
      one.up -= 5.5; one.fall += 1.6;
      if (i !== hidden || den.open) return false;
      one.down = den.open = true;
      return true;
    },
    /** widest は、字の並びが広がってよい角度。room は、地面から標志までの高さ。lift は、地平の線に隠れる高さ（字の足もとを、そこまで持ち上げる。隠れると、P が D に見える） */
    tick(dt: number, words: AstroTitle, locale: Locale, widest: number, room: number, lift: number, seen: boolean, over: number, calm: boolean) {
      const key = `${locale}:${words.rows.join('/')}:${widest.toFixed(2)}:${room.toFixed(1)}:${lift}`;
      if (words.rows.length && key !== made && !building) { made = key; void build(words, locale, widest, room, lift); clock = 0; }
      if (seen) clock += dt;
      for (const [i, one] of signs.entries()) {
        const goal = seen && clock > one.late ? 1 : 0;
        if (calm) { one.pop = +seen; one.lean = one.down ? 1.42 : 0; }
        else {
          one.up += ((goal - one.pop) * 210 - one.up * 12.5) * dt;
          one.pop = Math.max(0, one.pop + one.up * dt);
          // 指すとのけぞる。倒れた字は、手前へ寝たまま
          one.fall += (((one.down ? 1.42 : over === i ? -0.34 : 0) - one.lean) * 120 - one.fall * 9) * dt;
          one.lean += one.fall * dt;
        }
        one.mesh.visible = one.pop > 0.02;
        one.mesh.position.copy(one.spot);
        if (one.down && one.high) {
          // 上の段の字は、倒れながら、手前の地面まで落ちる
          const k = Math.min(1, Math.max(0, one.lean / 1.42));
          one.mesh.position.addScaledVector(AWAY.set(0, -one.high * k * k, 1.5 * k).applyQuaternion(one.base), 1);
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
