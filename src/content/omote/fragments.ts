import type { Locale } from '../interface-copy';

/**
 * 「知りたい」と答えた人に、表紙のうさぎが繰り返し話す、思い出の断片。【】の中は、話している途中で色が変わる。
 * lib/omote.ts の SIGNS と同じ順に、隠れた文字の見つけ方を 1 つずつ混ぜてある（ふるえる目 → 暗くなると出るもの →
 * じっとしていられない文字 → 手を止めると書かれるもの）。考えて見つけてもらうため、ページの名前も、探すものが文字であることも言わず、
 * どうすれば暗くなるのかは、うさぎ自身も知らないことにしておく。
 */
export const FRAGMENTS: Record<Locale, readonly string[]> = {
  ja: [
    '話しているとき、わたしの目は、縫われてるの。ふたつとも。',
    '片方は、もう、ひらかない。もう片方は……【ふるえると、勝手にひらく】。',
    'そのあと、だれかが【わたしの顔を、紙に貼った】。「さがしています」って。',
    'あの紙の近くには、まるいものがいるの。……【明るいと、出てこない】。',
    'だから、【暗くなるまで】、だれにも見えない。',
    'どうしたら暗くなるのか？　……わからない。あの明かりは、【長くいる人が、きらい】だった。それだけ。',
    '暗くなると、書かれたものは、じっとしていられなくなるの。',
    '遊んだあとに書いた記録の列も、そう。ほとんどの子は、がまんしてる。',
    '……でも、【同じ顔のふたりだけ、うしろを向いたり、逆さになったり】。どの列でも。',
    '最後のひとつは、わたしが書いたんじゃない。【べつの手】。',
    '外に手紙を書こうとして、わたし、【じっと止まってた】。……だれもいないと思ったんだね。それが、書きはじめたの。',
    'これで、ぜんぶ。いまの順番でつなぐと、わたしになるはず。',
    '思い出したら、ここで呼んで。……わたしは、このページから出られないから。',
    'わからなくても、いいよ。……わかるまで、ずっと話してるから。',
  ],
  zh: [
    '我说话的时候，眼睛是缝住的。两边都是。',
    '一边，怎么都打不开。另一边……【发抖的时候，会自己张开】。',
    '后来，有人把【我的脸贴在了纸上】，写着“请帮忙找一找”。',
    '那张纸旁边，有一些圆圆的东西。……【亮着的时候，它们不出来】。',
    '所以，【天黑之前】，谁也看不见。',
    '怎样才会天黑？……我不知道。只记得那盏灯，【讨厌待得太久的人】。',
    '天黑以后，写下来的东西，就站不安稳了。',
    '玩过以后写的那些记录，一排一排的，也是。大部分都忍着不动。',
    '……只有【长得一样的那两个，一会儿背过身，一会儿倒过来】。每一排都是。',
    '最后一个，不是我写的。是【另一只手】。',
    '那时我想给外面写信，【停在那里，一动也没动】。……它大概以为没有人了，就开始写了。',
    '就这些。按刚才的顺序连起来，应该就是我。',
    '想起来了，就在这里叫我。……因为我离不开这个页面。',
    '听不懂也没关系。……我会一直说，说到你懂为止。',
  ],
  en: [
    'My eyes are sewn shut while I talk. Both of them.',
    'One will never open again. The other... 【opens by itself when it shakes】.',
    'Later, someone 【put my face on a sheet of paper】. It said, "Please help us find..."',
    'There are round things near that paper. ...【They stay away while it is bright】.',
    'So no one can see them 【until it gets dark】.',
    'How does it get dark? ...I don’t know. I only remember that the lamp 【hated anyone who stayed too long】.',
    'Once it is dark, the written things cannot stand still.',
    'The notes written after playing, too, row after row. Most of them hold on.',
    '...Only 【the two with the same face turn their backs, or hang by their feet】. In every row.',
    'The last one is not in my writing. It was 【another hand】.',
    'I wanted to write to someone outside, and I 【stopped there, perfectly still】. ...It must have thought no one was left. It began to write.',
    'That is all. Put them together in that order, and it should be me.',
    'When you remember, call me from here. ...I can’t leave this page.',
    'It’s fine if you don’t understand. ...I will keep talking until you do.',
  ],
};
