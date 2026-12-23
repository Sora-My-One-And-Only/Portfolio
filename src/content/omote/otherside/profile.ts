import type { LocalizedText as Text } from '../../interface-copy';
import { PROFILE_TOPICS } from '../../profile';
import { DESIGN_SKILLS } from '../../profile/skills';
import { MISSING_COPY, MISSING_FEATURES, MISSING_SECTIONS, MISSING_UNKNOWNS } from '../missing';
import { CHAPTER_ALIAS } from '../names';
import { PROFILE_WORDS, ROW_LABELS } from '../profile-words';
import type { OtherWords } from './index';

/** 自問自答の、もうひとつの答え（問いは同じまま。順番は content/profile/qa.ts と同じ） */
export const OTHER_ANSWERS: Text[] = [
  { ja: '後ろを振り返れなくすること。', zh: '让人不敢回头。', en: 'Making sure no one dares to look back.' },
  { ja: '先に、だれも見ていないか確かめます。', zh: '先看看，有没有人在看着我。', en: 'First I check whether someone is watching me.' },
  { ja: 'もう分かれません。いまは、わたししか残っていないので。', zh: '不会再有不一样的意见了。现在只剩我一个人。', en: 'We no longer disagree. I am the only one left.' },
  { ja: '最後まで残って、明かりを消す人。消しても、まただれかがつけます。', zh: '留到最后，负责关灯的人。可是关了以后，总有人又把灯打开。', en: 'The one who stays last and turns off the light. Someone always turns it back on.' },
  { ja: 'ここにいます。どこにも行っていません。', zh: '还在这里。我哪儿也没有去。', en: 'Still here. I never went anywhere.' },
  { ja: '動かずに待ちます。しばらくすると、だれかが続きを作ってくれます。', zh: '坐着不动，等一会儿。会有人替我接着做完。', en: 'I sit still and wait. After a while, someone finishes it for me.' },
  { ja: 'まず、出口を見ます。やめたくなるのは、その出口がなくなったときです。', zh: '先看出口在哪里。不想玩的时候，是发现出口不见了。', en: 'I look for the exit first. I want to quit when the exit is gone.' },
  { ja: 'ひとりで遊んでいたのに、後ろのだれかが、同時に笑ったとき。', zh: '明明是一个人在玩，身后却有人和我一起笑了出来。', en: 'When I was playing alone, and someone behind me laughed at the same moment.' },
  { ja: '山道で、ずっと手を振っていた人。あの人を入れたいです。まだ、振っているので。', zh: '山路上有个人，一直在朝我招手。我想把那个人放进去，因为现在还在招。', en: 'Someone on the trail who kept waving at me. I want to put that person in. The waving has not stopped.' },
  { ja: '一度だけ見た映画があります。あとで探したら、そんな映画はないと言われました。', zh: '有一部电影，我只看过一次。后来去找，大家都说从来没有这部电影。', en: 'A film I saw only once. When I looked for it later, everyone said it was never made.' },
];

/** スキルの、もうひとつの説明（キーは content/profile/skills.ts の code） */
export const OTHER_SKILLS: Record<string, Text> = {
  BATTLE: { ja: 'あなたがいつ後ろへ下がるか、もう知っています。', zh: '你什么时候会往后退，已经知道了。', en: 'Already knows when you will step back.' },
  LEVEL: { ja: 'すべての道を、一度は歩きました。一本だけ、入ったきり戻っていません。', zh: '每条路都走过一遍。只有一条，走进去就没有再出来。', en: 'Walked every path once. Went into one of them and never came out.' },
  PROTOTYPE: { ja: '作ったものが、夜中にひとりで動きだします。', zh: '做出来的东西，到了半夜会自己动起来。', en: 'The things that were made start running by themselves at night.' },
  'GAME FEEL': { ja: 'あなたがマウスを動かすと、向こう側でも手が動きます。', zh: '你移动鼠标的时候，对面也有一只手在动。', en: 'When you move the mouse, a hand on the other side moves too.' },
  BALANCE: { ja: '表のいちばん下に、毎日ひとつ、知らない数字が増えています。', zh: '表格的最后一行，每天都会多出一个没见过的数字。', en: 'Every day, one more number nobody typed appears at the bottom of the sheet.' },
  'UI / UX': { ja: '見えていないものがあります。見ないほうがいいので、隠しました。', zh: '有些东西你没有看见。不看比较好，所以藏起来了。', en: 'There is something you have not noticed. It is better that way, so it was hidden.' },
  SPEC: { ja: '仕様書は途中から、だれの字でもなくなっています。', zh: '设计文档写到一半，后面的字迹谁也不认识。', en: 'Halfway through the document, the handwriting stops being anyone we know.' },
  ANALYSIS: { ja: '遊んだ人のことを、すべて書きとめてあります。あなたの分もあります。', zh: '玩过的人，全都记下来了。你也在里面。', en: 'Everyone who played has been written down. You are in there too.' },
};

const each = (locale: 'ja' | 'zh' | 'en', key: string, list: Text[]) =>
  Object.fromEntries(list.map((text, i) => [`${key}-${i}`, text[locale]]));

/** 自己紹介ページの、もうひとつの文章。自己紹介は「尋ね人」になる */
export const profileOtherWords = (locale: 'ja' | 'zh' | 'en'): OtherWords => {
  const words = PROFILE_WORDS[locale];
  return {
    title: CHAPTER_ALIAS.about[locale],
    ...Object.fromEntries(PROFILE_TOPICS.map(topic => [`tab-${topic}`, words.cards[topic].title])),
    ...Object.fromEntries(Object.entries(ROW_LABELS).map(([key, label]) => [`row-${key}`, label[locale]])),
    basic: MISSING_COPY.basic[locale],
    ...each(locale, 'heading', MISSING_SECTIONS.map(section => section.heading)),
    ...each(locale, 'body', MISSING_SECTIONS.map(section => section.body)),
    interests: words.interests,
    interestNote: MISSING_COPY.interestNote[locale],
    games: words.favoriteGames,
    strengths: MISSING_COPY.features[locale],
    ...each(locale, 'strengths-title', MISSING_FEATURES.map(item => item.title)),
    ...each(locale, 'strengths-body', MISSING_FEATURES.map(item => item.body)),
    weaknesses: MISSING_COPY.cautions[locale],
    ...each(locale, 'weaknesses-title', MISSING_UNKNOWNS.map(item => item.title)),
    ...each(locale, 'weaknesses-body', MISSING_UNKNOWNS.map(item => item.body)),
    ...each(locale, 'answer', OTHER_ANSWERS),
    designSkills: words.designSkills,
    toolSkills: words.toolSkills,
    ...Object.fromEntries(DESIGN_SKILLS.map(({ code }) => [`skill-${code}`, OTHER_SKILLS[code]?.[locale]])),
  };
};
