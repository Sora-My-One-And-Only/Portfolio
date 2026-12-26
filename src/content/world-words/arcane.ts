import type { Locale } from '../interface-copy';

/** 大きな輪に書く、4 つの呪文。1 つの呪文は 7 節。日本語は、ゲームの中で実際に唱えるもの（火：煉獄星墜・水：深淵の奔流・雷：神罰の極雷・風：天嵐の王域） */
export const VERSES: Record<Locale, readonly (readonly string[])[]> = {
  ja: [
    ['紅蓮よ', '弾となれ', '天を灼き', '地を焦がし', '劫火と成せ', '万象を呑み', '灰燼に帰せ'],
    ['碧水よ', '逆巻け', '奔流を束ね', '激流と化し', '深淵より', '天を衝く柱となり', '呑み尽くせ'],
    ['紫電よ', '天を裂け', '雷雲を呼び', '轟け', '天罰を宿し', '轟雷と成り', '審判を下せ'],
    ['烈風よ', '唸りを上げ', '渦を巻き', '風陣を結べ', '舞うは嵐', '奏でるは災禍', 'その調べに沈め'],
  ],
  zh: [
    ['红莲啊', '化作飞弹', '灼烧苍天', '焦灼大地', '燃成劫火', '吞尽万象', '尽归灰烬'],
    ['碧水啊', '逆卷而起', '汇聚奔流', '化作激流', '自深渊中', '化为冲天之柱', '吞没一切'],
    ['紫电啊', '撕裂苍天', '唤来雷云', '轰鸣吧', '身负天罚', '化作轰雷', '降下审判'],
    ['烈风啊', '发出咆哮', '卷起漩涡', '结成风阵', '起舞的是风暴', '奏响的是灾祸', '沉入这曲调吧'],
  ],
  en: [
    ['O crimson flame', 'be my bullet', 'sear the heavens', 'scorch the earth', 'grow into hellfire', 'swallow all things', 'and leave only ash'],
    ['O azure water', 'surge and swirl', 'bind the torrents', 'become the rapids', 'out of the abyss', 'rise, a pillar to the sky', 'and drown them all'],
    ['O violet lightning', 'split the sky', 'call the thunderheads', 'roar', 'bear the wrath of heaven', 'become the thunder', 'and pass judgment'],
    ['O raging wind', 'let out your howl', 'whirl and turn', 'weave the circle of wind', 'the dance is a storm', 'the song is ruin', 'sink into its melody'],
  ],
};

/** 表紙の小さなうさぎが、声に出して唱える、3 節の呪文（火・水・雷・風）。日本語は、ゲームの詠唱のまま。声もゲームのもの（scripts/make-arcane-sounds.py） */
export const CHANTS: Record<Locale, readonly (readonly string[])[]> = {
  ja: [['紅蓮よ', '我を包み', '爆ぜろ'], ['碧水よ', '逆巻け', '地より穿て'], ['紫電よ', '天を裂け', '落ちて貫け'], ['烈風よ', '唸りを上げ', '吹き飛ばせ']],
  zh: [['红莲啊', '将我包围', '炸裂吧'], ['碧水啊', '逆卷而起', '自大地贯穿'], ['紫电啊', '撕裂苍天', '落下，贯穿吧'], ['烈风啊', '发出咆哮', '吹飞一切']],
  en: [['O crimson flame', 'wrap around me', 'and burst'], ['O azure water', 'surge and swirl', 'strike from below'], ['O violet lightning', 'split the sky', 'fall and pierce'], ['O raging wind', 'let out your howl', 'blow them away']],
};

/** motto は、企画書の 1 行。表紙の余白に書く */
export const ARCANE_WORDS: Record<Locale, { home: string; prev: string; next: string; list: string; read: string; motto: readonly string[] }> = {
  ja: { home: 'ページの先頭へ', prev: '前の作品', next: '次の作品', list: '作品の一覧', read: 'この記事を読む', motto: ['今撃つか。', 'もう一節、唱えるか。'] },
  zh: { home: '回到页面开头', prev: '上一个作品', next: '下一个作品', list: '作品列表', read: '读这篇', motto: ['现在就放，', '还是再念一节？'] },
  en: { home: 'Back to the top', prev: 'Previous work', next: 'Next work', list: 'Works', read: 'Read this one', motto: ['Fire now,', 'or chant one more verse?'] },
};

/** 余白に隠した落書き（彩蛋）の、読み上げのための名前。画面には出さない */
export const ARCANE_EGGS: Record<Locale, { chant: string; blot: string; bird: string; lap: string }> = {
  ja: { chant: '呪文を唱えている小さなうさぎ', blot: '紙に落ちたインクのしみ', bird: '風に浮かぶ手紙', lap: '輪の上で眠っているうさぎ' },
  zh: { chant: '正在念咒的小兔子', blot: '滴在纸上的墨渍', bird: '浮在风里的信', lap: '在圆环上睡觉的兔子' },
  en: { chant: 'A tiny rabbit chanting a spell', blot: 'An ink blot on the paper', bird: 'A letter floating in the wind', lap: 'A rabbit asleep on the ring' },
};
