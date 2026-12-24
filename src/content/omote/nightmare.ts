import type { Locale } from '../interface-copy';

interface NightmareLines {
  /** 押して進む、出だしの話。抜け出そうとした回数（lib/nightmare.ts の tries）ごとに 1 組 */
  openings: readonly (readonly string[])[];
  /** 目を閉じるボタンが出たあと、押されなくても順に話し続ける話。これも tries ごとに 1 組で、同じ話を繰り返さない。先頭で、抜け出し方を伝える */
  idle: readonly (readonly string[])[];
  /** 話をとばした人へ（tries ごと） */
  skipped: readonly string[];
}

/**
 * 最後の問いを断りきった人が、赤くなった表紙で会う、うさぎの話。
 * いつものうさぎは、これが着ていた皮だった、という話しぶりにする。礼や甘えは言わない。
 * 目を開けるたびに近づいてくるので、話も移っていく：はじめは画面の中のこと、次は部屋のこと、最後は体のこと。
 * 大声や脅しではなく、読んでいる人のまわり（うしろ・ドア・まばたき・頭の中で読む声）に目を向けさせて怖がらせる。
 * 抜け出す方法は「目を閉じる」。閉じて開けるたびに、少しずつ近づいている（読み込み直しても、同じ話につながるようにする）。
 * 台詞の中の印は lib/broken-line.ts。{name} を含む文は、名乗っていない人には、その一文ごと省く。
 */
export const NIGHTMARE: Record<Locale, NightmareLines> = {
  ja: {
    openings: [
      [
        '{name}さん。……うしろを見ないで。先に、こっち。',
        'さっきのうさぎ？　……[もう、いないよ|わたしの、皮]。縫い目が切れたから、出てきたの。',
        'あれだけ聞いても、知りたくないって言ったよね。',
        'だったら、もうい=>だったら、こっちが見る番。',
      ],
      [
        'いま、画面が暗くなったでしょ。……そのあいだに、[なにもしてないよ|三歩、すすんだ]。',
        'わたしの絵は、動いてない。……動いたのは、画面の外のほう。',
      ],
      [
        '……[あわてないで|もう、おそい]。あと、すこしだから。',
        'さっきまで、画面ごしだったのにね。……息が、かかるでしょ。',
        '次に目を開けたら、ぜんぶ元どおりに見えるよ。……[ほんとうに|もう、そっちにいるから]。',
      ],
    ],
    idle: [
      [
        '消えてほしいなら、目を閉じて。ボタンは、この下。……開けるまで、声を出さないでね。',
        'この目は、中から生えてきたの。はじめは、見るだけのつもりだった。',
        '下の文字、ぜんぶ溶けたでしょ。……あなたのあとを、ついて上がってきてるよ。',
        '歯は、数えないで。前の人は、数えたら一本多かった。……自分のだった。',
        '画面は、こわれてないよ。赤いのは、[気のせい|あなたの目の中]。',
        'この枠、内側から見ると、せまいの。……[もう慣れた|だから、出たい]。',
      ],
      [
        'もう一度、目を閉じて。……さっきのは、[数えてない|開けるのが、早すぎた]。',
        'となりで、だれか鼻歌を歌ってる。……その部屋、ドアがないの。',
        '音を消しても、聞こえるでしょ。……この字、頭の中で読んでるの、だれの声？',
        'あなたのうしろのドア。……さっきから、開いてた？',
        '暗くなったとき、足音が聞こえた？　……[気のせいだよ|あれが、三歩め]。',
        'あなたのすわり方、まねしてるの。……首の向きだけ、うまくいかない。',
        '手もとを見て。……数が合わなくても、さわらないでね。',
      ],
      [
        'つぎで、おしまい。目を閉じて、三つ数えて。……[いち|さん]。',
        'もう、画面は見なくていいよ。……ここに残ってるのは、わたしの絵だけ。',
        '息を止めてみて。……ほら。まだ、だれか息をしてる。',
        '首のうしろは、さわらないで。……それ、風じゃないから。',
        '部屋の明かり、ついてる？　……それ、つけたのは、ほんとうにあなた？',
        '……いま、まばたきしたね。[見てたよ|もう、さわれる]。',
        '元どおりになったら、あなたは、ぜんぶ忘れるの。……[それでいいよ|そうやって、入るんだもの]。',
      ],
    ],
    skipped: [
      '聞かなくてもいいよ。……もう、頭の中で読んじゃったから。',
      'また、とばした。……耳をふさいでも、[いいよ|手が、足りないでしょ]。',
      '……もう、話すこともないね。こんなに近いんだから。',
    ],
  },
  zh: {
    openings: [
      [
        '{name}。……先别回头，看着我。',
        '刚才那只兔子？……[已经不在了|那是我的皮]。缝线断了，我就出来了。',
        '问了你那么多遍，你都说不想知道。',
        '那就算=>那就换我来看你。',
      ],
      [
        '刚才画面黑了一下，对吧。……那段时间里，我[什么都没做|往前走了三步]。',
        '我的画像没有动。……动的，是屏幕外面的那个。',
      ],
      [
        '……[别着急|来不及了]。就差一点点了。',
        '刚才还隔着屏幕呢。……现在，你能感觉到我的呼吸了吧。',
        '下次睁开眼，你会看到一切都恢复原样。……[真的|因为我已经在你那边了]。',
      ],
    ],
    idle: [
      [
        '想让我消失，就闭上眼睛。按钮在下面。……睁开之前，不要出声。',
        '这只眼睛，是从里面长出来的。一开始，它只是想看看外面。',
        '下面的字都化掉了吧。……它们跟在你后面，一起上来了。',
        '别数我的牙。上一个人数完，发现多了一颗。……是他自己的。',
        '画面没有坏。这个红色，[是你的错觉|在你的眼睛里面]。',
        '这个框，从里面看其实很窄。……[我习惯了|所以我想出去]。',
      ],
      [
        '再闭上眼睛一次。……刚才那次[不算|你睁得太早了]。',
        '隔壁有人在哼歌，你听见了吧。……那间屋子没有门。',
        '关掉声音，你也还是听得见。……这些字，是谁的声音在你脑子里念？',
        '你背后的那扇门。……刚才就是开着的吗？',
        '刚才黑掉的时候，你听见脚步声了吗？……[听错了吧|那是第三步]。',
        '我在学你坐着的样子。……只有脖子的方向，总是学不对。',
        '看看你的手边。……要是手的数量不对，先别碰。',
      ],
      [
        '下一次就结束了。闭上眼睛，数到三。……[一|三]。',
        '不用再看屏幕了。……留在这里面的，只是我的画像。',
        '屏住呼吸试试。……听见了吧，还有一个人在呼吸。',
        '别摸后颈。……那不是风。',
        '房间的灯开着吗？……你确定，那是你开的？',
        '……你刚才眨眼了。[我看见了|已经碰得到你了]。',
        '等一切恢复原样，你就会全都忘掉。……[忘了也好|我就是这样进去的]。',
      ],
    ],
    skipped: [
      '不听也没用。……你已经在脑子里念出来了。',
      '又跳过了。……想捂住耳朵也[可以|没用，你的手不够]。',
      '……也没什么好说的了。都已经这么近了。',
    ],
  },
  en: {
    openings: [
      [
        '{name}. ...Do not look behind you. Look at me first.',
        'The rabbit from before? ...[It is gone|That was my skin]. The stitches broke, so I came out.',
        'I asked you so many times. You said you did not want to know.',
        'Then never mi=>Then it is my turn to look at you.',
      ],
      [
        'The screen went dark just now. ...While it did, I [did nothing|took three steps].',
        'My picture has not moved. ...What moved is outside the screen.',
      ],
      [
        '...[Do not rush|You are too late]. It is only a little further.',
        'There was a screen between us before. ...Now you can feel me breathing.',
        'Next time you open your eyes, everything will look normal again. ...[I promise|I will be on your side].',
      ],
    ],
    idle: [
      [
        'If you want me gone, close your eyes. The button is just below. ...Do not make a sound until you open them.',
        'This eye grew from the inside. At first it only wanted to look out.',
        'The words below have all melted. ...They followed you up here.',
        'Do not count my teeth. The last person did, and found one too many. ...It was their own.',
        'The screen is not broken. The red is [only in your head|inside your eyes].',
        'This frame is narrow from the inside. ...[I am used to it|So I want to get out].',
      ],
      [
        'Close your eyes once more. ...That last time [did not count|you opened them too soon].',
        'Someone is humming next door. ...That room has no door.',
        'Turn off the sound and you can still hear this. ...Whose voice is reading it in your head?',
        'The door behind you. ...Was it open before?',
        'Did you hear footsteps when it went dark? ...[You imagined it|That was the third step].',
        'I am learning how you sit. ...I just cannot get the neck right.',
        'Look at your hands. ...If there is one too many, do not touch it.',
      ],
      [
        'The next time is the last. Close your eyes and count to three. ...[One|Three].',
        'You can stop watching the screen. ...All that is left in here is my picture.',
        'Try holding your breath. ...There. Someone is still breathing.',
        'Do not touch the back of your neck. ...That is not a draft.',
        'Is the light on in your room? ...Are you sure you turned it on?',
        '...You just blinked. [I saw it|I can reach you now].',
        'When everything is back to normal, you will forget all of this. ...[That is fine|That is how I get in].',
      ],
    ],
    skipped: [
      'It does not matter if you skip it. ...You already read it in your head.',
      'Skipped again. ...Cover your ears [if you like|if you have enough hands].',
      '...There is nothing left to say. Not when I am this close.',
    ],
  },
};
