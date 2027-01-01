import { seatIn } from '../../seat';
import { type Pose, RESTS } from './path';
import { END } from './plan';

export interface Size { w: number; h: number; /** 上の、ヘッダーと題名の分。廊下は、その下に見せる */ top?: number }
/** 標志の絵の 1 辺が、廊下の何 m に当たるか・絵の中の、床の線の高さ（上から。割合） */
const MARK = 4.88, FLOOR = 470 / 800;
/** 壁までの距離（m）：プロフィール・作品・記事・連絡先・お礼の戸 */
const NEARBY = { about: 2.15, works: 2.3, analysis: 2.1, contact: 1.55, door: 5.4 };
/** 壁の 1 m が px 画素に見える、縦の画角（度） */
const fovFor = (h: number, px: number, far: number) => (Math.atan(h / 2 / px / far) * 360) / Math.PI;
/** 目の高さが y のとき、足もとの線を、窓の上から line（割合）の所に置く、縦のずらし */
const riseFor = (line: number, y: number, fov: number, far: number) => 1 - 2 * line + y / (far * Math.tan((fov * Math.PI) / 360));
/**
 * 窓の形に合わせて、章ごとの立ち方を直す。表紙は、いつも、戸が、標志の絵と、ぴったり重なるように。
 * 狭い窓（slim）では、廊下は、章の上の帯の中に見えるので、額や机が、帯の幅に収まるように
 */
export function stances(slim: boolean, views: Size[]): Partial<Pose>[] {
  const mark = seatIn(document.querySelector<HTMLElement>('.world-pt .hw-mark'), document.querySelector<HTMLElement>('#top .hw-view')), [top, about, works, analysis, contact, end] = views, list: Partial<Pose>[] = [{}, {}, {}, {}, {}, {}];
  if (mark) { const far = END - RESTS[0].x, fov = fovFor(top.h, mark.w / MARK, far); list[0] = { fov, rise: riseFor((mark.y + mark.w * FLOOR) / top.h, RESTS[0].y, fov, far), pan: ((mark.x + mark.w / 2) / top.w) * 2 - 1 }; }
  if (contact.w < contact.h * 1.62) list[4].z = -2.55; // 横の狭い窓では、机の真ん中に立つ
  if (!slim) return list; const free = (one: Size) => one.h - (one.top ?? 0), down = (one: Size) => -(one.top ?? 0) / one.h;
  list[1] = { y: 1.33, rise: down(about), fov: fovFor(about.h, Math.min(about.w / 1.74, free(about) / 1.44), NEARBY.about) }; list[2] = { y: 1.5, rise: down(works), fov: fovFor(works.h, Math.min(works.w / 2.01, free(works) / 1.9), NEARBY.works) }; list[3] = { y: 1.7, rise: down(analysis), fov: fovFor(analysis.h, analysis.w / 2.07, NEARBY.analysis) };
  list[4] = { z: -2.55, y: 1.2, rise: down(contact), fov: fovFor(contact.h, Math.min(contact.w / 1.66, free(contact) / 1.14), NEARBY.contact) }; const fov = fovFor(end.h, Math.min((end.h * 0.34) / 2.3, (end.w * 0.62) / 1.64), NEARBY.door); list[5] = { fov, pan: 0, rise: riseFor(0.47, RESTS[5].y, fov, NEARBY.door) };
  return list;
}
