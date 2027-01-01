import type { Locale } from '../content/interface-copy';

/**
 * 日本語の題名を、言葉の切れ目で折り返すとき（styles/world.css の word-break: auto-phrase）、
 * ブラウザーは「は、なぜ」を「は、な／ぜ」と読みちがえる。「なぜ」の前では折り返せて、途中では切れないように、目に見えない印を挟む。
 * 題名を入れる所がせまいページでは、locale も渡す：言葉の途中で切れるのを、もっと細かく防ぐ
 */
export const phrase = (text: string, locale?: Locale) => {
  if (locale === 'zh') return whole(text);
  const shown = text.replaceAll('なぜ', '\u200bな\u2060ぜ');
  return locale === 'ja' ? shown.replace(JOINT, '$&\u200b').replace(/』(?=[ぁ-ん])|年(?=\d+月)/g, '$&\u2060') : shown;
};

/** 1 行に入りきらない長い名前の、つなぎ目。「バイオハザー／ド」ではなく「バイオ／ハザード」と折れるようにする。後ろの助詞は、名前から離さない。幅の狭い表に入る、作品の項目（3DアクションRPG・企画書・チーム制作）や、学校名・卒業予定も、同じようにする */
const JOINT = /バイオ(?=ハザード)|エルデン(?=リング)|アクション(?=RPG)|弾幕(?=ローグ)|・(?=チーム制作)|工学院(?=八王子)|月(?=卒業)/g;
/** 中国語には auto-phrase が効かず、「快／递」のように、言葉の途中で折れる。ブラウザーの辞書で言葉に区切り、その中だけを、目に見えない印でつなぐ */
const words = 'Segmenter' in Intl ? new Intl.Segmenter('zh', { granularity: 'word' }) : null;
const whole = (text: string) => (words ? Array.from(words.segment(text), ({ segment }) => (/^\p{Script=Han}+$/u.test(segment) ? [...segment].join('\u2060') : segment)).join('') : text);
