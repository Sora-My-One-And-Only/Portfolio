import { useEffect, useState, type FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { PAIR_WORDS } from '../../../content/world-words/pair';
import '../../../styles/world-pair-eggs.css';
import { Egg } from '../Egg';
import { useTold } from '../useTold';

/** 彩蛋（何が起きるかは、lib/scene/pair-*.ts）の、押す所。大きさは styles/world-pair-eggs.css */

/** 表紙の、縫い目の糸を引き抜く 2 匹 */
export const CurtainDolls: FC<{ locale: Locale }> = ({ locale }) => {
  const t = PAIR_WORDS[locale];
  return (
    <>
      <Egg name="doll-a" label={t.yarn} room={0} loose className="pr-doll" />
      <Egg name="doll-b" label={t.felt} room={0} loose className="pr-doll" />
    </>
  );
};

/** 読み終わるまで、吹き出しを出しておく長さ（ミリ秒） */
const readingTime = (line: string, locale: Locale) => 3200 + line.length * (locale === 'en' ? 55 : 130);

/** 連絡先の、説教好きの本と、その吹き出し */
export const Lecturer: FC<{ locale: Locale }> = ({ locale }) => {
  const said = useTold('book'), t = PAIR_WORDS[locale];
  // 前に聞いた章は、専用ページから戻ったときに、もう一度出さない
  const [heard, setHeard] = useState(said);
  const line = said === heard ? '' : t.lectures[Number(said.split(' ')[1])] ?? '';
  useEffect(() => {
    if (!line) return;
    const timer = setTimeout(() => setHeard(said), readingTime(line, locale));
    return () => clearTimeout(timer);
  }, [said, line, locale]);
  return (
    <>
      <Egg name="book" label={t.book} room={4} loose className="pr-lecturer" />
      <p className="pr-advice" data-pin="book-say" data-loose aria-live="polite">{line && <span key={said}>{line}</span>}</p>
    </>
  );
};

/** お礼の、ハートの下に並んだ家族。表紙で会った人にだけ、いる */
export const DollFamily: FC<{ locale: Locale }> = ({ locale }) => (
  <Egg name="family" label={PAIR_WORDS[locale].family} room={5} loose className="pr-family" />
);
