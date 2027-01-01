import { CONE, LAVA } from './land';
import { toon } from './look';
import { cliff, HEWN } from './surface';

/** 近くの地面：草の所には風の波、崖には岩の絵 */
const NEAR = `
  float steep = 1.0 - smoothstep(0.62, 0.84, n.y); vec2 q = at.xz;
  float wave = 0.5 + 0.5 * sin(dot(q, vec2(0.93, 0.36)) * 0.16 - time * 1.35 + 1.7 * sin(q.y * 0.071 + time * 0.13) + 0.8 * sin(dot(q, vec2(0.93, 0.36)) * 0.05));
  // 草の所では、岩の絵を読まない
  vec3 way = n, spot = at / 11.0, across = dFdx(spot), down = dFdy(spot); vec2 art = vec2(0.5); if (steep > 0.003) art = faced(spot, across, down, way, 1.0);
  base *= 1.0 + (wave - 0.5) * 0.14 * (1.0 - steep); base *= mix(1.0, 0.56 + 0.88 * art.x, steep); n = normalize(mix(n, way, steep));`;

/**
 * 遠くの山：地面の升は 25 m なので、岩と草と雪の境を点の色に持たせると、ぼんやりした斑になる。
 * 向きと、岩の絵の明るさから、画素ごとに決めて、張り出した岩の上にだけ、草と雪が残るようにする。岩には、ゆるく波打つ層を入れる
 */
const FAR = `
  vec2 q = at.xz; vec3 way = n; vec2 art = faced(vec3(at.x + 46.0 * sin(at.y * 0.012 + at.z * 0.004), at.y, at.z + 46.0 * sin(at.y * 0.010 + at.x * 0.005)) / 260.0, way, 1.0);
  float up = n.y + (art.x - 0.5) * 0.26, steep = smoothstep(0.87, 0.74, up), layer = sin(at.y * 0.105 + 1.7 * sin(q.x * 0.0060 + q.y * 0.0043) + 0.6 * sin(q.x * 0.027));
  float ash = 1.0 - smoothstep(420.0, 900.0, length(q - vec2(${CONE.map(v => v.toFixed(1))})));
  float snow = smoothstep(350.0, 470.0, at.y + (art.x - 0.5) * 150.0 + 70.0 * sin(q.x * 0.0083) * sin(q.y * 0.0071)) * smoothstep(0.44, 0.60, up) * (1.0 - ash);
  vec3 rock = mix(mix(vec3(0.135, 0.105, 0.080), vec3(0.070, 0.045, 0.052), ash), mix(vec3(0.520, 0.415, 0.305), vec3(0.235, 0.155, 0.150), ash), art.x) * (1.0 + 0.12 * layer);
  rock = mix(rock, rock * vec3(1.18, 0.90, 0.58), art.y * 0.55 * (1.0 - ash));
  base = mix(mix(base * (0.84 + 0.32 * art.x), rock, steep), vec3(0.87, 0.92, 0.95), snow); n = normalize(mix(n, way, 0.35 + 0.65 * steep));`;

/** 火の山の、火口の照り返しと、谷を流れ下りる溶岩（道は land.ts の volcano と同じ）。夜は、お礼の文字のうしろに来るので、暗くする */
const FIRE = `vec2 o = at.xz - vec2(${CONE.map(v => v.toFixed(1))}); float v = length(o); if (v < ${Math.max(...LAVA.map(([, far]) => far)).toFixed(1)}) { float turn = atan(o.x, o.y), hot = 0.0;
  ${LAVA.map(([a, far], i) => `{ float off = turn - ${a.toFixed(3)} - 0.11 * sin(v / 85.0 + ${(i * 2.1).toFixed(2)}), wide = abs(off) * v, run = smoothstep(${far.toFixed(1)}, ${(far * 0.35).toFixed(1)}, v) * smoothstep(60.0, 120.0, v);
    hot += run * (smoothstep(7.5, 2.5, wide + 2.5 * sin(v * 0.11 - time * 0.25)) + 0.14 * exp(-wide / 20.0)); }`).join('')}
  hot += 0.35 * smoothstep(150.0, 40.0, v);
  c = mix(c, vec3(1.0, 0.27, 0.05), min(1.0, hot) * mix(0.26, 0.82, smoothstep(0.3, 0.9, sunTone.r)) * (1.0 - veil) * (1.0 - 0.7 * pull)); }`;

/** 地面の見た目：影の届く近く（close）・影の届かない先（away）・遠くの山（far） */
export const soil = (part: 'close' | 'away' | 'far') => toon({ soft: part === 'far' ? 0.30 : 0.26, uniforms: { hewnArt: cliff }, lib: HEWN, open: part !== 'close', paint: part === 'far' ? FAR : NEAR, glow: part === 'far' ? FIRE : undefined });
