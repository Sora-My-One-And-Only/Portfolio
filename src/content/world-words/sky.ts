import type { CrabId } from '../../lib/voyage/crabs';
import type { DrakeLine } from '../../lib/voyage/drake';
import type { Locale } from '../interface-copy';

/** GRANBLUE FANTASY: Relink の世界だけの言葉。隠してある物（彩蛋）の名前（読み上げと、Tab で選んだとき用） */
export const SKY_WORDS: Record<Locale, Record<CrabId | 'crew' | 'drake', string>> = {
  ja: { mill: '茂みから出ている 2 本の耳', town: 'お城の見張り', fields: '麦畑のかげ', map: '地図のすみの落書き', ruin: 'アーチの上の石', crew: '船に集まったカニたち', drake: '船のそばを飛ぶ、赤い子' },
  zh: { mill: '灌木丛里冒出的两只耳朵', town: '城堡上的哨兵', fields: '麦田里的动静', map: '地图角落的涂鸦', ruin: '拱门顶上的石头', crew: '船上的螃蟹们', drake: '船边会飞的红色小家伙' },
  en: { mill: 'Two ears sticking out of a bush', town: 'The guard on the castle wall', fields: 'Something moving in the wheat', map: 'A doodle in the corner of the map', ruin: 'The stone on top of the arch', crew: 'The crabs aboard the ship', drake: 'The little red one flying by the ship' },
};

/** 赤い子の言うこと。どう見ても翼の付いたうさぎなのに、竜だと言いはる */
export const DRAKE_SAYS: Record<Locale, Record<DrakeLine, string>> = {
  ja: {
    who: 'トカゲ？ いま、だれのことトカゲって言った？',
    fur: '毛の生えたトカゲ、見たことある？ ないでしょ。',
    proof: '翼があって、角があって、火もふける。どこから見ても竜だよ。',
    ears: '耳が長いのは……竜にも、そういうのがいるの！',
    threat: 'もう一回言ったら、ほんとに火をふくからね。',
    cough: 'けほっ……いまのは、風が強かっただけ。',
    crabs: '船にカニが乗ってる。だれが呼んだの？',
    all: 'カニが全員そろった！ 今夜は鍋……うそうそ、にらまないで。',
    dusk: 'もう日が暮れるよ。まだ、ぼくのこと見てるの？',
    name: '今度来るときは、ちゃんと竜って呼んでよね。',
    apple: 'りんごも持ってきて。にんじんでもいい……いや、竜はにんじんなんて食べない。',
  },
  zh: {
    who: '蜥蜴？你说谁是蜥蜴？',
    fur: '你见过带毛的蜥蜴吗？没有吧。',
    proof: '有翅膀，有角，还会喷火。哪样不是龙？',
    ears: '耳朵长怎么了？龙的耳朵本来就这么长！',
    threat: '再叫一次，我真喷火了啊。',
    cough: '咳……刚才那个不算，风太大。',
    crabs: '船上怎么有螃蟹？谁叫来的？',
    all: '螃蟹全到齐了！今晚吃火……我开玩笑的，别瞪我。',
    dusk: '天都快黑了，还没看够我？',
    name: '下次来，记得叫我龙。',
    apple: '再带个苹果来。胡萝卜也行……不对，龙不吃胡萝卜。',
  },
  en: {
    who: 'Lizard? Who are you calling a lizard?',
    fur: 'Ever seen a lizard with fur? Didn’t think so.',
    proof: 'Wings. Horns. Fire. That’s a dragon, start to finish.',
    ears: 'So my ears are long. Some dragons are like that!',
    threat: 'Say it one more time and I really will breathe fire.',
    cough: '*cough* …That one didn’t count. It was windy.',
    crabs: 'Hey. Who let crabs on the ship?',
    all: 'That’s every last crab! Crab stew tonig— kidding. Stop glaring at me.',
    dusk: 'It’s getting dark. Still staring at me?',
    name: 'Next time, call me a dragon. Properly.',
    apple: 'And bring an apple. A carrot’s fine too… no, wait. Dragons don’t eat carrots.',
  },
};
