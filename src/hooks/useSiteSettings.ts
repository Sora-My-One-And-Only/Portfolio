import { useEffect, useState } from 'react';
import type { Locale } from '../content/interface-copy';
import { soundFX } from '../lib/sound';

export function useSoundSettings() {
  const [soundState, setSoundState] = useState(() => soundFX.getSnapshot());
  useEffect(() => soundFX.subscribe(setSoundState), []);

  const toggleBgm = () => {
    soundFX.setBgmEnabled(!soundState.bgmEnabled);
    soundFX.playSelect();
  };

  const toggleSfx = () => {
    const next = !soundState.sfxEnabled;
    soundFX.setSfxEnabled(next);
    if (next) soundFX.sampleSfx();
  };

  return {
    soundState, toggleBgm, toggleSfx,
    stepTrack: (direction: 1 | -1) => soundFX.stepTrack(direction),
    selectTrack: (id: string) => soundFX.selectTrack(id),
    setVolume: (value: number) => soundFX.setVolume(value),
    setSfxVolume: (value: number) => soundFX.setSfxVolume(value),
    sampleSfx: () => soundFX.sampleSfx(),
    setOmoteVolume: (value: number) => soundFX.setOmoteVolume(value),
    toggleRepeat: () => soundFX.setRepeatOne(!soundState.repeatOne),
  };
}

/** forced を渡している間は、選んだ昼夜を残したまま、その値で表示する（表版の昼夜は、明かりが決める） */
export function useTheme(forced?: boolean) {
  const [chosen, setDarkMode] = useState(false);
  const darkMode = forced ?? chosen;
  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  const handleToggleTheme = () => {
    soundFX.playThemeSwitch(!darkMode);
    setDarkMode(!darkMode);
  };
  return { darkMode, handleToggleTheme };
}

export function useLocale(initial: Locale) {
  const [locale, setLocale] = useState(initial);
  useEffect(() => {
    document.documentElement.lang = locale === 'zh' ? 'zh-CN' : locale;
  }, [locale]);
  return { locale, setLocale };
}
