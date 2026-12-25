import { link } from '../finale/gl';
import { BOW, EAR, EYE_RADIUS, EYES, HEAD, KNOT, MARK, STITCH } from '../mark-shape';
import { soundFX } from '../sound';
import { calm, isPointed, keepDrawing, poked } from '../stage/egg';
import type { Moment, Painter } from './runner';
import { sighted, standing, viewOf } from './strand-view';

/**
 * 表紙の草地に立つ、うさぎの道しるべ（彩蛋）。ほかの配達人が残していった立体映像の看板で、ふだんは消えかけている。
 * 走査の波が通ると、しばらく明るく灯る。押すと、うさぎが笑って、「いいね」が次々と昇る
 */
const [TALL, DEEP, AWAY] = [2.75, 20.2, 14.2];
/** 立つ所。標志や文章に重ならないよう、画面の形に合わせて、横へずらす（高さは、その所の地面に合わせてある） */
function footOf(aspect: number) {
  const x = standing(viewOf(0, aspect), aspect < 1.1 ? 0.48 : aspect < 1.5 ? 0.38 : 0.3, DEEP);
  return [x, x < 4.6 ? 0.35 : 0.1, DEEP] as const;
}
/** 看板の真ん中。押す所を、ここに重ねる */
export function signAt(aspect: number) {
  const [x, y, z] = footOf(aspect);
  return [x, y + TALL * 0.62, z] as const;
}

/** 1 度に見える「いいね」の数と、昇って消えるまで（秒） */
const [LIKES, RISES] = [30, 1.9];
/** 看板 1 つと、「いいね」 */
const MANY = LIKES + 1;
/** 絵 1 つの大きさ。左から、ふつうの顔・笑った顔・「いいね」の手 */
const [WIDE, HIGH] = [512, 640];
const THUMB = 'M8 48 a4 4 0 0 1 4 -4 h10 v44 h-10 a4 4 0 0 1 -4 -4 Z M30 48 Q44 36 46 18 Q48 6 58 10 Q68 16 60 40 L82 40 Q94 42 90 52 Q94 58 87 64 Q90 72 82 76 Q84 86 72 88 L42 88 Q34 88 30 82 Z';

/** 赤は青白い光、緑は暖かい光、青は後ろを隠す濃さ */
function drawn() {
  const canvas = Object.assign(document.createElement('canvas'), { width: WIDE * 3, height: HIGH });
  const c = canvas.getContext('2d')!;
  c.globalCompositeOperation = 'lighter';
  c.lineCap = c.lineJoin = 'round';
  for (const smiles of [false, true]) {
    c.save();
    c.translate(smiles ? WIDE : 0, 0);
    // 足もとの投影機から、光が立ちのぼる
    const beam = c.createLinearGradient(0, 604, 0, 400);
    beam.addColorStop(0, 'rgb(150 40 0)');
    beam.addColorStop(1, 'rgb(20 0 0)');
    c.fillStyle = beam;
    c.beginPath(); c.moveTo(238, 604); c.lineTo(150, 400); c.lineTo(362, 400); c.lineTo(274, 604); c.fill();
    c.fillStyle = '#0000ff'; c.beginPath(); c.ellipse(256, 612, 56, 15, 0, 0, 7); c.fill();
    c.strokeStyle = '#00ff00'; c.lineWidth = 7; c.beginPath(); c.ellipse(256, 604, 40, 9, 0, 0, 7); c.stroke();
    // 吹き出しの形の板
    const board = new Path2D();
    board.roundRect(46, 24, 420, 376, 76);
    c.fillStyle = 'rgb(28 0 176)'; c.fill(board);
    c.strokeStyle = '#ff0000'; c.lineWidth = 11; c.stroke(board);
    c.fillStyle = '#ff0000'; c.beginPath(); c.moveTo(222, 404); c.lineTo(290, 404); c.lineTo(256, 446); c.fill();
    // うさぎ
    c.translate(256 - MARK * 1.6, 12);
    c.scale(3.2, 3.2);
    c.fillStyle = 'rgb(190 0 0)';
    const ear = new Path2D(EAR);
    c.fill(ear);
    c.save(); c.translate(MARK, 0); c.scale(-1, 1); c.fill(ear); c.restore();
    c.beginPath(); c.ellipse(HEAD.x, HEAD.y, HEAD.rx, HEAD.ry, 0, 0, 7); c.fill();
    for (const loop of BOW) { c.beginPath(); loop.forEach(([x, y]) => c.lineTo(x, y)); c.closePath(); c.fill(); }
    c.beginPath(); c.arc(KNOT.x, KNOT.y, KNOT.r, 0, 7); c.fill();
    // 目は、顔の光を抜いて描く。ふつうの顔では、抜いた所に、暖かい光のボタンを縫いつける
    c.globalCompositeOperation = 'source-over';
    c.fillStyle = c.strokeStyle = 'rgb(20 0 176)'; c.lineWidth = 3.4;
    for (const { x, y } of EYES) {
      c.beginPath();
      if (smiles) { c.arc(x, y + 3.4, EYE_RADIUS, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); } else { c.arc(x, y, EYE_RADIUS + 1.6, 0, 7); c.fill(); }
    }
    c.strokeStyle = 'rgb(60 255 120)'; c.lineWidth = 2.4;
    if (!smiles) for (const { x, y } of EYES) {
      c.beginPath(); c.arc(x, y, EYE_RADIUS, 0, 7);
      c.moveTo(x - STITCH, y - STITCH); c.lineTo(x + STITCH, y + STITCH); c.moveTo(x + STITCH, y - STITCH); c.lineTo(x - STITCH, y + STITCH);
      c.stroke();
    }
    c.restore();
  }
  c.translate(WIDE * 2 + 16, 80);
  c.scale(4.8, 4.8);
  c.fillStyle = '#00ff00';
  c.fill(new Path2D(THUMB));
  return canvas;
}

const VERTEX = `#version 300 es
uniform vec4 spots[${MANY}];
uniform vec2 looks[${MANY}];
uniform float aspect;
out vec2 q;
out float light;
void main() {
  vec2 k = vec2(gl_VertexID & 1, gl_VertexID >> 1);
  vec4 s = spots[gl_InstanceID];
  vec2 p = (k * 2.0 - 1.0) * vec2(${(WIDE / HIGH).toFixed(1)}, 1.0) * s.z;
  p = mat2(cos(s.w), sin(s.w), -sin(s.w), cos(s.w)) * p;
  q = vec2((looks[gl_InstanceID].x + k.x) / 3.0, 1.0 - k.y);
  light = looks[gl_InstanceID].y;
  gl_Position = vec4(s.xy + p / vec2(aspect, 1.0), 0.0, 1.0);
}`;
const FRAGMENT = `#version 300 es
precision highp float;
uniform sampler2D atlas;
in vec2 q;
in float light;
out vec4 color;
void main() {
  vec3 ink = texture(atlas, q).rgb;
  // 映像の横の線。画面の画素に合わせて引くので、小さく見えるときも、つぶれない
  float line = 0.84 + 0.16 * sin(gl_FragCoord.y * 1.55);
  vec3 c = (vec3(0.66, 0.88, 1.0) * ink.r + vec3(1.0, 0.62, 0.22) * ink.g) * light * line;
  color = vec4(c, clamp(ink.b * 0.62 * (0.55 + 0.45 * light) + ink.g * 0.4 * light, 0.0, 0.9));
}`;

export function paintSign(gl: WebGL2RenderingContext): Painter {
  const program = link(gl, VERTEX, FRAGMENT);
  const atlas = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, atlas);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, drawn());
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  const asked = poked('sign', 'holo', 'like');
  const likes: { born: number; x: number; sway: number; size: number }[] = [];
  const [spots, looks] = [new Float32Array(MANY * 4), new Float32Array(MANY * 2)];
  let [glow, last, smiles, over, hopped, quick] = [0, 0, -9, false, -9, 0];

  /** 続けて押すほど、たくさん昇る */
  function cheer(now: number) {
    quick = now - smiles < 1.4 ? Math.min(3, quick + 1) : 0;
    if (!quick) soundFX.playEgg('holo', { level: 0.8 });
    [smiles, hopped] = [now, now];
    const more = 5 + quick * 3;
    for (let i = 0; i < more && likes.length < LIKES; i++) {
      const wait = i * (0.09 - quick * 0.012);
      likes.push({ born: now + wait, x: (Math.random() - 0.5) * 0.16, sway: Math.random() * 6.3, size: 0.034 + Math.random() * 0.018 });
      soundFX.playEgg('like', { wait, level: 0.75, rate: 0.9 + i * 0.05, vary: 0.02 });
    }
  }

  return {
    ready: program.ready,
    draw(_, { chapter, aspect, pulse, aside }: Moment) {
      if (chapter > 0.55 || aside > 0.9) { likes.length = 0; return; }
      const now = performance.now() / 1000, gone = Math.min(0.1, now - last), hover = isPointed('sign');
      last = now;
      for (let n = asked(); n > 0; n--) cheer(now);
      if (hover && !over) soundFX.playEgg('holo', { level: 0.35, rate: 1.15 });
      over = hover;
      // 走査の波が届いてからの秒数
      const since = pulse - AWAY / 60, happy = now - smiles < 2.6;
      const goal = Math.max(calm ? 0.55 : 0.3, hover ? 0.95 : 0, happy ? 1.15 : 0, !calm && since > 0 ? 1.2 * Math.exp(-Math.max(0, since - 1.2) / 1.1) : 0);
      glow += (goal - glow) * (calm ? 1 : 1 - Math.exp(-gone / (goal > glow ? 0.07 : 0.45)));
      const flicker = calm ? 1 : 0.94 + 0.06 * Math.sin(now * 31) * Math.sin(now * 7.3);
      // 押すと、ひと跳ねする
      const hop = calm ? 0 : Math.exp(-(now - hopped) * 5) * Math.sin(Math.min(8, now - hopped) * 21) * 0.07;
      const foot = footOf(aspect), [x, y, metre] = sighted(viewOf(chapter, aspect), [foot[0], foot[1] + TALL / 2, foot[2]]);
      const half = TALL / 2 * metre * (1 + hop), fades = 1 - Math.max(0, (chapter - 0.3) / 0.25);
      spots.set([x, y + half * (hop > 0 ? hop : 0), half, 0]);
      looks.set([happy ? 1 : 0, glow * flicker * fades]);
      let count = 1;
      for (let i = likes.length - 1; i >= 0; i--) if (now - likes[i].born > RISES) likes.splice(i, 1);
      for (const { born, x: off, sway, size } of likes) {
        const age = now - born;
        if (age < 0) continue;
        const rise = calm ? 0.12 : 0.05 + 0.34 * age - 0.05 * age * age;
        spots.set([x + (off + Math.sin(sway + age * 3) * 0.018) / aspect * 1.6, y + half * 0.62 + rise, size * Math.min(1, age * 9 + 0.2), Math.sin(sway + age * 2.4) * 0.16], count * 4);
        looks.set([2, 1.25 * Math.min(1, (RISES - age) * 1.8) * fades], count * 2);
        count++;
      }
      if (likes.length || happy || hover || glow > goal + 0.02) keepDrawing();

      const put = program.use();
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, atlas);
      gl.uniform1i(put('atlas'), 0);
      gl.uniform1f(put('aspect'), aspect);
      gl.uniform4fv(put('spots'), spots);
      gl.uniform2fv(put('looks'), looks);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count);
      gl.disable(gl.BLEND);
    },
  };
}
