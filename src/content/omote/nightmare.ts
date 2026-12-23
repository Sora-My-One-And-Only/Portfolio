import type { Locale } from '../interface-copy';

interface NightmareLines {
  /** 押して進む、出だしの話。抜け出そうとした回数（lib/nightmare.ts の tries）ごとに 1 組 */
  openings: readonly (readonly string[])[];
  /** 答え直すボタンが出たあと、押されなくても順に話し続ける話。先頭で、元に戻す方法を伝える */
  idle: readonly string[];
  /** 話をとばした人へ */
  skipped: string;
}

/**
 * 最後の問いを断りきった人が、赤くなった表紙で会う、うさぎの話。
 * いつものうさぎは、これが着ていた皮だった、という話しぶりにする。礼や甘えは言わない。
 * 台詞の中の印は lib/broken-line.ts。{name} を含む文は、名乗っていない人には、その一文ごと省く。
 */
export const NIGHTMARE: Record<Locale, NightmareLines> = {
  ja: {
    openings: [
      [
        '{name}さん。上がってきたんだ。',
        'さっきまでの、うさぎ？　……[もう、いないよ|ずっと、わたし]。はじめから、話してたのは、わたし。',
        'あれだけ聞いても、答えを変えなかったよね。',
        'こわがらない=>目を、はなさないで。よく見て。',
      ],
      [
        'もう一度やれば=>もう一度やっても、わたしはいるよ。',
        'あなたが逃げようとするたびに、[よく見える|近くなる]。',
      ],
      [
        'また、戻ってきた。……ずいぶん、急いでるね。',
        'もう一回、やってみたら。[待ってる|もうすぐ、出られる]から。',
      ],
    ],
    idle: [
      '元に戻したかったら、もう一度答えて。ボタンは、この下。……何回でも、いいよ。',
      'この目は、取れたんじゃないの。あなたを見たくて、出てきただけ。',
      '下のものは、ぜんぶ溶けたよ。上がってくるとき、うしろを見なかったんだね。',
      '歯は、数えないで。前の人は、数えてる途中で、静かになった。',
      'となりで、だれか歌ってるでしょ。……その部屋、ドアがないの。',
      '赤い？　[なにも変わってないよ|あなたの中の色だよ]。変わったのは、あなたのほう。',
      '音を消しても、話すのはやめないよ。',
      '……まばたき、したね。',
    ],
    skipped: '聞かなくてもいいよ。……目を閉じても、いるから。',
  },
  zh: {
    openings: [
      [
        '{name}。你上来了。',
        '刚才那只兔子？……[已经不在了|一直都是我]。从一开始，跟你说话的就是我。',
        '问了你那么多遍，你都没有改口。',
        '别害怕=>别移开眼睛。好好看着我。',
      ],
      [
        '再来一次就会=>再来一次，我也还在这里。',
        '你每逃一次，我就[看得更清楚|离你更近]一点。',
      ],
      [
        '又回来了。……你很着急啊。',
        '再试一次吧。[我等着|我快出来了]。',
      ],
    ],
    idle: [
      '想让一切变回去，就重新回答。按钮在下面。……你想按几次都行。',
      '这只眼睛不是掉了。它是想看你，自己出来的。',
      '下面的东西都化掉了。你上来的时候，没有回头看吧。',
      '别数我的牙。上一个人数到一半，就没有声音了。',
      '隔壁有人在哼歌，你听见了吧。……那间屋子没有门。',
      '红色？[什么都没有变|那是你眼睛里的颜色]。变的是你。',
      '你把声音关掉，我也不会停。',
      '……你刚才眨眼了。',
    ],
    skipped: '不听也行。……你闭上眼睛，我也在。',
  },
  en: {
    openings: [
      [
        '{name}. You came back up.',
        'The rabbit from before? ...[It is gone|It was always me]. I was the one talking, from the very start.',
        'I asked you so many times. You never changed your answer.',
        'Do not be afr=>Do not look away. Look at me properly.',
      ],
      [
        'If you try aga=>You tried again. I am still here.',
        'Every time you run, I [see you better|get closer].',
      ],
      [
        'Back again. ...You are in such a hurry.',
        'Try once more. [I will wait|I am almost out].',
      ],
    ],
    idle: [
      'If you want it all back, answer again. The button is just below. ...Press it as often as you like.',
      'This eye did not fall out. It came out by itself, to look at you.',
      'Everything below has melted. You never looked behind you on the way up, did you?',
      'Do not count my teeth. The last person got halfway and went quiet.',
      'Someone is humming next door. You can hear it. ...That room has no door.',
      'Red? [Nothing has changed|That is the colour inside your eyes]. You are the one who changed.',
      'Turn the sound off if you want. I will not stop talking.',
      '...You just blinked.',
    ],
    skipped: 'You do not have to listen. ...I am still here when you close your eyes.',
  },
};
