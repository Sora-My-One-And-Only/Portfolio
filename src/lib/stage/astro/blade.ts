import { BufferAttribute, Color, DoubleSide, InstancedBufferGeometry, Matrix3, MeshLambertMaterial, Vector3, Vector4 } from 'three';
import { R } from './planet';
import { spin } from './shapes';

/** マウスの通った跡と、押された所の、覚えておく数 */
export const TRAIL = 5, HITS = 2;

/** 1 株の葉。幅の広い葉が、根もとから外へ、弓なりに開く。position は、葉の横（-1〜1）・根もとからの道のり（0〜1）・葉の番号。曲げるのは、頂点シェーダー（grass）に任せる */
export function clump(leaves: number, rows: readonly number[], folded: boolean) {
  const shape = new InstancedBufferGeometry(), at: number[] = [], leaf: number[] = [], index: number[] = [], sides = folded ? [-1, 0, 1] : [-1, 1];
  for (let i = 0; i < leaves; i++) {
    // 向き・長さ・立ち上がりの傾き・反り・幅。内側の葉ほど短くて、まっすぐ立つ
    const inner = i >= leaves - 2, turn = inner ? spin(i + 3) * 6.28 : (i + spin(i) * 0.55) / (leaves - 2) * 6.28, form = [turn, inner ? 0.66 + spin(i + 11) * 0.2 : 0.86 + spin(i + 11) * 0.34, inner ? 0.04 : 0.08 + spin(i + 23) * 0.28, inner ? 0.95 : 1.25 + spin(i + 31) * 1.0, 0.145 + spin(i + 41) * 0.05];
    const first = at.length / 3, put = (s: number, t: number) => { at.push(s, t, i); leaf.push(...form); };
    for (const t of rows) for (const s of sides) put(s, t);
    put(0, 1);
    const n = sides.length, tip = first + rows.length * n;
    rows.forEach((_, j) => { for (let k = 0; k < n - 1; k++) { const a = first + j * n + k; if (j === rows.length - 1) index.push(a, a + 1, tip); else index.push(a, a + 1, a + n, a + 1, a + n + 1, a + n); } });
  }
  const many = at.length / 3, bend = new Float32Array(many * 4), wide = new Float32Array(many);
  for (let i = 0; i < many; i++) { bend.set(leaf.slice(i * 5, i * 5 + 4), i * 4); wide[i] = leaf[i * 5 + 4]; }
  shape.setAttribute('position', new BufferAttribute(new Float32Array(at), 3)); shape.setAttribute('normal', new BufferAttribute(new Float32Array(many * 3).fill(1), 3));
  shape.setAttribute('bend', new BufferAttribute(bend, 4)); shape.setAttribute('wide', new BufferAttribute(wide, 1)); shape.setIndex(index);
  return shape;
}

/** 芝の様子。どの株も、同じ値を見る */
export const moods = (edges: { value: number[] }, unspin: { value: Matrix3 }) => ({
  edges, unspin, now: { value: 0 }, hole: { value: 0 }, snow: { value: 0 }, rolling: { value: new Vector3() },
  trail: { value: Array.from({ length: TRAIL }, () => new Vector4()) }, hits: { value: Array.from({ length: HITS }, () => new Vector4(0, 99, 0, 99)) },
  root: { value: new Color('#0a3a12') }, body: { value: new Color('#25942a') }, tip: { value: new Color('#86d645') },
});

/**
 * 芝の葉の質感。玩具の、つやのある厚い葉：真ん中で折れて、根もとは暗く、先ほど明るい。絵は使わない。
 * 株の置き場所は home（向き・ひねり）、大きさなどは form（丈・色・種・種類）、まわりの物をよける倒れ方は lie が持つ
 */
export function grass(mood: ReturnType<typeof moods>) {
  const skin = new MeshLambertMaterial({ side: DoubleSide });
  skin.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, mood);
    shader.vertexShader = shader.vertexShader.replace('#include <common>', `#include <common>
      attribute vec4 bend, home, form; attribute float wide; attribute vec3 lie;
      uniform float edges[7], now, hole, snow; uniform mat3 unspin; uniform vec3 rolling; uniform vec4 trail[${TRAIL}], hits[${HITS}];
      varying vec4 vLeaf; varying vec3 vSide;
      float wave(float x, float k) { return 0.034 * sin(x * 7.0 + k * 2.1) + 0.017 * sin(x * 17.0 + k); }
      vec3 push; float much;
      /** 根もとを軸に、push の向きへ倒す */
      vec3 bowed(vec3 v, float by) { if (much < 1e-4) return v; vec3 k = push / much; float a = much * by; return v * cos(a) + cross(k, v) * sin(a) + k * dot(k, v) * (1.0 - cos(a)); }`)
      .replace('#include <beginnormal_vertex>', `
      vec3 up = home.xyz, east = normalize(cross(abs(up.x) < 0.9 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 0.0, 1.0), up)), spot = up * ${R.toFixed(1)};
      float turn = home.w + bend.x, luck = fract(sin(form.z * 91.7 + position.z * 37.3) * 4375.85), s = position.x, t = position.y; vec3 away = east * cos(turn) + cross(up, east) * sin(turn), side = cross(up, away);
      // 章の境（planet.ts）では、縁に合わせて、葉が引っこむ
      vec3 v = unspin * up; float a = atan(v.z, v.y), x = asin(clamp(v.x, -1.0, 1.0)), from = mod(a - edges[0] + PI, PI2) - PI + wave(x, 0.0), to = PI - mod(a - edges[1] + PI, PI2) - wave(x, 1.0);
      float size = form.x * (form.w > 1.5 && form.w < 2.5 ? snow : smoothstep(-0.018, -0.003, min(from, to) * max(0.12, cos(x)))); if (form.w > 2.5) size *= step(hole, abs(up.x));
      // 弓なりの葉。真ん中で、浅く折れている
      float tall = bend.y * mix(0.84, 1.18, luck) * size, a0 = bend.z, arch = bend.w * mix(0.8, 1.3, fract(luck * 7.0)), lean_ = a0 + arch * t, w = wide * size * (0.60 + 0.40 * sin(min(t * 2.4, 1.0) * 1.57)) * (1.0 - pow(t, 1.9));
      vec3 face = up * sin(lean_) - away * cos(lean_), p = (away * (cos(a0) - cos(lean_)) + up * (sin(lean_) - sin(a0))) / arch * tall + side * s * w + face * abs(s) * w * 0.34;
      // 倒す力：まわりの物・そよ風・星球の転がり・マウスの通った跡・押されて広がる輪
      vec3 f = lie + away * 0.05 * sin(now * 2.3 + luck * 6.3) + east * 0.07 * sin(now * 1.3 + spot.x * 0.9 + spot.z * 1.4) - cross(rolling, spot) * 0.028;
      for (int i = 0; i < ${TRAIL}; i++) { vec3 d = spot - trail[i].xyz; float q = dot(d, d); d -= up * dot(up, d); f += d / (length(d) + 0.08) * trail[i].w * exp(-q * 2.6); }
      for (int i = 0; i < ${HITS}; i++) { vec3 d = spot - hits[i].xyz; float q = length(d) - hits[i].w * 7.0; d -= up * dot(up, d); f += d / (length(d) + 0.08) * 1.5 * exp(-hits[i].w * 2.4 - q * q * 1.8); }
      push = cross(up, f); much = length(push); if (much > 1.15) { push *= 1.15 / much; much = 1.15; }
      float by = 0.25 + 0.95 * t; p = bowed(p, by);
      vec3 objectNormal = bowed(face, by); vSide = normalMatrix * bowed(side, by); vLeaf = vec4(s, t, form.y + (luck - 0.5) * 0.5, step(1.5, form.w) * step(form.w, 2.5));`)
      .replace('#include <begin_vertex>', 'vec3 transformed = spot - up * 0.03 * size + p;');
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vLeaf; varying vec3 vSide; uniform vec3 root, body, tip;')
      .replace('#include <color_fragment>', `
      // vLeaf.w は、雪から 1 株だけ顔を出しているか。まわりに葉がないので、根もとまで明るい
      float t = vLeaf.y; vec3 ink = mix(root, body, max(vLeaf.w * 0.8, smoothstep(0.02, 0.50, t))); ink = mix(ink, tip, smoothstep(0.40, 1.0, t) * 0.66 + 0.20 * smoothstep(0.66, 1.0, abs(vLeaf.x)) * smoothstep(0.1, 0.4, t));
      diffuseColor.rgb = ink * mix(vec3(0.58, 0.80, 0.86), vec3(1.46, 1.14, 0.84), clamp(vLeaf.z, 0.0, 1.0));`)
      .replace('#include <normal_fragment_maps>', 'normal = normalize(normal - faceDirection * normalize(vSide) * 0.42 * sign(vLeaf.x) * smoothstep(0.0, 0.16, abs(vLeaf.x)));')
      .replace('#include <emissivemap_fragment>', `
      // 薄い葉を、裏から透ける光
      vec3 sun = directionalLights[0].direction; totalEmissiveRadiance += ink * vec3(1.1, 1.0, 0.25) * max(0.0, dot(-normal, sun)) * 0.55 * smoothstep(0.2, 0.8, t);`)
      // 根もとは、まわりの葉の陰。照りは、緑のまま、やわらかく（白く光ると、色がくすむ）。影の中では光らせない
      .replace('#include <aomap_fragment>', `float open = mix(0.22 + 0.5 * vLeaf.w, 1.0, smoothstep(0.0, 0.66, t)), sunny = smoothstep(0.35, 0.9, reflectedLight.directDiffuse.g / max(diffuseColor.g, 0.01));
      reflectedLight.indirectDiffuse *= open * 1.16; reflectedLight.directDiffuse *= mix(0.45, 1.0, open);
      reflectedLight.directDiffuse += vec3(0.40, 0.66, 0.30) * pow(max(0.0, dot(normal, normalize(sun + normalize(vViewPosition)))), 22.0) * 0.42 * open * sunny;`);
  };
  return skin;
}
