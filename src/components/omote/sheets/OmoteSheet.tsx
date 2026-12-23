import type { FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import type { ProfileTopic } from '../../../content/profile';
import { PROJECTS_DATA } from '../../../content/works';
import { ALL_WORKS_COPY } from '../../../content/works/copy';
import type { OmoteView } from '../../../hooks/useOmoteSheet';
import type { Whisper } from '../../../hooks/useWhisperIn';
import { ArticleSheet } from './ArticleSheet';
import { Dread } from './Dread';
import { ProfileSheet } from './ProfileSheet';
import { WorkSheet } from './WorkSheet';

/**
 * 表版の 2 階層目。1 階層目の上に重ねて、この中だけをスクロールさせる。
 * 下のページを消さないので、閉じると読んでいた場所と、うさぎとの話の続きにそのまま戻れる。
 */
export const OmoteSheet: FC<{ view: OmoteView; locale: Locale; onClose: () => void; onTopic?: (topic: ProfileTopic) => void; onNotice?: () => void; whisper?: Whisper }> = ({ view, locale, onClose, onTopic, onNotice, whisper }) => {
  const frame = { locale, backLabel: ALL_WORKS_COPY[locale].back, onBack: onClose };
  const work = view.kind === 'work' && PROJECTS_DATA.find(project => project.id === view.id);

  return (
    <>
      <div className="omote-sheet">
        {view.kind === 'profile' && <ProfileSheet initialTopic={view.topic} onTopic={onTopic} onNotice={onNotice} whisper={whisper} {...frame} />}
        {view.kind === 'article' && <ArticleSheet index={view.index} {...frame} />}
        {work && <WorkSheet work={work} {...frame} />}
      </div>
      <Dread way="in" />
    </>
  );
};
