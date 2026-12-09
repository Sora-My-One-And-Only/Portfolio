import type { Locale } from '../interface-copy';

export type LocalizedText = Record<Locale, string>;

export type AnalysisBlock =
  | { type: 'heading'; text: LocalizedText }
  | { type: 'paragraph'; text: LocalizedText }
  | { type: 'image'; src: string; caption: LocalizedText };

export interface GameAnalysis {
  id: string;
  title: LocalizedText;
  game: LocalizedText;
  category: LocalizedText;
  cover: string;
  summary: LocalizedText;
  blocks: AnalysisBlock[];
}
