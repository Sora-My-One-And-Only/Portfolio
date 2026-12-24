import { useEffect, useEffectEvent, useRef } from 'react';
import type { Locale } from '../content/interface-copy';
import { HABITS, type Habit } from '../content/omote/habits';
import { callByName } from '../content/omote/visitor';
import { PASSWORD_LENGTH, isRabbitName, isTouchOnly } from '../lib/omote';
import { readVisitor } from '../lib/omote-visitor';
import { watchKeys, watchPointer, watchScroll, watchWindow } from '../lib/visitor-habits';
import type { useRabbitVoice } from './useRabbitVoice';
import { onFreshStart } from '../lib/fresh-start';

/** 本人がわざとした、はっきりした行動。話の途中でも割り込んで、すぐに返事をする */
const DIRECT = new Set<Habit>(['copy', 'inspect', 'capture', 'find', 'save', 'print', 'locked', 'write', 'named', 'blackout', 'mute', 'unmute', 'language']);
/** マウスなら変わった行動でも、指では、ふつうに読んでいて起きること（長押し・行き来・勢いよく送る）。スマホでは返事をしない */
const MOUSE_ONLY = new Set<Habit>(['inspect', 'select', 'waver', 'rush', 'leave']);
/** 返事をしてから、次に返事をするまで空ける時間。なんとなくの行動には、うるさくならないよう長く空ける */
const DIRECT_GAP_MS = 8_000;
const VAGUE_GAP_MS = 60_000;

const LINGER_MS = [10 * 60_000, 25 * 60_000];
/** 電球が割れてから、暗い画面が見えてくるまで（hooks/useLamp.ts）。それまでは黙っている */
const BLACKOUT_MS = 3_200;

/** 行動ごとの、もう話した組の数。ページを読み込み直すまで覚えておく */
const told = new Map<Habit, number>();
onFreshStart(() => { told.clear(); });

/**
 * 訪問者の変わった行動に気づいて、うさぎに話しかけさせる。
 * 同じ行動には決まった回数しか返事をしないので、ふつうに読んでいる人の邪魔にはならない。
 */
export function useVisitorHabits({ active, voice, locale, lampOut, sound, searching }: {
  active: boolean;
  voice: ReturnType<typeof useRabbitVoice>;
  locale: Locale;
  lampOut: boolean;
  sound: boolean;
  /** 名前を探している間。鍵のかかった項目には、別の返事がある（OmotePage の onSealed） */
  searching: boolean;
}) {
  const spokenAt = useRef(-Infinity);

  /** 返事をしたら true */
  const notice = useEffectEvent((habit: Habit) => {
    if (MOUSE_ONLY.has(habit) && isTouchOnly()) return false;
    const direct = DIRECT.has(habit);
    const lines = HABITS[habit][told.get(habit) ?? 0];
    // 問い詰められて画面が汚れている間（components/omote/Decay.tsx）は、雰囲気を壊さないよう黙っている。
    if (!active || !lines || (habit === 'locked' && searching) || document.querySelector('.omote-decay')) return false;
    if (performance.now() - spokenAt.current < (direct ? DIRECT_GAP_MS : VAGUE_GAP_MS)) return false;
    const { name } = readVisitor();
    const called = (language: Locale) => lines[language].map(line => callByName(line, name)).filter(Boolean);
    if (!voice.reply({ ja: called('ja'), zh: called('zh'), en: called('en') }, direct)) return false;
    told.set(habit, (told.get(habit) ?? 0) + 1);
    spokenAt.current = performance.now();
    return true;
  });

  useEffect(() => {
    if (!active) return;
    const report = (habit: Habit) => { notice(habit); };
    const isName = (typed: string) => isRabbitName(typed.slice(-PASSWORD_LENGTH));
    const stops = [watchKeys(report, isName), watchPointer(report), watchScroll(report), watchWindow(report)];
    return () => stops.forEach(stop => stop());
  }, [active]);

  // ---- 長くいる ----
  useEffect(() => {
    if (!active) return;
    const started = performance.now();
    const timer = window.setInterval(() => {
      const limit = LINGER_MS[told.get('linger') ?? 0];
      if (limit && !document.hidden && performance.now() - started > limit) notice('linger');
    }, 15_000);
    return () => window.clearInterval(timer);
  }, [active]);

  // ---- 設定の切り替え。最初の値から変わったときだけ反応する ----
  const before = useRef({ locale, sound });
  useEffect(() => {
    const last = before.current;
    before.current = { locale, sound };
    if (last.locale !== locale) notice('language');
    if (last.sound !== sound) notice(sound ? 'unmute' : 'mute');
  }, [locale, sound]);

  // ---- 電球が割れた ----
  useEffect(() => {
    if (!lampOut) return;
    const timer = window.setTimeout(() => notice('blackout'), BLACKOUT_MS);
    return () => window.clearTimeout(timer);
  }, [lampOut]);
}
