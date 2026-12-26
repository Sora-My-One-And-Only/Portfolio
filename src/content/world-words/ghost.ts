import type { Locale } from '../interface-copy';

/** GHOST OF YŌTEI の世界だけで使う言葉。rabbit と bamboo は、場面の中の物の名前（読み上げ用。画面には出さない） */
export const GHOST_WORDS: Record<Locale, { seal: string; rest: string; more: string; read: string; shake: string; rabbit: string; bamboo: string }> = {
  ja: { seal: '空', rest: '一覧とアイデア帳', more: '残りの作品と、思いつきを書きためたメモです。', read: 'この記事を読む', shake: '木を揺らす', rabbit: '笠をかぶったうさぎ', bamboo: '竹' },
  zh: { seal: '空', rest: '全部作品和点子本', more: '其余的作品，还有随手记下的点子。', read: '读这篇', shake: '摇一摇树', rabbit: '戴斗笠的兔子', bamboo: '竹子' },
  en: { seal: '空', rest: 'All works and ideas', more: 'The rest of the works, and a notebook of ideas.', read: 'Read this article', shake: 'Shake the tree', rabbit: 'A rabbit in a straw hat', bamboo: 'Bamboo' },
};
