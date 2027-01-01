import type { Locale } from '../content/interface-copy';
import type { ProjectSpec } from '../content/works';
import type { InterestIconId } from '../content/profile/interests';
import type { ProfileTopic } from '../content/profile';

export const SECTIONS = ['about', 'works', 'analysis', 'contact'] as const;
export type Section = typeof SECTIONS[number];
export type ScrollTarget = Section | 'top';
export type Page =
  | { kind: 'main' }
  | { kind: 'works-list' }
  | { kind: 'spec-detail'; project: ProjectSpec; play: boolean }
  | { kind: 'idea-book' }
  | { kind: 'profile-detail'; topic: ProfileTopic }
  | { kind: 'interest-detail'; id: InterestIconId }
  /** id がなければ、記事の一覧 */
  | { kind: 'analysis-detail'; id?: string };

/** 専用ページが、トップページのどの章のものか */
const CHAPTERS: Record<Exclude<Page['kind'], 'main'>, Section> = {
  'works-list': 'works', 'spec-detail': 'works', 'idea-book': 'works',
  'profile-detail': 'about', 'interest-detail': 'about', 'analysis-detail': 'analysis',
};
export const chapterOf = (page: Page): ScrollTarget => page.kind === 'main' ? 'top' : CHAPTERS[page.kind];

/** 同じ種類のページの中での移動（次の記事・別の作品・ほかのタブ）か。記事の一覧と、記事 1 本は、別のページに数える */
export const samePlace = (a: Page, b: Page) => a.kind === b.kind && !(a.kind === 'analysis-detail' && b.kind === 'analysis-detail' && !a.id !== !b.id);

const paramsOf = (url: URL) =>
  url.protocol === 'file:' && url.hash ? new URLSearchParams(url.hash.slice(1)) : url.searchParams;

/** アドレスに書かれた言語。なければ日本語 */
export function localeOf(url: URL): Locale {
  const lang = paramsOf(url).get('lang');
  return lang === 'zh' || lang === 'en' ? lang : 'ja';
}

// オフライン版は file: のパスを変えずにハッシュで状態を復元する。
export function parseAddress(url: URL, projects: ProjectSpec[], articles: { id: string }[]): {
  page: Page; locale: Locale;
} {
  const params = paramsOf(url);
  const locale = localeOf(url);
  const project = projects.find(p => p.id === params.get('work'));
  if (project) return { locale, page: { kind: 'spec-detail', project, play: false } };
  const article = articles.find(a => a.id === params.get('analysis'));
  return { locale, page: article ? { kind: 'analysis-detail', id: article.id } : { kind: 'main' } };
}

export function pageAddress(url: URL, page: Page, locale: Locale) {
  const address = new URL(url);
  const offline = address.protocol === 'file:';
  const params = offline ? new URLSearchParams(address.hash.slice(1)) : address.searchParams;
  params.delete('analysis');
  params.delete('work');
  if (page.kind === 'spec-detail') params.set('work', page.project.id);
  if (page.kind === 'analysis-detail' && page.id) params.set('analysis', page.id);
  if (locale === 'ja') params.delete('lang');
  else params.set('lang', locale);
  if (offline) address.hash = params.toString();
  return address;
}
