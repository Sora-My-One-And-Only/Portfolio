import { AdditiveBlending, MathUtils, Mesh, PlaneGeometry, ShaderMaterial, Vector2, Vector3, type IUniform, type PerspectiveCamera } from 'three';
import { cloudy } from '../noise';

const { degToRad } = MathUtils;
/** 月の見かけの半径（度）と、絵の板が、月の何倍の広さか（弾が届いたときの、光の筋の分） */
const RADIUS = 1.8, ROOM = 3.4;
/** お礼の章のカメラの、上向きの角度（度。world.ts） */
const PITCH = 1.04;
const FAR = 400;

/**
 * 昼の空の、どこに月を置くか（目からの向き）。題名とボタンに重ならない所を、画面の上の高さで決める：
 * 広い画面では題名の上、縦長のスマホでは、左上の標と、題名の 1 行目の間（読み終えた所で、章の頭は 56px ほど上へ出ている）
 */
export function lunar(aspect: number, camera: PerspectiveCamera, way: Vector3) {
  const slim = aspect < 0.62;
  const half = Math.tan(degToRad(camera.fov / 2)), down = slim ? 0.15 - 39 / innerHeight : aspect < 0.85 ? 0.058 : 0.07;
  const across = slim ? -Math.atan((1 - 140 / innerWidth) * aspect * half) : degToRad(-13), up = Math.atan((1 - 2 * down) * half * Math.cos(across)) + degToRad(PITCH);
  return way.set(Math.sin(across) * Math.cos(up), Math.sin(up), -Math.cos(across) * Math.cos(up));
}

/** 昼の空に、うすく残った月。光を足すだけなので、欠けた側は空の色のまま。雲のある所では、雲の向こうに隠れる。暗い海の模様は、よく見ると、臼をつくうさぎ */
export function dayMoon({ art, turn }: Record<string, IUniform>) {
  const uniforms = { art, turn, power: { value: 1 }, hop: { value: 0 }, spark: { value: 0 }, grain: { value: cloudy() } };
  const size = Math.tan(degToRad(RADIUS)) * FAR * ROOM;
  const disc = new Mesh(new PlaneGeometry(2 * size, 2 * size), new ShaderMaterial({
    transparent: true, depthWrite: false, fog: false, blending: AdditiveBlending, uniforms,
    // 空と同じく、カメラがどこにあっても、同じ向きに見える
    vertexShader: `varying vec2 q; varying vec3 way; void main() { q = (uv * 2.0 - 1.0) * ${ROOM.toFixed(2)}; way = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * vec4(mat3(viewMatrix) * way, 1.0); }`,
    fragmentShader: `varying vec2 q; varying vec3 way; uniform sampler2D art; uniform float turn, power, hop, spark; uniform mediump sampler3D grain;
float n(vec3 p) { return texture(grain, p).r; }
float f(vec2 p, float at) { return 0.5 * n(vec3(p * 0.24, at)) + 0.3 * n(vec3(p * 0.6, at + 0.3)) + 0.2 * n(vec3(p * 1.4, at + 0.6)); }
float egg(vec2 p, float x, float y, float w, float h, float a) { p -= vec2(x, y); float s = sin(a), c = cos(a); p = vec2(c * p.x + s * p.y, c * p.y - s * p.x) / vec2(w, h); return 1.0 - dot(p, p); }
void main() {
  vec3 d = normalize(way); float s = sin(turn), k = cos(turn);
  d.xz = vec2(k * d.x - s * d.z, s * d.x + k * d.z);
  vec3 sky = textureLod(art, vec2(atan(d.z, d.x) / 6.2831853 + 0.5, min((0.5 - asin(clamp(d.y, -1.0, 1.0)) / 3.14159265) / 0.56, 0.998)), 0.0).rgb;
  float clear = smoothstep(0.94, 0.74, sky.r / max(sky.b, 0.01)), r = length(q);
  float lit = smoothstep(-0.12, 0.62, dot(vec3(q, sqrt(max(0.0, 1.0 - r * r))), vec3(-0.46, 0.36, 0.81)));
  vec2 p = q + 0.14 * (vec2(n(vec3(q * 0.09, 0.2)), n(vec3(q * 0.09, 0.7))) - 0.5), leap = p - vec2(0.0, hop);
  float hare = max(max(egg(leap, 0.20, -0.26, 0.38, 0.30, 0.2), egg(leap, -0.17, 0.12, 0.22, 0.20, 0.0)), max(egg(leap, -0.06, 0.48, 0.085, 0.30, -0.25), egg(leap, 0.17, 0.41, 0.085, 0.29, -0.75)));
  float sea = smoothstep(-0.25, 0.55, max(hare, max(egg(p, -0.55, -0.36, 0.17, 0.20, 0.0), egg(p, 0.66, 0.30, 0.15, 0.19, 0.4))) + 1.5 * (f(q, 0.9) - 0.5));
  vec3 moon = vec3(0.80, 0.87, 1.0) * (1.0 - 0.46 * sea) * (0.94 + 0.7 * (f(q, 0.2) - 0.5)) * lit * smoothstep(1.0, 0.955, r);
  vec2 g = q - vec2(0.02, 0.30);
  // 月に開く、もう 1 つの穴。月の白に負けないよう、その所だけ月を消して、青い光に替える
  float gate = smoothstep(0.31, 0.17, length(g * vec2(1.0, 0.66))) * min(1.0, spark * 2.4), core = exp(-dot(g, g) * 60.0);
  float star = exp(-dot(g, g) * 7.0) + 1.4 * exp(-abs(g.y) * 15.0 - abs(g.x) * 1.5) + 1.1 * exp(-abs(g.x) * 15.0 - abs(g.y) * 1.9);
  gl_FragColor = vec4(moon * power * clear * 0.62 * (1.0 - 0.9 * gate) + (vec3(0.03, 0.40, 1.0) * (1.2 * gate + 0.9 * star * spark * spark) + 0.5 * core * spark) * smoothstep(3.3, 2.0, r), 1.0);
}`,
  }));
  disc.frustumCulled = false;
  const place = (way: Vector3) => { disc.position.copy(way).multiplyScalar(FAR); disc.lookAt(0, 0, 0); };
  return { disc, uniforms, place };
}

/** 撃った光の弾：頭から尾へ細くなる、青い光。画面の上の 2 点（中央が 0、端が ±1）の間に、じかに描く。明るい雲の前でも青く見えるよう、光を足すだけでなく、うしろを少し隠す */
export function bolt() {
  const uniforms = { head: { value: new Vector2() }, tail: { value: new Vector2() }, wide: { value: 0 }, ratio: { value: 1 }, power: { value: 0 } };
  const shot = new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({
    transparent: true, premultipliedAlpha: true, depthWrite: false, depthTest: false, fog: false, uniforms,
    vertexShader: `uniform vec2 head, tail; uniform float wide, ratio; varying vec2 q;
void main() { vec2 k = vec2(ratio, 1.0), a = head * k, b = tail * k, way = normalize(a - b + vec2(0.0, 1e-5)); q = mix(b, a, position.y * 0.5 + 0.5) + way * position.y * wide * 2.5 + vec2(way.y, -way.x) * position.x * wide * 2.5; gl_Position = vec4(q / k, 0.0, 1.0); }`,
    fragmentShader: `uniform vec2 head, tail; uniform float wide, ratio, power; varying vec2 q;
void main() { vec2 k = vec2(ratio, 1.0), a = head * k, b = tail * k, span = b - a; float along = clamp(dot(q - a, span) / max(dot(span, span), 1e-8), 0.0, 1.0);
  float d = length(q - a - span * along) / (wide * mix(1.0, 0.18, along)), a0 = power * (1.0 - along) * (1.0 - along), glow = exp(-d * d * 1.6), core = exp(-d * d * 12.0);
  gl_FragColor = vec4(vec3(0.01, 0.20, 1.0) * glow * 1.5 + vec3(0.55, 0.85, 1.0) * core * 2.2, min(1.0, glow * 0.85 + core)) * a0; }`,
  }));
  shot.frustumCulled = false;
  shot.renderOrder = 12;
  return { shot, uniforms };
}
