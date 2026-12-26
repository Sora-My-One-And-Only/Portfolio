import type { Locale } from '../interface-copy';

/** 節奏医生の世界だけの言葉。台詞は、どれも、場面の中のうさぎの声 */
const ja = {
  tagline: '七つめで、押す。それだけの仕事。', home: '表紙へ戻る', bench: '診察を待つうさぎたち', rack: '灯箱にかかった写真', read: '記事を読む',
  eggs: { sleeve: 'ぼたんを押している、長い耳の袖', locker: '診察室の戸棚', bell: '壁の赤いぼたん', bug: '写真の隅についた、小さな虫', coffee: 'カウンターの一杯', intern: '画面の右の端から出ている耳' },
  dressed: 'これも似合う。', awake: '拙者、まだ眠れぬ。', home2: 'ただいま。', visit: '面会時間は、終わりです。', third: 'これで、三杯目。', snore: '……ぐう。', unseen: '見なかったことにして。',
};
type Words = typeof ja;
export type DoctorWord = Exclude<{ [K in keyof Words]: Words[K] extends string ? K : never }[keyof Words], undefined>;
export const DOCTOR_WORDS: Record<Locale, Words> = {
  ja,
  zh: {
    tagline: '数到七，按下去。工作就这么简单。', home: '回到封面', bench: '等着叫号的兔子们', rack: '灯箱上挂着的片子', read: '看这篇',
    eggs: { sleeve: '按着按钮的长耳朵的袖子', locker: '诊室里的储物柜', bell: '墙上的红按钮', bug: '片子角落里的小虫', coffee: '吧台上的一杯咖啡', intern: '从画面右边伸出来的耳朵' },
    dressed: '这件也合适。', awake: '在下，还是睡不着。', home2: '我回来了。', visit: '探视时间结束了。', third: '这是第三杯。', snore: '……呼。', unseen: '当作没看见我吧。',
  },
  en: {
    tagline: 'Count to seven, then press. That’s the whole job.', home: 'Back to the cover', bench: 'Rabbits waiting to be called', rack: 'Films on the light box', read: 'Read it',
    eggs: { sleeve: 'The sleeve on the long ear pressing the button', locker: 'The cabinet in the office', bell: 'The red button on the wall', bug: 'A tiny bug in the corner of a film', coffee: 'The cup on the counter', intern: 'The ear reaching in from the right edge' },
    dressed: 'This one suits me too.', awake: 'I still cannot sleep.', home2: 'I’m back.', visit: 'Visiting hours are over.', third: 'That’s my third cup.', snore: '…zzz.', unseen: 'You didn’t see me.',
  },
};
