import type { MessageId } from '../../lib/scene/ring-messages';
import type { Locale } from '../interface-copy';

/** ELDEN RING の世界だけの言葉。隠してある物（彩蛋）の名前（読み上げと、Tab で選んだとき用）と、書き置きの部品 */
export const RING_WORDS: Record<Locale, Record<'jar' | 'wall' | 'sign' | 'hare' | 'friend' | 'praise' | 'close' | 'healed', string>> = {
  ja: { jar: '土にはまった壺', wall: '左の石の壁', sign: '地面に光る書き置き', hare: '赤い外套のうさぎ', friend: '岸に座る壺', praise: '高評価', close: '閉じる', healed: 'どこかのうさぎの体力が、少し戻った' },
  zh: { jar: '卡在土里的壶', wall: '左边的石墙', sign: '地上发光的留言', hare: '红披风的兔子', friend: '坐在岸边的壶', praise: '好评', close: '合上', healed: '某个世界的兔子，回了一口血' },
  en: { jar: 'A jar stuck in the ground', wall: 'The stone wall on the left', sign: 'A message glowing on the ground', hare: 'The rabbit in the red cloak', friend: 'The jar by the shore', praise: 'Good', close: 'Close', healed: 'Somewhere, a rabbit just got some health back' },
};

/** 地面の書き置き。決まった型の言葉をつなげた、少しおかしな文にする。2 行で 1 つ */
export const RING_NOTES: Record<Locale, Record<MessageId, readonly [string, string]>> = {
  ja: {
    jar: ['この先、壺があるぞ', 'ああ、にんじん掘りの時間だ'],
    wall: ['この先、隠し道はないぞ', '嘘ではない'],
    mail: ['この先、仲間がいるぞ', 'つまり、便りが有効だ'],
    bug: ['この先、バグはないぞ', 'おそらく'],
    view: ['この先、いい眺めだ', 'だから、座る時間だ'],
    gone: ['この先、うさぎはいないぞ', '大きな木を見にいった'],
  },
  zh: {
    jar: ['前有壶', '啊，拔萝卜的时刻'],
    wall: ['前方没有隐藏通道', '绝无谎言'],
    mail: ['前有同伴', '所以，写信才有效'],
    bug: ['前方没有 BUG', '大概'],
    view: ['前有美景', '所以，坐下的时刻'],
    gone: ['前方没有兔子', '去看大树了'],
  },
  en: {
    jar: ['Jar ahead', 'Ahh, time for carrot pulling'],
    wall: ['No hidden path ahead', 'therefore no lying'],
    mail: ['Ally ahead', 'therefore try letter'],
    bug: ['No bug ahead', 'probably'],
    view: ['Good view ahead', 'therefore time for sitting'],
    gone: ['No rabbit ahead', 'gone to see big tree'],
  },
};
