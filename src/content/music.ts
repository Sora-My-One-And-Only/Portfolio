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
