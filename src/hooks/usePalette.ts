import { useEffect, useRef, useState } from 'react';
import { DEFAULT_THEME, THEMES, type ThemeMode } from '../content/themes';

// v2：以前は訪問のたびに既定テーマを保存していたため、旧キーの値は「本人が選んだ」とは限らない。
// キーを変えて旧値を無視し、既定テーマの変更が既存の閲覧者にも届くようにする。
const THEME_STORE_KEY = 'sora-theme-v2';
const LEGACY_THEME_STORE_KEY = 'sora-theme';

type Stored = Record<ThemeMode, string>;

const readStored = (): Stored => {
  try {
    localStorage.removeItem(LEGACY_THEME_STORE_KEY);
    const raw = JSON.parse(localStorage.getItem(THEME_STORE_KEY) || '{}');
    const valid = (mode: ThemeMode, id: unknown) =>
      typeof id === 'string' && THEMES.some((t) => t.mode === mode && t.id === id) ? id : DEFAULT_THEME[mode];
    return { light: valid('light', raw.light), dark: valid('dark', raw.dark) };
  } catch {
    return { ...DEFAULT_THEME };
  }
};

export function usePalette() {
  const [chosen, setChosen] = useState<Stored>(readStored);
  // 本人がメニューで選んだときだけ保存する（null = 保存しない / 'clear' = 保存を消して既定に従う）
  const persistRef = useRef<'save' | 'clear' | null>(null);

  // テーマを html に反映し、選択操作があったときだけ保存
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.light = chosen.light;
    root.dataset.dark = chosen.dark;
    const action = persistRef.current;
    persistRef.current = null;
    if (!action) return;
    try {
      if (action === 'clear') localStorage.removeItem(THEME_STORE_KEY);
      else localStorage.setItem(THEME_STORE_KEY, JSON.stringify(chosen));
    } catch {
      /* 保存できなくても表示はそのまま */
    }
  }, [chosen]);

  function choose(mode: ThemeMode, id: string) {
    persistRef.current = 'save';
    setChosen(prev => ({ ...prev, [mode]: id }));
  }

  function reset() {
    persistRef.current = 'clear';
    setChosen({ ...DEFAULT_THEME });
  }

  return { chosen, choose, reset };
}
