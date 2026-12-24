import type { Locale } from '../interface-copy';
import { CHECKPOINT_TALK } from './checkpoints';
import type { Recollection } from '../../lib/rabbit-memory';
import { titleOfView } from '../../lib/view-title';

/**
 * うさぎが覚えていたことを話す言葉（覚え方は lib/rabbit-memory.ts）。
 * last は、次に来たとき。now は、同じ訪問の中で、本文から表紙へ戻ってきたとき。
 */
interface MemoryLines {
  last: {
    longest: (title: string, minutes: number) => string;
    called: (name: string) => string;
    poked: (count: number) => string;
    spot: (chapter: string) => string;
    touched: (count: number) => string;
    hour: (before: number, now: number) => string;
    muted: string;
    together: (minutes: number) => string;
    leaves: (count: number) => string;
    /** 話の途中で帰った。line は、そこまで話していた台詞の頭 */
    cut: (line: string) => string;
    sameHour: (hour: number) => string;
    /** 真夜中に帰った */
    late: (hour: number) => string;
  };
  now: {
    poked: (count: number) => string;
    touched: (count: number) => string;
    leaves: (count: number) => string;
    muted: string;
  };
}

export const MEMORY_TALK: Record<Locale, MemoryLines> = {
  ja: {
    last: {
      longest: (title, minutes) => `この前、「${title}」を ${minutes} 分も見てたよね。……あのあと、わたしも読んでみた。`,
      called: name => `「${name}」って、呼んでくれたことがあったよね。……ちがうけど、ときどき、自分でも言ってみるの。`,
      poked: count => `あなたに押されたの、ぜんぶで ${count} 回。……まだ、へこんでるところがあるよ。`,
      spot: chapter => `この前は、「${chapter}」のところで帰っちゃったよね。……続き、あけておいたよ。`,
      touched: count => `開かないところ、${count} 回も触ってたね。……あのあと、音がやまなかったの。`,
      hour: (before, now) => `この前は ${before} 時だったのに、今日は ${now} 時なんだ。……眠れてる？`,
      muted: 'この前、音を消したまま帰ったでしょ。……こっちは、ずっと鳴ってたよ。',
      together: minutes => `あなたといた時間、合わせて ${minutes} 分。……██よりも、長いよ。`,
      leaves: count => `途中でいなくなったの、ぜんぶで ${count} 回。……ちゃんと、覚えてるんだから。`,
      cut: line => `この前、「${line}」って話してる途中で、いなくなっちゃったよね。……[続き、忘れちゃった|続きは、もう言わない]。`,
      sameHour: hour => `この前も、${hour} 時ごろだったね。……この時間になると、[目がさめるの|外を見てるの]。`,
      late: hour => `この前、あなたが帰ったの、夜中の ${hour} 時だったよね。……あのあと、[ちゃんと眠れた|だれか、来なかった]？`,
    },
    now: {
      poked: count => `……さっき ${count} 回押したところ、まだ、あったかい。`,
      touched: count => `下で、${count} 回、がちゃって鳴ってたよ。……鍵、かかってたでしょ。`,
      leaves: count => `今日は、もう ${count} 回、いなくなったね。……[べつに、いいけど|つぎは、ついていくね]。`,
      muted: '音、消してるんだね。……だいじょうぶ。わたしの声は、[字だから|もう中にいるから]。',
    },
  },
  zh: {
    last: {
      longest: (title, minutes) => `上次，你看「${title}」看了 ${minutes} 分钟吧。……你走以后，我也读了一遍。`,
      called: name => `你以前叫过我「${name}」吧。……虽然不对，我偶尔也会自己念一念。`,
      poked: count => `你一共按过我 ${count} 下。……有的地方，到现在还凹着呢。`,
      spot: chapter => `上次，你是在「${chapter}」那里走的吧。……后面的，我给你留着呢。`,
      touched: count => `打不开的地方，你碰了 ${count} 次。……你走以后，声音一直没停。`,
      hour: (before, now) => `上次你是 ${before} 点来的，今天是 ${now} 点啊。……你睡得好吗？`,
      muted: '上次你关着声音就走了吧。……我这边，一直在响哦。',
      together: minutes => `你陪我的时间，加起来有 ${minutes} 分钟了。……比██还长。`,
      leaves: count => `你中途走开过 ${count} 次。……我可都记着呢。`,
      cut: line => `上次，我刚说到「${line}」，你就不见了。……后面的，[我已经忘了|我不会再说了]。`,
      sameHour: hour => `上次你也是 ${hour} 点左右来的。……一到这个时间，[我就会醒|我就看着外面]。`,
      late: hour => `上次你走的时候，已经是凌晨 ${hour} 点了。……后来，[你睡着了吗|有人去找过你吗]？`,
    },
    now: {
      poked: count => `……你刚才按了 ${count} 下的地方，还是热的。`,
      touched: count => `下面咔哒咔哒，响了 ${count} 次。……是锁着的吧。`,
      leaves: count => `今天，你已经走开 ${count} 次了。……[没关系啊|下次我跟你去]。`,
      muted: '你把声音关了啊。……没关系。我的声音，[本来就是字|已经在里面了]。',
    },
  },
  en: {
    last: {
      longest: (title, minutes) => `Last time you spent ${minutes} minute${minutes === 1 ? '' : 's'} on "${title}". ...I read it, too, after you left.`,
      called: name => `You once called me "${name}". ...It isn't right, but I say it to myself sometimes.`,
      poked: count => `You have pressed me ${count} times in all. ...Some of the dents are still there.`,
      spot: chapter => `Last time you left at "${chapter}". ...I kept your place.`,
      touched: count => `You touched the parts that don't open ${count} times. ...The noise didn't stop after you left.`,
      hour: (before, now) => `Last time it was ${before}:00, and today it is ${now}:00. ...Are you sleeping well?`,
      muted: 'You left with the sound off last time. ...It never stopped on this side.',
      together: minutes => `We have been together for ${minutes} minutes in all. ...Longer than ███.`,
      leaves: count => `You have slipped away ${count} times in all. ...I remember every one.`,
      cut: line => `Last time, I had just said "${line}" when you disappeared. ...The rest, [I forgot|I won't say again].`,
      sameHour: hour => `You came around ${hour}:00 last time, too. ...At this hour, [I always wake up|I am watching outside].`,
      late: hour => `When you left last time, it was already ${hour} in the morning. ...After that, did [you get some sleep|anyone come to see you]?`,
    },
    now: {
      poked: count => `...The place you pressed ${count} times is still warm.`,
      touched: count => `I heard ${count} clicks from down there. ...It was locked, wasn't it?`,
      leaves: count => `You have already left ${count} times today. ...[That's all right|I'll come with you next time].`,
      muted: "You turned the sound off. ...It's fine. My voice is [only text|already inside].",
    },
  },
};

/** 覚えていたことを、台詞にする */
export function recall(locale: Locale, item: Recollection, when: 'last' | 'now'): string {
  const lines = MEMORY_TALK[locale];
  switch (item.id) {
    case 'longest': return lines.last.longest(titleOfView(item.view, locale), item.minutes);
    case 'called': return lines.last.called(item.name);
    case 'spot': return lines.last.spot(CHECKPOINT_TALK[locale].names[item.spot]);
    case 'cut': return lines.last.cut(item.line);
    case 'sameHour': return lines.last.sameHour(item.hour);
    case 'late': return lines.last.late(item.hour);
    case 'hour': return lines.last.hour(item.before, item.now);
    case 'together': return lines.last.together(item.count);
    case 'muted': return lines[when].muted;
    default: return lines[when][item.id](item.count);
  }
}
