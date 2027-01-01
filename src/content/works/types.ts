import type { Locale } from '../interface-copy';

export interface ProjectSpec {
  id: string;
  code: string;
  span: 'wide' | 'normal';
  image: string;
  /** 省資源モードで一覧だけを縮小したときの原画 */
  fullImage?: string;
  /** 絵の主役がいる所（object-position）。絵と比の違う枠に入れるときに使う */
  focus: string;
  roleTag: Record<Locale, string>;
  /** 担当：このプロジェクトで自分が担ったこと */
  role: Record<Locale, string>;
  engineTag: string;
  year: string;
  title: Record<Locale, string>;
  summary: Record<Locale, string>;
  designIntent: Record<Locale, string>;
  keyMechanics: Record<Locale, string[]>;
  metrics: {
    label: Record<Locale, string>;
    value: Record<Locale, string>;
  }[];
  spellCommands: {
    name: Record<Locale, string>;
    input: string;
    element: string;
  }[];
  repoName: string;
  playUrl?: string;
  proposalPdf?: {
    url: string;
    title: string;
    fileName: string;
  };
}
