import { link } from '../finale/gl';
import { putAds } from './cyber-ads';
import { CYBER_AIR } from './cyber-air';
import { edges, hangings, type Item, type Three } from './cyber-hang';
import { eyeOf, rollOf, type View } from './cyber-street';
import { sidewalk } from './cyber-walk';
import type { Moment, Painter } from './runner';

/**
 * 2077 の大通りに置いてあるもの（cyber-hang.ts と cyber-walk.ts）を、街を描いた上に、遠いほうから順に、1 回でまとめて描く。
 * 四角の頂点は、毎コマ、画面の側で写す（数百枚なので軽い）。画素ごとに調べると、小さなグラフィックでは、街の壁と同じだけかかる
 */
const VERTEX = `#version 300 es
precision highp float;
precision highp int;
layout(location = 0) in vec4 spot;
layout(location = 1) in vec4 skin;
layout(location = 2) in vec4 ink;
layout(location = 3) in vec2 place;
out vec4 vSkin, vInk;
out float far;
flat out float live;
${CYBER_AIR}
void main() {
  vSkin = skin;
  vInk = ink;
  far = spot.w;
  live = place.x < -9e3 ? 1.0 : power(place);
  gl_Position = vec4(spot.xy, 0.0, spot.z);
}`;

const FRAGMENT = `#version 300 es
precision highp float;
precision highp int;
in vec4 vSkin, vInk;
in float far;
flat in float live;
out vec4 color;
uniform sampler2D things;
${CYBER_AIR}
vec3 seen(vec3 c) { return pow(clamp(c, 0.0, 1.0), vec3(1.0 / 1.9)); }
void main() {
  vec4 pic = texture(things, vSkin.xy);
  if (vSkin.z == 2.0) {
    // 灯りのにじみ。景色はもう画面の明るさに直してあるので、暗い空に足したときの、明るさの差だけを足す
    float r = dot(vSkin.xy, vSkin.xy), beam = vSkin.w > 0.5 ? 0.016 / (0.012 + r * 6.0) + 0.05 * (1.0 - r) : exp(-3.5 * r);
    color = vec4(seen(vInk.rgb * live * beam * max(0.0, 1.0 - r) * max(0.0, 1.0 - r) + 0.03) - seen(vec3(0.03)), 0.0);
    return;
  }
  vec3 rd = gaze(gl_FragCoord.xy * pixel / vec2(aspect, 1.0));
  vec3 c = vInk.rgb;
  float a = vInk.a;
  if (vSkin.z == 0.0) {
    // 光っている所ほど、強く。電気が止まると、形だけが残る（人の持っている傘や画面の明かりは、消えない）
    float bright = max(pic.r, max(pic.g, pic.b));
    c *= pic.rgb * (0.7 + 1.3 * bright) * mix(vSkin.w > 0.5 ? 0.10 + 0.9 * smoothstep(0.80, 0.96, bright) : 0.05, 1.0, live);
    a *= pic.a;
  } else if (vSkin.z == 1.0) {
    c *= max(live, 0.02);
  } else if (vSkin.z == 3.0) {
    a *= clamp(vSkin.y + 0.5 - abs(vSkin.x), 0.0, 1.0);
  }
  color = vec4(seen(fogged(c, rd, far / rd.z)) * a, a);
}`;

/** 頂点 1 つに書く数・いちどに描ける四角の数・電線を分ける数 */
const WIDTH = 14, MOST = 2400, PARTS = 14;
const EVERYWHERE = [-1e4, 0] as const;

export function hangPainter(gl: WebGL2RenderingContext, viewOf: (now: Moment) => View): Painter {
  const program = link(gl, VERTEX, FRAGMENT), array = gl.createVertexArray(), buffer = gl.createBuffer(), order = gl.createBuffer();
  const data = new Float32Array(MOST * 4 * WIDTH);
  let others: WebGLVertexArrayObject | null | undefined;
  let quads = 0;

  function prepare() {
    others = gl.getParameter(gl.VERTEX_ARRAY_BINDING) as WebGLVertexArrayObject | null;
    gl.bindVertexArray(array);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
    for (const [i, from] of [0, 4, 8, 12].entries()) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, i < 3 ? 4 : 2, gl.FLOAT, false, WIDTH * 4, from * 4);
    }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, order);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, Uint16Array.from({ length: MOST * 6 }, (_, i) => Math.floor(i / 6) * 4 + [0, 1, 2, 2, 1, 3][i % 6]), gl.STATIC_DRAW);
    gl.bindVertexArray(others);
  }

  /** 1 コマ分の四角を、遠いほうから並べる */
  function fill(view: View, pixel: number) {
    const eye = eyeOf(view), roll = rollOf(view), [cos, sin] = [Math.cos(roll), Math.sin(roll)], across = view.aspect * 0.72;
    const clip = (x: number, y: number, z: number) => {
      const [a, b, c] = [x - eye[0], y - eye[1], z - eye[2]];
      return [(cos * a + sin * b) / across + view.side * c, (cos * b - sin * a) / 0.72 + view.tilt * c, c];
    };
    const corner = (at: readonly number[], far: number, skin: readonly number[], ink: Three, alpha: number, live: readonly number[], n: number) => {
      const from = (quads * 4 + n) * WIDTH;
      [data[from], data[from + 1], data[from + 2], data[from + 3]] = [at[0], at[1], at[2], far];
      data.set(skin, from + 4);
      data.set(ink, from + 8);
      data[from + 11] = alpha;
      data.set(live, from + 12);
    };
    const paint: { [K in Item['kind']]: (one: Extract<Item, { kind: K }>) => void } = {
      plate({ from, across: a, up: b, area: [u0, v0, u1, v1], ink, live, solid, own }) {
        for (let n = 0; n < 4; n++) {
          const [s, t] = [n & 1, n >> 1], z = from[2] + a[2] * s + b[2] * t;
          corner(clip(from[0] + a[0] * s + b[0] * t, from[1] + a[1] * s + b[1] * t, z), z - eye[2], [s ? u1 : u0, t ? v0 : v1, u0 < 0 ? 1 : 0, own ? 1 : 0], ink, solid ?? 1, live ?? EVERYWHERE, n);
        }
        quads++;
      },
      glow({ at, wide, tall, ink, live }) {
        for (let n = 0; n < 4; n++) {
          const [s, t] = [(n & 1) * 2 - 1, (n >> 1) * 2 - 1];
          corner(clip(at[0] + wide * s, at[1] + tall * t, at[2]), at[2] - eye[2], [s, t, 2, at[1] > 0 ? 1 : 0], ink, 0, live ?? EVERYWHERE, n);
        }
        quads++;
      },
      wire({ from, to, sag, thick, span }) {
        const far = from[2] - eye[2];
        if (far < 2 || span[0] >= span[1]) return;
        // 画素より細い線は、太さを保って、薄くする
        const real = thick / (far * 0.72) / pixel / 2, core = Math.max(real, 0.5), half = core + 1, alpha = Math.min(1, real / 0.5) * Math.min(1, (far - 2) / 4), parts = far < 70 ? PARTS : 8;
        const points = Array.from({ length: parts + 1 }, (_, i) => {
          const t = span[0] + (span[1] - span[0]) * i / parts, [x, y, w] = clip(from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t - sag * 4 * t * (1 - t), from[2]);
          return [x / w * view.aspect, y / w];
        });
        const edge = points.map((_, i) => {
          const [a, b] = [points[Math.max(0, i - 1)], points[Math.min(parts, i + 1)]], long = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
          return [(a[1] - b[1]) / long * half * pixel * 2, (b[0] - a[0]) / long * half * pixel * 2];
        });
        for (let i = 0; i < parts && quads < MOST; i++) {
          for (let n = 0; n < 4; n++) {
            const k = i + (n & 1), way = (n >> 1) * 2 - 1;
            corner([(points[k][0] + edge[k][0] * way) / view.aspect, points[k][1] + edge[k][1] * way, 1], far, [half * way, core, 3, 0], [0.004, 0.006, 0.008], alpha, EVERYWHERE, n);
          }
          quads++;
        }
      },
    };
    const all: Item[] = [];
    hangings(all, view, edges(eye));
    sidewalk(all, view);
    all.sort((a, b) => b.z - a.z);
    quads = 0;
    for (const one of all) if (quads < MOST) paint[one.kind](one as never);
  }

  return {
    ready: program.ready,
    draw(textures, now) {
      if (others === undefined) prepare();
      const view = viewOf(now), put = program.use();
      fill(view, now.pixel);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, textures.things);
      gl.uniform1i(put('things'), 0);
      for (const [name, value] of Object.entries({ clock: now.clock, aspect: now.aspect, pixel: now.pixel, travel: view.travel, side: view.side, tilt: view.tilt })) gl.uniform1f(put(name), value);
      putAds(put, gl);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.bindVertexArray(array);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, data, 0, quads * 4 * WIDTH);
      gl.drawElements(gl.TRIANGLES, quads * 6, gl.UNSIGNED_SHORT, 0);
      gl.bindVertexArray(others!);
      gl.disable(gl.BLEND);
    },
  };
}
