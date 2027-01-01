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
  ghost: { ja: '風の向くほうへ', zh: '风往哪边吹', en: 'Where the Wind Goes' },
  astro: { ja: 'まるい星の、はやあし', zh: '圆圆的星球小跑', en: 'Little Round Planet' },
  persona: { ja: 'ゼロ時の予告状', zh: '零点的预告信', en: 'A Card at Midnight' },
  nier: { ja: '複製された街', zh: '复制出来的街', en: 'The Copied Street' },
  zelda: { ja: '遠くに見えた場所', zh: '远处看见的地方', en: 'Somewhere Far Off' },
  xvi: { ja: '母なる結晶', zh: '母水晶', en: 'The Great Crystal' },
  dive: { ja: '志願者募集中', zh: '志愿者招募中', en: 'Now Enlisting' },
  arc: { ja: '地上行きの、いちばん早い便', zh: '去地面的头班梯', en: 'First Lift Up' },
  scarlet: { ja: 'いちばん遠くまで届く線', zh: '伸得最远的那根线', en: 'The Longest Line' },
  ryza: { ja: '夏と、大きな釜', zh: '夏天和一口大锅', en: 'Summer and a Big Pot' },
  walk: { ja: 'ずっと遠くまで', zh: '一直走下去', en: 'All the Way Out' },
  gta6: { ja: '楽園、好評発売中', zh: '天堂正在热卖', en: 'Paradise, Now Selling' },
  rdr2: { ja: '日が沈むまで', zh: '骑到天黑', en: 'Riding Till Dark' },
  wilds: { ja: '草の海をわたる', zh: '走过草海', en: 'Across the Sea of Grass' },
  siege: { ja: '壁ごしの足音', zh: '墙后面的脚步声', en: 'Footsteps Behind the Wall' },
  sifu: { ja: '一手、また一手', zh: '一招，又一招', en: 'Strike After Strike' },
  ori: { ja: '森をゆく小さな光', zh: '穿过森林的小光', en: 'Small Light, Deep Forest' },
  doctor: { ja: '七つめの心拍', zh: '第七拍', en: 'The Seventh Beat' },
  dmc: { ja: '決め手は、まだ先', zh: '好戏还在后头', en: 'Save the Best Cut' },
  arcane: { ja: '七節の詠唱', zh: '七节咏唱', en: 'Seven Verses' },
  control: { ja: '番号のない部屋', zh: '没有编号的房间', en: 'The Unnumbered Room' },
  fallout: { ja: '明日の在庫はありません', zh: '明天已售罄', en: 'Tomorrow, Out of Stock' },
  miside: { ja: 'ドアの向こうで待ってる', zh: '门的另一边，我在等', en: 'Waiting Behind the Door' },
  mgs: { ja: '箱の中の夜', zh: '箱子里的夜', en: 'A Night in the Box' },
  splat: { ja: 'まだ ぬってない', zh: '还没涂到那边', en: 'Not Painted Yet' },
  hifi: { ja: '4 で、とべ', zh: '数到四就跳', en: 'Jump on Four' },
  mario: { ja: 'ぼうしの旅', zh: '帽子的旅行', en: 'The Hat Goes Travelling' },
  kirby: { ja: 'ほおばりびより', zh: '一口吞下的好天气', en: 'One Big Mouthful' },
  forest: { ja: 'なにもしない日', zh: '今天什么也不用做', en: 'A Day with Nothing to Do' },
  pt: { ja: 'また、同じ廊下', zh: '还是那条走廊', en: 'The Same Hallway, Again' },
};
