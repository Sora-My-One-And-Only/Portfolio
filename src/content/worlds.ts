import type { Locale } from './interface-copy';

/** ゲームの世界のページだけで使う、短い文言。作品や記事の文章は、いつものサイトと同じものを出す */
export const WORLD_COPY: Record<Locale, {
  leave: string; sound: string; close: string; scan: string; left: string; enter: (name: string) => string; pages: string;
  intent: string; mechanics: string; prevWork: string; nextWork: string; contents: string; start: string;
  /** ANIMAL WELL のページに隠した卵 */
  egg: string;
  /** 入口の、銀河を外から見る画面 */
  chart: string;
  /** 長い一覧を、何件かずつ送るボタン */
  leaves: string; prevLeaf: string; nextLeaf: string;
}> = {
  ja: { leave: 'ロゴの画面へ戻る', sound: 'サウンド', close: '閉じる', scan: '周囲をスキャン', left: '残り', enter: name => `${name} のページを開く`, pages: 'ページの章',
    intent: '設計意図', mechanics: '仕組み', prevWork: '前の作品', nextWork: '次の作品', contents: '記事の目次', start: 'はじめに',
    egg: '隠れた卵', chart: '銀河の外から行き先を選ぶ', leaves: '一覧のページ', prevLeaf: '前の一覧へ', nextLeaf: '次の一覧へ' },
  zh: { leave: '回到 logo 画面', sound: '声音', close: '关闭', scan: '扫描周围', left: '剩余', enter: name => `打开 ${name} 主题页`, pages: '页面章节',
    intent: '设计意图', mechanics: '核心机制', prevWork: '上一个作品', nextWork: '下一个作品', contents: '文章目录', start: '开头',
    egg: '藏起来的蛋', chart: '在银河之间选择主题', leaves: '列表翻页', prevLeaf: '上一页', nextLeaf: '下一页' },
  en: { leave: 'Back to the logos', sound: 'Sound', close: 'Close', scan: 'Scan the area', left: 'To go', enter: name => `Open the ${name} page`, pages: 'Chapters',
    intent: 'Design intent', mechanics: 'How it works', prevWork: 'Previous work', nextWork: 'Next work', contents: 'In this article', start: 'Intro',
    egg: 'Hidden egg', chart: 'See the galaxies and pick a world', leaves: 'Pages of the list', prevLeaf: 'Previous page', nextLeaf: 'Next page' },
};

/** DEATH STRANDING の世界の言葉：プロフィールのページの、立体映像の説明と、次の入口 */
export const STRAND_COPY: Record<Locale, { peaks: string; next: string }> = {
  ja: { peaks: '立体映像の山は、1 つが 1 本のゲーム。長く遊んだものほど、高くなっています。', next: '次の項目' },
  zh: { peaks: '立体影像里的每座山都是一款游戏，玩得越久，山就越高。', next: '下一项' },
  en: { peaks: 'Each peak in the hologram is one game. The longer I played it, the higher it stands.', next: 'Next' },
};

/** The Last of Us の世界の言葉：章ごとの季節・耳を澄ますボタン・ギターの弦 */
export const LAST_COPY: Record<Locale, { seasons: string[]; listen: string; strum: string }> = {
  ja: { seasons: ['夏', '秋', '冬', '春'], listen: '耳を澄ます', strum: '弦をなでると、音が鳴る' },
  zh: { seasons: ['夏', '秋', '冬', '春'], listen: '聆听', strum: '划过琴弦就能弹响' },
  en: { seasons: ['SUMMER', 'FALL', 'WINTER', 'SPRING'], listen: 'Listen', strum: 'Brush the strings to play' },
};
