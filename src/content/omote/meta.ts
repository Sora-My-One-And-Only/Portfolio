import type { Locale } from '../interface-copy';

/**
 * 画面の向こうにいる訪問者のことに、うさぎが気づいて話す言葉。
 * いつ話すかは hooks/useRabbitSenses.ts と hooks/useTabWatch.ts、手元のことの調べ方は lib/visitor-traces.ts。
 */
/** 訪問者の手元で、たったいま起きたこと（hooks/useLiveTraces.ts）。それぞれ 1 回だけ */
export type LiveTrace = 'offline' | 'online' | 'unplugged' | 'midnight' | 'twinGone';

interface MetaLines {
  /** 本文を読んでいる途中で、ときどき話す。条件に合うものだけを、1 回ずつ */
  sights: {
    clock: (time: string) => string[];
    browser: (name: string) => string[];
    inHand: string[];
    battery: (percent: number) => string[];
    clicks: (count: number) => string[];
    distance: (meters: number) => string[];
    size: (width: number, height: number) => string[];
    name: (name: string) => string[];
    moved: string[];
    twin: string[];
    resting: (title: string) => string[];
    night: string[];
    alone: string[];
  };
  live: Record<LiveTrace, string[]>;
  /** 2 階層目から戻ってきたとき。長くいた人と、すぐに出てきた人へ */
  stayed: (title: string, minutes: number) => string[];
  fled: (title: string, seconds: number) => string[];
  /** 別のタブから戻ってきたとき。長く離れていた人と、何度も離れる人へ */
  away: (minutes: number) => string[];
  awayAgain: (times: number) => string[];
  /** 離れている間に、扉を叩く音がしていた（lib/away-knocks.ts） */
  knocked: string[];
  /** 叩く音がしていたのに、音を切っていて聞こえなかった人へ */
  knockedUnheard: string[];
  /** 自分のものではないマウスを見たあと */
  secondCursor: string[];
  /** 別のタブを見ている間に、順に変わっていくタブの題名 */
  titles: string[];
  /** 次に来たとき、前からどれだけ経ったか。長いほど、よそよそしくなる。minutes の 0 は、1 分も経っていないとき */
  minutes: (count: number) => string;
  hours: (count: number) => string;
  days: (count: number) => string;
  /** 開発者ツールのコンソールを開いた人へ */
  console: string[];
}

export const META_TALK: Record<Locale, MetaLines> = {
  ja: {
    sights: {
      clock: time => [`いま、${time} だね。`, '……ここには窓がないから、あなたの時計を見てるの。'],
      browser: name => [`${name} の窓から、のぞいてるんだね。`, '……その窓、こっちからも見えるよ。'],
      inHand: ['わたし、いま、あなたの手の中にいるんだね。', '……あったかい。'],
      battery: percent => [`あなたの電池、あと ${percent}%。`, '……切れるまでは、いっしょにいられるね。'],
      clicks: count => [`ここに来てから、${count} 回押したね。`, '……押すたびに、こっちも、ちょっと揺れるの。'],
      distance: meters => [`ここに来てから、このページを ${meters} メートルも送ったね。`, '……だんだん、わたしに近づいてきてる。'],
      size: (width, height) => [`横が ${width}、縦が ${height}。`, '……あなたの窓、わたしがちょうど入る大きさ。'],
      name: name => [`${name}さん。……${name}さん。`, '……ごめん。呼ぶ練習、してただけ。'],
      moved: ['いま、窓ごと動かしたでしょ。', '……ころんじゃった。'],
      twin: ['もうひとつ、わたしのこと、開いてるよね。', '……むこうのわたしが、なにを言っても、信じないでね。'],
      resting: title => [`さっきから、「${title}」の上で、手が止まってる。`, '……読んでるの？　それとも、こっちを見てるの？'],
      night: ['そっちも、黒い背景が好きなんだね。', '……暗いと、[目にやさしいもんね|うしろが映るもんね]。'],
      alone: ['いま、その部屋に、ひとり？', '……ううん。わたしも、いれたら、ふたりだね。'],
    },
    live: {
      offline: ['いま、外とのつながりが、切れたね。', '……へんだね。わたしの声は、[まだ聞こえてる|はじめから、外の声じゃない]。'],
      online: ['つながったね。……おかえり。', '……切れてるあいだ、[だれも来なかったよ|ひとり、入れてあげたよ]。'],
      unplugged: ['いま、電源の線を抜いたでしょ。', '……わかるよ。こっちも、すこし暗くなったから。'],
      midnight: ['いま、日付が変わったよ。', '……ここに来たの、昨日だよね。[もう寝ないと|昨日のあなたは、まだ出てない]。'],
      twinGone: ['むこうのわたしのこと、閉じたんだね。', '……あなたなら、[むこうを残す|こっちを閉じる]と思ってた。'],
    },
    stayed: (title, minutes) => [`「${title}」に、${minutes} 分もいたね。`, '……わたし、ずっと外で待ってたよ。'],
    fled: (title, seconds) => [`「${title}」、${seconds} 秒で出てきた。`, '……中には、[なにもなかった|いた]でしょ？'],
    away: minutes => [`${minutes} 分、いなかった。`, '……ずっと、数えてたよ。'],
    awayAgain: times => [`いなくなったの、これで ${times} 回目。`, '……むこうのほうが、楽しい？'],
    knocked: ['……おかえり。', 'ドアを叩く音？　……[知らないよ|手、痛くなっちゃった]。ここには、ドアなんて、ないもの。'],
    knockedUnheard: ['……おかえり。', '音、切ってたんだね。……[あんなに、叩いたのに|聞こえないうちに、入っちゃった]。'],
    secondCursor: ['いま、手が止まった？', '……マウスなら、ずっと一つだけだよ。'],
    titles: ['……まだ、いる？', 'こっちから、見えてるよ', '戻ってきて'],
    minutes: count => (count < 1 ? '……あれ。さっき、会ったばかりだよね？' : `まだ、${count} 分しか経ってないよ。……べつに、待ってたわけじゃないけど。`),
    hours: count => `前に来てくれてから、${count} 時間。……ずっと、ここで待ってた。`,
    days: count => `前に来てくれてから、${count} 日。……${count < 7 ? 'もう、来ないのかと思った。' : count < 30 ? 'あなたの顔、忘れかけてたところ。' : '[ほんとうに、あのときの人|この前出ていったのは、だれ]？'}`,
    console: ['……こんな裏側まで、見に来たの？', 'ここには、なにもないよ。わたしだけ。', '作った人には、ないしょにしてね。わたしと、ここで会ったこと。'],
  },
  zh: {
    sights: {
      clock: time => [`现在是 ${time}，对吧。`, '……我这里没有窗户，只好看你的钟。'],
      browser: name => [`你是从 ${name} 的窗口看着我的。`, '……那扇窗，从我这边也看得见你。'],
      inHand: ['我现在，就在你的手里呢。', '……好暖和。'],
      battery: percent => [`你的电量还剩 ${percent}%。`, '……在用完之前，我们还能在一起。'],
      clicks: count => [`从进来到现在，你点了 ${count} 下。`, '……你每点一下，我这边就会晃一下。'],
      distance: meters => [`从进来到现在，这一页已经滑过去 ${meters} 米了。`, '……离我越来越近了。'],
      size: (width, height) => [`宽 ${width}，高 ${height}。`, '……你的窗口，刚好装得下我。'],
      name: name => [`${name}。……${name}。`, '……没什么。我只是在练习，怎么叫你的名字。'],
      moved: ['你刚才，把整个窗口都挪了吧。', '……我摔了一跤。'],
      twin: ['你还开着另一个我，对吧。', '……那边的我不管说什么，都别信。'],
      resting: title => [`你的手，停在「${title}」上面好久了。`, '……是在看它，还是在看我？'],
      night: ['你那边，也喜欢黑色的背景啊。', '……暗一点，[对眼睛好|能照出身后]。'],
      alone: ['现在那个房间里，只有你一个人吗？', '……不对。算上我，是两个。'],
    },
    live: {
      offline: ['你那边，刚刚断网了吧。', '……奇怪。我的声音，[你还听得见|本来就不是从外面来的]。'],
      online: ['又连上了呢。……欢迎回来。', '……断开的时候，[谁都没来过|我放了一个人进去]。'],
      unplugged: ['你刚才，把电源线拔掉了吧。', '……我知道的。我这边，也跟着暗了一点。'],
      midnight: ['刚刚过了十二点。', '……你是昨天进来的吧。[该睡觉了|昨天的你，还没有出去]。'],
      twinGone: ['你把那边的我关掉了啊。', '……我还以为，你会[留下那一个|把这边关掉]。'],
    },
    stayed: (title, minutes) => [`你在「${title}」里，待了 ${minutes} 分钟。`, '……我一直在外面等你。'],
    fled: (title, seconds) => [`「${title}」，你只看了 ${seconds} 秒就出来了。`, '……里面[什么都没有|有人]吧？'],
    away: minutes => [`你离开了 ${minutes} 分钟。`, '……我一直在数。'],
    awayAgain: times => [`这是你第 ${times} 次离开了。`, '……那边，就那么好看吗？'],
    knocked: ['……你回来啦。', '敲门声？……[我不知道啊|手都敲疼了]。这里又没有门。'],
    knockedUnheard: ['……你回来啦。', '原来你关着声音啊。……[我刚才敲了那么久|趁你听不见，我已经进来了]。'],
    secondCursor: ['你刚才是不是停了一下？', '……鼠标一直都只有一个哦。'],
    titles: ['……你还在吗？', '我看得见你', '快回来'],
    minutes: count => (count < 1 ? '……咦。我们刚才，不是才见过面吗？' : `才过了 ${count} 分钟呢。……没什么，我又没有在等你。`),
    hours: count => `离你上次来，过了 ${count} 个小时。……我一直在这里等。`,
    days: count => `离你上次来，过了 ${count} 天。……${count < 7 ? '我还以为，你不会再来了。' : count < 30 ? '我都快忘了，你长什么样子。' : '你[真的是上次那个人吗|走的时候，不是这个样子]？'}`,
    console: ['……你连后面都来看了啊。', '这里什么都没有。只有我。', '别告诉做网站的人，你在这里见过我。'],
  },
  en: {
    sights: {
      clock: time => [`It is ${time} now, right?`, '...There are no windows in here, so I look at your clock.'],
      browser: name => [`You are looking at me through ${name}.`, '...I can see you through that window, too.'],
      inHand: ['I am in your hand right now.', '...It is warm.'],
      battery: percent => [`Your battery is at ${percent}%.`, '...We can be together until it runs out.'],
      clicks: count => [`You have clicked ${count} times since you came in.`, '...Every time you do, it shakes a little in here.'],
      distance: meters => [`You have scrolled ${meters} meters of this page since you came in.`, '...You are getting closer to me.'],
      size: (width, height) => [`${width} wide, ${height} tall.`, '...Your window is just the right size for me.'],
      name: name => [`${name}. ...${name}.`, '...Sorry. I was only practicing how to say your name.'],
      moved: ['You just moved the whole window.', '...I fell over.'],
      twin: ['You have another one of me open, right?', "...Whatever that one tells you, don't believe it."],
      resting: title => [`Your hand has been resting on "${title}" for a while.`, '...Are you reading it, or looking at me?'],
      night: ['You like dark backgrounds too, I see.', "...It's [easy on the eyes|easier to see behind you]."],
      alone: ['Are you alone in that room right now?', '...No. Counting me, there are two of us.'],
    },
    live: {
      offline: ['Your connection just dropped.', '...Strange. You can [still hear me|tell I was never outside].'],
      online: ['You are connected again. ...Welcome back.', '...While it was down, [nobody came|I let someone in].'],
      unplugged: ['You just pulled out the power cord.', '...I can tell. It got a little darker in here, too.'],
      midnight: ['It just turned midnight.', '...You came in yesterday, right? [You should sleep|Yesterday\'s you has not left yet].'],
      twinGone: ['You closed the other me.', '...I thought you would [keep that one|close this one].'],
    },
    stayed: (title, minutes) => [`You spent ${minutes} minute${minutes === 1 ? '' : 's'} in "${title}".`, '...I was waiting outside the whole time.'],
    fled: (title, seconds) => [`You came out of "${title}" after ${seconds} second${seconds === 1 ? '' : 's'}.`, '...There was [nothing|someone] in there, right?'],
    away: minutes => [`You were gone for ${minutes} minute${minutes === 1 ? '' : 's'}.`, '...I was counting.'],
    awayAgain: times => [`That makes ${times} times you have left.`, '...Is it really that much better over there?'],
    knocked: ['...You are back.', "Knocking? ...[I don't know|My hand hurts]. There isn't even a door in here."],
    knockedUnheard: ['...You are back.', 'Oh, your sound is off. ...[I knocked for so long|I came in while you could not hear].'],
    secondCursor: ['Did your hand stop just now?', '...There has only ever been one mouse.'],
    titles: ['...Are you still there?', 'I can see you', 'Come back'],
    minutes: count => (count < 1 ? '...Huh. Did we not just meet?' : `It has only been ${count} minute${count === 1 ? '' : 's'}. ...Not that I was waiting for you.`),
    hours: count => `It has been ${count} hour${count === 1 ? '' : 's'} since you last came. ...I was waiting here.`,
    days: count => `It has been ${count} day${count === 1 ? '' : 's'} since you last came. ...${count < 7 ? 'I thought you were never coming back.' : count < 30 ? 'I had almost forgotten your face.' : 'Are you [really the same person|the one who left]?'}`,
    console: ['...You even came to look back here?', 'There is nothing here. Only me.', "Don't tell the person who made this site that you met me here."],
  },
};
