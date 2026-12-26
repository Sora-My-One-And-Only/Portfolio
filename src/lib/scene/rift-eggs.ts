import sheet from '../../assets/textures/rift/eggs.json';
import eggs from '../../assets/textures/rift/eggs.webp';
import type { Framing } from './plates';
import { bush } from './rift-bush';
import { RIFT_FOG } from './rift-fog';
import { plazaOf } from './rift-ground';
import { pingBoard } from './rift-pings';
import { snow, snowPin } from './rift-snow';
import type { Moment, Painter } from './runner';
import { spriteSheet } from './sprites';

/**
 * リーグ・オブ・レジェンドの彩蛋を、広場の絵の上に描く：雪うさぎ（rift-snow.ts）・地面の合図（rift-pings.ts）・手前の茂み（rift-bush.ts）。
 * 広場と同じ霧に隠れるので、読み進むと、一緒に見えなくなる
 */
const VEIL = `
  vec4 f = fog((uv * 2.0 - 1.0) * vec2(aspect, 1.0));
  c.rgb *= f.w;
  c *= 1.0 - f.x;`;
/** 広場が見えている間だけ描く（章の番号） */
const shows = ({ chapter }: Moment) => chapter < 1.3 || chapter > 4.6;

export function riftPainter(gl: WebGL2RenderingContext, framings: readonly Framing[]): Painter {
  const sprites = spriteSheet(gl, eggs, sheet, VEIL, RIFT_FOG);
  const pings = pingBoard(gl, VEIL, RIFT_FOG);
  let asked = false;
  return {
    // 絵が届く前でも、景色は描き始める
    ready: () => true,
    draw(_, now) {
      if (!asked) {
        // 景色が見えてから、手のあいたときに読む
        asked = true;
        const later = () => setTimeout(sprites.load, 500);
        if ('requestIdleCallback' in window) requestIdleCallback(later, { timeout: 3000 }); else later();
      }
      if (!shows(now) || !sprites.ready()) return;
      const framing = plazaOf(framings), signs = pings.signs(framing, now);
      pings.draw(framing, now);
      sprites.draw([...snow(framing, now), ...signs, ...bush(framing, now)], now);
    },
  };
}

export function riftPins(now: Moment, framings: readonly Framing[]): Record<string, readonly [number, number]> {
  const at = snowPin(plazaOf(framings), now);
  return at ? { snow: at } : {};
}
