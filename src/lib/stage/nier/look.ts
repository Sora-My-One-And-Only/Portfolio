import { type DataTexture, GLSL3, ShaderMaterial, Vector2, Vector3 } from 'three';

/** 光の来る向き。左の、少し奥から。影は、画面の右へ、まっすぐ伸びる */
export const SUN = new Vector3(-0.62, 0.72, -0.35).normalize();

const TONES = `
const vec3 PAPER = vec3(0.847, 0.827, 0.745), TOP = vec3(0.937, 0.922, 0.863), LIT = vec3(0.870, 0.850, 0.775), DIM = vec3(0.668, 0.645, 0.565), DARK = vec3(0.247, 0.235, 0.200), INK = vec3(0.262, 0.248, 0.218);
`;

/** 街とその地面。影と、すき間の暗がりは、升目ごとの高さの表をたどって、画素ごとに求める */
export function cityLook(tops: DataTexture, many: [number, number]) {
  return new ShaderMaterial({
    glslVersion: GLSL3,
    uniforms: { tops: { value: tops }, many: { value: many }, sun: { value: SUN }, unit: { value: 24 }, view: { value: new Vector2(1, 1) }, lines: { value: 1 }, shades: { value: 1 }, peak: { value: 24 } },
    vertexShader: `
      in vec4 spot;
      in vec2 make;
      out vec3 at;
      flat out vec3 way;
      flat out vec2 sort;
      void main() {
        at = vec3(spot.x + position.x * make.x, spot.z + position.y * spot.w, spot.y + position.z * make.x);
        way = normal;
        sort = vec2(make.y, spot.z);
        gl_Position = projectionMatrix * viewMatrix * vec4(at, 1.0);
      }`,
    fragmentShader: `
      uniform sampler2D tops;
      uniform ivec2 many;
      uniform vec3 sun;
      uniform vec2 view;
      uniform float unit, lines, shades, peak;
      in vec3 at;
      flat in vec3 way;
      flat in vec2 sort;
      out vec4 color;
      ${TONES}
      float topOf(ivec2 c) { return texelFetch(tops, ((c % many) + many) % many, 0).r; }
      /** 光の来るほうへ、升目を 1 つずつたどる。先の升が、その場の光より高ければ、影の中 */
      float open(vec3 p) {
        vec2 o = p.xz + 0.5, d = normalize(sun.xz), inv = 1.0 / abs(d), f = fract(o), t = mix(f, 1.0 - f, step(0.0, d)) * inv;
        float slope = sun.y / length(sun.xz);
        ivec2 c = ivec2(floor(o)), s = ivec2(sign(d));
        for (int i = 0; i < 26; i++) {
          float far = min(t.x, t.y), y = p.y + far * slope;
          if (y > peak) break;
          if (t.x < t.y) { c.x += s.x; t.x += inv.x; } else { c.y += s.y; t.y += inv.y; }
          if (topOf(c) > y + 0.002) return 0.0;
        }
        return 1.0;
      }
      /** 1 画素の中を 4 か所見て、影の縁をなめらかにする */
      float lit(vec3 p) {
        vec3 a = dFdx(p), b = dFdy(p);
        return (open(p + a * 0.125 + b * 0.375) + open(p - a * 0.375 + b * 0.125) + open(p + a * 0.375 - b * 0.125) + open(p - a * 0.125 - b * 0.375)) * 0.25;
      }
      /** となりの高い壁ぎわの、陰り */
      float nook(vec3 p) {
        vec2 f = fract(p.xz + 0.5);
        ivec2 c = ivec2(floor(p.xz + 0.5));
        vec4 gap = vec4(1.0 - f.x, f.x, 1.0 - f.y, f.y), high = vec4(topOf(c + ivec2(1, 0)), topOf(c - ivec2(1, 0)), topOf(c + ivec2(0, 1)), topOf(c - ivec2(0, 1)));
        vec4 dark = clamp((high - p.y) * 0.7, 0.0, 1.0) * pow(max(vec4(0.0), 1.0 - gap * 1.15), vec4(2.0));
        return 1.0 - 0.34 * min(1.0, dark.x + dark.y + dark.z + dark.w);
      }
      /** 太さ w（画素）の線が、升目の境にある濃さ */
      float grid(vec2 p, float w) { vec2 d = abs(fract(p) - 0.5), k = fwidth(p); vec2 on = smoothstep(k * (w * 0.5 + 0.5), k * max(0.0, w * 0.5 - 0.5), 0.5 - d); return max(on.x, on.y); }
      float box(vec2 p, vec2 from, vec2 to) { vec2 k = fwidth(p), a = smoothstep(from - k * 0.6, from + k * 0.6, p) * (1.0 - smoothstep(to - k * 0.6, to + k * 0.6, p)); return a.x * a.y; }
      void main() {
        vec3 c;
        // 20 を足した種類は、墨の升：同じ形のまま、色だけが濃い
        bool ink = sort.x > 14.5;
        float kind = ink ? sort.x - 20.0 : sort.x;
        bool loose = kind > 8.5;
        if (way.y > 0.5) {
          bool ground = kind < -0.5;
          vec3 p = at + vec3(0.0, 0.003, 0.0);
          float sunny = loose ? 1.0 : mix(1.0, lit(p) , shades), deep = loose ? 1.0 : mix(1.0, nook(p), shades);
          c = (ink ? INK : ground ? PAPER : TOP) * mix(ground ? 0.93 : 0.86, 1.0, sunny) * deep;
          // 地面の網目が、そのまま界面の地紋になる。建物の上にも、同じ升目がうっすら見える
          if (ink) c = mix(c, PAPER, lines * (0.05 * grid(at.xz + 0.5, 1.0) + 0.07 * grid((at.xz + 0.5) / 7.0, 1.0)));
          else if (ground) c = mix(c, DARK, lines * (0.075 * grid(at.xz + 0.5, 1.0) + 0.13 * grid((at.xz + 0.5) / 7.0, 1.0)));
          else if (!loose) c = mix(c, DARK, lines * 0.055 * grid(at.xz + 0.5, 1.0));
        } else {
          bool left = way.x < -0.5;
          vec3 p = at + way * 0.012;
          float sunny = left && !loose ? mix(1.0, lit(p), shades) : 1.0;
          c = ink ? INK * (left ? 0.80 : 0.58) : left ? LIT * mix(0.80, 1.0, sunny) : DIM;
          if (!loose) {
            float foot = topOf(ivec2(floor(p.xz + 0.5)));
            c *= 1.0 - 0.30 * shades * exp(-max(0.0, at.y - foot) * 1.3);
            float along = left ? at.z : at.x;
            vec2 q = vec2(along + 0.5, at.y);
            c = mix(c, ink ? PAPER : DARK, lines * 0.04 * grid(q, 1.0));
            // 窓は、升目より細かい模様。小さく映るときは、ちらつくので薄くする
            float fine = smoothstep(9.0, 20.0, unit) * (left ? 0.13 : 0.17), glass = 0.0;
            if (kind > 0.5 && kind < 1.5) glass = box(fract(q * vec2(2.0, 1.0)), vec2(0.24, 0.28), vec2(0.76, 0.80));
            else if (kind > 1.5 && kind < 2.5) glass = box(fract(q * vec2(3.0, 0.5)), vec2(0.28, 0.08), vec2(0.72, 0.94));
            else if (kind > 2.5 && kind < 3.5) glass = box(vec2(0.5, fract(q.y)), vec2(0.0, 0.34), vec2(1.0, 0.76));
            c = mix(c, ink ? PAPER : DARK, glass * fine);
          }
        }
        // 遠く（画面の上のほう）は、紙に溶けていく
        color = vec4(mix(PAPER, c, 1.0 - 0.9 * smoothstep(ink ? 0.92 : 0.80, 1.0, gl_FragCoord.y / view.y)), 1.0);
      }`,
  });
}

/** うさぎや魚：同じ光で照らした、色つきの立方体の集まり */
export const folkLook = () => new ShaderMaterial({
  glslVersion: GLSL3, vertexColors: true, uniforms: { sun: { value: SUN } },
  vertexShader: 'out vec3 way, tint; void main() { way = normalize(mat3(modelMatrix) * normal); tint = color; gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform vec3 sun; in vec3 way, tint; out vec4 color; ${TONES}
    void main() { float k = dot(normalize(way), sun); color = vec4(mix(DIM, TOP, smoothstep(-0.25, 0.72, k)) * tint, 1.0); }`,
});
