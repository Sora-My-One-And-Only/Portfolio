import type { Locale } from '../interface-copy';

/** ARC Raiders の世界だけの言葉。地下の仲間どうしの、気安い話し方 */
export const ARC_WORDS: Record<Locale, {
  home: string; read: string; tagline: string; pack: string; map: string;
  eggs: { hands: string; duck: string; eye: string; flute: string };
  hands: string; duck: string; eye: string; /** 機械が、行ってしまったあと */ gone: string; flute: string;
}> = {
  ja: {
    home: '地下に戻る', read: 'この記事を読む', tagline: '上へ行って、拾って、帰ってくる。', pack: 'バックパックの中身', map: '記事の路線図',
    eggs: { hands: 'ヘルメットを抱えたうさぎ', duck: 'ゴムのアヒル', eye: '遠くにいる、大きな機械', flute: '笛を持ったうさぎ' },
    hands: '撃たないで！ 仲間だよ！', duck: 'ゴムのアヒル。荷物がいっぱいでも、これは置いていけない。', eye: '……動かないで。', gone: '……行った。', flute: 'そんなに上手くない。でも、みんな聞いている。',
  },
  zh: {
    home: '回到地下', read: '读这篇文章', tagline: '上去，捡点东西，活着回来。', pack: '背包里的东西', map: '文章路线图',
    eggs: { hands: '抱着头盔的兔子', duck: '橡皮鸭', eye: '远处的大机器', flute: '拿着笛子的兔子' },
    hands: '别开枪！自己人！', duck: '橡皮鸭。背包再满，也得带上它。', eye: '……别动。', gone: '……走了。', flute: '吹得一般，可大家都在听。',
  },
  en: {
    home: 'Back underground', read: 'Read this article', tagline: 'Go up, pick things up, come home.', pack: 'What is in the backpack', map: 'Line map of the articles',
    eggs: { hands: 'The rabbit holding a helmet', duck: 'A rubber duck', eye: 'The big machine far away', flute: 'The rabbit with a flute' },
    hands: 'Don’t shoot! I’m friendly!', duck: 'A rubber duck. No room left, but it is coming home.', eye: '… Don’t move.', gone: '… It’s gone.', flute: 'Not that good. Everyone is listening anyway.',
  },
};
