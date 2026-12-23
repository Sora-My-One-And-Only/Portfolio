import type { LocalizedText as Text } from '../interface-copy';

/* ------------------------------------------------------------------
 * 自問自答の補足プロフィール（10問）
 * 対談ではなく自分への問いかけとして、設計観・検証・チーム開発・日常の視点を掘り下げる
 * ------------------------------------------------------------------ */

export interface ProfileQA {
  q: Text;
  a: Text;
}

export const PROFILE_QA: ProfileQA[] = [
  {
    q: {
      ja: 'いいバトルやレベルに、いちばん必要なものは？',
      zh: '好的战斗和关卡，最重要的是什么？',
      en: 'What matters most in good combat and good levels?',
    },
    a: {
      ja: 'バトルは、攻めるか引くかで迷えることと、ボタンを押したときに気持ちいいことです。レベルは、説明がなくてもどこへ行けばいいか分かって、進み方を自分で考えられることだと思います。',
      zh: '战斗的话，要让玩家会犹豫“现在上还是不上”，而且按下去手感要好。关卡的话，不用写说明也知道该往哪走，同时又能自己想办法过去。',
      en: 'In combat, you should have to stop and wonder whether to go in or not, and pressing the button should feel good. In a level, you should know where to go without being told, and still be able to work out your own way through.',
    },
  },
  {
    q: {
      ja: '最初に確かめるのは、アイデア？それとも手触り？',
      zh: '刚开始做的时候，先看点子还是先调手感？',
      en: 'At the start, do I check the idea or the feel?',
    },
    a: {
      ja: 'アイデアが先です。簡単なものを作って遊んでみて、おもしろくなければ、手触りをよくしてもあまり変わらないと思うからです。おもしろいと分かってから、手触りに時間をかけます。',
      zh: '先看点子。做个很简单的版本玩一下，要是本身不好玩，手感调得再好也没多大用。确定好玩了，再花时间调手感。',
      en: 'The idea. I make something very simple and play it. If it isn’t fun, better controls won’t change much. Once I know it’s fun, I spend time on the feel.',
    },
  },
  {
    q: {
      ja: 'チームで意見が分かれたら、どうする？',
      zh: '团队里意见不一样的时候，怎么办？',
      en: 'What do I do when the team disagrees?',
    },
    a: {
      ja: 'まず、プレイヤーにどう感じてほしいのかを、みんなで確認します。それでも決まらなければ、両方を小さく作って、遊んでみて決めます。話しつづけるより早いです。',
      zh: '先一起确认，我们想让玩家有什么感觉。还是定不下来的话，就把两种都简单做出来，玩过再决定。比一直争下去快。',
      en: 'First we check what we want the player to feel. If that doesn’t settle it, we make a small version of each, play them and pick one. It’s faster than arguing.',
    },
  },
  {
    q: {
      ja: 'チームでは、どんな役割をやりたい？',
      zh: '在团队里，想做什么样的角色？',
      en: 'What do I want to do on a team?',
    },
    a: {
      ja: 'バトルやレベルを考えながら、試作品やツールも作る役がいいです。プログラマーやデザイナーに、やりたいことを伝えやすくなるからです。思ったことをはっきり言い合えて、すぐに試せるチームだとうれしいです。',
      zh: '想负责战斗和关卡，同时也做原型和工具，这样跟程序、美术说想法的时候更容易讲明白。希望团队里大家有话直说，想到什么能马上试。',
      en: 'I’d like to work on combat and levels while also making prototypes and tools, because that makes it easier to show programmers and artists what I mean. I’d be happy on a team where people speak plainly and can try things right away.',
    },
  },
  {
    q: {
      ja: '3〜5年後、どんなプランナーになっていたい？',
      zh: '3～5 年后，想成为什么样的策划？',
      en: 'What kind of designer do I want to be in 3 to 5 years?',
    },
    a: {
      ja: 'バトルやレベルを任せてもらえて、それをどう実装するかまで分かるプランナーになりたいです。その先は、ゲーム全体のことも勉強して、いつか作品の方向を決める側に立ちたいです。',
      zh: '想成为能独立负责战斗或关卡的策划，而且知道这些东西在技术上怎么做出来。再往后，也想多了解整个游戏是怎么做的，有一天能参与决定一部作品往哪个方向走。',
      en: 'I want to be a designer who can be trusted with combat or levels and who knows how they get implemented. After that, I want to learn how a whole game comes together and one day help decide where a game goes.',
    },
  },
  {
    q: {
      ja: '行きづまったときは、どうする？',
      zh: '卡住的时候，怎么办？',
      en: 'What do I do when I’m stuck?',
    },
    a: {
      ja: '人に遊んでもらって、どこで止まるかを横で見ます。似たゲームの、うまくいったものといかなかったものを見比べることもあります。それでもだめなら、散歩や登山に行ったり、写真を撮ったりして、いったん離れます。',
      zh: '找别人来玩，在旁边看他卡在哪里。也会去看同类的游戏，做得好的和做得不好的都看。还是不行的话，就去散步、爬山、拍照，先放一放。',
      en: 'I ask someone to play it and watch where they stop. I also compare similar games, both the ones that worked and the ones that didn’t. If that doesn’t help, I go for a walk, a hike or some photos and leave it for a while.',
    },
  },
  {
    q: {
      ja: '新しいゲームで最初に見るところは？やめたくなるのは？',
      zh: '玩新游戏先看哪里？什么时候会不想玩？',
      en: 'What do I look at first in a new game, and what makes me quit?',
    },
    a: {
      ja: '最初に見るのは、動いたり攻撃したりしたときの反応です。やめたくなるのは、数字の都合が見えてしまったとき、話と遊びが合っていないとき、同じことをずっとやらされるときです。',
      zh: '先看走路、攻击的时候反应快不快。不想玩的情况有几种：一眼看得出是在用数值卡我，剧情和玩法对不上，或者一直让我重复做同一件事。',
      en: 'First I check how it responds when I move and attack. I want to quit when I can see the numbers being rigged, when the story and the gameplay don’t match, or when I’m made to do the same thing over and over.',
    },
  },
  {
    q: {
      ja: 'ゲームをしていて、いちばん心が動くのは？',
      zh: '玩游戏的时候，什么最打动我？',
      en: 'What moves me most in a game?',
    },
    a: {
      ja: '自分で見ていて仕組みに気づいたとき、強い敵の動きが読めてぎりぎりで勝てたとき、いい場面で音楽が重なったとき、長く歩いた先で景色が開けたとき。自分で遊んでたどり着いたものは、よく覚えています。',
      zh: '自己看出机关是怎么回事的时候，看懂了强敌的动作、差一点就输却赢了的时候，关键时刻音乐刚好响起来的时候，还有走了很久、眼前突然开阔的时候。自己玩出来的东西，会记得很久。',
      en: 'When I figure out how something works just by watching. When I read a tough enemy and barely win. When the music comes in at the right moment. When the view opens up after a long walk. I remember the things I got to by playing.',
    },
  },
  {
    q: {
      ja: '登山や旅行、写真から、ゲームに入れたいものは？',
      zh: '登山、旅行和拍照里，有什么想放进游戏的？',
      en: 'What would I bring into a game from hiking, travel and photography?',
    },
    a: {
      ja: '尾根に出て急に景色が開けたときの気持ちや、知らない町で次の角を曲がってみたくなる感じです。写真を撮っていると、光や霧で奥行きが変わるのも気になります。長い道を一人で歩いているときの静かさも、ゲームに入れてみたいです。',
      zh: '爬上山脊，眼前一下子开阔的感觉。在陌生的街上，总想再拐过下一个路口看看的感觉。拍照的时候会注意到，光和雾能让画面变得很深。还有一个人走很长的路时的那种安静，也想放进游戏里。',
      en: 'The feeling of reaching a ridge and suddenly seeing everything. Wanting to turn one more corner in a town I don’t know. Taking photos, I notice how light and mist add depth. I’d also like to put in the quiet of walking a long road alone.',
    },
  },
  {
    q: {
      ja: 'アニメや小説、映画では、どんなものに影響を受けた？',
      zh: '动画、小说和电影里，受到过哪些影响？',
      en: 'What has influenced me in anime, novels and film?',
    },
    a: {
      ja: '全部は説明しないで、見る人に任せる話が好きです。つらい旅の中で仲間と強くなっていく話や、途中で世界の見え方がひっくり返る話も好きです。映画では、カメラの動きや、光と音の使い方をよく見ています。',
      zh: '喜欢不把话说完、留给观众自己去想的故事。也喜欢一群人在艰难的旅途里慢慢变强的故事，还有看到一半，发现世界跟自己想的完全不一样的故事。看电影的时候，会留意镜头怎么动，光和声音怎么用。',
      en: 'I like stories that don’t explain everything and leave some of it to you. I also like ones where people grow stronger together on a hard journey, or where the world turns out to be nothing like you thought. In films, I watch how the camera moves and how light and sound are used.',
    },
  },
];
