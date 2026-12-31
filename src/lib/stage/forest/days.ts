import { Color, Vector3 } from 'three';
import { type Hour, HOURS, pair, read, type Season, screened, YEAR } from '../../forest/almanac';
import { mix, ramp } from '../maths';

/** 暦（lib/forest/almanac）を、three.js の色と向きに直したもの */
const shown = (hex: string) => new Color().setRGB(...screened(read(hex)));
const readHour = (h: Hour) => ({ at: h.at, sky: h.sky.map(shown), sun: new Color(h.sun[0]), power: h.sun[1], way: new Vector3(...h.sun[2]).normalize(), dome: new Color(h.dome[0]), floor: new Color(h.dome[1]), fill: h.dome[2], haze: shown(h.haze), stars: h.stars, lamp: h.lamp, sea: h.sea.map(shown) });
const readSeason = (s: Season) => ({ at: s.at, turf: s.turf.map(c => new Color(c)), leaf: s.leaf.map(c => new Color(c)), also: s.also.map(c => new Color(c)), snow: s.snow, drift: s.drift });
const HOUR = HOURS.map(readHour), SEASON = YEAR.map(readSeason);
export type Light = ReturnType<typeof readHour>; export type Colours = ReturnType<typeof readSeason>;
/** 時刻（0〜24）の光を、to に書く */
export function lightAt(hour: number, to: Light = readHour(HOURS[0])): Light {
  const [a, b, t] = pair(HOUR, hour);
  to.sky.forEach((c, i) => c.lerpColors(a.sky[i], b.sky[i], t)); to.sea.forEach((c, i) => c.lerpColors(a.sea[i], b.sea[i], t)); to.sun.lerpColors(a.sun, b.sun, t); to.dome.lerpColors(a.dome, b.dome, t); to.floor.lerpColors(a.floor, b.floor, t); to.haze.lerpColors(a.haze, b.haze, t);
  to.way.lerpVectors(a.way, b.way, t).normalize(); to.power = mix(a.power, b.power, t); to.fill = mix(a.fill, b.fill, t); to.stars = mix(a.stars, b.stars, t); to.lamp = mix(a.lamp, b.lamp, t); to.at = hour; return to;
}
/** 1 年のうちの日（0〜366）の色を、to に書く */
export function seasonAt(day: number, to: Colours = readSeason(YEAR[0])): Colours {
  const [a, b, t] = pair(SEASON, day); for (const name of ['turf', 'leaf', 'also'] as const) to[name].forEach((c, i) => c.lerpColors(a[name][i], b[name][i], t));
  to.snow = mix(a.snow, b.snow, ramp(0, 1, t)); to.drift = t < 0.5 ? a.drift : b.drift; to.at = day; return to;
}
