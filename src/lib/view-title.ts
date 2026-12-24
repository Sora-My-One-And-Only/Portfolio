import { PROFILE_WORDS } from '../content/omote/profile-words';
import type { Locale } from '../content/interface-copy';
import { PROFILE_COPY } from '../content/profile';
import { PROJECTS_DATA } from '../content/works';
import type { OmoteView } from '../hooks/useOmoteSheet';
import { hideName } from './omote';
import { listedArticle } from './omote-sealed';

/** 訪問者が見ていたのと同じ題名で呼ぶ（自己紹介のカードは、明かりが割れると題名が替わる）。もう無いページなら空 */
export function titleOfView(view: OmoteView, locale: Locale, lampOut = false) {
  if (view.kind === 'profile') return hideName((lampOut ? PROFILE_WORDS : PROFILE_COPY)[locale].cards[view.topic]?.title ?? '');
  if (view.kind === 'article') return hideName(listedArticle(view.index).title[locale]);
  return hideName(PROJECTS_DATA.find(work => work.id === view.id)?.title[locale] ?? '');
}
