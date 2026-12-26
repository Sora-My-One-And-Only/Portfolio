import type { Locale } from '../interface-copy';

/** FINAL FANTASY XVI の世界だけの言葉 */
export const XVI_WORDS: Record<Locale, {
  home: string; next: string; prev: string; read: string;
  /** 表紙：人に力を与え、人を食べつくす結晶を、砕いてまわる話 */
  tagline: string;
  eggs: { rabbit: string; star: string; owl: string; dog: string };
  hot: string; wish: string; heard: string; night: string; dawn: string;
}> = {
  ja: {
    home: '崖の上へ戻る', next: '次の作品', prev: '前の作品', read: 'この記事を読む',
    tagline: 'この結晶は、砕くためにある。',
    eggs: { rabbit: '崖に立つ、外とうのうさぎ', star: '月のとなりの赤い星', owl: '柱にとまった、耳の長いふくろう', dog: 'すわっている大きな犬' },
    hot: 'あつい。', wish: '願いは、まず赤い星へ。それから月へ。', heard: 'よし、聞こえてる。', night: 'いい子だ。', dawn: '朝まで、いっしょにいてくれた。',
  },
  zh: {
    home: '回到悬崖上', next: '下一件作品', prev: '上一件作品', read: '读这篇文章',
    tagline: '这块水晶，是用来打碎的。',
    eggs: { rabbit: '站在崖边、披着斗篷的兔子', star: '月亮旁边的红星', owl: '停在水晶柱上的长耳猫头鹰', dog: '坐着的大狗' },
    hot: '好烫。', wish: '愿望先交给红星，再由它带给月亮。', heard: '好，听得见。', night: '乖。', dawn: '它一直陪到了天亮。',
  },
  en: {
    home: 'Back to the cliff', next: 'Next work', prev: 'Previous work', read: 'Read this article',
    tagline: 'This crystal is here to be broken.',
    eggs: { rabbit: 'The rabbit in a cloak on the cliff', star: 'The red star beside the moon', owl: 'A long-eared owl on a crystal', dog: 'A big dog, sitting' },
    hot: 'Hot.', wish: 'Wishes go to the red star first, then to the moon.', heard: 'Good. I can hear you.', night: 'Good dog.', dawn: 'It stayed until morning.',
  },
};
