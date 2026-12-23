import type { FC } from 'react';
import { motion } from 'motion/react';
import { FileSearch, Gamepad2, Mail, UserRound, type LucideIcon } from 'lucide-react';
import type { Section } from '../../lib/navigation';

const ICONS: Record<Section, LucideIcon> = { about: UserRound, works: Gamepad2, analysis: FileSearch, contact: Mail };

/** 章へのリンク（狭い画面用）。文字を並べる幅がないので、アイコンで出す */
export const IconNav: FC<{
  items: { id: Section; label: string }[];
  current: string | null;
  onNavigate: (id: Section) => void;
}> = ({ items, current, onNavigate }) => (
  <nav className="lg:hidden justify-self-center flex items-center sm:gap-3">
    {items.map(({ id, label }) => {
      const Icon = ICONS[id];
      const isCurrent = current === id;
      return (
        <button key={id} type="button" onClick={() => onNavigate(id)} aria-label={label} title={label} aria-current={isCurrent || undefined}
          className={`relative w-9 sm:w-11 h-11 flex items-center justify-center transition-colors cursor-pointer ${isCurrent ? 'text-[var(--c-ink)]' : 'text-[var(--c-ink-3)] hover:text-[var(--c-ink)]'}`}>
          <Icon aria-hidden="true" className="w-5 h-5" strokeWidth={isCurrent ? 2 : 1.6} />
          {isCurrent && (
            <motion.span layoutId="icon-nav-underline" transition={{ type: 'spring', stiffness: 320, damping: 30, mass: 0.6 }}
              className="absolute inset-x-2 bottom-1 h-[1.5px] bg-[var(--c-accent)]" />
          )}
        </button>
      );
    })}
  </nav>
);
