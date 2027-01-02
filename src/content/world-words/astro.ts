import type { Locale } from '../interface-copy';

/** 表紙・プロフィール・作品・記事・連絡先の章に 1 体ずつ隠れている、はぐれたロボット */
export type AstroHidden = 'letter' | 'crank' | 'spin' | 'knock' | 'mail';

/** 表紙に積む字。rows は行（狭い画面では、細かく分けて積み上げる）、hide は、うしろにだれかがいる字（いちばん上の行の、何番目か） */
export interface AstroTitle { rows: string[]; hide: number }
/** ASTRO BOT の世界だけで使う言葉。acts は、場面の仕掛けをキーボードで動かすときの、ボタンの名前 */
export const ASTRO_WORDS: Record<Locale, {
  title: { wide: AstroTitle; tall: AstroTitle }; home: string; read: string; names: string; next: string; prev: string;
  acts: Record<AstroHidden, string>;
}> = {
  ja: {
    title: { wide: { rows: ['ゲームプランナー志望'], hide: 7 }, tall: { rows: ['ゲーム', 'プランナー', '志望'], hide: 1 } }, home: '表紙へ', read: 'この記事を読む', names: '作品を選ぶ', next: '次の作品', prev: '前の作品',
    acts: { letter: '表紙の字を倒す', crank: 'カプセル自販機のハンドルを回す', spin: 'ゲーム機をいきおいよく回す', knock: '大きなロボットの頭をたたく', mail: 'ポストをノックする' },
  },
  zh: {
    title: { wide: { rows: ['游戏策划求职作品集'], hide: 6 }, tall: { rows: ['游戏策划', '求职作品集'], hide: 2 } }, home: '回到封面', read: '读这篇', names: '挑一件作品', next: '下一件', prev: '上一件',
    acts: { letter: '把封面上的字按倒', crank: '转一转扭蛋机的把手', spin: '把掌机用力转起来', knock: '敲一敲大机器人的头', mail: '敲一敲信箱' },
  },
  en: {
    title: { wide: { rows: ['GAME DESIGN', 'PORTFOLIO'], hide: 7 }, tall: { rows: ['GAME', 'DESIGN', 'PORTFOLIO'], hide: 2 } }, home: 'Back to the cover', read: 'Read this article', names: 'Pick a work', next: 'Next work', prev: 'Previous work',
    acts: { letter: 'Push over a cover letter', crank: 'Turn the capsule machine’s crank', spin: 'Give the game console a hard spin', knock: 'Knock on the big robot’s head', mail: 'Knock on the mailbox' },
  },
};
