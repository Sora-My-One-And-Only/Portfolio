import type { WorldId } from '../lib/worlds';
import type { Locale } from './interface-copy';

export interface MusicTrack {
  id: string;
  title: Record<Locale, string>;
  gain: number;
}

// 配列順に再生する。旧曲は新曲より約 2.5 dB 大きいので、再生時にそろえる。
export const TRACKS: readonly MusicTrack[] = [
  { id: 'windowlight', title: { ja: '窓辺の朝', zh: '窗边晨光', en: 'Windowlight' }, gain: 1 },
  { id: 'terrace', title: { ja: '午後のテラス', zh: '午后露台', en: 'Afternoon Terrace' }, gain: 1 },
  { id: 'glass-tide', title: { ja: '硝子の潮騒', zh: '琉璃潮汐', en: 'Glass Tide' }, gain: 1 },
  { id: 'jrpg-sanctuary-bgm', title: { ja: '聖域', zh: '静谧圣所', en: 'Sanctuary' }, gain: 0.75 },
];

/** ゲームの世界のページで流す曲の名前。曲は世界ごとに決まっていて、選べない（public/audio/worlds/<世界>/bgm.mp3） */
export const WORLD_TRACKS: Record<WorldId, Record<Locale, string>> = {
  strand: { ja: '荒野の足あと', zh: '荒原足迹', en: 'Footprints' },
  cyber: { ja: '夜の回線', zh: '深夜线路', en: 'Night Circuit' },
  portal: { ja: '試験室', zh: '测试室', en: 'Test Chamber' },
  outer: { ja: '焚き火のそばで', zh: '篝火旁', en: 'By the Campfire' },
  well: { ja: '井戸の底', zh: '井底', en: 'Bottom of the Well' },
  ring: { ja: '黄金の静けさ', zh: '黄金寂静', en: 'Golden Hush' },
  sky: { ja: '風を受けて', zh: '迎着风', en: 'Into the Wind' },
  kratos: { ja: '北の雪', zh: '北方的雪', en: 'Northern Snow' },
  pair: { ja: 'ふたりの言い分', zh: '各说各的', en: 'Two Sides' },
  rift: { ja: '開戦前', zh: '开战之前', en: 'Before the Clash' },
  rebirth: { ja: '花のそばで', zh: '花丛边', en: 'Among the Flowers' },
  rescue: { ja: '灯りのある部屋', zh: '亮着灯的房间', en: 'The Lit Room' },
  last: { ja: '六弦の道', zh: '琴弦上的路', en: 'Strings on the Road' },
};
