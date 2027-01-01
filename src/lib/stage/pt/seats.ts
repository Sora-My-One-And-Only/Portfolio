import { Vector3 } from 'three';
import { FRONT_WORKS } from '../../../content/front-page';
import type { Cast } from './cast';
import { FIRST, GAP, TALES } from './path';
import { FAR, HALF, TABLE } from './plan';
import type { Rect } from './shelf';
import { IDS, type Sheets } from './sheets';
import type { Things } from './things';

/** 壁の、文章のうしろの、湿って暗い所：真ん中と、広がり（m）と、濃さ（手電で照らされる章は、2） */
export interface Damp { at: Vector3; span: Vector3; deep: 1 | 2 }
const all = <T>(list: (T | null)[]): list is T[] => list.every(Boolean);

/** 額・鍵・写真を、画面の部品の場所に合わせる。窓の大きさや言語が変わったときだけ呼ぶ。返すのは、章ごとの、湿った所と、記事の額の高さ */
export function seats(set: Things, text: Sheets, team: Cast, slim: boolean) {
  const seat = (i: number, name: string) => text.rect(i, `[data-seat="${name}"]`), left = (i: number) => i === 1 || i === 4;
  const damps: Damp[][] = IDS.map((id, i) => (slim ? [] : [...document.querySelectorAll<HTMLElement>(`#${id} [data-damp]`)].flatMap((one): Damp[] => { const r = text.rect(i, `.${one.classList[0]}`); return r ? [{ deep: i === 3 ? 2 : 1, at: left(i) ? new Vector3(-HALF, r.y, -r.x) : new Vector3(r.x, r.y, -FAR), span: left(i) ? new Vector3(0.3, r.h * 0.62 + 0.12, r.w * 0.62 + 0.12) : new Vector3(r.w * 0.62 + 0.12, r.h * 0.62 + 0.12, 0.3) }] : []; }).slice(0, 3)));
  const photo = seat(1, 'photo'), board = seat(1, 'board'), keys = [0, 1, 2, 3].map(i => seat(1, `key${i}`)); let rail = TABLE.high; set.bare(slim);
  if (!slim && board && all(keys)) { const high = keys[0].y + keys[0].h / 2, cards = [0, 1, 2, 3].flatMap(i => seat(1, `tag${i}`) ?? []); rail = high + 0.036; set.hooks.all.rotation.y = Math.PI / 2; set.hooks.all.position.set(-HALF, high, 0); set.hooks.fit(keys.map(one => one.x), Math.min(board.w, keys[3].x - keys[0].x + 0.30), cards.map(one => ({ ...one, y: one.y - high }))); }
  if (photo) { set.frame(photo); team.fit(photo.x, photo.y, photo.w, photo.h, rail); }
  const big = seat(2, 'picture'), photos = FRONT_WORKS.map((_, i): Rect | null => seat(2, `thumb${i}`)); if (big && all(photos)) set.works.fit(big, photos);
  const tale = seat(3, 'tale'); if (tale) { set.stories.fit(tale); if (!slim) damps[3] = [{ deep: 2, at: new Vector3(FIRST + (GAP * (TALES - 1)) / 2, tale.y - tale.h / 2 - 0.55, -FAR), span: new Vector3(GAP * TALES, 0.88, 0.3) }, ...damps[3]]; }
  return { damps, high: tale?.y ?? 1.84 };
}
