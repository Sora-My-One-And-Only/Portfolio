import { type Group, Mesh, PlaneGeometry, Scene, ShaderMaterial, ShadowMaterial, Vector2, Vector3, Vector4 } from 'three';
import { LANES } from '../../arc/deck';
import { finds } from './finds';
import { page, PAGE } from './ground';
import type { Looks } from './looks';
import type { Box, Plan } from './survey';
import { lamps } from './tone';

/** 背包の中身。前の 5 つが作品。size は、その物の、だいたいの幅と高さ。hue は、手に取ったときの、升の色 */
const SLOTS = [
  { run: 'find-0', thing: 'book', size: [0.94, 1.12], hue: LANES[2] }, { run: 'find-1', thing: 'shield', size: [1.10, 1.00], hue: LANES[0] }, { run: 'find-2', thing: 'cards', size: [0.86, 1.06], hue: LANES[1] }, { run: 'find-3', thing: 'blocks', size: [1.28, 0.98], hue: LANES[3] }, { run: 'find-4', thing: 'jar', size: [0.84, 1.24], hue: LANES[2] },
  { run: 'bit-0', thing: 'cell', size: [0.52, 1.06], hue: LANES[0] }, { run: 'bit-1', thing: 'gear', size: [1.05, 1.05], hue: LANES[0] }, { run: 'bit-2', thing: 'tape', size: [1.08, 0.74], hue: LANES[0] }, { run: 'bit-3', thing: 'lemon', size: [0.92, 0.88], hue: LANES[0] }, { run: 'duck', thing: 'duck', size: [1.02, 0.92], hue: LANES[2] },
] as const;
const MANY = SLOTS.length, raw = (hex: string) => new Vector3(...[1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255) as [number, number, number]);

const GRID = `${PAGE}
uniform vec4 pack, slots[${MANY}]; uniform vec2 count; uniform vec3 hues[${MANY}]; uniform float lit[${MANY}];
float card(vec2 q, vec2 b, float r) { q = abs(q) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
void main() {
  vec2 p = paper(); if (p.y > brim(2, p.x) || p.y < brim(3, p.x)) discard; float cell = pack.z / count.x, hair = leaf.x / leaf.z; vec2 g = (p - pack.xy) / cell + count * 0.5;
  // 空いている升
  float d = card((fract(g) - 0.5) * cell, vec2(cell * 0.462), cell * 0.13); vec4 c = vec4(0.150, 0.080, 0.245, smoothstep(hair, -hair, d)); if (g.x < 0.0 || g.y < 0.0 || g.x > count.x || g.y > count.y) c.a = 0.0;
  for (int i = 0; i < ${MANY}; i++) {
    vec2 q = p - slots[i].xy, b = slots[i].zw * 0.5; if (abs(q.x) > b.x || abs(q.y) > b.y) continue;
    float e = card(q, b - cell * 0.038, cell * 0.15), k = lit[i]; vec3 tile = mix(vec3(0.208, 0.118, 0.330), hues[i], k); tile = mix(tile, tile * 0.86, k * smoothstep(b.y, -b.y, q.y)); c = vec4(tile, smoothstep(hair, -hair, e));
  }
  if (c.a <= 0.0) discard; gl_FragColor = c;
}`;

/** 作品の章：背包の升目と、中に入っているもの。選んだものは、手に取ったように浮いて、向きを変える */
export async function bag(looks: Looks, rest: () => Promise<void>) {
  const all = await finds(looks, rest), scene = new Scene(), { sun } = lamps(scene, { reach: 5.2, from: [-3, 5, 11], power: 3.0, rim: 2.2 }), uniforms = { ...page, pack: { value: new Vector4() }, slots: { value: SLOTS.map(() => new Vector4()) }, hues: { value: SLOTS.map(one => raw(one.hue)) }, lit: { value: new Float32Array(MANY) }, count: { value: new Vector2(8, 6) } };
  const plane = new PlaneGeometry(1, 1), grid = new Mesh(plane, new ShaderMaterial({ uniforms, transparent: true, depthWrite: false, vertexShader: 'void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: GRID })), veil = new Mesh(plane, new ShadowMaterial({ color: '#08030f', opacity: 0.44 }));
  veil.receiveShadow = true; veil.position.z = 0.002; grid.renderOrder = -2; veil.renderOrder = -1; scene.add(grid, veil);
  const things: Group[] = SLOTS.map(one => all[one.thing]), hold = SLOTS.map(() => 0); things.forEach(one => { one.visible = false; scene.add(one); }); let pack: Box | undefined;
  return {
    scene,
    set({ at }: Plan) {
      pack = at.pack; if (!pack) return; const { x, y, w, h } = pack;
      uniforms.pack.value.set(x, y, w, h); for (const one of [grid, veil]) { one.position.x = x; one.position.y = y; one.scale.set(w + 0.6, h + 0.6, 1); } sun.position.set(x - 3, y + 5, 11); sun.target.position.set(x, y, 0);
      SLOTS.forEach(({ run, size }, i) => { const box = at[run]; things[i].visible = Boolean(box); if (!box) return; uniforms.slots.value[i].set(box.x, box.y, box.w, box.h); things[i].userData = { box, k: Math.min(box.w / size[0], box.h / size[1]) * 0.86 }; });
    },
    /** at：いま手に取っている作品（間は小数）。duck：アヒルの跳ね方（-1 はしていない） */
    tick(dt: number, time: number, at: number, duck: number, near: number, down: number, calm: boolean) {
      if (!pack) return;
      // 手前へ浮かせても、見える場所は変わらないように、目との間を縮めた分だけ、画面の真ん中へ寄せる
      const put = (one: Group, x: number, y: number, z: number) => { const k = 1 - z / 20, eye = -down - 5; one.position.set(x * k, eye + (y - eye) * k, z); };
      things.forEach((one, i) => {
        const { box, k } = one.userData as { box?: Box; k: number }; if (!box) return; const goal = i < 5 ? Math.max(0, 1 - Math.abs(at - i) * 1.6) : 0; hold[i] = calm ? goal : hold[i] + (goal - hold[i]) * (1 - Math.exp(-dt * 11)); const h = hold[i];
        uniforms.lit.value[i] = h; put(one, box.x, box.y + 0.03 * h * box.h, k * (0.26 + 0.62 * h)); one.scale.setScalar(k * (1 + 0.13 * h)); one.rotation.set(0.13 * h * Math.sin(time * 0.7 + 1), 0.62 * h * Math.sin(time * 0.9), 0);
      });
      const one = things[MANY - 1], { box, k } = one.userData as { box?: Box; k: number }; if (!box) return;
      // アヒル：指すと揺れ、押すと、つぶれてから跳び上がって、ひと回りする
      const t = Math.max(0, duck), on = duck >= 0 ? 1 : 0, squash = on * (0.34 * Math.exp(-(((t - 0.12) / 0.09) ** 2)) + 0.24 * Math.exp(-(((t - 0.96) / 0.09) ** 2))), fly = on && t > 0.2 && t < 0.92 ? Math.sin((t - 0.2) / 0.72 * Math.PI) : 0;
      uniforms.lit.value[MANY - 1] = Math.max(0.25 * near, on * Math.min(1, t * 6) * Math.min(1, Math.max(0, 3.4 - t) * 3)); put(one, box.x, box.y + fly * box.h * 0.42 - squash * box.h * 0.12, k * (0.28 + 1.1 * fly)); one.scale.set(k * (1 + squash * 0.7), k * (1 - squash), k * (1 + squash * 0.7)); one.rotation.set(0, on * Math.PI * 2 * Math.min(1, Math.max(0, (t - 0.2) / 0.72)), 0.12 * near * Math.sin(time * 7) + on * 0.10 * Math.sin(t * 16) * Math.exp(-Math.max(0, t - 1) * 3) * (t > 1 ? 1 : 0));
    },
    drop() { plane.dispose(); },
  };
}
