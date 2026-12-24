import type { Locale } from '../interface-copy';

/**
 * 表紙のうさぎを押したときの返事。はじめは soft、押し続けた人には odd、もっと押した人には dark が混ざる（選び方は lib/pokes.ts）。
 * milestones は、前に来たときの分も合わせて、ちょうどその回数になったときに話す。
 */
type Lines = Record<Locale, string[]>;
export type PokeMood = 'soft' | 'odd' | 'dark';

export const POKES: Record<PokeMood, Lines[]> = {
  soft: [
    { ja: ['……わ。'], zh: ['……哇。'], en: ['...Oh.'] },
    { ja: ['いま、押した？'], zh: ['你刚才，按我了？'], en: ['Did you just press me?'] },
    { ja: ['……中、綿だよ。'], zh: ['……里面是棉花哦。'], en: ['...It is just cotton inside.'] },
    { ja: ['くすぐったい。', '……もう一回だけなら、いいよ。'], zh: ['好痒。', '……再按一下的话，可以哦。'], en: ['That tickles.', '...One more is fine.'] },
    { ja: ['指、つめたいね。'], zh: ['你的手指，好凉。'], en: ['Your finger is cold.'] },
    { ja: ['押しても、なにも出ないよ。', '……たぶん。'], zh: ['按我也不会掉东西出来的。', '……大概吧。'], en: ['Nothing will fall out if you press me.', '...Probably.'] },
    { ja: ['耳は、だめ。……聞こえなくなるから。'], zh: ['耳朵不可以。……会听不见的。'], en: ['Not the ears. ...I need them to hear you.'] },
    { ja: ['このリボン、██が結んでくれたの。', '……自分では、結べないから。'], zh: ['这个蝴蝶结，是██给我系上的。', '……我自己系不了。'], en: ['███ tied this ribbon for me.', "...I can't tie it myself."] },
    { ja: ['ぬいぐるみって、押されると安心するの。', '……だれかが、いるってことだから。'], zh: ['玩偶被人按一按，会觉得安心。', '……因为那说明，有人在。'], en: ['Being pressed makes a stuffed toy feel safe.', '...It means someone is there.'] },
  ],
  odd: [
    { ja: ['……つつかないで。', '痛いから。'], zh: ['……别戳了。', '会痛的。'], en: ['...Stop poking me.', 'It hurts.'] },
    { ja: ['痛いって、言ったのに。', '……ほら。中の綿が、出てきちゃった。'], zh: ['我说了会痛的。', '……你看。里面的棉花都出来了。'], en: ['I told you it hurts.', '...Look. The stuffing is coming out.'] },
    { ja: ['いまの形、見た？', '……わたし、動いてないよ。'], zh: ['你看到我刚才的样子了？', '……我没有动过哦。'], en: ['Did you see that shape just now?', "...I didn't move."] },
    { ja: ['押したの、[あなただけ|ふたり]だよね？'], zh: ['刚才按我的，[只有你一个|是两个人]吧？'], en: ['It was [only you|two of you] who pressed me, right?'] },
    { ja: ['ガラス、一枚だけなんだね。', 'わたしと、あなたの間。'], zh: ['原来，只隔着一层玻璃。', '我和你之间。'], en: ['It is only one sheet of glass.', 'Between you and me.'] },
    { ja: ['左の目、とれかけてるの。', '……あんまり、ゆらさないで。'], zh: ['我左边的眼睛，快要掉了。', '……别晃得太厉害。'], en: ['My left eye is coming loose.', "...Don't shake me too much."] },
    { ja: ['そこを押すと、うしろの人にも=>そこを押すと、ちょっとだけ、あったかい。'], zh: ['你按那里，后面的人也会=>你按那里，会有一点点暖。'], en: ['When you press there, the one behind me also=>When you press there, it gets a little warm.'] },
    { ja: ['いま、あなたの部屋で、なにか落ちた？', '……ちがうなら、いいの。'], zh: ['刚才，你房间里是不是有什么掉了？', '……没有就好。'], en: ['Did something just fall in your room?', '...If not, that is fine.'] },
    { ja: ['押すところ、だんだん、うまくなってるね。'], zh: ['你按的位置，越来越准了。'], en: ['You are getting better at finding the spot.'] },
  ],
  dark: [
    { ja: ['……わかった。', 'あなたが寝たら、こんどは、わたしがつつくね。'], zh: ['……好吧。', '等你睡着了，就换我来戳你。'], en: ['...All right.', 'When you are asleep, it will be my turn.'] },
    { ja: ['やめないんだ。', '……[いいよ|数えてるからね]。'], zh: ['你不停下来啊。', '……[没关系|我都数着呢]。'], en: ["You aren't stopping.", "...[That's fine|I am keeping count]."] },
    { ja: ['いま、押し返したの、わかった？'], zh: ['刚才我也按了你一下，感觉到了吗？'], en: ['I pushed back just now. Did you feel it?'] },
    { ja: ['縫い目が、ひとつ、ほどけた。', '……中に、だれかいる。'], zh: ['有一处缝线松开了。', '……里面有人。'], en: ['One of my stitches came undone.', '...Someone is in there.'] },
    { ja: ['押すたびに、そっちの明かりが、少し暗くなってない？'], zh: ['你每按一下，你那边的灯，是不是就暗一点？'], en: ['Does your light get a little dimmer every time you press?'] },
    { ja: ['あなたの指、覚えた。', '……ほかの人が来ても、もう、まちがえないよ。'], zh: ['你的手指，我记住了。', '……换了别人来，我也不会认错。'], en: ['I have learned your finger.', '...I will know if it is someone else.'] },
  ],
};

export const MILESTONES: Record<number, Lines> = {
  10: { ja: ['これで、十回。', '……数えるの、とくいなの。'], zh: ['这是第十下。', '……我很会数数的。'], en: ['That makes ten.', '...I am good at counting.'] },
  30: { ja: ['三十回。', '……前に来た人は、三十一回目で、来なくなった。'], zh: ['三十下。', '……以前有个人，按到第三十一下，就再也没来过。'], en: ['Thirty.', '...The one before you stopped coming after thirty-one.'] },
  31: { ja: ['……三十一回。', 'よかった。まだ、いるね。'], zh: ['……三十一下。', '太好了。你还在。'], en: ['...Thirty-one.', 'Good. You are still here.'] },
  60: { ja: ['六十回。', 'わたしのここ、もう、あなたの指の形になってるよ。'], zh: ['六十下。', '我的这里，已经变成你手指的形状了。'], en: ['Sixty.', 'This part of me is shaped like your finger now.'] },
  100: { ja: ['百回。', '……ねえ。もう、友だちだよね。わたしたち。'], zh: ['一百下。', '……我们，已经是朋友了吧。'], en: ['A hundred.', '...We are friends by now, right?'] },
};

/** キーボードや読み上げで選んだときの名前 */
export const POKE_LABEL: Record<Locale, string> = { ja: 'うさぎをつつく', zh: '戳一下兔子', en: 'Poke the rabbit' };
