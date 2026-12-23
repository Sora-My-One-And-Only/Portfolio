import type { InterestDetail } from './types';
import { FAVORITE_GAMES } from '../profile/interests';

/*
 * 趣味「ゲーム」の詳細ページの中身。
 * 好きなゲーム BEST 10（profile/interests.ts）をそのまま並べる。感想を足すときは GAME_NOTES に書く。
 */

/** 好きなゲームの順位（0 始まり）ごとのひとこと */
const GAME_NOTES: Partial<Record<number, InterestDetail['entries'][number]['note']>> = {};

export const GAME_DETAIL: InterestDetail = {
  layout: 'ranking',
  entries: FAVORITE_GAMES.map((title, i) => ({ title, note: GAME_NOTES[i] })),
};
