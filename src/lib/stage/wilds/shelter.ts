import { BufferAttribute, BufferGeometry, DoubleSide } from 'three';
import { fbm, mix, noise, ramp } from '../maths';
import type { Dress } from '../skins';
import { stuff } from './look';
import { solid } from './make';

/** 岩棚の床の高さ */
export const LEDGE = 7;
/** 表紙の岩棚：左と上をおおう、大きな岩の庇。中は暗く、右へ開いていて、日の当たる草原が見える */
export function shelter(rock: Dress) {
  const [round, rows] = [120, 74], spot: number[] = [], tint: number[] = [], index: number[] = [];
  for (let j = 0; j <= rows; j++) for (let i = 0; i <= round; i++) {
    // 断面は、右の開いた「コ」の字。a は、床の右の端から、左の壁を通って、庇の右の端まで
    const a = mix(-0.20, -Math.PI * 2 + 0.24, i / round), [c, s] = [Math.cos(a), Math.sin(a)], wide = c > 0 ? 17 : 4.1, high = s > 0 ? 1.95 : 2, r = 1 / ((Math.abs(c) / wide) ** 4.6 + (Math.abs(s) / high) ** 4.6) ** (1 / 4.6);
    let [x, y] = [0.9 + c * r, LEDGE + 2 + s * r]; const roof = ramp(0.3, 0.9, s), wall = ramp(0.2, 0.8, -c), floor = ramp(0.55, 0.95, -s), t = j / rows, lip = -3.1 - 2.3 * wall - 1.4 * floor - 1.7 * noise(i / 7, 3, 5) * (1 - floor * 0.7) - 0.7 * noise(i / 2.6, 9, 5) + 0.10 * Math.max(0, x) * roof;
    const k = ramp(0.50, 0.66, t), thick = 2.4 + 1.6 * fbm(i / 11, 4, 3, 8), z = t < 0.50 ? mix(11, lip, (t / 0.50) ** 0.85) : t < 0.66 ? lip - 0.55 * Math.sin((t - 0.50) / 0.16 * Math.PI) : mix(lip, 13, (t - 0.66) / 0.34);
    // 庇は、右へ行くほど持ち上がる。壁と庇は、岩の層ごとに、段になる
    y += roof * (0.13 * Math.max(0, x) + 0.35 * noise(x / 3, z / 3, 21)); const lay = Math.floor((y + 0.35 * noise(z / 2.4, x / 4, 31)) * 1.7) % 2, bump = (fbm(x * 0.55 + 7, z * 0.55 + y * 0.9, 4, 12) - 0.5) * mix(1.5, 0.28, floor) + 0.20 * lay * (1 - floor) * (1 - roof * 0.6);
    // 左の壁は、口へ近づくほど、内側へ張り出す（文章は、この日の当たらない面の上に載る）
    x += ramp(0.12, 0.62, -c) * 5.0 * ramp(3.0, -3.6, z) * (0.86 + 0.28 * noise(y * 0.9, 3, 17));
    const push = k * thick - bump; x += c * push * (c > 0 ? 0.2 : 1); y += s * push + (floor > 0.5 ? 0.05 * noise(x * 1.8, z * 1.8, 41) : 0);
    spot.push(x, y, z); tint.push((1 - ramp(-2.6, 2.2, z) * 0.50 * (1 - k)) * (1 - 0.20 * wall * (1 - k)), roof, lay);
  }
  for (let j = 0; j < rows; j++) for (let i = 0; i < round; i++) { const a = i + j * (round + 1), b = a + round + 1; index.push(a, b, a + 1, a + 1, b, b + 1); }
  const one = new BufferGeometry(); one.setAttribute('position', new BufferAttribute(new Float32Array(spot), 3)); one.setAttribute('color', new BufferAttribute(new Float32Array(tint), 3)); one.setAttribute('uv', new BufferAttribute(new Float32Array(spot.length / 3 * 2), 2)); one.setIndex(index); one.computeVertexNormals();
  const mesh = solid(one, stuff({ side: DoubleSide, dirt: 0, uniforms: { rockArt: { value: rock.art }, rockNor: { value: rock.nor } }, head: 'uniform sampler2D rockArt, rockNor;', paint: `
    vec3 w = pow(abs(n), vec3(4.0)); w /= w.x + w.y + w.z; vec3 q = at * 0.34; vec3 a = tri(rockArt, q, w) * ${rock.gain.toFixed(3)}, b = tri(rockArt, q * 0.21 + 0.4, w) * ${rock.gain.toFixed(3)}; n = bumped(rockNor, q, n, w, 1.0);
    float band = n3(vec3(at.x * 0.8, at.y * 5.0, at.z * 0.8)); base = mix(vec3(0.31, 0.195, 0.125), vec3(0.62, 0.44, 0.295), band) * (0.35 + 1.15 * dot(a, vec3(0.34))) * (0.6 + 0.9 * dot(b, vec3(0.34))); base = mix(base, base * vec3(1.05, 0.98, 0.84) * 1.15, vTint.z);
    base *= vTint.x * vTint.x; gloss = 0.10; metal = 0.0;`, glow: '/* 日の当たる床の照り返し。影の中も、真っ黒にしない */ c += base * sunTone * vec3(1.0, 0.80, 0.60) * 0.30 * smoothstep(3.0, -3.5, at.z) * smoothstep(-2.0, 2.2, at.x);' }));
  /** 床の、ある地点の高さ */
  const floorAt = (x: number, z: number) => { let [best, y] = [1e9, LEDGE]; for (let j = 0; j <= rows / 2; j++) for (let i = 0; i <= round; i++) { const n = (j * (round + 1) + i) * 3, d = (spot[n] - x) ** 2 + (spot[n + 2] - z) ** 2; if (d < best && spot[n + 1] < LEDGE + 1.1) { best = d; y = spot[n + 1]; } } return y; };
  return { mesh, floorAt };
}
