import type { Board } from '../sheet';

/** タイプライターのキーの並び。手前の段から（形は scripts/scenes/make_desk.py の typewriter()） */
export const ROWS = ['ZXCVBNM,.-', 'ASDFGHJKL;', 'QWERTYUIOP', '1234567890'];
/** 段ごとの、高さと奥行きの差（m） */
const RISE = 0.0165, DEEP = 0.0245;
/** キーの真ん中（m） */
export const seatOf = (row: number, i: number): [number, number, number] => [-0.1127 + row * 0.0056 + i * 0.0226, 0.05 + row * RISE, 0.196 - row * DEEP];

/** キーの段をのせる、斜めの板。画面のボタンは、この上に並べる。大きさは px で、1px = 0.5mm */
const HALF = 0.125, ENDS = [-0.95, 3.5];
const corner = (x: number, row: number): [number, number, number] => [x, 0.05 + row * RISE, 0.196 - row * DEEP];
export const PLATE: Board = [corner(-HALF, ENDS[1]), corner(HALF, ENDS[1]), corner(-HALF, ENDS[0])];
export const PLATE_PX = { width: HALF * 4000, height: Math.round((ENDS[1] - ENDS[0]) * Math.hypot(RISE, DEEP) * 2000) };
/** 板の上の、キーの場所（%） */
export const spotOf = (row: number, i: number) => ({ left: `${(seatOf(row, i)[0] + HALF) / (HALF * 2) * 100}%`, top: `${(ENDS[1] - row) / (ENDS[1] - ENDS[0]) * 100}%` });

/** 1 行に打てる文字の数 */
export const COLUMNS = 22;
