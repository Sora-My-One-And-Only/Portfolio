import type { ReactNode } from 'react';
import type { Locale } from '../../../content/interface-copy';

/**
 * 文章の終わりの数文字を、語の切れ目からまとめて、離れないようにする。最後の行に、1 文字だけが落ちるのを防ぐ。
 * ふつうは CSS の text-wrap: pretty で足りるが、輪の丸みに沿って折り返す文章（shape-outside）には効かない
 */
export function withEnd(text: string, locale: Locale): ReactNode {
  if (typeof Intl.Segmenter !== 'function') return text;
  const words = [...new Intl.Segmenter(locale, { granularity: 'word' }).segment(text)], least = locale === 'en' ? 10 : 5;
  let from = words.length - 1;
  while (from > 0 && text.length - words[from].index < least) from--;
  const at = words[from]?.index ?? 0;
  return <>{text.slice(0, at)}<span className="whitespace-nowrap">{text.slice(at)}</span></>;
}
