import type { FC } from 'react';
import type { Locale } from '../../content/interface-copy';
import { USED_BUTTONS } from '../../content/omote/contact-words';
import { CONTACT_COPY } from '../../content/section-copy';
import { ContactSection, type ContactButton } from '../home/ContactSection';
import { GlitchTitle } from './GlitchTitle';
import { ShiftingLead } from './ShiftingLead';
import { TurnedText } from './TurnedText';
import type { ChapterProps } from './types';

const button = (id: ContactButton, locale: Locale) => <TurnedText id={id} now={USED_BUTTONS[locale][id]}>{CONTACT_COPY[locale][id]}</TurnedText>;

/** 第 4 章：連絡先は伏せずに全部出す。ボタンだけは、一度押すと、あとから言葉が変わる。明かりが割れたあと、「メールを送る」を何度も押すと、だれかのマウスが文字を書く（OtherHand） */
export const OmoteContact: FC<Pick<ChapterProps, 'locale'> & { onUse: (button: ContactButton) => boolean }> = ({ locale, onUse }) => (
  <ContactSection locale={locale} onUse={onUse} labels={{ send: button('send', locale), copy: button('copy', locale) }} lead={<ShiftingLead chapter="contact" locale={locale} />}
    title={<GlitchTitle chapter="contact" locale={locale}>{CONTACT_COPY[locale].title}</GlitchTitle>} />
);
