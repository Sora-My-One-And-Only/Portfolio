import cloudLight from '../../assets/textures/sky/cloud-light.webp';
import cloudShape from '../../assets/textures/sky/cloud-shape.webp';
import isles from '../../assets/textures/sky/isles.webp';
import ships from '../../assets/textures/sky/ships.webp';
import { link, type Uniforms } from '../finale/gl';
import type { Moment, SceneSpec } from '../scene/runner';
import { sighted } from './course';
import { skyEggs, skyPins } from './eggs';
import { CLOUD, FINISH, PLACED, SKY, THING } from './shaders';
import { CLOUD_SHEET, CLOUDS, GUSTS, isCloud, isRow, placeOf, ROW, rushOf, SHEETS, THINGS, VIEW } from './sights';
import { skyAt } from './skies';

/** 文章のうしろにかける、薄い雲の場所と広さ（章ごと。x と幅は画面の幅に対する割合） */
const CALM: Record<number, [number, number, number, number, number]> = { 1: [-0.27, 0.02, 0.36, 0.60, 0.86], 5: [0, 0.27, 0.56, 0.22, 0.62] };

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
  const eggs = skyEggs(gl);
  /** 突風で流された分。雲の列は 1 周つながっているので、元へ戻さない */
  let blown = 0;
  let seen = 0;
  return {
    ready: () => cloud.ready() && thing.ready(),
    draw(textures: Record<string, WebGLTexture>, now: Moment) {
      const sky = skyAt(now.chapter);
      // 合図（ページの切り替え）が来たら、雲が一気に流れる
      blown += rushOf(now) * Math.min(0.1, now.clock - seen) * 0.55;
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
        const place = placeOf(sight, now);
        const { x, y, w, h } = place;
        if (Math.abs(x) - w / 2 > now.aspect / 2) continue;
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
        gl.uniform1f(put('tilt'), place.tilt);
        gl.uniform1f(put('far'), sight.far);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        // その島や船に乗っている彩蛋。手前の雲より奥になるように、ここで描く
        if (sight.haunt && eggs.draw(sight.haunt, place, sight.far, now)) {
          gl.enable(gl.BLEND);
          used = null;
        }
      }
      gl.disable(gl.BLEND);
    },
  };
}

/** GRANBLUE FANTASY: Relink の世界の背景：絵筆で描いたような空を、右へ右へと渡っていく。読み進めると、朝から夕暮れになる */
export const VOYAGE: SceneSpec = { scene: SKY, finish: FINISH, load, uniforms: sunny, paint, place: sighted, pins: skyPins };
