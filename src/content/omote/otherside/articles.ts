import type { AnalysisBlock, GameAnalysis } from '../../game-analysis';
import type { Locale, LocalizedText as Text } from '../../interface-copy';
import type { OtherWords } from './index';

/** 記事の、もうひとつの文章。見出し・段落・図版の説明を、本文に出てくる順に入れ替える（足りない分は、いつものまま） */
interface OtherArticle {
  title: Text;
  heading: Text[];
  paragraph: Text[];
  image: Text[];
}

/** キーは記事の id。順に読むと、遊んでいた人の書き置きになっている */
export const OTHER_ARTICLES: Record<string, OtherArticle> = {
  'resident-evil-dda': {
    title: { ja: '弾を数えていた人は、まだ出てきていない', zh: '数子弹的那个人，到现在还没有出来', en: 'The One Counting Bullets Never Came Out' },
    heading: [
      { ja: 'あと二発', zh: '还剩两发', en: 'Two left' },
      { ja: 'ドアは外から閉まっている', zh: '门是从外面锁上的', en: 'The door is locked from the outside' },
      { ja: 'このセーブは、わたしではない', zh: '这个存档不是我存的', en: 'I did not make this save' },
    ],
    paragraph: [
      { ja: '弾はあと二発。廊下の足音が、ドアの前で止まった。', zh: '还剩两发子弹。走廊里的脚步声，停在了门口。', en: 'Two bullets left. The footsteps in the hallway stopped at the door.' },
      { ja: '撃たなかった。外に何人いるのか、分からなかったから。', zh: '我没有开枪。因为不知道外面有几个。', en: 'I did not fire. I could not tell how many were out there.' },
      { ja: 'このゲームは、残りの弾の数を知っている。なくなりそうになると、かならず一発だけ落ちている。', zh: '这个游戏知道我还剩几发。每次快用完的时候，地上总会刚好有一发。', en: 'The game knows how many I have. Whenever I am about to run out, there is always exactly one on the floor.' },
      { ja: 'だれかが置いているのだと思う。まだ終わってほしくないのだ。', zh: '我觉得是有人放在那里的。它不想让我这么快结束。', en: 'I think someone leaves it there. Someone who does not want this to end yet.' },
      { ja: '怖くなって電源を切った。次の日、セーブが少し先まで進んでいた。', zh: '我害怕了，关了机。第二天打开，存档比昨天往前走了一段。', en: 'I got scared and shut it down. The next day, the save was further along than I had left it.' },
      { ja: '画面の中の人は、動かずに立っていた。こちらを向いて。', zh: '屏幕里的人站着不动。脸朝着我这边。', en: 'The person on the screen was standing still, facing me.' },
      { ja: '左へ動かしたら、右を見た。わたしの後ろのほうを。', zh: '我按了向左，那个人却往右看。看的是我身后。', en: 'I pressed left. It looked right, at something behind me.' },
      { ja: '難しさを選ぶ画面に、知らない項目が増えていた。「帰れない」。', zh: '选择难度的画面，多了一个没见过的选项：“回不去”。', en: 'The difficulty screen had a new option: “No way back”.' },
      { ja: '選んでいない。選んでいないのに、始まった。', zh: '我没有选。没有选，它就自己开始了。', en: 'I did not choose it. It started anyway.' },
      { ja: 'これを読んだら、後ろのドアを確かめてください。', zh: '看到这里的话，请看一眼你身后的门。', en: 'If you have read this far, check the door behind you.' },
    ],
    image: [
      { ja: 'この部屋には、もう一人いる。', zh: '这个房间里，还有一个人。', en: 'There is someone else in this room.' },
      { ja: '村の人は、みんな同じほうを見ている。', zh: '村里的人，都在看同一个方向。', en: 'Everyone in the village is looking the same way.' },
      { ja: 'タイプライターが、ひとりで鳴った。', zh: '打字机自己响了起来。', en: 'The typewriter started on its own.' },
    ],
  },
  'zelda-openworld': {
    title: { ja: '地図にない場所へは、行かないでください', zh: '地图上没有的地方，请不要去', en: 'Do Not Go Where the Map Is Blank' },
    heading: [
      { ja: '丘の上で、だれかが手を振っている', zh: '山坡上有人在招手', en: 'Someone is waving from the hill' },
      { ja: '足あとが、ひとり分多い', zh: '脚印多了一排', en: 'One set of footprints too many' },
      { ja: '雨の中で立ち止まらないこと', zh: '不要在雨里停下来', en: 'Do not stop in the rain' },
    ],
    paragraph: [
      { ja: '地図は真っ白だった。よく見ると、指で押したあとが残っていた。', zh: '地图是空白的。仔细看，上面有手指按过的印子。', en: 'The map was blank. Looking closely, I saw marks where a finger had pressed.' },
      { ja: '丘を越えると、塔が見えた。一日歩いても、塔は近づかなかった。', zh: '翻过山坡，看见一座塔。走了一整天，塔还是那么远。', en: 'Over the hill I saw a tower. I walked all day and it never got closer.' },
      { ja: '振り返ると、足あとが二人分あった。', zh: '回头一看，地上有两个人的脚印。', en: 'I looked back. There were footprints for two.' },
      { ja: '火をつけると、炎がぜんぶ同じほうへ倒れた。風はなかった。', zh: '点了火，火苗全都朝同一个方向倒。那时候没有风。', en: 'I lit a fire and every flame leaned the same way. There was no wind.' },
      { ja: '草の中を、何かがついてくる。止まると、それも止まる。', zh: '草丛里有东西跟着我。我停下，它也停下。', en: 'Something follows me through the grass. When I stop, it stops.' },
      { ja: '雨の中に、人が立っていた。服が、少しも濡れていなかった。', zh: '雨里站着一个人。衣服一点也没有湿。', en: 'Someone was standing in the rain. The clothes were completely dry.' },
      { ja: '崖の途中で力が尽きた。落ちなかった。だれかが、手首をつかんでいた。', zh: '爬到一半，没有力气了。我没有掉下去，是有人抓着我的手腕。', en: 'Halfway up the cliff my strength ran out. I did not fall. Someone was holding my wrist.' },
      { ja: '次の日、地図に印がひとつ増えていた。いま、わたしがいる場所だった。', zh: '第二天，地图上多了一个标记。就在我现在的位置。', en: 'The next day there was one new mark on the map. It was where I am now.' },
    ],
    image: [
      { ja: '塔の上に、だれかいる。', zh: '塔顶上有人。', en: 'There is someone at the top of the tower.' },
      { ja: '馬が、ここから先へ進もうとしない。', zh: '到了这里，马不肯再往前走。', en: 'The horse will not go any further.' },
      { ja: '飛び降りたとき、影はついてこなかった。', zh: '飞下去的时候，影子没有跟来。', en: 'When I jumped, my shadow stayed behind.' },
    ],
  },
  'death-stranding': {
    title: { ja: 'ひとつだけ、まだ届いていない荷物がある', zh: '有一件货，一直没有送到', en: 'One Package Was Never Delivered' },
    heading: [
      { ja: '箱を開けないこと', zh: '不要打开箱子', en: 'Do not open the box' },
      { ja: '後ろに、もう一人いる', zh: '后面还有一个人', en: 'There is one more behind you' },
      { ja: '先に着いた人がいる', zh: '有人比你先到了', en: 'Someone got there first' },
      { ja: '受け取る人の名前', zh: '收货人的名字', en: 'The name of the recipient' },
    ],
    paragraph: [
      { ja: '伝票にはこうあった。「受け取る人は、もうずっと待っています」。', zh: '单子上写着：“收货的人，已经等了很久了。”', en: 'The slip said: “The recipient has been waiting for a very long time.”' },
      { ja: '箱は軽かった。半分ほど歩いたところで、中のものが動いた。', zh: '箱子很轻。走到半路，里面的东西动了一下。', en: 'The box was light. Halfway there, something inside it moved.' },
      { ja: '一歩歩くと、後ろでも一歩。荷物をおろすと、後ろでも何かをおろす音がした。', zh: '我走一步，后面也走一步。我放下箱子，后面也有人放下了什么。', en: 'I took a step, and there was a step behind me. I put down the box, and something was put down behind me.' },
      { ja: '転びそうになったとき、だれかが支えてくれた。この道には、わたししかいない。', zh: '快摔倒的时候，有人扶了我一把。可是这条路上只有我一个人。', en: 'When I was about to fall, someone caught me. I am the only one on this road.' },
      { ja: '雨宿りの小屋に、紙が貼ってあった。わたしの名前と、今日の日付が書いてあった。', zh: '避雨的地方贴着一张纸，上面是我的名字，还有今天的日期。', en: 'There was a paper pinned up in the shelter, with my name and the date of today.' },
      { ja: 'やっと届けた。出てきた人が言った。「この荷物は、ここから送ったものです」。', zh: '终于送到了。开门的人说：“这件货，就是从这里寄出去的。”', en: 'I delivered it at last. The person at the door said: “This was sent from here.”' },
      { ja: '宛名を、もう一度見た。これを読んでいる人の名前だった。', zh: '我又看了一眼收货人。写的是正在读这篇文章的人。', en: 'I looked at the recipient again. It was the person reading this.' },
    ],
    image: [
      { ja: '出発したときより、荷物が重い。', zh: '箱子比出发的时候重了。', en: 'The load is heavier than when it left.' },
      { ja: '道を直したのがだれなのか、分かっていない。', zh: '这条路是谁修好的，没有人知道。', en: 'No one knows who repaired this road.' },
      { ja: '中の明かりは、ずっとついている。だれもいない。', zh: '里面的灯一直亮着。可是没有人。', en: 'The light inside is always on. No one is there.' },
    ],
  },
};

export function articleOtherWords(article: GameAnalysis, locale: Locale): OtherWords {
  const other = OTHER_ARTICLES[article.id];
  if (!other) return {};
  const used: Record<AnalysisBlock['type'], number> = { heading: 0, paragraph: 0, image: 0 };
  return {
    title: other.title[locale],
    ...Object.fromEntries(article.blocks.map(({ type }, i) => [`block-${i}`, other[type][used[type]++]?.[locale]])),
  };
}
