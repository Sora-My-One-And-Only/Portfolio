import { link, type Program } from '../finale/gl';
import { soundFX } from '../sound';
import { calm, keepDrawing, mail, poked, tell, told } from '../stage/egg';
import type { Framing } from './plates';
import { FLOOR, onGround, onScreen } from './rift-ground';
import { pokeKid } from './rift-snow';
import type { Moment } from './runner';
import type { Sprite } from './sprites';

/**
 * 広場の地面を押したとき。1 回なら、歩く先の印が、押した所へ縮んで消える。
 * せわしなく押し続けると、仲間が「？」の合図を出し始め、しまいには、チャットで言われる（worlds/rift/RiftBattle.tsx）
 */

/** これより速く続けて押すと、連打に数える（秒）・合図が出始める回数・チャットで言われる回数・そのあと黙る時間（秒） */
const QUICK = 0.6, ASKED = 4, FED_UP = 12, HUSH = 7;
/** 印が消えるまでと、「？」が立っている時間（秒） */
const MARK = 0.62, SIGN = 1.7;
/** 壁や空を押したときの、印までの奥行き（m）と、地面の印を起こす傾き */
const FAR = 14, LIFT = 0.34;

interface Ping { at: readonly number[] | null; spot: readonly [number, number]; since: number; ask: boolean }

// 音は、指されたときに読んでおく
poked('ground', 'ask', 'mute');
let pings: Ping[] = [];
let streak = 0;
let lastAt = -Infinity;
let hushed = 0;

function ask(framing: Framing, spot: readonly [number, number], since: number, rate: number) {
  pings.push({ at: onGround(framing, spot), spot, since, ask: true });
  soundFX.playEgg('ask', { pan: (spot[0] * 2 - 1) * 0.6, rate, wait: Math.max(0, since - performance.now() / 1000) });
}

/** 届いた分の「押した」を片づける */
function hear(framing: Framing, now: Moment) {
  const time = performance.now() / 1000;
  for (const word of mail('ground')) {
    const [x, y] = word.split(' ').map(Number), spot = [x, 1 - y] as const;
    if (pokeKid(spot, now.aspect)) continue;
    pings.push({ at: onGround(framing, spot), spot, since: time, ask: false });
    streak = time - lastAt < QUICK ? streak + 1 : 1;
    lastAt = time;
    if (streak < ASKED || time < hushed) continue;
    ask(framing, spot, time, 1 + Math.min(0.24, (streak - ASKED) * 0.03));
    // 近くにいた仲間も、つられて出す
    if (streak > ASKED && streak % 2 === 0) {
      const a = Math.random() * Math.PI * 2, far = 0.12 + Math.random() * 0.12;
      ask(framing, [Math.min(0.95, Math.max(0.05, x + Math.cos(a) * far / now.aspect * 1.6)), Math.min(0.9, Math.max(0.06, 1 - y + Math.sin(a) * far))], time + 0.16, 0.9 + Math.random() * 0.2);
    }
    if (streak < FED_UP) continue;
    [streak, hushed] = [0, time + HUSH];
    soundFX.playEgg('mute', { wait: 0.45 });
    tell('chat', String(Number(told('chat')) + 1));
  }
}

const VERTEX = `#version 300 es
precision highp float;
uniform vec3 corners[4];
out vec2 m, uv;
void main() {
  vec3 c = corners[gl_VertexID];
  m = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.0 - 1.0;
  uv = c.xy;
  // 奥行きを渡して、地面に寝かせた印を、遠近どおりに縮める
  gl_Position = vec4((c.xy * 2.0 - 1.0) * c.z, 0.0, c.z);
}`;
const fragment = (veil: string, needs: string) => `#version 300 es
precision highp float;
in vec2 m, uv; out vec4 color;
uniform float aspect, chapter, age, golden;
${needs}
void main() {
  float r = length(m), soft = fwidth(r) * 1.2, a = 0.0, dark = 0.0, left = 1.0 - age;
  vec3 tint;
  if (golden > 0.5) {
    // 合図：金の輪が広がる
    float ring = 0.25 + 0.68 * (1.0 - pow(left, 3.0)), wide = 0.030 + 0.075 * left;
    a = smoothstep(wide + soft, wide - soft, abs(r - ring)) + 0.30 * smoothstep(ring, ring * 0.35, r) + 0.6 * smoothstep(0.016 + soft, 0.016 - soft, abs(r - ring * 0.62));
    tint = mix(vec3(0.96, 0.62, 0.10), vec3(1.0, 0.92, 0.58), smoothstep(wide, 0.0, abs(r - ring)));
  } else {
    // 歩く先：4 つの矢じりが、真ん中へ寄る
    vec2 q = abs(m.x) > abs(m.y) ? vec2(abs(m.x), m.y) : vec2(abs(m.y), m.x);
    float tip = 0.12 + 0.46 * pow(left, 2.6), d = max(abs(q.y) - (q.x - tip) * 0.72, q.x - tip - 0.30), notch = (q.x - tip - 0.17) * 0.72 - abs(q.y);
    a = smoothstep(soft, -soft, d) * smoothstep(soft, -soft, notch);
    float ring = 0.10 + 0.62 * pow(left, 2.0);
    a += 0.85 * smoothstep(0.026 + soft, 0.026 - soft, abs(r - ring));
    // 明るい石畳の上でも見えるように、うしろに薄い影を敷く
    dark = 0.5 * max(smoothstep(0.11, 0.0, max(d, notch)), smoothstep(0.12, 0.0, abs(r - ring)));
    tint = mix(vec3(0.20, 0.90, 0.32), vec3(0.78, 1.0, 0.66), left);
  }
  a = min(1.0, a);
  vec4 c = (vec4(tint, 1.0) * a + vec4(0.0, 0.05, 0.03, 1.0) * dark * (1.0 - a)) * min(1.0, left * 3.0);
  ${veil}
  color = c;
}`;

export interface PingBoard { signs: (framing: Framing, now: Moment) => Sprite[]; draw: (framing: Framing, now: Moment) => void }

export function pingBoard(gl: WebGL2RenderingContext, veil: string, needs: string): PingBoard {
  const program: Program = link(gl, VERTEX, fragment(veil, needs));
  return {
    /** 届いた分を片づけて、立っている「？」を返す */
    signs(framing, now) {
      hear(framing, now);
      const time = performance.now() / 1000;
      pings = pings.filter(({ since, ask: asks }) => time - since < (asks ? SIGN : MARK)).slice(-24);
      if (pings.length) keepDrawing();
      return pings.filter(({ ask: asks, since }) => asks && time > since).map(({ at, spot, since }) => {
        const age = time - since, pop = Math.min(1, age / 0.2) - 1, swell = 1 + 2.7 * pop ** 3 + 1.7 * pop ** 2;
        const { at: foot, size } = at ? onScreen(framing, at) : { at: spot, size: 1.53 / FAR };
        const rise = calm ? 0 : 0.30 * Math.exp(-age * 5) * Math.abs(Math.cos(age * 11)) + 0.05 * Math.sin(age * 4);
        return { cell: 'ask', at: [foot[0], foot[1] + (rise + 0.08) * size] as const, size: size * 1.15 * (calm ? 1 : Math.max(0.05, swell)), alpha: Math.min(1, (SIGN - age) * 3.5), turn: calm ? 0 : 0.10 * Math.exp(-age * 3) * Math.sin(age * 17) };
      });
    },
    draw(framing, now) {
      const time = performance.now() / 1000, live = pings.filter(({ since }) => time > since && time - since < MARK * 1.4);
      if (!live.length || !program.ready()) return;
      const put = program.use();
      gl.uniform1f(put('aspect'), now.aspect);
      gl.uniform1f(put('chapter'), now.chapter);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      for (const { at, spot, since, ask: asks } of live) {
        const age = (time - since) / (asks ? MARK * 1.4 : MARK), wide = asks ? 1.15 : 0.75;
        if (age >= 1) continue;
        const corners = [0, 1, 2, 3].flatMap(k => {
          const [dx, dy] = [((k & 1) * 2 - 1) * wide, ((k >> 1) * 2 - 1) * wide];
          // 壁や空では、こちらを向いた印にする
          if (!at) return [spot[0] + dx * 1.53 / FAR / now.aspect, spot[1] + dy * 1.53 / FAR, 1];
          // 寝かせきると、低い目線では線にしか見えないので、奥の縁を起こす
          const seen = onScreen(framing, [at[0] + dx, at[1] + dy, (at[2] ?? FLOOR) + 0.02 + (dy + wide) * LIFT]);
          return [...seen.at, seen.far];
        });
        gl.uniform3fv(put('corners'), corners);
        gl.uniform1f(put('age'), calm ? 0.35 : age);
        gl.uniform1f(put('golden'), asks ? 1 : 0);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
      gl.disable(gl.BLEND);
    },
  };
}
