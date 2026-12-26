import type { Locale } from '../interface-copy';

/** リーグ・オブ・レジェンドの世界だけの言葉。隠してある物（彩蛋）の名前（読み上げと、Tab で選んだとき用） */
export const RIFT_WORDS: Record<Locale, Record<'ground' | 'bush' | 'snow' | 'chat' | 'hush', string>> = {
  ja: { ground: '広場の地面', bush: '背の高い草むら', snow: 'まるまるとした雪うさぎ', chat: 'チームのチャット', hush: '合図の出しすぎです。少し休んでください。' },
  zh: { ground: '广场的地面', bush: '高高的草丛', snow: '圆滚滚的雪兔', chat: '队伍聊天', hush: '信号发得太快了，先歇一会儿。' },
  en: { ground: 'The plaza floor', bush: 'Tall grass', snow: 'A very round snow rabbit', chat: 'Team chat', hush: 'Too many pings. Take a breath.' },
};

/** 地面を押しすぎたときに、仲間がチャットで言うこと。[名前, 言葉] の組が 1 回分で、押しすぎるたびに、次の組になる */
export const TEAM_CHAT: Record<Locale, readonly (readonly [string, string])[][]> = {
  ja: [
    [['にんじん命', '？'], ['森のもふもふ', '？？'], ['草むら在住', 'そこ、何もないぞ'], ['にんじん命', '？']],
    [['森のもふもふ', '今向かってるから落ち着いて'], ['ついてくるサポ', '？'], ['草むら在住', '隠れてるのがバレるだろ']],
    [['ついてくるサポ', 'その床、気に入ったの？'], ['にんじん命', '床もかわいそう'], ['森のもふもふ', '？']],
    [['草むら在住', 'うちの猫がマウスで遊んでる説'], ['ついてくるサポ', 'かわいい'], ['にんじん命', 'かわいいなら許す']],
  ],
  zh: [
    [['萝卜本命', '？'], ['野区毛团', '？？'], ['常驻草丛', '那儿什么都没有'], ['萝卜本命', '？']],
    [['野区毛团', '别点了，我在路上了'], ['跟着你的辅助', '？'], ['常驻草丛', '我本来藏得好好的']],
    [['跟着你的辅助', '这块地砖得罪你了？'], ['萝卜本命', '地砖：？'], ['野区毛团', '？']],
    [['常驻草丛', '是不是猫在玩他的鼠标'], ['跟着你的辅助', '那没事了'], ['萝卜本命', '猫猫随便点']],
  ],
  en: [
    [['carrot or ff', '?'], ['jungle fluff', '??'], ['lives in bush', 'nothing there'], ['carrot or ff', '?']],
    [['jungle fluff', 'omw, chill'], ['your support', '?'], ['lives in bush', 'i was HIDING']],
    [['your support', 'what did that tile do to you'], ['carrot or ff', 'justice for the tile'], ['jungle fluff', '?']],
    [['lives in bush', 'pretty sure a cat got the mouse'], ['your support', 'aww'], ['carrot or ff', 'cat can ping all it wants']],
  ],
};
