import type { Locale } from './interface-copy';

/** ゲームの世界のページだけで使う、短い文言。作品や記事の文章は、いつものサイトと同じものを出す */
export const WORLD_COPY: Record<Locale, {
  leave: string; sound: string; close: string; scan: string; left: string; enter: (name: string) => string; pages: string;
  intent: string; mechanics: string; prevWork: string; nextWork: string; contents: string; start: string;
}> = {
  ja: { leave: 'ロゴの画面へ戻る', sound: 'サウンド', close: '閉じる', scan: '周囲をスキャン', left: '残り', enter: name => `${name} のページを開く`, pages: 'ページの章',
    intent: '設計意図', mechanics: '仕組み', prevWork: '前の作品', nextWork: '次の作品', contents: '記事の目次', start: 'はじめに' },
  zh: { leave: '回到 logo 画面', sound: '声音', close: '关闭', scan: '扫描周围', left: '剩余', enter: name => `打开 ${name} 主题页`, pages: '页面章节',
    intent: '设计意图', mechanics: '核心机制', prevWork: '上一个作品', nextWork: '下一个作品', contents: '文章目录', start: '开头' },
  en: { leave: 'Back to the logos', sound: 'Sound', close: 'Close', scan: 'Scan the area', left: 'To go', enter: name => `Open the ${name} page`, pages: 'Chapters',
    intent: 'Design intent', mechanics: 'How it works', prevWork: 'Previous work', nextWork: 'Next work', contents: 'In this article', start: 'Intro' },
};
