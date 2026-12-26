import { Fragment, type FC } from 'react';
import { phrase } from '../../../lib/phrase';

/** 題の文字。筆の書体は、約物を詰める決まりを持っていないので、閉じかっこのすぐあとの読点を、半分だけ寄せる */
export const GhostWords: FC<{ text: string }> = ({ text }) => {
  const parts = phrase(text).split(/(?<=[》」』”）])(?=[，。、：])/);
  return <>{parts.map((part, i) => i ? <Fragment key={i}><span className="gh-near">{part[0]}</span>{part.slice(1)}</Fragment> : part)}</>;
};
