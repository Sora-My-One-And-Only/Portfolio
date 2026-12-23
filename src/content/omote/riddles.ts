import type { Locale } from '../interface-copy';

/** 「知りたい」と答えた人に出す、4 つの謎。lib/omote.ts の SIGNS と同じ順で、隠れた文字の場所を 1 つずつ指す */
interface Riddles {
  title: string;
  lines: readonly [string, string, string, string];
  order: string;
}

export const RIDDLES: Record<Locale, Riddles> = {
  ja: {
    title: 'わたしの名前を、さがして。',
    lines: [
      'ずっと、あなたを見ている。ふるえた瞬間だけ、左の目が、ほんとうのことを言う。',
      '尋ね人の紙の前で、明かりが消えるまで待っていて。赤くさまよっているのは、わたしの名前のかけら。',
      '報告は、何枚も続く。一枚だけ、最初の文字が、あなたに背を向けている。',
      '連絡したいなら、章の名前を見て。一文字だけ、逆さに吊られている。',
    ],
    order: '上から順に読むと、わたしの名前になる。',
  },
  zh: {
    title: '去找我的名字。',
    lines: [
      '我一直在看着你。只有发抖的那一瞬间，左边的眼睛会说实话。',
      '去那张寻人启事前面待着，一直待到灯灭。那些飘来飘去的红色，是我名字的碎片。',
      '报告一份接着一份。有一份，开头的字母背对着你。',
      '想要联系的话，先看看章节的名字。有一个字母，是倒吊着的。',
    ],
    order: '从第一句到第四句，连起来就是我的名字。',
  },
  en: {
    title: 'Find my name.',
    lines: [
      'I am always watching you. Only in the moment I shudder does my left eye tell the truth.',
      'Stay with the missing person notice until the light goes out. The red things drifting there are pieces of my name.',
      'The reports go on and on. In one of them, the first letter has turned its back on you.',
      'If you want to make contact, read the name of the chapter. One letter is hanging upside down.',
    ],
    order: 'Read them from first to last, and you have my name.',
  },
};
