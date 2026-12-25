import coatSmall from '../../assets/textures/kratos/coat-small.avif';
import coatLarge from '../../assets/textures/kratos/coat.avif';
import formSmall from '../../assets/textures/kratos/form-small.avif';
import formLarge from '../../assets/textures/kratos/form.avif';
import planks from '../../assets/textures/kratos/planks.avif';
import strip from '../../assets/textures/kratos/strip.avif';
import { link, SCREEN_VERTEX } from '../finale/gl';
import { finishOf, lattice, SCENE_HEAD } from './kit';
import { CARVING, GIRTH, HEIGHTS, MANY, SEAMS as TURNS, SOOT } from './kratos-carving';
import { PIECES, SHEET, type Piece } from './kratos-pieces';
import { ramp, SEAMS, type Baker, type Moment, type SceneSpec } from './runner';

/** スマホには、半分の大きさの絵で足りる */
const small = Math.min(innerWidth, innerHeight) < 700;

/** 絵を読む。上下は返さず、色も変えない（面の向きが入っているため） */
async function sheetOf(gl: WebGL2RenderingContext, url: string, repeat = false) {
  const blob = await (await fetch(url)).blob();
  const image = await createImageBitmap(blob, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, image);
  image.close();
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  const wrap = repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE;
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
  return texture;
}

/** 毎コマ、章と彫り物の場所をページから測る。彫る絵と、光を当てる絵の、両方が使う */
const seen = {
  wide: 1, high: 1, unit: 16, girth: 100, edge: 83,
  torch: [0, 0, 0, 0], sun: [0, 0, 0, 0], lamp: [0, 0, 0, 0], beam: [0, 0, 0, 0], hue: [0, 0, 0, 0], call: [0, 0, 99, 0],
  soot: new Float32Array(SOOT * 4), burn: new Float32Array(SOOT), burnt: 0,
};
/** 彫り物ごとの、いまの明るさ。指すと、ゆっくり灯る */
const glows = new WeakMap<Element, number>();
let [ticked, led, slide] = [0, 0, 0];
const number = (element: HTMLElement, name: string) => parseFloat(element.style.getPropertyValue(name)) || 0;
const rects = (selector: string) => [...document.querySelectorAll<HTMLElement>(selector)].map(element => ({ element, at: element.getBoundingClientRect() }));

/** 彫り物の中の点（u。余白は含めない）を、画面の px に直す */
function spot(piece: Piece, x: number, y: number): [number, number, number] | null {
  const found = document.querySelector(`[data-relief="${piece}"]`)?.getBoundingClientRect();
  if (!found?.width) return null;
  const f = found.width / (PIECES[piece][4] - 2);
  return [found.left + x * f, found.top + y * f, f];
}

function bake(gl: WebGL2RenderingContext): Baker {
  const program = link(gl, SCREEN_VERTEX, CARVING);
  const frame = gl.createFramebuffer();
  const made = [gl.createTexture(), gl.createTexture()];
  let had = [0, 0];
  const fit = (size: readonly number[]) => {
    if (size[0] === had[0] && size[1] === had[1]) return;
    had = [...size];
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
    made.forEach((texture, i) => {
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, size[0], size[1], 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      // 色の絵には「大蛇の肌」の印が入っているので、隣と混ぜない
      for (const [name, value] of [[gl.TEXTURE_MIN_FILTER, i ? gl.NEAREST : gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, i ? gl.NEAREST : gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, name, value);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, texture, 0);
    });
    gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
  };

  return {
    ready: program.ready,
    draw(textures, now, size) {
      fit(size);
      measure(now);
      const { wide, high, unit, girth, edge } = seen, scale = size[0] / wide, step = now.clock - ticked;
      ticked = now.clock;
      const put = program.use();
      ['form', 'paint', 'strip', 'planks'].forEach((name, i) => {
        gl.activeTexture(gl.TEXTURE1 + i);
        gl.bindTexture(gl.TEXTURE_2D, textures[name]);
        gl.uniform1i(put(name), i + 1);
      });

      // 彫り物。胴の下に敷くものを先に、胴の上に載せるものをあとに並べる
      const shown = rects('[data-relief]').filter(({ at }) => at.width > 0 && at.bottom > -at.height * 0.2 && at.top < high + at.height * 0.2);
      const under = shown.filter(({ element }) => !('over' in element.dataset)), list = [...under, ...shown.filter(({ element }) => 'over' in element.dataset)].slice(0, MANY);
      const [box, cut, way, more] = [0, 0, 0, 0].map(() => new Float32Array(MANY * 4));
      list.forEach(({ element, at }, i) => {
        const piece = element.dataset.relief as Piece, [left, top, right, bottom, w, h] = PIECES[piece], tail = piece === 'tail';
        // しっぽは、胴の太さと場所に、ぴったりつなげる
        const [fx, fy] = tail ? [girth / GIRTH, girth / GIRTH] : [at.width / (w - 2), at.height / (h - 2)], angle = number(element, '--turn') * Math.PI / 180;
        const goal = 'lit' in element.dataset ? 1 : 0, was = glows.get(element) ?? 0, glow = step > 0 ? was + (goal - was) * (1 - Math.exp(-step / 0.22)) : goal;
        glows.set(element, glow);
        box.set([tail ? wide - edge - (26.8 - (w - 2) / 2) * fx : at.left + at.width / 2, tail ? at.top + (h - 2) / 2 * fy : at.top + at.height / 2, fx * w / 2, fy * h / 2], i * 4);
        cut.set([left, top, right, bottom], i * 4);
        way.set([Math.cos(angle), Math.sin(angle), 'flip' in element.dataset ? -1 : 1, glow], i * 4);
        // 絵の 1u の画素数は、彫り物ごとに違う
        more.set([Math.max(0, Math.log2((right - left) * SHEET / (small ? 2 : 1) / w / (fx * scale))), fx / unit, piece === 'serpent' || piece === 'tail' ? 1 : 0, w], i * 4);
      });
      gl.uniform4fv(put('box'), box);
      gl.uniform4fv(put('cut'), cut);
      gl.uniform4fv(put('way'), way);
      gl.uniform4fv(put('more'), more);
      gl.uniform1i(put('many'), list.length);
      gl.uniform1i(put('under'), Math.min(under.length, list.length));

      // 大蛇の胴の道。章の境目で折り返す。章がない専用ページでは、左の端をまっすぐ下りる
      const bend = girth * 1.14, turns = TURNS, seam = new Float32Array(turns).map((_, i) => 1e6 * (i + 1)), gone = new Float32Array(turns);
      const tops = SEAMS.slice(0, turns).map(id => document.getElementById(id)?.getBoundingClientRect().top);
      if (tops.every(top => top !== undefined)) tops.forEach((top, i) => { seam[i] = top; });
      const across = wide - 2 * edge - 2 * bend;
      // 表紙の頭を、道のりの 0 とする
      const rise = document.getElementById('top')?.getBoundingClientRect().top ?? -scrollY;
      gone[0] = seam[0] - rise - bend;
      for (let i = 1; i < turns; i++) gone[i] = gone[i - 1] + Math.PI * bend + across + seam[i] - seam[i - 1] - 2 * bend;
      gl.uniform1fv(put('seam'), seam);
      gl.uniform1fv(put('gone'), gone);
      const tail = document.querySelector('[data-relief="tail"]')?.getBoundingClientRect();
      const thick = girth / GIRTH;
      gl.uniform1f(put('tailAt'), tail ? tail.top + thick * 2.4 : 1e6);
      slide -= step * 0.16;
      gl.uniform1f(put('slide'), slide - scrollY / thick * 0.10);

      // 目：たいまつを追い、ときどき、ゆっくりまばたきする
      const head = spot('serpent', 15.8, 21.9), look = head ? Math.max(-1, Math.min(1, (seen.torch[0] - head[0]) / (wide * 0.35))) : 0, beat = now.clock % 7.3;
      gl.uniform4f(put('eye'), 16.76, 22.88, look * 0.85, Math.min(1, Math.abs(beat - 6.9) / 0.20));

      gl.uniform2f(put('sheet'), wide, high);
      for (const [name, value] of Object.entries({ unit, thick, bend, edge, rise, scale })) gl.uniform1f(put(name), value);
      gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
      gl.viewport(0, 0, size[0], size[1]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      // 影は、遠くを見るほどぼかした高さで測る。ざらつきのない、やわらかい縁になる
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, made[0]);
      gl.generateMipmap(gl.TEXTURE_2D);
      return { relief: made[0], coat: made[1] };
    },
  };
}

/** 大きさの目もりと、明かりの場所を測る */
function measure(now: Moment) {
  const canvas = document.querySelector('.world-scene')!, gauge = document.querySelector('.kr-gauge')?.getBoundingClientRect();
  Object.assign(seen, { wide: canvas.clientWidth, high: canvas.clientHeight, unit: gauge?.height || 16, girth: gauge?.width || 100, edge: gauge?.left || 60 });
  const { wide, unit } = seen, [px, py] = now.pointer;
  // マウスがあれば、たいまつはその場所に。なければ、壁の前をゆっくり行き来する
  led += ((px || py ? 1 : 0) - led) * 0.06;
  const drift = [wide * (0.5 + 0.30 * Math.sin(now.clock * 0.33)), innerHeight * (0.44 + 0.20 * Math.sin(now.clock * 0.47 + 1))];
  const hand = [(px + 1) / 2 * innerWidth, (1 - py) / 2 * innerHeight];
  const flame = 1 + 0.045 * Math.sin(now.clock * 9.1) + 0.035 * Math.sin(now.clock * 14.7 + 2) + 0.03 * Math.sin(now.clock * 23.3);
  seen.torch = [...drift.map((v, i) => v + (hand[i] - v) * led), 6.4, flame];
  const sun = spot('summit', 38, 17), lamp = spot('sea', 59.1, 12.8);
  seen.sun = sun ? [sun[0], sun[1], 3.4, ramp(now.chapter, 4.35, 4.95)] : [0, 0, 1, 0];
  seen.lamp = lamp ? [lamp[0], lamp[1], 2.2 * lamp[2] / unit, 1] : [0, 0, 1, 0];
  const beam = document.querySelector<HTMLElement>('[data-beam]'), at = beam?.getBoundingClientRect();
  // 橋は、左下（輪の印）から右上（絵）へのぼる
  seen.beam = at ? [at.left, at.bottom, at.right, at.top] : [0, -9999, 1, -9999];
  seen.hue = beam ? [number(beam, '--r'), number(beam, '--g'), number(beam, '--b'), number(beam, '--on')] : [0, 0, 0, 0];
  const horn = document.querySelector<HTMLElement>('[data-relief="horn"]'), mouth = horn && spot('horn', 47.4, 6.8);
  seen.call = mouth ? [mouth[0], mouth[1], horn.dataset.call ? (performance.now() - Number(horn.dataset.call)) / 1000 : 99, mouth[2] / unit] : [0, 0, 99, 1];
}

/** 文字のうしろの、すす。画面に見えているものだけを数える */
function smoke() {
  const { high, unit, soot, burn } = seen, all = rects('[data-soot]').filter(({ at }) => at.width > 0 && at.bottom > -unit * 5 && at.top < high + unit * 5).slice(0, SOOT);
  all.forEach(({ element, at }, i) => { soot.set([at.left + at.width / 2, at.top + at.height / 2, at.width / 2, at.height / 2], i * 4); burn[i] = Number(element.dataset.soot) || 0.6; });
  seen.burnt = all.length;
}

const SCENE = `${SCENE_HEAD}
uniform sampler2D relief, coat;
uniform vec2 sheet;
uniform float unit;
uniform vec4 torch, sun, lamp, beam, hue, call, soot[${SOOT}];
uniform float burn[${SOOT}];
uniform int burnt;
${HEIGHTS}
float tall(vec2 at, float blur) { return textureLod(relief, vec2(at.x, sheet.y - at.y) / sheet, blur).z * RANGE + LOW; }

/** 明かりの届き具合。高く彫った所が、低い所へ影を落とす */
float reach(vec2 at, float h, vec4 from, float far) {
  vec2 d = from.xy - at;
  float l = max(length(d) / unit, 0.001), go = min(l, far), dark = 0.0, before = 0.0, fine = unit * float(textureSize(relief, 0).x) / sheet.x;
  vec2 way = d / l;
  for (int i = 1; i <= 14; i++) {
    float s = float(i) / 14.0, t = go * s * mix(0.25, 1.0, s);
    dark = max(dark, (tall(at + way * t, log2(max(1.0, (t - before) * fine * 0.9))) - h - 0.05 - (from.z - h) * t / l) / (0.10 + 0.16 * t));
    before = t;
  }
  return 1.0 - clamp(dark, 0.0, 1.0);
}
/** 1 つの明かりが、面に当たる強さ（x）と、つや（y） */
vec2 shine(vec2 at, vec3 n, float h, vec4 from, float wide) {
  vec3 l = vec3(from.x - at.x, at.y - from.y, 0.0) / unit;
  l.z = max(from.z - h, 0.6);
  float far = length(l);
  l /= far;
  vec3 half_ = normalize(l + vec3(0.0, 0.0, 1.0));
  float fall = 1.0 / (1.0 + far * far / (wide * wide));
  return vec2(max(0.0, dot(n, l)), pow(max(0.0, dot(n, half_)), 30.0)) * fall * from.w;
}

void main() {
  vec2 at = vec2(uv.x, 1.0 - uv.y) * sheet;
  vec4 r = textureLod(relief, uv, 0.0), k = texelFetch(coat, ivec2(gl_FragCoord.xy), 0);
  vec3 n = vec3(r.xy * 2.0 - 1.004, 0.0);
  n.z = sqrt(max(0.03, 1.0 - dot(n.xy, n.xy)));
  n = normalize(n);
  float h = r.z * RANGE + LOW, ao = r.w, red = min(k.x, k.y), gold = k.x - red, glow = k.y - red;
  bool skin = k.w > 0.98;
  float lit = skin ? 0.0 : k.w > 0.48 ? (k.w - 0.5) / 0.45 : k.w / 0.45;
  vec3 ember = k.w > 0.48 && !skin ? vec3(1.0, 0.50, 0.10) : vec3(0.20, 0.66, 1.0);
  vec2 wall = at / unit;

  // 板の色。古びたむらを足して、同じ板のくり返しに見せない
  float tone = k.z * 2.0, old = fbm(wall / 17.0 + vec2(0.0, chapter * 0.7));
  vec3 base = vec3(0.215, 0.138, 0.090) * (0.22 + 0.80 * tone) * (0.72 + 0.56 * old);
  if (skin) base = mix(base, vec3(0.105, 0.150, 0.155) * (0.45 + 0.6 * tone), 0.72);
  base = mix(base, vec3(0.42, 0.052, 0.028) * (0.55 + 0.5 * tone), red * 0.94);
  base = mix(base, vec3(0.66, 0.40, 0.105), gold * 0.95);
  base = mix(base, vec3(0.16, 0.26, 0.33), glow * 0.8);

  // 上を向いた面に付いた霜。火に近づくと溶ける。旅が進むほど減り、夜明けには消える
  float close = length(torch.xy - at) / unit;
  float cold = 1.0 - smoothstep(4.2, 4.8, chapter);
  float rime = smoothstep(0.20, 0.72, n.y + 0.34 * (noise(wall * 2.3) - 0.5)) * smoothstep(0.1, 0.5, h) * smoothstep(5.0, 13.0, close) * cold * (0.46 - 0.05 * min(chapter, 4.0));
  base = mix(base, vec3(0.62, 0.72, 0.80), rime * (1.0 - gold * 0.6));

  // 左上からの冷たい空の光
  float dawn = sun.w;
  vec3 sky = mix(vec3(0.19, 0.27, 0.38), vec3(0.62, 0.40, 0.20), dawn), low = mix(vec3(0.060, 0.082, 0.115), vec3(0.16, 0.105, 0.062), dawn);
  vec3 c = base * ao * (low + sky * max(0.0, dot(n, normalize(vec3(-0.62, 0.66, 0.30)))));
  // たいまつ
  vec2 fire = shine(at, n, h, torch, 13.5) * reach(at, h, torch, 7.0);
  c += (base * fire.x * 6.4 + (gold * 3.2 + 0.05 + (skin ? 0.10 : 0.0)) * fire.y * 1.5) * vec3(1.0, 0.56, 0.25) * mix(0.55, 1.0, ao);
  // へさきの灯り
  vec2 small = shine(at, n, h, lamp, 4.6);
  c += (base * small.x * 5.0 + gold * small.y * 2.0) * vec3(1.0, 0.62, 0.26) * mix(0.4, 1.0, ao);
  c += vec3(1.0, 0.66, 0.28) * 0.9 * exp(-dot((at - lamp.xy) / unit, (at - lamp.xy) / unit) * 1.4) * lamp.w;
  // 夜明け：頂の日輪が、壁いっぱいに光を投げる
  if (dawn > 0.001) {
    vec2 day = shine(at, n, h, sun, 30.0) * mix(1.0, reach(at, h, sun, 9.0), 0.85);
    c += (base * day.x * 4.0 + gold * day.y * 1.1) * vec3(1.0, 0.70, 0.36) * mix(0.55, 1.0, ao);
    c += gold * base * dawn * 0.35 * ao;
  }
  // 刻んだ文字の光
  c += ember * glow * (0.34 + 1.75 * lit) * (0.90 + 0.10 * sin(clock * 1.7 + wall.x * 0.4));
  c += gold * vec3(0.9, 0.5, 0.14) * lit * 0.16 * ao;

  // 世界を渡る光の橋：輪から、選んだ作品の絵へ
  vec2 b = vec2((at.x - beam.x) / (beam.z - beam.x), 0.0);
  if (hue.w > 0.001 && b.x > -0.02 && b.x < 1.0) {
    float climb = beam.w - beam.y, way = 6.0 * b.x * (1.0 - b.x) * climb / (beam.z - beam.x);
    b.y = (at.y - beam.y - climb * smoothstep(0.0, 1.0, b.x)) / sqrt(1.0 + way * way) / unit / 4.4;
    float sway = 0.16 * sin(b.x * 7.0 - clock * 1.3), head = smoothstep(hue.w * 1.12, hue.w * 1.12 - 0.12, b.x), band = b.y - sway;
    float flow = 0.55 + 0.45 * noise(vec2(b.x * 9.0 - clock * 2.6, band * 3.4)), body = exp(-band * band * 3.2) * flow;
    vec3 spread = 0.5 + 0.5 * cos(TAU * (band * 0.30 + vec3(0.0, 0.33, 0.67)));
    c += mix(hue.rgb, hue.rgb * spread * 1.6, 0.45) * body * head * 0.85 * smoothstep(-0.02, 0.05, b.x) * mix(0.6, 1.0, ao);
  }
  // 角笛の音が、輪になって広がる
  if (call.z < 4.0) {
    float far = length(at - call.xy) / unit;
    for (int i = 0; i < 3; i++) {
      float t = call.z - float(i) * 0.42, w = t * 17.0 * max(call.w, 0.4);
      if (t > 0.0) c += vec3(0.24, 0.66, 1.0) * exp(-pow((far - w) / 0.75, 2.0)) * exp(-t * 1.25) * (0.35 + 0.65 * ao) * (0.35 + tone * 0.5);
    }
  }
  // 文字のうしろは、すすで黒い。火を近づけても、文字が読めなくなるほどは明るくならない
  float dark = 0.0;
  for (int i = 0; i < burnt; i++) dark = max(dark, burn[i] * smoothstep(min(4.6 * unit, max(soot[i].w * 1.8, 1.6 * unit)), 0.0, length(max(abs(at - soot[i].xy) - soot[i].zw, 0.0))));
  c *= 1.0 - 0.45 * dark;
  c /= 1.0 + dark * 9.0 * max(c.r, c.b);
  c = c * (1.0 + c * 0.12) / (1.0 + c);
  color = vec4(pow(max(c, 0.0), vec3(0.4545)), 1.0);
}`;

const FINISH = finishOf({
  glow: 0.62,
  corner: 0.5,
  needs: 'uniform vec2 sheet;\nuniform float unit;\nuniform vec4 torch;',
  more: `vec2 at = vec2(uv.x, 1.0 - uv.y) * sheet / unit, hand = torch.xy / unit;
  // たいまつの火の粉
  for (int i = 0; i < 7; i++) {
    float life = fract(clock * (0.34 + 0.05 * float(i)) + float(i) * 0.37), id = floor(clock * (0.34 + 0.05 * float(i)) + float(i) * 0.37);
    vec3 r = hash3(id + float(i) * 13.0);
    vec2 p = hand + vec2((r.x - 0.5) * 3.0 + sin(life * 6.0 + r.y * 6.0) * 0.5, -life * (3.5 + 4.0 * r.z));
    float d = length(at - p);
    c += vec3(1.0, 0.46, 0.14) * smoothstep(0.13, 0.02, d) * (1.0 - life) * 0.9;
  }
  // 降る雪。表紙でいちばん多い
  float snow = 1.0 - 0.72 * smoothstep(0.3, 1.2, chapter) - 0.28 * smoothstep(4.2, 4.7, chapter);
  if (snow > 0.01) for (int i = 0; i < 3; i++) {
    float s = 5.5 + float(i) * 3.0;
    vec2 q = at / s + vec2(clock * (0.05 + 0.02 * float(i)) + 0.25 * sin(clock * 0.3 + float(i)), -clock * (0.13 + 0.05 * float(i))), cell = floor(q);
    vec2 o = vec2(hash(cell + float(i) * 7.0), hash(cell + 31.0 + float(i) * 7.0));
    float d = length(fract(q) - 0.2 - 0.6 * o) * s;
    c += vec3(0.70, 0.82, 0.95) * smoothstep(0.17, 0.03, d) * step(0.35, hash(cell + 5.0)) * snow * 0.55;
  }`,
});

/** God of War の世界：物語を彫りつけた、社の板壁。訪問者の手にした火が、彫り目を照らし、大蛇の胴が、章から章へと壁をめぐる */
export const KRATOS_WALL: SceneSpec = {
  scene: SCENE,
  finish: FINISH,
  pixels: 2_600_000,
  bake,
  load: async gl => {
    const [form, paint, body, wall] = await Promise.all([sheetOf(gl, small ? formSmall : formLarge), sheetOf(gl, small ? coatSmall : coatLarge), sheetOf(gl, strip, true), sheetOf(gl, planks, true)]);
    return { form, paint, strip: body, planks: wall, lattice: lattice(gl) };
  },
  uniforms: (put, gl) => {
    gl.uniform2f(put('sheet'), seen.wide, seen.high);
    gl.uniform1f(put('unit'), seen.unit);
    for (const name of ['torch', 'sun', 'lamp', 'beam', 'hue', 'call'] as const) gl.uniform4fv(put(name), seen[name]);
    smoke();
    gl.uniform4fv(put('soot'), seen.soot);
    gl.uniform1fv(put('burn'), seen.burn);
    gl.uniform1i(put('burnt'), seen.burnt);
  },
};
