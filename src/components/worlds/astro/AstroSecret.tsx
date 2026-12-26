import type { FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { ASTRO_WORDS, type AstroHidden } from '../../../content/world-words/astro';
import { cue } from '../../../lib/stage/astro/deck';

/** 場面の中の仕掛けを、キーボードと読み上げでも動かせるようにするボタン。Tab で来たときだけ見える */
export const AstroSecret: FC<{ id: AstroHidden; locale: Locale; onAct?: () => void }> = ({ id, locale, onAct }) => (
  <button type="button" className="as-secret" onClick={onAct ?? (() => cue('find', id))}>{ASTRO_WORDS[locale].acts[id]}</button>
);
