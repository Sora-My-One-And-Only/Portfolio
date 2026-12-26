import type { Locale } from '../interface-copy';

/** 1 日の時間帯。境は、その時刻から始まる時（0 時から） */
export const HOURS = [0, 5, 8, 11, 16, 19, 23];

/** 女神異聞録（Persona 5）の世界だけの言葉 */
export const PERSONA_WORDS: Record<Locale, {
  home: string;
  /** HOURS の順 */
  hours: string[];
  send: string; next: string; prev: string; deck: string; sent: string;
  tear: string; back: string; day: string; read: string; blank: string; first: string;
  chat: { face: string; bare: string };
  /** 5 枚とも送ると、手札に混ざる 6 枚目 */
  sixth: string;
}> = {
  ja: {
    home: '表紙へ',
    hours: ['深夜', '早朝', '午前', '昼', '夕方', '夜', '深夜'],
    send: '予告状を送る', next: '次の作品', prev: '前の作品', deck: '作品の予告状', sent: '送付済み',
    tear: 'めくる', back: '前の日へ', day: '日目', read: '記事を読む', blank: '次の予定は まだ白紙', first: '1 日目へ戻る',
    chat: { face: '仮面をつけた相手', bare: '……見たね。このことは、ふたりだけの秘密で。' },
    sixth: '6 枚目の予告状',
  },
  zh: {
    home: '回到封面',
    hours: ['深夜', '清晨', '上午', '中午', '傍晚', '夜里', '深夜'],
    send: '送出预告信', next: '下一个作品', prev: '上一个作品', deck: '作品的预告信', sent: '已送出',
    tear: '撕下一页', back: '翻回前一天', day: '日', read: '读这篇文章', blank: '之后的日程 还是空白', first: '回到第一天',
    chat: { face: '戴面具的人', bare: '……你看见了吧。这事就我们俩知道。' },
    sixth: '第六张预告信',
  },
  en: {
    home: 'Back to the cover',
    hours: ['Late night', 'Dawn', 'Morning', 'Midday', 'Evening', 'Night', 'Late night'],
    send: 'Send the card', next: 'Next work', prev: 'Previous work', deck: 'Calling cards', sent: 'Sent',
    tear: 'Tear off', back: 'Back a day', day: 'Day', read: 'Read the article', blank: 'Nothing planned past here', first: 'Back to day one',
    chat: { face: 'Someone in a mask', bare: '…You saw that. Let’s keep it between us.' },
    sixth: 'The sixth card',
  },
};
