import type { GameAnalysis } from './types';

export const OUTER_WILDS: GameAnalysis = {
  id: 'outer-wilds',
  title: {
    zh: '太阳每 22 分钟炸一次，整个宇宙都不等你',
    ja: '22分ごとに太陽が爆発する宇宙は、だれも待ってくれない',
    en: 'The Sun Explodes Every 22 Minutes, and Nothing Waits for You',
  },
  game: {
    zh: '星际拓荒',
    ja: 'Outer Wilds',
    en: 'Outer Wilds',
  },
  category: {
    zh: '关卡与低引导',
    ja: 'レベル設計・弱誘導',
    en: 'Level Design & Low Guidance',
  },
  cover: 'analysis/hero-ow.webp',
  focus: '94%',
  credit: '© 2020 Mobius Digital, LLC. Published by Annapurna Interactive.',
  summary: {
    zh: '没有任务清单，装备也不会升级，能带进下一次循环的只有你已经知道的事。与此同时，沙子在流，地面在塌，十分钟前能去的地方，现在可能已经进不去了。',
    ja: '任務の一覧も装備の強化もない。次のループへ持っていけるのは、自分が知ったことだけ。そのあいだも砂は流れ、地面は崩れ、行ける場所が変わっていく。',
    en: 'There is no quest list and nothing to upgrade. All you carry into the next loop is what you have learned. Meanwhile the sand keeps flowing, the ground keeps falling in, and a place you could reach ten minutes ago may be closed.',
  },
  blocks: [
    {
      type: 'paragraph',
      text: {
        zh: '多数探索游戏靠三样东西推着玩家前进：任务清单、装备成长，以及“你不到场，剧情就不会发生”的默契。《星际拓荒》三样都不要。拿到发射码之后，想去哪颗星球都可以。但在余烬双星的洞穴里多走错几分钟，流沙就会灌满通道，把人压死。在篝火边重新醒来时，规则已经很清楚：这个世界按自己的时间运转。',
        ja: '多くの探索ゲームは、三つのもので人を前に進ませる。クエスト一覧、装備の成長、そして「プレイヤーが来るまで何も起きない」という約束だ。『Outer Wilds』はどれも使わない。発射コードを受け取れば、どの星へ行ってもいい。ただ、燃え盛る双子星の洞窟で数分迷えば、砂が通路を埋めて押し潰される。焚き火のそばで目を覚ます頃には、ルールがわかっている。この世界は自分の時間で動いている。',
        en: 'Most exploration games use three things to move players forward: a quest list, better gear, and the understanding that nothing happens until you arrive. Outer Wilds uses none of them. Once you have the launch codes you can fly to any planet. But take a few wrong turns in the caves of Ember Twin and rising sand fills the passage and crushes you. When you wake by the campfire, the rule is clear: this world runs on its own time.',
      },
    },
    {
      type: 'heading',
      text: {
        zh: '22 分钟里，关卡一直在变',
        ja: '22分の間、レベルは変わり続ける',
        en: 'The Levels Keep Changing for 22 Minutes',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '这里的时间会直接改变能去的地方。沙漏双星之间，沙子不断从一颗流向另一颗：余烬双星的洞穴只有前几分钟能深入，灰烬双星的高塔要到后半段才会露出来。碎空星的地表不断塌进中心的黑洞，那座从地面爬不上去的量子知识之塔，最后也会掉进去，从星系边缘的白洞出来，这时在失重环境里就能直接飘进门。深巨星的龙卷风会把整座岛抛到太空，再摔回海面。时间一到，超新星爆发，一切重来。所以“什么时候去”和“去哪里”同样重要，同一颗星球早到十分钟和晚到十分钟，要解决的问题并不一样。',
        ja: 'ここでは、時間が行ける場所を直接変える。双子星では、砂が一方からもう一方へ流れ続ける。燃え盛る双子星の洞窟は最初の数分しか奥まで入れず、灰の双子星の塔は後半にならないと現れない。脆い空洞の地表は中心のブラックホールへ崩れ落ち、地上から登れない「量子の知識の塔」も、最後には落ちて星系の端のホワイトホールから出てくる。無重力なら、そのまま入口へ漂っていける。巨人の大海では、竜巻が島ごと宇宙へ放り上げ、また海に落とす。時間が来れば超新星爆発で最初に戻る。だから「いつ行くか」は「どこへ行くか」と同じくらい重要で、同じ星でも10分違えば解くべき問題が変わる。',
        en: 'Time here directly changes where you can go. Sand keeps flowing between the Hourglass Twins: the caves on Ember Twin can only be explored deeply in the first few minutes, and the towers on Ash Twin only appear later. Brittle Hollow’s crust keeps falling into the black hole at its center. The Tower of Quantum Knowledge, which you cannot climb from the ground, eventually falls in too and comes out of the White Hole at the edge of the system, where you can simply float inside. On Giant’s Deep, cyclones throw whole islands into space and drop them back into the sea. When time runs out, a supernova resets everything. When you go therefore matters as much as where, and the same planet poses a different problem ten minutes later.',
      },
    },
    {
      type: 'image',
      src: 'analysis/ow-ship.webp',
      caption: {
        zh: '飞船驾驶舱外，所有星球都在按各自的轨道运行，不会因为玩家没到而停下。',
        ja: 'コックピットの外では、すべての惑星が軌道を回り続ける。プレイヤーがいなくても止まらない。',
        en: 'Outside the cockpit, every planet keeps to its orbit whether or not you are there.',
      },
    },
    {
      type: 'heading',
      text: {
        zh: '没有箭头，但处处有线索',
        ja: '矢印はないが、手がかりはある',
        en: 'No Arrows, but Plenty of Leads',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '低引导不等于没有引导。《星际拓荒》至少做了三层。第一层是声音：信号镜能听到其他旅行者的班卓琴、口哨和口琴，顺着音乐就能找到人。第二层是文字：挪麦人的留言通常只有几句，结尾往往提到另一颗星球上的事，自然成了下一个目标。第三层是飞船日志：传闻模式会把线索连成关系图，还有没查清的地方会显示橙色标记。玩家自己决定去哪，忘了线索或漏了东西，也有办法查回来。',
        ja: '誘導が弱いことと、誘導がないことは違う。『Outer Wilds』には少なくとも三つの層がある。一つ目は音。シグナルスコープで他の旅人のバンジョーや口笛、ハーモニカが聞こえ、音をたどれば会える。二つ目は文字。ノマイの記録はたいてい数行で、最後に別の星の話が出てくることが多く、それが次の目的になる。三つ目は航行記録。噂モードが手がかりを相関図にまとめ、調べ残しにはオレンジの印がつく。行き先は自分で決め、忘れたり見落としたりしても、後から確認できる。',
        en: 'Light guidance is not the same as none. Outer Wilds has at least three layers. The first is sound: the Signalscope picks up other travelers’ banjo, whistling and harmonica, and following the music leads you to them. The second is text: Nomai messages are usually a few lines long and often end by mentioning something on another planet, which becomes your next goal. The third is the ship log: Rumor Mode links clues into a map and marks anything unfinished in orange. You choose where to go, and if you forget or miss something, you can look it up.',
      },
    },
    {
      type: 'image',
      src: 'analysis/ow-text.webp',
      caption: {
        zh: '挪麦人的留言。篇幅很短，但会提到别处发生的事。',
        ja: 'ノマイの記録。短い文章の中に、別の場所の話が出てくる。',
        en: 'A Nomai message. It is short, but it mentions something happening elsewhere.',
      },
    },
    {
      type: 'heading',
      text: {
        zh: '小星球，和不会丢的钥匙',
        ja: '小さな惑星と、失くさない鍵',
        en: 'Small Planets and a Key You Cannot Lose',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '这里的星球很小，一两分钟就能走一圈。对太空题材来说，这个比例解决了一个常见问题：真实的距离会带来大量空白的赶路时间。缩小之后，飞船一落地就能看到地标，脚下就是遗迹入口，内容密度可以和室内关卡相比。',
        ja: '惑星は小さく、1〜2分で一周できる。宇宙を扱うゲームにとって、この縮尺はよくある問題の解決策になる。現実的な距離では、何もない移動が長くなるからだ。縮めたことで、着陸すればすぐ目印が見え、足元に遺跡の入口がある。密度は屋内のレベルに近い。',
        en: 'The planets are small enough to walk around in a minute or two. For a space game, this scale solves a common problem, since realistic distances mean long stretches of empty travel. At this size you land and immediately see a landmark, with the entrance to a ruin at your feet. The density is close to that of an indoor level.',
      },
    },
    {
      type: 'image',
      src: 'analysis/ow-village.webp',
      caption: {
        zh: '木炉星的村子。零重力维修、小侦察兵、信号镜和量子碎片，都放在出发前会经过的路上。',
        ja: '木の炉辺の村。無重力作業、偵察機、シグナルスコープ、量子の欠片が、出発までの道沿いに置かれている。',
        en: 'The village on Timber Hearth. Zero-G repairs, the Scout, the Signalscope and a quantum shard are all placed along the way to launch.',
      },
    },
    {
      type: 'paragraph',
      text: {
        zh: '更特别的是成长方式。从开头到结局，玩家的装备几乎没有变化，真正增加的只有知识。黑棘星的鮟鱇鱼会吞掉飞船，但余烬双星的化石会告诉你它没有视力，只靠声音捕猎，于是关掉引擎、靠惯性飘过去就行。量子月亮会消失，知道“被观察时不会移动”之后，用小侦察兵拍照就能留住它。这些地方从第一分钟起就能进入，拦住玩家的只有不知道方法。代价是它很难重玩，答案一旦知道，就无法再解开一次。不过也正因为如此，每个答案都完全属于玩家自己。',
        ja: 'さらに独特なのは成長の仕方だ。最初から最後まで装備はほとんど変わらず、増えるのは知識だけ。闇のイバラのアンコウは船を呑み込むが、燃え盛る双子星の化石を調べると、目が見えず音で狩りをするとわかる。それなら、エンジンを切って慣性で通り抜ければいい。消えてしまう量子の月も、「観察されている間は動かない」と知れば、偵察機の写真で留めておける。どちらも最初の1分から行ける場所で、足りないのは方法を知っていることだけだ。その代わり、遊び直すのは難しい。一度わかった答えは、もう解けない。だからこそ、どの答えも自分で見つけたものになる。',
        en: 'The way you progress is more unusual still. Your equipment barely changes from start to finish; the only thing that grows is what you know. The anglerfish in Dark Bramble swallow ships, but a fossil on Ember Twin shows that they are blind and hunt by sound, so you cut the engine and drift past. The Quantum Moon vanishes, but once you learn that it cannot move while observed, a Scout photo holds it in place. You could reach both from the first minute; all that is missing is knowing how. The cost is that it is hard to replay, because an answer you know cannot be solved again. It is also why every answer feels like your own.',
      },
    },
  ],
};
