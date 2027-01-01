import { type BufferGeometry, Mesh } from 'three';
import { toon } from './look';

/**
 * くねり。尾へ向かって波を送る。輪切りの 1 枚ずつを、進む向きへ傾ける（上下へずらすだけだと、体がひしゃげて見える）。
 * 首の付け根（x = 77）から先の頭は、曲げずに、首の向いている方へ、まっすぐ向ける
 */
const SWIM = `float along = min(p.x, 77.0), ahead = p.x - along, roll = along * 0.055 - time * 0.75, wide = 7.0 * (1.0 - 0.35 * smoothstep(40.0, 85.0, along));
      float rise = cos(roll) * 0.055 * wide, turn = -sin(roll * 0.8) * 0.22;
      n = normalize(vec3(n.x - n.y * rise - n.z * turn, n.y + n.x * rise, n.z + n.x * turn));
      p = vec3(p.x - p.y * rise - p.z * turn, p.y + sin(roll) * wide + ahead * rise, p.z + cos(roll * 0.8) * 5.0 + ahead * turn);`;

/** 空を泳ぐ、長い竜（形は scripts/scenes/make_dragon.py）。わき腹に並ぶ粒と、ひれの先が、尾へ向かって順に光る。wake を上げると、強く光る */
export function serpent(shape: BufferGeometry) {
  const wake = { value: 0 };
  const all = new Mesh(shape, toon({ soft: 0.2, sway: SWIM, uniforms: { wake }, lib: 'uniform float wake;', paint: `
      vec3 mark = vTint * 1.25; float fin = clamp(mark.g / max(mark.r, 0.02), 0.0, 1.0), trunk = step(0.05, vUv.y), over = cos((vUv.y - 0.1) * 7.854);
      base = mix(vec3(0.07, 0.32, 0.48), vec3(0.78, 0.93, 0.92), fin);
      vec2 row = vec2(vUv.x * 52.0, (vUv.y - 0.1) * 15.0); row.x += 0.5 * step(0.5, fract(row.y * 0.5)); row = fract(row) - 0.5;
      base *= mix(1.0, 0.80 + 0.28 * smoothstep(0.62, 0.28, length(row * vec2(0.9, 1.0) + vec2(0.2, 0.0))), trunk * (1.0 - fin));
      base = mix(base, base * vec3(0.42, 0.50, 0.62), trunk * smoothstep(0.30, 0.72, over) * smoothstep(0.0, 0.55, sin(vUv.x * 138.0)));
      base *= mark.r; float dots = trunk * smoothstep(0.36, 0.18, length(vec2(fract(vUv.x * 30.0) - 0.5, (abs(vUv.y - 0.5) - 0.18) * 11.0)));`,
    glow: 'c += vec3(0.24, 0.74, 0.86) * (0.10 + 0.20 * wake + (mark.b + dots) * (0.50 + 0.80 * wake) * (0.35 + 0.65 * pow(0.5 + 0.5 * sin(vSpot.x * 0.12 - time * 2.0), 2.0))) * (1.0 - veil) * (1.0 - pull);' }));
  all.frustumCulled = false; all.rotation.y = 0.12; all.scale.setScalar(1.35);
  return { all, wake };
}
