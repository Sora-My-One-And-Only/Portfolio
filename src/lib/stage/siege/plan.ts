import { FRONT_WORKS, frontArticles } from '../../../content/front-page';

/** 建物の間取り。まっすぐな 1 本の線の上に、壁が並ぶ。カメラは、手前（+z）から奥（-z）へ、壁を 1 枚ずつ抜けていく */
export const HALF = 4.2, HIGH = 3.1;
/** 作品の壁の枚数（トップに出す作品の数）と、画面の並ぶ部屋・庭の番号。部屋は、手前から、戸口の前・装備の部屋・壁のあいだの部屋…と続く */
export const MANY = FRONT_WORKS.length, WATCH = MANY + 1, YARD = MANY + 2;
/** 壁の z：板でふさいだ戸口・作品の壁・画面の並ぶ壁（外の壁） */
export const WALLS = [0, ...FRONT_WORKS.map((_, i) => -10 - 6 * i), -12 - 6 * MANY];
export const FRONT = WALLS[WATCH];
/** 作品の壁に開く穴と、その中に立つ絵（真ん中の高さは同じ） */
export const HOLE = { y: 1.62, wide: 3.2, high: 1.98 }, SHOT = { wide: 2.75, high: 2.75 * 9 / 16 };
/** 戸口（板でふさいである） */
export const DOOR = { wide: 2.5, high: 2.36 };
/** 画面の並ぶ壁：大きな画面 1 枚と、小さな画面（横に 3 枚ずつ。world-siege-wide.css の並びとそろえる）。どれも記事の絵と同じ、横長の形。foot は、いちばん下の段の下の端 */
const COLS = 3, GAP = 0.075, BIG = 3.6 * 620 / 1920, SMALL = (3.6 - GAP * (COLS - 1)) / COLS * 620 / 1920;
export const FEED = { wide: 3.6, top: 2.59, cols: COLS, gap: GAP, big: BIG, small: SMALL, foot: 2.59 - BIG - (GAP + SMALL) * Math.ceil(frontArticles('siege').length / COLS) };
/** 倒れる壁（画面の付いた、厚い板） */
export const SLAB = { wide: 4.7, high: 2.85 };
/** 外の壁：2 階の窓。外から見ると、左に来る */
export const SASH = { x: 2.35, y: 4.55, wide: 1.36, high: 1.70 };
/** 装備の部屋：左の壁の、ブラインドの下りた窓 */
export const SIDE = { z: -3.3, y: 1.78, wide: 2.5, high: 1.66 };
