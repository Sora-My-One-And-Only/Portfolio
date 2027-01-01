import { FRONT_WORKS } from '../../../content/front-page';
import { clamp } from '../maths';

/** 通りの物の番号：車・自動販売機・テレビ・バン・看板・ゲーム機・水そう・荷物入れ・電話・街灯。物の作り方（street.ts）・時刻（hours.ts）・うしろの店の絵（shop0〜shop8）は、この番号で決まる */
const ARCADE = 5;
/** 作品の画面になる物。1 つずつ選ぶ順（彩蛋の隠れた、テレビとゲーム機を先に使う） */
const SHOWS = [2, 3, ARCADE, 4, 6];
/** 通りの並び：置き場の番号から、物の番号へ。画面は、トップに出す作品の数だけ並べ、昼から夕方へ進むように、番号の順にする */
export const ROW = [0, 1, ...FRONT_WORKS.map((_, i) => SHOWS[i % SHOWS.length]).sort((a, b) => a - b), 7, 8, 9];
export const MANY = FRONT_WORKS.length, STATIONS = ROW.length;
/** それぞれの物が立つ、置き場の番号（screen は、1 つ目の作品の画面。ゲーム機が並ばないときは -1） */
export const AT = { car: 0, shop: 1, screen: 2, arcade: ROW.indexOf(ARCADE), rack: 2 + MANY, booth: 3 + MANY, lamp: 4 + MANY };
/** 章のための置き場（作品の章は、作品ごとに 1 つ） */
export const stationOf = (chapter: number, work: number) => (chapter < 2 ? chapter : chapter === 2 ? AT.screen + clamp(work, 0, MANY - 1) : chapter + MANY - 1);
export const chapterOf = (station: number) => (station < AT.screen ? station : station < AT.rack ? 2 : station - MANY + 1);
