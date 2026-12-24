import type { ChapterId } from '../../lib/omote';
import type { LocalizedText } from '../interface-copy';

/**
 * 割れて暗くなったあとの、表版の章の前置き（明かりがある間は、里版と同じ前置きを出す。hooks/useSurfaceWords.ts）。何の章かは里版と同じように分かるようにして、最後の一文だけ、だれかがいなくなった後の話にする。
 * 最後の一文は、一度読んで離れ、また戻ってくるたびに、目を離したすきに次へ書き換わる（components/omote/ShiftingLead.tsx）。█ は、はじめて画面に見えたときに、字が化けてから塗りつぶされる。
 */
export const CHAPTER_LEADS: Record<ChapterId, { intro: LocalizedText; last: LocalizedText[] }> = {
  about: {
    intro: {
      ja: '専門学校でゲーム制作を学び、チームでUnityのゲームを作っていました。いつも考えていたのは、バトルとレベルのこと。',
      zh: '在专门学校读游戏制作，跟团队一起用 Unity 做游戏，每天都在想战斗和关卡。',
      en: 'Studied game development, made a Unity game with a team, and was always thinking about combat and levels. ',
    },
    last: [
      {
        ja: '最後に██に会ったのがいつなのか、だれも思い出せません。',
        zh: '可是问起最后一次见到██是哪天，没有一个人想得起来。',
        en: 'Ask when anyone last met ███, and no one can remember.',
      },
      {
        ja: 'さっきここを読んでいた人のことなら、よく覚えています。',
        zh: '不过刚才在这里看字的人，倒是记得很清楚。',
        en: 'But the one who was reading here a moment ago, we remember very well.',
      },
      {
        ja: 'いまは、画面の前のあなたのことを考えています。',
        zh: '现在想的，是屏幕前面的你。',
        en: 'Now it is you, in front of the screen, that we think about.',
      },
    ],
  },
  works: {
    intro: {
      ja: 'ゲームの企画書と、自分で作ったツールです。どれも、置いてあった場所から動かしていません。',
      zh: '做过的游戏企划，还有自己写的工具。都放在原来的位置。',
      en: 'Game proposals, and tools made by hand. Nothing has been moved. ',
    },
    last: [
      {
        ja: '動かしても、朝には戻っているので。',
        zh: '动过也没用，到了早上又会回去。',
        en: 'When we do move something, it is back in its place by morning.',
      },
      {
        ja: 'あなたが下を見ているあいだに、██が動きました。',
        zh: '你去看下面的时候，██动了。',
        en: 'While you were looking further down, ███ moved.',
      },
      {
        ja: 'もう一度見に来ることは、分かっていました。',
        zh: '早就知道你会回来再看一遍。',
        en: 'We knew you would come back to look again.',
      },
    ],
  },
  analysis: {
    intro: {
      ja: '遊んだゲームを、一本ずつ調べて書いた記録です。途中から鍵がかかっています。',
      zh: '玩过的游戏，一个一个拆开来写的记录。后面的几篇被锁起来了。',
      en: 'Notes on games, taken apart one at a time. The later ones are locked. ',
    },
    last: [
      {
        ja: 'だれがかけたのか、鍵がどこにあるのか、だれも知りません。',
        zh: '是谁锁的，钥匙在哪里，没有人知道。',
        en: 'No one knows who locked them, or where the key is.',
      },
      {
        ja: 'さっき、あなたが離れたあと、中から██が出てきました。',
        zh: '刚才你走开以后，██从里面出来了。',
        en: 'After you left just now, ███ came out.',
      },
      {
        ja: 'いま、中からあなたのことを書いている音がします。',
        zh: '现在里面有写字的声音，写的是你。',
        en: 'You can hear writing from inside now. It is about you.',
      },
    ],
  },
  contact: {
    intro: {
      ja: '作品や採用のご連絡は、下のメールアドレスまでお願いします。返事は来ます。',
      zh: '关于作品和招聘，请写信到下面的邮箱。会有回信的。',
      en: 'For my work or for hiring, please write to the address below. You will get a reply. ',
    },
    last: [
      {
        ja: 'だれが書いているのかは、聞かないでください。',
        zh: '至于是谁写的，请不要问。',
        en: 'Please do not ask who wrote it.',
      },
      {
        ja: 'あなたへの返事は、もう██が書きました。',
        zh: '给你的回信，██已经写好了。',
        en: '███ has already written the reply to you.',
      },
    ],
  },
};
