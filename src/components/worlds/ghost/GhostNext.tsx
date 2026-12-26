import type { FC } from 'react';
import { ArrowLeft } from 'lucide-react';
import { phrase } from '../../../lib/phrase';

/** 次の作品・次の記事：半分だけ閉じた、二つ折りの屏風。指すと、開きかける */
export const GhostNext: FC<{
  label: string;
  title: string;
  /** 題名の下に、小さく添える名前 */
  under?: string;
  image: string;
  focus?: string;
  /** 横に長い絵（記事の扉絵） */
  wide?: boolean;
  onOpen: () => void;
  back?: { label: string; title: string; onOpen: () => void };
}> = ({ label, title, under, image, focus, wide, onOpen, back }) => (
  <nav className="gh-next" aria-label={label} data-wide={wide || undefined}>
    <button type="button" className="gh-next-main" onClick={onOpen}>
      <span className="gh-pair" aria-hidden="true">{[0, 1].map(side => <i key={side}><img src={image} alt="" style={{ objectPosition: focus }} loading="lazy" /></i>)}</span>
      <span className="gh-next-words"><small>{label}</small><strong>{phrase(title)}</strong>{under && <em>{under}</em>}</span>
    </button>
    {back && <button type="button" className="gh-next-back" onClick={back.onOpen}><ArrowLeft /><span>{back.label}</span>{phrase(back.title)}</button>}
  </nav>
);
