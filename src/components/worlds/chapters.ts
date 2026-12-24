import type { Locale } from '../../content/interface-copy';
import { EDITORIAL_COPY } from '../../content/site-copy';
import { CONTACT_COPY } from '../../content/section-copy';
import { hasContact, SHOW_PLACEHOLDERS } from '../../content/personal';
import { SECTIONS } from '../../lib/navigation';

/** 章の一覧（番号と名前）。世界ごとのヘッダーで使う */
export const chaptersOf = (locale: Locale) => SECTIONS
  .filter(id => id !== 'contact' || hasContact || SHOW_PLACEHOLDERS)
  .map((id, index) => ({
    id,
    num: String(index + 1).padStart(2, '0'),
    label: id === 'contact' ? CONTACT_COPY[locale].title : EDITORIAL_COPY[locale].nav[id],
  }));
