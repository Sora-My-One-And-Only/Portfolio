import type { Locale } from '../../content/interface-copy';
import type { ProfileTopic } from '../../content/profile';
import type { ProjectSpec } from '../../content/works';

/** 章の部品が受け取るもの。どの世界でも、同じ名前でそろえる */
export interface AboutProps { locale: Locale; onOpenProfile: (topic: ProfileTopic) => void }
export interface WorksProps {
  locale: Locale;
  onOpen: (project: ProjectSpec, play?: boolean) => void;
  onOpenList: () => void;
  onOpenIdeas: () => void;
}
export interface AnalysisProps { locale: Locale; onOpen: (id?: string) => void }
export interface EndingProps { locale: Locale; onTop: () => void; onLeave: () => void }
