import { useEffect, useEffectEvent, useRef, useState } from 'react';
import type { Locale } from '../content/interface-copy';
import { NIGHTMARE } from '../content/omote/nightmare';
import { RABBIT } from '../content/omote/rabbit';
import { TALK, coverTalk, type PointerPlace, type Reply, type TalkStage } from '../content/omote/talk';
import { REGULARS, inTurn } from '../content/omote/regulars';
import { callByName, rememberedLine, toldReply } from '../content/omote/visitor';
import { ANSWERS, clearMark, currentReloads, isCalm, readAnswer, readMissed, saveAnswer, saveMissed, type Checkpoint, type SeenPoint, type VisitorAnswer } from '../lib/omote';
import { NOBODY, cleanField, forgetAsked, noteDeclined, noteMet, noteNamed, noteShown, noteSkipped, noteSure, noteUnsure, planAsking, readAsked, readMet, readNamed, type AskPlan, type Visitor, type VisitorField } from '../lib/omote-visitor';
import { readBroken } from '../lib/broken-line';
import { SPILL_AFTER } from '../lib/spill';
import { chooseRecollections, forgetVisitor, past, remember, type Recollection } from '../lib/rabbit-memory';
import { recall } from '../content/omote/recollections';
import type { Absence } from '../lib/visitor-traces';
import { preload } from '../lib/audio/samples';
import { welcomeFiles } from '../lib/audio/welcome';
import { soundFX } from '../lib/sound';
import { useCutShort } from './useCutShort';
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
/** マウスが通り過ぎただけでは反応せず、これだけとどまってから話す。続けて言葉が替わると、読めない */
const SETTLE_MS = 320;
/** これより長く来なかった人には、本人かどうかを確かめ直す（日） */
const SURE_DAYS = 14;

/** 台本の途中に割り込む、その場の反応 */
type Interrupt =
  | { kind: 'reply'; answer: Reply }
  | { kind: 'pointer'; place: PointerPlace }
  | { kind: 'told'; field: VisitorField }
  | { kind: 'wrong'; /** 続けて何回目か（1〜） */ level: number; first: boolean }
  | { kind: 'hasty' | 'yours' | 'waiting' | 'skipped' | 'forgot' };

interface TalkOptions {
  locale: Locale;
  /** home：ページの上での世間話 / puzzle：最後の問いのあと、名前を探してもらう話 */
  stage: TalkStage;
  visits: number;
  absence?: Absence | null;
  /** 悪夢が終わって、何もかも元どおりになったあとか */
  reborn?: boolean;
  /** 名前を探すのをやめて、はじめからにしたあとか */
  restarted?: boolean;
  /** 本文から上へ戻ってきた回数と、そのときの記録（TalkContext を参照） */
  returned: number;
  seen?: readonly SeenPoint[];
  fresh?: Checkpoint | '';
  freshPoster?: boolean;
  stale?: number;
  /** 戻ってきた人に話す、この訪問の中で覚えたこと */
  aside?: Recollection | null;
  mark?: Checkpoint | '';
  /** 最後の問いを断りきって、悪夢の中にいるか。tries は、抜け出そうとした回数（lib/nightmare.ts） */
  finished: boolean;
  tries?: number;
  solved: boolean;
  visitor: Visitor;
  /** 台詞のこわれ具合（lib/broken-line.ts） */
  wear?: number;
  /** 枠の中で別の話をしている間。その間は、書きかけのまま止め、催促もマウスへの反応もしない */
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
  { locale, stage, visits, absence, reborn = false, restarted = false, returned, seen = [], fresh = '', freshPoster = false, stale = 0, aside = null, mark = '', finished, tries = 0, solved, visitor, wear = 0, paused = false, held = false, onMeet }: TalkOptions,
  rabbitRef: React.RefObject<HTMLElement | null>,
) {
  const lines = TALK[locale];
  const [hour] = useState(() => new Date().getHours());
  const [mouse] = useState(hasMouse);
  const [calm] = useState(() => typeof window !== 'undefined' && isCalm());
  const [answer, setAnswer] = useState<VisitorAnswer | ''>(readAnswer);
  /** 一度でも話したことのある人が、読み込み直した回数 */
  const [reloaded] = useState(() => {
    const times = currentReloads();
    // 読み込み直して悪夢が終わった人にも、「また見えなくなった」とは言わない。
    if (reborn || restarted) return 0;
    return visits > 1 || visitor.name || readAnswer() || readAsked().shown.name || readMet() ? times : 0;
  });
  /** 名前を探している途中で、読み込み直したか */
  const [resumed] = useState(stage === 'puzzle');
  const planNow = () => planAsking(visitor, readAsked(), visits, { reloaded, pretend: restarted });
  // 最後の問いに答えたときや上へ戻ってきたときは、新しい話を最初から始める。
  const scene = `${stage}:${returned}:${finished}:${tries}`;
  const [at, setAt] = useState<{ scene: string; index: number; interrupt: Interrupt | null; asking: AskPlan; /** 繰り返す話の、何周目か */ round: number; /** 名前を一度でも呼び間違えたか */ missed: boolean }>(
    () => ({ scene, index: 0, interrupt: null, asking: planNow(), round: 0, missed: readMissed() }));
  if (at.scene !== scene) setAt({ scene, index: 0, interrupt: null, asking: planNow(), round: 0, missed: false });
  // 「別の人」と答えた人には、前の人の記録を持ち出さずに、初めて会ったときの話をする。
  const [stranger, setStranger] = useState(false);
  /** 開いたときに、本人だと分かっていたか。長く来なかった人には、もう一度だけ確かめる（同じ端末を、別の人が使っているかもしれない） */
  const [sure] = useState(() => {
    if (reborn || restarted || readNamed()) return true;
    if (absence?.unit === 'days' && absence.count >= SURE_DAYS) noteUnsure();
    return readAsked().sure;
  });
  const [confirmed, setConfirmed] = useState(false);
  /** 覚えている名前の人が、本人かどうか、まだ分からない。確かめる話をとばされても、その名前では呼ばない */
  const doubtful = visits > 1 && Boolean(visitor.name) && !sure && !confirmed && !readNamed();
  /** 前に来たときのことから、今日話すもの */
  const [recalled] = useState(() => chooseRecollections(past(), hour, { locale, days: absence?.unit === 'days' ? absence.count : 0 }));
  // 次に来たときに、同じことばかり言わないようにする。
  useEffect(() => { if (visits > 1) remember(() => ({ said: recalled.map(({ id }) => id) })); }, [recalled, visits]);

  const beats = coverTalk(locale, {
    stage, hour, restarted: restarted && !stranger, visits: stranger || restarted ? 1 : visits, reborn: reborn && !stranger, absence, returned, seen, fresh, freshPoster, stale,
    recalled: stranger || restarted ? [] : recalled.map(item => recall(locale, item, 'last')), aside: aside ? recall(locale, aside, 'now') : '',
    mark: stranger ? '' : mark, finished, tries, missed: at.missed, answer, asking: at.asking, sure,
    visitor: doubtful && (stage === 'puzzle' || returned > 0) ? { ...visitor, name: '' } : visitor, reloaded: stranger ? 0 : reloaded,
    resumed, called: !stranger && !restarted && past().calls.length > 0,
  });
  const index = Math.min(at.index, beats.length - 1);
  const beat = beats[index];
  const last = index === beats.length - 1;
  const { interrupt } = at;
  /** 手がかりや、悪夢の話を、押されなくても順に話し続けている間 */
  const looping = Boolean(beat.loops) && !solved;

  function textNow() {
    if (solved) return rememberedLine(locale, doubtful ? '' : visitor.name);
    if (!interrupt) return beat.pointer && !mouse ? beat.pointer.touch : beat.say;
    switch (interrupt.kind) {
      case 'reply': return lines.replies[interrupt.answer];
      case 'told': return toldReply(locale, interrupt.field, visitor, at.asking[interrupt.field]);
      case 'pointer': return lines.pointer[interrupt.place];
      case 'wrong': return interrupt.first ? RABBIT[locale].firstWrong : RABBIT[locale].wrong[interrupt.level - 1];
      case 'yours': return callByName(RABBIT[locale].yours, visitor.name);
      case 'forgot': return RABBIT[locale].forgot;
      case 'skipped': return finished && stage === 'home' ? NIGHTMARE[locale].skipped[Math.min(tries, NIGHTMARE[locale].skipped.length - 1)]
        : stage === 'puzzle' || !(visits > 1 || reloaded > 0 || returned > 0) ? lines.skipped[stage]
          // 何度もとばす人に、毎回同じことを言わない。
          : inTurn(REGULARS[locale].skipped, Math.max(0, visits - 2) + Math.max(0, reloaded - 1) + returned);
      default: return lines[interrupt.kind];
    }
  }
  const { say: text, draft, slips } = readBroken(textNow(), wear);
  const scripted = !solved && !interrupt;
  /** この話の中で、いちばん長い台詞。枠の高さを、先に取っておくため */
  const longest = beats.map(({ say }) => readBroken(say).say).reduce((long, line) => (line.length > long.length ? line : long), '');
  const lineKey = `${scene}:${index}:${solved}:${JSON.stringify(interrupt)}`;
  const typing = useTyping(lineKey, text, draft ?? (scripted ? beat.draft : undefined), calm, paused);

  const asking = scripted && Boolean(beat.ask || beat.field) && typing.done;
  // 答える前に帰った人に、次は言い方を変えて尋ねるため。
  const asked = asking ? beat.field : undefined;
  const plan = asked && at.asking[asked];
  useEffect(() => { if (asked && plan) noteShown(asked, plan); }, [asked, plan]);
  // 3 つめの台詞が「はじめまして」。とばした人も、ここを過ぎたことにする。
  const greeted = stage === 'home' && index >= 2;
  useEffect(() => { if (greeted) noteMet(); }, [greeted]);
  // 答えた瞬間に話し出せるよう、尋ねている間に読み込んでおく。
  useEffect(() => { if (asked === 'name') preload(welcomeFiles(locale)); }, [asked, locale]);
  // 話し終えた（最後の台詞か、最後の問いへの返事か、話をとばしたあと）。
  const ended = typing.done && !asking && last && !looping && (!interrupt || interrupt.kind === 'reply' || interrupt.kind === 'skipped');
  // はじめの話を、聞き終える前に帰ったか。尋ねている途中で帰ったことは、次の尋ね方で触れる（regulars.ts の unheard）。
  const unfinished = stage === 'home' && !finished && returned === 0 && scripted && index > 0 && !last && !beat.ask && !beat.field;
  useCutShort(locale, unfinished ? text : '');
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
    let timer = 0;
    let waiting: PointerPlace | null = null;
    const onMove = (event: PointerEvent) => {
      const next = placeOf(event, rabbitRef.current);
      if (next === waiting) return;
      waiting = next;
      window.clearTimeout(timer);
      if (next && next !== place) timer = window.setTimeout(() => setAt(prev => ({ ...prev, interrupt: { kind: 'pointer', place: next } })), SETTLE_MS);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('pointermove', onMove);
    };
  }, [watching, place, rabbitRef]);

  return {
    text, slips, shown: typing.shown, longest, spill, inputVisible, waitsForPress, advance,
    /** 色を変える範囲。割り込みの台詞には付けない */
    marks: scripted ? beat.marks : undefined,
    doubtful,
    pressable: waitsForPress || (looping && !(spills && typing.done)),
    /** 2 周目からは、打つ音を鳴らさない（ずっと鳴り続けるとうるさいため） */
    repeating: looping && at.round > 0,
    choices: asking && beat.ask ? beat.ask.map(id => ({ id, label: lines.choices[id] })) : null,
    field: asking ? beat.field ?? null : null,
    tell(field: VisitorField, value: string) {
      soundFX.playSelect();
      const told = cleanField(field, value);
      if (!told) noteDeclined(field);
      else if (field === 'name') {
        noteNamed();
        soundFX.playWelcome(locale);
      }
      onMeet?.({ ...visitor, [field]: told });
      interruptWith({ kind: 'told', field });
    },
    choose(next: Reply) {
      soundFX.playSelect();
      if (next === 'notMe') {
        onMeet?.(NOBODY);
        saveAnswer('');
        setAnswer('');
        clearMark();
        forgetVisitor();
        forgetAsked();
        setStranger(true);
        setAt({ scene, index: 0, interrupt: { kind: 'reply', answer: next }, asking: { name: { way: 'first', turn: 0 }, from: { way: 'first', turn: 0 } }, round: 0, missed: false });
        return;
      }
      if (next === 'me') {
        noteSure();
        setConfirmed(true);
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
      if (asked) noteSkipped(asked);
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
    /** 訪問者が、自分の名前を入れた。呼び間違いには数えない */
    refuse: () => interruptWith({ kind: 'yours' }),
    /** 異変のあと、何も覚えていないように話し出す */
    forget: () => interruptWith({ kind: 'forgot' }),
  };
}
