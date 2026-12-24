import { useEffect, useRef, useState } from 'react';
import { PERSONAL } from '../../content/personal';
import { soundFX } from '../../lib/sound';

/** メールアドレスを写すボタン。写せたら、しばらく true になる */
export function useCopyEmail() {
  const [copied, setCopied] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const copy = async () => {
    soundFX.playSelect();
    try {
      await navigator.clipboard.writeText(PERSONAL.email);
    } catch {
      return;
    }
    setCopied(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 1800);
  };
  return { copied, copy };
}
