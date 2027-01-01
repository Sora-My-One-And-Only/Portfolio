import type { Locale } from '../interface-copy';

export type WalkWord = 'over' | 'hey' | 'got' | 'wait' | 'seen';
interface Words extends Record<WalkWord, string> {
  home: string; read: string; /** 2 文に分けて持つ（文の途中では折らない） */ tagline: [string, string]; boards: string; arms: string;
  /** 場面に隠したものの、読み上げのための名前 */
  eggs: { radio: string; horn: string; balloon: string; flare: string };
  /** 近くへマウスを持っていくと聞こえる、友だちのおしゃべり。章の順 */
  chat: string[][];
}

/** Big Walk の世界だけの言葉 */
export const WALK_WORDS: Record<Locale, Words> = {
  ja: {
    home: '表紙へ戻る', read: 'この記事を読む', tagline: ['いっしょに歩こう。', '見せたいものは、道の途中に。'], boards: '作品を選ぶ', arms: '記事を選ぶ',
    eggs: { radio: '岩の上の無線機', horn: '石の上の拡声器', balloon: '木に引っかかった風船', flare: '砂にささった信号の棒' },
    over: 'もしもし？ こっちは対岸。なんで、みんなそっちにいるの？', hey: 'おーーーーい！', got: 'とどいた。', wait: '……あれ？', seen: 'これなら、遠くからでも見える。',
    chat: [['歩こう、歩こう。', 'つかまって、離さないで。', 'こっちの声、聞こえてる？', 'あっち、誰かいない？', '足に砂が入った。'], ['ちゃんと高く持ててる？', '耳がつかれた。', '風、つよいね。', 'まず、これ見て。'], ['ゆっくり、ゆっくり！', '左、そっちの左！', 'これ、いちばん好き。', '足もと気をつけて。'], ['ぜったい、こっち。', '地図、さかさまじゃない？', 'ここ、さっき通らなかった？', 'どっちも正解。'], ['電波、入った！', '動かないで、そのまま。', '上の景色、どう？', '足がしびれてきた。'], ['また歩こうね。', '着いたら、ひと声かけて。', '気をつけてねー。', '今日は、よく歩いた。']],
  },
  zh: {
    home: '回到封面', read: '读这篇文章', tagline: ['跟我们走一段吧，', '路上慢慢看。'], boards: '选择作品', arms: '选择文章',
    eggs: { radio: '石头上的对讲机', horn: '石头上的扩音喇叭', balloon: '卡在树上的气球', flare: '插在沙子里的信号棒' },
    over: '喂？我在对面。你们怎么都在那边？', hey: '喂————！', got: '够到了。', wait: '……等等。', seen: '这样，再远也看得见。',
    chat: [['走啊走啊。', '抓住，别松手。', '你也听得见我们说话吧？', '那边是不是有人？', '脚里进沙子了。'], ['我举得够高吗？', '耳朵酸了。', '风好大。', '先看我这块。'], ['慢点，慢点！', '左边，你的左边！', '我最喜欢这张。', '小心脚下。'], ['肯定是这边。', '地图拿反了吧？', '我们是不是走过这里？', '都对，都对。'], ['有信号了！', '别动，就这个姿势。', '上面风景好吗？', '脚要麻了。'], ['下次还一起走。', '到家说一声。', '慢走啊——', '今天走了好远。']],
  },
  en: {
    home: 'Back to the cover', read: 'Read this article', tagline: ['Walk with us.', 'The work is along the way.'], boards: 'Choose a work', arms: 'Choose an article',
    eggs: { radio: 'A walkie-talkie on the rock', horn: 'A loudhailer on a stone', balloon: 'A balloon caught in a tree', flare: 'A flare stuck in the sand' },
    over: 'Hello? I’m on the other side. Why is everyone over there?', hey: 'HEEEEEEY!', got: 'Got it.', wait: '… Oh.', seen: 'Now you can see us from anywhere.',
    chat: [['Walking, walking.', 'Got you. Don’t let go.', 'Can you hear us from there?', 'Is that someone over there?', 'There’s sand in my foot.'], ['Is this high enough?', 'My ears are tired.', 'Windy, isn’t it.', 'Read mine first.'], ['Slowly, slowly!', 'Left! Your other left!', 'This one’s my favourite.', 'Mind your step.'], ['It’s definitely this way.', 'Is the map upside down?', 'Haven’t we been here before?', 'Every way is right.'], ['We’ve got a signal!', 'Nobody move.', 'How’s the view up there?', 'My foot’s asleep.'], ['Let’s walk again soon.', 'Shout when you’re home.', 'Take care!', 'We went a long way today.']],
  },
};
