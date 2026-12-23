import type { FC, MouseEvent } from 'react';
import { Lock } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { useButtonTricks } from '../../hooks/useButtonTricks';
import { EASE_OUT_EXPO } from '../../lib/motion';
import { soundFX } from '../../lib/sound';

export interface Choice {
  label: string;
  onChoose: () => void;
  /** うさぎが言ってほしくないほうの答え */
  refusal?: boolean;
}

/**
 * 最後の問いの、答えのボタン。断るほうを押し続けると、鍵がかかり、消え、隣のボタンと入れ替わる（hooks/useButtonTricks.ts）。
 * 見た目の順番だけを変え、読み上げやキーボードで進む順番は変えない。見た目は styles/omote-plea.css。
 */
export const EndingChoices: FC<{ choices: readonly Choice[]; level: number }> = ({ choices, level }) => {
  const { locked, gone, swapped, busy, accepts } = useButtonTricks(level);
  const calm = useReducedMotion();

  function choose({ currentTarget: button }: MouseEvent<HTMLButtonElement>, { onChoose, refusal }: Choice) {
    if (accepts(Boolean(refusal))) {
      soundFX.playSelect();
      onChoose();
    } else if (locked && refusal) {
      soundFX.playLock(0);
      if (!calm) button.animate({ translate: ['0', '-4px', '3px', '-2px', '0'] }, 260);
    }
  }

  return (
    <div className="omote-talk-below mt-4">
      {choices.map((choice, i) => (
        <motion.span key={choice.label} layout="position" className="omote-choice" style={{ order: swapped ? -i : i }}
          transition={{ duration: calm ? 0 : 0.42, ease: EASE_OUT_EXPO }}
          data-refusal={choice.refusal}
          data-locked={(locked && choice.refusal) || undefined}
          data-gone={gone === 'both' || (gone === 'refusal' && choice.refusal) || undefined}>
          {/* disabled にすると、キーボードで選んでいた位置を見失うので、押せないことだけを伝える */}
          <button type="button" aria-disabled={busy || undefined} className="h-11 min-w-28 px-5 text-sm btn-3d-secondary cursor-pointer"
            onClick={(event) => choose(event, choice)}>
            <span>{choice.label}</span>
            <Lock className="omote-choice-lock" aria-hidden="true" />
          </button>
        </motion.span>
      ))}
    </div>
  );
};
