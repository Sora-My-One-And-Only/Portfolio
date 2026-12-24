import { useEffect, useEffectEvent, useRef } from 'react';
import type { Locale } from '../content/interface-copy';
import { META_TALK } from '../content/omote/meta';
import { WEATHER_TALK } from '../content/omote/weather';
import { readVisitor } from '../lib/omote-visitor';
import { batteryLeft, browserName, metersOf } from '../lib/visitor-traces';
import { visitorWeather } from '../lib/visitor-weather';
import { titleOfView } from '../lib/view-title';
import { visibleNow } from '../lib/visible-clock';
import { voicePace } from '../lib/voice-pace';
import type { OmoteView } from './useOmoteSheet';
import type { useRabbitVoice } from './useRabbitVoice';
import { useLiveTraces } from './useLiveTraces';
import { useWindowTraces } from './useWindowTraces';

type Lines = (locale: Locale) => string[];

/** ほかの話と重なって話せなかったときは、少し待って話し直す */
const RETRY_MS = [8_000, 14_000];
const between = ([low, high]: number[]) => low + Math.random() * (high - low);

/** これより長くいたら「待っていた」、短ければ「なにか見た？」と言う */
const STAYED_MS = 60_000;
const FLED_MS = 7_000;
/** いま、目の前で起きていること。ほかの話より先に話す */
const NOW = ['resting', 'moved', 'twin'];
/** 外の気温（度）が、これ以下なら寒い、これ以上なら暑いと言う */
const COLD = 8;
const HOT = 30;
/** 戻るときの故障（styles/omote-dread.css）が終わってから話す */
const AFTER_MS = 1_100;

/**
 * うさぎが、画面の向こうにいる人の手元（時計・電池・窓の大きさ・押した回数など）や、寄り道の長さに気づいて話す。
 * 数えたことは、この端末の中だけで使い、どこにも送らない（外の天気だけは、IP アドレスからおおよその場所を調べるサービスに尋ねる。lib/visitor-weather.ts）。
 */
export function useRabbitSenses({ active, voice, locale, view, lampOut }: {
  active: boolean;
  voice: ReturnType<typeof useRabbitVoice>;
  locale: Locale;
  /** いま開いている 2 階層目 */
  view: OmoteView | null;
  lampOut: boolean;
}) {
  const counts = useRef({ clicks: 0, pixels: 0 });
  const told = useRef(new Set<string>());

  /** ほかの話の途中や、問い詰められて画面が汚れている間（Decay.tsx）は話さない */
  const speak = useEffectEvent((lines: Lines) =>
    active && !document.hidden && !document.querySelector('.omote-decay')
    && voice.reply({ ja: lines('ja'), zh: lines('zh'), en: lines('en') }, false));
  const notice = useLiveTraces(active, trace => Boolean(speak(to => META_TALK[to].live[trace])));
  const traces = useWindowTraces(active, () => notice('twinGone'));

  // ---- コンソールを開いた人へ ----
  useEffect(() => {
    META_TALK[locale].console.forEach((line, i) => console.log(`%c${line}`, `font: ${i ? 14 : 20}px serif; color: #a81f18; padding: 4px 0`));
    // 言葉を切り替えるたびに書き足さず、最初の 1 回だけにする。
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---- 押した回数と、送った長さ。「来てから」と言うので、話せない間も数える ----
  useEffect(() => {
    let latest = window.scrollY;
    const onClick = () => { counts.current.clicks += 1; };
    const onScroll = () => {
      counts.current.pixels += Math.abs(window.scrollY - latest);
      latest = window.scrollY;
    };
    window.addEventListener('click', onClick, true);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('click', onClick, true);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  // ---- 手元のこと ----
  useEffect(() => {
    if (!active) return;

    /** いま話せることを集めて、まだ話していないものから 1 つ選ぶ。重なって話せなかったら false */
    const look = async () => {
      const [battery, weather] = await Promise.all([batteryLeft(), visitorWeather()]);
      const { name } = readVisitor();
      const { clicks, pixels } = counts.current;
      const browser = browserName(navigator.userAgent);
      const { innerWidth: width, innerHeight: height } = window;
      const time = new Date().toTimeString().slice(0, 5);
      const touch = window.matchMedia('(pointer: coarse)').matches;
      const { moved, twin, resting } = traces.current;
      const hour = new Date().getHours();
      const found: [string, boolean, Lines][] = [
        ['sky', Boolean(weather), to => WEATHER_TALK[to][weather!.sky]],
        ['cold', Boolean(weather && weather.degrees <= COLD), to => WEATHER_TALK[to].cold(weather!.degrees)],
        ['hot', Boolean(weather && weather.degrees >= HOT), to => WEATHER_TALK[to].hot(weather!.degrees)],
        ['clock', true, to => META_TALK[to].sights.clock(time)],
        ['browser', Boolean(browser) && !touch, to => META_TALK[to].sights.browser(browser)],
        ['inHand', touch && width < 768, to => META_TALK[to].sights.inHand],
        ['battery', battery !== null, to => META_TALK[to].sights.battery(battery ?? 0)],
        ['clicks', clicks >= 20, to => META_TALK[to].sights.clicks(clicks)],
        ['distance', metersOf(pixels) >= 3, to => META_TALK[to].sights.distance(metersOf(pixels))],
        ['size', !touch, to => META_TALK[to].sights.size(width, height)],
        ['name', Boolean(name), to => META_TALK[to].sights.name(name)],
        ['moved', moved, to => META_TALK[to].sights.moved],
        ['twin', twin, to => META_TALK[to].sights.twin],
        ['resting', Boolean(resting), to => META_TALK[to].sights.resting(resting)],
        ['night', window.matchMedia('(prefers-color-scheme: dark)').matches, to => META_TALK[to].sights.night],
        ['alone', hour >= 21 || hour < 5, to => META_TALK[to].sights.alone],
      ];
      const left = found.filter(([id, fits]) => fits && !told.current.has(id));
      // 窓の外のことは、いちばん驚くので、わかったら最初に話す。
      // 窓の動きや、手の止まっている所は、いま起きていることなので、その次に話す。
      const chosen = ['sky', ...NOW].map(now => left.find(([id]) => id === now)).find(Boolean) ?? left[Math.floor(Math.random() * left.length)];
      if (!chosen) return true;
      if (!speak(chosen[2])) return false;
      told.current.add(chosen[0]);
      return true;
    };
    // 続くとうるさいので、忘れたころに話す。
    const { first, next } = voicePace();
    let timer = 0;
    let stopped = false;
    const later = (range: number[]) => {
      timer = window.setTimeout(async () => {
        const spoken = await look();
        if (!stopped) later(spoken ? next : RETRY_MS);
      }, between(range));
    };
    later(first);
    return () => {
      stopped = true;
      window.clearTimeout(timer);
    };
  }, [active, traces]);

  // ---- 2 階層目にいた長さ。長い・短いのそれぞれについて、1 回だけ話す ----
  const entered = useRef<{ view: OmoteView; at: number } | null>(null);
  useEffect(() => {
    if (view) {
      entered.current = { view, at: visibleNow() };
      return;
    }
    const last = entered.current;
    entered.current = null;
    if (!last) return;
    const spent = visibleNow() - last.at;
    const kind = spent >= STAYED_MS ? 'stayed' : spent < FLED_MS ? 'fled' : '';
    if (!kind || told.current.has(kind)) return;
    const amount = Math.max(1, Math.floor(spent / (kind === 'stayed' ? 60_000 : 1000)));
    const dark = lampOut;
    const timer = window.setTimeout(() => {
      if (speak(to => META_TALK[to][kind](titleOfView(last.view, to, dark), amount))) told.current.add(kind);
    }, AFTER_MS);
    return () => window.clearTimeout(timer);
    // 開く・閉じるときだけ見る。割れた瞬間には数え直さない。
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view]);

  /** もう 1 本のマウス（SecondCursor）が消えたあと。初めてのときだけ話す */
  return {
    onCursorGone() {
      if (!told.current.has('cursor') && speak(to => META_TALK[to].secondCursor)) told.current.add('cursor');
    },
  };
}
