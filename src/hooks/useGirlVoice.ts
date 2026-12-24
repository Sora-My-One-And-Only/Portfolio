import { useEffect, useEffectEvent, useRef } from 'react';
import type { Locale } from '../content/interface-copy';
import { LAUGHS } from '../lib/audio/ghost-girl';
import { LINES, RESTS, voiceFile, type Line } from '../lib/audio/girl-voice';
import { preload } from '../lib/audio/samples';
import { atCover } from '../lib/omote';
import { soundFX } from '../lib/sound';
import { useSoundSettings } from './useSiteSettings';
import { onFreshStart } from '../lib/fresh-start';

/** 消していた音を戻してから、聞こえているか尋ねるまで */
const ASK_MS = 900;

/** 言葉ごとに、最後に言った時刻。ページを読み込み直すまで覚えておく */
const said = new Map<Line, number>();
onFreshStart(() => { said.clear(); });

/**
 * 女の子に、短い言葉を言わせる（声は lib/audio/girl-voice.ts）。戻り値を呼ぶと話す。表紙では話さない。
 * sure を付けると、表紙でも、前に言ったばかりでも話す（訪問者が起こしたことへの返事だけに使う）。
 * asked（最後の問いが目に入った）になったら、「知りたい」と答えた瞬間の笑い声を読み込んでおく。
 * eager（名前を探している間と、明かりが割れたあと）は、先に読み込んでおき、ほかのタブへ行く人と、消していた音を戻した人にも、声をかける。
 * ひとりでに話すことはない。どの言葉も、訪問者が何かしたとき（押した・離れた・手が止まった・見た）に話す。
 */
export function useGirlVoice(locale: Locale, eager: boolean, asked: boolean) {
  function say(line: Line, sure = false) {
    const now = performance.now();
    if (!sure && (atCover() || now - (said.get(line) ?? -Infinity) < RESTS[line])) return;
    if (soundFX.playVoice(line, locale)) said.set(line, now);
  }
  useEffect(() => { if (asked) preload(LAUGHS); }, [asked]);
  const leave = useEffectEvent(() => { if (document.hidden) say('stay'); });
  useEffect(() => {
    if (!eager) return;
    preload(LINES.map(line => voiceFile(line, locale)));
    document.addEventListener('visibilitychange', leave);
    return () => document.removeEventListener('visibilitychange', leave);
  }, [eager, locale]);

  const { bgmEnabled } = useSoundSettings().soundState;
  const wasOn = useRef(bgmEnabled);
  const ask = useEffectEvent(() => say('hear', true));
  useEffect(() => {
    const back = bgmEnabled && !wasOn.current;
    wasOn.current = bgmEnabled;
    if (!back || !eager) return;
    const timer = window.setTimeout(ask, ASK_MS);
    return () => window.clearTimeout(timer);
  }, [bgmEnabled, eager]);
  return say;
}
