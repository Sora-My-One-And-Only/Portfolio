import { useEffect, useRef, useState, type FC } from 'react';
import type { Locale } from '../../content/interface-copy';
import { OMOTE_COPY } from '../../content/omote/copy';
import { useChapterDwell } from '../../hooks/useChapterDwell';
import type { Omote } from '../../hooks/useOmote';
import { closenessOf } from '../../hooks/useHeartbeat';
import { useDayMusic } from '../../hooks/useDayMusic';
import { useOmoteHum } from '../../hooks/useOmoteHum';
import { useRabbitTalk } from '../../hooks/useRabbitTalk';
import { useRabbitVoice } from '../../hooks/useRabbitVoice';
import type { useSectionScroll } from '../../hooks/useSectionScroll';
import { wearOf } from '../../lib/broken-line';
import { dreadNow } from '../../lib/dread';
import { CHECKPOINTS, type Checkpoint, type SeenPoint } from '../../lib/omote';
import { soundFX } from '../../lib/sound';
import { setTabIcon } from '../../lib/tab-icon';
import { isVacant, leaveCover, newVacancy } from '../../lib/vacancy';
import { NameInput } from './NameInput';
import { OmoteAwaiting } from './OmoteAwaiting';
import { OmoteEnding } from './OmoteEnding';
import { OmotePage } from './OmotePage';
import { RabbitTalk } from './RabbitTalk';
import { SoundToggle } from './SoundToggle';

export interface OmoteSiteProps {
  locale: Locale;
  onLocaleChange: (locale: Locale) => void;
  omote: Omote;
  scroll: ReturnType<typeof useSectionScroll>;
}

/** 章がこの時間だけ画面の中央にあったら「見た」と数える */
const SEEN_MS = 1000;
/** 名前を呼んでから里版に切り替わるまで（styles/omote.css の omote-open と合わせる） */
const OPEN_MS = 2600;

/**
 * 表版：ところどころ伏せられているだけの、ふつうに見えるサイト。
 * うさぎは話しかけてくるが、謎解きがあることは最後の問いかけまで見せない（左目の S だけは、最初から紛れている）。
 * 「知りたい」と答えると、表紙へ戻り、うさぎが思い出の断片を繰り返し話す（omote.searching）。
 * それを手がかりに 4 つの文字を見つけて、表紙のうさぎの名前を呼ぶと里版が開く。
 */
export const OmoteSite: FC<OmoteSiteProps> = (props) => {
  const { locale, omote, scroll } = props;
  const { searching } = omote;
  /** 最後の問いを断りきって、本文が溶けている（表紙のうさぎに「答え直す」と言うまで戻らない） */
  const melted = omote.finished && !searching;
  const t = OMOTE_COPY[locale];
  const rabbitRef = useRef<HTMLDivElement>(null);
  const [solved, setSolved] = useState(false);

  // 本文まで進んだ人がページの上へ戻ってくるたびに数え、そのときまでに見た所を控える（うさぎの話が変わる）。
  // 表紙を通り過ぎてから、表紙が半分より多く見える所まで戻ったときを 1 回とする（境目での揺れを数えない）。
  // 里版の下のほうから切り替わった直後（arriving）は、上へ移る途中なので数えない。
  const [place, setPlace] = useState<'arriving' | 'top' | 'below'>(scroll.isHeaderVisible ? 'arriving' : 'top');
  const [back, setBack] = useState<{ returned: number; seen: SeenPoint[]; fresh: Checkpoint | ''; freshPoster: boolean; wear: number }>({
    returned: 0, seen: [], fresh: '', freshPoster: false, wear: 0,
  });
  /** うさぎがいなかった回も含めた、戻ってきた回数 */
  const [trips, setTrips] = useState(0);
  const [vacancy, setVacancy] = useState(newVacancy);
  /** 表紙に、うさぎがいない */
  const gone = isVacant(vacancy, searching, melted) && !solved;
  const wear = () => wearOf(dreadNow(), searching, omote.lampOut);
  if (scroll.showBackToTop && place === 'top') {
    setPlace('below');
    setVacancy(leaveCover(vacancy, back.returned, searching));
  }
  if (!scroll.isHeaderVisible && place !== 'top') {
    setPlace('top');
    if (place === 'below') setTrips(trips + 1);
    if (place === 'below' && gone) {
      // いなかった回は、うさぎにとっては無かったことにする。次に戻ると、いつもの話の続きをする。
      setVacancy({ ...vacancy, state: 'met' });
    } else if (place === 'below') {
      setBack({
        returned: back.returned + 1,
        seen: omote.seen,
        fresh: CHECKPOINTS.filter(point => omote.seen.includes(point) && !back.seen.includes(point)).at(-1) ?? '',
        freshPoster: omote.seen.includes('poster') && !back.seen.includes('poster'),
        wear: wear(),
      });
    }
  }

  // 下へ行くほど大きくなった音を、最後の問いかけが出た瞬間に断ち切る。そこから上へ戻るほど、また大きくなる。
  // 表紙に着くと静まり、もう一度下へ進む人には最初と同じように鳴る。
  const [cut, setCut] = useState({ returned: -1, y: 0 });
  /** 最後の問いで、問い詰められている度合い（0〜1） */
  const [rage, setRage] = useState(0);
  const [snaps, setSnaps] = useState(0);
  const cutAt = cut.returned === trips ? cut.y : undefined;
  /** だれもいない表紙を見ている間は、音もしない */
  const empty = gone && place === 'top';
  useEffect(() => {
    if (!empty) return;
    setTabIcon('empty');
    return () => setTabIcon('usual');
  }, [empty]);
  // 静かな曲も一緒に断ち切り、表紙へ戻るまでは低い音だけにする。
  useDayMusic(!solved && !empty && !omote.lampOut && cutAt === undefined, melted ? 'melted' : searching ? 'searching' : 'plain');
  useOmoteHum({
    silent: solved || empty, cutAt,
    closeness: closenessOf(omote.seen, searching), rage: searching ? 0 : rage, haunted: omote.lampOut,
  });

  const voice = useRabbitVoice(locale, !scroll.isHeaderVisible, { gone: empty, wear });
  const talk = useRabbitTalk({
    locale, stage: searching ? 'puzzle' : 'home', visits: omote.visits, absence: omote.absence,
    // 探している間は、上へ戻ってきても同じ話を頭からやり直さない。
    ...(searching ? { returned: 0 } : back),
    // 手がかりと、答え直し方の話は、いつでも読めるようにしておく。
    wear: searching || omote.finished ? 0 : back.wear,
    mark: omote.mark, finished: omote.finished, solved, visitor: omote.visitor,
    paused: Boolean(voice.open) || gone, onMeet: omote.meet,
  }, rabbitRef);

  // 最初の話が終わるまで、本文へは進めない。一度聞いた人は、上へ戻ってきても止めない。
  const [heard, setHeard] = useState(omote.finished || searching);
  if (talk.over && !heard) setHeard(true);
  // 自己紹介だけは、スクロールで見ただけでは数えない。2 階層目の「尋ね人」を開いて初めて数える。
  // 最後の問いかけは、質問そのものが見えたときに数える（下の onAsk）。
  useChapterDwell(heard, SEEN_MS, place => { if (place !== 'about' && place !== 'ending') omote.pass(place); });

  useEffect(() => {
    if (!solved) return;
    const timer = window.setTimeout(omote.unseal, OPEN_MS);
    return () => window.clearTimeout(timer);
    // unseal は毎回作り直されるので、名前を呼んだ瞬間に一度だけ予約する。
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [solved]);

  return (
    <OmotePage {...props}
      voice={voice}
      locked={!heard}
      solved={solved}
      melted={melted}
      snaps={snaps}
      wandering={vacancy.state === 'over'}
      onOpened={(view) => {
        if (view.kind === 'profile') omote.pass('about');
      }}
      onNotice={() => omote.pass('poster')}
      lampOut={omote.lampOut}
      onLampBreak={omote.breakLamp}
      tools={<SoundToggle label={t.sound} />}
      cover={
        <RabbitTalk locale={locale} talk={talk} voice={voice} rabbitRef={rabbitRef} gone={gone}
          onAnswerAgain={melted ? () => {
            soundFX.playSelect();
            omote.again();
            scroll.scrollToEnding();
          } : undefined}>
          <NameInput t={t} solved={solved} onWrong={() => { voice.hush(); talk.reject(); }}
            onSolve={() => { soundFX.playThemeSwitch(false); setSolved(true); }} />
        </RabbitTalk>
      }
      ending={searching ? <OmoteAwaiting locale={locale} onReturn={scroll.handleLogoClick} /> : (
        // 上へ戻った人がもう一度下まで来たら、あらためて尋ねる。
        <OmoteEnding key={trips} locale={locale} name={omote.visitor.name}
          onAsk={() => { setCut({ returned: trips, y: window.scrollY }); omote.pass('ending'); }}
          onPressed={setRage}
          finished={melted}
          onSnap={() => { soundFX.playDoor(false); setSnaps(snaps + 1); }}
          onFinish={omote.finish}
          onAwake={() => {
            omote.search();
            // 手がかりは、表紙のうさぎが話す。
            scroll.handleLogoClick();
          }} />
      )}
      footer={searching && <button type="button" className="hover:text-[var(--c-accent)] transition-colors cursor-pointer" onClick={omote.reseal}>{t.giveUp}</button>}
      searching={searching}
    />
  );
};
