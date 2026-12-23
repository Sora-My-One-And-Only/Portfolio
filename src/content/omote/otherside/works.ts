import type { Locale, LocalizedText as Text } from '../../interface-copy';
import type { OtherWords } from './index';

interface OtherWork {
  title: Text;
  lead: Text;
  intent: Text;
  /** 主なシステムの箇条書き。数と順番は content/works/ と同じ */
  mechanics: Text[];
}

/** 作品ページの、もうひとつの文章（キーは作品の id） */
export const OTHER_WORKS: Record<string, OtherWork> = {
  'arcane-chronicle': {
    title: { ja: '唱え終わっていない呪文', zh: '没有念完的咒语', en: 'The Unfinished Chant' },
    lead: {
      ja: 'マイクに向かって呪文を唱えるゲームです。長く唱えるほど、近くまで来ます。',
      zh: '对着麦克风念咒语的游戏。念得越久，它就离你越近。',
      en: 'A game where you chant into a microphone. The longer you chant, the closer it comes.',
    },
    intent: {
      ja: '毎晩、マイクに向かって唱えていました。ある夜、途中でやめたのに、部屋のどこかで、だれかが続きを唱えていました。録音を聞き直すと、声は最初から二人分ありました。',
      zh: '每天晚上都对着麦克风念。有一晚念到一半停了下来，房间里却还有人接着往下念。回头去听录音，从一开始就有两个人的声音。',
      en: 'The chanting went on every night. One night it stopped halfway, and someone else in the room carried on. On the recording, there had been two voices from the start.',
    },
    mechanics: [
      { ja: '一節目を唱えると、部屋の明かりが少し暗くなる。', zh: '念第一段的时候，房间的灯会暗一下。', en: 'At the first line, the lights in the room dim a little.' },
      { ja: '二節目を唱えると、廊下の足音がドアの前で止まる。', zh: '念第二段的时候，走廊里的脚步声会停在门口。', en: 'At the second line, the footsteps in the hallway stop at your door.' },
      { ja: '三節目を唱えているあいだは、振り返らないこと。', zh: '念第三段的时候，请不要回头。', en: 'During the third line, do not turn around.' },
      { ja: 'マイクを抜いても、録音中のランプは消えない。', zh: '麦克风拔掉以后，录音的灯还亮着。', en: 'Unplug the microphone, and the recording light stays on.' },
      { ja: '最後の一節は、だれも唱え終えていない。書いた人も、そこで止まっている。', zh: '最后一段，没有人念完过。写它的人，也停在了那里。', en: 'No one has ever finished the last line. The one who wrote it stopped there too.' },
    ],
  },
  sunderplate: {
    title: { ja: 'まだ立っている相手', zh: '一直没有倒下的对手', en: 'The One Still Standing' },
    lead: {
      ja: '一対一で戦うゲームです。相手を動かしているのがだれなのか、まだ分かっていません。',
      zh: '一对一的决斗。操作对手的人是谁，到现在也没有人知道。',
      en: 'A one-on-one duel. We still do not know who is controlling the other side.',
    },
    intent: {
      ja: 'コントローラーは一つしかつないでいないのに、相手が勝手に動きだしました。何度倒しても、次はこちらの手を覚えています。電源を切ったあとも、暗い画面の中に立っていました。',
      zh: '明明只接了一个手柄，对手却自己动了起来。不管打倒多少次，下一次它都记得你的打法。关掉电源以后，它还站在黑掉的屏幕里。',
      en: 'Only one controller was plugged in, but the opponent began to move. Each time it falls, it remembers how you fought. After the power was cut, it was still standing there in the black screen.',
    },
    mechanics: [
      { ja: 'こちらの剣ではなく、画面の前の手を見ている。', zh: '它看的不是你的剑，是你放在手柄上的手。', en: 'It does not watch your sword. It watches your hands.' },
      { ja: '鎧が砕けても、中にはだれも入っていない。それでも、まだ動く。', zh: '铠甲碎掉以后，里面没有人。可是它还在动。', en: 'When the armor breaks, there is no one inside. It keeps moving anyway.' },
      { ja: '盾を構えているあいだ、相手はいつまでも待っている。腕が疲れるのを知っている。', zh: '你一直举着盾，它就一直等。它知道你的手会累。', en: 'As long as you hold up the shield, it waits. It knows your arm will get tired.' },
    ],
  },
  'destiny-breaker': {
    title: { ja: 'だれも勝っていない賭け', zh: '从来没有人赢过的赌局', en: 'The Bet No One Has Won' },
    lead: {
      ja: '神さまと賭けをするゲームです。何を賭けたのかは、負けたあとに教えてもらえます。',
      zh: '和神打赌的游戏。赌的是什么，输了以后才会告诉你。',
      en: 'A game where you bet against gods. You find out what you wagered after you lose.',
    },
    intent: {
      ja: '何百回振っても、同じ目が出ました。サイコロを替えても、同じでした。ある朝、だれも振っていないのに、机の上でその目が出ていました。',
      zh: '骰子掷了几百次，每次都是同一个数。换了骰子，也还是一样。有一天早上，没有人掷过，桌上的骰子却已经是那个数了。',
      en: 'Hundreds of rolls, always the same number. A new die gave the same one. Then one morning, before anyone had touched it, the die on the desk already showed it.',
    },
    mechanics: [
      { ja: 'よけた弾は、あなたの後ろにいる人に当たっている。', zh: '你躲开的子弹，都打在了你身后的人身上。', en: 'Every bullet you dodge hits the person behind you.' },
      { ja: '一枚だけ、だれも描いていない札がある。それなのに、毎回かならず引く。', zh: '有一张牌，谁都没有画过。可是每一局都会抽到它。', en: 'There is one card nobody drew for the game. You are dealt it every time.' },
      { ja: '札に描かれた人の顔が、少しずつ、遊んでいる人に似てくる。', zh: '牌上的人，那张脸一天比一天更像正在玩的人。', en: 'The face on the card looks a little more like the player every day.' },
    ],
  },
};

export const workOtherWords = (id: string, locale: Locale): OtherWords => {
  const work = OTHER_WORKS[id];
  if (!work) return {};
  return {
    title: work.title[locale],
    lead: work.lead[locale],
    intent: work.intent[locale],
    ...Object.fromEntries(work.mechanics.map((text, i) => [`mechanic-${i}`, text[locale]])),
  };
};
