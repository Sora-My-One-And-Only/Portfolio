import sheet from '../../assets/textures/sky/eggs.json';
import eggs from '../../assets/textures/sky/eggs.webp';
import type { Moment } from '../scene/runner';
import { spriteSheet, whenIdle, type Sprite } from '../scene/sprites';
import { crabCast, crabSpots } from './crabs';
import { crewCast, crewSpots } from './crew';
import { drakeCast, drakeSpots } from './drake';
import type { Haunt, Place } from './sights';
import { skyAt } from './skies';

/**
 * GRANBLUE FANTASY: Relink の彩蛋を、島や船のすぐ手前に描く：島に隠れた蟹（crabs.ts）・船に集まった蟹（crew.ts）・船のそばの赤い子（drake.ts）。
 * 島と同じ朝夕の色と、遠さのかすみをかける
 */
const cast = (haunt: Haunt, place: Place, now: Moment): Sprite[] => {
  if (haunt === 'ship') return drakeCast('cover', place, now);
  if (haunt === 'away') return [...crewCast(place, now), ...drakeCast('ending', place, now)];
  return crabCast(haunt, place, now);
};

export function skyEggs(gl: WebGL2RenderingContext) {
  let far = 0, asked = false;
  const sprites = spriteSheet(gl, eggs, sheet, 'c.rgb = mix(c.rgb * mix(vec3(1.0), tint, 0.85), haze * c.a, far);', 'uniform vec3 tint, haze; uniform float far;', (put, { chapter }) => {
    const { tint, haze } = skyAt(chapter);
    gl.uniform3fv(put('tint'), tint);
    gl.uniform3fv(put('haze'), haze);
    gl.uniform1f(put('far'), far);
  });
  return {
    /** 描いたら true（描く先の設定が変わるので、続けて景色を描くなら、設定し直すこと） */
    draw(haunt: Haunt, place: Place, away: number, now: Moment) {
      // 絵が届く前でも、景色は描き始める
      if (!asked) whenIdle(sprites.load);
      asked = true;
      if (!sprites.ready()) return false;
      far = away;
      sprites.draw(cast(haunt, place, now), now);
      return true;
    },
  };
}

export const skyPins = (): Record<string, readonly [number, number]> => ({ ...crabSpots, ...crewSpots, ...drakeSpots });
