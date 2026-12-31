import type { Locale } from '../interface-copy';

type Text = Record<Locale, string>;

/** 標志のうさぎの設定画に添える言葉。書くのは、絵を見れば分かることと、作り方だけ */
export const RABBIT_NOTES = {
  title: { ja: 'スタジオのうさぎ', zh: '工作室的兔子', en: 'The studio rabbit' } as Text,
  lead: {
    ja: 'ロゴの黒いぬいぐるみ。Blenderで、毛まで1本ずつ立てました。',
    zh: '主标志上的黑色布偶，用 Blender 做的，毛也是一根根立起来的。',
    en: 'The black plush in the logo, modelled in Blender, fur and all.',
  } as Text,
  sheet: {
    ja: 'うさぎのぬいぐるみの設定画。正面、横、うしろ',
    zh: '兔子布偶的设定图：正面、侧面、背面',
    en: 'Design sheet of the plush rabbit: front, side and back',
  } as Text,
  views: [
    { ja: '正面', zh: '正面', en: 'Front' },
    { ja: '横', zh: '侧面', en: 'Side' },
    { ja: 'うしろ', zh: '背面', en: 'Back' },
  ] as Text[],
  details: [
    { plate: 'rabbit-eye', note: { ja: '目は象牙色のボタン。青い糸でとめてある', zh: '眼睛是象牙白的纽扣，用蓝线缝成叉', en: 'Ivory buttons for eyes, crossed over in blue thread' } },
    { plate: 'rabbit-bow', note: { ja: '首にはサテンのリボン。ロゴの布と同じ青', zh: '脖子上是缎面蝴蝶结，和标志的底布同一种蓝', en: 'A satin bow, in the same blue as the logo’s cloth' } },
    { plate: 'rabbit-mend', note: { ja: '背中の縫い目は、まだ途中。針も刺さったまま', zh: '背后的缝线还没缝完，针也还别在上面', en: 'The seam on its back isn’t finished, and the needle is still in' } },
  ],
  /** 使っている色。絵と同じ色なので、配色を替えても変わらない */
  colours: [
    { tone: '#33353f', name: { ja: '毛', zh: '短绒', en: 'Fur' } },
    { tone: '#f1e9d8', name: { ja: 'ボタン', zh: '纽扣', en: 'Buttons' } },
    { tone: '#3d7df0', name: { ja: 'リボン', zh: '缎带', en: 'Ribbon' } },
    { tone: '#26409a', name: { ja: '糸', zh: '缝线', en: 'Thread' } },
  ],
} as const;
