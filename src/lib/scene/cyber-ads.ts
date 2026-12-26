import { link, type Uniforms } from '../finale/gl';
import { soundFX } from '../sound';
import { calm, isPointed, keepDrawing, poked, tell } from '../stage/egg';
import { boardAt, eyeOf, grandest, rollOf, type Board, type View } from './cyber-street';
import { ramp, type Moment, type Painter } from './runner';

/**
 * 2077 の彩蛋：通りの広告を押すと、火花が散って、街じゅうが停電する。
 * 星が見えるほど暗くなってから、遠くの区画から順に電気が戻り、広告は、どれも、うさぎに乗っ取られている（もう 1 度で、元の広告）。
 * 停電の間は、表紙の黄色い板（html の data-power）も、曲も止まる。灯りは、点滅させずに、消えて、戻るだけにする
 */

/** 画面の部品（worlds/cyber/CyberAds.tsx）が書く、指している場所（左上が 0、右下が 1）。マウスを使っていないときは null */
export const SIGHT: { at: readonly [number, number] | null } = { at: null };

/** 押してからの時刻（秒）：灯りが落ちる・広告を取り替える・配電盤を 1 つずつ入れる・終わる */
const FALL = 0.42, SWAP = 2.4, RELAYS = [3.5, 3.95, 4.4], OVER = 5.4;
/** 配電盤を入れるたびに、灯りが戻ってくる所（カメラからの奥行き、m） */
const DAWN = [440, 200, 75, -60];
/** 灯りの消えた輪が広がる速さ（m/秒） */
const WAVE = 420;

/** 広告を、もう指したか。乗っ取られた絵は、それを見て、急いで読む（cyber-city.ts） */
export let wanted = false;

const press = poked('ads', 'zap', 'glitch', 'out', 'relay', 'hum');
let board: Board | null = null;
let began = -Infinity;
let told = 0;
let heat = 0;
let hare = false;
let seen = '';
let hummed = 0;
let last = 0;

/** 停電の間に、1 度だけすること（時刻の順）。動きを減らす設定の人には、広告が替わるだけにする */
const EVENTS: [number, () => void][] = [
  [0, () => soundFX.playEgg('zap', { pan: board!.face[0] ? -board!.face[0] * 0.5 : 0 })],
  [calm ? 0.2 : SWAP, () => { hare = !hare; tell('ads', hare ? 'hare' : 'usual'); }],
];
if (!calm) {
  EVENTS.push(
    [FALL, () => { soundFX.playEgg('out'); soundFX.stallMusic(true); tell('power', 'out'); }],
    ...RELAYS.map((at, i): [number, () => void] => [at, () => soundFX.playEgg('relay', { level: [0.3, 0.55, 1][i], rate: [0.86, 0.93, 1][i] })]),
    [RELAYS[2] + 0.06, () => { soundFX.playEgg('hum'); soundFX.stallMusic(false); tell('power', ''); }],
  );
  EVENTS.sort((a, b) => a[0] - b[0]);
}

/** 街の灯りが、空を照らす明るさ（1 がふだん）。シェーダーにも、カメラの傾きにも使う */
export function glowOf() {
  const since = performance.now() / 1000 - began;
  return calm || since > OVER ? 1 : 1 - ramp(since, FALL + 0.1, FALL + 1.3) * (1 - ramp(since, RELAYS[0], RELAYS[2] + 0.8));
}

export function putAds(put: Uniforms, gl: WebGL2RenderingContext) {
  const since = performance.now() / 1000 - began, dark = !calm && since < OVER;
  // 配電盤が入るたびに、奥から手前へ、ひと息に戻る
  const step = RELAYS.filter(at => since >= at).length - 1;
  const dawn = step < 0 ? 1e4 : DAWN[step] + (DAWN[step + 1] - DAWN[step]) * (1 - (1 - Math.min(1, (since - RELAYS[step]) / 0.32)) ** 3);
  gl.uniform4f(put('aimed'), ...(board?.key ?? [0, 0, 0, -9]) as [number, number, number, number]);
  gl.uniform1f(put('heat'), since < FALL ? 1.6 : heat);
  gl.uniform1f(put('hacked'), hare ? 1 : 0);
  gl.uniform4f(put('cut'), board?.at[0] ?? 0, board?.at[2] ?? 0, dark ? Math.max(0, since - FALL) * WAVE : 0, dawn);
  gl.uniform1f(put('glow'), glowOf());
}

/** 1 コマ進める。指している広告を選び直し（街はいつも流れているため）、押されていれば、停電を始める */
function act(view: View) {
  const time = performance.now() / 1000, pressed = press() > 0;
  const chase = 1 - Math.exp(-Math.min(0.1, time - last) * 14);
  last = time;
  for (; told < EVENTS.length && time - began >= EVENTS[told][0]; told++) if (board) EVENTS[told][1]();
  if (time - began < (calm ? 0.6 : OVER)) {
    heat *= 1 - chase;
    keepDrawing();
    document.documentElement.removeAttribute('data-ad');
    return;
  }
  const over = isPointed('ads') || pressed;
  if (over) wanted = true;
  const found = over ? SIGHT.at ? boardAt(view, ...SIGHT.at) : grandest(view, view.side > 0.2 ? 0.62 : 0) : null;
  const key = found?.key.join() ?? '';
  // 指す広告が替わるたびに、かすかに乱れる音。続けては鳴らさない
  if (key && key !== seen && time - hummed > 0.7) { soundFX.playEgg('glitch', { level: 0.3, rate: 1.15 }); hummed = time; }
  seen = key;
  if (found) board = found;
  heat += ((found ? 1 : 0) - heat) * chase;
  document.documentElement.toggleAttribute('data-ad', !!found && SIGHT.at !== null);
  if (pressed && found) {
    [began, told] = [time, 0];
    // 動きを減らす設定では、頼まないと、次の 1 コマが来ない
    keepDrawing();
  }
}

const SPARKS = 90, TRAIL = 5;
const SPARK_VERTEX = `#version 300 es
precision highp float;
uniform vec3 eye, from;
uniform vec2 face;
uniform float since, aspect, side, tilt, roll, size, tall;
out vec3 tint;
vec3 hash3(float n) { return fract(sin(vec3(n * 91.7, n * 47.3 + 1.7, n * 73.1 + 4.1)) * vec3(43758.5, 22578.1, 19642.3)); }
void main() {
  float id = float(gl_VertexID / ${TRAIL}), back = float(gl_VertexID % ${TRAIL});
  vec3 a = hash3(id + 1.0), b = hash3(id + 71.0);
  float t = since - a.x * a.x * 0.6 - back * 0.011, life = 0.45 + 1.0 * b.x;
  vec3 along = vec3(face.y, 0.0, -face.x), away = vec3(face.x, 0.0, face.y);
  // 広告の縁の 1 か所から、通りのほうへ、弧を描いて落ちる
  vec3 p = from + along * size * 0.96 * (b.z < 0.7 ? 1.0 : -1.0) + vec3(0, size * 0.7, 0);
  p += (away * (1.0 + 5.0 * a.y) + along * (a.z - 0.5) * 8.0 + vec3(0, 0.5 + 6.0 * b.y, 0)) * t - vec3(0, 5.4, 0) * t * t;
  p.y = p.y < 0.0 ? -p.y * 0.22 : p.y;
  vec3 d = p - eye;
  d.xy = mat2(cos(roll), -sin(roll), sin(roll), cos(roll)) * d.xy;
  float left = 1.0 - t / life;
  bool on = t > 0.0 && left > 0.0 && d.z > 0.5;
  gl_Position = on ? vec4(d.x / (d.z * aspect * 0.72) + side, d.y / (d.z * 0.72) + tilt, 0.0, 1.0) : vec4(9.0, 9.0, 0.0, 1.0);
  gl_PointSize = clamp(tall * 0.10 / max(d.z, 0.5), 1.6, 7.0) * (1.0 - back * 0.12);
  tint = mix(vec3(1.0, 0.30, 0.06), vec3(1.0, 0.92, 0.70), left) * min(1.0, left * 1.6) * (1.0 - back * 0.19);
}`;
const SPARK_FRAGMENT = `#version 300 es
precision highp float;
in vec3 tint; out vec4 color;
void main() { color = vec4(tint * smoothstep(1.0, 0.25, length(gl_PointCoord * 2.0 - 1.0)), 1.0); }`;

/** 飛び散る火花。1 コマに 1 度だけ呼ばれるので、停電の進み具合も、ここで進める */
export function adsPainter(gl: WebGL2RenderingContext, viewOf: (now: Moment) => View): Painter {
  const sparks = link(gl, SPARK_VERTEX, SPARK_FRAGMENT);
  return {
    // 押すまでは使わないので、組み立てが済んでいなくても、景色は描き始める
    ready: () => true,
    draw(_, now) {
      const view = viewOf(now), since = performance.now() / 1000 - began;
      if (board && !calm && since < 2.2 && sparks.ready()) {
        const put = sparks.use();
        gl.uniform3f(put('eye'), ...eyeOf(view) as [number, number, number]);
        gl.uniform3f(put('from'), ...board.at as [number, number, number]);
        gl.uniform2f(put('face'), ...board.face as [number, number]);
        const numbers = { since, aspect: view.aspect, side: view.side, tilt: view.tilt, roll: rollOf(view), size: board.size, tall: 1 / now.pixel };
        for (const [name, value] of Object.entries(numbers)) gl.uniform1f(put(name), value);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE);
        gl.drawArrays(gl.POINTS, 0, SPARKS * TRAIL);
        gl.disable(gl.BLEND);
      }
      act(view);
    },
  };
}
