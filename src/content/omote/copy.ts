import type { Locale } from '../interface-copy';

/** 表版の画面の文言（うさぎの台詞は rabbit.ts） */
export interface OmoteCopy {
  siteTitle: (name: string) => string;
  sound: string;
  volume: string;
  mute: string;
  unmute: string;
  giveUp: string;
  inputLabel: string;
  submit: string;
  skip: string;
  /** 作品のカードを開くボタン */
  openWork: string;
  /** 企画書を読める作品の目印 */
  proposal: string;
  /** 話が終わって、本文へ進めるようになったとき */
  scrollDown: string;
  /** 名前を探している間の、ページの終わり */
  awaiting: string;
  goInput: string;
  /** 明かりがある間の、鍵のかかった項目の札 */
  locked: string;
  /** 作品の章の前置き。表版には、鍵のかかった制作ツールも並ぶので、いつものサイトの前置き（企画だけ）は使わない */
  worksLead: string;
  /** 最後の問いかけ */
  askReal: string;
  real: string;
  notReal: string;
  askKnow: string;
  /** 悪夢から抜け出そうとするボタン */
  closeEyes: string;
  wantToKnow: string;
  noThanks: string;
  /** 割れて暗くなったあとの、鍵のかかった項目の札 */
  sealed: string;
  sealedNote: string;
}

export const OMOTE_COPY: Record<Locale, OmoteCopy> = {
  ja: {
    siteTitle: (name) => `${name}のホームページ`,
    sound: '音',
    volume: '音量',
    mute: '消す',
    unmute: '出す',
    giveUp: '探すのをやめて、最初からにする',
    inputLabel: 'うさぎの名前（4 文字）',
    submit: 'うさぎを呼ぶ',
    skip: '話をとばす',
    openWork: '中を見てみる',
    proposal: '企画書は残っています',
    scrollDown: '下へスクロールできます',
    awaiting: '上で、待ってるね。',
    goInput: 'うさぎのところへ戻る',
    locked: '非公開',
    worksLead: 'これまでに考えたゲームの企画と、自分で作ったツールです。',
    askReal: 'あなたが見たものは、ほんとうに真実ですか？',
    real: '真実',
    notReal: '真実ではない',
    askKnow: 'ほんとうのわたしを、知りたいですか？',
    closeEyes: '目を閉じる',
    wantToKnow: '知りたい',
    noThanks: '知りたくない',
    sealed: '閲覧禁止',
    sealedNote: '名前が戻るまで開示できません。',
  },
  zh: {
    siteTitle: (name) => `${name}的个人主页`,
    sound: '声音',
    volume: '音量',
    mute: '关闭',
    unmute: '打开',
    giveUp: '不找了，从头再来',
    inputLabel: '兔子的名字（4 个字母）',
    submit: '叫兔子一声',
    skip: '跳过对话',
    openWork: '进去看看',
    proposal: '企划书还在',
    scrollDown: '可以向下翻了',
    awaiting: '我在上面等你。',
    goInput: '回到兔子那里',
    locked: '未公开',
    worksLead: '做过的游戏企划，还有自己写的小工具。',
    askReal: '你看到的，真的是真实的吗？',
    real: '真实',
    notReal: '不真实',
    askKnow: '你想了解真实的我吗？',
    closeEyes: '闭上眼睛',
    wantToKnow: '想',
    noThanks: '不想',
    sealed: '禁止查阅',
    sealedNote: '名字恢复之前不予公开。',
  },
  en: {
    siteTitle: (name) => `${name}'s Home Page`,
    sound: 'Sound',
    volume: 'Volume',
    mute: 'Mute',
    unmute: 'Unmute',
    giveUp: 'Stop looking and start over',
    inputLabel: "The rabbit's name (4 letters)",
    submit: 'Call the rabbit',
    skip: 'Skip',
    openWork: 'Look inside',
    proposal: 'Proposal remains',
    scrollDown: 'You can scroll down now',
    awaiting: 'I am waiting at the top.',
    goInput: 'Go back to the rabbit',
    locked: 'Not public',
    worksLead: "Games I've planned so far, and tools I made for myself.",
    askReal: 'Is what you saw really the truth?',
    real: 'It is',
    notReal: 'It is not',
    askKnow: 'Do you want to know the real me?',
    closeEyes: 'Close your eyes',
    wantToKnow: 'I do',
    noThanks: "I don't",
    sealed: 'FORBIDDEN',
    sealedNote: 'Withheld until the name returns.',
  },
};
