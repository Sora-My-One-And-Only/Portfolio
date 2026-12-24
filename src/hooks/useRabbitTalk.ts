import { useEffect, useEffectEvent, useRef, useState } from 'react';
import type { Locale } from '../content/interface-copy';
import { NIGHTMARE } from '../content/omote/nightmare';
import { RABBIT } from '../content/omote/rabbit';
import { TALK, coverTalk, type PointerPlace, type Reply, type TalkStage } from '../content/omote/talk';
import { VISITOR_TALK, toldReply } from '../content/omote/visitor';
import { ANSWERS, clearMark, isCalm, readAnswer, readMissed, saveAnswer, saveMissed, type Checkpoint, type SeenPoint, type VisitorAnswer } from '../lib/omote';
import { NOBODY, cleanField, type Visitor, type VisitorField } from '../lib/omote-visitor';
import { readBroken } from '../lib/broken-line';
import { SPILL_AFTER } from '../lib/spill';
import type { Absence } from '../lib/visitor-traces';
import { soundFX } from '../lib/sound';
import { useSpill } from './useSpill';
import { useTyping } from './useTyping';

/** 台詞が出てからこの時間より早く押したら「読んでいない」と数え、続けて RUSH_LIMIT 回で怒られる */
const RUSH_MS = 700;
const RUSH_LIMIT = 4;
/** 押されないまま、うさぎが催促するまで */
const WAIT_MS = 12_000;
/** 繰り返す話で、台詞を打ち終えてから次へ進むまで。長い台詞ほど、読む時間を足す */
const HOLD_MS = 2600;
const READ_MS = 45;
/** 表紙を離れている間は、戻ってくるまで同じ台詞で待つ */
const AWAY_MS = 800;

/** 台本の途中に割り込む、その場の反応 */
type Interrupt =
  | { kind: 'reply'; answer: Reply }
  | { kind: 'pointer'; place: PointerPlace }
  | { kind: 'told'; field: VisitorField }
  | { kind: 'wrong'; /** 続けて何回目か（1〜） */ level: number; first: boolean }
  | { kind: 'hasty' | 'waiting' | 'skipped' | 'forgot' };

interface TalkOptions {
  locale: Locale;
  /** home：ページの上での世間話 / puzzle：最後の問いのあと、名前を探してもらう話 */
  stage: TalkStage;
  visits: number;
  absence?: Absence | null;
  /** 本文から上へ戻ってきた回数と、そのときの記録（TalkContext を参照） */
  returned: number;
  seen?: readonly SeenPoint[];
  fresh?: Checkpoint | '';
  freshPoster?: boolean;
  mark?: Checkpoint | '';
  /** 最後の問いを断りきって、悪夢の中にいるか。tries は、抜け出そうとした回数（lib/nightmare.ts） */
  finished: boolean;
  tries?: number;
  solved: boolean;
  visitor: Visitor;
  /** 台詞のこわれ具合（lib/broken-line.ts） */
  wear?: number;
  /** 枠の中で別の話をしている間。その間は、催促もマウスへの反応もしない */
  paused?: boolean;
  /** 表紙に異変が起きている間。押されても、話を進めない */
  held?: boolean;
  /** 名乗ってもらった（または、別の人だと言われた） */
  onMeet?: (visitor: Visitor) => void;
}

const hasMouse = () =>
  typeof window !== 'undefined' && Boolean(window.matchMedia?.('(hover: hover) and (pointer: fine)').matches);

/** マウスのある場所。台詞の枠の上（画面の中央）では反応しない */
function placeOf(event: PointerEvent, rabbit: Element | null): PointerPlace | null {
  const box = rabbit?.getBoundingClientRect();
  const { clientX: x, clientY: y } = event;
  if (box && x > box.left && x < box.right && y > box.top && y < box.bottom) return 'rabbit';
  if (x < window.innerWidth * 0.22) return 'left';
  if (x > window.innerWidth * 0.78) return 'right';
  if (y < window.innerHeight * 0.12) return 'top';
  if (y > window.innerHeight * 0.85) return 'bottom';
  return null;
}

/** うさぎとの会話。台本を進めながら、答え・急ぎすぎ・放置・マウスの動きにその場で反応する */
export function useRabbitTalk(
  { locale, stage, visits, absence, returned, seen = [], fresh = '', freshPoster = false, mark = '', finished, tries = 0, solved, visitor, wear = 0, paused = false, held = false, onMeet }: TalkOptions,
  rabbitRef: React.RefObject<HTMLElement | null>,
) {
  const lines = TALK[locale];
  const [hour] = useState(() => new Date().getHours());
  const [mouse] = useState(hasMouse);
  const [calm] = useState(() => typeof window !== 'undefined' && isCalm());
  const [answer, setAnswer] = useState<VisitorAnswer | ''>(readAnswer);
  // 最後の問いに答えたときや上へ戻ってきたときは、新しい話を最初から始める。
  const scene = `${stage}:${returned}:${finished}:${tries}`;
  const [at, setAt] = useState<{ scene: string; index: number; interrupt: Interrupt | null; introducing: boolean; /** 繰り返す話の、何周目か */ round: number; /** 名前を一度でも呼び間違えたか */ missed: boolean }>(
    { scene, index: 0, interrupt: null, introducing: !visitor.name, round: 0, missed: readMissed() });
  if (at.scene !== scene) setAt({ scene, index: 0, interrupt: null, introducing: !visitor.name, round: 0, missed: false });
  // 「別の人」と答えた人には、前の人の記録を持ち出さずに、初めて会ったときの話をする。
  const [stranger, setStranger] = useState(false);

  const beats = coverTalk(locale, {
    stage, hour, visits: stranger ? 1 : visits, absence, returned, seen, fresh, freshPoster,
    mark: stranger ? '' : mark, finished, tries, missed: at.missed, answer, visitor, introducing: at.introducing,
  });
  const index = Math.min(at.index, beats.length - 1);
  const beat = beats[index];
  const last = index === beats.length - 1;
  const { interrupt } = at;
  /** 手がかりや、悪夢の話を、押されなくても順に話し続けている間 */
  const looping = Boolean(beat.loops) && !solved;

  function textNow() {
    if (solved) return visitor.name ? VISITOR_TALK[locale].remembered(visitor.name) : RABBIT[locale].remembered;
    if (!interrupt) return beat.pointer && !mouse ? beat.pointer.touch : beat.say;
    switch (interrupt.kind) {
      case 'reply': return lines.replies[interrupt.answer];
      case 'told': return toldReply(locale, interrupt.field, visitor);
      case 'pointer': return lines.pointer[interrupt.place];
      case 'wrong': return interrupt.first ? RABBIT[locale].firstWrong : RABBIT[locale].wrong[interrupt.level - 1];
      case 'forgot': return RABBIT[locale].forgot;
      case 'skipped': return finished && stage === 'home' ? NIGHTMARE[locale].skipped : lines.skipped[stage];
      default: return lines[interrupt.kind];
    }
  }
  const { say: text, draft, slips } = readBroken(textNow(), wear);
  const scripted = !solved && !interrupt;
  const lineKey = `${scene}:${index}:${solved}:${JSON.stringify(interrupt)}`;
  const typing = useTyping(lineKey, text, draft ?? (scripted ? beat.draft : undefined), calm);

  const asking = scripted && Boolean(beat.ask || beat.field) && typing.done;
  // 話し終えた（最後の台詞か、最後の問いへの返事か、話をとばしたあと）。
  const ended = typing.done && !asking && last && !looping && (!interrupt || interrupt.kind === 'reply' || interrupt.kind === 'skipped');
  const inputVisible = stage === 'puzzle' && (solved || looping);
  const waitsForPress = typing.done && !asking && !ended && !looping && !solved;

  /** 言いかけたまま切れる台詞の、続きの言葉 */
  const spills = interrupt ? undefined : beat.spills;
  /** 続きを書き始めた周。声が割り込んだときは、話し終えてから書き直す */
  const [spilled, setSpilled] = useState('');
  const spillKey = `${lineKey}:${at.round}`;
  const spilling = Boolean(spills) && looping && typing.done && !paused && !held && spilled === spillKey;
  const spill = useSpill(spilling && spills ? spills[at.round % spills.length] : null, next);

  const interruptWith = (next: Interrupt | null) => setAt(prev => ({ ...prev, index, interrupt: next }));

  // ---- 急ぎすぎ ----
  const startedAt = useRef(0);
  const rush = useRef(0);
  const scolded = useRef(false);
  useEffect(() => { startedAt.current = performance.now(); }, [lineKey]);

  function next() {
    setAt(prev => {
      // 割り込みのあとは、その前に話していた台詞に戻る。
      if (looping && prev.interrupt) return { ...prev, interrupt: null };
      if (looping && last) return { ...prev, index: beats.findIndex(({ loops }) => loops), round: prev.round + 1 };
      return { ...prev, index: index + 1, interrupt: null };
    });
  }

  function advance() {
    // 言いかけて止まってからは、押しても止められない。
    if (solved || asking || ended || held || (spills && typing.done)) return;
    if (looping) {
      if (typing.done) next();
      else typing.finish();
      return;
    }
    rush.current = performance.now() - startedAt.current < RUSH_MS ? rush.current + 1 : 0;
    if (scripted && !scolded.current && rush.current >= RUSH_LIMIT) {
      scolded.current = true;
      interruptWith({ kind: 'hasty' });
    } else if (!typing.done) typing.finish();
    // 怒ったあとは、聞いていなかった台詞をもう一度話す。
    else if (interrupt?.kind === 'hasty') interruptWith(null);
    else {
      soundFX.playBlip(480);
      next();
    }
  }

  // ---- 話の繰り返し ----
  const move = useEffectEvent(() => {
    if (spills) setSpilled(spillKey);
    else next();
  });
  useEffect(() => {
    if (!looping || !typing.done || paused || held) return;
    let timer = 0;
    const later = (ms: number) => {
      timer = window.setTimeout(() => {
        const box = rabbitRef.current?.getBoundingClientRect();
        if (document.hidden || !box || box.bottom < 0 || document.querySelector('.omote-sheet')) later(AWAY_MS);
        else move();
      }, ms);
    };
    later(spills ? SPILL_AFTER : HOLD_MS + text.length * READ_MS);
    return () => window.clearTimeout(timer);
  }, [looping, typing.done, paused, held, spills, lineKey, text, rabbitRef]);

  // ---- 放置 ----
  const nudged = useRef(false);
  useEffect(() => {
    if (!waitsForPress || paused || nudged.current) return;
    const timer = window.setTimeout(() => {
      // ほかの章を読んでいるあいだは催促しない。
      const box = rabbitRef.current?.getBoundingClientRect();
      if (!box || box.bottom < 0 || box.top > window.innerHeight) return;
      nudged.current = true;
      setAt(prev => ({ ...prev, interrupt: { kind: 'waiting' } }));
    }, WAIT_MS);
    return () => window.clearTimeout(timer);
  }, [waitsForPress, paused, lineKey, rabbitRef]);

  // ---- マウスの動き ----
  const watching = mouse && Boolean(beat.pointer) && !solved && !paused && typing.done
    && (!interrupt || interrupt.kind === 'pointer');
  const place = interrupt?.kind === 'pointer' ? interrupt.place : null;
  useEffect(() => {
    if (!watching) return;
    const onMove = (event: PointerEvent) => {
      const next = placeOf(event, rabbitRef.current);
      if (next && next !== place) setAt(prev => ({ ...prev, interrupt: { kind: 'pointer', place: next } }));
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [watching, place, rabbitRef]);

  return {
    text, slips, shown: typing.shown, spill, inputVisible, waitsForPress, advance,
    /** 色を変える範囲。割り込みの台詞には付けない */
    marks: scripted ? beat.marks : undefined,
    pressable: waitsForPress || (looping && !(spills && typing.done)),
    /** 2 周目からは、打つ音を鳴らさない（ずっと鳴り続けるとうるさいため） */
    repeating: looping && at.round > 0,
    choices: asking && beat.ask ? beat.ask.map(id => ({ id, label: lines.choices[id] })) : null,
    field: asking ? beat.field ?? null : null,
    tell(field: VisitorField, value: string) {
      soundFX.playSelect();
      onMeet?.({ ...visitor, [field]: cleanField(field, value) });
      interruptWith({ kind: 'told', field });
    },
    choose(next: Reply) {
      soundFX.playSelect();
      if (next === 'notMe') {
        onMeet?.(NOBODY);
        saveAnswer('');
        setAnswer('');
        clearMark();
        setStranger(true);
        setAt({ scene, index: 0, interrupt: { kind: 'reply', answer: next }, introducing: true, round: 0, missed: false });
        return;
      }
      const purpose = ANSWERS.find(id => id === next);
      if (purpose) {
        saveAnswer(purpose);
        setAnswer(purpose);
      }
      interruptWith({ kind: 'reply', answer: next });
    },
    /** 話が終わったか（とばしたときは、返事を書き終えるのを待たない。悪夢の中では、繰り返しに入ったら終わりとみなす） */
    over: ended || (looping && stage === 'home') || interrupt?.kind === 'skipped',
    canSkip: !looping && !solved && !last,
    skip() {
      const loop = beats.findIndex(({ loops }) => loops);
      setAt(prev => ({ ...prev, index: loop < 0 ? beats.length - 1 : loop, interrupt: { kind: 'skipped' } }));
    },
    /** 名前を呼び間違えられた。level は、続けて何回目か */
    reject(level: number) {
      if (at.missed) {
        interruptWith({ kind: 'wrong', level, first: false });
        return;
      }
      // はじめて間違えたら、増えた手がかりを、はじめから順に聞かせる。
      saveMissed();
      setAt(prev => ({ ...prev, index: beats.findIndex(({ loops }) => loops), interrupt: { kind: 'wrong', level, first: true }, round: 0, missed: true }));
    },
    /** 異変のあと、何も覚えていないように話し出す */
    forget: () => interruptWith({ kind: 'forgot' }),
  };
}
