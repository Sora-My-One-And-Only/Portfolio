import type { FC } from 'react';
import { getSummaryRows } from '../../../content/personal-rows';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import type { AboutProps } from '../props';
import { OuterEggs } from './OuterEggs';
import { SignalList } from './SignalList';

/** プロフィール：左に旅人の記録と 4 つの信号。右には、飛び立ってきた星が見える */
export const OuterAbout: FC<AboutProps> = ({ locale, onOpenProfile }) => {
  const c = EDITORIAL_COPY[locale];
  return (
    <section id="about" className="ow-section ow-about">
      <div className="ow-about-text">
        <h2>{c.aboutTitle}</h2>
        <p className="ow-lead">{c.aboutLead}</p>
        <dl className="ow-facts">
          {getSummaryRows(locale).map(row => (
            <div key={row.key}><dt>{row.label}</dt><dd>{row.value}{row.sub && <small>{row.sub}</small>}</dd></div>
          ))}
        </dl>
        <SignalList locale={locale} onOpen={onOpenProfile} />
      </div>
      <OuterEggs locale={locale} room={1} names={['whistle']} />
    </section>
  );
};
