import { compactGraphics } from '../graphics';
import { picture } from '../finale/gl';
import { mountain, PEAK } from '../ghost/mountain';
import { wind } from '../ghost/wind';
import { grass } from './ghost-grass';
import { drifting, leaves } from './ghost-leaves';
import { ramp, type Moment, type SceneSpec } from './runner';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
/** 山を書き終えるまで（秒） */
const WRITES = 2.6;
let began = 0;
/** 入口からの道のりが済んで、ページが見えてから、書き始める。書いたあとは、入口へ帰る間も、そのまま残す */
function written() {
  if (calm) return 1;
  if (!began && document.querySelector('.world-passage')) return 0;
  began ||= performance.now();
  return Math.min(1, (performance.now() - began) / 1000 / WRITES);
}

const SCENE = `#version 300 es
precision highp float;
in vec2 uv;
uniform sampler2D peak;
uniform float aspect, chapter, aside, done;
/** 山の真ん中・すその高さ・幅（画面の高さを 1 とする）・濃さ */
uniform vec4 place;
out vec4 color;
void main() {
  vec2 p = vec2(uv.x * aspect, uv.y);
  // 雪の日の空のような、ほんの少しの明るさの違いだけがある紙
  vec3 paper = mix(vec3(0.965, 0.958, 0.934), vec3(0.930, 0.924, 0.902), smoothstep(0.25, 1.15, uv.y) * 0.75);
  float tall = place.z * ${(PEAK.height / PEAK.width).toFixed(4)};
  vec2 q = vec2((p.x - place.x) / place.z + 0.5, 1.0 - (p.y - place.y) / tall);
  if (place.w > 0.002) {
    float glow = exp(-dot((p - place.xy - vec2(0.0, tall * 0.34)) / vec2(place.z * 0.36, tall * 0.42), (p - place.xy - vec2(0.0, tall * 0.34)) / vec2(place.z * 0.36, tall * 0.42)));
    paper = mix(paper, vec3(0.985, 0.981, 0.966), glow * place.w * 0.8);
    if (q.x > 0.0 && q.x < 1.0 && q.y > 0.0 && q.y < 1.0) {
      vec4 ink = texture(peak, q);
      float when = ink.r / max(ink.a, 0.004), wet = smoothstep(when - 0.004, when + 0.012, done * 1.02);
      // すそは、霧にまぎれる
      float mist = mix(1.0, smoothstep(1.0, 0.74, q.y), 0.86);
      paper = mix(paper, vec3(0.082, 0.075, 0.059), ink.a * wet * mist * place.w);
    }
  }
  color = vec4(paper, 1.0);
}`;

const FINISH = `#version 300 es
precision highp float;
in vec2 uv;
uniform sampler2D view;
out vec4 color;
void main() { color = vec4(texture(view, uv).rgb, 1.0); }`;

/** 広い版面か。縦に長い窓でも、幅があれば、標志は左に置かれている（CSS の 1024px と同じ） */
const broad = (aspect: number) => aspect > 1.05 || innerWidth >= 1024;

/** 山を置く場所。横に長い画面では右、縦に長い画面では真ん中の下に置く。読み進めると、上へ遠ざかる */
function peakAt({ aspect, chapter, aside }: Moment): [number, number, number, number] {
  const wide = broad(aspect), away = ramp(chapter, 0.55, 1.0);
  const width = wide ? Math.min(1.22, aspect * 0.66) : aspect * 1.24;
  return [wide ? aspect * 0.695 : aspect * 0.5, (wide ? 0.20 : 0.15) + Math.min(1.2, chapter) * 0.62, width, (1 - away) * (1 - aside)];
}
/** 草の背丈：表紙で高く、読む章では、画面の下の縁だけに低く残る。作品と記事の章では、下の端に文章が来るので、生やさない */
const tallAt = (chapter: number, aside: number) => (0.27 - 0.17 * ramp(chapter, 0.15, 0.9) - 0.10 * ramp(chapter, 1.25, 1.7) + 0.10 * ramp(chapter, 3.4, 3.9) + 0.08 * ramp(chapter, 4.3, 5)) * (1 - aside);

/** お礼の章で、葉がよけて通る所：広い画面では左の文と断り書き、縦に長い画面では上の文。0 で見えなくなる */
function clear({ aspect, chapter }: Moment, x: number, y: number) {
  const end = ramp(chapter, 4.35, 4.8);
  if (!end) return 1;
  const u = x / aspect, words = ((u - 0.18) / 0.3) ** 2 + ((y - 0.54) / 0.34) ** 2, note = ((u - 0.1) / 0.17) ** 2 + ((y - 0.03) / 0.07) ** 2;
  return 1 - end * (1 - (broad(aspect) ? Math.min(ramp(words, 0.75, 1.3), ramp(note, 0.7, 1.4)) : ramp(-y, -0.64, -0.52)));
}

/** GHOST OF YŌTEI：何もない紙の上に、2 筆の山、風になびく草、渡っていく銀杏の葉。どれも、その場で書く */
export const GHOST_LAND: SceneSpec = {
  scene: SCENE,
  finish: FINISH,
  pixels: 2_600_000,
  async load(gl) {
    const canvas = document.createElement('canvas');
    const ratio = compactGraphics() ? 0.5 : 1;
    canvas.width = PEAK.width * ratio;
    canvas.height = PEAK.height * ratio;
    const ctx = canvas.getContext('2d')!;
    ctx.scale(ratio, ratio);
    mountain(ctx);
    began = 0;
    return { peak: picture(gl, canvas, true) };
  },
  uniforms(put, gl, now) {
    wind.tick(performance.now(), now.pointer);
    gl.uniform1f(put('done'), written());
    gl.uniform1f(put('aside'), now.aside);
    gl.uniform4f(put('place'), ...peakAt(now));
  },
  paint(gl) {
    const blades = grass(gl, tallAt, () => ramp(written(), 0.35, 1), chapter => innerWidth >= 1024 ? ramp(chapter, 4.4, 4.95) : 0);
    // 表紙に 34 枚、読む章には 4 枚ほど（縦長の画面では、混みあうので減らす）。お礼の章で、木が、葉をぜんぶ放す
    const flying = leaves(gl, 240, drifting(240, ({ chapter, aside, aspect }) => Math.min(1, 0.3 + aspect * 0.45) * (0.142 - 0.125 * ramp(chapter, 0.3, 0.9) + 0.983 * ramp(chapter, 4.55, 4.95)) * (1 - aside), clear));
    return {
      ready: () => blades.ready() && flying.ready(),
      draw(textures, now) { blades.draw(textures, now); flying.draw(textures, now); },
    };
  },
};
