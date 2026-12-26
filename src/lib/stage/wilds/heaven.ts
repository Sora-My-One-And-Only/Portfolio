import { BackSide, Mesh, ShaderMaterial, SphereGeometry } from 'three';
import { skyArt } from '../sky';
import { SKIES } from '../skies';
import { AIR, light, SOFT } from './look';
import { now } from './season';

/** 空の絵。season の sky は、この番号 */
const ARTS = [SKIES.noon, SKIES.storm, SKIES.lilac];
/** 丸天井：2 枚の空の絵を、季節に合わせて溶かし替える。裾は砂ぼこりに沈み、嵐の間は、雲の下を砂の帯が流れる */
export async function heaven() {
  const arts = await Promise.all(ARTS.map(one => skyArt(one.seen))), own = { artA: { value: arts[0] }, artB: { value: arts[0] }, blend: { value: 0 }, turnA: { value: 0 }, turnB: { value: 0 }, tintA: { value: now.tints[0] }, tintB: { value: now.tints[1] }, skirt: { value: 0.6 }, rage: { value: 0 } };
  const dome = new Mesh(new SphereGeometry(1, 48, 32), new ShaderMaterial({
    side: BackSide, depthWrite: false, depthTest: false, uniforms: { ...light, ...own },
    vertexShader: 'varying vec3 way; void main() { way = position; gl_Position = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0); gl_Position.z = gl_Position.w; }',
    fragmentShader: `${AIR} uniform mediump sampler3D grain; ${SOFT} varying vec3 way; uniform sampler2D artA, artB; uniform float blend, turnA, turnB, skirt, rage; uniform vec3 tintA, tintB;
      vec3 seen(sampler2D art, vec3 d, float turn) { float s = sin(turn), k = cos(turn); d.xz = vec2(k * d.x - s * d.z, s * d.x + k * d.z); vec2 q = vec2(atan(d.z, d.x) / 6.2831853 + 0.5, (0.5 - asin(clamp(d.y, -1.0, 1.0)) / 3.14159265) / 0.56); return pow(textureLod(art, vec2(q.x, min(q.y, 0.998)), 0.0).rgb, vec3(2.4)) * 4.0; }
      float cloud(vec3 p) { return soft(p) * 0.50 + soft(p * 2.1 + 0.31) * 0.27 + soft(p * 4.3 + 0.7) * 0.15 + soft(p * 8.7 + 0.2) * 0.08; }
      void main() {
        vec3 d = normalize(way); vec3 c = mix(seen(artA, d, turnA) * tintA, seen(artB, d, turnB) * tintB, blend); float up = max(d.y, 0.0), near = max(0.0, dot(d, sunWay));
        vec3 haze = mix(hazeTone, hazeSun, pow(near, hazeKey.w));
        if (rage > 0.002) {
          // 砂の壁：地平から立ちのぼる、大きなもこもこ。雷が落ちると、内側から透ける
          vec3 q = vec3(d.xz / (up + 0.55), up * 1.6); float n = cloud(q * 0.055 + vec3(time * 0.0035, 0.0, -time * 0.0018)), big = smoothstep(0.80 - 1.05 * rage, 1.02 - 0.55 * rage, n + (0.36 - up) * 0.95);
          float lump = cloud(q * 0.055 + vec3(time * 0.0035 + 0.012, 0.010, -time * 0.0018)); vec3 wall = haze * (clamp(0.84 + 2.4 * (n - lump), 0.62, 1.35) + 0.7 * up); c = mix(c * (1.0 - 0.45 * rage), wall, big * min(1.0, rage * 1.4));
          float hit = max(0.0, dot(d, normalize(bolt.xyz))); c += vec3(0.50, 0.46, 0.95) * bolt.w * (pow(hit, 9.0) * 1.5 + 0.10) * (0.35 + 1.7 * n * n);
        }
        c = mix(c, haze, skirt * exp(-up * 7.0) * step(0.0001, skirt)); c = mix(c, haze, step(d.y, 0.0) * 0.6);
        c += sunTone * (0.030 * pow(near, 12.0) + 0.11 * pow(near, 120.0)) * (1.0 - rage);
        gl_FragColor = show(c);
        #include <colorspace_fragment>
      }`,
  }));
  dome.frustumCulled = false; dome.renderOrder = -10;
  return {
    dome,
    set() { own.artA.value = arts[now.skies[0]]; own.artB.value = arts[now.skies[1]]; own.blend.value = now.blend; [own.turnA.value, own.turnB.value] = now.turns; own.skirt.value = Math.min(1, now.skirt); own.rage.value = now.stormy; },
    drop() { arts.forEach(one => one.dispose()); },
  };
}
