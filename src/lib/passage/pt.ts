import wallsUrl from '../../assets/worlds/pt/end-wall.webp?url';
import leavesUrl from '../../assets/worlds/pt/leaves.webp?url';
import { HEAD, PLACE, smooth } from './shared';
import type { Moment, Passage } from './types';

/** 歩き終わって、灯りが消えるまで・これより早くは点かない・灯りが点いて、ページが見えきるまで（秒） */
const INSIDE = 1.75, SOONEST = 2.25, OPENS = 1.05;
/** 標志の 1 目もり（標志の絵の、横の 1/800。0.61 cm）で書いた、標志を見ている目から戸までの長さ・廊下の長さ・開いている戸の角度（度） */
const REACH = 500, HALL = 1180, AJAR = 30, OPEN = 88;
/** 時計の数字の、点いている線（上・右上・右下・下・左下・左上・真ん中の順に、1・2・4…）。帰り道では、日が変わっている */
const LATE = [91, 79, 109, 111], TOMORROW = [0, 63, 63, 63];

const FRAGMENT = `${HEAD}
/** 廊下の突き当たり（戸の穴は、透けている）と、閉じた 2 枚の戸。scripts で、ページの廊下の場面から撮った絵 */
uniform sampler2D walls, leaves;
/** 廊下が見えてきた割合・文字の絵の具が、流れ落ちた割合・標志の戸から、廊下の戸へ替わった割合・戸の開き（ラジアン） */
uniform float comes, runs, takes, swing;
/** 目から、手前の戸と、次の戸までの長さ・それぞれの、灯りの明るさ */
uniform float hither, yonder, lamp, deeper;
/** ページの見える濃さ・灯りの広がり・それが、画面の隅まで届いた割合・数字の明るさ・戸のすき間をふさぐ割合・帰り道か */
uniform float seen, wide, whole, glow, shut, home;
uniform ivec4 digits;
const vec3 BLACK = vec3(0.043, 0.039, 0.031);
/** 目の高さで、標志を見ている所（標志の目もり） */
const vec2 EYE = vec2(400.0, 304.0);
/** 突き当たりの壁。l は、戸のある面の上の場所、px は、画面の 1 画素が、そこで何目もりか */
vec4 wall(vec2 l, float px) { vec2 q = (l - vec2(400.0, 273.3)) / 852.5 + 0.5, e = min(q, 1.0 - q); return min(e.x, e.y) < 0.0 ? vec4(BLACK, 1.0) : textureLod(walls, q, max(0.0, log2(1.642 * px))); }
vec4 leaf(vec2 l, float px) { vec2 q = (l - vec2(257.3, 53.4)) / vec2(285.4, 410.3), e = min(q, 1.0 - q); return min(e.x, e.y) < 0.0 ? vec4(0.0) : textureLod(leaves, q, max(0.0, log2(1.76 * px))); }
/** ラジオの時計の数字までの近さ。x は点いている線、y は消えている線 */
vec2 clockface(vec2 q) {
  q.x -= q.y * 0.10; vec2 best = vec2(9.0);
  for (int i = 0; i < 4; i++) {
    vec2 at = q - vec2((float(i) - 1.5) * 1.62 + (i < 2 ? -0.24 : 0.24), 0.0); int bits = digits[i];
    for (int k = 0; k < 7; k++) {
      vec2 e = k == 0 ? vec2(0.0, 1.0) : k == 1 ? vec2(0.52, 0.5) : k == 2 ? vec2(0.52, -0.5) : k == 3 ? vec2(0.0, -1.0) : k == 4 ? vec2(-0.52, -0.5) : k == 5 ? vec2(-0.52, 0.5) : vec2(0.0), w = abs(at - e); if (k == 1 || k == 2 || k == 4 || k == 5) w = w.yx;
      float d = max(w.y - 0.095, w.x + w.y - 0.47); if ((bits >> k & 1) == 1) best.x = min(best.x, d); else best.y = min(best.y, d);
    }
  }
  vec2 dot_ = abs(vec2(q.x, abs(q.y) - 0.38)) - 0.10; best.x = min(best.x, max(dot_.x, dot_.y)); return best;
}
void main() {
  ${PLACE}
  vec3 at = home > 0.5 ? vec3(0.0, 0.06, 400.0) : vec3(hub.x, hub.y + 0.24 * hub.z, 400.0 / hub.z);
  vec2 r = (p - at.xy) * vec2(1.0, -1.0) * at.z / ${REACH}.0; float px = pixel * at.z; vec3 c = BLACK; float cover = 1.0;
  // 戸の向こうは、もう 1 つの、同じ突き当たり
  if (deeper > 0.0) { vec2 l = EYE + r * yonder; float n = px * yonder / ${REACH}.0; vec4 w = wall(l, n), d = leaf(l, n); c = mix(BLACK, BLACK * (1.0 - w.a) * (1.0 - d.a) + d.rgb * (1.0 - w.a) + w.rgb, deeper); }
  if (lamp > 0.0 && hither > -140.0) {
    // 奥へ開いていく 2 枚の戸。目からの線が、傾いた板に当たる所を求める（d は、ちょうつがいからの長さ）
    float X = abs(r.x), s = sin(swing), k = cos(swing), d = (142.7 - X * hither) / (k + X * s), z = hither + d * s; vec4 door = vec4(0.0);
    if (z > 12.0 && d > 0.0 && d < 142.7) door = leaf(vec2(400.0 + sign(r.x) * (142.7 - d), EYE.y + r.y * z), px * z / ${REACH}.0) * smoothstep(0.0, 1.5, d) * smoothstep(142.7, 141.4, d);
    vec4 w = hither > 3.0 ? wall(EYE + r * hither, px * hither / ${REACH}.0) : vec4(0.0); door.rgb *= mix(1.0, 0.42, s); if (home > 0.5) { c = vec3(0.0); cover = 1.0 - (1.0 - w.a) * (1.0 - door.a); }
    vec3 lit = mix(BLACK * w.a, w.rgb, lamp); door.rgb = mix(BLACK * door.a, door.rgb, lamp); c = (c * (1.0 - door.a) + door.rgb) * (1.0 - w.a) + lit; if (home > 0.5) { c += BLACK * (1.0 - cover) * shut; cover = mix(cover, 1.0, shut); }
  }
  if (home < 0.5 && takes * comes * runs < 1.0) {
    // 押した標志のまわりに、廊下が見えてくる。戸は、廊下の戸に替わり、文字は、絵の具のまま、床へ流れ落ちる
    vec2 l = EYE + r * ${REACH}.0, q = p; float low = smoothstep(480.0, 486.0, l.y), streak = noise(vec2(l.x * 0.055, 3.0)), k = runs * (0.35 + 1.5 * streak); q.y = mix(q.y, at.y - (484.0 + (l.y - 484.0) / (1.0 + 1.3 * k * k) - EYE.y) / at.z, low);
    float keep = mix(1.0 - takes, 1.0 - smoothstep(0.35, 1.0, runs * (1.28 - 0.28 * streak)), low); c = mix(space(p), c, smoothstep(0.0, 1.0, comes * 1.8 - 0.8 * length(p) / length(vec2(aspect, 1.0)))); c = over(c, emblem(q) * keep);
  }
  if (glow > 0.0) { vec2 d = clockface((p - at.xy) / min(0.085, aspect * 0.105)); c += vec3(1.0, 0.20, 0.10) * (smoothstep(0.03, -0.03, d.x) * 0.95 + 0.30 * exp(-max(d.x, 0.0) * 4.2) + 0.05 * smoothstep(0.03, -0.03, d.y)) * glow; }
  if (seen > 0.0) {
    // 灯りが点く：上の吊り灯りから、光が円すいに広がって、その中に、ページが見えてくる
    float fall = 0.96 - p.y, cone = smoothstep(1.2, 0.7, abs(p.x) / (0.09 + max(0.0, fall) * wide)) * smoothstep(-0.02, 0.06, fall), see = seen * mix(cone, 1.0, whole); c = c * (1.0 - see) + vec3(0.17, 0.115, 0.05) * cone * seen * (1.0 - whole); cover *= 1.0 - see;
  }
  color = vec4(c, cover);
}`;

/** ページから、宇宙へ帰るところか */
let home = false;
const far = (from: number, to: number, x: number) => { const t = Math.min(1, Math.max(0, (x - from) / (to - from))); return t * t * t * (t * (t * 6 - 15) + 10); };

function uniforms(put: (name: string) => WebGLUniformLocation | null, gl: WebGL2RenderingContext, { time, arrive, since, leaving }: Moment) {
  if (leaving) home = true; else if (time < INSIDE) home = false;
  const set = (all: Record<string, number>) => { for (const name in all) gl.uniform1f(put(name), all[name]); }, rad = Math.PI / 180;
  gl.uniform4iv(put('digits'), home ? TOMORROW : LATE); set({ home: Number(home), comes: 1, runs: 1, takes: 1, shut: 0, deeper: 0, lamp: 0, hither: -999, yonder: 999, swing: 0, seen: 0, wide: 1, whole: 0, glow: 1 });
  if (leaving) set({ seen: smooth(0, 0.8, arrive), wide: 0.25 + 1.7 * arrive, whole: smooth(0.35, 1, arrive), glow: 1 - smooth(0.05, 0.30, arrive) });
  else if (home) {
    // 日が変わると、廊下の外へ出られる。戸の向こうに、宇宙が見える
    const b = since === null ? 0 : arrive; set({ lamp: smooth(0, 0.16, b), swing: OPEN * rad * smooth(0.05, 0.46, b), hither: 690 * (1 - smooth(0.10, 0.96, b)) - 6, shut: 1 - smooth(0.03, 0.16, b), glow: 1 - smooth(0, 0.14, b) });
  } else if (since === null || time < INSIDE) {
    const walked = (REACH + HALL - 560) * far(0.52, INSIDE + 0.12, time);
    set({ comes: smooth(0.02, 0.44, time), runs: Math.min(1, Math.max(0, (time - 0.16) / 0.50)), takes: smooth(0.22, 0.50, time), swing: (AJAR + (OPEN - AJAR) * smooth(0.44, 1.02, time)) * rad, hither: REACH - walked, yonder: REACH + HALL - walked, lamp: time < INSIDE ? 1 : 0, deeper: 0.85 * (1 - smooth(INSIDE - 0.36, INSIDE - 0.02, time)), glow: smooth(INSIDE - 0.02, INSIDE + 0.28, time) });
  } else {
    // 灯りは、点きかけて、1 度だけ少し弱まってから、ちゃんと点く（点滅はさせない）
    set({ seen: 0.6 * smooth(0.02, 0.2, arrive) - 0.22 * smooth(0.2, 0.36, arrive) + 0.62 * smooth(0.38, 0.78, arrive), wide: 0.30 + 1.6 * smooth(0.3, 0.9, arrive), whole: smooth(0.42, 1, arrive), glow: 1 - smooth(0, 0.2, arrive) });
  }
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
 * P.T. へ：標志のまわりに、廊下の突き当たりが見えてくる。文字の絵の具が床へ流れ落ち、2 枚の戸が奥へ開いて、歩いて入ると、また同じ戸がある。
 * 着く前に灯りが消えて、暗い中に、23:59 の時計だけが見える。灯りが点くと、また同じ廊下（ページの表紙）。帰りは、時計が 0:00 になり、戸の向こうに、宇宙が見える
 */
export const PT: Passage = { fragment: FRAGMENT, inside: INSIDE, soonest: SOONEST, opens: OPENS, load: gl => ({ walls: picture(gl, wallsUrl), leaves: picture(gl, leavesUrl) }), uniforms };
