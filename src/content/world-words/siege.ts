import type { Locale } from '../interface-copy';

/** レインボーシックス シージの世界だけの言葉。台詞は、どれも、防毒の面をかぶったうさぎの声 */
const ja = {
  tagline: '壁の向こうまで、考えてから動く。', home: '表紙へ戻る', plan: '間取り図',
  card: '隊員証', kit: '装備', walls: '作品の壁', breach: '次の壁を破る', feeds: '監視カメラの映像', read: '記事を読む',
  eggs: { plank: '浮いている板', drone: '机の下の小さな車', plush: '壁に貼られた黄色いテープ', camera: '壁の見張りカメラ', rope: '逆さづりのうさぎ', knock: 'ぐらついたれんが' },
  inside: 'あ。もう中にいた。', follow: 'ついて来ちゃだめって、言ったのに。', mine: 'それ、わたしの。', nap: '撮らないで。寝起き。', dizzy: '頭に、血が……', notme: 'いまのは、わたしじゃない。',
};
type Words = typeof ja;
export type SiegeWord = Exclude<{ [K in keyof Words]: Words[K] extends string ? K : never }[keyof Words], undefined>;
export const SIEGE_WORDS: Record<Locale, Words> = {
  ja,
  zh: {
    tagline: '先想清楚墙后面，再动手。', home: '回到封面', plan: '平面图',
    card: '队员证', kit: '装备', walls: '作品的墙', breach: '打穿下一面墙', feeds: '监控画面', read: '看这篇',
    eggs: { plank: '松动的木板', drone: '桌子下面的小车', plush: '墙上的黄色胶带', camera: '墙上的监控摄像头', rope: '倒挂着的兔子', knock: '松动的砖头' },
    inside: '啊，人已经在里面了。', follow: '不是说了别跟过来吗。', mine: '那个，是我的。', nap: '别拍，刚睡醒。', dizzy: '血……冲到头上了……', notme: '刚才那个，不是我弄的。',
  },
  en: {
    tagline: 'Think past the wall, then move.', home: 'Back to the cover', plan: 'Floor plan',
    card: 'Operator card', kit: 'Loadout', walls: 'Walls', breach: 'Break the next wall', feeds: 'Camera feeds', read: 'Read it',
    eggs: { plank: 'A loose plank', drone: 'The small drone under the table', plush: 'Yellow tape on the wall', camera: 'The security camera', rope: 'The rabbit hanging upside down', knock: 'Loose bricks' },
    inside: 'Oh. You’re already in.', follow: 'I told you to wait outside.', mine: 'That’s mine.', nap: 'No photos. Just woke up.', dizzy: 'All the blood… in my head…', notme: 'That wasn’t me.',
  },
};
