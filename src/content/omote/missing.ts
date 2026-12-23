import type { LocalizedText as Text } from '../interface-copy';
import type { IntroSection } from '../profile/introduction';
import type { Trait } from '../profile/traits';

/**
 * 表版の自己紹介ページの文言。画面は里版の「プロフィール」と同じで、文章だけが「尋ね人」になっている。
 * 氏名・学校・志望職種・連絡先は、応募先に見てもらうため里版と同じものを出す。
 */
export const MISSING_COPY: {
  basic: Text;
  photo: Text;
  since: Text;
  lastSeen: Text;
  /** 読み終えて、もう一度開いた人が見る「最後に立っていた場所」 */
  here: Text;
  interestNote: Text;
  features: Text;
  cautions: Text;
} = {
  basic: { ja: '見つからない人', zh: '找不到的那个人', en: 'The one we cannot find' },
  photo: { ja: '本人の写真', zh: '本人照片', en: 'Photo of the missing person' },
  since: { ja: '返事がなくなった日', zh: '不再回话的那天', en: 'The day the replies stopped' },
  lastSeen: { ja: '最後に立っていた場所', zh: '最后站着的地方', en: 'Where this person last stood' },
  here: { ja: 'この画面の前', zh: '这块屏幕前面', en: 'In front of this screen' },
  interestNote: {
    ja: '山や旅先で見かけた、という話が今もあります。みんな、後ろ姿だったと言います。',
    zh: '直到现在，还有人说在山上、在旅途中见过。每个人都说，看到的是背影。',
    en: 'People still say they saw this person on a mountain, or on a trip. All of them say it was from behind.',
  },
  features: { ja: '見分けかた', zh: '怎么认出这个人', en: 'How to tell it is this person' },
  cautions: { ja: 'まだ分からないこと', zh: '到现在也不明白的事', en: 'What we still do not understand' },
};

export const MISSING_SECTIONS: IntroSection[] = [
  {
    heading: { ja: 'この人を見ませんでしたか', zh: '你见过这个人吗', en: 'Have you seen this person?' },
    body: {
      ja: '日本の専門学校でゲーム制作を学ぶ学生です。ゲームプランナーになりたいと話していました。ある日から、だれも姿を見ていません。それなのに、新しいものだけは、いまも増えています。',
      zh: '在日本的专门学校读游戏制作，说过想成为游戏策划。从某一天起，就再也没有人见过了。可是，新做的东西，现在还在一件一件变多。',
      en: 'A student of game development at a college in Japan, who wanted to become a game designer. Since a certain day, no one has seen this person. And yet, new work keeps appearing.',
    },
  },
  {
    heading: { ja: 'あの日の夜', zh: '那天晚上', en: 'That night' },
    body: {
      ja: '最後に見た人によると、Unityでゲームを作っていたそうです。画面はついたままで、作りかけのゲームも動いていました。椅子にだけ、だれもいませんでした。さわると、まだ温かかったそうです。',
      zh: '据最后见到的人说，当时正在用 Unity 做游戏。屏幕还亮着，做到一半的游戏也还在运行，只有椅子上没有人。摸上去，还是温的。',
      en: 'The last witness says this person was making a game in Unity. The screen was still on and the unfinished game was still running. Only the chair was empty. It was still warm.',
    },
  },
  {
    heading: { ja: 'いなくなる前', zh: '还在的时候', en: 'Before' },
    body: {
      ja: '口で説明するより先に、動くものを作って見せる人でした。足りない道具があると、自分で作っていました。バトルとレベルの話になると、止まりませんでした。夜になると、いまも聞こえることがあります。',
      zh: '比起用嘴解释，更喜欢先做个能动的东西给人看。缺工具的时候，就自己写一个。一聊到战斗和关卡，就停不下来。到了夜里，现在有时还能听见。',
      en: 'Preferred to build something that moves rather than explain it. When a tool was missing, made one. Could never stop talking about combat and levels. Some nights, you can still hear it.',
    },
  },
  {
    heading: { ja: 'もし、見つけたら', zh: '如果你见到了', en: 'If you find this person' },
    body: {
      ja: '大きな声で呼ばないでください。まず、いま何を作っているのか聞いてください。うれしそうに話しはじめたら、本人です。上のメールアドレスまでお知らせください。返事がなければ、もう一度は聞かないでください。',
      zh: '请不要大声喊。先问一句，最近在做什么游戏。如果高兴地说个不停，那就是本人，请通过上面的邮箱告诉我们。如果没有回答，请不要问第二遍。',
      en: 'Please do not shout. Ask first what game is being made these days. If the answer comes happily and does not end, it is the right person. Let us know at the email address above. If there is no answer, do not ask twice.',
    },
  },
];

export const MISSING_FEATURES: Trait[] = [
  {
    title: { ja: 'よく立ち止まる', zh: '经常停下来', en: 'Often stops walking' },
    body: {
      ja: '気になるものを見つけると、なぜおもしろいのかを考えはじめて、動かなくなります。',
      zh: '看到在意的东西，就会开始想“为什么有意思”，然后站着不动。',
      en: 'On finding something interesting, starts wondering why, and stops moving.',
    },
  },
  {
    title: { ja: '呼んでも気づかない', zh: '叫了也听不见', en: 'Does not hear you' },
    body: {
      ja: '何かを作っているあいだは、名前を呼んでも返事がないことがあります。',
      zh: '在做东西的时候，叫名字也不一定会有回应。',
      en: 'While making something, may not answer even when called by name.',
    },
  },
  {
    title: { ja: '待っていられない', zh: '不太会等', en: 'Does not wait' },
    body: {
      ja: '行きづまると、だれかに言われる前に、自分で試しに行ってしまいます。',
      zh: '卡住的时候，不等别人开口，就自己先去试了。',
      en: 'When stuck, goes off to try something before anyone says a word.',
    },
  },
  {
    title: { ja: '景色を長く見る', zh: '看风景会看很久', en: 'Watches the scenery' },
    body: {
      ja: 'いい景色やいい物語の前では、しばらく帰ってきません。',
      zh: '遇到好看的风景、好的故事，会很久都不回来。',
      en: 'In front of a good view or a good story, does not come back for a while.',
    },
  },
];

export const MISSING_UNKNOWNS: Trait[] = [
  {
    title: { ja: 'もうひとつの名前', zh: '另一个名字', en: 'The other name' },
    body: {
      ja: '別の名前も使っていたようです。どこに書いてあっても、そこだけ読めなくなっています。',
      zh: '似乎还用过另一个名字。可是无论写在哪里，只有那一处读不出来。',
      en: 'It seems there was another name. Wherever it is written, that part alone cannot be read.',
    },
  },
  {
    title: { ja: '写真を撮った人', zh: '拍照片的人', en: 'Who took the photo' },
    body: {
      ja: '最後に残っていた一枚です。目のところは、見つけたときから黒くなっていました。',
      zh: '这是留下来的最后一张。眼睛那里，发现的时候就已经是黑的了。',
      en: 'It is the last one left. The eyes were already black when it was found.',
    },
  },
  {
    title: { ja: '一緒に歩いていた人', zh: '走在一起的人', en: 'The people on the same path' },
    body: {
      ja: 'その日、道にはほかにも何人かいたそうです。写真には、もうだれも写っていません。',
      zh: '听说那天，路上还有好几个人。现在的照片里，一个也没有了。',
      en: 'There were others on the path that day. In the photo, not one of them is left.',
    },
  },
  {
    title: { ja: 'これを書いた人', zh: '写这份启事的人', en: 'Who wrote this notice' },
    body: {
      ja: '分かりません。',
      zh: '不清楚。',
      en: 'Unknown.',
    },
  },
];
