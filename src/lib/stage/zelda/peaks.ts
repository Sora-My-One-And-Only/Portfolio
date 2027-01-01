import { Mesh } from 'three';
import pack from '../../../assets/models/zelda/peaks.pack?url';
import { isMesh, model } from '../load';
import { height, PEAKS } from './land';
import { toon } from './look';
import { cliff, HEWN } from './surface';

/** モデルの 1 は、100 m より少し小さく置く */
const SIZE = 92;

/** 真ん中で 2 つに裂けた岩山（scripts/scenes/make_crags.py）。裂け目は、表紙の崖から見通せる向きに置く。頂点の色は、陰りだけを持つ */
export async function peaks() {
  const all = await model(pack), [x, z] = PEAKS;
  const look = toon({ soft: 0.22, uniforms: { hewnArt: cliff }, lib: HEWN, paint: `
    vec4 art = hewn(vUv * 8.0); vec3 side = normalize(cross(vec3(0.0, 1.0, 0.0), n) + vec3(1e-4, 0.0, 0.0)), up = cross(n, side);
    float shade = vTint.r * 1.25, layer = sin(at.y * 0.145 + 1.2 * sin(at.x * 0.011) + 0.7 * sin(at.y * 0.041));
    float green = smoothstep(0.60, 0.78, n.y + (art.r - 0.5) * 0.35);
    n = normalize(n + 2.0 * (side * (art.g - 0.5) + up * (art.b - 0.5)));
    vec3 rock = mix(vec3(0.135, 0.105, 0.080), vec3(0.560, 0.450, 0.330), art.r) * (1.0 + 0.10 * layer); rock = mix(rock, rock * vec3(1.20, 0.90, 0.56), art.a * 0.6);
    base = mix(rock, mix(vec3(0.085, 0.19, 0.062), vec3(0.24, 0.40, 0.10), art.r), green) * shade;` });
  all.traverse(one => { if (isMesh(one)) (one as Mesh).material = look; });
  all.position.set(x, height(x, z) - 22, z); all.scale.setScalar(SIZE); all.rotation.y = Math.atan2(-x, -z);
  return all;
}
