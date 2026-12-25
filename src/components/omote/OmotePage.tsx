import { useEffect, useEffectEvent, useRef, useState, type FC, type ReactNode, type Ref } from 'react';
import { ChevronDown } from 'lucide-react';
import { GAME_ANALYSES } from '../../content/game-analysis';
import { WRITING_FLED, WRITING_OFFER } from '../../content/omote/contact-words';
import { OMOTE_COPY } from '../../content/omote/copy';
import type { Shutter } from '../../hooks/useGlimpse';
import { RABBIT } from '../../content/omote/rabbit';
import { useCardKnocks } from '../../hooks/useCardKnocks';
import { useChapterDwell } from '../../hooks/useChapterDwell';
import { useDenials } from '../../hooks/useDenials';
import { useDisarray } from '../../hooks/useDisarray';
import { useExtraWork } from '../../hooks/useExtraWork';
import { useForewarning } from '../../hooks/useForewarning';
import { useFollowingSteps } from '../../hooks/useFollowingSteps';
import { useHeadingPokes } from '../../hooks/useHeadingPokes';
import { useHaunting } from '../../hooks/useHaunting';
import { useSelectionGhost } from '../../hooks/useSelectionGhost';
import { useMemoryKeeper } from '../../hooks/useMemoryKeeper';
import { useIllusions } from '../../hooks/useIllusions';
import { useMelting } from '../../hooks/useMelting';
import { useOmens } from '../../hooks/useOmens';
import { usePageStir } from '../../hooks/usePageStir';
import { useProdding } from '../../hooks/useProdding';
import { useStains } from '../../hooks/useStains';
import { useTempers } from '../../hooks/useTempers';
import { useTurned } from '../../hooks/useTurned';
import { useSendPresses } from '../../hooks/useOtherHand';
import { useOmoteSheet, type OmoteView } from '../../hooks/useOmoteSheet';
import { useRabbitSenses } from '../../hooks/useRabbitSenses';
import type { useGirlVoice } from '../../hooks/useGirlVoice';
import type { useRabbitVoice } from '../../hooks/useRabbitVoice';
import { useSoundSettings } from '../../hooks/useSiteSettings';
import { useVisitorHabits } from '../../hooks/useVisitorHabits';
import { dreadNow } from '../../lib/dread';
import { LampContext } from '../../lib/lamp';
import { StainContext } from '../../lib/stains';
import { BUTTON_TURN_MS, TurnedContext } from '../../lib/turned';
import { LOST_NAME } from '../../lib/omote';
import { readVisitor } from '../../lib/omote-visitor';
import { BackToTopButton } from '../layout/BackToTopButton';
import { SiteHeader } from '../layout/SiteHeader';
import { Abyss } from './Abyss';
import { GlitchNavLabel } from './GlitchTitle';
import { Crimson } from './Crimson';
import { Debris } from './Debris';
import { Drips } from './Drips';
import { Dusk } from './Dusk';
import { voicePace } from '../../lib/voice-pace';
import { ExtraWork } from './ExtraWork';
import { FooterOwner } from './FooterOwner';
import { Lamp } from './Lamp';
import { OmoteAbout } from './OmoteAbout';
import { OmoteAnalysis } from './OmoteAnalysis';
import { OmoteContact } from './OmoteContact';
import type { OmoteSiteProps } from './OmoteSite';
import { OmoteWorks } from './OmoteWorks';
import { OtherHand } from './OtherHand';
import { PeekingRabbit } from './PeekingRabbit';
import { RabbitVoice } from './RabbitVoice';
import { SecondCursor } from './SecondCursor';
import { Dread } from './sheets/Dread';
import { OmoteSheet } from './sheets/OmoteSheet';

/**
 * 表版のページ本体。整った並びの中で、うさぎと見出しだけがときどきずれる。
 * 謎解きの間も同じ並びと色のまま使い、「さっきと違うところ」だけが見つかるようにする。
 */
export const OmotePage: FC<Pick<OmoteSiteProps, 'locale' | 'onLocaleChange' | 'scroll'> & {
  voice: ReturnType<typeof useRabbitVoice>;
  /** 女の子に、短い言葉を言わせる */
  girl: ReturnType<typeof useGirlVoice>;
  /** ヘッダーの右側に置く部品 */
  tools: ReactNode;
  /** 表紙の中央に置くもの */
  cover: ReactNode;
  /** 本文のあと */
  ending: ReactNode;
  footer?: ReactNode;
  /** 2 階層目を開いた（その中で自己紹介のタブを切り替えたときも呼ぶ） */
  onOpened?: (view: OmoteView) => void;
  /** 自己紹介のページで「尋ね人」を見た */
  onNotice?: () => void;
  /** 電球が割れて、画面が暗くなっているか。ここから、異常が本格的に起き始める */
  lampOut: boolean;
  onLampBreak: () => void;
  /** 開いてから、まだ一度も本文を見て表紙へ戻っていないか。画面の膜や、題名の故障を出さない */
  fresh: boolean;
  /** 表紙だけを見せて、下へ進めないようにする */
  locked?: boolean;
  solved?: boolean;
  /** 名前を呼んだあと、幕切れの代わりに、明るくなって開く（hooks/useFinale.ts） */
  opening?: boolean;
  /** 表紙のほかを、全部溶かして消す */
  melted?: boolean;
  /** 連絡先と最後の問いの間に、長い余白を置くか。1 回通ったら、もう置かない */
  blank: boolean;
  blankRef: Ref<HTMLDivElement>;
  /** フッターに隠したスイッチで、長い余白をもう一度出す */
  onLengthen?: () => void;
  /** 最後の問いが目に入ったか。箱に光を当てる */
  asked: boolean;
  /** 断りきったときのスクロール位置 */
  fellAt: number;
  /** 画面を一瞬さえぎった回数と、そのさえぎり方（hooks/useGlimpse.ts の Shutter） */
  snaps: { count: number; way: Shutter };
  /** 最後の問いかけに答えて、名前を探している間か */
  searching: boolean;
  /** 表紙からいなくなったうさぎが、本文の側にいるか */
  wandering: boolean;
}> = ({ locale, onLocaleChange, scroll, voice, girl, tools, cover, ending, footer, onOpened, onNotice, lampOut, onLampBreak, fresh, locked = false, solved = false, opening = false, melted = false, blank, blankRef, onLengthen, asked, fellAt, snaps, searching, wandering }) => {
  const t = OMOTE_COPY[locale];
  const rabbit = RABBIT[locale];
  const denied = useRef(0);
  const [sinking, setSinking] = useState(false);
  const pageRef = useRef<HTMLDivElement>(null);
  const gone = useMelting(pageRef, melted);
  /** 溶けている最中。手前に重なるものは、そこだけ溶けずに浮いて見えるので出さない */
  const melting = melted && !gone;

  const sheet = useOmoteSheet();
  const reading = !locked && !solved && !melted && !sheet.view;
  useHaunting(pageRef, reading, locale, lampOut);
  useDisarray(pageRef, reading, lampOut);
  const tempers = useTempers(pageRef, !locked && !solved && !melted, { locale, dark: lampOut, covered: Boolean(sheet.view), onDone: (id, item) => { if (!stir(id, item)) deny(id); } });
  /** 明かりが割れたあと、項目の中だけだった故障が、ページぜんたいへあふれ出す */
  const stir = usePageStir(pageRef, !locked && !solved && !melted, { locale, dark: lampOut, scene: sheet.view, onOver: kind => deny(kind) });
  const stained = useStains(pageRef, !locked && !solved && !melted && !lampOut, item => tempers.current(item));
  useCardKnocks(pageRef, !solved && !melted && lampOut);
  /** 中を見たものを控える。作品は、見に来た人のために変えない */
  const visit = (view: OmoteView) => {
    if (view.kind === 'profile') changes.visit(view.topic);
    if (view.kind === 'article') changes.visit(GAME_ANALYSES[view.index].id);
  };
  const onOpen = (view: OmoteView) => {
    sheet.open(view);
    visit(view);
    onOpened?.(view);
  };
  // 2 階層目に入ったり戻ったり、文字を探しに表紙へ戻ったり、溶け始めたりしたら、前の場所の話は切り上げる。
  const hush = useEffectEvent(voice.hush);
  useEffect(() => hush(), [sheet.view, searching, melted]);
  useChapterDwell(reading, () => voicePace().dwell,
    place => voice.whisper(place === 'ending' && searching ? 'riddles' : place), String(searching));

  /** 表紙で手がかりを話している間は、ほかの話を割り込ませない */
  const chatty = !locked && !solved && !melted && !(searching && !scroll.isHeaderVisible);
  const { soundState } = useSoundSettings();
  useVisitorHabits({ active: chatty, voice, locale, lampOut, sound: soundState.bgmEnabled, searching });

  const deny = useDenials(chatty, voice, stained.size);
  const eager = searching || lampOut;
  useProdding(pageRef, !locked && !solved && !melted, locale, lampOut, { onVanish: () => deny('vanished'), speak: girl });
  useHeadingPokes(pageRef, !locked && !solved && !melted, () => eager || dreadNow() > 0);
  const changes = useTurned(sheet.left, () => deny('turned'));
  useOmens(pageRef, { active: reading, copying: !locked && !solved && !melted, eager, locale, deny });
  useFollowingSteps(reading, eager, lampOut, deny);
  useIllusions(pageRef, { active: reading, eager, dark: lampOut, locale, onMisread: () => deny('misread') });
  useForewarning(reading && eager, voice);
  useSelectionGhost(pageRef, { active: !locked && !solved && !melted, eager, locale });
  useMemoryKeeper(sheet.view);
  const sends = useSendPresses(reading && searching && lampOut);
  const extra = useExtraWork(sheet.view);
  const { name } = readVisitor();

  const { onCursorGone } = useRabbitSenses({ active: chatty, voice, locale, view: sheet.view, lampOut });

  const chapter = {
    locale, onOpen,
    onSealed() {
      if (searching) voice.say(rabbit.sealed[Math.min(denied.current++, rabbit.sealed.length - 1)]);
    },
  };

  return (
    <LampContext value={lampOut ? 'out' : searching ? 'uneasy' : 'lit'}>
    <StainContext value={stained}>
    <TurnedContext value={changes.turned}>
      <div ref={pageRef} className="omote min-h-screen relative" data-fresh={fresh} data-opening={opening} data-locked={locked} data-searching={searching} data-melting={melted}>
        {/* 溶けきるまでは押せるままにする。急に効かなくなると、溶ける前に気づかれる */}
        <div inert={gone} data-melts>
          <SiteHeader
            visible={(scroll.isHeaderVisible) && !sheet.view}
            currentSection={scroll.activeNavSection}
            locale={locale}
            darkMode={lampOut}
            brand={LOST_NAME}
            renderNavLabel={(id, label) => <GlitchNavLabel chapter={id} locale={locale}>{label}</GlitchNavLabel>}
            tools={tools}
            onLogoClick={scroll.handleLogoClick}
            onNavigate={scroll.scrollToSection}
            onLocaleChange={onLocaleChange}
          />
        </div>

        {/* 2 階層目にはヘッダーが出ないので、音量のボタンだけを、ヘッダーの中と同じ場所に置く。表紙には何も置かない（音量は、はじめの注意書きと、下へ進んだあとのヘッダーで変えられる） */}
        {sheet.view && !solved && <div className="fixed top-2.5 right-4 sm:right-10 lg:right-14 xl:right-20 z-[60] h-16 flex items-center">{tools}</div>}

        {/* 並びが乱れて横へはみ出しても、スマホのページの幅が広がらないように切る */}
        <main className="relative z-10 overflow-x-clip" inert={Boolean(sheet.view)}>
          <h1 className="sr-only">{t.siteTitle(LOST_NAME)}</h1>
          <section id="logo-stage" className="omote-cover relative w-full min-h-[100svh] flex flex-col items-center justify-center px-6 pt-16 pb-24 overflow-hidden">
            {cover}
            {/* 話が終わるまで進めなかったので、進めるようになったことを言葉でも知らせる */}
            {!locked && !solved && !melted && (
              <button type="button" onClick={() => scroll.scrollToSection('about')}
                className="omote-down absolute bottom-5 px-4 py-2 flex flex-col items-center gap-1.5 text-sm tracking-wider text-[var(--c-ink)] hover:text-[var(--c-accent)] cursor-pointer">
                {t.scrollDown}
                <ChevronDown aria-hidden="true" className="w-5 h-5 text-[var(--c-accent)] motion-safe:animate-bounce" />
              </button>
            )}
          </section>
          {/* スクロールを止めるのではなく本文ごと隠す。ホイール・タッチ・キー操作のどれでも進めず、
              画面が低い端末では表紙の中だけをスクロールできる */}
          <div hidden={locked} inert={melted} data-melts>
            <OmoteAbout {...chapter} />
            <OmoteWorks {...chapter} extra={extra.here && !melted && <ExtraWork locale={locale} name={name} onGone={() => { extra.clear(); deny('extra'); }} />} />
            <OmoteAnalysis {...chapter} />
            <OmoteContact locale={locale} onUse={(button) => {
              changes.turn(button, BUTTON_TURN_MS[button]);
              return button === 'send' && sends.press();
            }} />
            {/* 連絡先で終わりだと思わせてから、何もない所をしばらく下りさせる。2 回目からは、ただ長いだけになるので置かない（見たい人は、フッターの伏せ字を押すと、もう一度出せる） */}
            {blank && <div ref={blankRef} className="h-[300svh]" />}
            <section id="ending" className="px-6 border-t border-[var(--c-rule)] text-center">{ending}</section>
          </div>
        </main>

        {sheet.drawn && <OmoteSheet key={JSON.stringify(sheet.drawn)} view={sheet.drawn} locale={locale} onClose={sheet.close} whisper={voice.whisper}
          onNotice={onNotice} onTopic={(topic) => {
            visit({ kind: 'profile', topic });
            onOpened?.({ kind: 'profile', topic });
          }} />}
        {snaps.count > 0 && <Dread key={`snap-${snaps.count}`} way={snaps.way} />}
        {!sheet.view && sheet.left > 0 && <Dread key={sheet.left} way="out" />}

        <BackToTopButton visible={scroll.showBackToTop && !sheet.view && !melting} locale={locale} onClick={scroll.returnToTop} />
        <footer hidden={locked} inert={melted} data-melts className="relative z-10 border-t border-[var(--c-rule)] text-xs font-mono tracking-wider text-[var(--c-ink-3)]">
          <div className="w-full max-w-6xl mx-auto px-6 sm:px-12 flex flex-wrap justify-between gap-4">
            <span>© {new Date().getFullYear()} <FooterOwner locale={locale} name={name} onAllOff={onLengthen} /></span>
            {footer}
          </div>
        </footer>

        {/* 表紙では、飛び出させずに会話の枠の中で話す（RabbitTalk） */}
        <RabbitVoice voice={voice} onCover={!scroll.isHeaderVisible} />
        <PeekingRabbit active={wandering && reading} onGone={() => deny('peek')} />
        <SecondCursor active={!solved && lampOut} onCome={() => girl('ready')} onGone={onCursorGone} />
        <OtherHand active={reading && searching && lampOut} offers={sends.offers} onOffer={() => {
          voice.reply(WRITING_OFFER, true);
          girl('write');
        }} onFled={() => !voice.open && voice.reply(WRITING_FLED, true, true)} />
        {/* 長い余白がなくなったあとは、もう、奥の暗がりへ下りていく話ではない。下へ行っても明るいままにする */}
        <Dusk active={!lampOut && !solved} gloom={melted || (!blank && !searching) ? 'calm' : searching ? 'searching' : 'plain'} />
        <Lamp active={!lampOut && !solved && !melted} searching={searching} near={sheet.view?.kind === 'profile'} sinking={sinking && !asked} onBreak={onLampBreak} />
        <Abyss active={!locked && !lampOut && !searching && !solved && !melted && blank} lit={asked} onSink={setSinking} />
        <Crimson active={melted} from={fellAt} />
        <Debris pouring={melting} wet={melted} />
        <Drips pouring={melting} wet={melted} />
        <div className="omote-screen" aria-hidden="true" />
      </div>
    </TurnedContext>
    </StainContext>
    </LampContext>
  );
};
