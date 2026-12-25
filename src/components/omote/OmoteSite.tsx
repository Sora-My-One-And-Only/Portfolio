import { useEffect, useEffectEvent, useRef, useState, type FC } from 'react';
import type { Locale } from '../../content/interface-copy';
import { CHECKPOINT_TALK } from '../../content/omote/checkpoints';
import { OMOTE_COPY } from '../../content/omote/copy';
import { useAwayKnocks } from '../../hooks/useAwayKnocks';
import { useBlankAgain } from '../../hooks/useBlankAgain';
import { useCoverHold } from '../../hooks/useCoverHold';
import { useChapterDwell } from '../../hooks/useChapterDwell';
import type { Omote } from '../../hooks/useOmote';
import { closenessOf } from '../../hooks/useHeartbeat';
import { useDarkMusic, useDayMusic } from '../../hooks/useDayMusic';
import { useFinale } from '../../hooks/useFinale';
import { useNightmareMusic } from '../../hooks/useNightmareMusic';
import { useGlimpse, type Shutter } from '../../hooks/useGlimpse';
import { useMiscalls } from '../../hooks/useMiscalls';
import { useGirlVoice } from '../../hooks/useGirlVoice';
import { useOmoteHum } from '../../hooks/useOmoteHum';
import { useRabbitTalk } from '../../hooks/useRabbitTalk';
import { useRabbitVoice } from '../../hooks/useRabbitVoice';
import type { useSectionScroll } from '../../hooks/useSectionScroll';
import { wearOf } from '../../lib/broken-line';
import { director } from '../../lib/director';
import { dreadNow } from '../../lib/dread';
import { BEHIND_AT, BEHIND_MS, MISCALLS, MISCALL_STAGES } from '../../lib/miscall';
import { EMERGE_AFTER } from '../../lib/lamp';
import { DARK_MS } from '../../lib/nightmare';
import { CHECKPOINTS, type Checkpoint, type SeenPoint } from '../../lib/omote';
import { isOwnName } from '../../lib/omote-visitor';
import { answerPoke } from '../../lib/pokes';
import { chooseAside, past, readMemory, remember, worthRemembering, type Recollection } from '../../lib/rabbit-memory';
import { soundFX } from '../../lib/sound';
import { setTabIcon } from '../../lib/tab-icon';
import { isVacant, leaveCover, newVacancy } from '../../lib/vacancy';
import { NameInput } from './NameInput';
import { OmoteAwaiting } from './OmoteAwaiting';
import { OmoteEnding } from './OmoteEnding';
import { OmotePage } from './OmotePage';
import { RabbitTalk } from './RabbitTalk';
import { SoundControl } from './SoundControl';

export interface OmoteSiteProps {
  locale: Locale;
  onLocaleChange: (locale: Locale) => void;
  omote: Omote;
  scroll: ReturnType<typeof useSectionScroll>;
}

/** 章がこの時間だけ画面の中央にあったら「見た」と数える */
const SEEN_MS = 1000;
/** 表紙に着いてから、「尋ね人」のことを話し出すまで */
const DENY_MS = 1000;
const SAW_POSTER = { ja: CHECKPOINT_TALK.ja.sawPoster, zh: CHECKPOINT_TALK.zh.sawPoster, en: CHECKPOINT_TALK.en.sawPoster };
/** うさぎを押したときの、綿の詰まった音の強さ */
const POKE_FORCE = 0.35;

/**
 * 表版：ところどころ伏せられているだけの、ふつうに見えるサイト。
 * うさぎは話しかけてくるが、謎解きがあることは最後の問いかけまで見せない（左目の S は、本文を見て表紙へ戻ってきた人の前に、紛れて出始める）。
 * 「知りたい」と答えると、表紙へ戻り、うさぎが思い出の断片を繰り返し話す（omote.searching）。
 * それを手がかりに 4 つの文字を見つけて、表紙のうさぎの名前を呼ぶと里版が開く。
 */
export const OmoteSite: FC<OmoteSiteProps> = (props) => {
  const { locale, omote, scroll } = props;
  const { searching } = omote;
  const { state: dream, tries } = omote.nightmare;
  /** 最後の問いを断りきって、本文が溶け、表紙のうさぎが別のものになっている（lib/nightmare.ts） */
  const melted = dream === 'during' && !searching;
  const t = OMOTE_COPY[locale];
  /** 悪夢の間は、表紙へ戻ったら、もう下へ行けない */
  const caught = useCoverHold(melted);
  const rabbitRef = useRef<HTMLDivElement>(null);
  const [solved, setSolved] = useState(false);
  /** 電球が割れた時刻 */
  const brokeAt = useRef(-Infinity);

  // 本文まで進んだ人がページの上へ戻ってくるたびに数え、そのときまでに見た所を控える（うさぎの話が変わる）。
  // 表紙を通り過ぎてから、表紙が半分より多く見える所まで戻ったときを 1 回とする（境目での揺れを数えない）。
  // 里版の下のほうから切り替わった直後（arriving）は、上へ移る途中なので数えない。
  const [place, setPlace] = useState<'arriving' | 'top' | 'below'>(scroll.isHeaderVisible ? 'arriving' : 'top');
  const [back, setBack] = useState<{ returned: number; seen: SeenPoint[]; fresh: Checkpoint | ''; freshPoster: boolean; wear: number; aside: Recollection | null; told: string[]; stale: number }>({
    stale: 0, returned: 0, seen: [], fresh: '', freshPoster: false, wear: 0, aside: null, told: [],
  });
  /** うさぎがいなかった回も含めた、戻ってきた回数 */
  const [trips, setTrips] = useState(0);
  const [vacancy, setVacancy] = useState(newVacancy);
  /** 連絡先と最後の問いの間の、長い余白を通り終えたか。前に来たときに通った人と、はじめからにした人も含める */
  const [passed, setPassed] = useState(() => omote.restarted || omote.mark === 'ending' || omote.mark === 'answered');
  /** 表紙に、うさぎがいない */
  const gone = isVacant(vacancy, searching, melted) && !solved;
  /** 開いてから、まだ一度も本文を見て表紙へ戻っていない。画面の乱れや故障を出さず、ふつうのサイトに見せる */
  const fresh = trips === 0 && !searching && !omote.lampOut && !melted;
  const wear = () => wearOf(dreadNow(), searching, omote.lampOut);
  // 下へ行くほど大きくなった音を、最後の問いかけが出た瞬間に断ち切る。そこから上へ戻るほど、また大きくなる。
  // 表紙に着くと静まり、もう一度下へ進む人には最初と同じように鳴る。
  const [cut, setCut] = useState({ returned: -1, y: 0 });
  if (scroll.showBackToTop && place === 'top') {
    setPlace('below');
    setVacancy(leaveCover(vacancy, back.returned, searching));
  }
  if (!scroll.isHeaderVisible && place !== 'top') {
    setPlace('top');
    if (place === 'below') setTrips(trips + 1);
    // 見ている目の前で消えないよう、表紙へ戻ったところで外す。もう一度出した余白を、下りずに引き返した人には、残しておく。
    if (cut.returned === trips) setPassed(true);
    if (place === 'below' && gone) {
      // いなかった回は、うさぎにとっては無かったことにする。次に戻ると、いつもの話の続きをする。
      setVacancy({ ...vacancy, state: 'met' });
    } else if (place === 'below') {
      const aside = chooseAside(past(), readMemory(), back.told);
      const news = CHECKPOINTS.filter(point => omote.seen.includes(point) && !back.seen.includes(point)).at(-1) ?? '';
      setBack({
        aside, told: aside ? [...back.told, aside.id] : back.told,
        returned: back.returned + 1,
        seen: omote.seen,
        // 最後の問いを見たあとは、章を見直していても「まだ待ってる」と話すので、数え直さない。
        fresh: news, stale: news && (news === 'ending' || !omote.seen.includes('ending')) ? 0 : back.stale + 1,
        freshPoster: omote.seen.includes('poster') && !back.seen.includes('poster'),
        wear: wear(),
      });
    }
  }

  /** 最後の問いで、問い詰められている度合い（0〜1） */
  const [rage, setRage] = useState(0);
  const [snaps, setSnaps] = useState<{ count: number; way: Shutter }>({ count: 0, way: 'out' });
  /** 断りきったときのスクロール位置。ここから上へ戻るほど、画面が赤くなり、曲が近づく */
  const [fellAt, setFellAt] = useState(0);
  const [struggling, setStruggling] = useState(false);
  /** 画面を一度さえぎる。中身は、真っ暗な間（DARK_MS）に入れ替える */
  const shut = (way: Shutter) => {
    if (way === 'out') soundFX.playDoor(false);
    setSnaps(({ count }) => ({ count: count + 1, way }));
  };
  const glimpse = useGlimpse(shut);
  /** 長い余白と、その先の問いを、はじめて来たときの姿に戻す。悪夢が済んだ人にも、また尋ねる（端末の記録は変えないので、読み込み直すと、お礼に戻る） */
  const lengthen = useBlankAgain(shut, () => {
    // 問いのそばで話していたことを、何もない所まで持ち越さない。
    voice.hush();
    setPassed(false);
    setCut({ returned: -1, y: 0 });
  });
  const settled = dream === 'over' && !lengthen.rounds;
  const miscalls = useMiscalls(searching && !solved && !scroll.isHeaderVisible);
  const miscall = MISCALL_STAGES[miscalls.level];
  const struggle = useEffectEvent(omote.struggle);
  useEffect(() => {
    if (!struggling) return;
    const timer = window.setTimeout(() => {
      setStruggling(false);
      struggle();
    }, DARK_MS);
    return () => window.clearTimeout(timer);
  }, [struggling]);
  const cutAt = cut.returned === trips ? cut.y : undefined;
  /** だれもいない表紙を見ている間は、音もしない */
  const empty = gone && place === 'top';
  useEffect(() => {
    if (!empty) return;
    setTabIcon('empty');
    return () => setTabIcon('usual');
  }, [empty]);
  // 静かな曲も一緒に断ち切り、表紙へ戻るまでは低い音だけにする。
  useDayMusic(!solved && !empty && !omote.lampOut && !melted && cutAt === undefined, searching ? 'searching' : 'plain');
  useDarkMusic(!solved && !empty && omote.lampOut && !melted && cutAt === undefined);
  useNightmareMusic(melted, fellAt);
  const girl = useGirlVoice(locale, (searching || omote.lampOut) && !melted && !solved, cutAt !== undefined);
  useOmoteHum({
    silent: solved || empty, cutAt: melted ? fellAt : cutAt,
    closeness: closenessOf(omote.seen, searching), rage: searching ? 0 : rage, haunted: omote.lampOut, quiet: melted, searching,
  });

  useAwayKnocks(!solved);

  const voice = useRabbitVoice(locale, !scroll.isHeaderVisible, {
    gone: empty || melted, wear,
    onIdle: () => { if (searching || omote.lampOut) girl('hear'); },
  });
  const talk = useRabbitTalk({
    locale, stage: searching ? 'puzzle' : 'home', visits: omote.visits, absence: omote.reborn ? null : omote.absence, reborn: omote.reborn, restarted: omote.restarted,
    // 探している間は、上へ戻ってきても同じ話を頭からやり直さない。
    ...(searching ? { returned: 0 } : back),
    // 手がかりと、答え直し方の話は、いつでも読めるようにしておく。
    wear: searching || melted ? 0 : back.wear,
    mark: omote.mark, finished: melted, tries, solved, visitor: omote.visitor,
    paused: Boolean(voice.open) || gone, held: glimpse.on, onMeet: omote.meet,
  }, rabbitRef);

  // 名前を探している間に「尋ね人」を見た人が、表紙へ戻ったとき。手がかりの話に、1 回だけ割り込んで、そんなものは無かったと言う。
  const denied = useRef(false);
  const denyPoster = useEffectEvent(() => {
    if (denied.current || !searching || solved || glimpse.on || !omote.seen.includes('poster')) return;
    denied.current = true;
    voice.reply(SAW_POSTER, true, true);
  });
  useEffect(() => {
    if (place !== 'top') return;
    const timer = window.setTimeout(denyPoster, DENY_MS);
    return () => window.clearTimeout(timer);
  }, [place]);

  /** ページを開いてから、うさぎを押した回数 */
  const pokes = useRef(0);
  function onPoke() {
    const { pokes: ever } = remember(now => ({ pokes: now.pokes + 1 }));
    pokes.current += 1;
    soundFX.playThump(POKE_FORCE, 0);
    const { shape, lines } = answerPoke(pokes.current, ever, fresh, Boolean(voice.open));
    // 手がかりを話している間と、名前を呼ばれたあとは、形だけを変える。
    if (lines && !searching && !solved) voice.reply(lines, true);
    return shape;
  }

  function onWrong(name: string) {
    // 別のものがいる間は、何と呼んでも返事をしない。
    if (glimpse.on) return;
    voice.hush();
    if (isOwnName(name, omote.visitor.name)) {
      talk.refuse();
      return;
    }
    director.note('plain');
    const called = worthRemembering(name);
    if (called) remember(({ calls }) => ({ calls: [called, ...calls.filter(call => call !== called)].slice(0, 3) }));
    const level = miscalls.add();
    talk.reject(level);
    if (level < MISCALLS) return;
    window.setTimeout(() => girl('behind', true), BEHIND_AT);
    glimpse.show(BEHIND_MS, () => { miscalls.clear(); talk.forget(); });
  }

  // 最初の話が終わるまで、本文へは進めない。一度聞いた人は、上へ戻ってきても止めない。
  const [heard, setHeard] = useState(melted || searching);
  if (talk.over && !heard) setHeard(true);
  // 自己紹介だけは、スクロールで見ただけでは数えない。2 階層目の「尋ね人」を開いて初めて数える。
  // 最後の問いかけは、質問そのものが見えたときに数える（下の onAsk）。
  useChapterDwell(heard, () => SEEN_MS, place => { if (place !== 'about' && place !== 'ending') omote.pass(place); });

  const opening = useFinale(searching, solved, locale, omote.unseal);

  return (
    <OmotePage {...props}
      voice={voice}
      girl={girl}
      fresh={fresh}
      locked={!heard || caught || solved}
      solved={solved}
      opening={opening}
      melted={melted}
      blank={!passed && !settled}
      blankRef={lengthen.blankRef}
      onLengthen={searching ? undefined : lengthen.press}
      asked={cutAt !== undefined}
      fellAt={fellAt}
      snaps={snaps}
      wandering={vacancy.state === 'over'}
      onOpened={(view) => {
        if (view.kind === 'profile') omote.pass('about');
      }}
      onNotice={() => {
        omote.pass('poster');
        // 尋ね人の写真が、目の前で別のものに変わった。割れた瞬間なら、暗さに目が慣れて、写真が見えてくるのを待つ。
        if (omote.lampOut) window.setTimeout(() => girl('look'), Math.max(0, brokeAt.current + EMERGE_AFTER * 1000 - performance.now()));
      }}
      lampOut={omote.lampOut}
      onLampBreak={() => { brokeAt.current = performance.now(); omote.breakLamp(); }}
      tools={<SoundControl t={t} />}
      cover={
        <RabbitTalk locale={locale} talk={talk} voice={voice} rabbitRef={rabbitRef} fresh={fresh} gone={gone} tries={tries} onPoke={onPoke}
          changed={glimpse.here && !solved} decay={miscall.decay}
          onCloseEyes={melted ? () => {
            if (struggling) return;
            shut('blink');
            setStruggling(true);
          } : undefined}>
          <NameInput t={t} solved={solved} own={omote.visitor.name} sewn={miscall.sewn} onWrong={onWrong}
            onSolve={() => { glimpse.cancel(); voice.hush(); setSolved(true); }} />
        </RabbitTalk>
      }
      ending={searching ? <OmoteAwaiting locale={locale} onReturn={scroll.handleLogoClick} /> : (
        // 上へ戻った人がもう一度下まで来たら、あらためて尋ねる。
        <OmoteEnding key={`${trips}-${lengthen.rounds}`} locale={locale} name={talk.doubtful ? '' : omote.visitor.name} asked={omote.mark === 'answered'}
          onAsk={() => { setCut({ returned: trips, y: window.scrollY }); omote.pass('ending'); }}
          onPressed={setRage}
          finished={melted}
          settled={settled}
          onSnap={() => { setFellAt(window.scrollY); shut('out'); }}
          onFinish={omote.fallAsleep}
          onLeave={omote.leave}
          onAwake={() => {
            // 言葉は言わない。「みつけた」は、名前を呼んだあとの幕切れで言う（lib/audio/finale-sounds.ts）。
            soundFX.playLaugh(true);
            omote.search();
            // 手がかりは、表紙のうさぎが話す。
            scroll.handleLogoClick();
          }} />
      )}
      footer={searching && <button type="button" className="hover:text-[var(--c-accent)] transition-colors cursor-pointer" onClick={omote.startOver}>{t.giveUp}</button>}
      searching={searching}
    />
  );
};
