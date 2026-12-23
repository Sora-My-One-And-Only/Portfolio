import type { FC } from 'react';
import { CONTACT_COPY } from '../../content/section-copy';
import { ContactSection } from '../home/ContactSection';
import { Anomaly } from './Anomaly';
import { GlitchTitle } from './GlitchTitle';
import { ShiftingLead } from './ShiftingLead';
import type { ChapterProps } from './types';

/** 第 4 章：連絡先は伏せずに全部出す。謎解きの間は、章の名前の A が逆さになる */
export const OmoteContact: FC<Pick<ChapterProps, 'locale' | 'puzzle'>> = ({ locale, puzzle }) => (
  <ContactSection locale={locale} lead={<ShiftingLead chapter="contact" locale={locale} />}
    chapter={puzzle && <>CHAPTER 04 // CONT<Anomaly>
      <span className="inline-block rotate-180 text-2xl leading-none text-[var(--c-ink)]">A</span>
    </Anomaly>CT</>}
    title={<GlitchTitle chapter="contact" locale={locale}>{CONTACT_COPY[locale].title}</GlitchTitle>} />
);
