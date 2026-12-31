import type { Locale } from '../interface-copy';

const ja = {
  tagline: 'だれも、その箱が動くところを見ていない。', home: '表紙へ戻る', read: '記事を読む', cargoes: '運ぶ荷物', cast: '上映する記事',
  eggs: { box: '崖の上の段ボール箱', decoy: '地面の小さな包み', lift: '荷物のわきの段ボール箱', pup: '映画を見ている子犬', cigar: 'にんじんの葉巻', goat: '手紙を見ているやぎ', drop: '目じるしの発煙筒' },
  just: '……ただの箱だ。', peek: '……行ったか。', escape: '待て、もどってこい。', cargo: '荷物じゃない、荷物じゃ――', returned: '……返品された。', howl: 'アオーン！', good: 'いい子だ。', time: '一服するか。', dawn: '……もう朝か。', eat: '……おい。手紙は、食べものじゃない。', bleat: 'めえ。', thud: 'ゴン。', inside: '……やっぱり、この中がいい。',
};
type Words = typeof ja;
export type MgsWord = Exclude<{ [K in keyof Words]: Words[K] extends string ? K : never }[keyof Words], undefined>;
const zh: Words = {
  tagline: '谁也没看见，那只箱子动过。', home: '回到封面', read: '阅读文章', cargoes: '要运走的货', cast: '放映的文章',
  eggs: { box: '崖边的纸箱', decoy: '地上的小包裹', lift: '货箱旁边的纸箱', pup: '看电影的小狗', cigar: '胡萝卜雪茄', goat: '盯着信的山羊', drop: '标记用的烟雾筒' },
  just: '……只是个箱子。', peek: '……走了吗？', escape: '等等，回来。', cargo: '我不是货，我不是——', returned: '……被退货了。', howl: '嗷呜——！', good: '好孩子。', time: '歇一根。', dawn: '……天都亮了？', eat: '……喂，信不能吃。', bleat: '咩。', thud: '咚。', inside: '……还是里面舒服。',
};
const en: Words = {
  tagline: 'Nobody ever saw that box move.', home: 'Back to the cover', read: 'Read the article', cargoes: 'Cargo to pick up', cast: 'Articles on show',
  eggs: { box: 'The cardboard box on the ridge', decoy: 'A small bundle on the ground', lift: 'The cardboard box beside the cargo', pup: 'The puppy watching the film', cigar: 'The carrot cigar', goat: 'The goat eyeing the letter', drop: 'The smoke marker' },
  just: '...Just a box.', peek: '...Is it gone?', escape: 'Wait. Come back.', cargo: "I'm not cargo, I'm not—", returned: '...Returned to sender.', howl: 'Awoooo!', good: 'Good dog.', time: 'Time for a break.', dawn: '...Morning already?', eat: '...Hey. Letters are not food.', bleat: 'Meh-eh-eh.', thud: 'Thunk.', inside: '...Better in here.',
};
export const MGS_WORDS: Record<Locale, Words> = { ja, zh, en };
