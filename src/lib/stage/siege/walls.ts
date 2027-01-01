import { Mesh, type Vector3Tuple } from 'three';
import { clamp, dice, mix, ramp } from '../maths';
import { gate, type Gate, type Point, spread } from './gate';
import { type Den, stuff, type Surface } from './look';
import { HALF, HIGH, HOLE, SHOT, WALLS } from './plan';
import { type Box, crack, FLY, middle, rect, type Shard, slabs, splinter, STAYS } from './shards';

export const THICK = 0.12; const AREA: Box = [-2.05, 0.3, 2.05, 2.94];
/** 壁の質感。名前は assets/surfaces */
export type Skins = Record<'plaster' | 'brick' | 'steel' | 'panel' | 'concrete' | 'plank' | 'wood' | 'cement', Surface>;

/** 穴の形：角の丸い、いびつな四角。絵にかかるかけらは、必ず外れる */
function inside(poly: Point[], seed: number) {
  const [x, y] = middle(poly), a = Math.atan2(y - HOLE.y, x), wobble = 0.10 * Math.sin(a * 3 + seed) + 0.09 * Math.sin(a * 5 + seed * 2.1) + 0.07 * Math.sin(a * 9 + seed * 3.7);
  if (Math.abs(x / (HOLE.wide / 2)) ** 5 + Math.abs((y - HOLE.y) / (HOLE.high / 2)) ** 5 < 1 + wobble) return true;
  return poly.some(([ax, ay], i) => { const [bx, by] = poly[(i + 1) % poly.length]; return [0, 0.34, 0.67].some(t => Math.abs(mix(ax, bx, t)) < SHOT.wide / 2 + 0.07 && Math.abs(mix(ay, by, t) - HOLE.y) < SHOT.high / 2 + 0.07); });
}
/** 穴のまわりの、割れない所 */
const around = (more: Partial<Shard> = {}): Shard[] => { const [x0, y0, x1, y1] = AREA; return ([[-HALF, 0, x0, HIGH], [x1, 0, HALF, HIGH], [x0, 0, x1, y0], [x0, y1, x1, HIGH]] as Box[]).map(box => ({ poly: rect(box), at: STAYS, ...more })); };
/** 飛び方。ほとんどは奥へ、いくつかは手前へこぼれる */
function burstOut(poly: Point[], i: number, seed: number, power: number, near = 0.2): Pick<Shard, 'go' | 'spin'> {
  const [x, y] = middle(poly), r = (k: number) => dice(i, seed, k), back = r(1) > near, go: Vector3Tuple = [x * (0.4 + 0.9 * r(2)) * power, (0.3 + 1.7 * r(3) + (y - HOLE.y) * 0.7) * power, back ? -(1.3 + 2.8 * r(4)) * power : 0.5 + 0.9 * r(4)];
  return { go, spin: [(r(5) - 0.5) * 5, (r(6) > 0.5 ? 1 : -1) * Math.PI * (0.5 + Math.floor(r(7) * 2))] };
}

export interface Kind { shards: Shard[]; skin: keyof Skins; size: number; bump: number; /** 割れ口の色 */ core: string; tint: string; /** 全部が外れるまで（秒） */ long: number; paint?: string; glow?: string; /** 破れている途中に、光の面へ描き足すもの */ trace?: (to: Gate, burst: number) => void; /** はじめから開いている所（戸口）。浮かせて打ちつけた板だけが、光をさえぎる */ back?: Point[] }

/** 四角く貼った、だいだい色の帯。破れる瞬間に、はじけ飛ぶ */
const TAPE: Shard[] = ([[-1.22, 2.30, 1.22, 2.40], [-1.22, 0.84, 1.22, 0.94], [-1.32, 0.84, -1.22, 2.40], [1.22, 0.84, 1.32, 2.40], [-0.10, 1.50, 0.10, 1.74]] as Box[]).map((box, i) => ({ poly: rect(box), at: 0, lift: 0.075, thick: i > 3 ? 0.06 : 0.03, tint: i > 3 ? '#20272e' : '#e8742a', gloss: 0.3, go: [(i % 2 ? 1 : -1) * 0.8, 1.2, -2.4], spin: [2, -4] }));
/** 1 枚目：石こうの壁。四角く貼った帯が、いちどに抜く */
function plaster(): Kind {
  const loose = crack(AREA, 0.27, 0.85, 11).map((poly, i): Shard => (inside(poly, 1) ? { poly, at: 0.02 + 0.05 * dice(i, 3, 9), ...burstOut(poly, i, 21, 1.25) } : { poly, at: STAYS }));
  return { shards: [...loose, ...around(), ...TAPE], skin: 'plaster', size: 2.6, bump: 0.5, core: '#d8cfbd', tint: '#8ea4b2', long: 0.4 };
}
/** 2 枚目：れんが。大きな槌で、3 回 */
function bricks(): Kind {
  const [long, high] = [0.30, 0.1], hits: [number, number, number][] = [[-0.85, 1.95, 0.02], [0.82, 1.32, 0.36], [-0.05, 1.66, 0.72]], shards: Shard[] = [];
  for (let j = 0; j < 31; j++) for (let i = -15; i < 15; i++) {
    const x = Math.max(-HALF, (i + (j % 2 ? 0.5 : 0)) * long), x1 = Math.min(HALF, (i + (j % 2 ? 1.5 : 1)) * long); if (x1 - x < 0.03) continue;
    const cell = rect([x, j * high, x1, (j + 1) * high]), poly = rect([x + 0.006, j * high + 0.006, x1 - 0.006, (j + 1) * high - 0.006]), n = j * 40 + i + 20, shade = 0.62 + 0.5 * dice(n, 1, 7), tint = `rgb(${[178 * shade, (116 + 14 * dice(n, 2, 7)) * shade, 96 * shade].map(Math.round).join(' ')})`, out = inside(cell, 5), [mx, my] = middle(poly);
    const hit = out ? hits.find(([hx, hy, at]) => Math.hypot(mx - hx, my - hy) < 0.78 || at > 0.7)! : null; shards.push({ poly, tint, at: hit ? hit[2] + 0.10 * dice(n, 3, 7) : STAYS, ...hit && burstOut(poly, n, 33, 0.95, 0.26) });
    // 目地：残る所だけ、少し奥まった所に
    if (!out) shards.push({ poly: cell, tint: '#5d5a55', at: STAYS, thick: THICK - 0.022, gloss: 0.05 });
  }
  return { shards, skin: 'concrete', size: 0.9, bump: 0.6, core: '#a4664a', tint: '#ffffff', long: 1.2 };
}
/** 3 枚目：鉄の板。赤く光る線が 1 周して、板がまるごと倒れる */
const CUT: Point[] = (() => { const [w, h, c] = [HOLE.wide / 2, HOLE.high / 2, 0.24]; return ([[-w + c, -h], [w - c, -h], [w, -h + c], [w, h - c], [w - c, h], [-w + c, h], [-w, h - c], [-w, -h + c]] as Point[]).map(([x, y]) => [x, y + HOLE.y]); })(), BURN = 1.0;
/** 線が回る順（左の下の角から、1 周） */
const ROUND = CUT.reduce<{ at: Point; far: number }[]>((all, at, i) => { const old = CUT[(i || 1) - 1]; return [...all, { at, far: i ? all[i - 1].far + Math.hypot(at[0] - old[0], at[1] - old[1]) : 0 }]; }, []), GIRTH = ROUND[7].far + Math.hypot(CUT[0][0] - CUT[7][0], CUT[0][1] - CUT[7][1]);
function steel(): Kind {
  const [w, h, c] = [HOLE.wide / 2, HOLE.high / 2, 0.24], [x0, x1, y0, y1] = [-w, w, HOLE.y - h, HOLE.y + h], fall: Partial<Shard> = { mid: [0, HOLE.y - 0.1], go: [0, 0.1, -1.15], spin: [0, -Math.PI / 2] }, stay = (box: Box, more: Partial<Shard> = {}): Shard => ({ poly: rect(box), at: STAYS, gloss: 0.5, metal: 0.75, ...more });
  const corner = (x: number, y: number, sx: number, sy: number): Shard => ({ poly: sx * sy > 0 ? [[x, y], [x + c * sx, y], [x, y + c * sy]] : [[x, y], [x, y + c * sy], [x + c * sx, y]], at: STAYS, gloss: 0.5, metal: 0.75 });
  const ribs = [-3.7, -2.75, 2.75, 3.7].map(x => stay([x - 0.045, 0, x + 0.045, HIGH], { lift: 0.085, thick: 0.07, gloss: 0.55 })), bars = [0.30, 2.84].map(y => stay([-HALF, y - 0.05, HALF, y + 0.05], { lift: 0.08, thick: 0.06, gloss: 0.55 }));
  return { shards: [{ poly: CUT, at: BURN, gloss: 0.5, metal: 0.75, ...fall }, ...[-0.72, 0.72].map((x): Shard => ({ poly: rect([x - 0.05, y0 + 0.12, x + 0.05, y1 - 0.12]), at: BURN, lift: 0.085, thick: 0.05, gloss: 0.55, metal: 0.75, ...fall })), stay([-HALF, 0, x0, HIGH]), stay([x1, 0, HALF, HIGH]), stay([x0, 0, x1, y0]), stay([x0, y1, x1, HIGH]), corner(x0, y0, 1, 1), corner(x1, y0, -1, 1), corner(x1, y1, -1, -1), corner(x0, y1, 1, -1), ...ribs, ...bars],
    skin: 'steel', size: 1.7, bump: 0.8, core: '#6d747a', tint: '#8fa3b2', long: 2.0,
    // 板の継ぎ目と、鋲
    paint: 'if (rest.z > 0.5) { vec2 g2 = abs(fract(vec2(vSpot.x / 0.95 + 0.5, vSpot.y / 1.55)) - 0.5) * vec2(0.95, 1.55), s2 = vec2(0.475, 0.775) - g2; float seam = min(s2.x, s2.y); base *= 0.55 + 0.45 * smoothstep(0.004, 0.012, seam); vec2 riv = vec2(seam - 0.045, abs(fract((s2.x < s2.y ? vSpot.y : vSpot.x) / 0.16) - 0.5) * 0.16); float dot2 = smoothstep(0.016, 0.011, length(riv)); base *= 1.0 + 0.5 * dot2; n = normalize(n + dot2 * vec3(riv.x, 0.0, 0.0) * 30.0 * sign(vSpot.x)); }',
    // 焼き切る線：先は白く、うしろは、赤く冷めていく
    glow: `{ vec2 e = abs(vSpot.xy - vec2(0.0, ${HOLE.y.toFixed(2)})) - vec2(${w.toFixed(2)}, ${h.toFixed(2)}); float d = max(max(e.x, e.y), (e.x + e.y + ${c.toFixed(2)}) * 0.7071); vec2 q = vSpot.xy - vec2(0.0, ${HOLE.y.toFixed(2)}); q.x /= ${w.toFixed(2)}; q.y /= ${h.toFixed(2)};
        float run = max(abs(q.x), abs(q.y)) == abs(q.y) ? (q.y < 0.0 ? 0.125 + q.x * 0.155 + 0.03 : 0.655 - q.x * 0.155) : (q.x > 0.0 ? 0.405 + q.y * 0.095 : 0.905 - q.y * 0.095), on = burst / ${BURN.toFixed(1)} - run, heat = step(0.0, on) * step(0.0, burst) * exp(-max(0.0, burst - ${BURN.toFixed(1)}) * 1.6);
        c += vec3(9.0, 2.5, 0.35) * heat * smoothstep(0.030, 0.0, abs(d)) * (0.35 + 2.2 * exp(-on * 16.0)) + vec3(3.0, 0.8, 0.12) * heat * exp(-abs(d) * 9.0) * (0.12 + exp(-on * 12.0)); }`,
    trace(to, burst) { const far = clamp(burst / BURN) * GIRTH; if (far <= 0 || burst > BURN + 0.2) return; const way: Point[] = []; for (let i = 0; i <= 8; i++) { const from = ROUND[Math.max(0, i - 1)], at = i < 8 ? ROUND[i] : { at: CUT[0], far: GIRTH }; if (at.far >= far) { const t = clamp((far - from.far) / Math.max(0.001, at.far - from.far)); way.push([mix(from.at[0], at.at[0], t), mix(from.at[1], at.at[1], t)]); break; } way.push(at.at); } to.line(way, 0.022, 1); } };
}
/** 4 枚目：縦に張った羽目板。あちこちに穴があき、つながって、大きな穴になる */
function boards(): Kind {
  const wide = 0.21, shards: Shard[] = [];
  for (let i = -20; i < 20; i++) {
    const [x0, x1, x] = [i * wide + 0.004, (i + 1) * wide - 0.004, (i + 0.5) * wide], shade = 0.72 + 0.42 * dice(i, 4, 1), tint = `rgb(${[170 * shade, 128 * shade, 92 * shade].map(Math.round).join(' ')})`, u = Math.abs(x) / (HOLE.wide / 2 + 0.04);
    if (u >= 1) { shards.push({ poly: rect([x0, 0, x1, HIGH]), at: STAYS, tint, gloss: 0.34 }); continue; }
    const half = HOLE.high / 2 * Math.max(0.86, (1 - u ** 7) ** 0.2), [low, top] = [HOLE.y - half - 0.05 - 0.12 * dice(i, 4, 2), HOLE.y + half + 0.05 + 0.12 * dice(i, 4, 3)], cuts = [low, ...[0.24, 0.5, 0.77].map((t, k) => mix(low, top, t + 0.12 * (dice(i, k, 8) - 0.5))), top], jag = cuts.map((y, k) => splinter([x0, y], [x1, y], [0, k % 4 ? 0.05 : 0.10], i * 9 + k + 400));
    shards.push({ poly: [[x0, 0], [x1, 0], ...[...jag[0]].reverse()], at: STAYS, tint, rough: true, gloss: 0.34 }, { poly: [...jag[4], [x1, HIGH], [x0, HIGH]], at: STAYS, tint, rough: true, gloss: 0.34 });
    for (let k = 0; k < 4; k++) { const poly = [...jag[k], ...[...jag[k + 1]].reverse()], n = i * 7 + k + 200; shards.push({ poly, at: 0.04 + 0.62 * dice(n, 3, 5), tint, rough: true, gloss: 0.34, ...burstOut(poly, n, 51, 0.9, 0.24) }); }
  }
  return { shards, skin: 'panel', size: 1.1, bump: 0.6, core: '#c79a63', tint: '#ffffff', long: 1.1 };
}
/** 5 枚目：コンクリート。かぎ縄で、奥へ引き倒される */
function concrete(): Kind {
  const loose = crack(AREA, 0.46, 0.95, 77).flatMap((poly, i): Shard[] => { if (!inside(poly, 9)) return [{ poly, at: STAYS }]; const [x, y] = middle(poly); return [{ poly, at: 0.05 + 0.42 * clamp((y - 0.6) / 2.1) + 0.05 * dice(i, 1, 2), go: [x * 0.35, 0.5 + 0.5 * dice(i, 2, 2), -2.2 - 1.3 * dice(i, 3, 2)], spin: [(dice(i, 4, 2) - 0.5) * 1.6, -Math.PI / 2] }]; });
  return { shards: [...loose, ...around()], skin: 'concrete', size: 2.4, bump: 0.8, core: '#97938b', tint: '#8b9aa3', long: 1.0 };
}

/** 破れる壁 1 枚。want を true にすると破れ、false にすると、逆回しで、もとに戻る */
export function breakable(room: Den, { shards, skin, size, bump, core, tint, long, paint = '', glow = '', trace, back }: Kind, z: number, skins: Skins, sharp: number, frame: { centre: Point; size: Point } = { centre: [0, HOLE.y], size: [3.9, 2.8] }) {
  const own = { burst: { value: -1 } }, look = stuff(room, { skin: skins[skin], size, bump, before: FLY.before, sway: FLY.sway, head: '', lib: 'varying float vRim; uniform float burst;', uniforms: own, paint: `base *= vec3(${tone(tint)}); if (vRim > 0.5) { base = vec3(${tone(core)}) * (0.55 + 0.7 * g) * mix(vec3(1.0), vTint, 0.35); gloss = 0.06; metal = 0.0; } ${paint}`, glow });
  const mesh = new Mesh(slabs(shards, z, THICK), look), light = gate(sharp, frame.centre, frame.size), loose = shards.filter(one => (back ? one.lift : one.at < STAYS && !one.lift)).map(one => ({ poly: one.poly, at: one.at, area: spread(one.poly) })); mesh.frustumCulled = false;
  let [burst, seen, shot, open, over]: [number, number, number, boolean, ((to: Gate) => number) | null] = [-1, -9, -1, false, null];
  return {
    mesh, gate: light, look, z, get burst() { return burst; }, get open() { return open; },
    /** 光の面へ、いつも描き足すもの（絵の影・外を通る人）。ふさいだ広さを返す */ overlay(draw: ((to: Gate) => number) | null) { over = draw; },
    want(next: boolean, now = false) { open = next; if (now) { burst = next ? 9 : -1; seen = -9; } },
    /** key が変わると、光の面を描き直す（絵が倒れていく間など） */
    tick(dt: number, key = 0) {
      if (open) burst = burst < 0 ? 0 : Math.min(9, burst + dt); else if (burst >= 0) { burst = Math.min(burst, long + 0.7) - dt * 2.4; if (burst < 0) burst = -1; } own.burst.value = burst;
      if (Math.min(burst, long + 0.2) === seen && key === shot) return; seen = Math.min(burst, long + 0.2); shot = key; let sum = 0; light.begin(); if (back) { light.fill(back, 1); sum = spread(back); }
      if (!back) for (const { poly, at } of loose) if (burst > at) light.fill(poly, 1);
      for (const { poly, at, area } of loose) { const gone = clamp((burst - at) / 0.14); sum += back ? area * (gone - 1) * 0.9 : area * gone; if ((back || burst > at) && gone < 1) light.fill(poly, 0, 1 - gone); }
      trace?.(light, burst); if (over) sum -= over(light); light.end(sum);
    },
  };
}
const tone = (hex: string) => { const v = Number.parseInt(hex.slice(1), 16); return [v >> 16, v >> 8 & 255, v & 255].map(one => ((one / 255) ** 2.2).toFixed(4)).join(', '); };
export type Wall = ReturnType<typeof breakable>;
/** 破り方。違いの大きいものから並べてあるので、作品が少なくても、どの壁も違うやり方で破れる */
const WAYS = [plaster, bricks, steel, boards, concrete];
/** 作品の壁。rooms は、それぞれの壁の、手前の部屋 */
export const barriers = (rooms: Den[], skins: Skins, sharp: number) => rooms.map((room, i) => breakable(room, WAYS[i % WAYS.length](), WALLS[i + 1], skins, sharp));
/** 絵がふさいでいる分。down は、うしろへ倒れた割合（0〜1） */
export const shade = (down: () => number) => (to: Gate) => { const high = SHOT.high * Math.cos(ramp(0, 1, down()) * Math.PI / 2); to.fill(rect([-SHOT.wide / 2, HOLE.y - SHOT.high / 2, SHOT.wide / 2, HOLE.y - SHOT.high / 2 + high]), 0); return SHOT.wide * high * 0.96; };
