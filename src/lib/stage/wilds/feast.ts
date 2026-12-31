import { Color, CylinderGeometry, Group, Mesh, PlaneGeometry, ShaderMaterial, SphereGeometry, TorusGeometry, Vector3, type Vector3Tuple } from 'three';
import { clamp, dice } from '../maths';
import type { Dress } from '../skins';
import { KIND } from '../weave';
import { GRAIN } from './clad';
import { height, POND, STOPS } from './land';
import { AIR, light } from './look';
import { bit, fuse, lathe, leaf, loft, slab, solid } from './make';
import { barrel, lash, log, mug, pole, roast, stone, stump } from './woodwork';

/** 宴の食卓：割り板を渡した長い机に、骨付き肉・果物・鍋・焼き魚・ジョッキ */
export function feast(goods: ShaderMaterial, meat: Dress) {
  const [x, z, y] = STOPS.feast, all = new Group(), [tx, tz] = [4.1, 4.4], floor = height(x + tx, z + tz) - y, top = floor + 0.62, long = 3.6, up = top + 0.055, METAL = 0.9 + KIND.steel;
  // 天板は 5 枚の割り板。いちばん外の 2 枚は、皮の線がうねったまま
  const planks = Array.from({ length: 5 }, (_, i) => { const w = 0.205, one = slab(long + 0.10 * (dice(i, 2) - 0.5), 0.105, w - 0.010, 0.020), spot = one.getAttribute('position'), side = i === 0 ? -1 : i === 4 ? 1 : 0; for (let k = 0; k < spot.count; k++) { const a = spot.getX(k), c = spot.getZ(k); if (side && c * side > 0) spot.setZ(k, c + side * (0.022 * Math.sin(a * 5.1 + i) + 0.012 * Math.sin(a * 11 + i))); } one.computeVertexNormals(); return bit(one, new Color('#b98249').multiplyScalar(0.78 + 0.34 * dice(i, 6)).getStyle(), { at: [tx + 0.03 * (dice(i, 3) - 0.5), top, tz + (i - 2) * w] }, 0.15 + 0.011 * i, GRAIN.across); });
  const fruit = (a: number, b: number, c: number, r: number, tint: string, i: number) => [bit(loft(16, 22, (t, k) => { const s = Math.sin(t * Math.PI), h = -Math.cos(t * Math.PI), e = r * (1 + 0.03 * Math.cos(k * Math.PI * 10)); return [Math.cos(k * Math.PI * 2) * s * e, h * r * 0.92 - (h > 0 ? 0.36 * r * Math.exp(-(s * s) / 0.09) : 0), -Math.sin(k * Math.PI * 2) * s * e]; }), (p, q) => new Color(tint).lerp(new Color('#e9c05a'), clamp(0.45 * (dice(Math.round(p * 60), i) - 0.4) + 3.0 * Math.max(0, q))), { at: [a, b, c], turn: [0.5 * Math.sin(i * 3), i, 0.4 * Math.cos(i * 2)] }, 0.72), bit(new CylinderGeometry(0.0032, 0.0045, 0.030, 6), '#4a3018', { at: [a, b + r * 0.68, c], turn: [0.3 * Math.sin(i), 0, 0.3] })];
  const fish = (a: number, c: number, turn: number, i: number) => { const place = { at: [tx + a, up + 0.075, tz + c] as [number, number, number], turn: [0, turn, 0] as [number, number, number] }; return [bit(loft(26, 18, (t, k) => { const h = 0.062 * Math.sin(Math.PI * Math.min(1, t * 1.10) ** 0.75) + 0.010, w = 0.42; return [(t - 0.5) * w, Math.cos(k * Math.PI * 2) * h * (t < 0.01 || t > 0.99 ? 0.1 : 1), Math.sin(k * Math.PI * 2) * h * 0.42 * (t < 0.01 || t > 0.99 ? 0.1 : 1)]; }), (p, q) => new Color(q > 0.01 ? '#6b4a26' : '#c89a56').multiplyScalar(0.72 + 0.5 * dice(Math.round(p * 55), Math.round(q * 60), i)), place, 0.55), bit(leaf((u, v) => [0.18 + 0.115 * v, (u - 0.5) * (0.035 + 0.115 * v), 0.004 * Math.sin(u * 20)], 8, 6, 0.006), '#7a5227', place, 0.4), bit(new SphereGeometry(0.0085, 10, 8), '#f4efe0', { at: [tx + a - Math.cos(turn) * 0.165, up + 0.086, tz + c + Math.sin(turn) * 0.165 + 0.014] }, 0.7), pole([tx + a - 0.26, up + 0.076, tz + c + 0.26 * Math.sin(turn)], [tx + a + 0.33, up + 0.074, tz + c - 0.33 * Math.sin(turn)], 0.007, '#a5763f', 0.005)]; };
  const pot: Vector3Tuple = [tx - 0.92, up, tz - 0.05], table = fuse([
    ...planks, ...[-1.45, 1.45].flatMap(s => [...[-1, 1].flatMap(k => log([tx + s + 0.05 * k, floor - 0.1, tz + k * 0.40], [tx + s, top - 0.05, tz + k * 0.22], 0.066, '#9a7c60')), bit(slab(0.15, 0.085, 0.98, 0.02), '#8a5f38', { at: [tx + s, top - 0.09, tz] }, 0.17, GRAIN.deep)]), pole([tx - 1.5, floor + 0.20, tz], [tx + 1.5, floor + 0.20, tz], 0.045), ...[-1.45, 1.45].flatMap(s => lash([tx + s, floor + 0.20, tz], 0.056, 3, 0.012, [0, 0, Math.PI / 2])),
    ...mug([tx - 1.35, up, tz + 0.30], 0.4), ...mug([tx - 0.42, up, tz - 0.33], 2.2), ...mug([tx + 0.55, up, tz + 0.36], -0.6), ...mug([tx + 1.42, up, tz - 0.22], 3.4),
    // 大皿の果物・肉の皿・焼き魚
    bit(lathe([[0.001, 0.012], [0.15, 0.010], [0.24, 0.030], [0.305, 0.072], [0.298, 0.078], [0.22, 0.046], [0.001, 0.034]], 40), '#b07b43', { at: [tx + 1.05, up, tz + 0.12] }, 0.24, GRAIN.across), ...Array.from({ length: 10 }, (_, i) => { const a = i * 2.4, r = i > 6 ? 0.075 : 0.155, p = 0.076 - 0.006 * (i % 3); return fruit(tx + 1.05 + Math.cos(a) * r, up + 0.108 + (i > 6 ? 0.098 : 0), tz + 0.12 + Math.sin(a) * r * 0.92, p, ['#b8321f', '#d98a24', '#7d9a35'][i % 3], i); }).flat(),
    bit(lathe([[0.001, 0.010], [0.24, 0.008], [0.36, 0.022], [0.372, 0.040], [0.24, 0.028], [0.001, 0.026]], 44), '#8f5f34', { at: [tx + 0.12, up, tz + 0.02], size: [1.25, 1, 0.86] }, 0.22, GRAIN.across), ...fish(0.52, -0.31, 0.30, 1), ...fish(0.58, -0.40, 0.42, 2),
    // 鋳物の鍋と、煮込み
    bit(lathe([[0.001, 0.030], [0.10, 0.032], [0.19, 0.070], [0.245, 0.150], [0.250, 0.225], [0.232, 0.262], [0.250, 0.276], [0.250, 0.288], [0.224, 0.288], [0.215, 0.262]], 48), '#4a4541', { at: pot }, 0.40, METAL), ...[0, 1, 2].map(i => bit(new SphereGeometry(0.030, 12, 9), '#4a4541', { at: [pot[0] + Math.cos(i * 2.094) * 0.12, up + 0.028, pot[2] + Math.sin(i * 2.094) * 0.12] }, 0.40, METAL)), ...[-1, 1].map(s => bit(new TorusGeometry(0.036, 0.0095, 8, 20), '#57514c', { at: [pot[0] + s * 0.262, up + 0.215, pot[2]] }, 0.5, METAL)),
    bit(new CylinderGeometry(0.220, 0.220, 0.02, 30), '#9a4a18', { at: [pot[0], up + 0.250, pot[2]] }, 0.75), ...Array.from({ length: 11 }, (_, i) => stone(i + 20, { at: [pot[0] + Math.cos(i * 2.4) * 0.052 * Math.sqrt(i * 1.3), up + 0.258, pot[2] + Math.sin(i * 2.4) * 0.052 * Math.sqrt(i * 1.3)], size: 0.034 + 0.012 * dice(i, 1), turn: [i, i * 2, 0] }, ['#d98d33', '#e3cf98', '#8a4a24', '#6f8a35'][i % 4])).map(one => { const uv = one.getAttribute('uv'); for (let i = 0; i < uv.count; i++) uv.setXY(i, 0.55, 0); return one; }),
    // 腰かけの切り株と、樽
    ...[0, 1, 2, 3, 4].flatMap(i => stump([tx + [-1.15, 0.05, 1.25, 2.2, -0.6][i], floor + 0.29, tz + [-0.98, -1.05, -0.98, 0.35, 1.1][i]], 0.215, 0.34)), ...barrel([tx + 2.75, floor + 0.42, tz - 0.6]), ...barrel([tx + 3.2, floor + 0.36, tz + 0.15], 0.85, [0, 1.1, 0]), ...barrel([tx - 2.9, floor + 0.42, tz - 0.9], 0.95, [0, 0.4, 0]),
  ]);
  const joint = roast(meat, goods); joint.all.position.set(tx + 0.12, up + 0.215, tz + 0.02); joint.all.rotation.y = 0.35; joint.own.doneness.value = 1; joint.all.scale.setScalar(1.05);
  all.add(solid(table, goods), joint.all); all.position.set(x, y, z);
  return { all, joint, /** 席（場所と、向き） */ seats: ([[-1.15, -0.98, Math.PI + 0.22], [0.05, -1.05, Math.PI - 0.05], [1.25, -0.98, Math.PI - 0.30]] as const).map(([a, b, turn]) => ({ at: new Vector3(x + tx + a, y + floor + 0.29, z + tz + b), turn })), mid: new Vector3(x + tx, y + top, z + tz) };
}

/** 池。空と、岸の色を映して、風でさざ波が立つ */
export function pond() {
  const one = new Mesh(new PlaneGeometry(POND.r * 2.9, POND.r * 2.3).rotateX(-Math.PI / 2), new ShaderMaterial({
    transparent: true, uniforms: { ...light }, vertexShader: 'varying vec3 vAt; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vAt = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `${AIR} uniform mediump sampler3D grain; varying vec3 vAt; float w(vec2 p, float z) { return texture(grain, vec3(p, z)).r; }
      void main() {
        vec3 v = normalize(cameraPosition - vAt); vec2 p = vAt.xz, d = vec2(0.02, 0.0); float t = time * 0.02; vec2 g = vec2(w(p * vec2(0.03, 0.07) + d.xy + t, t) - w(p * vec2(0.03, 0.07) - d.xy + t, t), w(p * vec2(0.03, 0.07) + d.yx + t, t) - w(p * vec2(0.03, 0.07) - d.yx + t, t)); vec3 n = normalize(vec3(g.x * 0.35, 1.0, g.y * 0.35)), r = reflect(-v, n);
        float f = 0.04 + 0.96 * pow(1.0 - max(0.0, dot(n, v)), 5.0), up = clamp(r.y, 0.0, 1.0); vec3 sky = mix(hazeTone * 1.05, skyTone * 1.35, smoothstep(0.0, 0.45, up)), c = mix(vec3(0.02, 0.10, 0.095) + floorTone * 0.05, sky, clamp(f * 1.25 + 0.12, 0.0, 1.0)); c += sunTone * pow(max(0.0, dot(r, sunWay)), 260.0) * 2.0;
        gl_FragColor = show(air(c, vAt)); gl_FragColor.a = 0.94;
        #include <colorspace_fragment>
      }`,
  })); one.position.set(POND.x, POND.y, POND.z); one.renderOrder = 1; return one;
}
