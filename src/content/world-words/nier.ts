import type { Chip, Last } from '../../lib/nier/unit';
import type { Locale } from '../interface-copy';

/** NieR:Automata の世界だけの言葉。{n} には、ほんとうの数が入る */
export const NIER_WORDS: Record<Locale, {
  home: string; next: string; prev: string; read: string;
  /** 表紙の、起動の記録。4 行が、そのまま目次になる */
  boot: { head: string; about: string; works: string; analysis: string; contact: string };
  /** 記憶領域の、このページ自身の部品 */
  chips: Record<Chip, string>; pull: string;
  rabbit: string; fish: string;
  lasts: Record<Last, string>; reboot: string;
}> = {
  ja: {
    home: '表紙へ', next: '次の作品', prev: '前の作品', read: 'この記事を読む',
    boot: { head: '起動しました', about: '読み込み済み', works: '{n} 件', analysis: '{n} 本', contact: '接続できます' },
    chips: { lines: '線', shade: '影', colour: '色', motion: '動き', os: 'OS' }, pull: 'このページの部品：{n}',
    rabbit: '屋上のうさぎ', fish: '落ちている魚',
    lasts: { os: 'OS を抜いた。この画面を動かしていたのは、それだった。', fish: '落ちていた魚を食べた。うさぎの体には、合わなかった。' }, reboot: '再起動しています',
  },
  zh: {
    home: '回到封面', next: '下一件作品', prev: '上一件作品', read: '读这篇文章',
    boot: { head: '已启动', about: '读取完毕', works: '{n} 件', analysis: '{n} 篇', contact: '可以连接' },
    chips: { lines: '线', shade: '影子', colour: '颜色', motion: '动作', os: 'OS' }, pull: '这个页面的零件：{n}',
    rabbit: '屋顶上的兔子', fish: '掉在地上的鱼',
    lasts: { os: '拔掉了 OS。让这个画面动起来的，一直就是它。', fish: '吃了掉在地上的鱼。兔子的身体消化不了它。' }, reboot: '正在重启',
  },
  en: {
    home: 'Back to the cover', next: 'Next work', prev: 'Previous work', read: 'Read this article',
    boot: { head: 'System started', about: 'Loaded', works: '{n} items', analysis: '{n} articles', contact: 'Ready to connect' },
    chips: { lines: 'Lines', shade: 'Shadows', colour: 'Colour', motion: 'Motion', os: 'OS' }, pull: 'A part of this page: {n}',
    rabbit: 'The rabbit on the roof', fish: 'A fish on the ground',
    lasts: { os: 'You pulled the OS. It was what kept this screen running.', fish: 'It ate the fish it found. A rabbit’s body can’t take that.' }, reboot: 'Restarting',
  },
};
