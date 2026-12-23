import type { LocalizedText as Text } from '../interface-copy';

/* ------------------------------------------------------------------
 * 詳しい自己紹介（段落ごとに見出しと本文）
 * ------------------------------------------------------------------ */

export interface IntroSection {
  heading: Text;
  body: Text;
}

/** トップページの自己紹介カードに表示する短い要約 */
export const INTRO_CARD_SUMMARY: Text = {
  ja: 'ゲームプランナー志望です。思いついたことは、まず小さく作って遊んでみます。',
  zh: '想做游戏策划。有了点子，就先做个小东西出来玩玩看。',
  en: 'I want to be a game designer. When I get an idea, I make something small and play it.',
};

export const INTRO_SECTIONS: IntroSection[] = [
  {
    heading: { ja: 'はじめまして', zh: '你好', en: 'Hello' },
    body: {
      ja: 'Soraです。日本の専門学校でゲーム制作を勉強していて、ゲームプランナーを目指しています。チームでUnityのゲームを作りながら、自分で使うツールも作っています。',
      zh: '我是 Sora，在日本的专门学校读游戏制作，以后想做游戏策划。现在和团队一起用 Unity 做游戏，自己要用的小工具也会自己写。',
      en: 'I’m Sora. I study game development at a college in Japan and want to be a game designer. I’m making a Unity game with a team, and I also build small tools for my own use.',
    },
  },
  {
    heading: { ja: '制作を始めたきっかけ', zh: '为什么开始做游戏', en: 'Why I make games' },
    body: {
      ja: 'コロナ禍で先が見えなかったころ、ゲームにずいぶん助けられました。それで、今度は自分が作る側になって、だれかの支えになるものを作りたいと思いました。',
      zh: '疫情那阵子，不知道以后会怎么样，是游戏陪我撑过来的。所以我也想自己做游戏，希望能帮到同样处境的人。',
      en: 'During the pandemic, when I had no idea what came next, games got me through. That made me want to make games myself, ones that might help someone in the same way.',
    },
  },
  {
    heading: { ja: 'ゲームの作り方', zh: '平时怎么做游戏', en: 'How I work' },
    body: {
      ja: '口で説明してもうまく伝わらないことが多いので、先に動くものを作って見せます。みんなで触ってみて、おかしいところを直します。確認に使うツールがなければ、自分で作ります。',
      zh: '光靠嘴说，很多时候讲不清楚，所以我会先做个能动的版本给大家看。一起玩一玩，哪里不对就改哪里。缺检查用的工具，就自己做一个。',
      en: 'Explaining things in words often doesn’t work, so I build something that runs and show it. We play it together and fix what feels wrong. If I need a tool to check something, I make it.',
    },
  },
  {
    heading: { ja: 'よく考えていること', zh: '想得最多的事', en: 'What I think about most' },
    body: {
      ja: '主にバトルとレベルです。バトルでは、いつ攻めていつ引くかを、プレイヤーが迷って選べるようにしたいと思っています。レベルは箱だけの仮ステージを歩きながら、ジャンプが届くか、行き先が見えるかを確かめて作ります。',
      zh: '主要是战斗和关卡。做战斗时，我希望玩家会认真去想，什么时候该上、什么时候该退。做关卡时，先用方块搭个简单的场景，自己在里面走，看跳不跳得到、看不看得见要去的地方。',
      en: 'Mostly combat and levels. In combat, I want players to really think about when to attack and when to back off. For levels, I build a rough stage out of blocks and walk through it, checking whether the jumps reach and whether you can see where to go.',
    },
  },
];

/** 自己紹介ページの基本情報の横に置く本人の写真の説明（画像は assets/photos/profile-fuji.webp） */
export const PROFILE_PHOTO_CAPTION: Text = {
  ja: '富士山で迎えたご来光',
  zh: '在富士山上迎来的日出',
  en: 'Sunrise on Mt. Fuji',
};
