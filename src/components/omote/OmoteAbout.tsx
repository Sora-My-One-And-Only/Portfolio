import { useContext, type FC } from 'react';
import { ArrowRight } from 'lucide-react';
import { getSummaryRows } from '../../content/personal-rows';
import { PROFILE_COPY, PROFILE_TOPICS, type ProfileTopic } from '../../content/profile';
import { EDITORIAL_COPY } from '../../content/site-copy';
import { PROFILE_WORDS } from '../../content/omote/profile-words';
import { useSurfaceWords } from '../../hooks/useSurfaceWords';
import { LampContext } from '../../lib/lamp';
import { scarred } from '../../lib/scars';
import { StainContext } from '../../lib/stains';
import { PersonalInfoList } from '../common/PersonalInfoList';
import { TextMosaic } from './Mosaic';
import { OmoteChapter, SealedFooter } from './OmoteChapter';
import { TurnedText } from './TurnedText';
import type { ChapterProps } from './types';

/** カードの記録番号 */
const FILE_NO: Record<ProfileTopic, string> = { intro: '500', qa: '505', playlog: '525', skills: '555' };

/** 第 1 章：ふつうの自己紹介。中を見て戻ってきたカードは、いなくなった人を捜す側の言葉に変わる。1 枚目を開くと文章が「尋ね人」に変わる。応募に関わらないプレイ履歴だけは、鍵がかかっていて開かない（触れるか、明かりが割れると、紹介文がモザイクになる） */
export const OmoteAbout: FC<ChapterProps> = ({ locale, onOpen, onSealed }) => {
  const c = EDITORIAL_COPY[locale];
  // 番号札（ABOUT・SKILLS など）は里版のまま残し、何のカードか分かるようにする。
  const { cards } = PROFILE_COPY[locale];
  const words = useSurfaceWords(locale);
  const dark = useContext(LampContext) === 'out';
  const stains = useContext(StainContext);
  const after = PROFILE_WORDS[locale];

  return (
    <OmoteChapter id="about" locale={locale} chapter={c.aboutChapter} title={c.aboutTitle}
      side={<PersonalInfoList rows={words.rows(getSummaryRows(locale))} />}>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
        {PROFILE_TOPICS.map((topic, idx) => {
          const sealed = topic === 'playlog';
          const stained = sealed && (dark || stains.has(topic));
          return (
            <article key={topic} data-shut={sealed ? topic : undefined} data-stained={stained || undefined}
              onClick={sealed ? onSealed : () => onOpen({ kind: 'profile', topic })}
              className={`group p-3.5 sm:p-5 lg:p-6 flex flex-col gap-2 sm:gap-4 lg:min-h-80 cursor-pointer ${sealed ? 'omote-sealed' : 'card-3d-console'}`}>
              <span className="text-[11px] font-mono tracking-[0.2em] text-[var(--c-accent)]">0{idx + 1} // {cards[topic].code}</span>
              <h3 className="font-editorial text-lg sm:text-xl lg:text-2xl font-semibold tracking-tight"><TurnedText id={topic} now={after.cards[topic].title}>{sealed && !dark ? scarred(words.cards[topic].title, topic) : words.cards[topic].title}</TurnedText></h3>
              <div className="hidden sm:block font-mono text-3xl lg:text-4xl leading-tight tracking-[0.08em] text-[var(--c-ink-3)]">
                {FILE_NO[topic]}
              </div>
              {sealed && dark ? <TextMosaic cols={22} seed={idx} /> : (
                <p className="relative text-xs sm:text-sm lg:text-base text-[var(--c-ink-2)] leading-relaxed">
                  {/* 消えた文の場所は残して、カードの高さが変わらないようにする */}
                  <span className={stained ? 'omote-fade' : undefined}><TurnedText id={topic} now={after.cards[topic].lead}>{words.cards[topic].lead}</TurnedText></span>
                  {stained && <span className="omote-grain absolute left-0 top-1"><TextMosaic cols={22} seed={idx} /></span>}
                </p>
              )}
              {sealed ? <SealedFooter locale={locale} /> : (
                <button type="button" className="w-full mt-auto pt-2 sm:pt-3 border-t border-[var(--c-rule)] flex items-center justify-between text-xs cursor-pointer group-hover:text-[var(--c-accent)]">
                  <TurnedText id={topic} now={after.open}>{words.openCard}</TurnedText><ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
            </article>
          );
        })}
      </div>
    </OmoteChapter>
  );
};
