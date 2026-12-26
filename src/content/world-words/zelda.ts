import type { Locale } from '../interface-copy';

/** ゼルダの世界だけの言葉 */
export const ZELDA_WORDS: Record<Locale, {
  home: string; next: string; prev: string; read: string;
  /** 表紙：見えている場所へ、ほんとうに飛んでいける */
  tagline: string;
  eggs: { pebble: string; pot: string; chest: string; boulder: string; dragon: string };
  found: string; dishes: string[]; carrot: string; scale: string;
}> = {
  ja: {
    home: '崖の上へ戻る', next: '次の作品', prev: '前の作品', read: 'この記事を読む',
    tagline: '見えている場所には、ぜんぶ行ける。',
    eggs: { pebble: 'ずれている小石', pot: 'たき火の鍋', chest: '池に沈んだ箱', boulder: '大きな岩', dragon: '夕空を泳ぐ、長いもの' },
    found: 'あ、見つかっちゃった', dishes: ['たぶん、料理', '言葉にできない煮こみ', '名前のない夜ごはん'], carrot: 'にんじんを手に入れた', scale: 'うろこは、まだ温かい',
  },
  zh: {
    home: '回到悬崖上', next: '下一件作品', prev: '上一件作品', read: '读这篇文章',
    tagline: '看得见的地方，都能去。',
    eggs: { pebble: '摆歪的小石头', pot: '篝火上的锅', chest: '沉在池塘里的箱子', boulder: '大石头', dragon: '在晚霞里游的长长的东西' },
    found: '啊，被你找到了', dishes: ['大概是菜', '说不上来的一锅炖', '没有名字的晚饭'], carrot: '得到了胡萝卜', scale: '鳞片还是温的',
  },
  en: {
    home: 'Back to the cliff', next: 'Next work', prev: 'Previous work', read: 'Read this article',
    tagline: 'If you can see it, you can go there.',
    eggs: { pebble: 'A pebble out of place', pot: 'The pot on the fire', chest: 'A box sunk in the pond', boulder: 'A big boulder', dragon: 'Something long, swimming through the sunset' },
    found: 'Oh. You found me.', dishes: ['Probably Food', 'A Stew Beyond Words', 'Supper Without a Name'], carrot: 'You got a carrot', scale: 'The scale is still warm',
  },
};
