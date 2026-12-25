import dawn from '../../assets/textures/rift/dawn.webp';
import deep from '../../assets/textures/rift/deep.webp';
import hall from '../../assets/textures/rift/hall.webp';
import lights from '../../assets/textures/rift/lights.webp';
import wheel from '../../assets/textures/rift/wheel.webp';
import { plates } from './plates';
import type { SceneSpec } from './runner';

/**
 * リーグ・オブ・レジェンドの世界の背景。
 * 表紙は、夜の青の陣地。標志は、台の上に浮く芯の場所にいる。読み進むと、霧が外から閉じて芯だけが残り、
 * それが、魔法工学の大きな輪の軸になって、クライアントの深い青の画面に変わる。輪は、章ごとに居場所と大きさを変えながら回り続け、
 * お礼の章で真ん中から開いて、同じ広場の、勝利の朝が見える。
 */
const NEEDS = `
uniform vec2 hand;
const vec3 GOLD = vec3(0.90, 0.68, 0.34), HEX = vec3(0.18, 0.78, 0.92);
/** 章ごとの、輪の軸の場所（横は画面の幅に合わせる）と半径 */
const vec3 SEATS[6] = vec3[6](vec3(0.0, -0.34, 0.16), vec3(0.94, -0.62, 1.32), vec3(0.0, -1.34, 1.62), vec3(-0.96, 0.78, 1.36), vec3(0.0, -0.10, 1.30), vec3(0.0, 0.0, 4.2));

/** クライアントの画面：深い青の上を、青い霧がゆっくり流れ、輪は、マウスの光が当たった所だけ金色に光る */
vec3 client(vec2 p) {
  int i = int(clamp(floor(chapter), 0.0, 4.0));
  float t = smoothstep(0.12, 0.88, chapter - float(i));
  vec3 seat = mix(SEATS[i], SEATS[i + 1], t);
  vec2 bow = vec2(noise(p * 0.8 + vec2(3.1, clock * 0.016)), noise(p * 0.8 + vec2(clock * 0.013, 8.7)));
  float mist = fbm(p * 0.55 + bow * 1.5 + vec2(clock * 0.010, -clock * 0.014));
  vec3 c = mix(vec3(0.004, 0.016, 0.029), vec3(0.010, 0.044, 0.072), 0.5 + 0.5 * p.y);
  c += vec3(0.004, 0.052, 0.080) * smoothstep(0.42, 0.86, mist);
  vec2 d = p - vec2(seat.x * aspect, seat.y);
  // 章を 1 つ進むたびに、錠前のように 30 度ずつ回る
  float spin = clock * 0.018 + (float(i) + t) * PI / 6.0;
  vec2 q = turn(spin) * d / seat.z;
  float lamp = exp(-dot(p - hand, p - hand) * 2.4), run = pow(max(0.0, cos(atan(d.y, d.x) - clock * 0.22)), 10.0);
  if (dot(q, q) < 1.08) {
    vec4 metal = texture(wheel, q * 0.49 + 0.5);
    c = mix(c, metal.rgb * (0.13 + 0.62 * lamp + 0.22 * run), metal.a * 0.94);
  }
  c += HEX * 0.030 * lamp;
  // 軸のまわりから立ちのぼる、ひし形の光の粒
  for (float k = 0.0; k < 2.0; k++) {
    vec2 g = vec2(p.x * (3.2 + k * 1.7), p.y * (3.2 + k * 1.7) - clock * (0.10 + 0.05 * k)), id = floor(g);
    vec3 h = hash3(id.x * 7.3 + id.y * 131.7 + k * 57.0);
    vec2 e = fract(g) - 0.5 - (h.xy - 0.5) * 0.7;
    float size = 0.012 + 0.018 * h.z;
    c += HEX * step(0.72, h.x) * smoothstep(size, size * 0.3, abs(e.x) * 1.7 + abs(e.y)) * (0.18 + 0.22 * sin(clock * 0.8 + h.y * 30.0) * h.y);
  }
  return c;
}`;

const LIVE = `
  // 水晶は、息をするように明るくなる
  float g = texture(lights, vec2(q.x, 0.5 + q.y * 0.5)).r;
  c += c * g * (0.20 + 0.24 * sin(clock * 1.4 + q.x * 11.0));
  // 台から空へのぼる光。爪や塔のうしろを通る
  float x = (q.x - 0.5) * WIDE, behind = smoothstep(0.62, 0.40, z);
  float rise = noise(vec2(x * 26.0, q.y * 5.0 - clock * 0.9)) * 0.6 + noise(vec2(x * 60.0, q.y * 9.0 - clock * 1.7)) * 0.4;
  float beam = exp(-x * x * 46.0) * smoothstep(0.26, 0.42, q.y) * (0.35 + 0.9 * rise);
  c += (i == 1 ? vec3(0.80, 0.56, 0.22) : vec3(0.10, 0.46, 0.56)) * beam * (0.35 + 0.65 * behind) * 0.62;
  if (i == 1) {
    // 勝利の朝：台を中心に、金色の光の筋がゆっくり回る
    vec2 r = vec2(x, (q.y - 0.42));
    float a = atan(r.y, r.x), far = length(r);
    float ray = noise(vec2(a * 5.0 + clock * 0.05, 3.0)) * 0.6 + noise(vec2(a * 11.0 - clock * 0.07, 9.0)) * 0.4;
    c += vec3(0.62, 0.40, 0.14) * smoothstep(0.46, 0.86, ray) * smoothstep(0.02, 0.30, far) * smoothstep(1.15, 0.30, far) * (0.35 + 0.65 * behind) * 0.7;
  }`;

const BEND = `
  // 木と草だけが、風で揺れる
  float s = texture(lights, vec2(q.x, q.y * 0.5)).r;
  q += s * vec2(sin(clock * 1.3 + q.x * 34.0 + q.y * 21.0), 0.4 * cos(clock * 1.1 + q.x * 27.0)) * 0.0012;`;

const OVER = `
  float into = smoothstep(0.32, 1.26, chapter), won = smoothstep(4.62, 5.0, chapter);
  float reach = aspect + 0.9, near = length(p - SEATS[0].xy), gap = (1.0 - into) * reach;
  float open = won * reach * 1.1, mid = length(p);
  float room = smoothstep(gap - 0.42, gap + 0.10, near) * step(0.0005, into) * (1.0 - smoothstep(open + 0.04, open - 0.30, mid) * step(0.0005, won));
  // 閉じていく穴の中は、上を通る文字が読めるよう、だんだん暗くする
  c *= 1.0 - 0.72 * smoothstep(0.35, 0.95, into) * (1.0 - won);
  if (room > 0.0) {
    c = mix(c, client(p), room);
    c += HEX * 0.30 * exp(-abs(near - gap + 0.12) * 7.0) * into * (1.0 - into) * 4.0;
    c += GOLD * 0.42 * exp(-abs(mid - open) * 6.0) * won * (1.0 - won) * 4.0;
  }`;

export const RIFT_HALL: SceneSpec = plates({
  plates: [{ art: hall, depth: deep, relief: 1 }, { art: dawn, depth: deep, relief: 0.8 }],
  stops: [{ plate: 0 }, { plate: 0, dark: true }, { plate: 0, dark: true }, { plate: 0, dark: true }, { plate: 1, dark: true }, { plate: 1 }],
  // 霧が閉じきってから、広場の絵をしまう
  turn: [0.45, 1.3],
  live: LIVE,
  bend: BEND,
  cut: 'c = plateB == 1 ? b.rgb : a.rgb;',
  over: OVER,
  needs: NEEDS,
  extras: { lights, wheel },
  aside: [0.004, 0.018, 0.032, 0.35],
  finish: { glow: 0.22, corner: 0.22 },
  uniforms(put, gl, { pointer, aspect }) {
    gl.uniform2f(put('hand'), pointer[0] * aspect, pointer[1]);
  },
});
