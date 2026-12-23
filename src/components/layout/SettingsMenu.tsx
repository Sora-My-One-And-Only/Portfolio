import { useEffect, useRef, useState, type FC } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Check, ChevronDown, Settings2, X } from 'lucide-react';
import type { Locale } from '../../content/interface-copy';
import { DEFAULT_THEME, THEMES, type ThemeGroup, type ThemeMode, type ThemeOption } from '../../content/themes';
import { SETTINGS_COPY } from '../../content/settings-copy';
import { SoundSettings } from './SoundSettings';
import { usePalette } from '../../hooks/usePalette';

/**
 * 右上の「設定」ボタンと、画面中央に開く設定のウィンドウ。言語と昼夜の切り替え以外はここにまとめる。
 *   - サウンド：BGM と効果音
 *   - 配色テーマ：昼と夜で別々に選べる。系統ごとに折りたたみ、選んでいるテーマの系統だけ最初に開く
 * 選んだテーマは localStorage に保存し、index.html の小さなスクリプトが描画前に html へ反映する（ちらつき防止）。
 */

const GROUP_ORDER: ThemeGroup[] = ['game', 'classic', 'modern', 'living'];

/** 地・文字・差し色・補助色を、面積の比率（6:2:1:1）で並べた見本 */
const Swatch: FC<{ colors: ThemeOption['swatch']; className?: string }> = ({ colors, className = '' }) => (
  <span className={`flex overflow-hidden border border-[var(--c-rule)] ${className}`}>
    <span className="block h-full" style={{ width: '60%', background: colors[0] }} />
    <span className="block h-full" style={{ width: '20%', background: colors[1] }} />
    <span className="block h-full" style={{ width: '10%', background: colors[2] }} />
    <span className="block h-full" style={{ width: '10%', background: colors[3] }} />
  </span>
);

export const SettingsMenu: FC<{
  locale: Locale;
  darkMode: boolean;
  onToggleTheme: () => void;
}> = ({ locale, darkMode, onToggleTheme }) => {
  const t = SETTINGS_COPY[locale];
  const [open, setOpen] = useState(false);
  const { chosen, choose, reset } = usePalette();
  const [tab, setTab] = useState<ThemeMode>(darkMode ? 'dark' : 'light');
  const [openGroups, setOpenGroups] = useState<Set<ThemeGroup>>(new Set());
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  const groupOf = (id: string) => THEMES.find((o) => o.id === id)?.group ?? 'classic';

  // 開いたら：いまの時間帯のタブを出し、選んでいるテーマの系統だけ開く。Esc で閉じ、背面のスクロールを止める
  useEffect(() => {
    if (!open) return;
    const mode: ThemeMode = darkMode ? 'dark' : 'light';
    setTab(mode);
    setOpenGroups(new Set([groupOf(chosen[mode])]));
    const root = document.documentElement;
    const prevOverflow = root.style.overflow;
    root.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    window.setTimeout(() => closeRef.current?.focus(), 0);
    return () => {
      root.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKey);
      triggerRef.current?.focus();
    };
    // 開いた瞬間の状態だけで決める
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const switchTab = (mode: ThemeMode) => {
    setTab(mode);
    setOpenGroups(new Set([groupOf(chosen[mode])]));
  };

  const toggleGroup = (g: ThemeGroup) =>
    setOpenGroups((prev) => {
      const next = new Set(prev);
      if (next.has(g)) next.delete(g);
      else next.add(g);
      return next;
    });

  const pick = (mode: ThemeMode, id: string) => {
    choose(mode, id);
    // 選んだテーマがすぐ見えるよう、その時間帯に切り替える
    if ((mode === 'dark') !== darkMode) onToggleTheme();
  };

  const list = THEMES.filter((o) => o.mode === tab);
  const currentOption = list.find((o) => o.id === chosen[tab]);

  const dialog = (
    <AnimatePresence>
      {open && (
        <motion.div
          key="settings-dialog"
          className="fixed inset-0 z-[400] flex items-center justify-center p-3 sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
        >
          {/* 背面 */}
          <div className="absolute inset-0 bg-black/45 backdrop-blur-[2px]" onClick={() => setOpen(false)} aria-hidden />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="settings-title"
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-[560px] max-h-[88vh] flex flex-col bg-[var(--c-surface)] border border-[var(--c-rule)] shadow-[0_30px_80px_-30px_rgba(0,0,0,0.55)] text-[var(--c-ink)]"
          >
            {/* 見出し */}
            <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-[var(--c-rule)]">
              <h2 id="settings-title" className="flex items-center gap-2.5 font-logo text-lg font-semibold tracking-wide">
                <Settings2 className="w-4 h-4 text-[var(--c-accent)]" />
                {t.settings}
              </h2>
              <button
                ref={closeRef}
                type="button"
                onClick={() => setOpen(false)}
                aria-label={t.close}
                className="w-8 h-8 flex items-center justify-center border border-[var(--c-rule)] hover:border-[var(--c-ink)] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-5 space-y-7">
              <SoundSettings locale={locale} />

              {/* 配色テーマ */}
              <section>
                <div className="flex items-end justify-between gap-3 mb-3">
                  <div>
                    <p className="text-[10px] font-mono tracking-[0.2em] text-[var(--c-ink-3)]">{t.theme}</p>
                    <p className="mt-1 text-[11px] text-[var(--c-ink-3)]">{t.themeNote}</p>
                  </div>
                  <div className="grid grid-cols-2 border border-[var(--c-rule)] text-xs shrink-0">
                    {(['light', 'dark'] as ThemeMode[]).map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => switchTab(m)}
                        aria-pressed={tab === m}
                        className={`px-4 py-1.5 cursor-pointer transition-colors ${
                          tab === m ? 'bg-[var(--c-ink)] text-[var(--c-bg)]' : 'text-[var(--c-ink-2)] hover:text-[var(--c-ink)]'
                        }`}
                      >
                        {m === 'light' ? t.day : t.night}
                      </button>
                    ))}
                  </div>
                </div>

                {/* いま選んでいるテーマ */}
                {currentOption && (
                  <div className="flex items-center gap-3 px-3 py-2.5 mb-3 bg-[var(--c-inset)]">
                    <Swatch colors={currentOption.swatch} className="w-16 h-8 shrink-0" />
                    <span className="flex-1 min-w-0">
                      <span className="block text-[10px] font-mono tracking-[0.16em] text-[var(--c-accent)]">{t.current}</span>
                      <span className="block text-sm">{currentOption.name[locale]}</span>
                    </span>
                  </div>
                )}

                {/* 系統ごとに折りたたみ。昼／夜のタブを切り替えると、一覧がふわっと入れ替わる */}
                <motion.div
                  key={tab}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                  className="border-t border-[var(--c-rule)]"
                >
                  {GROUP_ORDER.map((g) => {
                    const items = list.filter((o) => o.group === g);
                    if (!items.length) return null;
                    const expanded = openGroups.has(g);
                    const hasCurrent = items.some((o) => o.id === chosen[tab]);
                    return (
                      <div key={g} className="border-b border-[var(--c-rule)]">
                        <button
                          type="button"
                          onClick={() => toggleGroup(g)}
                          aria-expanded={expanded}
                          className="w-full flex items-center gap-3 py-3 text-left cursor-pointer group"
                        >
                          <ChevronDown
                            className={`w-4 h-4 shrink-0 text-[var(--c-ink-3)] transition-transform duration-200 ${expanded ? '' : '-rotate-90'}`}
                          />
                          <span className="text-sm group-hover:text-[var(--c-accent)] transition-colors">{t.groups[g]}</span>
                          <span className="text-[10px] font-mono text-[var(--c-ink-3)]">{items.length}</span>
                          {hasCurrent && <span className="w-1.5 h-1.5 rounded-full bg-[var(--c-accent)]" aria-hidden />}
                          {/* 閉じていても系統の雰囲気がわかるよう、差し色だけ並べる */}
                          <span className="ml-auto flex gap-1" aria-hidden>
                            {items.slice(0, 10).map((o) => (
                              <span key={o.id} className="block w-2.5 h-2.5" style={{ background: o.swatch[2] }} />
                            ))}
                          </span>
                        </button>

                        <AnimatePresence initial={false}>
                          {expanded && (
                            <motion.div
                              key="list"
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.2 }}
                              className="overflow-hidden"
                            >
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pb-3">
                                {items.map((o) => {
                                  const selected = chosen[tab] === o.id;
                                  return (
                                    <button
                                      key={o.id}
                                      type="button"
                                      onClick={() => pick(tab, o.id)}
                                      aria-pressed={selected}
                                      className={`relative flex flex-col gap-2 p-2.5 text-left border transition-colors cursor-pointer ${
                                        selected
                                          ? 'border-[var(--c-accent)] bg-[var(--c-inset)]'
                                          : 'border-[var(--c-rule)] hover:border-[var(--c-ink-3)]'
                                      }`}
                                    >
                                      <Swatch colors={o.swatch} className="w-full h-7" />
                                      <span className="min-w-0 pr-5">
                                        <span className="block text-[13px] leading-tight">{o.name[locale]}</span>
                                      </span>
                                      {selected && <Check className="absolute right-2 bottom-2.5 w-4 h-4 text-[var(--c-accent)]" />}
                                    </button>
                                  );
                                })}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })}
                </motion.div>
              </section>
            </div>

            {/* 下部 */}
            <div className="flex items-center justify-between gap-3 px-5 py-3 border-t border-[var(--c-rule)]">
              <button
                type="button"
                onClick={() => {
                  reset();
                  setOpenGroups(new Set([groupOf(DEFAULT_THEME[tab])]));
                }}
                className="text-[11px] text-[var(--c-ink-3)] hover:text-[var(--c-accent)] underline underline-offset-4 cursor-pointer"
              >
                {t.reset}
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="px-5 py-1.5 text-xs bg-[var(--c-ink)] text-[var(--c-bg)] hover:bg-[var(--c-accent)] transition-colors cursor-pointer"
              >
                {t.done}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-label={t.settings}
        aria-haspopup="dialog"
        title={t.settings}
        className="group w-8 h-8 flex items-center justify-center border border-[var(--c-rule)] hover:border-[var(--c-ink)] transition-colors cursor-pointer shrink-0 text-[var(--c-ink)]"
      >
        <Settings2 className="w-3.5 h-3.5 transition-transform duration-500 ease-out group-hover:rotate-90" />
      </button>
      {/* ヘッダーは transform を持つので、ウィンドウは body 直下に出す */}
      {typeof document !== 'undefined' && createPortal(dialog, document.body)}
    </>
  );
};
