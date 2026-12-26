import type { Locale } from '../interface-copy';

export type Gta6Word = 'look' | 'yum' | 'borrow' | 'back' | 'beep' | 'lost';
interface Words extends Record<Gta6Word, string> {
  home: string; read: string; tagline: string; card: string; shots: string; posts: string;
  /** 場面に隠したものの、読み上げのための名前 */
  eggs: { gator: string; neon: string; horn: string; blimp: string };
}

/** GTA6 の世界だけの言葉 */
export const GTA6_WORDS: Record<Locale, Words> = {
  ja: {
    home: '表紙へ戻る', read: 'この記事を読む', tagline: '写真はイメージです。作品は本物です。', card: '身分証', shots: '作品を選ぶ', posts: '記事を選ぶ',
    eggs: { gator: 'プールに浮かぶワニ', neon: '屋上のネオンの文字', horn: '車のボンネット', blimp: '広告を流している飛行船' },
    look: '……なに見てんの。', yum: 'ごちそうさま。', borrow: 'ちょっと借りるね。', back: '返した、返した。', beep: 'プップー！', lost: '迷子のフラミンゴを探しています  ★  クラクションに返事をします',
  },
  zh: {
    home: '回到封面', read: '读这篇文章', tagline: '图片仅供参考，作品都是真的。', card: '个人证件', shots: '选择作品', posts: '选择文章',
    eggs: { gator: '漂在泳池里的鳄鱼', neon: '楼顶的霓虹字母', horn: '敞篷车的引擎盖', blimp: '播广告的飞艇' },
    look: '……看什么看。', yum: '多谢款待。', borrow: '借一下，马上还。', back: '还回来了啊。', beep: '嘀嘀——！', lost: '寻找走失的火烈鸟  ★  听到喇叭声会回头',
  },
  en: {
    home: 'Back to the cover', read: 'Read this article', tagline: 'Images for illustration only. The work is real.', card: 'Personal ID', shots: 'Choose a work', posts: 'Choose an article',
    eggs: { gator: 'An alligator in the pool', neon: 'A neon letter on the roof', horn: 'The bonnet of the car', blimp: 'A blimp running adverts' },
    look: '…What are you looking at?', yum: 'Compliments to the chef.', borrow: 'Just borrowing this.', back: 'See? Good as new.', beep: 'Beep beeeep!', lost: 'LOST FLAMINGO  ★  ANSWERS TO “HONK”',
  },
};
