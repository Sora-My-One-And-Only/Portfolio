import cloudLight from '../../assets/textures/sky/cloud-light.webp';
import cloudShape from '../../assets/textures/sky/cloud-shape.webp';
import isles from '../../assets/textures/sky/isles.webp';
import ships from '../../assets/textures/sky/ships.webp';
import { link, type Uniforms } from '../finale/gl';
import type { Moment, SceneSpec } from '../scene/runner';
import { sighted } from './course';
import { CLOUD, FINISH, PLACED, SKY, THING } from './shaders';
import { skyAt } from './skies';

/** 素材の置き場所（画素）。scripts/make-sky-art.py が並べたとおり */
const CLOUDS = {
  heap: [0, 862, 1780, 502], drift: [1788, 862, 1180, 513], long: [2976, 862, 1094, 420],
  fair: [0, 1382, 1300, 529], puff: [1308, 1382, 620, 311], tuft: [1936, 1382, 520, 347],
} as const;
const THINGS = {
  ship: [4, 6, 1222, 947], away: [1236, 6, 517, 418],
  town: [4, 4, 1031, 954], mill: [1045, 4, 794, 629], ruin: [1045, 640, 690, 659], rock: [4, 966, 324, 310],
} as const;
const SHEETS = { ships: [1760, 960], isles: [1864, 1640] };
const CLOUD_SHEET = [4096, 2048];
/** 雲の列の、1 周の長さと高さ（画素） */
const ROW = [8160, 424];

/** 水平線に沿った雲の列。深さの順に、奥から重ねる */
interface Row { row: true; y: number; h: number; pace: number; from: number; far: number; blur?: number }
/** 空に浮かぶもの。chapter の章にいるときに (x, y) に見える（x は画面の幅に対する割合で、真ん中が 0）。pace は、1 章渡る間に画面の幅の何倍流れるか */
interface Sight { art: keyof typeof CLOUDS | keyof typeof THINGS; chapter: number; x: number; y: number; h: number; pace: number; far: number; bob?: number; blur?: number; see?: number;
  /** 縦に長い窓での、別の置き方：[x, y, h] */
  tall?: [number, number, number];
}

/** 奥から手前へ */
const VIEW: (Row | Sight)[] = [
  { art: 'heap', chapter: 0, x: -0.34, y: 0.37, h: 0.34, pace: 0.07, far: 0.24 },
  { art: 'long', chapter: 1, x: 0.34, y: 0.34, h: 0.20, pace: 0.09, far: 0.20 },
  { art: 'heap', chapter: 3, x: 0.16, y: 0.38, h: 0.36, pace: 0.08, far: 0.36 },
  { art: 'drift', chapter: 4.6, x: 0.30, y: 0.30, h: 0.24, pace: 0.09, far: 0.22 },
  { row: true, y: -0.12, h: 0.42, pace: 0.10, from: 0.655, far: 0.42 },
  { art: 'rock', chapter: 0, x: -0.40, y: 0.16, h: 0.11, pace: 0.20, far: 0.42, bob: 1 },
  { art: 'town', chapter: 1.75, x: 0.42, y: 0.10, h: 0.22, pace: 0.26, far: 0.46, bob: 0.6 },
  { art: 'rock', chapter: 2.5, x: -0.10, y: 0.24, h: 0.10, pace: 0.22, far: 0.40, bob: 1 },
  { art: 'mill', chapter: 4.5, x: -0.38, y: 0.06, h: 0.13, pace: 0.24, far: 0.50, bob: 0.6 },
  { row: true, y: -0.21, h: 0.62, pace: 0.26, from: 0.12, far: 0.20 },
  { art: 'fair', chapter: 0, x: 0.30, y: -0.02, h: 0.52, pace: 0.42, far: 0.06 },
  { art: 'mill', chapter: 0, x: -0.43, y: -0.27, h: 0.24, pace: 0.55, far: 0.12, bob: 1, tall: [-0.36, -0.02, 0.14] },
  { art: 'town', chapter: 1, x: 0.25, y: -0.20, h: 0.62, pace: 0.82, far: 0.06, bob: 0.8 },
  { art: 'puff', chapter: 1.4, x: 0.10, y: 0.10, h: 0.34, pace: 0.6, far: 0.08 },
  { art: 'mill', chapter: 1.62, x: 0.06, y: -0.02, h: 0.52, pace: 1.15, far: 0.06, bob: 1 },
  { art: 'drift', chapter: 2.5, x: 0.05, y: 0.04, h: 0.44, pace: 0.6, far: 0.08 },
  { art: 'ruin', chapter: 2.6, x: 0.04, y: 0.0, h: 0.58, pace: 1.1, far: 0.06, bob: 0.9 },
  { art: 'fair', chapter: 3.5, x: 0.0, y: 0.02, h: 0.50, pace: 0.6, far: 0.08 },
  { art: 'ruin', chapter: 4, x: 0.35, y: -0.12, h: 0.60, pace: 0.62, far: 0.08, bob: 0.9, tall: [0.3, -0.24, 0.46] },
  { art: 'rock', chapter: 5, x: -0.36, y: -0.14, h: 0.24, pace: 0.5, far: 0.16, bob: 1 },
  { row: true, y: -0.34, h: 1.0, pace: 0.62, from: 0.40, far: 0.0 },
  { art: 'ship', chapter: 0, x: 0.225, y: 0.03, h: 0.74, pace: -0.85, far: 0.0, bob: 1.6, tall: [0.02, -0.23, 0.54] },
  { art: 'away', chapter: 5, x: 0.0, y: -0.02, h: 0.24, pace: 0.9, far: 0.05, bob: 1.2, tall: [0, 0.16, 0.26] },
];
/** 章と章の間で、目の前をかすめていく雲 */
const GUSTS: Sight[] = [0.5, 1.5, 2.5, 3.5, 4.5].flatMap((chapter, i): Sight[] => [
  { art: (['puff', 'fair', 'tuft'] as const)[i % 3], chapter: chapter - 0.06, x: 0, y: -0.34 + 0.06 * (i % 2), h: 0.70, pace: 2.6, far: 0, blur: 1.6, see: 0.92 },
  { art: (['tuft', 'puff', 'fair'] as const)[i % 3], chapter: chapter + 0.08, x: 0, y: 0.40 - 0.05 * (i % 2), h: 0.46, pace: 3.4, far: 0, blur: 2.2, see: 0.80 },
]);

/** 文章のうしろにかける、薄い雲の場所と広さ（章ごと。x と幅は画面の幅に対する割合） */
const CALM: Record<number, [number, number, number, number, number]> = { 1: [-0.27, 0.02, 0.36, 0.60, 0.86], 5: [0, 0.27, 0.56, 0.22, 0.62] };

const isRow = (sight: Row | Sight): sight is Row => 'row' in sight;
const isCloud = (art: Sight['art']): art is keyof typeof CLOUDS => art in CLOUDS;

async function load(gl: WebGL2RenderingContext) {
  const read = async (url: string) => { const image = new Image(); image.src = url; await image.decode(); return image; };
  const [light, shape, ship, isle] = await Promise.all([cloudLight, cloudShape, ships, isles].map(read));
  const made = (image: HTMLImageElement, grey: boolean) => {
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !grey);
    if (grey) gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, image);
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return texture;
  };
  return { light: made(light, true), shape: made(shape, true), ships: made(ship, false), isles: made(isle, false) };
}

/** 縦に長い窓では、横に並べたものがはみ出すので、少し小さくする */
const fitted = (aspect: number) => Math.min(1, 0.42 + aspect * 0.36);

function sunny(put: Uniforms, gl: WebGL2RenderingContext, now: Moment) {
  const sky = skyAt(now.chapter);
  gl.uniform3fv(put('sun'), sky.sun);
  gl.uniform2f(put('sunAt'), sky.sunAt[0] * now.aspect, sky.sunAt[1]);
  gl.uniform3fv(put('zenith'), sky.zenith);
  gl.uniform3fv(put('horizon'), sky.horizon);
  gl.uniform3fv(put('veil'), sky.veil);
  const near = Math.round(now.chapter);
  const [x, y, w, h, on] = CALM[near] ?? [0, 0, 1, 1, 0];
  gl.uniform4f(put('calm'), (x + near - now.chapter) * now.aspect, y, w * now.aspect, h);
  gl.uniform1f(put('calmed'), on * Math.max(0, 1 - Math.abs(near - now.chapter) * 2.4) * (1 - now.aside));
}

function paint(gl: WebGL2RenderingContext) {
  const cloud = link(gl, PLACED, CLOUD);
  const thing = link(gl, PLACED, THING);
  /** 突風で流された分。雲の列は 1 周つながっているので、元へ戻さない */
  let blown = 0;
  let seen = 0;
  return {
    ready: () => cloud.ready() && thing.ready(),
    draw(textures: Record<string, WebGLTexture>, now: Moment) {
      const sky = skyAt(now.chapter);
      const size = fitted(now.aspect);
      // 合図（ページの切り替え）が来たら、雲が一気に流れる
      const rush = now.pulse > 0 && now.pulse < 1.6 ? Math.sin(Math.min(1, now.pulse / 1.6) * Math.PI) : 0;
      blown += rush * Math.min(0.1, now.clock - seen) * 0.55;
      seen = now.clock;
      const at = now.chapter;
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      let used: 'cloud' | 'thing' | null = null;
      let put: Uniforms = () => null;
      const use = (kind: 'cloud' | 'thing') => {
        if (used === kind) return;
        used = kind;
        put = (kind === 'cloud' ? cloud : thing).use();
        gl.uniform1f(put('aspect'), now.aspect);
        gl.uniform1f(put('clock'), now.clock);
        gl.uniform3fv(put('haze'), sky.haze);
        if (kind === 'cloud') {
          for (const [unit, name] of [[1, 'light'], [2, 'shape']] as const) {
            gl.activeTexture(gl.TEXTURE0 + unit);
            gl.bindTexture(gl.TEXTURE_2D, textures[name]);
            gl.uniform1i(put(name), unit);
          }
          gl.uniform3fv(put('shade'), sky.shade);
          gl.uniform3fv(put('mid'), sky.mid);
          gl.uniform3fv(put('glow'), sky.glow);
        } else {
          gl.uniform1i(put('sheet'), 3);
          gl.uniform3fv(put('tint'), sky.tint);
        }
      };
      const texel = (pixels: number, height: number) => Math.max(0, Math.log2(pixels / (height / now.pixel)));

      for (const sight of [...VIEW, ...GUSTS]) {
        if (isRow(sight)) {
          use('cloud');
          const long = ROW[0] / ROW[1] * sight.h;
          gl.uniform4f(put('place'), 0, sight.y, now.aspect, sight.h);
          gl.uniform4f(put('rect'), sight.from, 0, 1, 1);
          gl.uniform1f(put('tilt'), 0);
          gl.uniform1f(put('reach'), now.aspect / long);
          gl.uniform1f(put('slide'), sight.from + ((at + blown) * sight.pace * now.aspect + now.clock * 0.0022 * sight.h) / long);
          gl.uniform1f(put('stir'), 0.0010);
          gl.uniform1f(put('lod'), texel(ROW[1], sight.h) + (sight.blur ?? 0));
          gl.uniform1f(put('far'), sight.far);
          gl.uniform1f(put('see'), 1);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
          continue;
        }
        const rect = isCloud(sight.art) ? CLOUDS[sight.art] : THINGS[sight.art];
        const [left, high, tall] = now.aspect < 1 && sight.tall ? sight.tall : [sight.x, sight.y, sight.h];
        const h = tall * size;
        const w = h * rect[2] / rect[3];
        const x = (left + (sight.chapter - at - rush * 0.12) * sight.pace) * now.aspect;
        if (Math.abs(x) - w / 2 > now.aspect / 2) continue;
        const bob = sight.bob ?? 0;
        const y = high + bob * 0.006 * Math.sin(now.clock * 0.55 + sight.chapter * 2.3 + sight.x * 9);
        if (isCloud(sight.art)) {
          use('cloud');
          gl.uniform4f(put('rect'), rect[0] / CLOUD_SHEET[0], rect[1] / CLOUD_SHEET[1], rect[2] / CLOUD_SHEET[0], rect[3] / CLOUD_SHEET[1]);
          gl.uniform1f(put('reach'), 0);
          gl.uniform1f(put('stir'), 0.0022);
          gl.uniform1f(put('lod'), texel(rect[3], h) + (sight.blur ?? 0));
          gl.uniform1f(put('see'), sight.see ?? 1);
        } else {
          use('thing');
          const sheet = sight.art === 'ship' || sight.art === 'away' ? 'ships' : 'isles';
          gl.activeTexture(gl.TEXTURE3);
          gl.bindTexture(gl.TEXTURE_2D, textures[sheet]);
          gl.uniform4f(put('rect'), rect[0] / SHEETS[sheet][0], rect[1] / SHEETS[sheet][1], rect[2] / SHEETS[sheet][0], rect[3] / SHEETS[sheet][1]);
          gl.uniform1f(put('sway'), sheet === 'ships' ? 0.0026 : 0);
        }
        gl.uniform4f(put('place'), x, y, w, h);
        gl.uniform1f(put('tilt'), sight.art === 'ship' || sight.art === 'away' ? 0.012 * Math.sin(now.clock * 0.42) : 0);
        gl.uniform1f(put('far'), sight.far);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
      gl.disable(gl.BLEND);
    },
  };
}

/** GRANBLUE FANTASY: Relink の世界の背景：絵筆で描いたような空を、右へ右へと渡っていく。読み進めると、朝から夕暮れになる */
export const VOYAGE: SceneSpec = { scene: SKY, finish: FINISH, load, uniforms: sunny, paint, place: sighted };
