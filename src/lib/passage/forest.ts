import cloudsUrl from '../../assets/worlds/forest/clouds.webp?url';
import { blend, lightOf, read, type RGB, screened } from '../forest/almanac';
import { moment } from '../forest/clock';
import { CLOUDS, FLOAT, floor, SHEET } from '../forest/clouds';
import { sail } from '../forest/crossing';
import { WIDE } from '../forest/link';
import { COVER, fitted, GAP, LOOK, R, SHORE, skyline } from '../forest/view';
import { HEAD, PLACE, smooth } from './shared';
import type { Moment, Passage } from './types';

/** 宇宙が、うしろへ倒れて海になるまで・海の上を進み始める・標志が足もとをくぐって、もうどこにも見えない・着き始めてから、島が回ってくる・ページから戻るとき、海が満ちてくる（秒） */
const FALLS = 1.02, GOES = 0.52, INSIDE = 1.42, OPENS = 1.30, CLOSES = 1;
/** 海の上を進む速さ（m/秒）・着き始めたときの、波打ちぎわの場所（m。地平線の、すぐ向こう）・画面の高さの半分が、海の上の何 m になるか */
const PACE = 30, FAR = 24, SPAN = 14;
const LEGS = FAR - SHORE;
const real = (v: number) => (Number.isInteger(v) ? `${v}.0` : `${v}`), list = (all: readonly (readonly number[])[]) => `vec4[${all.length}](${all.map(one => `vec4(${one.map(real).join(', ')})`).join(', ')})`;

const FRAGMENT = `${HEAD}
/** 雲を 1 枚にまとめた絵（lib/forest/clouds.ts） */
uniform sampler2D clouds;
/** カメラ：地面からの高さと奥への場所・見下ろす角度の sin と cos・画面の場所から向きへ（倍・ずれ）と、横の場所・着いたときの、画角の半分の tan */
uniform vec2 eye, aim; uniform vec3 lens; uniform float half_;
/** 筒の丸み（1 ÷ 半径）・ここまで進んだ長さ（m）・宇宙の絵の、1 が何 m か・いまの地平線（画面の場所）と、着いたときの地平線（-1〜1） */
uniform float bend, roll, unit, rim, line;
/** 波打ちぎわ（m）・海の色が明けてきた度合い・空の濃さ・星・日のある側が、どれだけ燃えるか・日のある側・海の濃さと、飛び立つときの、地平線のもや */
uniform float shore, dawn, veil, stars, warm, cool, ends, mist;
uniform vec3 high, mid, low, haze, shoal, deep, glint, sun, dome, sand;
/** 水上機の影：横と奥の場所・傾き・濃さ */
uniform vec4 wing;
const vec4 PART[${CLOUDS.length}] = ${list(CLOUDS)}; const vec4 FLOAT[${FLOAT.length}] = ${list(FLOAT.map(([kind, x, y, wide]) => [kind, x, y, wide]))};
float h3(vec3 p) { p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float n3(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(h3(i), h3(i + vec3(1, 0, 0)), f.x), mix(h3(i + vec3(0, 1, 0)), h3(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(h3(i + vec3(0, 0, 1)), h3(i + vec3(1, 0, 1)), f.x), mix(h3(i + vec3(0, 1, 1)), h3(i + vec3(1, 1, 1)), f.x), f.y), f.z); }
/** 光の量を、画面の色へ（3D の仕上げ、lib/stage/glow と同じ曲線） */
vec3 seen(vec3 x) { return pow(clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0), vec3(1.0 / 2.2)); }
float egg(vec2 p, vec2 r) { return (length(p / r) - 1.0) * min(r.x, r.y); }
/** 水上機の影の形（m）。奥が、機首。尾は、うしろへなびく、うさぎの耳 */
float craft(vec2 p) {
  vec2 m = vec2(abs(p.x), p.y), w = abs(m - vec2(0.0, 0.85)) - vec2(2.10, 0.22), f = vec2(m.x - 0.80, m.y - 0.55), e = turn(-0.50) * (m - vec2(0.12, -1.55)); f.y -= clamp(f.y, -1.05, 1.05);
  return min(min(min(egg(m - vec2(0.0, 0.35), vec2(0.42, 2.15)), length(max(w, 0.0)) + min(max(w.x, w.y), 0.0) - 0.26), length(f) - 0.15), min(egg(e - vec2(0.0, -0.80), vec2(0.20, 1.05)), egg(m - vec2(0.0, 2.50), vec2(0.72, 0.09))));
}
/** 島の空（lib/stage/forest/sky と同じ色と、同じ所の雲）。n は、着いたときの画面での場所（まんなかが 0、上の端が 1） */
vec3 heaven(vec2 n, float px) {
  float y = clamp((n.y - line) / (1.0 - line), 0.0, 1.0); vec2 q = n * 0.5, g = (q - vec2((cool - 0.5) * -0.85 * aspect, line * 0.5)) / vec2(0.9, 0.34); vec3 c = mix(mix(low, mid, smoothstep(0.0, 0.42, y)), high, smoothstep(0.22, 1.0, y)) + sun * warm * exp(-dot(g, g)) * 0.42;
  if (stars > 0.01) { vec2 cell = floor(q * 26.0), at = fract(q * 26.0) - 0.5; float a = h3(vec3(cell, 1.0)), b = h3(vec3(cell, 7.0)), d = h3(vec3(cell, 3.0)), size = 0.024 + 0.040 * a * a; c += mix(vec3(0.75, 0.86, 1.0), vec3(1.0, 0.92, 0.78), d) * smoothstep(size, size * 0.25, length(at - (vec2(b, d) - 0.5) * 0.7)) * step(0.52, a) * (0.62 + 0.38 * sin(time * (0.5 + b) + d * 40.0)) * stars * smoothstep(0.02, 0.45, y) * 1.5; }
  for (int i = 0; i < ${FLOAT.length}; i++) {
    vec4 one = FLOAT[i], part = PART[int(one.x)]; vec2 size = vec2(one.w, one.w * part.w / part.z), at = (q - vec2(one.y - one.w * 0.5, ${floor(1, 0).toFixed(3)} * one.z * (1.0 - line) + line * 0.5 - 0.02)) / size; if (min(at.x, at.y) < 0.0 || max(at.x, at.y) > 1.0) continue;
    vec4 k = textureLod(clouds, (part.xy + vec2(at.x, 1.0 - at.y) * part.zw) / vec2(${SHEET.map(real).join(', ')}), max(0.0, log2(part.z / one.w * px * 0.5))); vec3 lit = pow(k.rgb / max(k.a, 0.01), vec3(2.2)); lit = mix(sun * mix(lit.g, lit.r, cool) * 0.36 + dome * lit.b * 0.92, haze, 0.16 + 0.34 * smoothstep(0.5, 0.0, at.y)); c = mix(c, lit, k.a * mix(0.97, 0.62, stars));
  }
  return c;
}
void main() {
  ${PLACE}
  float v = p.y * lens.x + lens.y, ground = smoothstep(pixel, -pixel, p.y - rim); vec3 d = vec3(p.x * lens.x, v * aim.y - aim.x, aim.y + v * aim.x); vec4 water = vec4(0.0), air = vec4(0.0);
  if (ground > 0.0) {
    // 丸い海と、目からの線が、はじめて交わる所。s は、章の線から奥への長さ
    float a = bend * dot(d.yz, d.yz), b = bend * dot(eye, d.yz) + d.y, c = bend * dot(eye, eye) + 2.0 * eye.x, t = c / (sqrt(max(b * b - a * c, 0.0)) - b); vec2 hit = eye + t * d.yz; float s = atan(bend * hit.y, 1.0 + bend * hit.x) / bend, x = lens.z + t * d.x;
    vec2 at = vec2(x, s + roll), w = at / unit, e = w - hub.xy; float r = length(e), close_ = clamp(1.0 - (rim - p.y) / 1.25, 0.0, 1.0), graze = pow(1.0 - clamp(dot(vec3(0.0, 1.0 + bend * hit.x, bend * hit.y), -normalize(d)), 0.0, 1.0), 4.0);
    // 倒れた標志が、水に着くと、波紋が広がる
    float ring = sin(r * 34.0 - (time - 0.42) * 26.0) * exp(-r * 1.9) * ease(0.42, 0.62, time) * exp(-max(0.0, time - 0.62) * 2.2); w += e / max(r, 0.05) * ring * 0.016; vec3 c_ = vec3(0.0); float day = smoothstep(0.0, 1.0, dawn * 2.0 - (1.0 - close_));
    if (day < 1.0) c_ = over(space(w), emblem(w)) * (1.0 + 0.55 * ring);
    float far = 99.0, edge = 99.0, keep = 1.0, land = 0.0, na = n3(vec3(at * 0.42, time * 0.16)), nb = n3(vec3(at * vec2(1.1, 1.5) + 7.0, time * 0.30));
    if (shore < 90.0) {
      far = 5.0 * pow(min(abs(x) / 11.0, 1.25), 3.0) + 0.55 * sin(x * 0.55 + 1.0) + 0.28 * sin(x * 1.3) - (s - shore); edge = far - 0.34 * sin(time * 0.62 + x * 0.22 + na * 2.4) + 0.18 + (nb - 0.5) * 0.30; float flank = smoothstep(9.5, 13.0, abs(x));
      land = smoothstep(0.02, -0.05, edge); keep = mix(1.0, 1.0 - smoothstep(1.7, 2.4, (nb - 0.5) * 0.9 - far), land); keep = mix(keep, smoothstep(-1.5, 1.5, far), flank);
    }
    if (day > 0.0) {
      // 海：lib/stage/forest/ground の sea と同じ色・光の網・泡。進んでいるのが分かるよう、白い波の先を足す
      float depth = 1.0 - exp(-max(0.0, far) / 3.4), web = pow(1.0 - abs(2.0 * n3(vec3(at * vec2(1.6, 2.0) + 3.0, time * 0.22)) - 1.0), 7.0), crest = smoothstep(0.52, 0.95, n3(vec3(at * vec2(0.22, 1.25) + 11.0, time * 0.35))); vec3 k = mix(shoal, deep, depth) * (0.94 + 0.12 * na); k = mix(k, mix(shoal, haze, 0.35), 0.24 * crest * depth); k += glint * web * (0.16 * (1.0 - depth) + 0.05); k = mix(k, haze, clamp(graze * 0.86, 0.0, 0.92));
      float foam = clamp(smoothstep(0.17, 0.02, edge) + 0.55 * smoothstep(0.09, 0.0, abs(edge - 0.62 - 0.25 * sin(time * 0.4 + x * 0.3))) * smoothstep(0.35, 0.62, nb), 0.0, 1.0); k = mix(k, mix(haze, vec3(1.25), 0.72), foam * 0.86);
      vec3 beach = sand * mix(vec3(0.56, 0.52, 0.50), vec3(1.0), smoothstep(0.05, 1.4, -edge)) * (0.92 + 0.16 * smoothstep(0.35, 0.65, n3(vec3(at.x * 0.7 + nb, at.y * 4.5, 5.0)))); k = mix(k, mix(beach, haze, clamp(graze * 0.4, 0.0, 0.5)), land); c_ = mix(c_, seen(k), day);
    }
    float dark = wing.w * smoothstep(0.16, -0.16, craft(turn(wing.z) * (vec2(x, s) - wing.xy))); keep *= ends * mix(1.0, mix(veil, 1.0, smoothstep(0.0, 0.70, rim - p.y)), mist); water = vec4(c_ * keep * (1.0 - dark), 1.0 - (1.0 - keep) * (1.0 - dark));
  }
  if (ground < 1.0 && veil > 0.0) air = vec4(seen(heaven(vec2(d.x, v) / half_ + vec2(0.0, line - (rim * lens.x + lens.y) / half_), pixel * lens.x / half_)), 1.0) * veil;
  color = mix(air, water, ground);
}`;

/** 宇宙の側の、空と海の色。入るときは、ここから訪問者の時刻の色へ明け、帰るときは、ここへ暮れる */
const shown = (hex: string) => screened(read(hex));
const SPACE = { high: shown('#040814'), mid: shown('#0a1330'), low: shown('#24356e'), haze: shown('#263a74'), shoal: shown('#2a4d8c'), deep: shown('#0a1534'), sun: [0.10, 0.13, 0.24] as RGB, dome: [0.06, 0.09, 0.20] as RGB, stars: 1 };
/** 間の、暮れた藤色。夕焼けと夜の色を、じかに混ぜると、空が真っ赤になる */
const VIOLET = { high: shown('#1d2560'), mid: shown('#41418a'), low: shown('#8069ab'), haze: shown('#8571ae'), shoal: shown('#4c66a6'), deep: shown('#22306c'), sun: [0.42, 0.36, 0.50] as RGB, dome: [0.20, 0.21, 0.36] as RGB };
/** 砂の色と、日と空の光が、砂に当たる割合（場面の写真から合わせた） */
const SAND: RGB = [0.776, 0.621, 0.393], SUNNY = 0.54, SHADY = 0.78;

/** 目：地面からの高さ・奥への場所・見下ろす角度の sin と cos・画面の場所から向きへ（倍とずれ）・筒の丸み */
interface Eye { y: number; z: number; sin: number; cos: number; lens: number; lift: number; bend: number }
/** 画面の高さ py の線が、海に当たる所（章の線から奥への長さ。m） */
function hit({ y, z, sin, cos, lens, lift, bend }: Eye, py: number) {
  const v = py * lens + lift, [dy, dz] = [v * cos - sin, cos + v * sin], [a, b, c] = [bend * (dy * dy + dz * dz), bend * (y * dy + z * dz) + dy, bend * (y * y + z * z) + 2 * y], t = c / (Math.sqrt(Math.max(0, b * b - a * c)) - b); return Math.atan2(bend * (z + t * dz), 1 + bend * (y + t * dy)) / bend;
}
/** 地平線が、まっすぐ前から、どれだけ下にあるか（ラジアン） */
function dip({ y, z, bend }: Eye) { const r = 1 / bend, a = Math.acos(Math.min(1, r / Math.hypot(z, r + y))) + Math.atan2(z, r + y); return Math.atan2(y - (r * Math.cos(a) - r), r * Math.sin(a) - z); }
/** 着いたときのカメラ。島の場面（lib/stage/forest/world.ts）の、表紙の見せ方とそろえる */
function landing(W: number, H: number) {
  const wide = matchMedia(WIDE).matches, h = Math.max(COVER.least, H - (W < COVER.tab[0] ? COVER.tab[1] : 0)), { look, top, high } = wide ? { look: LOOK, top: 0, high: H } : fitted(LOOK, W, h, COVER.need, h * COVER.ground, COVER.side), half = Math.tan((look.fov * Math.PI) / 360);
  return { look, half, lens: (half * H) / high, lift: half * (1 - (H - 2 * top) / high), side: look.side ?? 0, line: skyline(look).line };
}
/** 1 から 0 へ。はじめは、海の上を進む速さのままで、だんだん遅くなって止まる */
const glide = (a: number, time: number) => { const slope = (PACE * time) / LEGS; return 2 * a ** 3 - 3 * a * a + 1 - slope * (a ** 3 - 2 * a * a + a); };
/** 標志の上を越えて、海を進んだ長さ（m） */
const gone = (t: number) => { const u = Math.max(0, t - GOES); return u < 0.7 ? (PACE * u * u) / 1.4 : PACE * (u - 0.35); };
/** ページから、宇宙へ帰るところか */
let home = false;

function uniforms(put: (name: string) => WebGLUniformLocation | null, gl: WebGL2RenderingContext, { time, arrive, since, leaving }: Moment) {
  if (leaving) home = true; else if (time < INSIDE) home = false;
  const { clientWidth: W, clientHeight: H } = gl.canvas as HTMLCanvasElement, end = landing(W, H), away = home && !leaving && since !== null ? arrive : 0, k = home ? 1 : smooth(0.05, FALLS, time), top = SPAN * Math.min(1, W / H / 0.9) / end.lens, tilt = 90 + (end.look.tilt - 90) * k, rad = Math.PI / 180;
  const at: Eye = { y: top + (end.look.high - top) * k, z: -end.look.back * k, sin: 0, cos: 1, lens: end.lens, lift: end.lift * k, bend: Math.max(1e-6, k / R) }, low = dip(at), up = low + Math.atan(at.lens * -1.12 + at.lift) - tilt * rad, turn = tilt * rad + (home ? smooth(0, 1, away) * up : 0); at.sin = Math.sin(turn); at.cos = Math.cos(turn);
  // 岸と島は、同じ筒の上で、一緒に回る
  const isle = home ? leaving : since !== null, left = isle ? glide(arrive, home ? CLOSES : OPENS) : 0, level: Eye = home ? { ...at, sin: Math.sin(tilt * rad), cos: Math.cos(tilt * rad) } : at; sail(isle || !home ? (isle ? left : 1) * (LEGS / GAP) : 0);
  const roll = -hit(level, -0.30 * k) + (home ? gone(INSIDE) - (leaving ? 0 : (time - INSIDE - CLOSES) * PACE * 1.2) : gone(since ?? time)) + (isle ? LEGS * (1 - left) : 0);
  const now = lightOf(moment().hour), dark = 1 - (home ? 1 - smooth(0.92, 1.85, time - INSIDE) : smooth(0.42, 1.14, time)) ** 2.2, tone = (name: 'high' | 'mid' | 'low' | 'haze' | 'shoal' | 'deep' | 'sun' | 'dome') => (dark < 0.5 ? blend(now[name], VIOLET[name], dark * 2) : blend(VIOLET[name], SPACE[name], dark * 2 - 1)), stars = now.stars + (1 - now.stars) * dark, [sun, dome] = [tone('sun'), tone('dome')], angle = turn - low;
  for (const name of ['high', 'mid', 'low', 'haze', 'shoal', 'deep'] as const) gl.uniform3fv(put(name), tone(name));
  gl.uniform3fv(put('sun'), sun); gl.uniform3fv(put('dome'), dome); gl.uniform3fv(put('sand'), SAND.map((v, i) => v * (SUNNY * now.way[1] * sun[i] + SHADY * dome[i]))); gl.uniform3fv(put('glint'), sun.map(v => 0.25 * v + 0.15 * (0.4 + v / 4)));
  gl.uniform2f(put('eye'), at.y, at.z); gl.uniform2f(put('aim'), at.sin, at.cos); gl.uniform3f(put('lens'), at.lens, at.lift, end.side * k); gl.uniform1f(put('half_'), end.half);
  gl.uniform1f(put('bend'), at.bend); gl.uniform1f(put('roll'), roll); gl.uniform1f(put('unit'), top * end.lens); gl.uniform1f(put('rim'), angle > 1.4 ? 99 : (Math.tan(angle) - at.lift) / at.lens); gl.uniform1f(put('line'), end.line);
  gl.uniform1f(put('shore'), isle ? SHORE + LEGS * left : 999); gl.uniform1f(put('dawn'), home ? 1 : smooth(0.42, 1.36, time)); gl.uniform1f(put('veil'), home && !leaving ? 1 - smooth(0.05, 0.8, arrive) : 1 - smooth(0.02, 0.22, arrive)); gl.uniform1f(put('ends'), isle ? 1 - smooth(0.80, 1, arrive) : 1 - smooth(0.55, 1, away)); gl.uniform1f(put('mist'), smooth(0, 0.35, away));
  gl.uniform1f(put('stars'), stars); gl.uniform1f(put('cool'), Math.min(1, Math.max(0, 0.5 - now.way[0] * 0.75))); gl.uniform1f(put('warm'), Math.max(0, 0.72 - now.way[1]) * (now.stars > 0.3 ? 0 : 1) * (1 - dark));
  // 乗ってきた水上機の影。着くと、島を越えて、先へ飛んでいく
  const come = home ? 1 : smooth(0.72, 1.30, time), on = isle ? (1 - left) * 30 : 0; gl.uniform4f(put('wing'), end.side * 0.6 - 0.5 + 0.45 * Math.sin(time * 1.1), -7 + 10.2 * come + 0.3 * Math.sin(time * 1.7) + on, 0.07 * Math.cos(time * 1.1) - 0.05, 0.26 * come * (1 - away));
}

/** 絵を読む。読み終わるまでは、何も見えない 1 点だけを置いておく */
function picture(gl: WebGL2RenderingContext, url: string) {
  const one = gl.createTexture(), image = new Image(); gl.bindTexture(gl.TEXTURE_2D, one); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
  image.onload = () => {
    if (gl.isContextLost()) return;
    gl.bindTexture(gl.TEXTURE_2D, one); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D);
    for (const [name, value] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, name, value);
  };
  image.src = url; return one;
}

/**
 * あつまれ どうぶつの森 へ：宇宙が、うしろへ倒れて、星を映した海になる。訪問者の時刻の空が明けて、水上機の影が、海の上を渡っていく。
 * 地平線の向こうから、岸と一緒に、ほんものの島（3D の場面）が回ってきて、そこで止まる。帰りは、海が満ちて、島が地平線の向こうへ回っていき、飛び立って、宇宙を見上げる
 */
export const FOREST: Passage = { fragment: FRAGMENT, inside: INSIDE, soonest: INSIDE + 0.08, opens: OPENS, load: gl => ({ clouds: picture(gl, cloudsUrl) }), uniforms };
