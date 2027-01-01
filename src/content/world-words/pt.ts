import type { Locale } from '../interface-copy';

/** P.T. の世界だけの言葉。ドアを開けても、また同じ廊下に出る。変わっているのは、見ていなかったところだけ、という話 */
const ja = {
  tagline: ['ドアを開けても、', 'また同じ廊下。'], after: ['変わっているのは、', 'あなたが見ていなかったところだけ。'],
  home: '表紙へ', photos: '作品を選ぶ', numbers: '記事を選ぶ', read: '記事を読む',
  eggs: { lamp: '揺れている吊り灯り', bag: '棚の上の紙袋', clock: 'ラジオの時計', gap: '少しだけ開いた戸', photo: '家族写真', phone: '外れたままの受話器', dark: '廊下の暗がり', door: 'うさぎの形の戸' },
  shadow: '……わたしの影じゃ、ないよ。', empty: '……だれも入ってないよ。', midnight: '一瞬、明日になったのにね。', busy: '入ってます。', next: 'ちょっと、となりの額まで。', hello: 'もしもし。……うん、まだ廊下。', bright: '……まぶしい。', bye: 'いってらっしゃい。',
};
type Words = typeof ja;
export type PtWord = 'shadow' | 'empty' | 'midnight' | 'busy' | 'next' | 'hello' | 'bright' | 'bye';
export const PT_WORDS: Record<Locale, Words> = {
  ja,
  zh: {
    tagline: ['推开门，', '还是同一条走廊。'], after: ['变的，', '只有你没看着的那一点点。'],
    home: '回到封面', photos: '选择作品', numbers: '选择文章', read: '阅读文章',
    eggs: { lamp: '晃着的吊灯', bag: '桌上的纸袋', clock: '收音机上的时钟', gap: '开了一条缝的门', photo: '全家福', phone: '没挂好的听筒', dark: '走廊的暗处', door: '兔子形状的门' },
    shadow: '……那不是我的影子哦。', empty: '……里面没有人。', midnight: '刚才明明已经是明天了。', busy: '有人。', next: '我去隔壁那张待一会儿。', hello: '喂。……嗯，还在走廊里。', bright: '……好晃眼。', bye: '路上小心。',
  },
  en: {
    tagline: ['Open the door, and it’s', 'the same hallway again.'], after: ['Only what you weren’t looking at', 'has changed.'],
    home: 'Back to the cover', photos: 'Choose a work', numbers: 'Choose an article', read: 'Read article',
    eggs: { lamp: 'A lamp that sways', bag: 'A paper bag on the table', clock: 'The clock on the radio', gap: 'A door left ajar', photo: 'A family photograph', phone: 'A phone off the hook', dark: 'A dark spot in the hallway', door: 'The rabbit-shaped door' },
    shadow: '…That isn’t my shadow.', empty: '…There’s nobody in here.', midnight: 'It was tomorrow for a second there.', busy: 'Occupied.', next: 'Just popping into the next frame.', hello: 'Hello? …Yeah. Still in the hallway.', bright: '…Too bright.', bye: 'Take care out there.',
  },
};
