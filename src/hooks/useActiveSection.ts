import { useSyncExternalStore, type ReactNode } from 'react';
import type { ScrollTarget } from '../lib/navigation';

type Section = ScrollTarget | '';

/** 章が変わるたびに長い本文や 3D の場面まで描き直さず、章を示す部品だけに知らせる。 */
export function createSection() {
  let current: Section = '';
  const listeners = new Set<() => void>();
  return {
    read: () => current,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => { listeners.delete(listener); };
    },
    set(next: Section) {
      if (current === next) return;
      current = next;
      for (const notify of listeners) notify();
    },
  };
}

type Source = { section: ReturnType<typeof createSection> };
const idle = () => () => {};

export function useActiveSection({ section }: Source, enabled = true) {
  return useSyncExternalStore(enabled ? section.subscribe : idle, section.read, section.read);
}

/** 標準のヘッダーを使わない世界でも、購読する範囲をメニューの内側に限る。 */
export function CurrentSection({ scroll, children }: { scroll: Source; children: (id: Section) => ReactNode }) {
  return children(useActiveSection(scroll));
}
