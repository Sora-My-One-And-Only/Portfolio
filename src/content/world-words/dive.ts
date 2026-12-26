import type { Locale } from '../interface-copy';

/** HELLDIVERS 2 の世界だけの言葉。役所の広報のように、いつも元気で、誇らしげで、どこかおかしい */
export const DIVE_WORDS: Record<Locale, {
  home: string; next: string; prev: string; read: string;
  tagline: string; form: string; stamp: string; order: string; called: string; freed: string;
  eggs: { pilot: string; ship: string; rabbit: string; flag: string };
  ready: string; leaflets: string; arrived: string; free: string;
}> = {
  ja: {
    home: '船に戻る', next: '次の作品', prev: '前の作品', read: 'この記事を読む',
    tagline: '生きて帰った人は、みんな楽しかったと言っています。',
    form: '志願書', stamp: '採用', order: '支援を要請', called: '投下完了', freed: '解放率',
    eggs: { pilot: '降下ポッドの窓からのぞくうさぎ', ship: '空の上の船', rabbit: 'こちらを指さすうさぎの兵士', flag: '旗を持ったうさぎ' },
    ready: '準備はできています。たぶん。', leaflets: '本日の爆撃は、広報紙に変更されました。', arrived: '新しい兵士が到着しました。', free: 'この星は自由になりました。書類の上では。',
  },
  zh: {
    home: '回到船上', next: '下一件作品', prev: '上一件作品', read: '读这篇文章',
    tagline: '活着回来的人都说，玩得很开心。',
    form: '志愿书', stamp: '录用', order: '呼叫支援', called: '投放完毕', freed: '解放度',
    eggs: { pilot: '空降舱窗口里的兔子', ship: '天上的飞船', rabbit: '指着你的兔子士兵', flag: '举旗的兔子' },
    ready: '已经准备好了。大概。', leaflets: '今天的轰炸改发宣传单。', arrived: '新的士兵已到位。', free: '这颗星球自由了。至少文件上是这么写的。',
  },
  en: {
    home: 'Back to the ship', next: 'Next work', prev: 'Previous work', read: 'Read this article',
    tagline: 'Everyone who came back says it was fun.',
    form: 'Volunteer form', stamp: 'Accepted', order: 'Call it in', called: 'Delivered', freed: 'Liberated',
    eggs: { pilot: 'The rabbit behind the pod window', ship: 'The ship in the sky', rabbit: 'The rabbit soldier pointing at you', flag: 'The rabbit with the flag' },
    ready: 'Ready. Probably.', leaflets: 'Today’s bombing has been replaced by leaflets.', arrived: 'A new soldier has arrived.', free: 'This planet is free. On paper.',
  },
};
