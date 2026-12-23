import type { FC } from 'react';
import { CONTACT_COPY } from '../../content/section-copy';
import { ContactSection } from '../home/ContactSection';
import { GlitchTitle } from './GlitchTitle';
import { ShiftingLead } from './ShiftingLead';
import type { ChapterProps } from './types';

/** 第 4 章：連絡先は伏せずに全部出す。明かりが割れたあと、ここで手を止めていると、だれかのマウスが文字を書く（OtherHand） */
export const OmoteContact: FC<Pick<ChapterProps, 'locale'>> = ({ locale }) => (
  <ContactSection locale={locale} lead={<ShiftingLead chapter="contact" locale={locale} />}
    title={<GlitchTitle chapter="contact" locale={locale}>{CONTACT_COPY[locale].title}</GlitchTitle>} />
);
