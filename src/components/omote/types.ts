import type { Locale } from '../../content/interface-copy';
import type { OmoteView } from '../../hooks/useOmoteSheet';

export interface ChapterProps {
  locale: Locale;
  /** 2 階層目を開く */
  onOpen: (view: OmoteView) => void;
  /** 鍵のかかった項目を押した。開かずにガタつくだけで、謎解きの間はうさぎも断る（音は hooks/useKnocking.ts） */
  onSealed: () => void;
  /** 名前を探している間か */
  puzzle: boolean;
}
