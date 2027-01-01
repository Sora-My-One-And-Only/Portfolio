import type { FC } from 'react';
import { ArrowRight } from 'lucide-react';
import { FRONT_WORKS } from '../../../content/front-page';
import type { Locale } from '../../../content/interface-copy';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { PROJECTS_DATA, type ProjectSpec } from '../../../content/works';
import { soundFX } from '../../../lib/sound';

/** 図版で見せる数。作品が増えても、これより増やさない（残りは、一覧で見てもらう） */
const SHOWN = 3;
const OTHERS = PROJECTS_DATA.filter((one) => !FRONT_WORKS.includes(one));

const TEXT: Record<Locale, { title: string; note: (all: number) => string }> = {
  ja: { title: 'ほかの作品', note: (all) => `自作のツールも合わせて、全部で${all}作品あります。` },
  zh: { title: '其他作品', note: (all) => `加上自己写的小工具，一共 ${all} 个作品。` },
  en: { title: 'Other works', note: (all) => `${all} works in total, including tools I made for myself.` },
};

/** 作品の章の終わりに差しこんだ、細い 1 枚。見開きで紹介していない作品を、小さな図版で少しだけ見せて、一覧へ送る */
export const MoreWorks: FC<{ locale: Locale; onOpen: (project: ProjectSpec, play?: boolean) => void; onOpenList: () => void }> = ({ locale, onOpen, onOpenList }) => {
  const t = TEXT[locale];
  if (!OTHERS.length) return null;
  return (
    <aside className="bk-slip" aria-labelledby="works-others">
      <div>
        <h3 id="works-others">{t.title}</h3>
        <p className="bk-lead">{t.note(PROJECTS_DATA.length)}</p>
        <button type="button" className="bk-btn" data-main onMouseEnter={() => soundFX.playBlip(580)} onClick={onOpenList}>
          {EDITORIAL_COPY[locale].viewAllWorks}<ArrowRight aria-hidden="true" />
        </button>
      </div>
      <ul>
        {OTHERS.slice(0, SHOWN).map((work) => (
          <li key={work.id}>
            <button type="button" onMouseEnter={() => soundFX.playBlip(620)} onClick={() => onOpen(work, Boolean(work.playUrl))}>
              <span className="bk-plate-art"><img src={work.image} width={1344} height={756} alt="" loading="lazy" decoding="async" draggable={false} /></span>
              <b>{work.title[locale]}</b>
            </button>
          </li>
        ))}
      </ul>
    </aside>
  );
};
