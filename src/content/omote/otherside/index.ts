/**
 * 表版の 2 階層目で、いつもの文章がときどき入れ替わる「もうひとつの文章」。
 * キーは、画面の部品が common/Say に付けている id。ここに無いところは、いつもの文章のまま変わらない。
 * 応募に関わる値（氏名・学校・担当・連絡先など）は入れ替えない。
 */
export type OtherWords = Record<string, string | undefined>;

export { profileOtherWords } from './profile';
export { workOtherWords } from './works';
export { articleOtherWords } from './articles';
