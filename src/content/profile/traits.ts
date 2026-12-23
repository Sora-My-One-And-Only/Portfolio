import type { LocalizedText as Text } from '../interface-copy';

export interface Trait {
  title: Text;
  body: Text;
}

/** 長所（性格・思考の傾向） */
export const STRENGTHS: Trait[] = [
  {
    title: { ja: '気になったことを調べる', zh: '喜欢琢磨为什么', en: 'I like asking why' },
    body: {
      ja: 'おもしろかったときも、つまずいたときも、理由が気になります。ゲームに限らず、旅先や普段歩いている道でも、気になるものがあると立ち止まって見ています。',
      zh: '玩得开心也好，卡住了也好，我都会想一想是为什么。不只是游戏，旅行的时候、平时走路的时候，看到在意的东西也会停下来看。',
      en: 'Whether a game was fun or I got stuck, I want to know the reason. It’s not only games. On trips or just walking around, I stop to look at things that catch my eye.',
    },
  },
  {
    title: { ja: 'やると決めたら続ける', zh: '决定了就会做下去', en: 'I stick with things' },
    body: {
      ja: '一度始めたことは、納得できるまで続けます。すぐに答えが出なくても、少しずつ試しながら最後までやります。',
      zh: '事情一旦开始，就会做到自己满意为止。一时找不到答案也没关系，慢慢试，总会把它做完。',
      en: 'Once I start something, I keep at it until I’m happy with it. If the answer doesn’t come right away, I keep trying bit by bit until it’s done.',
    },
  },
  {
    title: { ja: 'まず自分でやってみる', zh: '会自己先动手', en: 'I try things first' },
    body: {
      ja: '分からないことがあると、言われるのを待たずに、まず試してみます。条件がそろっていなくても、できるところから始めます。',
      zh: '遇到不懂的地方，不会等别人来说，先自己试试看。条件不齐也没关系，从能做的地方开始。',
      en: 'When I don’t know something, I give it a try instead of waiting to be told. Even if I don’t have everything I need, I start with what I can do.',
    },
  },
  {
    title: { ja: 'いいものに心が動きやすい', zh: '容易被打动', en: 'I’m easily moved' },
    body: {
      ja: '物語やその場の空気、ふと見た景色に心を動かされることがよくあります。ゲームを作りたいと思ったのも、自分がゲームに助けられたからです。',
      zh: '一个故事、一个地方的气氛、偶然看到的风景，都很容易打动我。想做游戏，也是因为自己被游戏帮过。',
      en: 'A story, the mood of a place or a view I happen to see can easily get to me. I wanted to make games because games once helped me.',
    },
  },
];

/** 短所と、その向き合い方（長所と表裏一体の個人的な傾向） */
export const WEAKNESSES: Trait[] = [
  {
    title: { ja: 'やりたいことが増えすぎる', zh: '想做的东西太多', en: 'I want to do too much' },
    body: {
      ja: '思いつくとあれもこれもやりたくなって、何が大事だったか分からなくなることがあります。今は始める前に、いちばんやりたいことを一文で書いておき、ほかの案はメモに残しています。',
      zh: '一有想法就什么都想做，做着做着就忘了哪个最重要。现在动手之前，会先用一句话写下最想做的是什么，其他的先记在备忘录里。',
      en: 'When ideas come, I want to do all of them and lose track of what matters. Now I write down the one thing I most want to do before I start, and keep the rest in a memo.',
    },
  },
  {
    title: { ja: '細かいところに時間をかけすぎる', zh: '太抠细节', en: 'I spend too long on details' },
    body: {
      ja: '小さなことが気になって直しつづけ、全体が遅れることがあります。今は先に期限を決めて、最後まで一通り作ってから細かいところを直しています。',
      zh: '小地方看着不顺眼就会一直改，结果整体进度慢了。现在会先定好时间，从头到尾做完一遍，再回来改细节。',
      en: 'I keep fixing small things and the whole project slows down. Now I set a deadline first, get everything roughly done, and then go back to the details.',
    },
  },
  {
    title: { ja: '一人で抱えてしまう', zh: '什么都想自己扛', en: 'I keep problems to myself' },
    body: {
      ja: '自分で何とかしようとして、相談するのが遅くなることがあります。今は、決めた時間を過ぎても進まなければ人に聞きます。作りかけのものも早めに見せています。',
      zh: '总想着自己解决，结果求助晚了。现在给自己定了时间，过了还没进展就去问人。没做完的东西也会早点拿给大家看。',
      en: 'I try to fix things alone and end up asking for help too late. Now I give myself a time limit and ask someone once it passes. I also show unfinished work earlier.',
    },
  },
  {
    title: { ja: '話しだすまでが遅い', zh: '开口比较慢', en: 'I’m slow to speak up' },
    body: {
      ja: '頭の中でまとめてから話そうとするので、話し合いでは出遅れがちです。まとまっていなくても、「まだ途中ですが」と言って先に話すようにしています。',
      zh: '总想在脑子里理清楚了再说，讨论的时候就容易慢一步。现在没想完也会先说一句“我还没想好，不过……”，把想法讲出来。',
      en: 'I like to sort things out in my head before I talk, so I’m often late to join a discussion. Now I just say “I haven’t finished thinking about this, but...” and start.',
    },
  },
];
