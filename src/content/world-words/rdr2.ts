import type { Locale } from '../interface-copy';

export type Rdr2Word = 'evening' | 'faces' | 'unseen' | 'light' | 'hush';
interface Words extends Record<Rdr2Word, string> {
  home: string; read: string; tagline: string; cars: string; posts: string; wire: string;
  /** 新聞の、題字の下の 1 行。{n} は記事の数 */
  issue: string;
  /** 場面に隠したものの、読み上げのための名前 */
  eggs: { greet: string; bottle: string; rider: string; star: string; deer: string };
}

/** レッド・デッド・リデンプション 2 の世界だけの言葉 */
export const RDR2_WORDS: Record<Locale, Words> = {
  ja: {
    home: '表紙へ戻る', read: 'この記事を読む', tagline: '日が沈む前に、ひと回りどうぞ。', cars: '貨車を選ぶ', posts: '記事を選ぶ', wire: '電報', issue: '記事 {n} 本を掲載',
    eggs: { greet: 'いちばん後ろを行く、馬の乗り手', bottle: '焚き火のそばの酒びん', rider: '列車のわきを駆ける馬', star: '緑がかった星', deer: '尾根の枯れ枝' },
    evening: 'やあ、いい夕日だな。', faces: '……なんで全員、おれの顔なんだ？', unseen: '見なかったことにしてくれ。', light: '今の、見た？　……いや、いい。', hush: '静かに。',
  },
  zh: {
    home: '回到封面', read: '读这篇文章', tagline: '趁天还没黑，看一圈再走。', cars: '选择车厢', posts: '选择文章', wire: '电报', issue: '本期刊登 {n} 篇',
    eggs: { greet: '走在最后的骑手', bottle: '篝火边的酒瓶', rider: '在火车旁边骑马的人', star: '一颗发绿的星', deer: '山脊上的枯枝' },
    evening: '嘿，今天的太阳不错。', faces: '……怎么个个都长着我的脸？', unseen: '刚才那下，你就当没看见。', light: '刚才那个，你看见了吗？……算了。', hush: '别出声。',
  },
  en: {
    home: 'Back to the cover', read: 'Read this article', tagline: 'Have a look around before the sun goes down.', cars: 'Choose a wagon', posts: 'Choose an article', wire: 'Telegram', issue: '{n} articles inside',
    eggs: { greet: 'The last rider in line', bottle: 'A bottle by the fire', rider: 'A rider beside the train', star: 'A greenish star', deer: 'Bare branches on the ridge' },
    evening: 'Evening. Nice sun today.', faces: '…Why does everyone have my face?', unseen: 'You didn’t see that.', light: 'Did you see that? …Never mind.', hush: 'Shh.',
  },
};
