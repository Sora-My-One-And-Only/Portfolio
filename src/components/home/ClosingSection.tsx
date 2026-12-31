import type { FC } from 'react';
import { ArrowUp, Check, Copy, Mail } from 'lucide-react';
import { COLOPHON } from '../../content/artbook/cover';
import { PAGE } from '../../content/artbook/pages';
import { SITE_NOTICE } from '../../content/disclaimer';
import type { Locale } from '../../content/interface-copy';
import { GITHUB_USERNAME, hasContact, PERSONAL, SHOW_PLACEHOLDERS } from '../../content/personal';
import { CONTACT_COPY, EXTENDED_COPY } from '../../content/section-copy';
import { EDITORIAL_COPY } from '../../content/site-copy';
import { plate } from '../../lib/plates';
import { localPreview } from '../../lib/reader-config';
import { soundFX } from '../../lib/sound';
import { useCopyEmail } from '../worlds/useCopyEmail';
import { Spread } from './book/Spread';

const INSIGHTS: Record<Locale, string> = { ja: '閲覧データ', zh: '本机统计', en: 'Reader insights' };
const RESEAL: Record<Locale, string> = { ja: '最初の画面に戻る', zh: '回到最初的页面', en: 'Back to the first page' };

/** 左のページ：連絡先と、手を振るうさぎ */
const ContactLeaf: FC<{ locale: Locale }> = ({ locale }) => {
  const t = CONTACT_COPY[locale];
  const { copied, copy } = useCopyEmail();
  return (
    <div className="bk-leaf bk-contact">
      {(hasContact || SHOW_PLACEHOLDERS) && (
        <>
          <h2>{t.title}</h2>
          <p className="bk-lead">{t.lead}</p>
          {hasContact ? <a className="bk-mail" href={`mailto:${PERSONAL.email}`}>{PERSONAL.email}</a> : <p className="bk-text">{t.missing}</p>}
          {hasContact && (
            <div className="bk-actions">
              <a className="bk-btn" data-main href={`mailto:${PERSONAL.email}`} onClick={() => soundFX.playSelect()}><Mail aria-hidden="true" />{t.send}</a>
              <button type="button" className="bk-btn bk-copy" aria-live="polite" onClick={copy}>{copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}{copied ? t.copied : t.copy}</button>
            </div>
          )}
        </>
      )}
      <img className="bk-wave" {...plate('rabbit-sit')} alt="" loading="lazy" decoding="async" draggable={false} />
    </div>
  );
};

/**
 * 設定資料集の、最後の見開き。左は連絡先 (`#contact`)、右はお礼と奥付 (`#ending`)。
 * フッターの中身（断り書き・GitHub・最初の画面に戻る）も、ここに入れる。専用ページでは、いままでどおり layout/SiteFooter が出す
 */
export const ClosingSection: FC<{ locale: Locale; onReplay: () => void; onReseal: () => void }> = ({ locale, onReplay, onReseal }) => {
  const t = EXTENDED_COPY[locale];
  const c = EDITORIAL_COPY[locale];
  return (
    <section id="contact" className="bk bk-closing">
      <Spread page={PAGE.closing} left={CONTACT_COPY[locale].title} right={COLOPHON.title[locale]}>
        <ContactLeaf locale={locale} />
        <div id="ending" className="bk-leaf bk-ending">
          <h2>{t.endingTitle}</h2>
          <div className="bk-actions">
            <button type="button" className="bk-btn" onMouseEnter={() => soundFX.playBlip(580)} onClick={onReplay}><ArrowUp aria-hidden="true" />{t.replayBtn}</button>
          </div>
          <div className="bk-colophon">
            <h3>Sora Studio<span>{c.titleMain}</span></h3>
            <dl>
              {COLOPHON.rows.map(({ label, value }) => <div key={label.en}><dt>{label[locale]}</dt><dd>{value[locale]}</dd></div>)}
              <div><dt>GitHub</dt><dd><a href={`https://github.com/${GITHUB_USERNAME}`} target="_blank" rel="noreferrer">{GITHUB_USERNAME}</a></dd></div>
            </dl>
            <p>{SITE_NOTICE[locale]}</p>
            <p className="bk-colophon-end">
              <span>© {new Date().getFullYear()} {c.name}</span>
              <button type="button" onClick={onReseal}>{RESEAL[locale]}</button>
              {localPreview && <a href="?insights">{INSIGHTS[locale]}</a>}
            </p>
          </div>
        </div>
      </Spread>
    </section>
  );
};
